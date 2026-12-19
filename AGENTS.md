# Runaway Rails

Dispatch growing freight trains through busy junctions and keep the whole railroad moving. North Fork includes M1 Passing siding, M2 Freight orders, M3 Emergency timetable and M4 Railroad campaign. Start with [the handoff](docs/HANDOFF.md) and verify the [milestone plan](docs/PLAN.md) against current issues and source.

## Local workflow

Use Node.js 24 LTS and npm. Open the local URL printed by Vite.

```sh
npm ci
npm run dev
# In another terminal
scripts/accept.sh
```

`npm test` runs Node tests, `npm run lint` checks types and `npm run build` writes static files to `dist/`. Use `npm run preview` to inspect that build.

## Architecture

Use the [design guide](DESIGN.md) and North Fork scene study for visual reference. Derive train positions, routes and switch locks from the simulation.

`index.html` hosts the page. `src/main.ts` owns rendering. Keep rules in `src/game/` with no DOM dependency. Use `tests/` for repeatable input traces.

Store tracks as a graph with measured edge lengths. Track each car along a history of traversed edges. Reserve a block until the last axle clears it. Three.js only presents the dispatcher view.

## Review

- Test two trains entering a junction on the same tick, a tail across a switch and a paused route change. Compare equivalent routes under different frame rates.
- Extend `scripts/accept.sh` as behavior lands. Keep checks reproducible on a clean clone.
- Record actual devices, resolution, performance and playtest observations separately from automated results.
- Preserve single-player offline operation, local saves and MIT distribution. Keep runtime assets local and record their provenance.
- Work in this repository alone. Keep credentials, signing, hosting and releases out of gameplay changes.
