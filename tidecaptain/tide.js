// Port of the watch's TideEngine, SolarEvents and MoonPhase. Times are unix seconds, heights are mm.
const Tide = (() => {
  const R = Math.PI / 180;

  function engine(station, year) {
    const rows = [...station.k, ...(station.l || [])];
    const last = (station.k[0].length - 1) / 2 - 1;
    const index = Math.max(0, Math.min(last, year - station.y));
    const epoch = Date.UTC(year, 6, 1) / 1000;
    const waves = rows.map(r => [r[0] * R, r[1 + 2 * index], r[2 + 2 * index] * R]);
    const shift = (station.o || [0, 0]).map(m => m * 60);
    const ratio = (station.h || [1000, 1000]).map(v => v / 1000);
    const fixed = station.f || [0, 0];
    const isSubordinate = shift[0] || shift[1] || station.h || station.f;
    const raw = t => { const h = (t - epoch) / 3600; let v = station.d || 0; for (const [w, a, p] of waves) v += a * Math.cos(w * h + p); return v; };
    const slope = t => { const h = (t - epoch) / 3600; let v = 0; for (const [w, a, p] of waves) v -= a * w * Math.sin(w * h + p); return v; };

    // [{t, high, mm, ref, level}] with from <= t < to
    function extremes(from, to) {
      const found = [], step = 1800, reach = Math.max(Math.abs(shift[0]), Math.abs(shift[1])) + step;
      let a = from - reach, before = slope(a);
      for (; a < to + reach; a += step) {
        const after = slope(a + step);
        if ((before > 0) !== (after > 0)) {
          let lo = a, hi = a + step;
          for (let n = 0; n < 12; n++) { const mid = (lo + hi) / 2; if ((slope(mid) > 0) === (before > 0)) lo = mid; else hi = mid; }
          const high = before > 0, k = high ? 0 : 1, level = raw(lo), t = Math.round(lo + shift[k]);
          if (t >= from && t < to) found.push({ t, high, mm: level * ratio[k] + fixed[k], ref: lo, level });
        }
        before = after;
      }
      return found.sort((x, y) => x.t - y.t);
    }

    // A subordinate station stretches the reference curve between its corrected highs and lows
    function curve(from, to, step) {
      const out = [];
      if (!isSubordinate) { for (let t = from; t <= to; t += step) out.push([t, raw(t)]); return out; }
      const keys = extremes(from - 50400, to + 50400);
      let k = 0;
      for (let t = from; t <= to; t += step) {
        if (keys.length < 2) { out.push([t, raw(t) * ratio[0] + fixed[0]]); continue; }
        while (k < keys.length - 2 && keys[k + 1].t < t) k++;
        const a = keys[k], b = keys[k + 1], part = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
        const range = b.level - a.level;
        out.push([t, a.mm + (b.mm - a.mm) * (range ? (raw(a.ref + (b.ref - a.ref) * part) - a.level) / range : part)]);
      }
      return out;
    }
    const at = t => curve(t, t, 60)[0][1];
    return { extremes, curve, at, rate: t => (at(t + 600) - at(t - 600)) * 3 };
  }

  const wrap = (v, m) => v - Math.floor(v / m) * m;

  // [sunrise, sunset] of the local solar day that contains t; null in polar day or night
  function sun(lat, lon, t) {
    const midnight = Math.floor((t + lon * 240) / 86400) * 86400;
    const day = (midnight - Date.UTC(new Date(midnight * 1000).getUTCFullYear(), 0, 1) / 1000) / 86400 + 1;
    return [true, false].map(isRise => {
      const east = lon / 15, near = day + ((isRise ? 6 : 18) - east) / 24, mean = 0.9856 * near - 3.289;
      const long = wrap(mean + 1.916 * Math.sin(mean * R) + 0.02 * Math.sin(2 * mean * R) + 282.634, 360);
      let right = wrap(Math.atan(0.91764 * Math.tan(long * R)) / R, 360);
      right = (right + Math.floor(long / 90) * 90 - Math.floor(right / 90) * 90) / 15;
      const sin = 0.39782 * Math.sin(long * R), cos = Math.cos(Math.asin(sin));
      const hour = (Math.cos(90.833 * R) - sin * Math.sin(lat * R)) / (cos * Math.cos(lat * R));
      if (Math.abs(hour) > 1) return null;
      const angle = Math.acos(hour) / R;
      return midnight + Math.round((wrap((isRise ? 360 - angle : angle) / 15 + right - 0.06571 * near - 6.622, 24) - east) * 3600);
    });
  }

  const MONTH = 2551442.9;
  const moon = t => wrap((t - 947182440) / MONTH, 1);
  const moonName = t => Math.floor(moon(t) * 8 + .5) % 8;      // 0 = new, 4 = full
  const kind = t => { const h = wrap(moon(t) * 2, 1), d = Math.min(h, 1 - h); return d < .17 ? 'spring' : d > .33 ? 'neap' : 'moderate'; };
  // Next new or full moon, when the spring tides come
  const nextSpring = t => { const h = wrap(moon(t) * 2, 1); return t + (1 - h) * MONTH / 2; };
  return { engine, sun, moon, moonName, kind, nextSpring };
})();
