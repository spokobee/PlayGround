// Simulation: time, weather, wind, fire, ecology, villagers, wildlife, tools and goals.
import { World, W, H, N, TS, SEA, T, OBJ, isWaterType } from './world.js';
import { hashString, mulberry32, hash2, clamp, smoothstep } from './noise.js';

export const WEATHER = {
  clear: { label: 'Clear', icon: 'sun' },
  cloudy: { label: 'Cloudy', icon: 'cloud' },
  rain: { label: 'Rain', icon: 'rain' },
  storm: { label: 'Storm', icon: 'storm' },
};

export const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const VILLAGE_NAMES = [
  'Alder Ford', 'Fern Hollow', 'Mosswell', 'Emberwick', 'Stonebay', 'Willowmere',
  'Thornby', 'Sunreach', 'Cinderford', 'Briar Glen', 'Larkhaven', 'Dunmoor',
  'Hazelwick', 'Pinecrest', 'Saltmarsh', 'Oakhaven', 'Mistvale', 'Goldbrook',
  'Reedwater', 'Amberhill', 'Elderwatch', 'Kestrel Vale', 'Marrowfen', 'Yarrowfield',
];
const TUNICS = ['#b5533a', '#3e7f8a', '#b98a3e', '#7a5aa6', '#4f8a4a', '#a64b6a', '#4a6fb0', '#9a6a3c'];
const SKINS = ['#f0c8a0', '#d9a273', '#b97f55', '#8f5f3e', '#f6d6b4'];
const HAIRS = ['#3a2a1c', '#5c3c22', '#8a6238', '#d9b56a', '#2a2a2e', '#a04f2e'];
const DEER_TYPES = new Set([T.MEADOW, T.SAVANNA, T.WOODLAND, T.SCRUB]);
const PLAINS = new Set([T.MEADOW, T.SAVANNA, T.SCRUB, T.WOODLAND, T.BURNT]);

export const GOALS = [
  { id: 'biomes', title: 'Cartographer', desc: 'Survey 6 different biomes with the hand.' },
  { id: 'rain', title: 'Rainmaker', desc: 'Call 3 rain clouds with the rain tool.' },
  { id: 'lightning', title: 'Stormcaller', desc: 'Strike the land with lightning 3 times.' },
  { id: 'extinguish', title: 'Firefighter', desc: 'Put out a wildfire with rain.' },
  { id: 'plant', title: 'Green Hand', desc: 'Plant life on 25 tiles of bare ground.' },
  { id: 'raise', title: 'Worldshaper', desc: 'Raise 40 tiles of new land from the sea.' },
  { id: 'village', title: 'Settler', desc: 'Grow one village to 10 souls.' },
  { id: 'day', title: 'Timekeeper', desc: 'Watch over the world until Day 2.' },
];

export class Game {
  constructor(seed = '726663365', opts = {}) {
    this.newGame(seed, opts);
  }

  newGame(seed, opts = {}) {
    this.seed = String(seed);
    this.world = new World(this.seed);
    this.rand = mulberry32((hashString(this.seed) ^ 0x51ed270b) >>> 0);
    this.startFreshState();
    if (!opts.bare) {
      this.foundInitialVillage();
      this.spawnWildlife();
      if (!opts.silent) {
        this.log('You awake to a wild and empty shore. Shape it as you see fit.', 'world', { toast: false });
      }
    }
  }

  startFreshState() {
    this.minutes = 661; // Day 1, 11:01
    this.lastDay = 1;
    this.speed = 1;
    this.wet = new Float32Array(N);
    this.activeFire = new Set();
    this.rainCells = [];
    this.powerClouds = this.rainCells;
    this.life = [];
    this.villagers = [];
    this.animals = [];
    this.settlements = [];
    this.nextSettlementId = 1;
    this.particles = [];
    this.meteors = [];
    this.flash = 0;
    this.shake = 0;
    this.weather = { kind: 'clear', intensity: 0, target: 0, timer: 160 + this.rand() * 90 };
    this.wind = { fromDeg: 180, speed: 18, speedTarget: 18, timer: 80 + this.rand() * 80, towardX: 0, towardY: -1, angle: -Math.PI / 2, label: 'S' };
    this.updateWindVector();
    this.chronicle = [];
    this.notices = [];
    this._lt = {};
    this.accEco = 0;
    this.accVillage = 0;
    this.accAmbient = 0;
    this.checked = {};
    this.stats = { fires: 0, meteor: 0, lightning: 0, planted: 0, tilesChanged: 0, extinguished: 0 };
    this.checklist = { biomes: new Set(), rain: 0, lightning: 0, extinguish: 0, plant: 0, raise: 0, village: 0, day: 1 };
    this.villageNames = [...VILLAGE_NAMES];
  }

  // ------------------------- time helpers -------------------------
  get day() { return Math.floor(this.minutes / 1440) + 1; }
  get clockMin() { return ((this.minutes % 1440) + 1440) % 1440; }
  get hour() { return this.clockMin / 60; }
  get hh() { return Math.floor(this.clockMin / 60); }
  get mm() { return Math.floor(this.clockMin % 60); }
  get moon() { return ((this.day - 1) % 12) + 1; }
  get period() {
    const h = this.hour;
    if (h >= 5 && h < 12) return 'Morning';
    if (h >= 12 && h < 17) return 'Afternoon';
    if (h >= 17 && h < 21) return 'Evening';
    return 'Night';
  }
  daylight() {
    const h = this.hour;
    return smoothstep(5.1, 7.3, h) * (1 - smoothstep(17.6, 19.9, h));
  }
  clockText() {
    return `${String(this.hh).padStart(2, '0')}:${String(this.mm).padStart(2, '0')}`;
  }
  windText() {
    return `wind from ${this.wind.label} ${Math.round(this.wind.speed)} km/h`;
  }
  updateWindVector() {
    const w = this.wind;
    const to = ((w.fromDeg + 180) % 360) * Math.PI / 180;
    w.bearing = ((w.fromDeg % 360) + 360) % 360;
    w.towardX = Math.sin(to);
    w.towardY = -Math.cos(to);
    w.angle = Math.atan2(w.towardY, w.towardX);
    w.label = COMPASS[Math.round(((w.bearing % 360) / 45)) % 8];
  }
  rainAmt() {
    const w = this.weather;
    return (w.kind === 'rain' || w.kind === 'storm') ? w.intensity : 0;
  }

  log(text, kind = 'info', opts = {}) {
    const t = opts.throttleKey ? this._lt[opts.throttleKey] : undefined;
    if (opts.throttleKey) {
      if (t !== undefined && this.minutes - t < (opts.cooldown ?? 60)) return false;
      this._lt[opts.throttleKey] = this.minutes;
    }
    const entry = { t: this.minutes, day: this.day, clock: this.clockText(), text, kind };
    this.chronicle.unshift(entry);
    if (this.chronicle.length > 90) this.chronicle.length = 90;
    if (opts.toast) this.notices.push({ text, kind });
    return true;
  }

