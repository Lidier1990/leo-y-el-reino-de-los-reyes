const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import("Foundation");
ObjC.import("AppKit");

const libCode = ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(
  REPO_ROOT + '/scripts/sprite_lib.js',
  $.NSUTF8StringEncoding, null
));
eval(libCode);

const ART = REPO_ROOT + '/assets';
const OUT = ART + "/scratch/packed_assets";

function keyClean(img, mode) {
  const { w, h, data } = img;
  const corners = [0, (w - 1) * 4, ((h - 1) * w) * 4, ((h - 1) * w + (w - 1)) * 4];
  let cr = 0, cg = 0, cb = 0;
  for (const idx of corners) { cr += data[idx]; cg += data[idx + 1]; cb += data[idx + 2]; }
  cr /= 4; cg /= 4; cb /= 4;

  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const dc = Math.hypot(r - cr, g - cg, b - cb);
    let bg = dc < 58;
    if (!bg) {
      if (mode === "green" && g > 175 && r < 110 && b < 110 && (g - Math.max(r, b)) > 75) bg = true;
      else if (mode === "magenta" && r > 180 && b > 180 && g < 100 && (Math.min(r, b) - g) > 90) bg = true;
    }
    if (bg) {
      data[p] = 0; data[p + 1] = 0; data[p + 2] = 0; data[p + 3] = 0;
    } else {
      let fringe = false;
      if (mode === "green" && g > 115 && (g - Math.max(r, b)) > 28) fringe = true;
      else if (mode === "magenta" && r > 145 && b > 145 && g < 98 && (Math.min(r, b) - g) > 62) fringe = true;
      if (fringe) {
        data[p] = 27; data[p + 1] = 16; data[p + 2] = 48; data[p + 3] = 255;
      } else if (mode === "green" && g > Math.max(r, b) + 12) {
        // Neutralize subtle green color spill on dark fur/beard
        data[p + 1] = Math.max(r, b);
      }
    }
  }
  return img;
}

// Keep ONLY the single largest connected component in each cell (wipes 100% of stray specks of any size!)
function removeSmallSpecks(img) {
  const { w, h, data } = img;
  const compId = new Int32Array(w * h);
  const q = new Int32Array(w * h);
  let nextId = 1, bestId = 0, bestSize = 0;
  for (let i = 0; i < w * h; i++) {
    if (compId[i] || data[i * 4 + 3] <= 20) continue;
    const cid = nextId++;
    let head = 0, tail = 0;
    q[tail++] = i;
    compId[i] = cid;
    while (head < tail) {
      const cur = q[head++];
      const cx = cur % w, cy = (cur - cx) / w;
      const nbrs = [
        cx > 0 ? cur - 1 : -1,
        cx + 1 < w ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy + 1 < h ? cur + w : -1
      ];
      for (const nb of nbrs) {
        if (nb >= 0 && !compId[nb] && data[nb * 4 + 3] > 20) {
          compId[nb] = cid;
          q[tail++] = nb;
        }
      }
    }
    if (tail > bestSize) { bestSize = tail; bestId = cid; }
  }
  for (let i = 0; i < w * h; i++) {
    if (compId[i] !== bestId) {
      const p = i * 4;
      data[p] = 0; data[p + 1] = 0; data[p + 2] = 0; data[p + 3] = 0;
    }
  }
  return img;
}

function split2RowsClean(img) {
  const counts = new Int32Array(img.h);
  for (let y = 0; y < img.h; y++) {
    let c = 0;
    for (let x = 0; x < img.w; x++) if (img.data[(y * img.w + x) * 4 + 3] > 20) c++;
    counts[y] = c;
  }
  const mid = Math.round(img.h * 0.5);
  const span = Math.round(img.h * 0.16);
  let bestY = mid, bestC = 1e9;
  for (let y = mid - span; y <= mid + span; y++) {
    if (counts[y] < bestC) { bestC = counts[y]; bestY = y; }
  }
  return {
    cutY: bestY,
    minRowCount: bestC,
    row0: cropRect(img, 0, 0, img.w, bestY),
    row1: cropRect(img, 0, bestY, img.w, img.h - bestY)
  };
}

