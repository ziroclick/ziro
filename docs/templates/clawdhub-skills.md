# ClawdHub Skills - Programming Patterns

*Selected patterns from ClawdHub skills (coding-agent, skill-creator, github, tmux)*

---

## 1. Coding Agent Pattern (PTY + Background)

**When:** Running external coding agents (Codex, Claude Code, etc.)

**Always use `pty:true`:**

```bash
# ✅ Correct - with PTY
bash pty:true workdir:~/project command:"codex exec 'Add error handling'"

# ❌ Wrong - no PTY, agent may break
bash command:"codex exec 'Add error handling'"
```

**For long-running tasks:**

```bash
# Start in background
bash pty:true workdir:~/project background:true command:"codex exec 'Build a snake game'"

# Monitor with sessionId
process action:log sessionId:XXX
process action:poll sessionId:XXX

# Send input if needed
process action:submit sessionId:XXX data:"y"
```

**Key insight:** Coding agents are interactive terminal apps. Without PTY, output breaks or agent hangs.

---

## 2. Skill Anatomy Pattern

**Structure for creating reusable knowledge:**

```
skill-name/
├── SKILL.md (required)
│   ├── YAML frontmatter: name, description
│   └── Markdown instructions
├── scripts/         # Executable code
├── references/      # Documentation to load as needed
└── assets/          # Files for output (templates, icons)
```

**SKILL.md frontmatter:**

```yaml
---
name: skill-name
description: "What it does + when to use it. This is the triggering mechanism."
---
```

**Progressive disclosure:**
1. Metadata (name + description) - Always loaded
2. SKILL.md body - When skill triggers
3. References - As needed by context

---

## 3. GitHub CLI Pattern (gh)

**Check PR status:**

```bash
gh pr checks 55 --repo owner/repo
gh run list --repo owner/repo --limit 10
gh run view <run-id> --repo owner/repo --log-failed
```

**API for advanced queries:**

```bash
gh api repos/owner/repo/pulls/55 --jq '.title, .state, .user.login'
gh issue list --repo owner/repo --json number,title --jq '.[] | "\(.number): \(.title)"'
```

---

## 4. Tmux Parallel Execution Pattern

**Run multiple coding agents in parallel:**

```bash
SOCKET="${TMPDIR:-/tmp}/codex-army.sock"

# Create sessions
for i in 1 2 3 4 5; do
  tmux -S "$SOCKET" new-session -d -s "agent-$i"
done

# Launch agents in different workdirs
tmux -S "$SOCKET" send-keys -t agent-1 "cd /tmp/project1 && codex --yolo 'Fix bug X'" Enter
tmux -S "$SOCKET" send-keys -t agent-2 "cd /tmp/project2 && codex --yolo 'Fix bug Y'" Enter

# Poll for completion (check prompt returned)
for sess in agent-1 agent-2; do
  if tmux -S "$SOCKET" capture-pane -p -t "$sess" -S -3 | grep -q "❯"; then
    echo "$sess: DONE"
  fi
done
```

**Tips:**
- Use separate git worktrees for parallel fixes
- `pnpm install` first before running codex in fresh clones
- Check for shell prompt (`❯` or `$`) to detect completion
- Use `--yolo` or `--full-auto` for non-interactive fixes

---

## 5. Progress Update Pattern

**For background tasks, keep user informed:**

1. Send 1 short message when starting (what's running + where)
2. Only update when something changes:
   - Milestone completes
   - Agent asks a question
   - Agent finishes (include what changed)

**Auto-notify on completion:**

```bash
... your task here.

When completely finished, run: openclaw gateway wake --text "Done: [summary]" --mode now
```

---

## 6. Git Worktree Pattern

**Fix multiple issues in parallel:**

```bash
# Create worktrees for each issue
git worktree add -b fix/issue-78 /tmp/issue-78 main
git worktree add -b fix/issue-99 /tmp/issue-99 main

# Launch agent in each
bash pty:true workdir:/tmp/issue-78 background:true command:"codex --yolo 'Fix issue #78...'"

# Create PRs after
cd /tmp/issue-78 && git push -u origin fix/issue-78

# Cleanup
git worktree remove /tmp/issue-78
```

---

## 7. Context Management Pattern

**Keep skills lean:**

- Default assumption: Model is already smart
- Challenge each piece of information: "Does it justify its token cost?"
- Prefer concise examples over verbose explanations

**Match specificity to task fragility:**

| Freedom Level | When to Use |
|--------------|-------------|
| High (text) | Multiple valid approaches, context-dependent |
| Medium (pseudocode) | Preferred pattern exists, some variation OK |
| Low (specific scripts) | Fragile operations, consistency critical |

---

*Generated: 2026-02-02 from ClawdHub skills*
