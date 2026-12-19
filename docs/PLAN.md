# Runaway Rails build plan

[Game design](../README.md) · [Milestones](https://github.com/Kodade/runaway-rails/milestones) · [Contributor guide](../AGENTS.md)

## First decision to test

Two freights approach a single siding. The short train fits. The long one leaves its last car across the points. Decide which driver gets a green signal first.

**M1 is playable locally.** See the [playtest](PLAYTEST.md). Route two opposing trains past one another. Lock occupied points until the last car clears. Allow a failed dispatch to restart. Use simple geometry until the central interaction is convincing. Collect a reproducible playtest before adding content.

**M2 is playable locally.** Match three loads to Port and Mill. The 120 Hz simulation brakes over a longer distance with each car and checks clearance before crediting a stop.

**M3 is playable locally.** Line the siding at both ends before runaway 12 reaches each switch. Fog obscures scenery while the dispatch desk counts down to the next decision.

**M4 is playable locally.** Three links carry one, two and four trains through the same junction. The last pair reverses the length constraint. Version 1 saves a separate completed-link record per stop. Production builds precache integrity-checked game files and retire only previous Runaway Rails caches on activation.

## Delivery order

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 | Scaffold and acceptance checks | — | Run scripts/accept.sh and open the starter preview from a clean checkout. |
| M1 | Passing siding | M0 | Route two opposing trains past one another. Lock occupied points until the last car clears. Allow a failed dispatch to restart. |
| M2 | Freight orders | M1 | Deliver marked cars to matching yards, lengthen consists and show the effect on stopping distance and siding capacity. |
| M3 | Emergency timetable | M2 | Introduce a washed-out segment, poor visibility and a runaway train. Telegraph the hazard before it reaches a junction. |
| M4 | Railroad campaign | M3 | Connect towns across progressively busier shifts. Save campaign progress locally and verify offline keyboard and touch play. |

Use one issue and PR per gameplay milestone. Parallelize independent work inside a milestone after agreeing on shared data and ownership. Update the checklist and README as features become playable.

## Implementation

TypeScript · Vite · Three.js

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Store tracks as a graph with measured edge lengths. Track each car along a history of traversed edges. Reserve a block until the last axle clears it. Three.js only presents the dispatcher view.

Save versioned records locally. Verify empty, corrupt and older saves without overwriting recoverable data. Pause safely on lost focus. Use original assets and maintain [credits](../CREDITS.md).

## Acceptance

Run `scripts/accept.sh` in CI and locally. M0 checks project integrity. M1 adds dispatch traces and checks the built controls. M2 adds order, braking, growth, clearance and replay tests plus freight controls in the build check. M3 adds timed junction decisions, uninterrupted movement, rear clearance, replay and emergency controls. M4 adds campaign traces, storage failures, replay and a post-build offline worker test.

**M1 regression cases** — Test two trains entering a junction on the same tick, a tail across a switch and a paused route change. Compare equivalent routes under different frame rates.

**Playtest** — Click or tap points and signals. Tab cycles controls, Enter toggles and Space pauses dispatch. Try a fresh start, pause and resume, failure and immediate retry. Record what felt controllable, what failed and the precise steps to reproduce it. Check frame pacing on real hardware before expanding visual effects.

Planned browser home — `rails.kodade.com`. Serve a static build and cache local assets for offline play. Release packaging, public deployment and DNS are separate decisions.
