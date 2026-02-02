// Core types for SkillScan

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface Finding {
  ruleId: string;
  ruleName: string;
  severity: Severity;
  message: string;
  file: string;
  line?: number;
  column?: number;
  context?: string;
}

export interface ScanResult {
  skillPath: string;
  skillName: string;
  findings: Finding[];
  score: number;
  rating: 'VERIFIED' | 'CAUTION' | 'WARNING';
  scannedAt: string;
  scanDuration: number;
}

export interface SkillMetadata {
  name: string;
  description?: string;
  version?: string;
  author?: string;
  tools?: ToolDefinition[];
  rawContent: string;
  frontmatter: Record<string, unknown>;
}

export interface ToolDefinition {
  name: string;
  description?: string;
  parameters?: Record<string, unknown>;
}

export interface Rule {
  id: string;
  name: string;
  description: string;
  severity: Severity;
  check(content: string, metadata: SkillMetadata, filePath: string): Finding[];
}

export interface ScanOptions {
  path: string;
  format?: 'json' | 'text' | 'ci';
  verbose?: boolean;
}