function split4ColsClean(rowImg) {
  const counts = new Int32Array(rowImg.w);
  for (let x = 0; x < rowImg.w; x++) {
    let c = 0;
    for (let y = 0; y < rowImg.h; y++) if (rowImg.data[(y * rowImg.w + x) * 4 + 3] > 20) c++;
    counts[x] = c;
  }
  const cuts = [0];
  for (let i = 1; i < 4; i++) {
    const center = Math.round(rowImg.w * i / 4);
    const span = Math.round(rowImg.w * 0.10);
    let bestX = center, bestC = 1e9;
    for (let x = Math.max(1, center - span); x <= Math.min(rowImg.w - 2, center + span); x++) {
      if (counts[x] < bestC) { bestC = counts[x]; bestX = x; }
    }
    cuts.push(bestX);
  }
  cuts.push(rowImg.w);
  return [0, 1, 2, 3].map(i => {
    const sub = removeSmallSpecks(cropRect(rowImg, cuts[i], 0, cuts[i + 1] - cuts[i], rowImg.h), 45);
    const b = getOpaqueBounds(sub);
    if (!b) throw new Error("Empty sprite cell at col " + i);
    return cropRect(sub, b.x, b.y, b.w, b.h);
  });
}

// Pack frames using a UNIFORM character scale anchored to the idle frame height so crouch stays crouched and jump doesn't shrink!
function packUniformGroundedStrip(entries, targetIdleH = 64, padX = 3) {
  const scaled = entries.map(({ frame, refIdleH }) => {
    const sc = targetIdleH / refIdleH;
    const nw = Math.max(1, Math.round(frame.w * sc));
    const nh = Math.max(1, Math.round(frame.h * sc));
    return resizeNearest(frame, nw, nh);
  });
  const cellW = Math.max(...scaled.map(f => f.w)) + padX * 2;
  const cellH = Math.max(...scaled.map(f => f.h)) + 2;
  const outW = cellW * scaled.length;
  const out = new Uint8Array(outW * cellH * 4);

  const meta = scaled.map((f, idx) => {
    const ox = idx * cellW + Math.floor((cellW - f.w) / 2);
    const oy = cellH - f.h; // Flush with bottom baseline!
    for (let y = 0; y < f.h; y++) {
      for (let x = 0; x < f.w; x++) {
        const si = (y * f.w + x) * 4;
        if (f.data[si + 3] === 0) continue;
        const di = ((oy + y) * outW + (ox + x)) * 4;
        out[di] = f.data[si];
        out[di + 1] = f.data[si + 1];
        out[di + 2] = f.data[si + 2];
        out[di + 3] = f.data[si + 3];
      }
    }
    return { w: f.w, h: f.h };
  });

  return { img: { w: outW, h: cellH, data: out }, cellW, cellH, refIdleH: targetIdleH, count: scaled.length, frames: meta };
}

// 1. PALOMA 9 FRAMES:
// [0: idle, 1: walk1, 2: walk2, 3: walk3_gather, 4: walk4_bound, 5: crouch, 6: jump_up, 7: jump_fall, 8: dig_sniff]
const pal8 = keyClean(loadRGBA(ART + "/paloma_walk_jump_8f_1798753251003.png"), "magenta");
const palSplit = split2RowsClean(pal8);
const palR0 = split4ColsClean(palSplit.row0); // [walk1, walk2_pass, walk3_dup, walk4_bound]
const palR1 = split4ColsClean(palSplit.row1); // [idle, crouch, jump_up, jump_fall]

const pal4 = keyClean(loadRGBA(ART + "/paloma_sheet_4f_v2_1798667696257.png"), "magenta");
const pal4Cols = split4ColsClean(pal4); // [idle4, bound4, gather4, dig4]

