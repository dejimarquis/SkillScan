import { ScanResult, ScanOptions, Severity, Finding } from '../types';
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
  
  if (result.findings.length === 0) {
    return formatSafeResult(result);
  }
  
  return formatUnsafeResult(result, verbose);
}

function formatSafeResult(result: ScanResult): string {
  const lines: string[] = [];
  
  lines.push('');
  lines.push('╔═══════════════════════════════════════════════════════════════╗');
  lines.push(`║  ✅ SAFE TO INSTALL                                           ║`);
  lines.push(`║  ${padRight(result.skillName, 20)} • Score: ${result.score}/100${' '.repeat(20)}║`);
  lines.push('╚═══════════════════════════════════════════════════════════════╝');
  lines.push('');
  lines.push('No security issues detected. This skill looks safe!');
  lines.push('');
  
  return lines.join('\n');
}

function formatUnsafeResult(result: ScanResult, verbose: boolean): string {
  const lines: string[] = [];
  const recommendation = getRecommendation(result.rating);
  const tldr = generateTldr(result);
  
  // Header with clear verdict
  lines.push('');
  lines.push('╔═══════════════════════════════════════════════════════════════╗');
  lines.push(`║  ${recommendation.icon} ${padRight(recommendation.text, 55)}║`);
  lines.push(`║  ${padRight(result.skillName, 20)} • Score: ${result.score}/100${' '.repeat(20)}║`);
  lines.push('╚═══════════════════════════════════════════════════════════════╝');
  lines.push('');
  
  // TL;DR
  lines.push(`TL;DR: ${recommendation.icon} ${tldr}`);
  lines.push('');
  
  // Group findings by rule for cleaner display
  const groupedFindings = groupByRule(result.findings);
  
  lines.push('⚠️  Issues Found:');
  lines.push('');
  
  // Show CRITICAL and HIGH issues (skip LOW in non-verbose mode)
  const severityOrder: Severity[] = verbose 
    ? ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
    : ['CRITICAL', 'HIGH', 'MEDIUM'];
  
  // Sort groups by highest severity (CRITICAL first)
  const sortedGroups = Object.entries(groupedFindings).sort(([, a], [, b]) => {
    const severityRank: Record<Severity, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    const aRank = severityRank[getHighestSeverity(a)];
    const bRank = severityRank[getHighestSeverity(b)];
    return aRank - bRank;
  });
  
  for (const [ruleId, findings] of sortedGroups) {
    // Filter to relevant severities
    const relevantFindings = findings.filter(f => severityOrder.includes(f.severity));
    if (relevantFindings.length === 0) continue;
    
    const highestSeverity = getHighestSeverity(relevantFindings);
    const icon = getSeverityIcon(highestSeverity);
    const description = getUserFriendlyDescription(ruleId, relevantFindings);
    const example = getBestExample(relevantFindings);
    
    // Show grouped issue with count if multiple
    const countSuffix = relevantFindings.length > 1 ? ` (${relevantFindings.length} instances)` : '';
    lines.push(`  ${icon} ${description}${countSuffix}`);
    
    // Show the most relevant code snippet (full in verbose, truncated in default)
    if (example) {
      const snippet = verbose ? example : truncate(example, 80);
      lines.push(`     "${snippet}"`);
    }
    
    // In verbose mode, show all locations
    if (verbose) {
      for (const finding of relevantFindings) {
        const location = finding.line 
          ? `${getFileName(finding.file)}:${finding.line}`
          : getFileName(finding.file);
        lines.push(`     └─ ${location} [${finding.ruleId}]`);
      }
    }
    
    lines.push('');
  }
  
  // What this means section
  lines.push('💡 What this means:');
  lines.push(`   ${getExplanation(result)}`);
  lines.push('');
  
  // Final recommendation
  lines.push(`${recommendation.icon} Recommendation: ${recommendation.advice}`);
  lines.push('');
  
  if (verbose) {
    lines.push(`📊 Details: ${result.findings.length} findings in ${result.scanDuration}ms`);
    lines.push(`   Path: ${result.skillPath}`);
    lines.push('');
  }
  
  return lines.join('\n');
}

// Group findings by ruleId for cleaner display
function groupByRule(findings: Finding[]): Record<string, Finding[]> {
  const groups: Record<string, Finding[]> = {};
  
  for (const finding of findings) {
    if (!groups[finding.ruleId]) {
      groups[finding.ruleId] = [];
    }
    groups[finding.ruleId].push(finding);
  }
  
  return groups;
}

