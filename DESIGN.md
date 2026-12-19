# Runaway Rails

![A red cab unit hauling boxcars over the river at North Fork.](assets/brand/repo-header.png)

On the poster, the locomotive fills the frame. At the dispatch desk, the last car matters just as much as the engine. Keep both ends of a train and the switches they occupy in view.

## First shift · North Fork

![Train 12 waits in the passing siding. Train 47 heads west over switch A, which is locked until the rear clears.](assets/brand/passing-siding.png)

The illustration shows a proposed M1 decision at 08:15. The playable M1 view widens to 28 units so both approaches fit. The [Three.js study](assets/brand/north-fork-study.js) renders the miniature scenery and both trains. The HUD is an illustration layered over that render.

To inspect the model, run `npm ci` and `npm run dev`. Open `/assets/brand/north-fork-study.html` at the local Vite address. This separate view draws one frame using the [track fixture](src/game/siding.ts). The game shares the miniature models, with independent controls and rendering.

### Read the scene

- **12 eastbound** — A red engine, a boxcar and a tanker wait on the upper siding. The signal ahead of the cab is red. A horizontal bar and HOLD label repeat the instruction.
- **47 westbound** — A blue engine heads left with a boxcar, log wagon and teal boxcar. Mint chevrons show the cleared direction. The last teal car determines when switch A can move.
- **Switch A** — The blue locomotive is crossing the west points. Keep the letter visible, show a padlock and explain why a throw is unavailable. Release the switch only when the rear of the train has cleared its protected area.
- **Switch B** — The east points sit just before the bridge. Show the available alignment with a fork symbol. A free switch alone does not authorize entry into an occupied block.

### The siding test

The main runs from west to east with points at x = −5 and +5. The siding rises toward the mountains. Its straight usable length runs from −3 to +3, giving six track units. Map positive north to negative world Z.

| Train | Vehicles including engine | Length with 0.3 gaps | Fits the siding |
| --- | ---: | ---: | --- |
| 12 | 3 × 1.8 | 6.0 | Exactly |
| 47 | 4 × 1.8 | 8.1 | No |

The study places 12’s vehicle centers at −2.1, 0 and +2.1. The end faces just meet the limits. Retain both length cases as regression tests. If the simulation adds clearance margins, reflect the same usable length in the dispatcher’s preview. Base switch locking on the actual occupied route, including the tail across consecutive edges.

## The miniature railway

- **Camera** — Start with an orthographic camera covering 20 world units horizontally. Look from the south about 53° down. Keep west on the left. Fit both throats of the siding on screen. Keep the camera steady when a signal changes.
- **Landmarks** — Put the depot and water tower south of the line, a steel bridge to the east and the dark tree line to the north. Leave the space around the track clear. Use warm directional light, short shadows, flat-shaded pines and a glacial river.
- **Rolling stock** — Give engines a raised cab, twin dark windows, a round lamp and cream stripes. Use the roof for the train number. Make logs, tankers and boxcars distinct from above. Keep couplers visible at the default zoom.
- **Track** — Two pale rails over darker timber ties and gravel. Keep the two rails continuous over the bridge. The selected route must follow the switch geometry all the way to the next signal. Reuse the graph for rendering and occupancy.
- **Performance** — The one-frame study uses individual meshes to make the shapes easy to inspect. Instance trees, sleepers, wheels and other repeating parts for play. Cap shadow resolution and pixel ratio on small devices. Measure before adding weather. Preserve signals and train silhouettes at the lowest detail setting.

## Identity and files

The [locomotive badge](assets/brand/mark.svg) uses the red nose, a centered amber lamp and two ivory chevrons from the [travel poster](assets/brand/north-fork.png). Leave one lamp diameter around it. Use the simplified single chevron at 32 px and below.

The [wordmark](assets/brand/wordmark.svg) has original geometric letters with an eleven-degree forward lean. RUNAWAY is ivory, RAILS is gold and the three red bars sit beside the R. Preserve the stagger and line spacing. Below 160 CSS px use the badge and a plain text title. Set Ködade Arcade once above the wordmark.