const palIdleH8 = palR1[0].h;
const palIdleH4 = pal4Cols[0].h;

const palPacked = packUniformGroundedStrip([
  { frame: palR1[0],   refIdleH: palIdleH8 }, // 0: idle
  { frame: palR0[0],   refIdleH: palIdleH8 }, // 1: walk1 (contact stride)
  { frame: palR0[1],   refIdleH: palIdleH8 }, // 2: walk2 (passing paw lifted)
  { frame: pal4Cols[2],refIdleH: palIdleH4 }, // 3: walk3 (gathered suspension stride!)
  { frame: palR0[3],   refIdleH: palIdleH8 }, // 4: walk4 (full sprint bound)
  { frame: palR1[1],   refIdleH: palIdleH8 }, // 5: crouch (pre-jump / landing squash)
  { frame: palR1[2],   refIdleH: palIdleH8 }, // 6: jump_up (rising leap)
  { frame: palR1[3],   refIdleH: palIdleH8 }, // 7: jump_fall (descending pounce/land)
  { frame: pal4Cols[3],refIdleH: palIdleH4 }  // 8: dig / sniff action!
], 64, 3);
savePNG(palPacked.img, OUT + "/paloma_anim_9f.png");

// 2. BELCEBÚ 9 FRAMES:
// [0: idle, 1: walk1, 2: walk2, 3: walk3, 4: walk4_bound, 5: crouch, 6: jump_up, 7: jump_fall, 8: gallop_coil]
const bel8 = keyClean(loadRGBA(ART + "/belcebu_walk_jump_8f_v2_1798753249959.png"), "green");
const belSplit = split2RowsClean(bel8);
const belR0 = split4ColsClean(belSplit.row0); // [walk1, walk2_pass, walk3_opp, walk4_bound]
const belR1 = split4ColsClean(belSplit.row1); // [idle, crouch, jump_up, jump_fall]

const bel4 = keyClean(loadRGBA(ART + "/belcebu_sheet_4f_v3_1798667740756.png"), "green");
const bel4Cols = split4ColsClean(bel4); // [idle4, bound4, gather_coil4, jump4]

const belIdleH8 = belR1[0].h;
const belIdleH4 = bel4Cols[0].h;

const belPacked = packUniformGroundedStrip([
  { frame: belR1[0],   refIdleH: belIdleH8 }, // 0: idle
  { frame: belR0[0],   refIdleH: belIdleH8 }, // 1: walk1 (contact A)
  { frame: belR0[1],   refIdleH: belIdleH8 }, // 2: walk2 (passing paw lifted)
  { frame: belR0[2],   refIdleH: belIdleH8 }, // 3: walk3 (contact B opposite leg)
  { frame: belR0[3],   refIdleH: belIdleH8 }, // 4: walk4 (full sprint bound)
  { frame: belR1[1],   refIdleH: belIdleH8 }, // 5: crouch (pre-jump coil / landing squash)
  { frame: belR1[2],   refIdleH: belIdleH8 }, // 6: jump_up (rising leap)
  { frame: belR1[3],   refIdleH: belIdleH8 }, // 7: jump_fall (descending pounce/land)
  { frame: bel4Cols[2],refIdleH: belIdleH4 }  // 8: gallop_coil (tight high-speed tuck!)
], 64, 3);
savePNG(belPacked.img, OUT + "/belcebu_anim_9f.png");

JSON.stringify({
  paloma: { w: palPacked.img.w, h: palPacked.img.h, cellW: palPacked.cellW, cellH: palPacked.cellH, refIdleH: palPacked.refIdleH, minRowGap: palSplit.minRowCount, frames: palPacked.frames },
  belcebu: { w: belPacked.img.w, h: belPacked.img.h, cellW: belPacked.cellW, cellH: belPacked.cellH, refIdleH: belPacked.refIdleH, minRowGap: belSplit.minRowCount, frames: belPacked.frames }
}, null, 2);
