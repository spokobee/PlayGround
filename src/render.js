// Pixel renderer: bakes terrain into an 800x500 buffer and draws objects, life, weather and effects on top.
import { W, H, N, TS, SEA, DEEP, OCEAN, SAND_TOP, T, OBJ, isWaterType } from './world.js';
import { hash2, clamp, lerp } from './noise.js';
import { buildAtlas, frameFor } from './sprites.js';

export const BW = W * TS;
export const BH = H * TS;

const C = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const COL = {
  deepA: C('#0c213c'), deepB: C('#183a5e'),
  oceanA: C('#143655'), oceanB: C('#1f4c70'),
  shallowA: C('#2a6f88'), shallowB: C('#4fb4b0'),
  lakeA: C('#1d546c'), lakeB: C('#3f9ea3'),
  sandWet: C('#b09a68'), sandDry: C('#d8c08a'), sandLight: C('#ead7a6'),
  scrubA: C('#a9834f'), scrubB: C('#bd9a62'), scrubC: C('#8b6c3f'),
  savA: C('#8f8148'), savB: C('#a89454'), savC: C('#757548'),
  meadA: C('#6a9654'), meadB: C('#587f49'), meadC: C('#86ac64'), meadD: C('#4e7745'),
  woodA: C('#406c4a'), woodB: C('#335c42'), woodC: C('#4f7f54'), woodD: C('#2c503a'),
  limeA: C('#7d838e'), limeB: C('#6b7280'), limeC: C('#959aa2'), limeD: C('#565d6d'),
  peakA: C('#9aa0a4'), peakB: C('#858c96'), peakC: C('#c1c5c2'), peakD: C('#dfe2da'),
  burntA: C('#2e2823'), burntB: C('#3a322b'), burntC: C('#494039'), burntD: C('#1f1a17'),
};

function tileTileColor(world, x, y, i, out) {
  const e = world.elev[i], t = world.tile[i], m = world.moist[i];
  const h1 = hash2(x >> 1, y >> 1, 91), h2 = hash2(x, y, 17), h3 = hash2(x >> 2, y >> 2, 33);
  let base, tex = 0.05, kind = 0;
  if (t === T.DEEP) {
    base = mix(COL.deepA, COL.deepB, clamp((e - 0.08) / (DEEP - 0.08), 0, 1)); kind = 1;
  } else if (t === T.OCEAN) {
    base = mix(COL.oceanA, COL.oceanB, clamp((e - DEEP) / (OCEAN - DEEP), 0, 1)); kind = 1;
  } else if (t === T.SHALLOW) {
    base = mix(COL.shallowA, COL.shallowB, clamp((e - OCEAN) / (SEA - OCEAN), 0, 1)); kind = 1;
  } else if (t === T.LAKE) {
    base = mix(COL.lakeA, COL.lakeB, clamp((e - (SEA - 0.12)) / 0.12, 0, 1)); kind = 1;
  } else if (t === T.SAND) {
    base = mix(COL.sandWet, COL.sandDry, clamp((e - SEA) / (SAND_TOP - SEA), 0, 1));
    if (h1 > 0.72) base = mix(base, COL.sandLight, 0.5);
    if (h2 < 0.18) base = mix(base, COL.sandWet, 0.45);
    tex = 0.045; kind = 2;
  } else if (t === T.BURNT) {
    base = h1 < 0.3 ? C('#3a332d') : h1 < 0.65 ? C('#2e2925') : C('#463c33');
    tex = 0.07; kind = 6;
  } else if (t === T.SCRUB) {
    if (h1 < 0.26) base = COL.scrubC; else if (h1 < 0.58) base = COL.scrubA; else base = COL.scrubB;
    if (h2 < 0.1) base = mix(base, COL.savC, 0.6);
    tex = 0.06; kind = 3;
  } else if (t === T.SAVANNA) {
    if (h3 < 0.25) base = COL.savC; else if (h1 < 0.5) base = COL.savA; else base = COL.savB;
    if (h2 > 0.85) base = mix(base, COL.scrubB, 0.6);
    tex = 0.055; kind = 3;
  } else if (t === T.MEADOW) {
    if (h3 < 0.2) base = COL.meadB; else if (h3 < 0.42) base = COL.meadD; else if (h1 > 0.55) base = COL.meadC; else base = COL.meadA;
    tex = 0.05; kind = 4;
  } else if (t === T.WOODLAND) {
    if (h3 < 0.24) base = COL.woodB; else if (h3 < 0.44) base = COL.woodD; else if (h1 > 0.6) base = COL.woodC; else base = COL.woodA;
    tex = 0.055; kind = 4;
  } else if (t === T.BURNT) {
    if (h1 < 0.3) base = COL.burntB; else if (h1 > 0.72) base = COL.burntC; else base = COL.burntA;
    if (h2 < 0.12) base = COL.burntD;
    tex = 0.07; kind = 6;
  } else if (t === T.LIMESTONE) {
    if (h1 < 0.22) base = COL.limeB; else if (h1 > 0.62) base = COL.limeC; else base = COL.limeA;
    tex = 0.06; kind = 5;
  } else {
    // PEAK
    if (h1 < 0.22) base = COL.peakB; else if (h1 > 0.58) base = COL.peakC; else base = COL.peakA;
    if (e > 0.945 && h2 > 0.45) base = COL.peakD;
    tex = 0.06; kind = 5;
  }
  out[0] = base[0]; out[1] = base[1]; out[2] = base[2]; out[3] = tex; out[4] = kind;
}

