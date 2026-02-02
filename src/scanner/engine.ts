import * as fs from 'fs';
import * as path from 'path';
import { ScanOptions, ScanResult, Finding, SkillMetadata } from '../types';
import { parseSkillMd } from './parsers/skillmd';
import { parseSkillJson } from './parsers/skilljson';
import { getAllRules } from './rules';
import { calculateScore, getRating } from '../scoring/trust-score';

export class ScanEngine {
  async scan(options: ScanOptions): Promise<ScanResult> {
    const startTime = Date.now();
    const { path: skillPath } = options;
    
    const stats = fs.statSync(skillPath);
    const isDirectory = stats.isDirectory();
    
    const filesToScan = isDirectory 
      ? this.discoverFiles(skillPath)
      : [skillPath];
    
    const allFindings: Finding[] = [];
    let skillName = path.basename(skillPath);
    
    for (const file of filesToScan) {
      const content = fs.readFileSync(file, 'utf-8');
      const metadata = this.parseFile(file, content);
      
      if (metadata.name) {
        skillName = metadata.name;
      }
      
      const rules = getAllRules();
      for (const rule of rules) {
        const findings = rule.check(content, metadata, file);
        allFindings.push(...findings);
      }
    }
    
    const score = calculateScore(allFindings);
    const rating = getRating(score);
    
    return {
      skillPath,
      skillName,
      findings: allFindings,
      score,
      rating,
      scannedAt: new Date().toISOString(),
      scanDuration: Date.now() - startTime
    };
  }
  
  private discoverFiles(dirPath: string): string[] {
    const files: string[] = [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      
      if (entry.isDirectory()) {
        // Skip node_modules and hidden directories
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules') {
          files.push(...this.discoverFiles(fullPath));
        }
      } else {
        // Include relevant skill files
        const ext = path.extname(entry.name).toLowerCase();
        const name = entry.name.toLowerCase();
        
        if (name === 'skill.md' || name === 'skill.json' || 
            ext === '.md' || ext === '.json' || ext === '.yaml' || ext === '.yml') {
          files.push(fullPath);
        }
      }
    }
    
    return files;
  }
  
  private parseFile(filePath: string, content: string): SkillMetadata {
    const ext = path.extname(filePath).toLowerCase();
    const name = path.basename(filePath).toLowerCase();
    
    if (name === 'skill.md' || ext === '.md') {
      return parseSkillMd(content);
    }
    
    if (name === 'skill.json' || ext === '.json') {
      return parseSkillJson(content);
    }
    
    // Default metadata for other files
    return {
      name: path.basename(filePath),
      rawContent: content,
      frontmatter: {}
    };
  }
}
