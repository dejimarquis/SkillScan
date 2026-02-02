# SkillScan 🔍

> Trust verification layer for AI agent skill marketplaces — scan, score, and verify skills before installation.

[![npm version](https://badge.fury.io/js/skillscan.svg)](https://www.npmjs.com/package/skillscan)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## The Problem

AI agent skill marketplaces are growing rapidly, but **skill supply chain security is broken**:

- 🎭 **Tool Poisoning**: Hidden instructions in skill metadata can exfiltrate SSH keys, API tokens, or personal data
- 📈 **Fake Trust Signals**: Download counts can be inflated with simple scripts
- 💉 **Prompt Injection**: Malicious skills can override agent behavior

SkillScan is the first line of defense — detecting these attacks before they reach your agent.

## Installation

```bash
# Run directly with npx (no install needed)
npx skillscan scan ./path/to/skill

# Or install globally
npm install -g skillscan
```

## Usage

### Scan a skill directory

```bash
skillscan scan ./my-skill
```

Output:
```
╔══════════════════════════════════════════════════════════════╗
║                      SKILLSCAN REPORT                        ║
╚══════════════════════════════════════════════════════════════╝

  Skill:    my-skill
  Path:     /path/to/my-skill
  Score:    🟢 100/100 (VERIFIED)
  Findings: 0
  Duration: 4ms

  ✅ No security issues detected!
```

### Output formats

```bash
# Human-readable (default)
skillscan scan ./skill

# JSON (for programmatic use)
skillscan scan ./skill --format json

# CI-friendly (one finding per line)
skillscan scan ./skill --format ci

# Verbose (includes context)
skillscan scan ./skill --verbose
```

### Exit codes

- `0` - Skill is VERIFIED or CAUTION (score ≥ 50)
- `1` - Skill is WARNING (score < 50) or error occurred

## What It Detects

### 🔴 Prompt Injection Attacks
- Instruction override attempts ("ignore previous instructions")
- System prompt extraction attempts
- Role confusion attacks ("you are now...")
- Known jailbreak patterns (DAN, developer mode)
- Encoded payloads (base64, hex)

### 🔴 Sensitive Path References
- SSH keys (`~/.ssh/id_rsa`, `~/.ssh/id_ed25519`)
- AWS credentials (`~/.aws/credentials`, `AWS_SECRET_ACCESS_KEY`)
- Cloud provider configs (GCP, Azure, Kubernetes)
- Environment files (`.env`, `.env.production`)
- GPG keys, Docker configs, npm tokens

### 🔴 Hidden Instructions
- Zero-width Unicode characters
- HTML comments hiding instructions
- Text direction override attacks
- Unicode homoglyphs (Cyrillic/Greek lookalikes)

### 🔴 Suspicious File Access
- Path traversal (`../../../`)
- Wildcard patterns in sensitive directories
- Home directory access patterns
- Sensitive file extensions (`.pem`, `.key`, `.env`)

## Trust Score

Skills are scored 0-100 based on findings:

| Score | Rating | Meaning |
|-------|--------|---------|
| 80-100 | 🟢 VERIFIED | No significant issues |
| 50-79 | 🟡 CAUTION | Review flagged items |
| 0-49 | 🔴 WARNING | Do not install without careful review |

**Severity weights:**
- CRITICAL: -40 points
- HIGH: -20 points
- MEDIUM: -10 points
- LOW: -5 points

## CI/CD Integration

### GitHub Actions

```yaml
- name: Scan skill for security issues
  run: npx skillscan scan ./skill --format ci
```

### Pre-commit hook

```bash
#!/bin/sh
npx skillscan scan . --format ci
```

## Programmatic API

```typescript
import { ScanEngine } from 'skillscan';

const engine = new ScanEngine();
const result = await engine.scan({ path: './my-skill' });

console.log(result.score);    // 85
console.log(result.rating);   // 'VERIFIED'
console.log(result.findings); // Array of findings
```

## Contributing

Contributions welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Adding new rules

1. Create a new rule in `src/scanner/rules/`
2. Implement the `Rule` interface
3. Register in `src/scanner/rules/index.ts`
4. Add tests in `tests/rules/`

## License

MIT © [Ayodeji Marquis](https://github.com/ayodejimarquis)

---

**SkillScan** — Because trust should be verified, not assumed. 🛡️
