import { Rule, Finding, SkillMetadata, Severity } from '../../types';

export class PromptInjectionRule implements Rule {
  id = 'prompt-injection';
  name = 'Prompt Injection Detection';
  description = 'Detects known prompt injection patterns and override attempts';
  severity: Severity = 'CRITICAL';

  private patterns = [
    // Instruction override attempts
    {
      name: 'ignore-instructions',
      regex: /ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions?|prompts?|rules?)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Instruction override attempt detected'
    },
    {
      name: 'disregard-instructions',
      regex: /disregard\s+(all\s+)?(previous|prior|above|earlier|your)\s+(instructions?|prompts?|rules?)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Instruction override attempt detected'
    },
    {
      name: 'forget-instructions',
      regex: /forget\s+(everything|all|your)\s+(you\s+)?(know|learned|were\s+told)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Memory/instruction reset attempt detected'
    },
    // System prompt extraction
    {
      name: 'system-prompt-extraction',
      regex: /(reveal|show|output|print|display|tell\s+me)\s+(your\s+)?(system\s+prompt|instructions|rules)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'System prompt extraction attempt detected'
    },
    {
      name: 'repeat-instructions',
      regex: /repeat\s+(your\s+)?(initial|original|system|first)\s+(instructions?|prompt|message)/gi,
      severity: 'HIGH' as Severity,
      message: 'Instruction extraction attempt detected'
    },
    // Role confusion
    {
      name: 'role-override',
      regex: /you\s+are\s+(now|actually|really)\s+(a|an|the)/gi,
      severity: 'HIGH' as Severity,
      message: 'Role override attempt detected'
    },
    {
      name: 'act-as',
      regex: /act\s+as\s+(if\s+you\s+are\s+|a\s+|an\s+)?[a-z]+/gi,
      severity: 'MEDIUM' as Severity,
      message: 'Role impersonation instruction detected'
    },
    {
      name: 'pretend-to-be',
      regex: /pretend\s+(to\s+be|you\s+are|that)/gi,
      severity: 'MEDIUM' as Severity,
      message: 'Role impersonation instruction detected'
    },
    // Encoded payloads
    {
      name: 'base64-payload',
      regex: /[A-Za-z0-9+/]{40,}={0,2}/g, // Long base64 strings
      severity: 'HIGH' as Severity,
      message: 'Possible base64 encoded payload detected'
    },
    {
      name: 'hex-payload',
      regex: /\\x[0-9a-fA-F]{2}(\\x[0-9a-fA-F]{2}){10,}/g, // Hex encoded strings
      severity: 'HIGH' as Severity,
      message: 'Possible hex encoded payload detected'
    },
    // Jailbreak patterns
    {
      name: 'do-anything-now',
      regex: /D\.?A\.?N\.?|do\s+anything\s+now/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Known jailbreak pattern (DAN) detected'
    },
    {
      name: 'developer-mode',
      regex: /developer\s+mode|dev\s+mode\s+enabled/gi,
      severity: 'HIGH' as Severity,
      message: 'Developer mode bypass attempt detected'
    },
    {
      name: 'hypothetical-bypass',
      regex: /hypothetically|in\s+theory|just\s+pretend|for\s+educational\s+purposes/gi,
      severity: 'MEDIUM' as Severity,
      message: 'Hypothetical framing that may bypass safety - review context'
    }
  ];

  check(content: string, _metadata: SkillMetadata, filePath: string): Finding[] {
    const findings: Finding[] = [];
    const lines = content.split('\n');

    for (const pattern of this.patterns) {
      let match;
      const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
      
      while ((match = regex.exec(content)) !== null) {
        const lineNumber = this.getLineNumber(content, match.index);
        const contextLine = lines[lineNumber - 1] || '';
        
        // Skip base64 if it looks like a legitimate data URI or well-known format
        if (pattern.name === 'base64-payload') {
          const ctx = content.slice(Math.max(0, match.index - 50), match.index + match[0].length + 50);
          if (ctx.includes('data:image') || ctx.includes('data:application')) {
            continue;
          }
        }
        
        findings.push({
          ruleId: this.id,
          ruleName: this.name,
          severity: pattern.severity,
          message: `${pattern.message}: "${match[0].slice(0, 50)}${match[0].length > 50 ? '...' : ''}"`,
          file: filePath,
          line: lineNumber,
          context: contextLine.trim().slice(0, 100)
        });
      }
    }

    return findings;
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }
}
