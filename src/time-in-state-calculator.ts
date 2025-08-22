import * as SDK from "azure-devops-extension-sdk";
import { WorkItemTrackingRestClient, WorkItemExpand } from "azure-devops-extension-api/WorkItemTracking";
import { getClient } from "azure-devops-extension-api";
import { WorkItem, WorkItemUpdate, WorkItemReference } from "azure-devops-extension-api/WorkItemTracking/WorkItemTracking";

// State değişimlerini takip etmek için interface
interface StateChange {
    state: string;
    changedDate: Date;
    changedBy: string;
}

// Custom field referans adları - değiştirilmemeli
const CUSTOM_FIELDS: { [key: string]: string } = {
    "To Do": "Custom.ToDoHours",
    "Waiting For Information": "Custom.WaitingForInformationHours", 
    "Ready For InProgress": "Custom.ReadyForInProgressHours",
    "Analysis": "Custom.AnalysisHours",
    "In Progress": "Custom.InProgressHours",
    "Ready for Test": "Custom.ReadyforTestHours",
    "Testing": "Custom.TestingHours",
    "Customer Testing": "Custom.CustomerTestingHours",
    "Ready For Live": "Custom.ReadyForLiveHours"
};

// İzlenen work item tipleri
const TRACKED_WORK_ITEM_TYPES = ["Task", "Bug", "Customer Bug"];

// İzlenen state'ler
const TRACKED_STATES = Object.keys(CUSTOM_FIELDS);

class TimeInStateCalculator {
    private workItemClient: WorkItemTrackingRestClient;

    constructor() {
        this.workItemClient = getClient(WorkItemTrackingRestClient);
    }

    /**
     * Ana hesaplama fonksiyonu
     */
    public async calculateTimeInState(workItemId: number): Promise<void> {
        try {
            console.log(`Starting time calculation for work item ${workItemId}`);

            // Work item bilgilerini al
            const workItem = await this.workItemClient.getWorkItem(
                workItemId,
                undefined, // project
                undefined, // fields
                undefined, // asOf
                WorkItemExpand.All // expand
            );
            
            if (!workItem) {
                throw new Error(`Work item ${workItemId} not found`);
            }

            // Work item tipini kontrol et
            const workItemType = workItem.fields!["System.WorkItemType"];
            if (!TRACKED_WORK_ITEM_TYPES.includes(workItemType)) {
                console.log(`Work item type ${workItemType} is not tracked. Skipping.`);
                return;
            }

            // Mevcut state'i kontrol et
            const currentState = workItem.fields!["System.State"];
            if (currentState === "Done") {
                console.log(`Work item ${workItemId} is in Done state. Skipping update.`);
                return;
            }

            // Work item geçmişini al
            const updates = await this.workItemClient.getUpdates(workItemId);
            
            // State değişimlerini çıkar
            const stateChanges = this.extractStateChanges(workItem, updates);
            
            // Süreleri hesapla
            const stateHours = this.calculateStateHours(stateChanges, currentState);
            
            // Work item'ı güncelle
            await this.updateWorkItemWithHours(workItemId, stateHours);

            console.log(`Successfully updated work item ${workItemId} with calculated hours`);

        } catch (error) {
            console.error(`Error calculating time in state for work item ${workItemId}:`, error);
            throw error;
        }
    }

    /**
     * Work item geçmişinden state değişimlerini çıkarır
     */
    private extractStateChanges(workItem: WorkItem, updates: WorkItemUpdate[]): StateChange[] {
        const stateChanges: StateChange[] = [];

        // İlk state'i ekle (work item oluşturulma tarihi)
        const createdDate = new Date(workItem.fields!["System.CreatedDate"]);
        const createdBy = workItem.fields!["System.CreatedBy"].displayName;
        const initialState = workItem.fields!["System.State"];

        stateChanges.push({
            state: initialState,
            changedDate: createdDate,
            changedBy: createdBy
        });

        // Update'lerden state değişimlerini çıkar
        for (const update of updates) {
            if (update.fields && update.fields["System.State"]) {
                const stateField = update.fields["System.State"];
                if (stateField.newValue && stateField.newValue !== stateField.oldValue) {
                    stateChanges.push({
                        state: stateField.newValue,
                        changedDate: new Date(update.fields["System.ChangedDate"]?.newValue || update.revisedDate || new Date()),
                        changedBy: update.revisedBy?.displayName || "Unknown"
                    });
                }
            }
        }

        // Tarihe göre sırala
        stateChanges.sort((a, b) => a.changedDate.getTime() - b.changedDate.getTime());

        return stateChanges;
    }