  // ------------------------- lifecycle -------------------------
  foundInitialVillage() {
    const w = this.world;
    let best = null, bestScore = -1;
    const rnd = mulberry32(hashString(this.seed) ^ 0x1234abcd);
    for (let k = 0; k < 900; k++) {
      const x = 12 + Math.floor(rnd() * (W - 24)), y = 12 + Math.floor(rnd() * (H - 24));
      const t = w.tile[y * W + x];
      if (t !== T.MEADOW && t !== T.SAVANNA) continue;
      // score: flat-ish meadow with open land around, some trees nearby, away from big peaks
      let land = 0, trees = 0, water = 0;
      for (let dy = -6; dy <= 6; dy += 2) for (let dx = -6; dx <= 6; dx += 2) {
        const xx = clamp(x + dx, 0, W - 1), yy = clamp(y + dy, 0, H - 1);
        const tt = w.tile[yy * W + xx];
        if (isWaterType(tt)) water++;
        else land++;
        const o = w.obj[yy * W + xx];
        if (o === OBJ.OAK || o === OBJ.PINE || o === OBJ.BIGTREE) trees++;
      }
      let score = land * 2 + trees * 0.7 - water * 3;
      if (w.obj[y * W + x] !== 0) score -= 2;
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    if (best) this.foundVillage(best.x, best.y, { initial: true });
  }

  spawnWildlife() {
    const w = this.world;
    const rnd = this.rand;
    for (let i = 0; i < 20; i++) {
      const cx = 10 + rnd() * (W - 20), cy = 10 + rnd() * (H - 20);
      this.life.push({
        type: 'bird', cx, cy, x: cx, y: cy, ang: rnd() * Math.PI * 2,
        radius: 6 + rnd() * 22, speed: 0.35 + rnd() * 0.5, phase: rnd() * 10,
        color: rnd() < 0.5 ? '#f2f2ea' : '#c9d2d9',
      });
    }
    let deer = 0, boar = 0, tries = 0;
    while ((deer < 24 || boar < 14) && tries < 6000) {
      tries++;
      const x = 4 + Math.floor(rnd() * (W - 8)), y = 4 + Math.floor(rnd() * (H - 8));
      const t = w.tile[y * W + x];
      if (!DEER_TYPES.has(t)) continue;
      if (deer < 24 && (t === T.MEADOW || t === T.SAVANNA || rnd() < 0.3)) {
        this.addAnimal('deer', x + 0.5, y + 0.5, true);
        deer++;
      } else if (boar < 14 && (t === T.WOODLAND || t === T.SAVANNA)) {
        this.addAnimal('boar', x + 0.5, y + 0.5, true);
        boar++;
      }
    }
  }

  // ------------------------- main tick -------------------------
  tick(dtMin) {
    if (dtMin <= 0) return;
    this.minutes += dtMin;
    const d = this.day;
    if (d !== this.lastDay) {
      this.lastDay = d;
      this.checklist.day = d;
      this.log(`Day ${d} dawns over the island.`, 'world', { toast: d >= 2 });
    }
    this.tickWeather(dtMin);
    this.tickWind(dtMin);
    this.tickRainCells(dtMin);
    this.tickFire(dtMin);
    this.tickEcology(dtMin);
    this.tickVillages(dtMin);
    this.tickLife(dtMin);
    this.tickAmbient(dtMin);
  }

  // ------------------------- weather & wind -------------------------
  tickWeather(dtMin) {
    const w = this.weather;
    w.timer -= dtMin;
    if (w.timer <= 0) this.nextWeather();
    w.intensity += (w.target - w.intensity) * Math.min(1, dtMin / 30);
  }

  nextWeather() {
    const prev = this.weather.kind;
    const r = this.rand();
    let kind = 'clear';
    if (prev === 'clear') kind = r < 0.4 ? 'clear' : r < 0.72 ? 'cloudy' : r < 0.92 ? 'rain' : 'storm';
    else if (prev === 'cloudy') kind = r < 0.26 ? 'cloudy' : r < 0.65 ? 'rain' : r < 0.82 ? 'storm' : 'clear';
    else if (prev === 'rain') kind = r < 0.32 ? 'rain' : r < 0.5 ? 'storm' : r < 0.85 ? 'cloudy' : 'clear';
    else kind = r < 0.18 ? 'storm' : r < 0.42 ? 'rain' : r < 0.8 ? 'cloudy' : 'clear';
    this.setWeather(kind);
  }

  setWeather(kind, silent = false) {
    const w = this.weather;
    w.kind = kind;
    w.target = kind === 'clear' ? 0 : kind === 'cloudy' ? 0.35 : kind === 'rain' ? 0.78 : 1;
    w.timer = (kind === 'clear' ? 170 : 130) + this.rand() * (kind === 'storm' ? 100 : 150);
    if (!silent) {
      const texts = {
        clear: 'The sky clears.',
        cloudy: 'Clouds gather over the island.',
        rain: 'Rain begins to fall.',
        storm: `A storm rolls in from the ${this.wind.label}.`,
      };
      this.log(texts[kind], 'weather', { throttleKey: 'wx-' + kind, cooldown: 50, toast: kind === 'storm' });
    }
  }

  tickWind(dtMin) {
    const w = this.wind;
    w.timer -= dtMin;
    if (w.timer <= 0) {
      w.fromDeg = (w.fromDeg + (this.rand() - 0.5) * 150 + 360) % 360;
      w.speedTarget = 4 + this.rand() * 30;
      w.timer = 70 + this.rand() * 130;
    }
    w.speed += (w.speedTarget - w.speed) * Math.min(1, dtMin / 40);
    this.updateWindVector();
  }

  // ------------------------- rain cells (rain cloud power) -------------------------
  tickRainCells(dtMin) {
    const cells = this.rainCells;
    if (!cells.length) return;
    const w = this.world;
    const wx = this.wind.towardX * clamp(this.wind.speed / 18, -1.5, 1.5);
    for (let c = cells.length - 1; c >= 0; c--) {
      const cell = cells[c];
      cell.life -= dtMin;
      if (cell.life <= 0) { cells.splice(c, 1); continue; }
      cell.wind = wx;
      // drift with the wind
      cell.x = clamp(cell.x + this.wind.towardX * (this.wind.speed / 18) * dtMin * 0.012, 4, W - 5);
      cell.y = clamp(cell.y + this.wind.towardY * (this.wind.speed / 18) * dtMin * 0.012, 4, H - 5);
      cell.acc = (cell.acc || 0) + dtMin * 2.4;
      const r = cell.r;
      while (cell.acc >= 1) {
        cell.acc -= 1;
        const a = this.rand() * Math.PI * 2, d = Math.sqrt(this.rand()) * r;
        const x = Math.round(cell.x + Math.cos(a) * d), y = Math.round(cell.y + Math.sin(a) * d);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const i = y * W + x;
        if (!isWaterType(w.tile[i])) {
          w.moist[i] = Math.min(1, w.moist[i] + 0.03);
          this.wet[i] = Math.min(1, this.wet[i] + 0.3);
          if (w.burn[i] > 0) { w.burn[i] = Math.max(0, w.burn[i] - 14); }
        }
      }
      // immediately douse fires in radius
      const ix = Math.round(cell.x), iy = Math.round(cell.y);
      for (let y = Math.max(0, iy - r); y <= Math.min(H - 1, iy + r); y++) {
        for (let x = Math.max(0, ix - r); x <= Math.min(W - 1, ix + r); x++) {
          const i = y * W + x;
          if (w.burn[i] > 0 && Math.hypot(x - cell.x, y - cell.y) <= r) {
            w.burn[i] = Math.max(0, w.burn[i] - dtMin * 7);
          }
        }
      }
    }
  }

  addRainCell(tx, ty, r) {
    let near = null;
    for (const c of this.rainCells) {
      if (Math.hypot(c.x - tx, c.y - ty) < 3.5) { near = c; break; }
    }
    if (near) {
      near.life = Math.min(170, near.life + 45);
      near.r = Math.max(near.r, r);
      return near;
    }
    if (this.rainCells.length >= 18) this.rainCells.shift();
    const cell = { x: tx + 0.5, y: ty + 0.5, r, life: 150, maxLife: 170, seed: Math.floor(this.rand() * 1000), acc: 0, wind: 0 };
    this.rainCells.push(cell);
    return cell;
  }

  // ------------------------- fire -------------------------
  tileFuel(i) {
    const t = this.world.tile[i];
    let base = 0;
    if (t === T.WOODLAND) base = 0.9;
    else if (t === T.MEADOW) base = 0.6;
    else if (t === T.SAVANNA) base = 0.5;
    else if (t === T.SCRUB) base = 0.42;
    const o = this.world.obj[i];
    if (o === OBJ.OAK || o === OBJ.PINE || o === OBJ.BIGTREE) base = Math.max(base, 1);
    else if (o === OBJ.BUSH || o === OBJ.PALM || o === OBJ.GRASS || o === OBJ.FLOWER || o === OBJ.FERN || o === OBJ.REEDS || o === OBJ.DEAD || o === OBJ.CACTUS) base = Math.max(base, 0.55);
    else if (o === OBJ.HUT) base = Math.max(base, 0.8);
    else if (o === OBJ.ROCK || o === OBJ.MUSHROOM) base = Math.max(base, 0.12);
    if (isWaterType(t)) base = 0;
    return base;
  }

  canIgnite(i) {
    if (this.world.burn[i] > 0) return false;
    return this.tileFuel(i) > 0.25;
  }

  ignite(i, power = 70, opts = {}) {
    if (this.world.burn[i] > 0) { this.world.burn[i] = Math.max(this.world.burn[i], power); return false; }
    if (this.tileFuel(i) <= 0.25) return false;
    if (!opts.force && this.wet[i] > 0.5) return false;
    this.world.burn[i] = power;
    this.activeFire.add(i);
    if (!opts.noStats) this.stats.fires++;
    this.log('A wildfire catches in the dry brush!', 'fire', { throttleKey: 'fire-start', cooldown: 55, toast: true });
    this.bumpGoal('seenFire');
    return true;
  }

  tickFire(dtMin) {
    const fire = this.activeFire;
    if (!fire.size) return;
    const w = this.world;
    const wx = this.wind.towardX, wy = this.wind.towardY;
    const windK = clamp(this.wind.speed / 18, 0.2, 2.2);
    const rainSup = this.weather.kind === 'rain' || this.weather.kind === 'storm' ? this.weather.intensity : 0;
    const rnd = this.rand;
    let extinguishedByRain = 0;
    for (const i of Array.from(fire)) {
      const x = i % W, y = (i / W) | 0;
      let b = w.burn[i];
      // rain & wetness
      let decay = dtMin * (0.95 + this.wet[i] * 2.2 + rainSup * 4.5);
      b -= decay;
      this.wet[i] = Math.max(0, this.wet[i] - dtMin * 0.02);
      if (b <= 0) {
        const dousedByRain = rainSup > 0.2 || this.wet[i] > 0.22 || (this.weather.kind === 'rain' || this.weather.kind === 'storm');
        if (dousedByRain) extinguishedByRain++;
        this.finishBurn(i, x, y, dousedByRain);
        continue;
      }
      w.burn[i] = b;
      // smoke & embers
      if (rnd() < dtMin * 0.26) {
        this.spawnParticle({
          x: x * TS + 1 + rnd() * 2, y: y * TS + rnd() * 2 - 2,
          vx: wx * this.wind.speed * 0.55 + (rnd() - 0.5) * 4, vy: -5 - rnd() * 9,
          life: 1.5 + rnd() * 1.7, size: rnd() < 0.3 ? 3 : 2,
          color: rnd() < 0.5 ? '#7c7a78' : '#585654', alpha: 0.34, rise: -2.5, kind: 'smoke',
        });
      }
      if (rnd() < dtMin * 0.1) {
        this.spawnParticle({
          x: x * TS + rnd() * TS, y: y * TS + rnd() * TS,
          vx: wx * this.wind.speed * 0.9 + (rnd() - 0.5) * 10, vy: -12 - rnd() * 14,
          life: 0.5 + rnd() * 0.6, size: 1, color: rnd() < 0.5 ? '#ffd166' : '#ff8a3d', gravity: 26, kind: 'ember',
        });
      }
      // spread
      if (b > 6) {
        const spreadBase = 0.0052 * dtMin;
        const dry = 1 - clamp(this.wet[i], 0, 1) * 0.8;
        const rainK = rainSup > 0.2 ? 0.12 : 1;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const j = ny * W + nx;
            if (w.burn[j] > 0) continue;
            const len = Math.hypot(dx, dy);
            const down = (dx * wx + dy * wy) / len;
            const mul = clamp(1 + down * 1.25 * windK, 0.15, 3.4) * (len > 1 ? 0.55 : 1);
            if (rnd() > spreadBase * mul * dry * rainK * this.tileFuel(j)) continue;
            if (this.wet[j] > 0.45) continue;
            w.burn[j] = 45 + rnd() * 45;
            fire.add(j);
          }
        }
      }
    }
    if (extinguishedByRain > 3) {
      this.stats.extinguished += extinguishedByRain;
      this.checklist.extinguish += extinguishedByRain;
      this.log('Rain tames the wildfire.', 'fire', { throttleKey: 'fire-rain', cooldown: 40, toast: true });
    }
    this.evaluateGoals();
  }

  finishBurn(i, x, y, doused = false) {
    const w = this.world;
    this.activeFire.delete(i);
    w.burn[i] = 0;
    w.dirty[i] = 1;
    if (doused) {
      // rain saved this patch: scorch it lightly and leave the plants standing
      w.scorch[i] = Math.min(255, w.scorch[i] + 70);
      this.stats.extinguished++;
      this.checklist.extinguish++;
      this.evaluateGoals();
      return;
    }
    w.scorch[i] = 170;
    const o = w.obj[i];
    const t = w.tile[i];
    if (o === OBJ.HUT) {
      for (const s of this.settlements) {
        const k = s.huts.findIndex((h) => h.x === x && h.y === y);
        if (k >= 0) {
          s.huts.splice(k, 1);
          this.log(`A home in ${s.name} burns down!`, 'disaster', { throttleKey: 'hut-burn', cooldown: 60, toast: true });
          if (!s.huts.length) this.abandonVillage(s);
          break;
        }
      }
      w.obj[i] = 0; w.var[i] = 0;
    } else if (o && o !== OBJ.ROCK && o !== OBJ.MUSHROOM) {
      w.obj[i] = 0; w.var[i] = 0;
    }
    if (PLAINS.has(t)) {
      w.tile[i] = T.BURNT;
      w.scorch[i] = 170;
      w.rev++;
    }
    // scare away creatures standing right on the burning tile
    for (const a of this.life) {
      if (Math.abs(a.x - (x + 0.5)) < 1.2 && Math.abs(a.y - (y + 0.5)) < 1.2) {
        a.state = 'flee';
        a.timer = 14 + this.rand() * 10;
        const ang = this.rand() * Math.PI * 2;
        a.tx = clamp(a.x + Math.cos(ang) * 5, 1, W - 2);
        a.ty = clamp(a.y + Math.sin(ang) * 5, 1, H - 2);
      }
    }
    this.log('Scorched earth is left behind.', 'fire', { throttleKey: 'burned', cooldown: 120 });
  }

  // ------------------------- ecology -------------------------
  tickEcology(dtMin) {
    this.accEco += dtMin;
    let guard = 0;
    while (this.accEco >= 8 && guard++ < 4) {
      this.accEco -= 8;
      this.ecoStep();
    }
  }

  ecoStep() {
    const w = this.world;
    const tile = w.tile, moist = w.moist, wet = this.wet, scorch = w.scorch, obj = w.obj, vr = w.var;
    const rain = this.rainAmt();
    const raining = rain > 0.05;
    const damp = this.weather.kind === 'cloudy' ? 0.3 : 1;
    const rnd = this.rand;
    // 1. moisture & wetness pass
    for (let i = 0; i < N; i++) {
      const t = tile[i];
      if (isWaterType(t)) continue;
      let m = moist[i];
      if (raining) {
        m += 0.0027 * rain * damp;
        wet[i] = Math.min(1, wet[i] + 0.03 * rain);
      } else {
        m -= 0.0008;
        wet[i] = Math.max(0, wet[i] - 0.06);
      }
      moist[i] = clamp(m, 0.02, 0.99);
    }
    // 2. burnt ground cools and recovers
    let regrew = 0;
    for (let i = 0; i < N; i++) {
      if (tile[i] !== T.BURNT) continue;
      if (scorch[i] > 0) scorch[i]--;
      if (w.burn[i] > 0) continue; // still burning
      if (scorch[i] <= 0) {
        const m = moist[i];
        tile[i] = m < 0.34 ? T.SCRUB : m < 0.45 ? T.SAVANNA : m < 0.6 ? T.MEADOW : T.WOODLAND;
        w.dirty[i] = 1;
        regrew++;
      } else if (scorch[i] % 20 === 0) w.dirty[i] = 1;
    }
    if (regrew > 8) this.log('Green shoots return to the scorched earth.', 'world', { throttleKey: 'regrow', cooldown: 80 });
    let changed = regrew > 0;

    // 3. climate succession + vegetation spreading (sampled)
    let grew = 0, dried = 0;
    for (let k = 0; k < 2600; k++) {
      const i = (rnd() * N) | 0;
      const t = tile[i];
      const m = moist[i];
      const x = i % W, y = (i / W) | 0;
      if (t === T.SCRUB && m > 0.36) {
        tile[i] = T.SAVANNA; w.dirty[i] = 1; changed = true;
      } else if (t === T.SAVANNA) {
        if (m > 0.47) { tile[i] = T.MEADOW; w.dirty[i] = 1; grew++; changed = true; if (!obj[i] && rnd() < 0.2) { obj[i] = rnd() < 0.3 ? OBJ.BUSH : OBJ.GRASS; vr[i] = (rnd() * 3) | 0; } }
        else if (m < 0.33) { tile[i] = T.SCRUB; w.dirty[i] = 1; dried++; changed = true; }
      } else if (t === T.MEADOW) {
        if (m > 0.61) {
          tile[i] = T.WOODLAND; w.dirty[i] = 1; grew++; changed = true;
          if (!obj[i] && rnd() < 0.4) { obj[i] = rnd() < 0.3 ? OBJ.BIGTREE : (rnd() < 0.62 ? OBJ.OAK : OBJ.PINE); vr[i] = (rnd() * 2) | 0; }
        } else if (m < 0.43) {
          tile[i] = T.SAVANNA; w.dirty[i] = 1; dried += 2; changed = true;
          const o = obj[i];
          if (o === OBJ.OAK && rnd() < 0.6) { obj[i] = OBJ.DEAD; vr[i] = 0; }
          else if (o === OBJ.FLOWER && rnd() < 0.5) obj[i] = 0;
        } else if (!obj[i] && m > 0.5) {
          const r = rnd();
          if (r < 0.012) { obj[i] = OBJ.FLOWER; vr[i] = (rnd() * 4) | 0; }
          else if (r < 0.05) { obj[i] = OBJ.GRASS; vr[i] = (rnd() * 2) | 0; }
          else if (r < 0.056) { obj[i] = OBJ.OAK; vr[i] = (rnd() * 3) | 0; grew++; }
        }
      } else if (t === T.WOODLAND) {
        if (m < 0.58) {
          tile[i] = T.MEADOW; w.dirty[i] = 1; dried++; changed = true;
          const o = obj[i];
          if (o === OBJ.OAK || o === OBJ.PINE) { obj[i] = rnd() < 0.55 ? OBJ.DEAD : 0; }
        } else if (!obj[i] && rnd() < 0.11) {
          const r = rnd();
          if (r < 0.04) { obj[i] = OBJ.OAK; vr[i] = (rnd() * 3) | 0; grew++; }
          else if (r < 0.065) { obj[i] = OBJ.PINE; vr[i] = (rnd() * 2) | 0; grew++; }
          else if (r < 0.1) { obj[i] = OBJ.BUSH; vr[i] = (rnd() * 3) | 0; }
          else { obj[i] = OBJ.FERN; vr[i] = (rnd() * 2) | 0; }
        } else if (rnd() < 0.03 && y > 2 && y < H - 3 && x > 2 && x < W - 3) {
          // sapling spreads into neighbouring meadow
          const j = i + [1, -1, W, -W][(rnd() * 4) | 0];
          if (tile[j] === T.MEADOW && !obj[j] && moist[j] > 0.52 && rnd() < 0.5) {
            obj[j] = rnd() < 0.7 ? OBJ.OAK : OBJ.PINE; vr[j] = (rnd() * 2) | 0; w.dirty[j] = 1;
          }
        }
      }
    }
    if (grew > 45) this.log('The rains are greening the land.', 'world', { throttleKey: 'greening', cooldown: 70 });
    if (dried > 45) this.log('Drought turns meadow to dust.', 'world', { throttleKey: 'drought', cooldown: 70 });
    if (changed) w.rev++;
  }

  // ------------------------- villages -------------------------
  villageName() {
    if (!this.villageNames.length) return 'Newhaven';
    const k = Math.floor(this.rand() * this.villageNames.length);
    return this.villageNames.splice(k, 1)[0];
  }

  hutCap(variant) { return variant === 2 ? 5 : variant === 1 ? 3 : 2; }

  villageCapacity(s) {
    let c = 0;
    for (const h of s.huts) c += this.hutCap(h.variant);
    return c;
  }

  foundVillage(tx, ty, opts = {}) {
    const w = this.world;
    if (!w.inBounds(tx, ty) || w.isWater(tx, ty)) return null;
    // clear a small plaza
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const x = tx + dx, y = ty + dy;
        if (!w.inBounds(x, y) || Math.hypot(dx, dy) > 2.2) continue;
        const i = y * W + x;
        if (w.isWater(x, y)) continue;
        const t = w.tile[i];
        if (t === T.PEAK || t === T.LIMESTONE) continue;
        w.obj[i] = 0; w.var[i] = 0; w.burn[i] = 0;
        if (t === T.BURNT || t === T.SAND) w.tile[i] = T.MEADOW;
        w.moist[i] = Math.max(w.moist[i], 0.5);
        w.dirty[i] = 1;
      }
    }
    const id = this.nextSettlementId++;
    const s = { id, name: this.villageName(), x: tx + 0.5, y: ty + 0.5, radius: 7.5, huts: [], founded: this.minutes };
    this.settlements.push(s);
    this.activeFire.delete(ty * W + tx);
    this.placeHut(s, tx, ty, 2, true);
    // two starter huts nearby
    let placed = 0;
    for (let k = 0; k < 60 && placed < 2; k++) {
      const a = this.rand() * Math.PI * 2, d = 2.2 + this.rand() * 2.6;
      const x = Math.round(tx + Math.cos(a) * d), y = Math.round(ty + Math.sin(a) * d * 0.85);
      if (this.canPlaceHut(s, x, y)) {
        this.placeHut(s, x, y, 0, true);
        placed++;
      }
    }
    const n = opts.initial ? 5 : 4;
    for (let k = 0; k < n; k++) this.spawnVillager(s, true);
    this.log(opts.initial ? `A band of settlers founds ${s.name}.` : `The village of ${s.name} is founded.`, 'village', { toast: true });
    w.rev++;
    this.evaluateGoals();
    return s;
  }

  canPlaceHut(s, x, y) {
    const w = this.world;
    if (!w.inBounds(x, y) || w.isWater(x, y)) return false;
    const i = y * W + x;
    const t = w.tile[i];
    if (!(t === T.MEADOW || t === T.SAVANNA || t === T.SCRUB || t === T.BURNT || t === T.SAND)) return false;
    if (Math.hypot(x - s.x, y - s.y) > 7) return false;
    for (const st of this.settlements) {
      for (const h of st.huts) {
        if (Math.abs(h.x - x) <= 1 && Math.abs(h.y - y) <= 1) return false;
      }
    }
    return true;
  }

  placeHut(s, x, y, variant, free = false) {
    const w = this.world;
    const i = y * W + x;
    if (!free) {
      // need wood: cut a tree near the site
      const tree = this.findTreeNear(x, y, 11);
      if (tree < 0) return false;
      w.obj[tree] = 0; w.var[tree] = 0; w.dirty[tree] = 1;
      if (w.burn[i] > 0) return false;
    }
    w.obj[i] = OBJ.HUT;
    w.var[i] = variant;
    w.burn[i] = 0;
    w.dirty[i] = 1;
    this.activeFire.delete(i);
    s.huts.push({ x, y, variant });
    return true;
  }

  findTreeNear(x, y, radius) {
    const w = this.world;
    const { obj } = w;
    for (let r = 1; r <= radius; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const o = obj[yy * W + xx];
          if (o === OBJ.OAK || o === OBJ.PINE || o === OBJ.PALM || o === OBJ.BIGTREE) return yy * W + xx;
        }
      }
    }
    return -1;
  }

  spawnVillager(s, silent = false) {
    if (this.villagers.length >= 96) return null;
    let x = s.x, y = s.y;
    for (let k = 0; k < 25; k++) {
      const a = this.rand() * Math.PI * 2, d = 0.5 + this.rand() * 2.4;
      const xx = s.x + Math.cos(a) * d, yy = s.y + Math.sin(a) * d;
      if (this.world.isLand(Math.floor(xx), Math.floor(yy))) { x = xx; y = yy; break; }
    }
    const v = {
      type: 'villager', sId: s.id, x, y, tx: x, ty: y, timer: this.rand() * 10,
      state: 'idle', anim: this.rand() * 10, dir: this.rand() < 0.5 ? -1 : 1,
      color: TUNICS[Math.floor(this.rand() * TUNICS.length)],
      skin: SKINS[Math.floor(this.rand() * SKINS.length)],
      hair: HAIRS[Math.floor(this.rand() * HAIRS.length)],
      hat: this.rand() < 0.3 ? TUNICS[Math.floor(this.rand() * TUNICS.length)] : null,
      speed: 0.07 + this.rand() * 0.025,
    };
    this.life.push(v); this.villagers.push(v);
    if (!silent && this.villagers.length % 5 === 0) {
      this.log(`${s.name} is growing (${this.villagersIn(s)} souls).`, 'village', { throttleKey: 'vpop', cooldown: 20 });
    }
    return v;
  }

  villagersIn(s) {
    let c = 0;
    for (const v of this.villagers) if (v.sId === s.id) c++;
    return c;
  }

  abandonVillage(s) {
    const idx = this.settlements.indexOf(s);
    if (idx >= 0) this.settlements.splice(idx, 1);
    for (const v of this.villagers) if (v.sId === s.id) v.gone = true;
    this.log(`${s.name} has been abandoned.`, 'disaster', { throttleKey: 'abandon', cooldown: 30, toast: true });
  }

  tickVillages(dtMin) {
    this.accVillage += dtMin;
    while (this.accVillage >= 20) {
      this.accVillage -= 20;
      this.villageStep();
    }
  }

  villageStep() {
    const rnd = this.rand;
    const w = this.world;
    for (const s of [...this.settlements]) {
      const pop = this.villagersIn(s);
      if (!s.huts.length) { if (pop === 0) { this.abandonVillage(s); continue; } }
      const cap = this.villageCapacity(s);
      if (pop < cap && rnd() < 0.4) {
        this.spawnVillager(s, true);
        if (this.villagersIn(s) === 10) this.log(`${s.name} is now home to ten souls.`, 'village', { toast: true });
      } else if (pop >= cap && s.huts.length < 14 && rnd() < 0.55) {
        // try to build
        for (let k = 0; k < 28; k++) {
          const a = rnd() * Math.PI * 2, d = 1.8 + rnd() * 4.6;
          const x = Math.round(s.x + Math.cos(a) * d), y = Math.round(s.y + Math.sin(a) * d * 0.9);
          if (!this.canPlaceHut(s, x, y)) continue;
          let variant = 0;
          const houses = s.huts.filter((h) => h.variant === 1).length;
          const halls = s.huts.filter((h) => h.variant === 2).length;
          if (halls === 0 && pop >= 11) variant = 2;
          else if (pop >= 5 && houses < 6 && rnd() < 0.55) variant = 1;
          if (this.placeHut(s, x, y, variant, false)) {
            const name = variant === 2 ? 'great hall' : variant === 1 ? 'house' : 'hut';
            this.log(`A new ${name} rises in ${s.name}.`, 'village', { throttleKey: 'hut-built', cooldown: 35 });
            break;
          }
        }
      }
      // update village centre when its hall/hut list changes? keep founding centre.
    }
  }

  // ------------------------- creature movement -------------------------
  isWalkable(tx, ty) {
    const w = this.world;
    if (!w.inBounds(tx, ty)) return false;
    const t = w.tile[ty * W + tx];
    return t !== T.DEEP && t !== T.OCEAN && t !== T.LAKE && t !== T.PEAK && t !== T.LIMESTONE && t !== T.SHALLOW;
  }

  pickTarget(v, radius) {
    const cx = v.homeX ?? v.x, cy = v.homeY ?? v.y;
    const w = this.world;
    for (let k = 0; k < 12; k++) {
      const a = this.rand() * Math.PI * 2, d = 1 + this.rand() * radius;
      const tx = clamp(cx + Math.cos(a) * d, 1, W - 2), ty = clamp(cy + Math.sin(a) * d, 1, H - 2);
      if (this.isWalkable(Math.floor(tx), Math.floor(ty))) return { x: tx, y: ty };
    }
    return { x: v.x, y: v.y };
  }

  fireNear(x, y, r = 2) {
    if (!this.activeFire.size) return null;
    const ix = Math.round(x), iy = Math.round(y);
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const xx = ix + dx, yy = iy + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        if (this.world.burn[yy * W + xx] > 0) return { x: xx, y: yy };
      }
    }
    return null;
  }

  tickLife(dtMin) {
    const w = this.world;
    const rnd = this.rand;
    for (const a of this.life) {
      if (a.gone) continue;
      if (a.type === 'bird') {
        a.ang += a.speed * dtMin * 0.085;
        a.x = a.cx + Math.cos(a.ang) * a.radius;
        a.y = a.cy + Math.sin(a.ang * 1.37) * a.radius * 0.5;
        continue;
      }
      a.timer -= dtMin;
      const tx = Math.floor(a.x), ty = Math.floor(a.y);
      // danger: fire nearby
      if (a.state !== 'flee') {
        const f = this.fireNear(a.x, a.y, 2);
        if (f) {
          a.state = 'flee';
          a.timer = 16 + rnd() * 16;
          const ang = Math.atan2(a.y - f.y, a.x - f.x) + (rnd() - 0.5) * 0.7;
          for (let k = 0; k < 8; k++) {
            const t2x = clamp(a.x + Math.cos(ang + k * 0.5) * 5, 1, W - 2);
            const t2y = clamp(a.y + Math.sin(ang + k * 0.5) * 5, 1, H - 2);
            if (this.isWalkable(Math.floor(t2x), Math.floor(t2y))) { a.tx = t2x; a.ty = t2y; break; }
          }
        }
      }
      // flee & wander
      let moving = false;
      let sp = a.speed || 0.07;
      if (a.state === 'flee') {
        sp = a.type === 'villager' ? 0.23 : 0.21;
        moving = true;
        if (a.timer <= 0) { a.state = 'idle'; a.timer = rnd() * 6; }
      } else if (a.state === 'walk') {
        moving = true;
        const dx = a.tx - a.x, dy = a.ty - a.y;
        if (dx * dx + dy * dy < 0.04) { a.state = 'idle'; a.timer = 4 + rnd() * (a.type === 'villager' ? 14 : 9); moving = false; }
      } else if (a.timer <= 0) {
        let cx = a.x, cy = a.y, radius = 5;
        if (a.type === 'villager') {
          const s = this.settlementById(a.sId);
          if (s) { cx = s.x; cy = s.y; radius = Math.min(8, s.radius + 1); }
        } else {
          cx = a.homeX ?? a.x; cy = a.homeY ?? a.y; radius = 7;
        }
        const t = this.pickTarget({ x: cx, y: cy, homeX: cx, homeY: cy }, radius);
        a.tx = t.x; a.ty = t.y; a.state = 'walk';
        if (t.x !== a.x || t.y !== a.y) moving = true;
      }
      if (moving) {
        let dx = a.tx - a.x, dy = a.ty - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001) {
          dx /= dist; dy /= dist;
          const step = Math.min(dist, sp * dtMin * 0.16 * 6.2); // tuned so 1x speed = ~1 tile/sec
          const nx = a.x + dx * step, ny = a.y + dy * step;
          if (this.isWalkable(Math.floor(nx), Math.floor(ny))) {
            a.x = nx; a.y = ny;
            a.anim += step * 5.5;
            if (Math.abs(dx) > 0.15) a.dir = dx < 0 ? -1 : 1;
          } else {
            // blocked: pick a fresh target or stop
            if (a.state === 'flee') { a.tx = a.x - dx; a.ty = a.y - dy; }
            a.state = 'idle'; a.timer = 1 + rnd() * 3;
          }
        }
      }
      // safety: if standing in water, step to nearest shore or perish
      if (tx >= 0 && ty >= 0 && tx < W && ty < H && isWaterType(w.tile[ty * W + tx])) {
        let moved = false;
        for (let r = 1; r <= 8 && !moved; r++) {
          for (let dy = -r; dy <= r && !moved; dy++) {
            for (let dx = -r; dx <= r && !moved; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
              const xx = tx + dx, yy = ty + dy;
              if (this.isWalkable(xx, yy)) { a.x = xx + 0.5; a.y = yy + 0.5; a.tx = a.x; a.ty = a.y; moved = true; }
            }
          }
        }
        if (!moved) a.gone = true;
      }
      // standing in fire
      if (w.burn[Math.floor(clamp(a.y, 0, H - 1)) * W + Math.floor(clamp(a.x, 0, W - 1))] > 24) {
        a.gone = true;
        this.fxBurst(a.x, a.y, ['#ffb347', '#f26430', '#5a3a2c'], 8, 22, 0.6, 1);
      }
    }
    this.cleanupLife();
  }

  cleanupLife() {
    if (!this.life.some((a) => a.gone)) return;
    this.life = this.life.filter((a) => !a.gone);
    this.villagers = this.life.filter((a) => a.type === 'villager');
    this.animals = this.life.filter((a) => a.type !== 'villager');
  }

  settlementById(id) {
    for (const s of this.settlements) if (s.id === id) return s;
    return null;
  }

  addAnimal(type, x, y, silent = false) {
    if (this.animals.length >= 72) return null;
    const a = {
      type, x, y, tx: x, ty: y, timer: this.rand() * 8, state: 'idle',
      anim: this.rand() * 10, dir: this.rand() < 0.5 ? -1 : 1,
      speed: type === 'deer' ? 0.075 + this.rand() * 0.02 : 0.055 + this.rand() * 0.015,
      homeX: x, homeY: y, antlers: type === 'deer' && this.rand() < 0.5,
    };
    this.life.push(a); this.animals.push(a);
    return a;
  }

  tickAmbient(dtMin) {
    this.accAmbient += dtMin;
    while (this.accAmbient >= 40) {
      this.accAmbient -= 40;
      const rnd = this.rand;
      // gentle natural wildlife growth
      if (this.animals.length < 40 && rnd() < 0.35) {
        const kind = rnd() < 0.62 ? 'deer' : 'boar';
        for (let k = 0; k < 40; k++) {
          const t = this.animals[(rnd() * this.animals.length) | 0];
          if (!t || t.type !== kind) continue;
          const nx = clamp(t.x + (rnd() - 0.5) * 5, 2, W - 3), ny = clamp(t.y + (rnd() - 0.5) * 5, 2, H - 3);
          const tt = this.world.tile[Math.floor(ny) * W + Math.floor(nx)];
          if (DEER_TYPES.has(tt)) { this.addAnimal(kind, nx, ny, true); break; }
        }
      }
      // lightning in storms
      if (this.weather.kind === 'storm' && this.weather.intensity > 0.7 && rnd() < 0.33) {
        // find a random dry flammable land tile
        for (let k = 0; k < 50; k++) {
          const x = 3 + Math.floor(rnd() * (W - 6)), y = 3 + Math.floor(rnd() * (H - 6));
          const i = y * W + x;
          if (this.tileFuel(i) > 0.5 && this.wet[i] < 0.25) {
            this.lightning(x, y, true);
            break;
          }
        }
      }
    }
  }

  // ------------------------- visual-only updates -------------------------
  updateVisuals(dt) {
    // particles
    const ps = this.particles;
    let j = 0;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += (p.vy + (p.rise || 0) * (1 - p.life / p.maxLife) * 10) * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; }
      ps[j++] = p;
    }
    ps.length = j;
    // meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.t += dt / m.dur;
      if (m.t >= 1) this.meteors.splice(i, 1);
    }
    if (this.bolts && this.bolts.length) {
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        this.bolts[i].life -= dt;
        if (this.bolts[i].life <= 0) this.bolts.splice(i, 1);
      }
    }
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.shake = Math.max(0, this.shake - dt * 2.4);
  }

  spawnParticle(p) {
    if (this.particles.length > 800) this.particles.splice(0, 40);
    p.maxLife = p.life;
    if (p.alpha === undefined) p.alpha = 1;
    if (p.size === undefined) p.size = 1;
    this.particles.push(p);
  }

  fxBurst(tx, ty, colors, count, speed, life, size = 1, gravity = 0) {
    const cx = tx * TS + TS / 2, cy = ty * TS + TS / 2;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.3 + Math.random() * 0.9);
      this.spawnParticle({
        x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: life * (0.6 + Math.random() * 0.8), size,
        color: colors[(Math.random() * colors.length) | 0], gravity,
      });
    }
  }

  // ------------------------- tools -------------------------
  // Each tool returns nothing; feedback is emitted via particles/notices/audio hints.
  forCircle(tx, ty, radius, cb) {
    const x0 = Math.max(0, Math.floor(tx - radius - 1)), x1 = Math.min(W - 1, Math.ceil(tx + radius + 1));
    const y0 = Math.max(0, Math.floor(ty - radius - 1)), y1 = Math.min(H - 1, Math.ceil(ty + radius + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - tx, y - ty);
        if (d <= radius + this.rand() * 0.5) cb(x, y, y * W + x, d);
      }
    }
  }

  toolRain(tx, ty) {
    const cell = this.addRainCell(tx, ty, 10);
    this.forCircle(tx, ty, 3, (x, y, i) => {
      if (this.world.isLand(x, y)) { this.wet[i] = Math.min(1, this.wet[i] + 0.25); this.world.moist[i] = Math.min(1, this.world.moist[i] + 0.03); }
    });
    if (!this._rainTap || performance.now() - this._rainTap > 200) {
      this._rainTap = performance.now();
      this.checklist.rain++;
      this.evaluateGoals();
    }
    return cell;
  }

  toolLightning(tx, ty) {
    this.lightning(tx, ty, false);
  }

  lightning(tx, ty, ambient = false) {
    if (!this.world.inBounds(tx, ty)) return;
    const w = this.world;
    const i = ty * W + tx;
    w.burn[i] = 0; this.activeFire.delete(i);
    this.flash = Math.max(this.flash, 0.85);
    this.shake = Math.max(this.shake, 0.35);
    // jagged bolt from the sky (stored as particles for renderer? use dedicated list)
    this.bolts = this.bolts || [];
    this.bolts.push({ x: tx + 0.5, y: ty + 0.5, life: 0.28, maxLife: 0.28, seed: Math.floor(this.rand() * 1e6) });
    this.fxBurst(tx, ty, ['#fff6c0', '#ffe066', '#ffffff'], 18, 46, 0.5, 1);
    this.wet[i] = 0;
    if (w.isWater(tx, ty)) {
      this.fxBurst(tx, ty, ['#d9f4ff', '#8fd0e8'], 14, 28, 0.5, 1, 50);
      if (!ambient) this.log('Lightning flashes over the water.', 'weather', { throttleKey: 'bolt-water', cooldown: 20 });
      return;
    }
    const before = w.tile[i];
    // kill creatures close by
    for (const a of this.life) {
      if (Math.hypot(a.x - (tx + 0.5), a.y - (ty + 0.5)) < 1.3) {
        a.gone = true;
        if (a.type === 'villager') this.log('A villager is struck by lightning!', 'disaster', { throttleKey: 'bolt-kill', cooldown: 30, toast: true });
      }
    }
    this.cleanupLife();
    // blast objects
    const o = w.obj[i];
    if (o === OBJ.HUT || o === OBJ.OAK || o === OBJ.PINE || o === OBJ.BIGTREE || o === OBJ.PALM || o === OBJ.BUSH) {
      w.obj[i] = 0; w.dirty[i] = 1;
    }
    if (PLAINS.has(before) && !w.burn[i]) {
      w.tile[i] = T.BURNT; w.scorch[i] = 90; w.dirty[i] = 1;
    }
    // ignite this tile and maybe neighbours
    if (!w.burn[i]) {
      w.burn[i] = 92; this.activeFire.add(i); this.stats.fires++;
      this.log('A wildfire catches in the dry brush!', 'fire', { throttleKey: 'fire-start', cooldown: 55, toast: true });
    }
    w.burn[i] = 92;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = tx + dx, ny = ty + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (this.rand() < 0.55) { w.burn[j] = Math.max(w.burn[j], 60); if (this.tileFuel(j) > 0.25) this.activeFire.add(j); }
    }
    if (!ambient) {
      this.stats.lightning++;
      this.checklist.lightning++;
      this.log('Lightning strikes the land!', 'weather', { throttleKey: 'bolt-land', cooldown: 25 });
      this.evaluateGoals();
    }
    this.bumpGoal('seenFire');
  }

  toolFire(tx, ty) {
    let lit = 0;
    this.forCircle(tx, ty, 1.8, (x, y, i) => {
      if (!this.world.isWater(x, y) && this.tileFuel(i) > 0.25) {
        this.wet[i] = 0;
        if (this.ignite(i, 70 + this.rand() * 35, { force: true })) lit++;
      }
    });
    if (lit) {
      this.stats.lightning += 0;
      this.fxBurst(tx, ty, ['#ffd166', '#ff8a3d', '#f25c2a'], 10, 30, 0.6, 1);
    }
  }

  toolMeteor(tx, ty) {
    if (!this.world.inBounds(tx, ty)) return;
    const w = this.world;
    this.flash = 1;
    this.shake = 1;
    this.meteors.push({ tx, ty, t: 0, dur: 0.55 });
    this.stats.meteor++;
    const R = 4.2;
    for (let y = Math.max(0, ty - 6); y <= Math.min(H - 1, ty + 6); y++) {
      for (let x = Math.max(0, tx - 6); x <= Math.min(W - 1, tx + 6); x++) {
        const d = Math.hypot(x - tx, y - ty);
        if (d > R) continue;
        const i = y * W + x;
        if (d < 2.35) {
          w.burn[i] = 0; this.activeFire.delete(i); this.wet[i] = 0;
          if (w.obj[i] === OBJ.HUT) {
            for (const s of this.settlements) {
              const k = s.huts.findIndex((h) => h.x === x && h.y === y);
              if (k >= 0) { s.huts.splice(k, 1); if (!s.huts.length) this.abandonVillage(s); break; }
            }
          }
          w.obj[i] = 0; w.var[i] = 0;
          w.elev[i] = Math.max(0.03, w.elev[i] - (2.35 - d) * 0.085);
          w.scorch[i] = 180;
          w.dirty[i] = 1;
        } else if (d < R - 0.4) {
          if (w.isLand(x, y) && this.rand() < 0.62 && this.tileFuel(i) > 0.25) {
            this.wet[i] = 0; w.burn[i] = Math.max(w.burn[i], 55 + this.rand() * 40);
            this.activeFire.add(i);
          }
        }
      }
    }
    for (const a of this.life) {
      if (Math.hypot(a.x - tx, a.y - ty) < 3.4) {
        a.gone = true;
        if (a.type === 'villager') this.log('A villager is lost in the impact!', 'disaster', { throttleKey: 'meteor-kill', cooldown: 30, toast: true });
      }
    }
    this.cleanupLife();
    w.reclassify();
    this.fxBurst(tx, ty, ['#fff0b0', '#ffb347', '#f25c2a', '#5a3a2c', '#3b2c24'], 60, 90, 1.1, 2, 40);
    this.fxBurst(tx, ty, ['#8a8a86', '#6b6b66'], 26, 34, 1.8, 3);
    this.log('A meteorite smashes into the island!', 'disaster', { toast: true, throttleKey: 'meteor', cooldown: 20 });
    this.stats.fires += 3;
    this.bumpGoal('seenFire');
  }

  toolBless(tx, ty) {
    const w = this.world;
    let planted = 0;
    this.forCircle(tx, ty, 3.4, (x, y, i, d) => {
      if (w.isWater(x, y)) return;
      const t = w.tile[i];
      if (t === T.PEAK || t === T.LIMESTONE) return;
      if (w.burn[i] > 0) { w.burn[i] = 0; this.activeFire.delete(i); }
      w.scorch[i] = 0;
      w.moist[i] = Math.min(1, w.moist[i] + 0.16 + (1 - d / 4) * 0.1);
      this.wet[i] = Math.min(1, this.wet[i] + 0.15);
      if (t === T.BURNT) { w.tile[i] = T.MEADOW; w.dirty[i] = 1; }
      else if (t === T.SCRUB) { w.tile[i] = T.SAVANNA; w.dirty[i] = 1; }
      else if (t === T.SAVANNA) { w.tile[i] = T.MEADOW; w.dirty[i] = 1; }
      else if (t === T.MEADOW && this.rand() < 0.35) { w.tile[i] = T.WOODLAND; w.dirty[i] = 1; }
      if (w.tile[i] !== T.BURNT && w.obj[i] === 0 && this.rand() < 0.5) {
        const r = this.rand();
        if (w.tile[i] === T.WOODLAND) { w.obj[i] = r < 0.45 ? OBJ.OAK : r < 0.75 ? OBJ.PINE : OBJ.BUSH; w.var[i] = (this.rand() * 3) | 0; w.grow[i] = 255; w.dirty[i] = 1; planted++; }
        else if (w.tile[i] === T.MEADOW) { w.obj[i] = r < 0.45 ? OBJ.FLOWER : r < 0.8 ? OBJ.GRASS : OBJ.OAK; w.var[i] = (this.rand() * 4) | 0; w.grow[i] = 255; w.dirty[i] = 1; planted++; }
        else if (w.tile[i] === T.SAND && r < 0.25) { w.obj[i] = OBJ.PALM; w.var[i] = (this.rand() * 2) | 0; w.dirty[i] = 1; planted++; }
      } else if (w.obj[i] === OBJ.DEAD && this.rand() < 0.7) {
        w.obj[i] = y < ty + 1 ? OBJ.OAK : OBJ.BUSH; w.var[i] = (this.rand() * 3) | 0; w.dirty[i] = 1; planted++;
      }
    });
    // sparkles
    for (let k = 0; k < 26; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * 3.2;
      this.spawnParticle({
        x: (tx + 0.5 + Math.cos(a) * d) * TS, y: (ty + 0.5 + Math.sin(a) * d) * TS - 6,
        vx: (Math.random() - 0.5) * 8, vy: -8 - Math.random() * 14,
        life: 0.7 + Math.random() * 0.9, size: Math.random() < 0.4 ? 2 : 1,
        color: ['#fff3a8', '#c8f28a', '#ffffff', '#8fe6a0'][(Math.random() * 4) | 0],
      });
    }
    // wildlife & villagers
    for (let k = 0; k < 3; k++) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * 3;
      const x = tx + 0.5 + Math.cos(a) * d, y = ty + 0.5 + Math.sin(a) * d;
      if (this.isWalkable(Math.floor(x), Math.floor(y)) && this.animals.length < 60) {
        this.addAnimal(this.rand() < 0.7 ? 'deer' : 'boar', x, y, true);
      }
    }
    let near = null;
    for (const s of this.settlements) if (Math.hypot(s.x - tx, s.y - ty) < 10) { near = s; break; }
    if (near) {
      const pop = this.villagersIn(near);
      if (pop < this.villageCapacity(near)) this.spawnVillager(near, true);
      // hearts
      for (let k = 0; k < 4; k++) this.spawnParticle({
        x: near.x * TS + (Math.random() - 0.5) * 20, y: near.y * TS - 4 - Math.random() * 8,
        vx: (Math.random() - 0.5) * 4, vy: -8 - Math.random() * 6, life: 1.2, size: 2, color: '#ff8a9a',
      });
    }
    if (planted) { this.checklist.plant += planted; this.stats.planted += planted; }
    w.rev++;
    this.log('Life blooms where you bless the land.', 'life', { throttleKey: 'bless', cooldown: 45 });
    this.evaluateGoals();
  }

  toolVillage(tx, ty) {
    const w = this.world;
    if (!w.inBounds(tx, ty) || w.isWater(tx, ty)) {
      this.log('A village cannot rise from the water.', 'notice', { throttleKey: 'vil-water', cooldown: 15 });
      this.fxBurst(tx, ty, ['#cfeef5', '#8fd0e0'], 12, 26, 0.5, 1, 40);
      return;
    }
    const t = w.tile[ty * W + tx];
    if (t === T.PEAK || t === T.LIMESTONE) {
      this.log('The stone is too hard to build on. Try meadow or soil.', 'notice', { throttleKey: 'vil-rock', cooldown: 15 });
      return;
    }
    for (const s of this.settlements) {
      if (Math.hypot(s.x - (tx + 0.5), s.y - (ty + 0.5)) < 9) {
        if (this.placeHut(s, tx, ty, 0, true)) {
          if (this.villagersIn(s) < this.villageCapacity(s)) this.spawnVillager(s, true);
          this.log(`A new hut joins ${s.name}.`, 'village', { toast: true });
          return;
        }
      }
    }
    if (this.settlements.length >= 6) {
      this.log('The island is already crowded with villages.', 'notice', { throttleKey: 'vil-max', cooldown: 15 });
      return;
    }
    this.foundVillage(tx, ty);
  }

  toolForest(tx, ty) {
    const w = this.world;
    let planted = 0;
    this.forCircle(tx, ty, 3.2, (x, y, i, d) => {
      if (w.isWater(x, y)) return;
      const t = w.tile[i];
      if (t === T.PEAK || t === T.LIMESTONE) return;
      w.moist[i] = Math.min(1, Math.max(w.moist[i], 0.62 + (1 - d / 4) * 0.08));
      if (t === T.SCRUB || t === T.SAVANNA || t === T.BURNT) { w.tile[i] = T.WOODLAND; w.scorch[i] = 0; w.dirty[i] = 1; }
      else if (t === T.MEADOW) { w.tile[i] = T.WOODLAND; w.dirty[i] = 1; }
      if (w.tile[i] === T.WOODLAND && w.obj[i] === 0 && this.rand() < 0.62) {
        const r = this.rand();
        w.obj[i] = r < 0.1 ? OBJ.BIGTREE : r < 0.6 ? OBJ.OAK : r < 0.86 ? OBJ.PINE : OBJ.FERN;
        w.var[i] = (this.rand() * 3) | 0; w.grow[i] = 255; w.dirty[i] = 1; planted++;
      } else if (w.tile[i] === T.SAND && w.obj[i] === 0 && this.rand() < 0.3) {
        w.obj[i] = OBJ.PALM; w.var[i] = (this.rand() * 2) | 0; w.dirty[i] = 1; planted++;
      }
    });
    if (planted) { this.checklist.plant += planted; this.stats.planted += planted; this.fxBurst(tx, ty, ['#8cc45f', '#5a9750', '#3c7a54'], 16, 30, 0.8, 1); }
    w.rev++;
    this.log('A grove takes root.', 'life', { throttleKey: 'forest-tool', cooldown: 40 });
    this.evaluateGoals();
  }

  toolMeadow(tx, ty) {
    const w = this.world;
    let planted = 0;
    this.forCircle(tx, ty, 3.0, (x, y, i, d) => {
      if (w.isWater(x, y)) return;
      const t = w.tile[i];
      if (t === T.PEAK || t === T.LIMESTONE) return;
      w.moist[i] = clamp(0.5 + (1 - d / 4) * 0.06, 0.46, 0.58);
      w.elev[i] = clamp(w.elev[i], SEA + 0.012, 0.69);
      w.scorch[i] = 0;
      if (!(t === T.MEADOW || t === T.SAND && false)) {
        w.tile[i] = T.MEADOW; w.dirty[i] = 1;
        const o = w.obj[i];
        if (o === OBJ.CACTUS || o === OBJ.DEAD || o === OBJ.BUSH || o === OBJ.PINE) { w.obj[i] = 0; w.dirty[i] = 1; }
        else if (o === OBJ.OAK && this.rand() < 0.3) { w.obj[i] = 0; w.dirty[i] = 1; }
      }
      if (w.obj[i] === 0 && this.rand() < 0.4) {
        w.obj[i] = this.rand() < 0.72 ? OBJ.FLOWER : OBJ.GRASS;
        w.var[i] = (this.rand() * 4) | 0; w.dirty[i] = 1; planted++;
      }
    });
    if (planted) { this.checklist.plant += planted; this.stats.planted += planted; }
    this.fxBurst(tx, ty, ['#b9dc7a', '#8cc45f', '#f0cc58'], 12, 24, 0.7, 1);
    w.rev++;
    this.evaluateGoals();
  }

  toolScrub(tx, ty) {
    const w = this.world;
    this.forCircle(tx, ty, 3.0, (x, y, i) => {
      if (w.isWater(x, y)) return;
      const t = w.tile[i];
      if (t === T.PEAK || t === T.LIMESTONE) return;
      w.moist[i] = clamp(0.2 + this.rand() * 0.11, 0.05, 0.32);
      w.elev[i] = clamp(w.elev[i], SEA + 0.02, 0.7);
      w.scorch[i] = 0;
      w.tile[i] = T.SCRUB; w.dirty[i] = 1;
      const o = w.obj[i];
      if (o === OBJ.OAK || o === OBJ.PINE || o === OBJ.BIGTREE || o === OBJ.FERN || o === OBJ.MUSHROOM) { w.obj[i] = 0; w.dirty[i] = 1; }
      if (w.obj[i] === 0 && this.rand() < 0.2) {
        const r = this.rand();
        w.obj[i] = r < 0.4 ? OBJ.CACTUS : r < 0.7 ? OBJ.BUSH : r < 0.88 ? OBJ.DEAD : OBJ.ROCK;
        w.var[i] = (this.rand() * 2) | 0; w.dirty[i] = 1;
      }
    });
    this.fxBurst(tx, ty, ['#c6a46c', '#a9834f', '#8b6c3f'], 12, 22, 0.7, 1);
    w.rev++;
  }

  toolSand(tx, ty) {
    const w = this.world;
    this.forCircle(tx, ty, 2.6, (x, y, i) => {
      const t = w.tile[i];
      if (w.isWater(x, y) && t !== T.SHALLOW) return;
      if (t === T.PEAK) return;
      if (t === T.LIMESTONE && this.rand() < 0.5) return;
      w.elev[i] = SEA + 0.008 + this.rand() * 0.024;
      w.moist[i] = 0.28;
      w.scorch[i] = 0;
      if (w.obj[i] === OBJ.HUT) this.removeHutAt(x, y);
      const o = w.obj[i];
      if (o && o !== OBJ.PALM && o !== OBJ.ROCK) w.obj[i] = 0;
      w.burn[i] = 0; this.activeFire.delete(i);
      w.tile[i] = T.SAND; w.dirty[i] = 1;
      if (w.obj[i] === 0 && this.rand() < 0.06) { w.obj[i] = OBJ.PALM; w.var[i] = (this.rand() * 2) | 0; w.dirty[i] = 1; }
    });
    this.fxBurst(tx, ty, ['#eedba8', '#d8c08a', '#f6e8c0'], 14, 24, 0.7, 1);
    w.rev++;
  }

  removeHutAt(x, y) {
    for (const s of this.settlements) {
      const k = s.huts.findIndex((h) => h.x === x && h.y === y);
      if (k >= 0) {
        s.huts.splice(k, 1);
        this.log(`A home in ${s.name} is swept away.`, 'disaster', { throttleKey: 'hut-lost', cooldown: 40 });
        if (!s.huts.length) this.abandonVillage(s);
        return true;
      }
    }
    return false;
  }

  afterElevChange(tx, ty, radius, mode) {
    const w = this.world;
    w.reclassify();
    let newLand = 0;
    const x0 = Math.max(0, Math.floor(tx - radius - 1)), x1 = Math.min(W - 1, Math.ceil(tx + radius + 1));
    const y0 = Math.max(0, Math.floor(ty - radius - 1)), y1 = Math.min(H - 1, Math.ceil(ty + radius + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * W + x;
        const t = w.tile[i];
        if (isWaterType(t)) {
          if (w.obj[i]) {
            if (w.obj[i] === OBJ.HUT) this.removeHutAt(x, y);
            w.obj[i] = 0; w.var[i] = 0; w.dirty[i] = 1;
          }
          if (w.burn[i] > 0) { w.burn[i] = 0; this.activeFire.delete(i); }
          this.wet[i] = 0.6;
        } else if (t === T.PEAK) {
          if (w.obj[i] && w.obj[i] !== OBJ.ROCK) { w.obj[i] = 0; w.dirty[i] = 1; }
        } else if (t === T.LIMESTONE) {
          const o = w.obj[i];
          if (o === OBJ.OAK || o === OBJ.BIGTREE || o === OBJ.PALM || o === OBJ.FLOWER || o === OBJ.FERN || o === OBJ.REEDS || o === OBJ.MUSHROOM) { w.obj[i] = 0; w.dirty[i] = 1; }
        } else if (mode === 'raise' && t === T.MEADOW && w.moist[i] < 0.3) {
          w.moist[i] = 0.5;
        }
        if (mode === 'raise' && newLand === 0 && w.elev[i] >= SEA && w.burn[i] === 0) newLand = 1;
      }
    }
    if (mode === 'raise') {
      this.checklist.raise += 2.2;
      if (newLand) this.bumpGoal('raised');
    }
    this.evaluateGoals();
  }

  toolRaise(tx, ty, amount = 0.03, radius = 1.7) {
    const w = this.world;
    let raised = 0;
    this.forCircle(tx, ty, radius, (x, y, i, d) => {
      const fall = 1 - (d / (radius + 0.6)) * 0.55;
      const before = w.elev[i];
      w.elev[i] = Math.min(0.99, before + amount * fall);
      if (before < SEA && w.elev[i] >= SEA) raised++;
      w.dirty[i] = 1;
    });
    this.checklist.raise += raised * 3;
    this.afterElevChange(tx, ty, radius + 1, 'raise');
    if (!this._raiseTap || performance.now() - this._raiseTap > 160) {
      this._raiseTap = performance.now();
      this.fxBurst(tx, ty, ['#d8c08a', '#b8a078', '#8f8f7a'], 8, 18, 0.6, 1, 30);
    }
  }

  toolLower(tx, ty, amount = 0.035, radius = 1.7) {
    const w = this.world;
    this.forCircle(tx, ty, radius, (x, y, i, d) => {
      const fall = 1 - (d / (radius + 0.6)) * 0.55;
      w.elev[i] = Math.max(0.03, w.elev[i] - amount * fall);
      if (w.elev[i] < SEA && w.burn[i] > 0) { w.burn[i] = 0; this.activeFire.delete(i); }
      w.dirty[i] = 1;
    });
    this.afterElevChange(tx, ty, radius + 1, 'lower');
    if (!this._lowerTap || performance.now() - this._lowerTap > 160) {
      this._lowerTap = performance.now();
      this.fxBurst(tx, ty, ['#cfeef5', '#8fd0e0', '#ffffff'], 10, 20, 0.6, 1, 35);
    }
  }

  toolWater(tx, ty) {
    const w = this.world;
    this.forCircle(tx, ty, 2.1, (x, y, i, d) => {
      const fall = 1 - (d / 2.8) * 0.6;
      const target = SEA - 0.015 - 0.05 * fall;
      if (w.elev[i] > target) { w.elev[i] = Math.max(0.035, w.elev[i] - 0.05 * fall); w.dirty[i] = 1; }
    });
    this.afterElevChange(tx, ty, 3.2, 'lower');
    if (!this._waterTap || performance.now() - this._waterTap > 160) {
      this._waterTap = performance.now();
      this.fxBurst(tx, ty, ['#cfeef5', '#8fd0e0', '#5ab5c0', '#ffffff'], 14, 26, 0.7, 1, 40);
    }
  }

  toolRock(tx, ty) {
    const w = this.world;
    this.forCircle(tx, ty, 2.3, (x, y, i, d) => {
      if (w.isWater(x, y)) return;
      const t = w.tile[i];
      if (t === T.SAND) return;
      if (w.obj[i] === OBJ.HUT) this.removeHutAt(x, y);
      w.obj[i] = 0; w.burn[i] = 0; this.activeFire.delete(i);
      w.elev[i] = clamp(0.795 + this.rand() * 0.055 + (1 - d / 3) * 0.02, 0.79, 0.93);
      w.moist[i] = Math.min(w.moist[i], 0.5);
      w.scorch[i] = 0;
      w.tile[i] = w.elev[i] >= 0.9 ? T.PEAK : T.LIMESTONE; w.dirty[i] = 1;
      if (this.rand() < 0.16) { w.obj[i] = OBJ.ROCK; w.var[i] = (this.rand() * 3) | 0; w.dirty[i] = 1; }
    });
    this.fxBurst(tx, ty, ['#b8bdc3', '#8a9099', '#e0e3e0'], 16, 26, 0.7, 1, 25);
    w.rev++;
  }

  toolDemolish(tx, ty) {
    const w = this.world;
    let cleared = 0;
    this.forCircle(tx, ty, 2.6, (x, y, i) => {
      if (w.obj[i]) {
        if (w.obj[i] === OBJ.HUT) this.removeHutAt(x, y);
        w.obj[i] = 0; w.var[i] = 0; w.dirty[i] = 1; cleared++;
      }
      if (w.burn[i] > 0) { w.burn[i] = 0; this.activeFire.delete(i); w.dirty[i] = 1; }
      this.wet[i] = Math.min(1, this.wet[i] + 0.2);
      if (w.tile[i] === T.BURNT) {
        w.tile[i] = w.moist[i] < 0.4 ? T.SCRUB : T.MEADOW; w.scorch[i] = 0; w.dirty[i] = 1;
      }
    });
    if (cleared) this.fxBurst(tx, ty, ['#8cc45f', '#888888', '#c9b07d'], 12, 24, 0.6, 1, 30);
    w.rev++;
  }

  // generic dispatcher used by the app
  applyTool(toolId, tx, ty) {
    switch (toolId) {
      case 'rain': return this.toolRain(tx, ty);
      case 'lightning': return this.toolLightning(tx, ty);
      case 'fire': return this.toolFire(tx, ty);
      case 'meteor': return this.toolMeteor(tx, ty);
      case 'bless': return this.toolBless(tx, ty);
      case 'village': return this.toolVillage(tx, ty);
      case 'forest': return this.toolForest(tx, ty);
      case 'meadow': return this.toolMeadow(tx, ty);
      case 'scrub': return this.toolScrub(tx, ty);
      case 'sand': return this.toolSand(tx, ty);
      case 'raise': return this.toolRaise(tx, ty);
      case 'lower': return this.toolLower(tx, ty);
      case 'water': return this.toolWater(tx, ty);
      case 'rock': return this.toolRock(tx, ty);
      case 'demolish': return this.toolDemolish(tx, ty);
      default: return null;
    }
  }

  // ------------------------- goals & stats -------------------------
  observeBiome(t) {
    if (!this.checklist.biomes.has(t)) {
      this.checklist.biomes.add(t);
      this.evaluateGoals();
    }
  }

  bumpGoal(key) {
    if (!this.checked[key]) this.checked[key] = 1;
  }

  goalProgress(id) {
    const c = this.checklist;
    switch (id) {
      case 'biomes': return { cur: Math.min(6, c.biomes.size), max: 6 };
      case 'rain': return { cur: Math.min(3, c.rain), max: 3 };
      case 'lightning': return { cur: Math.min(3, c.lightning), max: 3 };
      case 'extinguish': return { cur: Math.min(1, c.extinguish), max: 1 };
      case 'plant': return { cur: Math.min(25, c.plant), max: 25 };
      case 'raise': return { cur: Math.min(40, Math.floor(c.raise)), max: 40 };
      case 'village': return { cur: Math.min(10, this.maxVillagePop()), max: 10 };
      case 'day': return { cur: Math.min(2, c.day), max: 2 };
      default: return { cur: 0, max: 1 };
    }
  }

  maxVillagePop() {
    let m = 0;
    for (const s of this.settlements) m = Math.max(m, this.villagersIn(s));
    return m;
  }

  evaluateGoals() {
    for (const g of GOALS) {
      if (this.checked[g.id]) continue;
      const p = this.goalProgress(g.id);
      if (p.cur >= p.max) {
        this.checked[g.id] = 1;
        this.log(`Field note complete: ${g.title}.`, 'goal', { toast: true });
      }
    }
  }

  getStats() {
    const w = this.world;
    const counts = new Array(12).fill(0);
    let trees = 0, huts = 0, burnt = 0;
    for (let i = 0; i < N; i++) {
      counts[w.tile[i]]++;
      const o = w.obj[i];
      if (o === OBJ.OAK || o === OBJ.PINE || o === OBJ.BIGTREE || o === OBJ.PALM) trees++;
      if (o === OBJ.HUT) huts++;
    }
    const water = counts[T.DEEP] + counts[T.OCEAN] + counts[T.SHALLOW] + counts[T.LAKE];
    return {
      day: this.day, weather: WEATHER[this.weather.kind].label, wind: this.windText(),
      villagers: this.villagers.length, villages: this.settlements.length, huts,
      wildlife: this.animals.length, trees, waterPct: Math.round(water * 100 / N),
      landPct: Math.round((N - water) * 100 / N), fires: this.activeFire.size, burnt: counts[T.BURNT],
      seed: this.seed, clock: this.clockText(), period: this.period,
    };
  }

  // ------------------------- persistence -------------------------
  saveData() {
    const b64f = (arr) => {
      const q = new Uint8Array(N);
      for (let i = 0; i < N; i++) q[i] = Math.max(0, Math.min(255, Math.round(arr[i] * 255)));
      let s = '';
      const chunk = 0x8000;
      for (let i = 0; i < q.length; i += chunk) s += String.fromCharCode.apply(null, q.subarray(i, i + chunk));
      return btoa(s);
    };
    return {
      v: 1,
      seed: this.seed,
      world: this.world.serialize(),
      minutes: this.minutes, lastDay: this.lastDay,
      weather: { kind: this.weather.kind, intensity: this.weather.intensity, target: this.weather.target, timer: this.weather.timer },
      wind: { fromDeg: this.wind.fromDeg, speed: this.wind.speed, speedTarget: this.wind.speedTarget, timer: this.wind.timer },
      wet: b64f(this.wet),
      settlements: this.settlements.map((s) => ({ id: s.id, name: s.name, x: s.x, y: s.y, radius: s.radius, huts: s.huts, founded: s.founded })),
      nextSettlementId: this.nextSettlementId,
      life: this.life.map((a) => ({
        type: a.type, x: a.x, y: a.y, sId: a.sId, color: a.color, skin: a.skin, hair: a.hair, hat: a.hat,
        speed: a.speed, dir: a.dir, homeX: a.homeX, homeY: a.homeY, antlers: a.antlers, timer: a.timer, state: a.state,
      })),
      chronicle: this.chronicle.slice(0, 60),
      checked: this.checked,
      checklist: { ...this.checklist, biomes: [...this.checklist.biomes] },
      stats: this.stats, villageNames: this.villageNames,
    };
  }

  loadData(data) {
    if (!data || data.v !== 1) throw new Error('Unknown save format');
    this.newGame(data.seed, { bare: true, silent: true });
    this.world.restore(data.world);
    this.minutes = data.minutes ?? 661;
    this.lastDay = data.lastDay ?? this.day;
    this.weather = { kind: 'clear', intensity: 0, target: 0, timer: 150, ...(data.weather || {}) };
    this.wind = { ...this.wind, ...(data.wind || {}) };
    this.updateWindVector();
    if (data.wet) {
      const s = atob(data.wet);
      for (let i = 0; i < N && i < s.length; i++) this.wet[i] = s.charCodeAt(i) / 255;
    }
    this.settlements = (data.settlements || []).map((s) => ({ ...s }));
    this.nextSettlementId = data.nextSettlementId || (this.settlements.reduce((m, s) => Math.max(m, s.id), 0) + 1);
    this.life = (data.life || []).map((a) => ({ ...a, anim: this.rand() * 10, tx: a.x, ty: a.y }));
    this.villagers = this.life.filter((a) => a.type === 'villager');
    this.animals = this.life.filter((a) => a.type !== 'villager');
    this.chronicle = data.chronicle || [];
    this.checked = data.checked || {};
    if (data.checklist) {
      this.checklist = { ...this.checklist, ...data.checklist };
      this.checklist.biomes = new Set(data.checklist.biomes || []);
    }
    this.stats = { ...this.stats, ...(data.stats || {}) };
    if (data.villageNames) this.villageNames = data.villageNames;
    this.weather.timer = Math.max(20, this.weather.timer || 100);
    return true;
  }
}
