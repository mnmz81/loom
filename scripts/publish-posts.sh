#!/usr/bin/env bash
# Verifies and commits a batch of finished posts or articles on a new branch, opens a PR, waits for its checks,
# waits for you to merge it, then waits for the Deploy run. (main accepts changes only through a PR.)
# Usage: ./scripts/publish-posts.sh "<commit message>" <slug> [<slug> ...] [-- <extra path> ...]
#   e.g. ./scripts/publish-posts.sh "content: typescript posts 3-6 (en + he)" typescript-tsconfig typescript-functions
# Runs test:scripts and the full build first; stops on any failure. Extra paths after `--` are committed too.
# The PR title is the message, with a leading `content:` turned into `feat(content):` (the pr-title check
# allows only Conventional Commit types). Merge it yourself: gh pr merge <n> --squash --admin --delete-branch
set -euo pipefail
cd "$(dirname "$0")/.."
msg="$1"
shift
first="$1"
paths=()
while [ $# -gt 0 ] && [ "$1" != "--" ]; do
  dir=$(ls -d content/{posts,articles,notes}/"$1" 2>/dev/null | head -1)
  [ -n "$dir" ] || { echo "$1: not in content/posts, articles or notes" >&2; exit 1; }
  paths+=("$dir")
  python3 scripts/reading-time.py "$1"
  shift
done
[ "${1:-}" = "--" ] && shift && paths+=("$@")
[ "$(git branch --show-current)" = "main" ] || { echo "run from main" >&2; exit 1; }
./scripts/with-node.sh npm run test:scripts >/dev/null
./scripts/with-node.sh npm run build >/dev/null

branch="content/$first-$(date +%Y%m%d-%H%M)"
title="${msg/#content:/feat(content):}"
git switch -q -c "$branch"
git add -- "${paths[@]}"
git commit -q -m "$msg"
git push -q -u origin "$branch"
pr=$(gh pr create --base main --head "$branch" --title "$title" --body "$msg" | tail -1 | grep -oE '[0-9]+$')
echo "PR #$pr: $(gh pr view "$pr" --json url --jq .url)"
sleep 20
gh pr checks "$pr" --watch --interval 20 --fail-fast >/dev/null || { gh pr checks "$pr"; exit 1; }
echo "Checks green. Merge it: gh pr merge $pr --squash --admin --delete-branch"
until [ "$(gh pr view "$pr" --json state --jq .state)" = "MERGED" ]; do sleep 15; done

git switch -q main
git pull -q --ff-only origin main
git branch -q -D "$branch" 2>/dev/null || true
git log --oneline -1
sleep 5
run=$(gh run list --branch main --workflow Deploy --limit 1 --json databaseId --jq '.[0].databaseId')
gh run watch "$run" --exit-status >/dev/null
gh run list --workflow Deploy --limit 1 --json conclusion,headSha,workflowName
