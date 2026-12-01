# chess-app-stockfish-bridge

The public GPLv3 boundary for **Chess Supercharger**'s on-device Stockfish
integration. It exists for one reason: to satisfy GPLv3 §4 and §6 by providing
the *corresponding source* for the Stockfish WebAssembly binaries that Chess
Supercharger ships bundled inside its iOS and Android builds.

This repository is released under the **GNU General Public License, version 3**
(see [`COPYING.txt`](COPYING.txt)). It contains the entire GPL-exposed surface
of the Chess Supercharger app: the message relay (`bridge.js`), the WebView
shell (`index.html`), and the scripts that reproducibly fetch Stockfish from
upstream. Every other line of Chess Supercharger is proprietary and
communicates with Stockfish only through string messages across the WebView's
JS bridge — textbook "mere aggregation" under GPLv3 §5, paragraph 4.

## Corresponding source for the bundled Stockfish WASM

This is the entry point for anyone who received a Chess Supercharger build
containing Stockfish and wants the source that corresponds to those binaries.

The corresponding source is the combination of:

1. **This repository** at the release tag matching the app version. The tag
   pins `STOCKFISH_VERSION`, `bridge.js`, and `scripts/fetch-engine.sh` to the
   exact inputs used when the app's `assets/engine/` was assembled.
2. **Upstream `stockfish.js`** at the tag named in
   [`STOCKFISH_VERSION`](STOCKFISH_VERSION):
   <https://github.com/nmrugg/stockfish.js> — this is where the Stockfish
   engine is actually compiled to WebAssembly.
3. **Upstream Stockfish** at the commit named in the matching `stockfish.js`
   release's `dep-src/`: <https://github.com/official-stockfish/Stockfish>.

### Reproducing the shipped `assets/engine/` byte-for-byte

```bash
git clone https://github.com/chess-supercharger-app/chess-app-stockfish-bridge
cd chess-app-stockfish-bridge
git checkout <tag matching app version>
./scripts/fetch-engine.sh
```

That produces a `dist/` directory whose four files
(`index.html`, `bridge.js`, `stockfish-18-lite-single.js`,
`stockfish-18-lite-single.wasm`) are byte-for-byte identical to what ships in
the Chess Supercharger app bundle at `assets/engine/`. The script downloads
artifacts from `nmrugg/stockfish.js` at a pinned tag and does not modify them;
all four outputs are either verbatim upstream files or source-controlled files
from this repo. No compiler toolchain is needed.

## Relationship to Chess Supercharger

- **Host app**: [Chess Supercharger](https://chesssupercharger.com) —
  proprietary, closed source, GPLv3 does **not** cover it.
- **This bridge**: GPLv3, small on purpose, scope strictly enforced by
  [`BRIDGE_INVARIANTS.md`](BRIDGE_INVARIANTS.md).
- **Stockfish**: separate GPLv3 program, not included here — only a pinned
  pointer to upstream and a fetch script.

The host app communicates with Stockfish only by:
- Calling `window.bridgeSend(uci)` / `window.bridgeReset()` (implemented here).
- Receiving UCI output strings through `onEngineOutput` / `onEngineEvent`
  callbacks.

No linking, no shared address space, no FFI, no dynamic code generation of
GPL-licensed libraries. That's the mere-aggregation boundary; the in-app
"Open Source Licenses → Stockfish" screen in Chess Supercharger links back
to this repo as the corresponding-source URL.

## What's in this repo

| Path                       | Purpose                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `bridge.js`                | UCI message relay. Under 100 lines. Zero chess logic.            |
| `index.html`               | Minimal HTML shell that loads the relay + engine.                |
| `scripts/fetch-engine.sh`  | Downloads the pinned upstream Stockfish WASM into `dist/`.       |
| `STOCKFISH_VERSION`        | Pinfile naming the exact `stockfish.js` tag used for each build. |
| `BRIDGE_INVARIANTS.md`     | Rules that govern what may/may not be added to `bridge.js`.      |
| `AUTHORS.md`               | Contributors to this bridge.                                     |
| `COPYING.txt`              | GNU GPLv3 license text.                                          |

## What's deliberately **not** in this repo

- Any chess logic. Move validation, FEN parsing, PV interpretation, eval
  conversion, SAN generation, engine-line formatting, and every other
  chess-domain concern live in Chess Supercharger, not here.
- Any host-application business logic or code.

If a patch would require code here to do anything more than relay UCI strings
verbatim between the host and the Stockfish worker, that code belongs in the
host app, not in this bridge. See [`BRIDGE_INVARIANTS.md`](BRIDGE_INVARIANTS.md)
for the full list.

## Contributing

This repository exists to document the corresponding source for a specific
proprietary app's releases, not as a general-purpose Stockfish integration
library. **External pull requests are not accepted.**

If you've spotted a GPLv3 compliance problem with this repo or the shipped
app (missing source, version drift between `STOCKFISH_VERSION` and what the
app actually bundles, license-text omissions, etc.), please open an issue
and it will be addressed promptly.

For upstream Stockfish improvements, contribute directly to
<https://github.com/official-stockfish/Stockfish>. For WASM-build issues,
contribute to <https://github.com/nmrugg/stockfish.js>.

## Releases

Tags on this repository mirror Chess Supercharger app release versions. When
the host app ships version `X.Y.Z` with a particular engine bundle, this
repository is tagged so the exact bridge source and the exact pinned
Stockfish version can be retrieved. See the
[tags page](https://github.com/chess-supercharger-app/chess-app-stockfish-bridge/tags)
for the mapping.

## License

Copyright © 2026 Chess Supercharger LLC and contributors.

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation, either version 3 of the License, or (at your option) any later
version.

This program is distributed in the hope that it will be useful, but WITHOUT
ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with
this program. If not, see <https://www.gnu.org/licenses/>.
