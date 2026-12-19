# North Fork · verification

Use Node 24, run `npm ci` and `npm run dev`, then open the printed URL. The root page is playable. The separate [study](../assets/brand/north-fork-study.html) is a still reference.

## Emergency timetable · M3 · 2026-12-19

On studio, T3 Chromium ran the Node 24 Vite development build. Browser button activations and keyboard input exercised the following routes.

1. At 1280 × 800 select Emergency timetable and leave both switches on main. The warning starts at five seconds. At 08:15:05 the shift failed at A with a washout explanation and Retry.
2. Activate Retry. Focus returned to A. Press Enter to line the siding, Space to pause and Space to resume. Dispatch a synthetic window blur. Resume appeared and the countdown paused. Press Space again. A locked under 12 and the warning moved to B. Leave B on main. At 375 × 667 the exit failure identified B and offered Retry.
3. At 375 × 667 start Emergency timetable with focus on A. Press Space, Enter, Tab, Enter, Space to line both switches while paused and resume. The train ran through without signal input and the shift completed after its rear cleared B. Both switch targets measured 74 × 49.5 CSS pixels. The page fit without scrolling.
4. Check the earlier shifts at compact width. In Freight orders choose Mill at A and clear 12. Mill rejected the Port car. In Passing siding throw A, clear both trains, wait for both departure prompts, throw A and B and clear both again. Both trains passed. The emergency bulletin and washout were hidden.

**Automated checks** — The 120 Hz traces cover ignored signals, both missed deadlines, last-tick throws, pause, continuous travel across the diagonal, rear locks and matching car positions and warnings at 24, 60 and 144 Hz. A is due at tick 600 and B at tick 1307. The timer rounds remaining seconds up.

Production Chrome on Studio repeated both missed junctions, Retry and the safe route at 1280 × 800 with keyboard controls and 375 × 667 with emulated taps. Both runs confirmed the countdown stayed fixed while paused. Enter tested the occupied switches at A and B. The shift completed after the rear cleared B.

**Gaps** — No physical touch, application switching, screen reader, audio, hardware frame pacing or device-level fog contrast check. The washout closes the main at the route decision. There is no crash animation.

## Freight orders · M2 · 2026-12-19

On studio, T3 Chromium ran the Vite development build at 1280 × 800 and a 375 × 667 CSS viewport. The playthrough used browser button activation and keyboard events. The automated clicks waited for the visible signal prompts.

1. Select Freight orders. Throw A to Mill and clear 12. Mill rejected the single ● Port car. The mark stayed on the car and the shift failed with no delivery. Retry restored Port on both switches and put focus on A.
2. From A press Space, Tab twice and Enter. The signal showed Requested while paused. Space resumed the run. At Port the mark disappeared and the count reached 1/3. Clear 12 again with B still on Port.
3. Wait for the next load. Throw A to Mill and clear 12. Two ▲ marks followed the cars up the diagonal. The six-unit train braked over 2.4 units and fit exactly. Set B to Mill and clear 12 to leave.
4. Throw A back to Port for the three ● cars and clear 12. The manifest showed 8.1 units, a 3.6-unit braking distance and a siding warning. Set B to Port and clear 12 again. A throw during departure left B locked by 12. After the tail cleared and 12 left the map the shift completed.

5. Switch back to Passing siding. Toggle A and clear both trains. Once both stop, toggle A and B and clear both again. Both trains exited and the original shift completed.

The Studio production build passed both shifts in headless Chrome at 1280 × 800 with keyboard controls and 375 × 667 with emulated taps. Both runs checked wrong-yard failure and retry, departure while paused, the number of visible cargo marks before and after unloading, and rejection of misaligned exits. Enter tested the locked points during departure in both runs.

At phone width the car symbols, yard key, points, signal and manifest fit without scrolling. No physical touch device, screen reader, sound or hardware frame pacing check. Returns and loading take place offscreen. Retry restarts all three orders.

**Automated checks** — Node tests cover both wrong-yard and overlength failures, unloaded state, entry braking positions, exit alignment, rear clearance on adjacent ticks and paused requests replayed at 24, 60 and 144 Hz. The acceptance script also checks built shift controls, yard key and manifest.

## Passing siding · M1 browser walkthrough · 2026-12-19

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
