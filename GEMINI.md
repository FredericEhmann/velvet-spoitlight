---
description: Always pull latest git changes before starting work, and always auto-commit all project changes to git when done.
---

# Project Rules — Velvet & Spotlight

## Always Pull Before Starting Changes
- Before editing files or starting any new change in this repository, **always pull the latest changes from git first** (`git pull --rebase --autostash origin main`).
- Use `--autostash` so live runtime files updated by the local server (such as `global_social.json` or `world_state.json`) never block the pull.
- If a rebase conflict occurs, resolve it carefully (or report it clearly to the user) before making new edits.

## Always Auto-Commit Changes to Git
- After completing any code, asset, or configuration edits in this repository (once verification passes), **always stage and commit all changes to git** automatically (`git add -A` and `git commit -m "<concise summary>"`) before replying to the user.
- Never leave completed task edits uncommitted in the working tree.
- Respect `.gitignore` (never force-add ignored secrets, auth files, tunnel URLs, or binaries).
- Include the commit hash in the final response.
