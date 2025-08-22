export interface StateDuration {
    state: string;
    duration: number; // Duration in seconds
}

export interface WorkItem {
    id: number;
    type: 'Task' | 'Bug' | 'Customer Bug';
    stateChangeHistory: Array<{ state: string; timestamp: Date }>;
}

export function calculateDurations(workItems: WorkItem[]): Record<number, StateDuration[]> {
    const durations: Record<number, StateDuration[]> = {};

    workItems.forEach(workItem => {
        const stateDurations: StateDuration[] = [];
        let previousState = workItem.stateChangeHistory[0]?.state;
        let previousTimestamp = workItem.stateChangeHistory[0]?.timestamp;

        for (let i = 1; i < workItem.stateChangeHistory.length; i++) {
            const currentState = workItem.stateChangeHistory[i].state;
            const currentTimestamp = workItem.stateChangeHistory[i].timestamp;

            if (previousState && previousTimestamp) {
                const duration = (currentTimestamp.getTime() - previousTimestamp.getTime()) / 1000; // Duration in seconds
                stateDurations.push({ state: previousState, duration });
            }

            previousState = currentState;
            previousTimestamp = currentTimestamp;
        }

        durations[workItem.id] = stateDurations;
    });

    return durations;
}