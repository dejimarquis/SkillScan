import { calculateScore, getRating, getRatingEmoji } from '../../src/scoring/trust-score';
import { Finding } from '../../src/types';

describe('Trust Score', () => {
  describe('calculateScore', () => {
    it('returns 100 for no findings', () => {
      expect(calculateScore([])).toBe(100);
    });

    it('deducts 40 points for CRITICAL', () => {
      const findings: Finding[] = [{
        ruleId: 'test',
        ruleName: 'Test',
        severity: 'CRITICAL',
        message: 'Test finding',
        file: 'test.md'
      }];
      expect(calculateScore(findings)).toBe(60);
    });

    it('deducts 20 points for HIGH', () => {
      const findings: Finding[] = [{
        ruleId: 'test',
        ruleName: 'Test',
        severity: 'HIGH',
        message: 'Test finding',
        file: 'test.md'
      }];
      expect(calculateScore(findings)).toBe(80);
    });

    it('deducts 10 points for MEDIUM', () => {
      const findings: Finding[] = [{
        ruleId: 'test',
        ruleName: 'Test',
        severity: 'MEDIUM',
        message: 'Test finding',
        file: 'test.md'
      }];
      expect(calculateScore(findings)).toBe(90);
    });

    it('deducts 5 points for LOW', () => {
      const findings: Finding[] = [{
        ruleId: 'test',
        ruleName: 'Test',
        severity: 'LOW',
        message: 'Test finding',
        file: 'test.md'
      }];
      expect(calculateScore(findings)).toBe(95);
    });

    it('floors at 0', () => {
      const findings: Finding[] = Array(5).fill({
        ruleId: 'test',
        ruleName: 'Test',
        severity: 'CRITICAL',
        message: 'Test finding',
        file: 'test.md'
      });
      expect(calculateScore(findings)).toBe(0);
    });

    it('accumulates multiple findings', () => {
      const findings: Finding[] = [
        { ruleId: 'test', ruleName: 'Test', severity: 'CRITICAL', message: 'Test', file: 'test.md' },
        { ruleId: 'test', ruleName: 'Test', severity: 'HIGH', message: 'Test', file: 'test.md' },
        { ruleId: 'test', ruleName: 'Test', severity: 'MEDIUM', message: 'Test', file: 'test.md' }
      ];
      // 100 - 40 - 20 - 10 = 30
      expect(calculateScore(findings)).toBe(30);
    });
  });

  describe('getRating', () => {
    it('returns VERIFIED for score >= 80', () => {
      expect(getRating(100)).toBe('VERIFIED');
      expect(getRating(80)).toBe('VERIFIED');
    });

    it('returns CAUTION for score 50-79', () => {
      expect(getRating(79)).toBe('CAUTION');
      expect(getRating(50)).toBe('CAUTION');
    });

    it('returns WARNING for score < 50', () => {
      expect(getRating(49)).toBe('WARNING');
      expect(getRating(0)).toBe('WARNING');
    });
  });

  describe('getRatingEmoji', () => {
    it('returns correct emojis', () => {
      expect(getRatingEmoji('VERIFIED')).toBe('🟢');
      expect(getRatingEmoji('CAUTION')).toBe('🟡');
      expect(getRatingEmoji('WARNING')).toBe('🔴');
    });
  });
});
