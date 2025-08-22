# Azure DevOps Extension for Work Item Duration Calculation

This Azure DevOps extension calculates the duration each Task, Bug, and Customer Bug work item spends in each state and writes these durations to specified fields in TFS (on-prem).

## Features

- Automatically calculates the time spent in each state for specified work item types.
- Updates the corresponding fields in TFS with the calculated durations.
- Provides a seamless integration with Azure DevOps.

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the project directory:
   ```
   cd azure-devops-extension
   ```

3. Install the dependencies:
   ```
   npm install
   ```

4. Build the project:
   ```
   npm run build
   ```

5. Load the extension in Azure DevOps:
   - Go to your Azure DevOps organization.
   - Navigate to the Extensions page.
   - Click on "Upload new extension" and select the generated `.vsix` file.

## Usage

Once the extension is installed, it will automatically start calculating the durations for work items of type Task, Bug, and Customer Bug when the extension is loaded or refreshed.

## Configuration

Ensure that the necessary permissions are granted to the extension to access the TFS API for fetching and updating work items.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.