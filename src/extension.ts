import * as vscode from 'vscode';
import { SonarQubeGoToLocationAction } from './sonarqube-actions';
import { SonarQubeIntegration } from './sonarqube-integration';

export function activate(context: vscode.ExtensionContext) {
    console.log('SonarQube Go To Line extension is now active');

    // Register the go to file and line action
    SonarQubeGoToLocationAction.register(context);
    
    // Register SonarQube integration features
    SonarQubeIntegration.registerDiagnosticsListener(context);
    
    // Register code action provider for SonarQube issues
    const codeActionProvider = SonarQubeIntegration.createCodeActionProvider();
    context.subscriptions.push(
        vscode.languages.registerCodeActionsProvider(
            { scheme: 'file' },
            codeActionProvider,
            {
                providedCodeActionKinds: [vscode.CodeActionKind.QuickFix]
            }
        )
    );

    vscode.window.showInformationMessage('SonarQube Go To Line extension activated! Use Ctrl+Shift+G to navigate.');
}

export function deactivate() {
    console.log('SonarQube Go To Line extension is now deactivated');
}