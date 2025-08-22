# Time in State Hours Calculator Extension

This Azure DevOps Extension calculates the time spent in each state for Task, Bug, and Customer Bug work items and automatically updates custom fields with the calculated hours.

## Features

- Calculates time spent in each state for Task, Bug, and Customer Bug work items
- Updates custom fields with calculated hours
- Only updates the current state time (performance optimized)
- Skips work items in "Done" state
- Uses precise time calculation algorithm

## Custom Fields Updated

- Custom.ToDoHours
- Custom.WaitingForInformationHours  
- Custom.ReadyForInProgressHours
- Custom.AnalysisHours
- Custom.InProgressHours
- Custom.ReadyforTestHours
- Custom.TestingHours
- Custom.CustomerTestingHours
- Custom.ReadyForLiveHours

## Usage

Right-click on a work item and select "Calculate Time in State Hours" from the context menu.
