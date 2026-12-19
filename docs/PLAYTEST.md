# North Fork · M1 verification

Use Node 24, run `npm ci` and `npm run dev`, then open the printed URL. The root page is playable. The separate [study](../assets/brand/north-fork-study.html) is a still reference.

## Browser walkthrough · 2026-12-19

Vite ran on Air. Tests used the T3 Chromium preview on Studio with SwiftShader software rendering, browser button activation, keyboard input and CSS viewport resizing.

1. **Conflict** — Leave A and B on main. Pause, request both signals and resume. Both trains stayed put and the status asked for separate tracks. No request fired later.
2. **Pass** — Restart. Set A to siding and leave B on main. Clear 12 and 47. After about four seconds both stopped, with 12 filling the upper track. Set A to main and B to siding. Clear both again. Both left and the clock stopped at Shift complete.
3. **Tail** — Repeat the pass, releasing only 47 from the middle. Try A about 1.5 seconds later. The engine had passed but the teal boxcar remained on the main. A showed the padlock and 47, refused the throw and stayed on main. The lock released after the tail crossed.
4. **Failure** — Restart, set B to siding and clear 47. Its teal car stopped on the diagonal, B stayed locked and the status explained the 8.1 versus 6 unit mismatch. Retry immediately restored both trains, reset the switches and focused A.
5. **Keyboard** — From that focus press Enter, Space, Tab twice and Enter. A changed to siding, time paused and 12 showed a pending request. Space started 12. A synthetic window blur during entry paused the clock for the 1.2-second observation. Explicit resume is required. The speaker button changed to the muted symbol.

The 1280 × 800 view kept both trains visible on approach. In a 4.2-second simultaneous entry sample, the preview delivered 201 animation callbacks after caching the stationary scenery, up from 34 before caching. This counts browser callbacks, not GPU presentation. At 375 × 667 the failure explanation, Retry and both signal buttons fit without scrolling. The switch number and lock made the reason for a rejected throw visible even with sound muted.

A separate production build check on Studio used headless Chrome with keyboard input at 1280 × 800 and emulated taps at 375 × 667. Both passed the shift and rejected an attempted switch throw under Train 47. Keyboard play covered simultaneous conflicting requests. Emulated taps covered the overlength failure and immediate retry. Compact number plates now sit above the locomotives to keep the cabs visible.

**Gaps** — No physical phone, touch digitizer, native Air GPU benchmark, real application switch, screen reader, grayscale or audible sound check. The camera stays fixed and there is no decorative animation. The narrower layout hides the clock. This shift runs in memory. Campaign saves and offline reload caching are outside M1.

## Automated checks

Run `scripts/accept.sh`. Node tests check measured positions, exact fit, overlength failure, conflicting and independent requests, an occupied approach, pause edits, rear clearance on consecutive ticks and matching 24/60/144 Hz dispatch traces. The script also type-checks, builds and checks controls, bundled icons and the Three.js license.
