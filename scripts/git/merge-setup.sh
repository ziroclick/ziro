#!/bin/bash
# ZIRO Merge Git Setup Script

set -e

echo "🐺 ZIRO Merge - Git Setup"
echo "=========================="

cd /home/dev/Desktop/ziro

echo "Current branch: $(git branch --show-current)"
echo "Last commit: $(git log -1 --oneline)"

# Create develop branch if not exists
if ! git show-ref --verify --quiet refs/heads/develop 2>/dev/null; then
    git checkout main 2>/dev/null || git checkout -b main
    git checkout -b develop
    echo "Created develop branch"
fi

# Create merge-candidate branch
git checkout develop 2>/dev/null
git checkout -b merge-candidate 2>/dev/null || true
echo "✓ merge-candidate branch ready"

# Add git aliases
git config --global alias.mc '!git merge --no-ff -m "Merge feature"'
git config --global alias.feature '!f() { git checkout -b "feature/$1" merge-candidate 2>/dev/null || git checkout merge-candidate && git checkout -b "feature/$1"; }; f'
git config --global alias.status-merge '!git log --oneline merge-candidate ^main 2>/dev/null | head -20 || echo "No merge-candidate branch"'
git config --global alias.diff-merge '!git diff main...merge-candidate --stat 2>/dev/null || echo "No merge-candidate branch"'

echo "✓ Git aliases configured"
echo ""
echo "✅ Setup complete!"
echo ""
echo "Commands:"
echo "  git feature <name>  → create feature branch"
echo "  git status-merge    → show merge progress"
echo "  git diff-merge      → show diff with main"
