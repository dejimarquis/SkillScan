import { Finding, Severity } from '../types';

const SEVERITY_WEIGHTS: Record<Severity, number> = {
  CRITICAL: 40,
  HIGH: 20,
  MEDIUM: 10,
  LOW: 5
};

export function calculateScore(findings: Finding[]): number {
  const baseScore = 100;
  
  let deductions = 0;
  for (const finding of findings) {
    deductions += SEVERITY_WEIGHTS[finding.severity];
  }
  
  // Floor at 0, ceiling at 100
  return Math.max(0, Math.min(100, baseScore - deductions));
}

export function getRating(score: number): 'VERIFIED' | 'CAUTION' | 'WARNING' {
  if (score >= 80) return 'VERIFIED';
  if (score >= 50) return 'CAUTION';
  return 'WARNING';
}

export function getRatingEmoji(rating: 'VERIFIED' | 'CAUTION' | 'WARNING'): string {
  switch (rating) {
    case 'VERIFIED': return '🟢';
    case 'CAUTION': return '🟡';
    case 'WARNING': return '🔴';
  }
}