| Use | Files |
| --- | --- |
| Repository | [1600 × 500 header](assets/brand/repo-header.png) |
| Link previews | [1200 × 630 sharing image](public/runaway-rails-social.png) |
| Tab | [SVG](public/icons/favicon.svg) · [16](public/icons/icon-16.png) · [32](public/icons/icon-32.png) |
| App | [180](public/icons/icon-180.png) · [192](public/icons/icon-192.png) · [512](public/icons/icon-512.png) · [1024](public/icons/icon-1024.png) |
| Dispatch | [Symbols](public/icons/instruments.svg) · engine, switch, signal, siding, freight, locked, clock |
| Menus | [Controls](public/icons/controls.svg) · play, pause, restart, sound, muted, expand, close |

Use SVG symbols by ID in a 24 × 24 view box. Tint via `currentColor` and name the enclosing controls. Keep promotional files out of the game loop.

## Paint and lettering

| Name | sRGB | Purpose |
| --- | --- | --- |
| Midnight | `#09172A` | Enamel signs, outline, dashboard |
| Ticket | `#FFF0CC` | Main text, stripes and rail highlights |
| Brass | `#FFC250` | Title, occupancy and switch locks |
| Vermilion | `#F0442C` | Locomotive, speed bars and stop lamps |
| Spruce | `#12615E` | Scenery and secondary surfaces |
| Glacier | `#86D4F6` | Focus and selection |
| Clear | `#65E2AA` | Route arrows and clearance labels |

Ticket on midnight gives 15.9∶1 contrast. Brass on midnight gives 11.2∶1 and ticket on spruce gives 6.4∶1. Keep numbers on opaque backing. Use numbers and arrows for train identity, lamp position and shapes for instructions. Never infer permission to move from body color.

| Role | Family and fallback | Desktop / compact |
| --- | --- | --- |
| Station name | Barlow Condensed 800, sans-serif | 48 / 26 px |
| Train numbers and signal states | Barlow Condensed 800, sans-serif | 36 / 22 px |
| Action and explanation | Barlow 600, system-ui, sans-serif | 20 / 16 px |
| Clock, shift and keys | IBM Plex Mono 600, monospace | 18 / 14 px |

Use tabular figures, 0.06em tracking for compact uppercase labels and line height of at least 1.4 for help text. No font software is bundled. Use local fallbacks until self-hosted fonts and license files are included.

## Dispatcher interaction

Use HTML controls over the scene. Anchor switch labels to the projected points with short leaders. Leave the rails underneath visible. Put the shift and station in the upper left, the clock and pause in the upper right, and the two train states beside the selected switch explanation below the map.

1. **Inspect** — Tap or focus a switch to see its route and occupancy. Show the current route as a solid line and any proposed change as dashed. Use the train number in a lock explanation.
2. **Throw** — Click or press Enter to change available points. Confirm with a lever click and a visible change of rail alignment. Reject unsafe requests without moving the points or queuing a surprise change.
3. **Hold and clear** — A high red lamp with a bar means stop. A lower mint lamp with a chevron means clear. Confirm the chosen train and direction when authorizing departure. Display a blocked reason in the status strip.
4. **Pause** — Space freezes simulation time. Stop automatically on focus loss and resume explicitly. Keep inspection available while paused. The double arrow in the concept is a future speed control. Omit it until the simulation is verified at multiple rates.

Use a brief bell when a route becomes available. Support independent mute and text equivalents. Reduced motion removes camera easing, decorative water movement and pulsing markers. Keep the train positions accurate at all times.

## Web page

Use a 1200 px content width and 32 px gutters. In a wide hero, place the title and a one-sentence dispatch challenge in the dark left 40%. Keep the headlight, chevrons and trestle in view. Until M1 is playable, label the preview and link to source. Once playable, lead with **Dispatch North Fork**. Explain the two train lengths with a short diagram below the fold.

Below 720 px use 16 px gutters and stack the title above the art. During play, move the train strip below the map and keep the station compact. Preserve both switch targets with at least 48 × 48 CSS px tap areas. Support Tab, Enter and Space. Use a 3 px glacier focus ring with a dark gap, return focus after dialogs and announce changes of state without reading out every clock tick.

## Review

Inspect the tab icon, thumbnail and wide header. On the game screen test the exact-fit siding, the too-long freight, simultaneous entry requests and a throw just before the final axle clears. Check keyboard, touch, grayscale, muted sound and reduced motion. Record actual device results separately from browser emulation.
