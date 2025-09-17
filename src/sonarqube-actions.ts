import * as vscode from 'vscode';
import * as path from 'path';

export interface SonarQubeIssue {
    component?: string;
    line?: number;
    message?: string;
    severity?: string;
    rule?: string;
    textRange?: {
        startLine: number;
        endLine: number;
        startOffset: number;
        endOffset: number;
    };
}

export class SonarQubeGoToLocationAction {
    
    /**
     * Registers the "Go to File and Line" action for SonarQube issues
     */
    public static register(context: vscode.ExtensionContext) {
        // Register command for going to file and line
        const goToLocationCommand = vscode.commands.registerCommand(
            'sonarqube.goToFileAndLine',
            (issue?: SonarQubeIssue) => this.goToFileAndLine(issue)
        );

        // Register command for going to line from problems panel
        const goToLocationFromProblemsCommand = vscode.commands.registerCommand(
            'sonarqube.goToFileAndLineFromProblems',
            (diagnostic: vscode.Diagnostic, uri: vscode.Uri) => this.goToFileAndLineFromProblems(diagnostic, uri)
        );

        // Register command that can be triggered from command palette
        const manualGoToLocationCommand = vscode.commands.registerCommand(
            'sonarqube.manualGoToFileAndLine',
            () => this.manualGoToFileAndLine()
        );
        
        context.subscriptions.push(goToLocationCommand);
        context.subscriptions.push(goToLocationFromProblemsCommand);
        context.subscriptions.push(manualGoToLocationCommand);

        // Register a status bar item for quick access
        this.createStatusBarItem(context);

        console.log('SonarQube Go To Location actions registered');
    }

    /**
     * Create a status bar item for quick access to SonarQube navigation
     */
    private static createStatusBarItem(context: vscode.ExtensionContext) {
        const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        statusBarItem.text = "$(search-fuzzy) SQ Navigate";
        statusBarItem.tooltip = "Navigate to SonarQube issue location";
        statusBarItem.command = 'sonarqube.manualGoToFileAndLine';
        statusBarItem.show();
        
        context.subscriptions.push(statusBarItem);
    }

