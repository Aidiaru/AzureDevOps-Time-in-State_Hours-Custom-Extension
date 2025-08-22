class TfsService {
    private baseUrl: string;
    private personalAccessToken: string;

    constructor(baseUrl: string, personalAccessToken: string) {
        this.baseUrl = baseUrl;
        this.personalAccessToken = personalAccessToken;
    }

    private async fetchWorkItems(ids: number[]): Promise<any[]> {
        const response = await fetch(`${this.baseUrl}/_apis/wit/workitems?ids=${ids.join(',')}&api-version=6.0`, {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${btoa(`:${this.personalAccessToken}`)}`,
                'Content-Type': 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error(`Error fetching work items: ${response.statusText}`);
        }
        return response.json();
    }

    public async updateWorkItem(id: number, fields: any): Promise<void> {
        const response = await fetch(`${this.baseUrl}/_apis/wit/workitems/${id}?api-version=6.0`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Basic ${btoa(`:${this.personalAccessToken}`)}`,
                'Content-Type': 'application/json-patch+json'
            },
            body: JSON.stringify(fields)
        });
        if (!response.ok) {
            throw new Error(`Error updating work item ${id}: ${response.statusText}`);
        }
    }

    public async getWorkItemDurations(ids: number[]): Promise<any[]> {
        const workItems = await this.fetchWorkItems(ids);
        // Logic to calculate durations based on state changes would go here
        return workItems;
    }
}

export default TfsService;