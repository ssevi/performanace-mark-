/**
 * perf-mark — lightweight performance marker
 * Wraps the Performance API with readable output and reporting
 */

const isBrowser = typeof performance !== 'undefined';
const isNode    = typeof process !== 'undefined' && process.hrtime;

function now() {
  if (isBrowser) return performance.now();
  if (isNode) { const [s, ns] = process.hrtime(); return s * 1000 + ns / 1e6; }
  return Date.now();
}

export class PerfMark {
  constructor() {
    this._marks   = new Map();
    this._records = [];
  }

  /**
   * Start a timer
   */
  start(label) {
    this._marks.set(label, now());
    return this;
  }

  /**
   * End a timer and record the result
   */
  end(label) {
    const startTime = this._marks.get(label);
    if (startTime === undefined) {
      console.warn(`PerfMark: no start mark found for "${label}"`);
      return null;
    }
    const duration = now() - startTime;
    const record = {
      label,
      duration: Math.round(duration * 100) / 100,
      unit: 'ms',
      timestamp: new Date().toISOString(),
    };
    this._records.push(record);
    this._marks.delete(label);
    return record;
  }

  /**
   * Measure a synchronous function
   */
  measure(label, fn) {
    this.start(label);
    const result = fn();
    const record = this.end(label);
    return { result, record };
  }

  /**
   * Measure an async function
   */
  async measureAsync(label, fn) {
    this.start(label);
    const result = await fn();
    const record = this.end(label);
    return { result, record };
  }

  /**
   * Get all records
   */
  getRecords(label) {
    return label
      ? this._records.filter(r => r.label === label)
      : [...this._records];
  }

  /**
   * Get summary stats for a label
   */
  summary(label) {
    const records = this.getRecords(label);
    if (!records.length) return null;
    const durations = records.map(r => r.duration);
    const sum  = durations.reduce((a, b) => a + b, 0);
    const avg  = sum / durations.length;
    const min  = Math.min(...durations);
    const max  = Math.max(...durations);
    return {
      label,
      count: records.length,
      total: Math.round(sum  * 100) / 100,
      avg:   Math.round(avg  * 100) / 100,
      min:   Math.round(min  * 100) / 100,
      max:   Math.round(max  * 100) / 100,
      unit: 'ms',
    };
  }

  /**
   * Print a report to console
   */
  report() {
    const labels = [...new Set(this._records.map(r => r.label))];
    console.group('⚡ PerfMark Report');
    labels.forEach(label => {
      const s = this.summary(label);
      console.log(`${label}: avg=${s.avg}ms min=${s.min}ms max=${s.max}ms count=${s.count}`);
    });
    console.groupEnd();
  }

  /**
   * Clear all records
   */
  clear(label) {
    if (label) {
      this._records = this._records.filter(r => r.label !== label);
    } else {
      this._records = [];
      this._marks.clear();
    }
  }
}

// Singleton instance for quick use
export const perf = new PerfMark();
