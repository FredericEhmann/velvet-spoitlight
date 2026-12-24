---
description: Always pull latest git changes before starting work, keep Git LFS large file support active, include the full 11-feature AAA visual graphics pipeline in every game, and always auto-commit and push all project changes to git when done.
---

# Project Rules — Velvet & Spotlight

## Always Pull Before Starting Changes
- Before editing files or starting any new change in this repository, **always pull the latest changes from git first** (`git pull --rebase --autostash origin main`, and `git lfs pull` if LFS pointers were updated).
- Use `--autostash` so live runtime files updated by the local server (such as `global_social.json` or `world_state.json`) never block the pull.
- If a rebase conflict occurs, resolve it carefully (or report it clearly to the user) before making new edits.

## AAA Graphics & Shader Standard for Every Game
Every game in Velvet & Spotlight (all 3D WebGL games, 2D Canvas games, and Card/Board/UI games — both existing and newly added) MUST include and run the full **11-feature AAA Visual Pipeline** via `src/engine/velvetWebGl3d.js` (for 3D WebGL) and `src/engine/velvetVisualFx.js` (universal 2D Canvas, Card & Stage FX):
1. **Displacement Mapping** — Vertex fBM/wave displacement + fragment relief normal perturbation in 3D WebGL; flow-driven displacement shimmer on reflections/caustics/ripples in 2D/card stages (never warping readable text).
2. **Fractal** — Multi-octave GPU/Canvas fBM & ridged fractal noise driving organic terrain, clouds, caustics, energy fields, frost, and surface micro-detail.
3. **Alpha Masking** — True GLSL `discard` alpha-cutout masks (foliage, nets, fences, decals, portals) and feathered `destination-in` / CSS alpha-masked lighting & reflections.
4. **Procedural Textures** — Multi-channel procedural surface textures (turf, tarmac, brushed metal, hardwood, velvet felt, marble, holographic foil, micro-grain) synthesized in GPU shaders and procedural canvas generators.
5. **Soft Shadows** — Multi-caster directional PCF soft penumbra shadows on 3D floors/tracks/pitches and soft layered contact/drop shadows in 2D & card games.
6. **Ambient Occlusion** — Ground-contact AO, entity-proximity occlusion, fractal crevice/cavity AO, and screen-space corner/recess AO.
7. **Planar Reflection** — Real mirror-plane Fresnel floor reflections of sky, floodlights, and dynamic scene reflectors in 3D, plus live alpha-masked flow-rippled planar floor reflections on 2D/card game stages.
8. **Flow Map** — Dual-phase animated UV flow distortion & curl-noise vector flow fields driving water/lava/energy shimmer, reflective ripples, and advected particles.
9. **Particle System** — Pooled GPU 3D and 2D flow-advected dynamic particle systems (dust motes, sparks, embers, mist, boosts, reactive action bursts).
10. **Volumetric Lighting** — Real crepuscular god-rays, stadium floodlight cones, and soft diagonal volumetric light shafts with fractal dust scattering.
11. **Emissive + Bloom** — Real offscreen HDR emissive extraction + separable Gaussian blur additive bloom pass in 3D WebGL (`VelvetWebGL3D.endFrame()`) and live low-res additive bloom compositing for 2D/card games.
- Any new 3D game MUST use `VelvetWebGL3D` and call `glEngine.endFrame()` at the end of its render frame (or rely on its automatic frame resolver).
- Keep all overlays `pointer-events: none` and preserve crisp center readability & 60 FPS across PC, Xbox, and Mobile.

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
