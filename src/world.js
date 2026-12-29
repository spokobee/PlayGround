// World data model: generation, biomes, objects and cheap mutation helpers.
import { hashString, mulberry32, makeValueNoise, fbm, hash2, clamp, smoothstep } from './noise.js';

export const W = 200;
export const H = 125;
export const N = W * H;
export const TS = 4; // buffer pixels per tile
export const SEA = 0.44;
export const DEEP = 0.31;
export const OCEAN = 0.395;
export const SAND_TOP = 0.478;

export const T = {
  DEEP: 0, OCEAN: 1, SHALLOW: 2, SAND: 3, SCRUB: 4, SAVANNA: 5,
  MEADOW: 6, WOODLAND: 7, LIMESTONE: 8, PEAK: 9, LAKE: 10, BURNT: 11,
};

export const TILE_INFO = [
  { key: 'deep', name: 'Deep water', desc: 'Cold, fathomless blue.' },
  { key: 'ocean', name: 'Open ocean', desc: 'Salt water over the shelf.' },
  { key: 'shallow', name: 'Shallows', desc: 'Bright water over pale sand.' },
  { key: 'sand', name: 'Sand bar', desc: 'Warm pale sand. Palms like it here.' },
  { key: 'scrub', name: 'Rain shadow scrub', desc: 'Dry tan scrubland in the lee of the hills.' },
  { key: 'savanna', name: 'Dry savanna', desc: 'Golden grass and scattered thorn trees.' },
  { key: 'meadow', name: 'Green meadow', desc: 'Soft grass, wildflowers and deer.' },
  { key: 'woodland', name: 'Old woodland', desc: 'Deep green forest. Slow to burn, slow to regrow.' },
  { key: 'limestone', name: 'Limestone block', desc: 'Bare grey stone and hardy shrubs.' },
  { key: 'peak', name: 'Limestone peak', desc: 'Wind-carved heights above the treeline.' },
  { key: 'lake', name: 'Freshwater lake', desc: 'Still sweet water. Life gathers here.' },
  { key: 'burnt', name: 'Scorched earth', desc: 'Charred ground. Green things will return in time.' },
];

export const OBJ = {
  NONE: 0, OAK: 1, PINE: 2, PALM: 3, BUSH: 4, CACTUS: 5, DEAD: 6, ROCK: 7,
  FLOWER: 8, GRASS: 9, REEDS: 10, HUT: 11, BIGTREE: 12, MUSHROOM: 13, FERN: 14, CAMPFIRE: 15,
};

export const WATER_TYPES = new Set([T.DEEP, T.OCEAN, T.SHALLOW, T.LAKE]);

export function isWaterType(t) { return t === 0 || t === 1 || t === 2 || t === 10; }

export class World {
  constructor(seed) {
    this.seed = String(seed);
    this.elev = new Float32Array(N);
    this.moist = new Float32Array(N);
    this.moist0 = new Float32Array(N);
    this.tile = new Uint8Array(N);
    this.lake = new Uint8Array(N);
    this.obj = new Uint8Array(N);
    this.var = new Uint8Array(N);
    this.grow = new Uint8Array(N);
    this.burn = new Float32Array(N);
    this.scorch = new Uint8Array(N);
    this.dirty = new Uint8Array(N); // per-tile render dirty flag
    this.rev = 0;
    this.generate();
  }