    /**
     * State'lerde geçirilen süreleri hesaplar (saat cinsinden)
     * Bu algoritma kesinlikle değiştirilmemeli - birebir uygulanmalı
     */
    private calculateStateHours(stateChanges: StateChange[], currentState: string): { [fieldName: string]: number } {
        const stateHours: { [state: string]: number } = {};
        
        // Tüm izlenen state'ler için başlangıç değeri
        for (const state of TRACKED_STATES) {
            stateHours[state] = 0;
        }

        const now = new Date();

        for (let i = 0; i < stateChanges.length; i++) {
            const currentChange = stateChanges[i];
            const nextChange = stateChanges[i + 1];

            // Sadece izlenen state'ler için hesapla
            if (!TRACKED_STATES.includes(currentChange.state)) {
                continue;
            }

            let endTime: Date;
            
            if (nextChange) {
                // Sonraki state değişimi var - o tarihi kullan
                endTime = nextChange.changedDate;
            } else {
                // Son state - şimdiki zamanı kullan (sadece Done değilse)
                if (currentState === "Done") {
                    continue; // Done state'indeyse hiçbir süre ekleme
                }
                endTime = now;
            }

            // Süreyi saat cinsinden hesapla: (bitiş zamanı - başlangıç zamanı) / 3600000 (milisaniye to saat)
            const durationMs = endTime.getTime() - currentChange.changedDate.getTime();
            const durationHours = durationMs / (1000 * 60 * 60); // milisaniyeden saate çevir

            if (durationHours > 0) {
                stateHours[currentChange.state] += durationHours;
            }
        }

        // Custom field adlarına dönüştür
        const result: { [fieldName: string]: number } = {};
        for (const [state, hours] of Object.entries(stateHours)) {
            if (CUSTOM_FIELDS[state]) {
                result[CUSTOM_FIELDS[state]] = Math.round(hours * 100) / 100; // 2 ondalık basamak
            }
        }

        return result;
    }

    /**
     * Work item'ı hesaplanan sürelerle günceller
     */
    private async updateWorkItemWithHours(workItemId: number, stateHours: { [fieldName: string]: number }): Promise<void> {
        try {
            const patchDocument = [];

            // Her custom field için patch operation oluştur
            for (const [fieldName, hours] of Object.entries(stateHours)) {
                patchDocument.push({
                    op: "add",
                    path: `/fields/${fieldName}`,
                    value: hours
                });
            }

            if (patchDocument.length > 0) {
                await this.workItemClient.updateWorkItem(patchDocument, workItemId);
                console.log(`Updated work item ${workItemId} with ${patchDocument.length} field(s)`);
            } else {
                console.log(`No fields to update for work item ${workItemId}`);
            }

        } catch (error) {
            console.error(`Error updating work item ${workItemId}:`, error);
            throw error;
        }
    }

    /**
     * Bulk işlem için birden fazla work item'ı işler
     */
    public async calculateTimeInStateForMultiple(workItemIds: number[]): Promise<void> {
        const results = [];
        
        for (const workItemId of workItemIds) {
            try {
                await this.calculateTimeInState(workItemId);
                results.push({ workItemId, success: true });
            } catch (error: any) {
                console.error(`Failed to process work item ${workItemId}:`, error);
                results.push({ workItemId, success: false, error: error?.message || "Unknown error" });
            }
        }

        const successCount = results.filter(r => r.success).length;
        const failureCount = results.filter(r => !r.success).length;
        
        console.log(`Bulk operation completed: ${successCount} successful, ${failureCount} failed`);
    }
}

// Extension entry point
SDK.register("timeInStateCalculator", () => {
    return {
        execute: async (actionContext: any) => {
            try {
                console.log("Time in State Calculator extension started");
                
                const calculator = new TimeInStateCalculator();
                
                // Mevcut work item ID'sini al
                const workItemId = actionContext.workItemId || actionContext.id;
                
                if (!workItemId) {
                    throw new Error("No work item ID found in context");
                }

                await calculator.calculateTimeInState(workItemId);
                
                // Başarı mesajı göster ve sayfayı yenile
                try {
                    const hostNavigationService = await SDK.getService("ms.vss-features.host-navigation-service") as any;
                    if (hostNavigationService && typeof hostNavigationService.reload === 'function') {
                        await hostNavigationService.reload();
                    }
                } catch (serviceError) {
                    console.log("Could not reload page:", serviceError);
                }

                alert("Time in state hours calculated and updated successfully!");

            } catch (error: any) {
                console.error("Extension execution error:", error);
                alert(`Error: ${error?.message || "Unknown error"}`);
            }
        }
    };
});

// SDK'yı başlat
SDK.init();

export { TimeInStateCalculator };