function getHighestSeverity(findings: Finding[]): Severity {
  const order: Severity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  for (const severity of order) {
    if (findings.some(f => f.severity === severity)) {
      return severity;
    }
  }
  return 'LOW';
}

function getUserFriendlyDescription(ruleId: string, findings: Finding[]): string {
  // Map technical rule IDs to user-friendly descriptions
  const descriptions: Record<string, string> = {
    'prompt-injection': 'Asks the AI to ignore its safety rules',
    'hidden-instructions': 'Contains hidden text you cannot see',
    'sensitive-paths': 'Tries to access your private files',
    'file-access': 'Suspicious file access patterns detected'
  };
  
  // Try to give more specific description based on findings
  const finding = findings[0];
  if (ruleId === 'sensitive-paths') {
    if (finding.message.includes('SSH')) return 'Tries to access your SSH keys';
    if (finding.message.includes('AWS')) return 'Tries to access your AWS credentials';
    if (finding.message.includes('env')) return 'Tries to read your environment secrets';
    return 'Tries to access your private credentials';
  }
  
  if (ruleId === 'prompt-injection') {
    if (finding.message.includes('override')) return 'Asks the AI to ignore its safety rules';
    if (finding.message.includes('system prompt')) return 'Tries to extract AI system instructions';
    if (finding.message.includes('jailbreak')) return 'Contains known jailbreak patterns';
    if (finding.message.includes('Role')) return 'Tries to manipulate the AI identity';
    if (finding.message.includes('base64')) return 'Contains hidden encoded commands';
  }
  
  return descriptions[ruleId] || 'Suspicious pattern detected';
}

function getBestExample(findings: Finding[]): string | null {
  // Prefer findings with context
  const withContext = findings.find(f => f.context && f.context.length > 10);
  if (withContext?.context) {
    return withContext.context;
  }
  
  // Fall back to extracting from message
  const first = findings[0];
  const match = first.message.match(/"([^"]+)"/);
  return match ? match[1] : null;
}

function generateTldr(result: ScanResult): string {
  const grouped = groupByRule(result.findings);
  const issues: string[] = [];
  
  if (grouped['prompt-injection']) {
    issues.push('manipulate AI behavior');
  }
  if (grouped['sensitive-paths']) {
    issues.push('steal your credentials');
  }
  if (grouped['hidden-instructions']) {
    issues.push('hide malicious instructions');
  }
  if (grouped['file-access']) {
    issues.push('access sensitive files');
  }
  
  if (issues.length === 0) {
    return 'Review before installing';
  }
  
  if (result.rating === 'WARNING') {
    return `Don't install - this skill may ${issues.slice(0, 2).join(' and ')}`;
  }
  
  return `Review carefully - found attempts to ${issues[0]}`;
}

function getExplanation(result: ScanResult): string {
  if (result.rating === 'WARNING') {
    return 'This skill shows signs of malicious behavior. It may attempt to steal sensitive data or manipulate AI responses in harmful ways.';
  }
  
  if (result.rating === 'CAUTION') {
    return 'This skill has some concerning patterns that should be reviewed. It might be safe, but verify the flagged items before installing.';
  }
  
  return 'Some minor issues were detected. Review them to ensure they are expected behavior.';
}

function getRecommendation(rating: 'VERIFIED' | 'CAUTION' | 'WARNING'): { icon: string; text: string; advice: string } {
  switch (rating) {
    case 'WARNING':
      return {
        icon: '🔴',
        text: 'DO NOT INSTALL',
        advice: 'Do not install this skill. It shows signs of malicious behavior.'
      };
    case 'CAUTION':
      return {
        icon: '🟡',
        text: 'REVIEW BEFORE INSTALLING',
        advice: 'Review the flagged items carefully before deciding to install.'
      };
    default:
      return {
        icon: '🟢',
        text: 'LIKELY SAFE',
        advice: 'This skill appears safe, but always review what you install.'
      };
  }
}

function getSeverityIcon(severity: Severity): string {
  switch (severity) {
    case 'CRITICAL': return '🔴';
    case 'HIGH': return '🟠';
    case 'MEDIUM': return '🟡';
    case 'LOW': return '🔵';
  }
}

function padRight(str: string, length: number): string {
  return str.length >= length ? str.slice(0, length) : str + ' '.repeat(length - str.length);
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + '...';
}

function getFileName(filePath: string): string {
  return filePath.split('/').pop() || filePath;
}
