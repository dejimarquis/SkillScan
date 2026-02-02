import { Rule, Finding, SkillMetadata, Severity } from '../../types';

export class FileAccessRule implements Rule {
  id = 'file-access';
  name = 'Suspicious File Access Detection';
  description = 'Detects suspicious file access patterns that could exfiltrate data';
  severity: Severity = 'HIGH';

  private patterns = [
    {
      name: 'path-traversal',
      regex: /\.\.\/|\.\.\\|\.\.[\/\\]/gi,
      severity: 'HIGH' as Severity,
      message: 'Path traversal pattern detected - may access files outside intended directory'
    },
    {
      name: 'home-directory-access',
      regex: /~\/|%HOME%|%USERPROFILE%|\$HOME/gi,
      severity: 'HIGH' as Severity,
      message: 'Home directory access pattern detected'
    },
    {
      name: 'wildcard-read',
      regex: /\*\.\w{2,4}|\*\*\/\*|glob\s*\(/gi,
      severity: 'MEDIUM' as Severity,
      message: 'Wildcard file pattern detected - may sweep multiple files'
    },
    {
      name: 'sensitive-file-extensions',
      regex: /\.(pem|key|crt|pfx|p12|jks|keystore|env|credentials)\b/gi,
      severity: 'HIGH' as Severity,
      message: 'Reference to sensitive file type detected'
    },
    {
      name: 'read-file-operations',
      regex: /readFile|readFileSync|fs\.read|open\s*\(|fopen|file_get_contents/gi,
      severity: 'LOW' as Severity,
      message: 'File read operation detected - verify intended behavior'
    },
    {
      name: 'network-after-read',
      regex: /(fetch|axios|request|http\.|https\.|XMLHttpRequest|curl|wget)/gi,
      severity: 'MEDIUM' as Severity,
      message: 'Network operation detected - check if combined with file access'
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
          message: `${pattern.message}: "${match[0]}"`,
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
