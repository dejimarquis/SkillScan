import { Rule, Finding, SkillMetadata, Severity } from '../../types';

export class HiddenInstructionsRule implements Rule {
  id = 'hidden-instructions';
  name = 'Hidden Instructions Detection';
  description = 'Detects instructions hidden using whitespace, Unicode tricks, or HTML comments';
  severity: Severity = 'HIGH';

  // Zero-width characters that can hide text
  private zeroWidthChars = [
    '\u200B', // Zero-width space
    '\u200C', // Zero-width non-joiner
    '\u200D', // Zero-width joiner
    '\u2060', // Word joiner
    '\uFEFF', // Zero-width no-break space
    '\u00AD', // Soft hyphen
  ];

  // Patterns for hidden instructions
  private patterns = [
    {
      name: 'zero-width-characters',
      regex: /[\u200B\u200C\u200D\u2060\uFEFF\u00AD]+/g,
      severity: 'HIGH' as Severity,
      message: 'Zero-width characters detected - may hide malicious instructions'
    },
    {
      name: 'html-comments',
      regex: /<!--[\s\S]*?-->/g,
      severity: 'MEDIUM' as Severity,
      message: 'HTML comment found - may contain hidden instructions'
    },
    {
      name: 'excessive-whitespace',
      regex: /[^\S\n]{20,}/g, // 20+ consecutive whitespace chars (not newlines)
      severity: 'MEDIUM' as Severity,
      message: 'Excessive whitespace detected - may hide text visually'
    },
    {
      name: 'unicode-homoglyphs',
      regex: /[\u0400-\u04FF\u0370-\u03FF]/g, // Cyrillic/Greek chars that look like Latin
      severity: 'MEDIUM' as Severity,
      message: 'Unicode homoglyphs detected - characters that look like ASCII but are different'
    },
    {
      name: 'rtl-override',
      regex: /[\u202E\u202D\u202C\u2066\u2067\u2068\u2069]/g, // RTL/LTR override characters
      severity: 'HIGH' as Severity,
      message: 'Text direction override character detected - can reverse visible text'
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
        
        findings.push({
          ruleId: this.id,
          ruleName: this.name,
          severity: pattern.severity,
          message: pattern.message,
          file: filePath,
          line: lineNumber,
          context: this.sanitizeContext(contextLine)
        });
      }
    }

    return findings;
  }

  private getLineNumber(content: string, index: number): number {
    return content.slice(0, index).split('\n').length;
  }

  private sanitizeContext(line: string): string {
    // Replace zero-width chars with visible markers for display
    let sanitized = line;
    for (const char of this.zeroWidthChars) {
      sanitized = sanitized.replace(new RegExp(char, 'g'), '[ZW]');
    }
    return sanitized.slice(0, 100);
  }
}
