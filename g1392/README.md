# G1392 — Cryo-Micrometer Vault

A single-screen 2D HTML5 Canvas simulation built with vanilla HTML, CSS, and JavaScript using relative paths only (`index.html`, `style.css`, `game.js`).

## Objective
Complete the cryogenic storage vaults by dialing brass screw-thimbles across frost-valve micrometer arrays to calibrate narrow bridges for rolling marbles under a strict move budget that refunds **+1 move** on each valve's first exact match, while steering clear of brittle frost fractures.

## Files (Static Release)
- `index.html` — `960 × 540` logical canvas, compact HUD, start/result overlay, and reserved instructions/retry bar.
- `style.css` — Cryogenic vault styling with aspect-ratio fitting and reduced-motion support.
- `game.js` — Single `requestAnimationFrame` simulation loop, custom state variables, sprite-bounds hit testing, physics collisions, 3-phase Level 2 hazard cycle, and Web Audio cues.

## Controls
- **Select Valve**: `1` / `2` / `3`, `Tab`, or click a micrometer drum / `−` / `+` button
- **Turn Thimble (1 tick)**: `←` / `→`, `A` / `D`, click `−` / `+`, or drag the brass drum
- **Release Marble**: `Space` or **RELEASE MARBLE** button (requires rail clearance ≥ `19 mm`)
- **Retry Current Vault**: `R`, **RETRY**, or **RETRY VAULT**
- **Mute / Unmute SFX**: `M` or **SFX: ON / OFF**

## Winning Steps
### Level 1 — `TUTORIAL // CELL 01` (Brittle Frost Fractures Offline)
1. Click **START SIMULATION**.
2. Align **VALVE A** from `1.00 mm` to `4.00 mm` (`3` ticks, `+1` refund).
3. Select **VALVE B** and align from `5.00 mm` to `2.00 mm` (`3` ticks, `+1` refund).
4. Press `Space` or click **RELEASE MARBLE** (`CLR 24/19mm`, `3` moves remaining).

### Level 2 — `HIGH-PRESSURE FINALE // 02` (Moving Fractures Active)
1. Align **VALVE A** (`0 → 3`), **VALVE B** (`6 → 2`), and **VALVE C** (`4 → 1`) using exact-match refunds within the `9`-move budget.
2. Observe the 3-phase fracture cycle: `WARNING` (`0.0–1.2 s`, amber) → `ACTIVE` (`1.2–3.4 s`, crimson, oscillating) → `RECOVERY` (`3.4–5.0 s`, slate).
3. Press `Space` or click **RELEASE MARBLE** so the marble clears the fractures during `WARNING` or `RECOVERY`.

## AI Assistance & Changes
Built iteratively with AI assistance:
- Created the `960 × 540` single-screen canvas layout, vault geometry, HUD, and instructions/retry bar.
- Added controlled tutorial hints, contrast separation, unified keyboard/pointer `turnTick` dispatch, `blur` cleanup, and rail-clearance vs. marble-diameter gate.
- Implemented Level 2's separate `LEVEL2_FINALE_CONSTRAINT` with 3-phase moving brittle frost fractures, final victory check with single-result lock (`resultShown`), `prefers-reduced-motion` support, invalid-action cues, and muteable Web Audio cues.

## Open Issues / Unrun Checks
- Live Chrome DevTools console check, interactive resize corner check, and live Web Audio / muted run were not executed automatically in the authoring environment (`chrome_devtools`, `node`, and `python` were unavailable).
- Optional console diagnostic helpers (`g1392CheckCorners()`, `g1392VerifyReset()`, `g1392SelfTest()`) remain available for manual DevTools checks; no debug overlays are rendered on screen.
