// Demo: How to use the SonarQube Go To Line Extension

/* 
TESTING THE EXTENSION:

1. Install and activate the extension
2. Use any of these methods to navigate:

METHOD 1: Command Palette
- Press Ctrl+Shift+P
- Type "SonarQube: Navigate to File and Line"
- Enter file path: "Source/LhPhUmbraco.BO.Editor/src/sdkUmb-tiptap-snippet-extension.ts"
- Enter line number: "42"

METHOD 2: Keyboard Shortcut
- Press Ctrl+Shift+G
- Follow the prompts

METHOD 3: Status Bar
- Click "SQ Navigate" in the status bar
- Follow the prompts

METHOD 4: Programmatic (from other extensions)
*/

import * as vscode from 'vscode';

export function demoSonarQubeNavigation() {
    // Example 1: Navigate to a specific issue
    const issue = {
        component: 'Source/LhPhUmbraco.BO.Editor/src/sdkUmb-tiptap-snippet-extension.ts',
        line: 42,
        message: 'Function has too many parameters',
        severity: 'MAJOR',
        rule: 'typescript:S107'
    };
    
    vscode.commands.executeCommand('sonarqube.goToFileAndLine', issue);
    
    // Example 2: Navigate to multiple issues in sequence
    const issues = [
        {
            component: 'Source/LhPhUmbraco/Controllers/HomeController.cs',
            line: 25,
            message: 'Method should be private',
            severity: 'MINOR'
        },
        {
            component: 'Source/LhPhUmbraco/Models/ContentModel.cs',
            line: 15,
            message: 'Unused variable',
            severity: 'MAJOR'
        }
    ];
    
    // Navigate through issues with delay
    issues.forEach((issue, index) => {
        setTimeout(() => {
            vscode.commands.executeCommand('sonarqube.goToFileAndLine', issue);
        }, index * 2000);
    });
}

/*
INTEGRATION WITH SONARQUBE RESULTS:

The extension can integrate with SonarQube analysis results by:
1. Parsing diagnostic messages from SonarQube extensions
2. Adding code actions to navigate to issue locations
3. Showing status bar indicators for files with issues
4. Providing quick access through context menus

EXPECTED BEHAVIOR:
- Lines are highlighted with severity-based colors
- Navigation is smooth with proper scrolling
- Status messages confirm successful navigation
- Temporary highlights help identify the target line
*/