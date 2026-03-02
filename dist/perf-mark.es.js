const m = typeof performance < "u", h = typeof process < "u" && process.hrtime;
function c() {
  if (m) return performance.now();
  if (h) {
    const [o, r] = process.hrtime();
    return o * 1e3 + r / 1e6;
  }
  return Date.now();
}
class f {
  constructor() {
    this._marks = /* @__PURE__ */ new Map(), this._records = [];
  }
  /**
   * Start a timer
   */
  start(r) {
    return this._marks.set(r, c()), this;
  }
  /**
   * End a timer and record the result
   */
  end(r) {
    const t = this._marks.get(r);
    if (t === void 0)
      return console.warn(`PerfMark: no start mark found for "${r}"`), null;
    const s = c() - t, e = {
      label: r,
      duration: Math.round(s * 100) / 100,
      unit: "ms",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    return this._records.push(e), this._marks.delete(r), e;
  }
  /**
   * Measure a synchronous function
   */
  measure(r, t) {
    this.start(r);
    const s = t(), e = this.end(r);
    return { result: s, record: e };
  }
  /**
   * Measure an async function
   */
  async measureAsync(r, t) {
    this.start(r);
    const s = await t(), e = this.end(r);
    return { result: s, record: e };
  }
  /**
   * Get all records
   */
  getRecords(r) {
    return r ? this._records.filter((t) => t.label === r) : [...this._records];
  }
  /**
   * Get summary stats for a label
   */
  summary(r) {
    const t = this.getRecords(r);
    if (!t.length) return null;
    const s = t.map((n) => n.duration), e = s.reduce((n, d) => n + d, 0), a = e / s.length, i = Math.min(...s), u = Math.max(...s);
    return {
      label: r,
      count: t.length,
      total: Math.round(e * 100) / 100,
      avg: Math.round(a * 100) / 100,
      min: Math.round(i * 100) / 100,
      max: Math.round(u * 100) / 100,
      unit: "ms"
    };
  }
  /**
   * Print a report to console
   */
  report() {
    const r = [...new Set(this._records.map((t) => t.label))];
    console.group("⚡ PerfMark Report"), r.forEach((t) => {
      const s = this.summary(t);
      console.log(`${t}: avg=${s.avg}ms min=${s.min}ms max=${s.max}ms count=${s.count}`);
    }), console.groupEnd();
  }
  /**
   * Clear all records
   */
  clear(r) {
    r ? this._records = this._records.filter((t) => t.label !== r) : (this._records = [], this._marks.clear());
  }
}
const p = new f();
export {
  f as PerfMark,
  p as perf
};
