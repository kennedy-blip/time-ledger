/**
 * clock.js — Clock Sanity Monitor.
 *
 * Compares wall-clock deltas (Date.now) against monotonic deltas
 * (performance.now) between samples taken every few seconds. A backward
 * wall-clock jump or a discrepancy greater than 5 seconds is recorded as a
 * diagnostic event. The app cannot verify true time; it relies on the device
 * clock and says so.
 */

export const SAMPLE_INTERVAL_MS = 4000;
export const DISCREPANCY_THRESHOLD_MS = 5000;

export class ClockSanityMonitor {
  /**
   * @param {{ now?: () => number, monotonic?: () => number, onEvent?: (e: object) => void }} opts
   */
  constructor(opts = {}) {
    this._now = opts.now ?? (() => Date.now());
    this._monotonic = opts.monotonic ?? (() => performance.now());
    this._onEvent = opts.onEvent ?? (() => {});
    this._timer = null;
    this._last = null;
    this.events = [];
  }

  sample() {
    const wall = this._now();
    const mono = this._monotonic();
    if (this._last !== null) {
      const wallDelta = wall - this._last.wall;
      const monoDelta = mono - this._last.mono;
      const discrepancy = Math.abs(wallDelta - monoDelta);
      let kind = null;
      if (wallDelta < 0) kind = 'backward-jump';
      else if (discrepancy > DISCREPANCY_THRESHOLD_MS) kind = 'discrepancy';
      if (kind) {
        const event = {
          kind,
          atWallMs: wall,
          wallDeltaMs: Math.round(wallDelta),
          monoDeltaMs: Math.round(monoDelta),
          discrepancyMs: Math.round(discrepancy)
        };
        this.events.push(event);
        this._onEvent(event);
      }
    }
    this._last = { wall, mono };
    return { wall, mono };
  }

  start(intervalMs = SAMPLE_INTERVAL_MS) {
    if (this._timer !== null) return;
    this.sample();
    this._timer = setInterval(() => this.sample(), intervalMs);
  }

  stop() {
    if (this._timer !== null) {
      clearInterval(this._timer);
      this._timer = null;
    }
  }

  /**
   * True when a clock event was detected before the given wall time — the
   * caller marks entries created afterwards with a visible "clock changed"
   * indicator.
   */
  hasEventBefore(wallMs) {
    return this.events.some((e) => e.atWallMs <= wallMs);
  }

  reset() {
    this.events = [];
    this._last = null;
  }
}
