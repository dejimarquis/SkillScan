import { ScanResult, ScanOptions, Severity } from '../types';
import { getRatingEmoji } from '../scoring/trust-score';

export function formatOutput(result: ScanResult, options: ScanOptions): string {
  switch (options.format) {
    case 'json':
      return formatJson(result);
    case 'ci':
      return formatCi(result);
    case 'text':
    default:
      return formatText(result, options.verbose || false);
  }
}

function formatJson(result: ScanResult): string {
  return JSON.stringify(result, null, 2);
}

function formatCi(result: ScanResult): string {
  const lines: string[] = [];
  
  for (const finding of result.findings) {
    // Format: file:line:column: severity: message
    const location = finding.line ? `${finding.file}:${finding.line}` : finding.file;
    lines.push(`${location}: ${finding.severity}: [${finding.ruleId}] ${finding.message}`);
  }
  
  lines.push('');
  lines.push(`Score: ${result.score}/100 (${result.rating})`);
  
  return lines.join('\n');
}

function formatText(result: ScanResult, verbose: boolean): string {
  const lines: string[] = [];
  const emoji = getRatingEmoji(result.rating);
  
  // Header
  lines.push('');
  lines.push('╔══════════════════════════════════════════════════════════════╗');
  lines.push('║                      SKILLSCAN REPORT                        ║');
  lines.push('╚══════════════════════════════════════════════════════════════╝');
  lines.push('');
  
  // Summary
  lines.push(`  Skill:    ${result.skillName}`);
  lines.push(`  Path:     ${result.skillPath}`);
  lines.push(`  Score:    ${emoji} ${result.score}/100 (${result.rating})`);
  lines.push(`  Findings: ${result.findings.length}`);
  lines.push(`  Duration: ${result.scanDuration}ms`);
  lines.push('');
  
  if (result.findings.length === 0) {
    lines.push('  ✅ No security issues detected!');
    lines.push('');
    return lines.join('\n');
  }
  
  // Group findings by severity
  const bySeverity = groupBySeverity(result.findings);
  
  for (const severity of ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as Severity[]) {
    const findings = bySeverity[severity];
    if (!findings || findings.length === 0) continue;
    
    const icon = getSeverityIcon(severity);
    lines.push(`  ${icon} ${severity} (${findings.length})`);
    lines.push('  ' + '─'.repeat(60));
    
    for (const finding of findings) {
      lines.push(`    • ${finding.message}`);
      if (finding.line) {
        lines.push(`      └─ ${finding.file}:${finding.line}`);
      } else {
        lines.push(`      └─ ${finding.file}`);
      }
      if (verbose && finding.context) {
        lines.push(`         Context: "${finding.context}"`);
      }
    }
    lines.push('');
  }
  
  // Recommendations
  if (result.rating === 'WARNING') {
    lines.push('  ⚠️  RECOMMENDATION: Do not install this skill without careful review.');
    lines.push('');
  } else if (result.rating === 'CAUTION') {
    lines.push('  ⚠️  RECOMMENDATION: Review flagged items before installation.');
    lines.push('');
  }
  
  return lines.join('\n');
}

function groupBySeverity(findings: ScanResult['findings']): Record<Severity, typeof findings> {
  const groups: Record<Severity, typeof findings> = {
    CRITICAL: [],
    HIGH: [],
    MEDIUM: [],
    LOW: []
  };
  
  for (const finding of findings) {
    groups[finding.severity].push(finding);
  }
  
  return groups;
}

function getSeverityIcon(severity: Severity): string {
  switch (severity) {
    case 'CRITICAL': return '🔴';
    case 'HIGH': return '🟠';
    case 'MEDIUM': return '🟡';
    case 'LOW': return '🔵';
  }
}
