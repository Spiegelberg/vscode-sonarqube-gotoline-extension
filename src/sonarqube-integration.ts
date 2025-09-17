import * as vscode from 'vscode';
import { SonarQubeIssue } from './sonarqube-actions';

/**
 * Helper class to integrate with SonarQube extension results
 */
export class SonarQubeIntegration {
    
    /**
     * Parse SonarQube diagnostic and convert to our issue format
     */
    public static parseDiagnostic(diagnostic: vscode.Diagnostic, uri: vscode.Uri): SonarQubeIssue {
        // Try to extract SonarQube rule from diagnostic source or code
        const rule = this.extractSonarQubeRule(diagnostic);
        const severity = this.mapDiagnosticSeverity(diagnostic.severity);
        
        return {
            component: vscode.workspace.asRelativePath(uri),
            line: diagnostic.range.start.line + 1,
            message: diagnostic.message,
            severity: severity,
            rule: rule,
            textRange: {
                startLine: diagnostic.range.start.line + 1,
                endLine: diagnostic.range.end.line + 1,
                startOffset: diagnostic.range.start.character,
                endOffset: diagnostic.range.end.character
            }
        };
    }

    /**
     * Listen for SonarQube diagnostics and provide quick actions
     */
    public static registerDiagnosticsListener(context: vscode.ExtensionContext) {
        // Listen for diagnostic changes
        vscode.languages.onDidChangeDiagnostics((event) => {
            for (const uri of event.uris) {
                const diagnostics = vscode.languages.getDiagnostics(uri);
                const sonarQubeDiagnostics = diagnostics.filter(d => 
                    this.isSonarQubeDiagnostic(d)
                );
                
                if (sonarQubeDiagnostics.length > 0) {
                    this.showSonarQubeActions(uri, sonarQubeDiagnostics);
                }
            }
        }, null, context.subscriptions);
    }

    /**
     * Check if a diagnostic is from SonarQube
     */
    private static isSonarQubeDiagnostic(diagnostic: vscode.Diagnostic): boolean {
        // Check common SonarQube indicators
        if (diagnostic.source && diagnostic.source.toLowerCase().includes('sonar')) {
            return true;
        }
        
        if (diagnostic.code && typeof diagnostic.code === 'string') {
            // SonarQube rules often start with language prefix (typescript:, javascript:, etc.)
            return /^(typescript|javascript|java|csharp|python|php):/i.test(diagnostic.code);
        }
        
        if (diagnostic.code && typeof diagnostic.code === 'object' && diagnostic.code.value) {
            return /^(typescript|javascript|java|csharp|python|php):/i.test(diagnostic.code.value.toString());
        }
        
        return false;
    }

    /**
     * Extract SonarQube rule from diagnostic
     */
    private static extractSonarQubeRule(diagnostic: vscode.Diagnostic): string | undefined {
        if (diagnostic.code) {
            if (typeof diagnostic.code === 'string') {
                return diagnostic.code;
            }
            if (typeof diagnostic.code === 'object' && diagnostic.code.value) {
                return diagnostic.code.value.toString();
            }
        }
        
        // Try to extract from message if rule is embedded
        const ruleMatch = diagnostic.message.match(/\[([\w:]+)\]/);
        return ruleMatch ? ruleMatch[1] : undefined;
    }

    /**
     * Map VS Code diagnostic severity to SonarQube severity
     */
    private static mapDiagnosticSeverity(severity: vscode.DiagnosticSeverity): string {
        switch (severity) {
            case vscode.DiagnosticSeverity.Error:
                return 'MAJOR';
            case vscode.DiagnosticSeverity.Warning:
                return 'MINOR';
            case vscode.DiagnosticSeverity.Information:
                return 'INFO';
            case vscode.DiagnosticSeverity.Hint:
                return 'INFO';
            default:
                return 'MINOR';
        }
    }

    /**
     * Show actions for SonarQube diagnostics
     */
    private static async showSonarQubeActions(uri: vscode.Uri, diagnostics: vscode.Diagnostic[]) {
        // Create a status bar item for the current file if it has SonarQube issues
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor || activeEditor.document.uri.toString() !== uri.toString()) {
            return;
        }

        const issueCount = diagnostics.length;
        const statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right, 
            200
        );
        
        statusBarItem.text = `$(warning) ${issueCount} SQ issue${issueCount !== 1 ? 's' : ''}`;
        statusBarItem.tooltip = `${issueCount} SonarQube issue${issueCount !== 1 ? 's' : ''} in this file`;
        statusBarItem.command = {
            command: 'workbench.action.showErrorsWarnings',
            title: 'Show Problems'
        };
        statusBarItem.show();

        // Dispose after file changes or editor becomes inactive
        const disposable = vscode.window.onDidChangeActiveTextEditor(() => {
            statusBarItem.dispose();
            disposable.dispose();
        });
    }

    /**
     * Create code actions for SonarQube issues
     */
    public static createCodeActionProvider(): vscode.CodeActionProvider {
        return {
            provideCodeActions: (
                document: vscode.TextDocument,
                range: vscode.Range | vscode.Selection,
                context: vscode.CodeActionContext
            ) => {
                const actions: vscode.CodeAction[] = [];
                
                for (const diagnostic of context.diagnostics) {
                    if (this.isSonarQubeDiagnostic(diagnostic)) {
                        const issue = this.parseDiagnostic(diagnostic, document.uri);
                        
                        // Create "Go to SonarQube Issue" action
                        const goToAction = new vscode.CodeAction(
                            'Navigate to SonarQube Issue',
                            vscode.CodeActionKind.QuickFix
                        );
                        goToAction.command = {
                            command: 'sonarqube.goToFileAndLine',
                            title: 'Go to File and Line',
                            arguments: [issue]
                        };
                        actions.push(goToAction);
                        
                        // Create "Show SonarQube Rule" action if rule is available
                        if (issue.rule) {
                            const showRuleAction = new vscode.CodeAction(
                                `Show SonarQube Rule: ${issue.rule}`,
                                vscode.CodeActionKind.QuickFix
                            );
                            showRuleAction.command = {
                                command: 'vscode.open',
                                title: 'Open SonarQube Rule',
                                arguments: [vscode.Uri.parse(`https://rules.sonarsource.com/csharp/RSPEC-${issue.rule.split(':')[1] || issue.rule}`)]
                            };
                            actions.push(showRuleAction);
                        }
                    }
                }
                
                return actions;
            }
        };
    }
}