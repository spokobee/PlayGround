// Hand-authored pixel sprites for flora, rocks and huts. Packed into one atlas canvas.
import { OBJ } from './world.js';

const PAL = {
  k: '#1d130c',
  t: '#6b4828', T: '#8c6338', q: '#4c331e',
  G: '#35683e', g: '#5a9750', l: '#8cc45f', L: '#b9dc7a',
  p: '#255740', P: '#3c7a54', i: '#63a06a', I: '#8cc487',
  y: '#f0cc58', Y: '#fff0b0', w: '#fff6d8',
  f: '#ec8595', F: '#ffb7c0', b: '#7fb6e6', v: '#b08be0', o: '#e69a4a',
  r: '#c94a3a', R: '#8f2f28', O: '#f08a3c',
  s: '#d2b880', S: '#eedba8', D: '#a88a58',
  a: '#8a9099', A: '#b8bdc3', d: '#5c626b', c: '#3c4048',
  m: '#c99c62', M: '#936a42', H: '#b3713a', h: '#d9974d', e: '#7b4b27',
  x: 'rgba(15,20,25,0.22)',
  n: '#d9b07a', N: '#f3d5a0',
};

function F(...rows) { return rows; }

// Each entry: [variant arrays...]
const ART = {
  [OBJ.OAK]: [
    F(
      '...lGgG..',
      '..lGggGG.',
      '.lGggGgGG',
      '.GggGGgGG',
      'GggGGGgGG',
      'GgGGgGGGG',
      '.GGGgGGG.',
      '..GGgGG..',
      '....t....',
      '....t....',
      '...tt....',
    ),
    F(
      '..lGGgG..',
      '.lGgggGG.',
      'lGggGGgGG',
      'GggGGGggG',
      'GggGgGGGG',
      'GGgGGgGG.',
      '.GGGGgGG.',
      '..GGgG...',
      '....t....',
      '...Tt....',
      '...tt....',
    ),
    F(
      '....lGgG.',
      '...lGggGG',
      '..lGgGgGG',
      '.GGggGGgG',
      'GggGGGgGG',
      'GGgGgGGG.',
      '.GGGGgG..',
      '...GGG...',
      '....t....',
      '....t....',
      '....tt...',
    ),
  ],
  [OBJ.PINE]: [
    F(
      '....l....',
      '...lIl...',
      '...iPi...',
      '..lPPPp..',
      '..PpPPp..',
      '.lPPpPPp.',
      '.PPPiPPP.',
      '..PPpPP..',
      '.lPPpPPp.',
      '.PPPpPPP.',
      '....t....',
      '....t....',
    ),
    F(
      '.....l....',
      '....lIl...',
      '....iPi...',
      '...lPpPp..',
      '...PPpPP..',
      '..lPiPPp..',
      '..PPPpPPp.',
      '.lPPpPPPP.',
      '..PPPiPP..',
      '...PPpPp..',
      '....Tt....',
      '....tt....',
    ),
  ],
  [OBJ.PALM]: [
    F(
      '.l...l...l.',
      '..l..l..l..',
      '...lGlGl...',
      '..lGgGgGl..',
      '.GGlGgGlGG.',
      '...GlGgG...',
      '.....t.....',
      '.....t.....',
      '....Tt.....',
      '.....tT....',
      '.....t.....',
      '....Tt.....',
    ),
    F(
      '.l..l...l..',
      '..l.l..l...',
      '...lGlGl...',
      '..GGgGgGl..',
      '..GlGgGGl..',
      '....GgG....',
      '.....t.....',
      '....Tt.....',
      '.....tT....',
      '.....t.....',
      '....tT.....',
      '.....t.....',
    ),
  ],
  [OBJ.BUSH]: [
    F(
      '..gGG..',
      '.gGgGG.',
      'gGggGGG',
      '.GGGGG.',
      '..GGG..',
    ),
    F(
      '.ggGG..',
      'gGggGG.',
      'gGGgGGG',
      '.GGGGG.',
      '..gGG..',
    ),
    F(
      '..gGg..',
      '.gGgGG.',
      'gGgGGg.',
      '.GGGG..',
      '..GG...',
    ),
  ],
  [OBJ.CACTUS]: [
    F(
      '..g..',
      '.gGg.',
      '.gGg.',
      'ggGg.',
      'gGgGg',
      '.gGg.',
      '..t..',
      '..t..',
    ),
    F(
      '..g..',
      '.gGg.',
      'ggGg.',
      'gGgGg',
      '.gGg.',
      '.gGg.',
      '..t..',
      '..t..',
    ),
  ],
  [OBJ.DEAD]: [
    F(
      '..q...q.',
      '..t..t..',
      '..t.t...',
      '.qt.t...',
      '..ttt.q.',
      '...t.t..',
      '...t....',
      '...T....',
      '...t....',
    ),
    F(
      '.q...q..',
      '..t..t..',
      '...tt...',
      '..qtt.q.',
      '...tt.t.',
      '...t....',
      '...t....',
      '...T....',
      '...t....',
    ),
  ],
  [OBJ.ROCK]: [
    F(
      '..AAA...',
      '.AAaad..',
      'AAaaadd.',
      'Aaaaddc.',
      '.ddddc..',
    ),
    F(
      '...AA...',
      '..AAaa..',
      '.AAaadd.',
      'Aaaaadd.',
      'adddddc.',
      '.cdddc..',
    ),
    F(
      '.x.....',
      '.AAa...',
      'AAaad..',
      'Aaaadd.',
      '.dddd..',
    ),
  ],
  [OBJ.FLOWER]: [
    F(
      '.F.',
      'fyf',
      '.F.',
      '.g.',
      '.g.',
    ),
    F(
      '.Y.',
      'yoy',
      '.Y.',
      '.g.',
      '.g.',
    ),
    F(
      '.F.',
      'bwb',
      '.F.',
      '.g.',
      '.g.',
    ),
    F(
      '.w.',
      'yYy',
      '.w.',
      '.g.',
      '.g.',
    ),
  ],
  [OBJ.GRASS]: [
    F(
      '..g..g.',
      '.gG.gG.',
      '.Gg.Gg.',
      '..gGg..',
    ),
    F(
      '.g..g..',
      '.Gg.Gg.',
      '..GgGg.',
      '..ggg..',
    ),
    F(
      '..D..D.',
      '.Ds.Ds.',
      '.ss.ss.',
      '..sss..',
    ),
  ],
  [OBJ.REEDS]: [
    F(
      '.q..q.',
      '.t..t.',
      '.t.t..',
      'gt.t.t',
      'gtt.tg',
      'ggtgg.',
      '.ggg..',
      '.ggg..',
    ),
    F(
      '.q...',
      '.t.q.',
      'gt.t.',
      'gtt.t',
      '.gtg.',
      '.ggg.',
      '.ggg.',
      '..g..',
    ),
  ],
  [OBJ.MUSHROOM]: [
    F(
      '.rrr.',
      'rRwRr',
      '.www.',
      '..w..',
      '..w..',
    ),
    F(
      '.sSs.',
      'sSwSs',
      '.www.',
      '..w..',
      '..w..',
    ),
  ],
  [OBJ.FERN]: [
    F(
      '..l..l..',
      '.lGlGl..',
      'lGgGgGl.',
      '.GlGlG..',
      '..ggg...',
      '..ggg...',
    ),
    F(
      '.l...l..',
      '.Gl.Gl..',
      'lGgGgGl.',
      '.GlGlG..',
      '..ggg...',
      '..ggg...',
    ),
  ],
  [OBJ.BIGTREE]: [
    F(
      '.....llllll.....',
      '...llGGgggGll...',
      '..lGGgggGGggGl..',
      '.lGgggGGgggGGGl.',
      '.GgggGGgggGGgGG.',
      'lGggGGgggGGggGGl',
      'lGgGGgggGGggGGGl',
      'GgggGGgGGggGGgGg',
      'GggGGgggGGgGGgGG',
      '.GgGGgggGGggGGG.',
      '.GGgGGgggGGgGG..',
      '..GGGGggGGGgG...',
      '...GGGGGGGGG....',
      '.....tTTt.......',
      '.....tTTt.......',
      '.....tTTt.......',
      '....ttTTtt......',
    ),
  ],
  // --- huts / village ---
  [OBJ.HUT]: [
    // 0: thatched round hut
    F(
      '.....eeee.....',
      '...eehhhHee...',
      '..ehhHHHhhHe..',
      '.ehhHHhhhHHhe.',
      '.ehHhhHHHhhhe.',
      'ehhHHhhhhHHhhe',
      'ehHhhhhhhhhHhe',
      'eeeeeeeeeeeeee',
      '..mMmmmmmmMm..',
      '..mMmmkkmmMm..',
      '..mMmmkkmmMm..',
      '..mMmmkkmmMm..',
      '..MmmmmmmmMM..',
    ),
    // 1: timber house
    F(
      '......eeee......',
      '....eeHhhHee....',
      '...eHhhHHhhHe...',
      '..eHhHHhhHHhhE..',
      '.eHhHHhhhHHhhhe.',
      'eHHhhhHHHhhhHHhe',
      'eeeeeeeeeeeeeeee',
      '.mMmmmmmmmmmMm..',
      '.mMmAmmmmAmmMm..',
      '.mMmAmmmmAmmMm..',
      '.mMmAmmmmAmmMm..',
      '.mMmmkkkkmmmMm..',
      '.mMmmkqqkmmmMm..',
      '.mMmmkqqkmmmMm..',
      '.MmmmmmmmmmmMM..',
    ),
    // 2: great hall
    F(
      '........eeeeee........',
      '.....eeeHhhhHeee......',
      '...eeHhhhHHhhhHee.....',
      '..eHhhHHhhhHHhhhHe....',
      '.eHhHHhhhHHHhhhHHhe...',
      'eHhhhHHhhhHHhhhHHhHe..',
      'eeeeeeeeeeeeeeeeeeee..',
      '.mMmmmmmmmmmmmmmmMm...',
      '.mMmmAmmmmmmmmAmmMm...',
      '.mMmmAmmmmmmmmAmmMm...',
      '.mMmmAmmmkkmmmAmmMm...',
      '.mMmmAmmkqqkmmAmmMm...',
      '.mMmmAmmkqqkmmAmmMm...',
      '.mMmmAmmmmmmmmAmmMm...',
      '.mMmmmmmmmmmmmmmmMm...',
      '.mMmmmmmmmmmmmmmmMm...',
      '.MmmmmmmmmmmmmmmmMM...',
      '......................',
    ),
    // 3: campfire
    F(
      '..O....',
      '.OyO.r.',
      '..OYO..',
      '.rOORr.',
      '..rRr..',
    ),
  ],
};

const VALID = new Set(Object.keys(PAL));

function measure(rows) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  return { w, h };
}

function drawFrame(ctx, rows, ox, oy) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ' || !VALID.has(ch)) continue;
      ctx.fillStyle = PAL[ch];
      ctx.fillRect(ox + x, oy + y, 1, 1);
    }
  });
}

const ATLAS_W = 256;
const ATLAS_H = 256;

export function buildAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W; canvas.height = ATLAS_H;
  const ctx = canvas.getContext('2d');
  const frames = {};
  let cx = 0, cy = 0, rowH = 0;
  for (const [kindStr, variants] of Object.entries(ART)) {
    const kind = Number(kindStr);
    frames[kind] = [];
    for (const rows of variants) {
      const { w, h } = measure(rows);
      if (cx + w > ATLAS_W) { cx = 0; cy += rowH + 1; rowH = 0; }
      drawFrame(ctx, rows, cx, cy);
      frames[kind].push({ x: cx, y: cy, w, h });
      cx += w + 1;
      rowH = Math.max(rowH, h);
    }
  }
  return { canvas, frames };
}

export function frameFor(atlas, kind, variant) {
  const arr = atlas.frames[kind];
  if (!arr || !arr.length) return null;
  return arr[variant % arr.length];
}
