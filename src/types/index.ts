export interface WorkItem {
    id: number;
    type: 'Task' | 'Bug' | 'Customer Bug';
    state: string;
    stateChangeHistory: StateChange[];
}

export interface StateChange {
    state: string;
    timestamp: Date;
}

export interface StateDuration {
    state: string;
    duration: number; // duration in seconds
}