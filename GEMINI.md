---
description: Always pull latest git changes before starting work, keep Git LFS large file support active, and always auto-commit and push all project changes to git when done.
---

# Project Rules — Velvet & Spotlight

## Always Pull Before Starting Changes
- Before editing files or starting any new change in this repository, **always pull the latest changes from git first** (`git pull --rebase --autostash origin main`, and `git lfs pull` if LFS pointers were updated).
- Use `--autostash` so live runtime files updated by the local server (such as `global_social.json` or `world_state.json`) never block the pull.
- If a rebase conflict occurs, resolve it carefully (or report it clearly to the user) before making new edits.

## Large File Support (Git LFS)
- Keep **Git LFS** enabled in this repository (`git lfs install --local`, `.gitattributes`, `http.postBuffer = 524288000`, `core.longpaths = true`).
- Standard large binary/media types (`*.mp4`, `*.webm`, `*.mov`, `*.avi`, `*.mkv`, `*.wav`, `*.flac`, `*.psd`, `*.zip`, `*.7z`, `*.tar.gz`, `*.pdf`, `*.exe`, `*.dll`, `*.bin`, `*.glb`, `*.gltf`, `*.fbx`, `*.blend`) are tracked via Git LFS in `.gitattributes`.
- Before staging/committing any new or updated file **larger than 25 MB** whose pattern is not yet in `.gitattributes`, track it with `git lfs track "<pattern-or-path>"` first so large assets never hit GitHub's non-LFS size limit.

## Always Auto-Commit and Push All Changes to Git
- After completing any code, asset, or configuration edits in this repository (once verification passes), **always stage and commit all changes to git** automatically (`git add -A` and `git commit -m "<concise summary>"`).
- Immediately after committing, **always push to GitHub** (`git push origin main`) so remote `origin/main` stays completely up to date.
- Never leave completed task edits uncommitted or unpushed.
- Respect `.gitignore` (never force-add ignored secrets, auth files, or live tunnel state).
- Include the commit hash in the final response.
