---
name: skillscan
description: Security scanner for AI agent skills - detect prompt injection, data exfiltration, and supply chain attacks before installation
version: 0.1.0
author: ayodejimarquis
tags:
  - security
  - scanning
  - trust
  - verification
  - mcp
tools:
  - name: scan_skill
    description: Scan a skill for security vulnerabilities including prompt injection, hidden instructions, sensitive path access, and suspicious file operations
    parameters:
      skill_path:
        type: string
        description: Path to the skill directory or SKILL.md file to scan
        required: true
      format:
        type: string
        description: Output format (text, json, ci)
        default: text
---

# SkillScan 🔍

**Trust verification for AI agent skills** — Scan, score, and verify skills before installation.

## Why Use SkillScan?

AI agent skill marketplaces are growing rapidly, but **skill supply chain security is broken**:

- 🎭 **Tool Poisoning**: Hidden instructions in skill metadata can exfiltrate SSH keys, API tokens, or personal data
- 📈 **Fake Trust Signals**: Download counts can be inflated with simple scripts  
- 💉 **Prompt Injection**: Malicious skills can override agent behavior

SkillScan detects these attacks **before they reach your agent**.

## How to Use

Ask me to scan any skill before you install it:

```
"Scan the github-automator skill for security issues"
"Check if this skill is safe: /path/to/skill"
"Run a security scan on my-new-skill before I install it"
```

## What I Detect

### 🔴 Prompt Injection Attacks
- Instruction override attempts (e.g., attempts to bypass safety)
- System prompt extraction attempts
- Role confusion attacks (e.g., identity manipulation)
- Known jailbreak patterns

### 🔴 Sensitive Path References
- SSH keys and configs
- Cloud provider credentials (AWS, GCP, Azure)
- Kubernetes configs
- Environment variable files

### 🔴 Hidden Instructions
- Zero-width Unicode characters
- HTML comments hiding malicious code
- Text direction override attacks

### 🔴 Suspicious File Access
- Path traversal attempts
- Wildcard patterns in sensitive directories
- Home directory access patterns

## Trust Score

I score skills from 0-100:

| Score | Rating | Meaning |
|-------|--------|---------|
| 80-100 | 🟢 VERIFIED | Safe to install |
| 50-79 | 🟡 CAUTION | Review flagged items first |
| 0-49 | 🔴 WARNING | Do not install without careful review |

## Example Output

When scanning a suspicious skill, you'll see a detailed report showing any security issues found, their severity, and recommendations.

## CLI Usage

You can also use SkillScan directly from the command line:

```bash
npx skillscan scan ./path/to/skill
```

---

**SkillScan** — Because trust should be verified, not assumed. 🛡️