  idx(x, y) { return y * W + x; }
  inBounds(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
  isWater(x, y) {
    if (!this.inBounds(x, y)) return true;
    return isWaterType(this.tile[y * W + x]);
  }
  isLand(x, y) { return !this.isWater(x, y); }

  generate() {
    const rand = mulberry32(hashString(this.seed) || 12345);
    const nW = makeValueNoise(rand), nE = makeValueNoise(rand), nM = makeValueNoise(rand);
    const nD = makeValueNoise(rand), nC = makeValueNoise(rand), nI = makeValueNoise(rand);
    const raw = new Float32Array(N);
    const rawM = new Float32Array(N);

    // islands scattered off the continent
    const islands = [];
    const islCount = 3 + Math.floor(rand() * 2);
    for (let i = 0; i < islCount; i++) {
      islands.push({
        x: 0.08 + rand() * 0.84,
        y: 0.1 + rand() * 0.8,
        r: 0.085 + rand() * 0.06,
        s: 0.75 + rand() * 0.4,
      });
    }

    // inland lakes (picked inside the continent after the fact)
    const lakeCenters = [];
    for (let i = 0; i < 3; i++) {
      lakeCenters.push({
        x: 0.24 + rand() * 0.52,
        y: 0.28 + rand() * 0.44,
        r: 0.035 + rand() * 0.035,
      });
    }

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const u = (x + 0.5) / W, v = (y + 0.5) / H;
        const wx = (fbm(nW, u * 2.4 + 4.2, v * 2.4 + 1.3, 3) - 0.5) * 0.3;
        const wy = (fbm(nW, u * 2.4 + 11.7, v * 2.4 + 7.1, 3) - 0.5) * 0.3;
        const uu = u + wx, vv = v + wy;
        const dx = (uu - 0.5) * 2, dy = (vv - 0.53) * 2;
        const d = Math.sqrt((dx / 1.04) ** 2 + (dy / 0.9) ** 2);
        let e = (0.68 - d) * 0.62;
        e += (fbm(nE, uu * 2.7 + 7.7, vv * 2.7 + 2.2, 5) - 0.5) * 0.7;
        e += (fbm(nD, uu * 8.6 + 1.9, vv * 8.6 + 5.4, 3) - 0.5) * 0.16;

        // extra volcanic ridges for dramatic limestone blocks
        const ridge = Math.abs(fbm(nC, uu * 4.1 + 2.6, vv * 4.1 + 8.8, 3) - 0.5);
        e += (0.5 - ridge) * 0.22 - 0.05;

        for (const isl of islands) {
          const id = Math.hypot((u - isl.x) * 1.45, (v - isl.y) * 1.0);
          const val = (isl.r * isl.s - id) * 1.7 + (fbm(nI, u * 7 + isl.x * 13, v * 7 + isl.y * 9, 3) - 0.5) * 0.55;
          e = Math.max(e, val + 0.08);
        }
        // keep open sea around the border
        const edge = Math.min(u, 1 - u, v, 1 - v);
        e -= Math.max(0, 0.055 - edge) * 6.5;
        raw[i] = e;

        let m = fbm(nM, u * 2.35 + 3.1, v * 2.35 + 9.4, 4);
        // north is drier and wind-scoured
        m += (v - 0.5) * 0.13;
        rawM[i] = m;
      }
    }

    // Standardise elevation and calibrate sea level so every seed is a nice archipelago.
    const sorted = Float32Array.from(raw).sort();
    const q = (p) => sorted[Math.floor(clamp(p, 0, 1) * (N - 1))];
    const seaRaw = q(0.42);
    const hiRaw = q(0.992);
    const scale = (0.955 - SEA) / Math.max(0.0001, hiRaw - seaRaw);
    for (let i = 0; i < N; i++) {
      this.elev[i] = clamp(SEA + (raw[i] - seaRaw) * scale, 0.02, 0.995);
    }

    // dig inland lakes where the continent is comfortable land
    for (const lc of lakeCenters) {
      let cx = -1, cy = -1, centerE = 0;
      for (let attempt = 0; attempt < 40 && cx < 0; attempt++) {
        const tx = Math.round(clamp(lc.x + (rand() - 0.5) * 0.3, 0.08, 0.92) * W);
        const ty = Math.round(clamp(lc.y + (rand() - 0.5) * 0.3, 0.1, 0.9) * H);
        const e = this.elev[ty * W + tx];
        if (e > 0.56 && e < 0.8) { cx = tx; cy = ty; centerE = e; }
      }
      if (cx < 0) continue;
      const rad = lc.r * W;
      for (let y = Math.max(0, cy - rad * 2 | 0); y <= Math.min(H - 1, cy + rad * 2 | 0); y++) {
        for (let x = Math.max(0, cx - rad * 2 | 0); x <= Math.min(W - 1, cx + rad * 2 | 0); x++) {
          const dd = Math.hypot(x - cx, (y - cy) * 1.15) / rad;
          if (dd > 2) continue;
          const k = Math.exp(-dd * dd * 1.5) * (centerE - SEA + 0.07);
          const i = y * W + x;
          this.elev[i] = Math.max(0.05, this.elev[i] - k);
        }
      }
    }

