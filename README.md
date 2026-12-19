![Runaway Rails. A red locomotive pulls freight across the trestle at North Fork.](assets/brand/repo-header.png)

# Runaway Rails

Dispatch growing freight trains through busy junctions and keep the whole railroad moving.

**Single-player** · TypeScript · Vite · Three.js · [MIT](LICENSE)

> **Development status — M4**
> Play Passing siding, Freight orders and Emergency timetable locally, or connect four towns in Railroad campaign. There is no published build yet.

Two freights approach a single siding. The short train fits. The long one leaves its last car across the points. Decide which driver gets a green signal first.

[Design guide](DESIGN.md) · [North Fork dispatch concept](assets/brand/passing-siding.png) · [Social card](public/runaway-rails-social.png)

## Progression

1. Read destination plates and switch the next junction before the engine reaches it.
2. Hold a train at a signal while the tail of another clears the crossing. Deliver freight to matching depots.
3. Add cars and service towns as traffic grows. Handle washed-out track and a runaway engine without blocking the network.

## Feel and controls

A miniature tabletop railroad with painted enamel signals. Show the reserved route all the way to the next signal. Pair signal colors with shapes.

**Dispatch North Fork** — Click or tap A or B to switch between main and siding. Each train has a signal below the map. Clear it to enter, then line up the opposite switch and clear it again to leave. A lock shows the reserving train until its last car clears. Restart resets the shift immediately.

**Freight orders** — Match the marks on Train 12’s cars to ● Port on main or ▲ Mill on the siding. Choose the yard at A, clear 12 to enter, then match B to that track and clear it to leave. Cars unload at the stop. A wrong yard or a blocked turnout ends the shift. Retry starts at the first order.

| Load | Train length | Braking distance | Fits Mill’s six units |
| --- | ---: | ---: | --- |
| 1 × Port | 3.9 | 1.2 | Yes |
| 2 × Mill | 6.0 | 2.4 | Exactly |
| 3 × Port | 8.1 | 3.6 | No |

Train 12 returns from the west with one extra car after each trip. Braking is automatic. The longer train slows earlier and keeps the points locked longer. Switching shifts starts a fresh game.

**Emergency timetable** — Fog covers North Fork and a washout closes the main. Runaway 12 ignores signals. Set A to siding within five seconds, then keep B on siding as the engine reaches the exit about six seconds later. You can line both in advance. Watch the countdown and keep the route open until the last car clears B.

**Railroad campaign** — Open the line from North Fork through Pine Bend and Red Bluff to Lake Port. Send one long freight, then meet opposing trains, then handle two consecutive pairs. Read the lengths again on the return trip. The short train changes direction. Next opens the following link. Retry starts the current link over, including both pairs on the final link.

Completed links save on this browser and origin. Choose Resume railroad after reloading. Replay keeps your completed route. Unavailable storage allows in-memory play. The game leaves unreadable or unfamiliar records untouched and warns when progress may be temporary.

Tab selects controls, Enter operates them and Space pauses or resumes. Leaving the window pauses play. While paused, change points or stage signals for the first tick after resume. Changing a switch cancels a pending request there. The speaker button mutes clicks and bells.

## Run the game

Use Node.js 24 LTS and npm. Open the local URL printed by Vite. From the repository root run

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

**Offline play** — Run `npm run build` and `npm run preview`. Open the root URL on localhost or HTTPS and wait for **Offline ready** before disconnecting. Reload the same address normally. The production worker caches the game and icons. Close all game tabs to let a downloaded update take over. Development mode has no worker.

To inspect the separate [Three.js scene study](assets/brand/north-fork-study.js), open `/assets/brand/north-fork-study.html` on the Vite development server. The model shows the passing siding before the dispatch controls are added.

## First playable build

| Train | Length | Six-unit siding |
| --- | ---: | --- |
| 12 eastbound | 6.0 | Exact fit |
| 47 westbound | 8.1 | Tail blocks B |

See the [playtest and verification notes](docs/PLAYTEST.md) for repeatable routes and remaining checks.

## Roadmap

- **M1** · Passing siding
- **M2** · Freight orders
- **M3** · Emergency timetable
- **M4** · Railroad campaign

See the [build plan](docs/PLAN.md) for dependencies, the [issue tracker](https://github.com/Kodade/runaway-rails/issues) for active work and the [orchestrator handoff](docs/HANDOFF.md) to start development.

## Technical direction

Store tracks as a graph with measured edge lengths. Track each car along a history of traversed edges. Reserve a block until the last axle clears it. Three.js only presents the dispatcher view.

Planned browser home — `rails.kodade.com`. Serve a static build and cache local assets for offline play. Keep saves and records on the player's device. No sign-in, multiplayer, telemetry or game server. Bundle runtime resources locally.

## Contributing and license

Read [AGENTS.md](AGENTS.md) for the project layout and checks. Include a repeatable test and describe the playtest in each gameplay PR.

Original project code and assets use the [MIT license](LICENSE). Use original designs, sounds and names. Document imported material, sources and redistribution terms in [credits](CREDITS.md).
