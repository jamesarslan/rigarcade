# Rigarcade

A pocket arcade for the hardware you own. Catalog your gaming devices, try PC builds and work out who should play on which machine. The illustrations are drawn in code, including the little pilot watching the sunset.

[Open the demo](https://jamesarslan.com/fun/rigarcade/) · [Plan a game night](https://jamesarslan.com/fun/rigarcade/#party) · [PC lab](https://jamesarslan.com/fun/rigarcade/#lab) · [MITNC-1.0](LICENSE)

![Power level and eight illustrated gaming devices](docs/preview.webp)

## Play

- Click **Collection settings** to start with an empty shelf, import a backup or restore the eight sample devices. You can have several copies of a device. Each one can have its own name, color and notes.
- Select your XP to inspect the ranking, see recorded PC memory and disk totals or save a PNG card. The card leaves out all device names, component names and notes.
- In **Game night**, give up to eight people a priority and optionally a required device type. The planner fills as many seats as possible, then maximizes the combined fit. Every copy can be used once. Check that the actual games and accounts support your plans.
- In **PC lab**, try different token limits and save a hypothetical build as a separate unit. Only add it to your real shelf if you want to count it.

## What the numbers mean

XP is a game mechanic. The ratings are subjective and the prices are invented. The app does not benchmark machines or estimate electricity usage. It does not check physical part compatibility.

The [rules](src/model.ts) award 7 points per performance level, 1.6 per portability level and 1.4 per group play level, rounded per device. A PC needs CPU, GPU and memory ratings to enter the ranking. A missing part earns no guessed points. Collection XP is the sum of those scores, while the power report counts raw memory and storage separately.

The assignment solver uses a bit mask for the group of players already seated. Each device can extend each partial plan once. The time bound is O(devices × players × 2^players). The upgrade search enumerates CPU, graphics and RAM options, discarding changes outside budget and any build outscored by a cheaper alternative.

## Run locally

Run `docker compose up -d --build` from the checkout and visit [127.0.0.1:8317](http://127.0.0.1:8317/). The Rust server serves the static build and `/healthz` on loopback. Stop with `docker compose down`.

Alternatively, use Node 24, `npm ci`, `npm test` and `npm run build`. Serve the resulting `dist/` directory on any static host or run `cargo run --release --locked` from the repository root. For development run `npm run dev`. Test the Rust server with `cargo test --locked`.

Changes are local to the current browser and origin. An exported JSON backup includes device notes. For a private installation you may set `RIGARCADE_STARTER` in the server environment to the path of a readable backup, mounted outside the web root. This becomes the initial collection for new browsers and is available at `/starter.json` to **anyone who can reach that instance**. Keep the instance private. Keep personal backups outside this repository. Never bundle them with a public demo.

Built by [James Arslan](https://jamesarslan.com/). [Font and icon notices](public/licenses.txt).
