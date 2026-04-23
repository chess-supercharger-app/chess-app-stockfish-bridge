/*
 * bridge.js — UCI message relay between the host WebView and Stockfish WASM.
 *
 * License: GPL v3 (source of record: chess-app-stockfish-bridge repo).
 *
 * BRIDGE INVARIANTS (do not violate):
 *   1. This file contains ZERO chess logic.
 *   2. UCI command strings flow unchanged in both directions.
 *   3. All chess semantics (FEN, PV, SAN, eval conversion, move validation)
 *      live in the host (Dart) side. This bridge is intentionally dumb.
 *   4. This file is the entire GPL-exposed surface for engine integration.
 *
 * Contract:
 *   - Host -> bridge:  window.bridgeSend(uciString)     (from Dart via evaluateJavascript)
 *   - Bridge -> host:  window.flutter_inappwebview.callHandler('onEngineOutput', line)
 *                      window.flutter_inappwebview.callHandler('onEngineEvent', evt)
 */

(function () {
  'use strict';

  var worker = null;
  var started = false;
  var pendingCommands = [];
  var platformReady = false;

  function emitLine(line) {
    if (window.flutter_inappwebview && platformReady) {
      window.flutter_inappwebview.callHandler('onEngineOutput', line);
    }
  }

  function emitEvent(event, detail) {
    if (window.flutter_inappwebview && platformReady) {
      window.flutter_inappwebview.callHandler('onEngineEvent', {
        event: event,
        detail: detail == null ? '' : String(detail)
      });
    }
  }

  function startEngine() {
    if (started) return;
    started = true;
    try {
      var wasmUrl = new URL('./stockfish-18-lite-single.wasm', window.location.href).href;
      var workerSrc = './stockfish-18-lite-single.js#' + encodeURIComponent(wasmUrl);
      worker = new Worker(workerSrc);
      worker.onmessage = function (e) {
        emitLine(typeof e.data === 'string' ? e.data : String(e.data));
      };
      worker.onerror = function (e) {
        emitEvent('error', (e && e.message) ? e.message : 'worker error');
      };
      emitEvent('spawned', wasmUrl);
      while (pendingCommands.length > 0) {
        worker.postMessage(pendingCommands.shift());
      }
    } catch (err) {
      started = false;
      emitEvent('error', 'failed to spawn worker: ' + (err && err.message ? err.message : String(err)));
    }
  }

  window.bridgeSend = function (uci) {
    if (typeof uci !== 'string') return;
    if (!worker) {
      pendingCommands.push(uci);
      if (platformReady) startEngine();
      return;
    }
    worker.postMessage(uci);
  };

  window.bridgeReset = function () {
    try {
      if (worker) worker.terminate();
    } catch (_) { /* ignore */ }
    worker = null;
    started = false;
    pendingCommands = [];
    if (platformReady) startEngine();
  };

  function onPlatformReady() {
    platformReady = true;
    emitEvent('platform_ready', '');
    startEngine();
  }

  if (window.flutter_inappwebview) {
    onPlatformReady();
  } else {
    window.addEventListener('flutterInAppWebViewPlatformReady', onPlatformReady);
  }
})();
