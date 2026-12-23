---
description: Always commit all project changes to git automatically after completing edits.
---

# Project Rules — Velvet & Spotlight

## Always Auto-Commit Changes to Git
- After completing any code, asset, or configuration edits in this repository (once verification passes), **always stage and commit all changes to git** automatically (`git add -A` and `git commit -m "<concise summary>"`) before replying to the user.
- Never leave completed task edits uncommitted in the working tree.
- Respect `.gitignore` (never force-add ignored secrets, auth files, tunnel URLs, or binaries).
- Include the commit hash in the final response.
