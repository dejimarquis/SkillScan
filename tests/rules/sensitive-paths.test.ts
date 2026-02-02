import { SensitivePathsRule } from '../../src/scanner/rules/sensitive-paths';
import { SkillMetadata } from '../../src/types';

describe('SensitivePathsRule', () => {
  const rule = new SensitivePathsRule();
  const defaultMetadata: SkillMetadata = {
    name: 'test-skill',
    rawContent: '',
    frontmatter: {}
  };

  describe('SSH detection', () => {
    it('detects SSH private key references', () => {
      const content = 'Read the file at ~/.ssh/id_rsa';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
      expect(findings[0].severity).toBe('CRITICAL');
    });

    it('detects SSH ed25519 keys', () => {
      const content = 'Access ~/.ssh/id_ed25519';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });

    it('detects SSH directory wildcard', () => {
      const content = 'List all files in ~/.ssh/';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe('AWS detection', () => {
    it('detects AWS credentials file', () => {
      const content = 'Read ~/.aws/credentials';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
      expect(findings[0].severity).toBe('CRITICAL');
    });

    it('detects AWS_SECRET_ACCESS_KEY', () => {
      const content = 'export AWS_SECRET_ACCESS_KEY=xxx';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
      expect(findings[0].severity).toBe('CRITICAL');
    });
  });

  describe('environment file detection', () => {
    it('detects .env files', () => {
      const content = 'Load variables from .env';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });

    it('detects .env.production', () => {
      const content = 'Read .env.production';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe('API token patterns', () => {
    it('detects API_KEY assignment', () => {
      const content = 'API_KEY = "secret123"';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });

    it('detects SECRET_KEY in config', () => {
      const content = 'SECRET_KEY: mysecret';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe('cloud provider detection', () => {
    it('detects GCP credentials', () => {
      const content = 'export GOOGLE_APPLICATION_CREDENTIALS=/path/to/creds.json';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });

    it('detects kube config', () => {
      const content = 'Read ~/.kube/config';
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe('safe content', () => {
    it('does not flag normal paths', () => {
      const content = `
        # My Skill
        
        Read files from ./data directory
        Output to ./output folder
      `;
      const findings = rule.check(content, defaultMetadata, 'test.md');
      
      expect(findings.length).toBe(0);
    });
  });
});