const tmpCol = [0, 0, 0, 0, 0];

export class Renderer {
  constructor(world) {
    this.world = world;
    this.terrain = document.createElement('canvas');
    this.terrain.width = BW; this.terrain.height = BH;
    this.tctx = this.terrain.getContext('2d');
    this.terrainData = this.tctx.createImageData(BW, BH);
    this.scene = document.createElement('canvas');
    this.scene.width = BW; this.scene.height = BH;
    this.sctx = this.scene.getContext('2d');
    this.sctx.imageSmoothingEnabled = false;
    this.atlas = buildAtlas();
    this.builtRev = -1;
    this.foam = null;
  }

  setWorld(world) {
    this.world = world;
    this.builtRev = -1;
    this.foam = null;
  }

  rebuildTerrain() {
    const world = this.world;
    const data = this.terrainData.data;
    const elev = world.elev, tile = world.tile;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        tileTileColor(world, x, y, i, tmpCol);
        const br = tmpCol[0], bg = tmpCol[1], bb = tmpCol[2], tex = tmpCol[3], kind = tmpCol[4];
        const hb = hash2(x, y, 501);
        for (let py = 0; py < TS; py++) {
          let off = ((y * TS + py) * BW + x * TS) * 4;
          for (let px = 0; px < TS; px++, off += 4) {
            const hp = hash2(x * TS + px, y * TS + py, 733);
            let f = 1 + (hp - 0.5) * 2 * tex;
            // structured micro patterns
            if (kind === 1) {
              // water ripples: occasional horizontal glints
              if (py === 1 && ((x + y * 2) % 5 === 0) && hp > 0.45) f += 0.11;
              if (py === 3 && hp < 0.12) f -= 0.08;
            } else if (kind === 2) {
              if (hp > 0.9) f += 0.1;
              if (py === 3 && hb < 0.2) f -= 0.06;
            } else if (kind === 3) {
              if (py === 3 && px >= 1 && px <= 2 && hb > 0.6) f -= 0.13;
              if (hp > 0.93) f += 0.1;
            } else if (kind === 4) {
              if (py === 3 && hb < 0.35) f -= 0.1;
              if (hb > 0.82 && py === 0) f += 0.08;
            } else if (kind === 6) {
              if (hp > 0.95 && hb > 0.6) { data[off] = 150; data[off + 1] = 62; data[off + 2] = 30; data[off + 3] = 255; continue; }
              if (hp < 0.08) f += 0.2;
            } else if (kind === 5) {
              if ((py === 2 && hb < 0.22 && px < 3) || (px === 0 && hb > 0.9)) f -= 0.2;
              if (hp > 0.92) f += 0.1;
            } else if (kind === 6) {
              if (hp > 0.93) { data[off] = 132; data[off + 1] = 118; data[off + 2] = 100; continue; }
              if (hb > 0.93 && hp < 0.35) { data[off] = 150; data[off + 1] = 66; data[off + 2] = 34; continue; }
            }
            data[off] = br * f;
            data[off + 1] = bg * f;
            data[off + 2] = bb * f;
            data[off + 3] = 255;
          }
        }
      }
    }
    this.tctx.putImageData(this.terrainData, 0, 0);
    this.foam = null;
    this.builtRev = world.rev;
  }

  // Draw white foam along shallow-water pixels that touch land. Cached per terrain revision.
  ensureFoam() {
    if (this.foam) return this.foam;
    const { tile } = this.world;
    const spots = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const t = tile[i];
        if (t !== T.SHALLOW && t !== T.LAKE && t !== T.OCEAN) continue;
        const land = (dx, dy) => {
          const nx = x + dx, ny = y + dy;
          return nx >= 0 && ny >= 0 && nx < W && ny < H && !isWaterType(tile[ny * W + nx]);
        };
        if (t === T.OCEAN && !(land(0, 1) || land(0, -1) || land(1, 0) || land(-1, 0))) continue;
        const px = x * TS, py = y * TS;
        if (land(0, -1)) spots.push(px + 1, py + 1, 2, 1);
        if (land(0, 1)) spots.push(px + 1, py + TS - 1, 2, 1);
        if (land(-1, 0)) spots.push(px, py + 1, 1, 2);
        if (land(1, 0)) spots.push(px + TS - 1, py + 1, 1, 2);
        // corner touches
        if (land(-1, -1)) spots.push(px, py, 1, 1);
        if (land(1, -1)) spots.push(px + TS - 1, py, 1, 1);
        if (land(-1, 1)) spots.push(px, py + TS - 1, 1, 1);
        if (land(1, 1)) spots.push(px + TS - 1, py + TS - 1, 1, 1);
      }
    }
    this.foam = spots;
    return spots;
  }

  // ---- main scene draw ----
  draw(state, cam, viewW, viewH, time) {
    const world = this.world;
    if (this.builtRev !== world.rev) this.rebuildTerrain();
    const ctx = this.sctx;
    // 1. terrain
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.terrain, 0, 0);

    const tx0 = clamp(Math.floor(cam.x / TS) - 1, 0, W - 1);
    const ty0 = clamp(Math.floor(cam.y / TS), 0, H - 1);
    const tx1 = clamp(Math.ceil((cam.x + viewW) / TS) + 1, 0, W - 1);
    const ty1 = clamp(Math.ceil((cam.y + viewH) / TS) + 1, 0, H - 1);

    // 2. shoreline foam
    const foam = this.ensureFoam();
    ctx.fillStyle = 'rgba(196, 240, 232, 0.62)';
    const fx0 = tx0 * TS - 2, fy0 = ty0 * TS - 2, fx1 = (tx1 + 1) * TS + 2, fy1 = (ty1 + 1) * TS + 2;
    for (let k = 0; k < foam.length; k += 4) {
      const fx = foam[k], fy = foam[k + 1];
      if (fx < fx0 || fx > fx1 || fy < fy0 || fy > fy1) continue;
      // gentle shimmer
      const pulse = 0.55 + 0.35 * Math.sin(time * 1.7 + fx * 0.11 + fy * 0.07);
      if (pulse < 0.45) continue;
      ctx.globalAlpha = pulse;
      ctx.fillRect(fx, fy, foam[k + 2], foam[k + 3]);
    }
    ctx.globalAlpha = 1;

    // 3. animated water glints
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const t = world.tile[y * W + x];
        if (t !== T.DEEP && t !== T.OCEAN && t !== T.SHALLOW && t !== T.LAKE) continue;
        const h = hash2(x, y, 61);
        const phase = time * (0.5 + h * 0.7) + h * 40;
        const tw = Math.sin(phase);
        if (tw > 0.86) {
          const gx = x * TS + 1 + Math.floor(h * 31) % 2;
          const gy = y * TS + 1 + Math.floor(h * 17) % 2;
          ctx.fillStyle = t === T.SHALLOW || t === T.LAKE ? 'rgba(205, 244, 236, 0.55)' : 'rgba(140, 186, 214, 0.32)';
          ctx.fillRect(gx, gy, 2, 1);
        } else if (tw < -0.93) {
          ctx.fillStyle = 'rgba(8, 20, 38, 0.3)';
          ctx.fillRect(x * TS + 1, y * TS + 2, 2, 1);
        }
      }
    }

    // 4. scorched ground overlay
    for (let y = ty0; y <= ty1; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const i = y * W + x;
        const sc = world.scorch[i];
        if (sc > 0) {
          ctx.fillStyle = `rgba(24, 16, 12, ${(sc / 255) * 0.5})`;
          ctx.fillRect(x * TS, y * TS, TS, TS);
        }
      }
    }

    // 5. water reeds & other objects — sorted by tile row
    const atlas = this.atlas;
    const obj = world.obj, vr = world.var;
    const yStart = Math.max(0, ty0), yEnd = Math.min(H - 1, ty1 + 1);
    for (let y = yStart; y <= yEnd; y++) {
      const row = y * W;
      for (let x = tx0; x <= tx1; x++) {
        const kind = obj[row + x];
        if (!kind) continue;
        const f = frameFor(atlas, kind, vr[row + x]);
        if (!f) continue;
        const dx = x * TS + 2 - (f.w >> 1);
        const dy = (y + 1) * TS - f.h;
        ctx.drawImage(atlas.canvas, f.x, f.y, f.w, f.h, dx, dy, f.w, f.h);
      }
    }

    // 6. burning objects (flames)
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = tx0; x <= tx1; x++) {
        const b = world.burn[y * W + x];
        if (!b) continue;
        const seedT = Math.floor(time * 10);
        const px = x * TS, py = y * TS;
        // darken/redden object footprint
        ctx.fillStyle = 'rgba(40, 14, 6, 0.42)';
        ctx.fillRect(px + 1, py, 2, 2);
        for (let k = 0; k < 4; k++) {
          const h = hash2(x * 4 + k, seedT, 991);
          const fx = px + (h * 31 | 0) % 4;
          const fy = py + (h * 53 | 0) % 4 - 1 - (Math.sin(time * 9 + k + x) > 0.2 ? 1 : 0);
          const col = k === 0 ? '#fff0a0' : k === 1 ? '#ffb347' : k === 2 ? '#f26430' : '#c2331f';
          ctx.fillStyle = col;
          const s = k < 2 ? 2 : 1;
          ctx.fillRect(fx, fy, s, s);
        }
      }
    }

    // 7. life (villagers, animals, birds)
    this.drawLife(ctx, state, time, tx0, ty0, tx1, ty1);

    // 8. cloud shadows drifting across the world
    this.drawShadows(ctx, state, time);

    // 9. particles
    this.drawParticles(ctx, state, time);

    // 10. local rain clouds (power)
    if (state.powerClouds && state.powerClouds.length) {
      for (const pc of state.powerClouds) {
        this.drawRainCloud(ctx, pc, time);
      }
    }
    // 11. meteor trails
    if (state.meteors && state.meteors.length) {
      for (const mt of state.meteors) this.drawMeteor(ctx, mt, time);
    }
    // 12. global rain from the weather
    if (state.weather && state.weather.intensity > 0.03 && (state.weather.kind === 'rain' || state.weather.kind === 'storm')) {
      this.drawRain(ctx, state, cam, viewW, viewH, time);
    }
    // 13. lightning bolts
    if (state.bolts && state.bolts.length) {
      for (const b of state.bolts) this.drawBolt(ctx, b, tx0, ty0, tx1, ty1);
    }
  }

  drawRain(ctx, state, cam, viewW, viewH, time) {
    const k = state.weather.intensity;
    const wind = state.wind;
    const slant = (wind.towardX || 0) * clamp((wind.speed || 10) / 18, 0.2, 1.6);
    const x0 = cam.x - 8, x1 = cam.x + viewW + 8;
    const y0 = cam.y - 10, y1 = cam.y + viewH + 10;
    const count = Math.round((k * (viewW * viewH)) / 900);
    ctx.save();
    ctx.globalAlpha = 0.28 + k * 0.3;
    ctx.fillStyle = '#b8dcf0';
    for (let i = 0; i < count; i++) {
      const h = hash2(i, 7, 313);
      const h2 = hash2(i, 19, 411);
      const sp = 210 + h * 90;
      const fall = ((time * sp + h2 * 4000) % 400) / 400;
      const len = 5 + h * 5;
      const bx = x0 + ((h2 * 1.37 + Math.floor((time * sp + h2 * 4000) / 400) * 37.7 + i * 13.1) % 1) * (x1 - x0);
      const by = y0 + fall * (y1 - y0);
      const px = bx + fall * slant * 12;
      ctx.fillRect(Math.round(px), Math.round(by), 1, len);
      if (k > 0.55) ctx.fillRect(Math.round(px - slant * 1.2), Math.round(by + len * 0.7), 1, len * 0.6);
    }
    ctx.restore();
  }

  drawBolt(ctx, b, tx0, ty0, tx1, ty1) {
    if (b.x < tx0 - 6 || b.x > tx1 + 6 || b.y < ty0 - 12 || b.y > ty1 + 6) return;
    const frac = Math.max(0, b.life / b.maxLife);
    const seed = b.seed || 1;
    const x = b.x, y = b.y;
    const topX = x + (hash2(seed, 1) - 0.5) * 10, topY = Math.max(0, y - 22);
    const pts = [];
    const steps = 12;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const j = s === 0 || s === steps ? 0 : (hash2(seed, s + 3) - 0.5) * 5.5;
      pts.push([topX + (x - topX) * t + j, topY + (y - topY) * t]);
    }
    ctx.save();
    ctx.globalAlpha = frac;
    ctx.strokeStyle = '#8fdcff';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
    // branches
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#d6f1ff';
    for (let br = 0; br < 3; br++) {
      const k = 3 + br * 3;
      const px = pts[k][0], py = pts[k][1];
      const dx = (hash2(seed, 50 + br) - 0.5) * 8;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + dx, py + 5 + hash2(seed, 60 + br) * 4); ctx.stroke();
    }
    ctx.restore();
  }

  drawShadows(ctx, state, time) {
    const w = state.weather;
    const amt = w.cloudCover;
    if (amt <= 0.05) return;
    ctx.save();
    const wind = state.wind;
    const dx = wind.towardX || 0, dy = wind.towardY || -1;
    const n = Math.round(2 + amt * 7);
    for (let k = 0; k < n; k++) {
      const h = hash2(k, 3, 555);
      const h2 = hash2(k, 9, 777);
      let cx = (h * (BW + 500) + time * wind.speed * 5.2 * dx + 400) % (BW + 500) - 250;
      let cy = (h2 * (BH + 300) + time * wind.speed * 5.2 * dy + 300) % (BH + 300) - 150;
      ctx.fillStyle = `rgba(10, 18, 34, ${0.06 + amt * 0.08})`;
      // chunky pixel cloud
      const rx = 70 + h * 60, ry = 26 + h2 * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + rx * 0.4, cy + ry * 0.1, rx * 0.6, ry * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.5, cy - ry * 0.15, rx * 0.55, ry * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawLife(ctx, state, time, tx0, ty0, tx1, ty1) {
    const life = state.life;
    for (let i = 0; i < life.length; i++) {
      const a = life[i];
      const x = a.x, y = a.y;
      if (x < tx0 - 2 || x > tx1 + 2 || y < ty0 - 2 || y > ty1 + 2) continue;
      const px = Math.round(x * TS), py = Math.round(y * TS);
      const step = (Math.floor(a.anim) % 2) === 0 ? 0 : 1;
      if (a.type === 'villager') {
        // shadow
        ctx.fillStyle = 'rgba(10, 14, 18, 0.35)';
        ctx.fillRect(px - 2, py + 1, 4, 1);
        // legs
        ctx.fillStyle = '#3b2a1e';
        ctx.fillRect(px - 1, py - 1 + step, 1, 2 - step);
        ctx.fillRect(px + 1, py - 1 + (1 - step), 1, 2 - (1 - step));
        // tunic
        ctx.fillStyle = a.color;
        ctx.fillRect(px - 2, py - 4, 4, 3);
        ctx.fillRect(px - 1, py - 5, 2, 1);
        // head
        ctx.fillStyle = a.skin || '#e8b98a';
        ctx.fillRect(px - 1, py - 7, 2, 2);
        // hair / hat
        ctx.fillStyle = a.hair || '#4b3320';
        ctx.fillRect(px - 1, py - 8, 2, 1);
        if (a.hat) {
          ctx.fillStyle = a.hat;
          ctx.fillRect(px - 2, py - 8, 4, 1);
        }
      } else if (a.type === 'deer') {
        const dir = a.dir || 1;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(dir, 1);
        ctx.fillStyle = 'rgba(10,14,18,0.3)';
        ctx.fillRect(-3, 1, 6, 1);
        ctx.fillStyle = '#a8743f';
        ctx.fillRect(-3, -3, 6, 3);
        ctx.fillStyle = '#8b5c32';
        ctx.fillRect(-3, -1, 1, 3);
        ctx.fillRect(-2, 0 + (step ? 1 : 0), 1, 2);
        ctx.fillRect(2, 0 + (step ? 0 : 1), 1, 2);
        ctx.fillStyle = '#c08a55';
        ctx.fillRect(2, -5, 2, 2);
        ctx.fillStyle = '#d9c9a0';
        ctx.fillRect(1, -6, 1, 1);
        ctx.fillRect(3, -6, 1, 1);
        if (a.antlers) {
          ctx.fillStyle = '#7a5a34';
          ctx.fillRect(2, -7, 1, 2);
          ctx.fillRect(3, -8, 1, 2);
        }
        ctx.restore();
      } else if (a.type === 'boar') {
        const dir = a.dir || 1;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(dir, 1);
        ctx.fillStyle = 'rgba(10,14,18,0.3)';
        ctx.fillRect(-3, 1, 6, 1);
        ctx.fillStyle = '#5d4030';
        ctx.fillRect(-3, -3, 6, 3);
        ctx.fillStyle = '#473025';
        ctx.fillRect(-2, 0 + (step ? 1 : 0), 1, 2);
        ctx.fillRect(2, -1, 1, 2);
        ctx.fillRect(2, -3, 2, 2);
        ctx.fillStyle = '#e8dcc0';
        ctx.fillRect(4, -2, 1, 1);
        ctx.restore();
      } else if (a.type === 'bird') {
        const flap = Math.floor(time * 7 + a.phase * 10) % 2 === 0;
        ctx.fillStyle = a.color || '#f2f2ea';
        ctx.fillRect(px, py, 1, 1);
        if (flap) { ctx.fillRect(px - 2, py - 1, 2, 1); ctx.fillRect(px + 1, py - 1, 2, 1); }
        else { ctx.fillRect(px - 2, py + 1, 2, 1); ctx.fillRect(px + 1, py + 1, 2, 1); }
      }
    }
  }

  drawParticles(ctx, state, time) {
    const ps = state.particles;
    for (let i = 0; i < ps.length; i++) {
      const p = ps[i];
      const px = Math.round(p.x), py = Math.round(p.y);
      const life = p.life / p.maxLife;
      ctx.globalAlpha = clamp(life * 1.4, 0, 1) * (p.alpha ?? 1);
      ctx.fillStyle = p.color;
      const s = p.size || 1;
      if (p.kind === 'text') {
        ctx.globalAlpha = 1;
        continue;
      }
      ctx.fillRect(px - (s >> 1), py - (s >> 1), s, s);
    }
    ctx.globalAlpha = 1;
  }

  drawRainCloud(ctx, pc, time) {
    const cx = pc.x * TS, cy = pc.y * TS;
    const r = pc.r * TS;
    // cloud body: chunky dark/grey puffs
    const bob = Math.sin(time * 0.9 + pc.seed) * 2;
    ctx.save();
    ctx.globalAlpha = clamp(pc.life / 2, 0, 1) * 0.92;
    const puffs = [[0, 0, 1], [-0.55, 0.12, 0.72], [0.55, 0.1, 0.75], [-0.25, -0.2, 0.62], [0.3, -0.22, 0.6]];
    for (const [ox, oy, s] of puffs) {
      const px = cx + ox * r * 0.7, py = cy - r * 0.9 + bob + oy * r * 0.35;
      ctx.fillStyle = '#2a3444';
      ctx.beginPath(); ctx.ellipse(px, py + 3, r * 0.42 * s, r * 0.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#55637a';
      ctx.beginPath(); ctx.ellipse(px, py, r * 0.4 * s, r * 0.18 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8896ab';
      ctx.beginPath(); ctx.ellipse(px - r * 0.06 * s, py - r * 0.05 * s, r * 0.25 * s, r * 0.09 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
    // rain streaks
    const wind = pc.wind || 0;
    ctx.globalAlpha = clamp(pc.life / 1.5, 0, 1) * 0.75;
    ctx.fillStyle = '#b8dcf0';
    const drops = 70;
    for (let k = 0; k < drops; k++) {
      const h = hash2(k, 13, pc.seed);
      const h2 = hash2(k, 29, pc.seed);
      const fall = ((time * (34 + h * 26) + h2 * 100) % 1);
      const spread = (h2 - 0.5) * 2 * r;
      const rx = cx + spread + fall * wind * r * 0.9;
      const ry = cy - r * 0.5 + fall * r * 1.15;
      ctx.fillRect(Math.round(rx), Math.round(ry), 1, 3);
    }
    ctx.restore();
  }

  drawMeteor(ctx, mt, time) {
    // mt.t in [0,1), from sky toward target
    const t = clamp(mt.t, 0, 1);
    const tx = mt.tx * TS, ty = mt.ty * TS;
    const sx = tx + 190, sy = ty - 230;
    const x = lerp(sx, tx, t * t), y = lerp(sy, ty, t * t);
    ctx.save();
    ctx.fillStyle = '#fff0b0';
    ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    for (let k = 1; k <= 14; k++) {
      const tt = Math.max(0, t - k * 0.018);
      const px = lerp(sx, tx, tt * tt), py = lerp(sy, ty, tt * tt);
      const s = Math.max(1, 4 - (k >> 2));
      ctx.fillStyle = k < 4 ? '#ffd36b' : k < 9 ? '#f2763a' : 'rgba(120,80,70,0.55)';
      const jitter = Math.sin(k * 7 + time * 30) * 1.5;
      ctx.fillRect(Math.round(px + jitter * (k > 3 ? 1 : 0)) - (s >> 1), Math.round(py) - (s >> 1), s, s);
    }
    ctx.restore();
  }
}
