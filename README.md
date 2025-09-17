# SonarQube Go To Line Extension

This VS Code extension adds navigation capabilities to SonarQube issues, allowing you to quickly jump to specific files and lines from SonarQube analysis results.

## Features

- **Quick Navigation**: Navigate directly to files and line numbers from SonarQube issues
- **Multiple Access Methods**: 
  - Command palette (`Ctrl+Shift+P` → "SonarQube: Navigate to File and Line")
  - Keyboard shortcut (`Ctrl+Shift+G`)
  - Status bar button
  - Context menu in editor
- **Visual Feedback**: Highlights lines with severity-based colors
- **Problem Panel Integration**: Works with VS Code's Problems panel
- **Manual Navigation**: Enter file path and line number manually

## Usage

### From Command Palette
1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "SonarQube: Navigate to File and Line"
3. Enter the file path (relative to workspace root)
4. Enter the line number

### Using Keyboard Shortcut
- Press `Ctrl+Shift+G` (or `Cmd+Shift+G` on Mac) while in an editor
- Follow the prompts to enter file path and line number

### From Status Bar
- Click the "SQ Navigate" button in the status bar
- Follow the prompts

### Programmatic Usage
The extension exposes commands that can be called programmatically:

```typescript
// Navigate to a specific location
vscode.commands.executeCommand('sonarqube.goToFileAndLine', {
    component: 'src/components/MyComponent.ts',
    line: 42,
    message: 'Code smell detected',
    severity: 'MAJOR'
});
```

## Installation

### Development Installation
1. Clone or copy the extension to your local machine
2. Open the extension folder in VS Code
3. Press `F5` to run the extension in a new Extension Development Host
4. Or manually install using the Extensions view

### Manual Installation
1. Package the extension: `vsce package`
2. Install the `.vsix` file: `code --install-extension sonarqube-goto-extension-1.0.0.vsix`

## Commands

- `sonarqube.manualGoToFileAndLine` - Manually navigate to file and line
- `sonarqube.goToFileAndLine` - Navigate using SonarQube issue data
- `sonarqube.goToFileAndLineFromProblems` - Navigate from Problems panel

## Key Bindings

- `Ctrl+Shift+G` (`Cmd+Shift+G` on Mac) - Manual navigation

## Line Highlighting

The extension highlights lines with different colors based on issue severity:
- **Red**: Blocker/Critical issues
- **Orange**: Major issues  
- **Yellow**: Minor issues
- **Blue**: Info/Other issues

Highlights automatically disappear after 5 seconds.

## Configuration

No configuration is required. The extension works with any SonarQube setup and automatically detects workspace folders.

## Requirements

- VS Code 1.60.0 or higher
- A workspace with files

## Troubleshooting

- Ensure file paths are relative to the workspace root
- Check that the target file exists in the workspace
- Line numbers should be positive integers

## Contributing

Feel free to submit issues and enhancement requests!