    /**
     * Navigate to specific file and line from SonarQube issue
     */
    private static async goToFileAndLine(issue?: SonarQubeIssue) {
        if (!issue) {
            vscode.window.showErrorMessage('No SonarQube issue data provided');
            return;
        }

        if (!issue.component || !issue.line) {
            vscode.window.showErrorMessage('Invalid issue data: missing component or line information');
            return;
        }

        try {
            // Extract file path from SonarQube component
            const filePath = this.extractFilePath(issue.component);
            const lineNumber = issue.line - 1; // VS Code uses 0-based line numbers
            
            await this.navigateToLocation(filePath, lineNumber, issue);
            
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to navigate to file: ${errorMessage}`);
        }
    }

    /**
     * Navigate to file and line from VS Code problems panel
     */
    private static async goToFileAndLineFromProblems(diagnostic: vscode.Diagnostic, uri: vscode.Uri) {
        try {
            const lineNumber = diagnostic.range.start.line;
            const filePath = uri.fsPath;
            
            const mockIssue: SonarQubeIssue = {
                component: path.relative(vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '', filePath),
                line: lineNumber + 1,
                message: diagnostic.message,
                severity: diagnostic.severity === vscode.DiagnosticSeverity.Error ? 'MAJOR' : 'MINOR'
            };

            await this.navigateToLocation(filePath, lineNumber, mockIssue);
            
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to navigate to location: ${errorMessage}`);
        }
    }

    /**
     * Manual navigation triggered from command palette
     */
    private static async manualGoToFileAndLine() {
        try {
            // Get input from user for file path
            const fileInput = await vscode.window.showInputBox({
                prompt: 'Enter file path (relative to workspace root)',
                placeHolder: 'e.g., src/components/MyComponent.ts'
            });

            if (!fileInput) {
                return;
            }

            // Get input from user for line number
            const lineInput = await vscode.window.showInputBox({
                prompt: 'Enter line number',
                placeHolder: 'e.g., 42',
                validateInput: (value) => {
                    const num = parseInt(value);
                    return isNaN(num) || num < 1 ? 'Please enter a valid line number' : null;
                }
            });

            if (!lineInput) {
                return;
            }

            const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
            if (!workspaceFolder) {
                throw new Error('No workspace folder found');
            }

            const filePath = path.join(workspaceFolder.uri.fsPath, fileInput);
            const lineNumber = parseInt(lineInput) - 1;

            const mockIssue: SonarQubeIssue = {
                component: fileInput,
                line: parseInt(lineInput),
                message: 'Manual navigation'
            };

            await this.navigateToLocation(filePath, lineNumber, mockIssue);
            
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to navigate: ${errorMessage}`);
        }
    }

    /**
     * Navigate to a specific location and highlight it
     */
    private static async navigateToLocation(filePath: string, lineNumber: number, issue: SonarQubeIssue) {
        // Open the file
        const document = await vscode.workspace.openTextDocument(filePath);
        const editor = await vscode.window.showTextDocument(document);
        
        // Navigate to the specific line
        const position = new vscode.Position(lineNumber, 0);
        editor.selection = new vscode.Selection(position, position);
        editor.revealRange(new vscode.Range(position, position), vscode.TextEditorRevealType.InCenterIfOutsideViewport);
        
        // Highlight the line temporarily
        this.highlightLine(editor, lineNumber, issue);
        
        // Show information message
        const message = issue.message ? `: ${issue.message}` : '';
        vscode.window.showInformationMessage(`Navigated to ${issue.component}:${issue.line}${message}`);
    }

    /**
     * Extract file path from SonarQube component identifier
     */
    private static extractFilePath(component: string): string {
        // Remove project key prefix if present (format: project:key:path/to/file)
        const parts = component.split(':');
        let relativePath = parts.length > 2 ? parts.slice(2).join(':') : component;
        
        // Handle different component formats
        if (relativePath.includes('/')) {
            // Unix-style path
        } else if (relativePath.includes('\\')) {
            // Windows-style path
        } else {
            // Might be just a filename or already clean
        }
        
        // Convert to absolute path
        const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
        if (!workspaceFolder) {
            throw new Error('No workspace folder found');
        }
        
        return path.join(workspaceFolder.uri.fsPath, relativePath);
    }

    /**
     * Highlight the specific line with an issue
     */
    private static highlightLine(editor: vscode.TextEditor, lineNumber: number, issue: SonarQubeIssue) {
        const severity = issue.severity || 'INFO';
        
        // Choose color based on severity
        let backgroundColor: string;
        let borderColor: string;
        
        switch (severity.toLowerCase()) {
            case 'blocker':
            case 'critical':
                backgroundColor = 'rgba(255, 0, 0, 0.2)';
                borderColor = 'red';
                break;
            case 'major':
                backgroundColor = 'rgba(255, 165, 0, 0.2)';
                borderColor = 'orange';
                break;
            case 'minor':
                backgroundColor = 'rgba(255, 255, 0, 0.2)';
                borderColor = 'yellow';
                break;
            default:
                backgroundColor = 'rgba(0, 123, 255, 0.2)';
                borderColor = 'blue';
        }

        const decorationType = vscode.window.createTextEditorDecorationType({
            backgroundColor,
            border: `2px solid ${borderColor}`,
            isWholeLine: true,
            overviewRulerColor: borderColor,
            overviewRulerLane: vscode.OverviewRulerLane.Right
        });

        const line = editor.document.lineAt(lineNumber);
        const range = new vscode.Range(lineNumber, 0, lineNumber, line.text.length);
        editor.setDecorations(decorationType, [range]);

        // Remove highlight after 5 seconds
        setTimeout(() => {
            decorationType.dispose();
        }, 5000);
    }
}