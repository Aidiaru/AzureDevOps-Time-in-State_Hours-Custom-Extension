import * as SDK from 'azure-devops-extension-sdk';
import { TfsService } from './services/tfsService';
import { calculateDurations } from './utils/durationCalculator';

async function initialize() {
    await SDK.init();
    await SDK.ready();

    const tfsService = new TfsService();

    // Set up event listeners for work item updates
    SDK.register("workItemUpdated", async (workItemId: number) => {
        const workItem = await tfsService.getWorkItem(workItemId);
        const durations = calculateDurations(workItem);
        await tfsService.updateWorkItemDurations(workItemId, durations);
    });

    // Trigger initial calculation on extension load
    const workItems = await tfsService.getAllWorkItems();
    for (const workItem of workItems) {
        const durations = calculateDurations(workItem);
        await tfsService.updateWorkItemDurations(workItem.id, durations);
    }
}

initialize().catch(err => {
    console.error("Error initializing the extension:", err);
});