    // standardise moisture
    const ms = Float32Array.from(rawM).sort();
    const mMean = ms[Math.floor(N * 0.5)];
    const mLo = ms[Math.floor(N * 0.05)], mHi = ms[Math.floor(N * 0.95)];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const e = this.elev[i];
        const u = x / W, v = y / H;
        // orographic rain shadow: high ground to the south-west dries the land
        let shadow = 0;
        if (e > 0.5) {
          const upS = this.elev[Math.max(0, y - 4) * W + Math.min(W - 1, x + 2)] || e;
          const upS2 = this.elev[Math.max(0, y - 9) * W + Math.min(W - 1, x + 4)] || e;
          shadow = clamp((Math.max(e, upS, upS2) - 0.66) * 1.5, 0, 0.3);
        }
        let m = clamp(0.5 + ((rawM[i] - mMean) / Math.max(0.0001, mHi - mLo)) * 0.62, 0.02, 1);
        m = clamp(m - shadow + (1 - v) * 0.08 + 0.02, 0.02, 0.98);
        this.moist[i] = m;
      }
    }

    this.moist0.set(this.moist);
    this.reclassify();
    this.populate();
  }

  reclassify() {
    const { elev, tile, lake } = this;
    // Flood fill ocean from the borders; enclosed water becomes freshwater lakes.
    lake.fill(1);
    const queue = new Int32Array(N);
    let qh = 0, qt = 0;
    const push = (i) => { if (elev[i] < SEA && lake[i]) { lake[i] = 0; queue[qt++] = i; } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (qh < qt) {
      const i = queue[qh++];
      const x = i % W, y = (i / W) | 0;
      if (x > 0) push(i - 1);
      if (x < W - 1) push(i + 1);
      if (y > 0) push(i - W);
      if (y < H - 1) push(i + W);
    }
    for (let i = 0; i < N; i++) {
      const e = elev[i];
      let t;
      if (e < SEA) {
        if (lake[i]) t = T.LAKE;
        else if (e < DEEP) t = T.DEEP;
        else if (e < OCEAN) t = T.OCEAN;
        else t = T.SHALLOW;
      } else if (e < SAND_TOP) t = T.SAND;
      else if (e >= 0.9) t = T.PEAK;
      else if (e >= 0.79) t = T.LIMESTONE;
      else {
        const m = this.moist[i];
        if (m < 0.34) t = T.SCRUB;
        else if (m < 0.45) t = T.SAVANNA;
        else if (m < 0.6) t = T.MEADOW;
        else t = T.WOODLAND;
      }
      if (tile[i] === T.BURNT && t !== T.SAND && t !== T.LIMESTONE && t !== T.PEAK) t = T.BURNT;
      if (tile[i] !== t) {
        tile[i] = t;
        this.dirty[i] = 1;
      }
    }
    this.rev++;
  }

  // ----- world population (initial flora) -----
  populate() {
    const seed = hashString(this.seed) ^ 0x9e3779b9;
    const { tile, obj, var: vr, grow } = this;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const t = tile[i];
        if (isWaterType(t)) continue;
        const r = hash2(x, y, seed);
        const r2 = hash2(x, y, seed + 77);
        let kind = 0, variant = 0, g = 255;
        if (t === T.WOODLAND) {
          if (r < 0.012) { kind = OBJ.BIGTREE; variant = Math.floor(r2 * 2); }
          else if (r < 0.245) { kind = r2 < 0.66 ? OBJ.OAK : OBJ.PINE; variant = Math.floor(r2 * 97) % 3; }
          else if (r < 0.275) { kind = OBJ.BUSH; variant = Math.floor(r2 * 31) % 3; }
          else if (r < 0.30) { kind = OBJ.FERN; variant = Math.floor(r2 * 13) % 2; }
          else if (r < 0.325) { kind = OBJ.GRASS; variant = Math.floor(r2 * 11) % 3; }
          else if (r < 0.34) { kind = OBJ.MUSHROOM; variant = Math.floor(r2 * 7) % 2; }
          else if (r < 0.347) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
        } else if (t === T.MEADOW) {
          if (r < 0.045) { kind = OBJ.OAK; variant = Math.floor(r2 * 37) % 3; }
          else if (r < 0.075) { kind = OBJ.BUSH; variant = Math.floor(r2 * 41) % 3; }
          else if (r < 0.2) { kind = OBJ.GRASS; variant = Math.floor(r2 * 29) % 3; }
          else if (r < 0.31) { kind = OBJ.FLOWER; variant = Math.floor(r2 * 71) % 4; }
          else if (r < 0.318) { kind = OBJ.ROCK; variant = Math.floor(r2 * 47) % 3; }
        } else if (t === T.SAVANNA) {
          if (r < 0.035) { kind = r2 < 0.5 ? OBJ.OAK : OBJ.PALM; variant = Math.floor(r2 * 43) % 3; }
          else if (r < 0.085) { kind = OBJ.BUSH; variant = Math.floor(r2 * 47) % 3; }
          else if (r < 0.125) { kind = OBJ.GRASS; variant = Math.floor(r2 * 61) % 3; }
          else if (r < 0.155) { kind = OBJ.CACTUS; variant = Math.floor(r2 * 23) % 2; }
          else if (r < 0.178) { kind = OBJ.DEAD; variant = Math.floor(r2 * 19) % 2; }
          else if (r < 0.19) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
          else if (r < 0.205) { kind = OBJ.FLOWER; variant = 3; }
        } else if (t === T.SCRUB) {
          if (r < 0.03) { kind = OBJ.CACTUS; variant = Math.floor(r2 * 23) % 2; }
          else if (r < 0.065) { kind = OBJ.BUSH; variant = Math.floor(r2 * 47) % 3; }
          else if (r < 0.1) { kind = OBJ.GRASS; variant = Math.floor(r2 * 61) % 3; }
          else if (r < 0.12) { kind = OBJ.DEAD; variant = Math.floor(r2 * 19) % 2; }
          else if (r < 0.14) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
          else if (r < 0.152) { kind = OBJ.PALM; variant = Math.floor(r2 * 43) % 2; }
        } else if (t === T.LIMESTONE) {
          if (r < 0.13) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
          else if (r < 0.165) { kind = OBJ.BUSH; variant = Math.floor(r2 * 47) % 3; }
          else if (r < 0.185) { kind = OBJ.GRASS; variant = Math.floor(r2 * 61) % 3; }
          else if (r < 0.20) { kind = OBJ.PINE; variant = Math.floor(r2 * 37) % 3; }
          else if (r < 0.21) { kind = OBJ.DEAD; variant = Math.floor(r2 * 19) % 2; }
        } else if (t === T.PEAK) {
          if (r < 0.2) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
          else if (r < 0.22) { kind = OBJ.BUSH; variant = Math.floor(r2 * 47) % 3; }
        } else if (t === T.SAND) {
          if (r < 0.028) { kind = OBJ.PALM; variant = Math.floor(r2 * 43) % 2; }
          else if (r < 0.046) { kind = OBJ.ROCK; variant = Math.floor(r2 * 53) % 3; }
          else if (r < 0.062) { kind = OBJ.GRASS; variant = 2; }
        }
        if (kind) {
          // sparse near edges of the map
          if (x < 2 || y < 2 || x > W - 3 || y > H - 3) continue;
          obj[i] = kind; vr[i] = variant; grow[i] = g;
        }
      }
    }
    // reeds fringe freshwater lakes
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (tile[i] === T.SAND || tile[i] === T.MEADOW || tile[i] === T.WOODLAND) {
          let fresh = false;
          if (tile[i - 1] === T.LAKE || tile[i + 1] === T.LAKE || tile[i - W] === T.LAKE || tile[i + W] === T.LAKE) fresh = true;
          if (fresh && hash2(x, y, seed + 13) < 0.42) {
            obj[i] = OBJ.REEDS; vr[i] = Math.floor(hash2(x, y, seed + 5) * 2); grow[i] = 255;
          }
        }
      }
    }
  }

  removeObj(x, y) {
    if (!this.inBounds(x, y)) return 0;
    const i = y * W + x;
    const had = this.obj[i];
    this.obj[i] = 0; this.var[i] = 0; this.grow[i] = 0; this.burn[i] = 0;
    return had;
  }

  setObj(x, y, kind, variant = 0, growLevel = 255) {
    if (!this.inBounds(x, y)) return;
    const i = y * W + x;
    this.obj[i] = kind; this.var[i] = variant; this.grow[i] = growLevel; this.burn[i] = 0;
  }

  // is a tile flammable? (kind + whether it's currently green)
  flammability(i) {
    const k = this.obj[i];
    if (k === OBJ.OAK || k === OBJ.PINE || k === OBJ.PALM || k === OBJ.BUSH || k === OBJ.GRASS ||
        k === OBJ.FLOWER || k === OBJ.FERN || k === OBJ.REEDS || k === OBJ.BIGTREE || k === OBJ.CACTUS || k === OBJ.DEAD) return 1;
    if (k === OBJ.HUT) return 1;
    return 0;
  }

  describe(x, y) {
    if (!this.inBounds(x, y)) return { name: 'Edge of the world', desc: 'Nothing but sea mist beyond.' };
    const t = this.tile[y * W + x];
    return TILE_INFO[t];
  }

  serialize() {
    const b64 = (arr) => {
      let s = '';
      const chunk = 0x8000;
      for (let i = 0; i < arr.length; i += chunk) {
        s += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
      }
      return btoa(s);
    };
    const q8 = (f) => {
      const out = new Uint8Array(N);
      for (let i = 0; i < N; i++) out[i] = Math.max(0, Math.min(255, Math.round(f[i] * 255)));
      return out;
    };
    return {
      seed: this.seed,
      elev: b64(q8(this.elev)),
      moist: b64(q8(this.moist)),
      moist0: b64(q8(this.moist0)),
      obj: b64(this.obj), var: b64(this.var), grow: b64(this.grow),
      burn: b64(q8(this.burn)), scorch: b64(this.scorch),
    };
  }

  restore(data) {
    const dec = (str, Type) => {
      const s = atob(str);
      const out = new Type(N);
      for (let i = 0; i < N && i < s.length; i++) out[i] = s.charCodeAt(i);
      return out;
    };
    if (data.seed !== undefined) this.seed = String(data.seed);
    const e = dec(data.elev, Uint8Array), m = dec(data.moist, Uint8Array);
    for (let i = 0; i < N; i++) { this.elev[i] = e[i] / 255; this.moist[i] = m[i] / 255; }
    if (data.moist0) { const m0 = dec(data.moist0, Uint8Array); for (let i = 0; i < N; i++) this.moist0[i] = m0[i] / 255; }
    else this.moist0.set(this.moist);
    if (data.obj) this.obj = dec(data.obj, Uint8Array);
    if (data.var) this.var = dec(data.var, Uint8Array);
    if (data.grow) this.grow = dec(data.grow, Uint8Array);
    if (data.burn) { const b = dec(data.burn, Uint8Array); for (let i = 0; i < N; i++) this.burn[i] = b[i] / 255; }
    if (data.scorch) this.scorch = dec(data.scorch, Uint8Array);
    this.dirty.fill(1);
    this.reclassify();
  }
}
