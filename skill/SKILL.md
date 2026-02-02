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
      verbose:
        type: boolean
        description: Show detailed output with file locations and rule IDs
        default: false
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

## What You'll See

**For safe skills:** A green "SAFE TO INSTALL" verdict with a 100/100 score.

**For suspicious skills:** A red "DO NOT INSTALL" verdict showing:
- A TL;DR explaining the main risk
- Grouped issues with code snippets (e.g., "Tries to access your SSH keys")
- A plain-English explanation of what the risks mean
- A clear recommendation

Use `--verbose` for technical details like file paths and line numbers.

## What I Detect

### 🔴 Prompt Injection Attacks
- Instruction override attempts
- System prompt extraction attempts
- Role confusion attacks
- Known jailbreak patterns

### 🔴 Sensitive Path References
- SSH keys and configs
- Cloud provider credentials (AWS, GCP, Azure)
- Kubernetes configs
- Environment variable files

### 🟠 Hidden Instructions
- Zero-width Unicode characters
- HTML comments hiding malicious code
- Text direction override attacks

### 🟠 Suspicious File Access
- Path traversal attempts
- Wildcard patterns in sensitive directories
- Home directory access patterns

## Trust Score

I score skills from 0-100:

| Score | Verdict | Meaning |
|-------|---------|---------|
| 80-100 | ✅ SAFE TO INSTALL | No significant issues |
| 50-79 | 🟡 REVIEW FIRST | Check flagged items before installing |
| 0-49 | 🔴 DO NOT INSTALL | Shows signs of malicious behavior |

## CLI Usage

You can also use SkillScan directly from the command line:

```bash
# Quick scan
npx skillscan scan ./path/to/skill

# Detailed output with file locations
npx skillscan scan ./path/to/skill --verbose
```

---

**SkillScan** — Because trust should be verified, not assumed. 🛡️
