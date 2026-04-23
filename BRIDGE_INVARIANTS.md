# Bridge Invariants

`bridge.js` is intentionally minimal. These rules are non-negotiable and are
enforced in code review.

## Rule 1: Zero chess logic

`bridge.js` must not contain any of the following:

- Chess-position parsing (FEN, PGN, EPD, etc.).
- Chess move notation handling (SAN, LAN, UCI-move mutation).
- Move legality checking or move generation.
- Evaluation-score interpretation (centipawn conversion, mate-score handling).
- Principal-variation parsing or interpretation.
- Opening book or endgame tablebase logic.
- Any other chess-domain concern.

All chess semantics belong to the host application.

## Rule 2: UCI strings flow unchanged in both directions

The bridge must forward UCI command strings from the host to the engine
unchanged, and UCI output strings from the engine to the host unchanged. It
must not:

- Rewrite, reformat, filter, drop, or aggregate UCI lines.
- Translate between UCI and any other protocol.
- Inject synthetic lines that were not produced by the engine.

The bridge may call structured host handlers for *its own lifecycle events*
(see Rule 3) but must not hide UCI traffic from the host.

## Rule 3: Lifecycle signals are permitted but limited

The bridge may emit host-side events for:

- Engine worker spawned.
- Engine worker terminated.
- Worker-level errors (load failure, uncaught runtime error).
- Platform-readiness (the underlying host bridge is ready to receive
  messages).

Lifecycle signals must not carry chess data.

## Rule 4: No state beyond the worker

The bridge holds a reference to its engine worker and a small queue of
commands sent before the worker is ready. It must not:

- Cache UCI output lines for replay.
- Maintain any chess-related state.
- Persist anything across sessions.

## Rule 5: No extension points that tempt future violation

The bridge must not expose plugin APIs, middleware hooks, message
transformers, or any other mechanism that future code might use to inject
chess logic.

## Rule 6: File scope

These rules apply to the **entire content** of this repository, not just
`bridge.js`. No file here may contain chess logic. Build scripts, test
fixtures (if any), and examples are all subject to the same rule.

## Rule 7: Keep it small

The bridge is a relay. If it grows past ~150 lines of non-comment code, that
is a signal that logic is leaking in and should be pushed back into the host.

## Why these rules matter

These rules preserve the architectural separation between this bridge
(GPL-licensed, fully published) and the host application (potentially
proprietary). If chess logic leaks into the bridge, the separation of
concerns erodes and the "separate program" boundary for GPL aggregation
purposes becomes harder to defend. Keep the bridge dumb and keep all
chess-domain work on the host side of the message channel.
