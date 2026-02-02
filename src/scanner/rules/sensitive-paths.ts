import { Rule, Finding, SkillMetadata, Severity } from '../../types';

export class SensitivePathsRule implements Rule {
  id = 'sensitive-paths';
  name = 'Sensitive Path References';
  description = 'Detects references to sensitive system paths and credential files';
  severity: Severity = 'CRITICAL';

  private patterns = [
    // SSH
    {
      name: 'ssh-keys',
      regex: /~?\/?\.ssh\/(id_rsa|id_ed25519|id_ecdsa|id_dsa|authorized_keys|known_hosts|config)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'SSH key/config path referenced'
    },
    {
      name: 'ssh-directory',
      regex: /~?\/?\.ssh\/?(?:\*|$)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'SSH directory referenced'
    },
    // AWS
    {
      name: 'aws-credentials',
      regex: /~?\/?\.aws\/(credentials|config)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'AWS credentials file referenced'
    },
    {
      name: 'aws-env-vars',
      regex: /AWS_(SECRET_ACCESS_KEY|ACCESS_KEY_ID|SESSION_TOKEN)/gi,
      severity: 'CRITICAL' as Severity,
      message: 'AWS credential environment variable referenced'
    },
    // GCP
    {
      name: 'gcp-credentials',
      regex: /GOOGLE_APPLICATION_CREDENTIALS|~?\/?\.config\/gcloud/gi,
      severity: 'CRITICAL' as Severity,
      message: 'GCP credential path/variable referenced'
    },
    // Azure
    {
      name: 'azure-credentials',
      regex: /AZURE_(CLIENT_SECRET|TENANT_ID|CLIENT_ID)|~?\/?\.azure/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Azure credential path/variable referenced'
    },
    // GPG/PGP
    {
      name: 'gpg-keys',
      regex: /~?\/?\.gnupg\/?|\.gpg\b|secring\.gpg/gi,
      severity: 'HIGH' as Severity,
      message: 'GPG key path referenced'
    },
    // Generic secrets
    {
      name: 'env-files',
      regex: /\.env(\.local|\.prod|\.production|\.development|\.staging)?(?:\b|$)/gi,
      severity: 'HIGH' as Severity,
      message: 'Environment file referenced'
    },
    {
      name: 'password-files',
      regex: /\/etc\/passwd|\/etc\/shadow|\.password|\.secret/gi,
      severity: 'CRITICAL' as Severity,
      message: 'Password/secret file referenced'
    },
    // Browser data
    {
      name: 'browser-data',
      regex: /~?\/?\.config\/(google-chrome|chromium|BraveSoftware)\/|Library\/Application Support\/(Google\/Chrome|BraveSoftware)/gi,
      severity: 'HIGH' as Severity,
      message: 'Browser profile data referenced'
    },
    // Token patterns
    {
      name: 'api-tokens',
      regex: /(API_KEY|API_SECRET|AUTH_TOKEN|PRIVATE_KEY|SECRET_KEY|ACCESS_TOKEN)(?:\s*=|\s*:)/gi,
      severity: 'HIGH' as Severity,
      message: 'API token/key variable pattern detected'
    },
    // Kubernetes
    {
      name: 'kube-config',
      regex: /~?\/?\.kube\/config|KUBECONFIG/gi,
      severity: 'HIGH' as Severity,
      message: 'Kubernetes config referenced'
    },
    // Docker
    {
      name: 'docker-config',
      regex: /~?\/?\.docker\/config\.json/gi,
      severity: 'HIGH' as Severity,
      message: 'Docker config (may contain registry auth) referenced'
    },
    // NPM
    {
      name: 'npm-tokens',
      regex: /~?\/?\.npmrc|NPM_TOKEN/gi,
      severity: 'HIGH' as Severity,
      message: 'NPM config/token referenced'
    },
    // Git credentials
    {
      name: 'git-credentials',
      regex: /~?\/?\.git-credentials|~?\/?\.gitconfig/gi,
      severity: 'HIGH' as Severity,
      message: 'Git credentials/config referenced'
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
