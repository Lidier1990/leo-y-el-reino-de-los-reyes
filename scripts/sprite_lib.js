const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import("Foundation");
ObjC.import("AppKit");

function b64ToBytes(b64) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const lut = new Uint8Array(256);
  for (let i = 0; i < 64; i++) lut[chars.charCodeAt(i)] = i;
  let len = b64.length;
  while (len > 0 && b64[len - 1] === "=") len--;
  const out = new Uint8Array(Math.floor(len * 3 / 4));
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const a = lut[b64.charCodeAt(i)];
    const b = lut[b64.charCodeAt(i + 1)];
    const c = i + 2 < len ? lut[b64.charCodeAt(i + 2)] : 0;
    const d = i + 3 < len ? lut[b64.charCodeAt(i + 3)] : 0;
    out[p++] = (a << 2) | (b >> 4);
    if (p < out.length) out[p++] = ((b & 15) << 4) | (c >> 2);
    if (p < out.length) out[p++] = ((c & 3) << 6) | d;
  }
  return out;
}

function bytesToB64(bytes) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += chars[b0 >> 2];
    out += chars[((b0 & 3) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? chars[((b1 & 15) << 2) | (b2 >> 6)] : "=";
    out += i + 2 < bytes.length ? chars[b2 & 63] : "=";
  }
  return out;
}

// Load any image path into top-down RGBA { w, h, data: Uint8Array }
function loadRGBA(path) {
  const nsData = $.NSData.dataWithContentsOfFile(path);
  if (!nsData) throw new Error("Missing file: " + path);
  const rep0 = $.NSBitmapImageRep.imageRepWithData(nsData);
  const bmpData = rep0.representationUsingTypeProperties($.NSBitmapImageFileTypeBMP, $.NSDictionary.dictionary);
  const bytes = b64ToBytes(ObjC.unwrap(bmpData.base64EncodedStringWithOptions(0)));
  const dv = new DataView(bytes.buffer);
  const dataOff = dv.getUint32(10, true);
  const w = dv.getInt32(18, true);
  const rawH = dv.getInt32(22, true);
  const bottomUp = rawH > 0;
  const h = Math.abs(rawH);
  const bpp = dv.getUint16(28, true);
  const bytesPerPix = bpp / 8;
  const rowStride = Math.floor((w * bpp + 31) / 32) * 4;

  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const srcY = bottomUp ? (h - 1 - y) : y;
    const srcRow = dataOff + srcY * rowStride;
    for (let x = 0; x < w; x++) {
      const si = srcRow + x * bytesPerPix;
      const di = (y * w + x) * 4;
      // BMP is BGRA (or BGR)
      rgba[di + 0] = bytes[si + 2];
      rgba[di + 1] = bytes[si + 1];
      rgba[di + 2] = bytes[si + 0];
      rgba[di + 3] = bytesPerPix >= 4 ? bytes[si + 3] : 255;
    }
  }
  // If BMP stored alpha=0 everywhere for an opaque 32-bit image, normalize alpha to 255
  let anyAlpha = false;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] !== 0) { anyAlpha = true; break; }
  }
  if (!anyAlpha) {
    for (let i = 3; i < rgba.length; i += 4) rgba[i] = 255;
  }
  return { w, h, data: rgba };
}

// CRC32 table for RFC-2083 PNG chunks
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf, start, end) {
  let c = 0xFFFFFFFF;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

// Write exact 8-bit non-premultiplied RGBA PNG directly, then re-save compressed via NSBitmapImageRep / sips!
function savePNG(img, outPath) {
  const { w, h, data } = img;
  const rowLen = 1 + w * 4;
  const rawLen = h * rowLen;
  const raw = new Uint8Array(rawLen);
  let adlerA = 1, adlerB = 0;
  for (let y = 0; y < h; y++) {
    const ro = y * rowLen;
    raw[ro] = 0; // Filter 0 (None)
    adlerB = (adlerB + adlerA) % 65521;
    for (let x = 0; x < w * 4; x++) {
      const v = data[y * w * 4 + x];
      raw[ro + 1 + x] = v;
      adlerA = (adlerA + v) % 65521;
      adlerB = (adlerB + adlerA) % 65521;
    }
  }
  const adler = ((adlerB << 16) | adlerA) >>> 0;

  // Split raw into <= 65535-byte stored zlib blocks
  const numBlocks = Math.max(1, Math.ceil(rawLen / 65535));
  const zLen = 2 + rawLen + numBlocks * 5 + 4;
  const z = new Uint8Array(zLen);
  z[0] = 0x78; z[1] = 0x01;
  let zp = 2, rp = 0;
  for (let b = 0; b < numBlocks; b++) {
    const chunk = Math.min(65535, rawLen - rp);
    const last = (b === numBlocks - 1) ? 1 : 0;
    z[zp++] = last;
    z[zp++] = chunk & 0xFF; z[zp++] = (chunk >>> 8) & 0xFF;
    const nlen = (~chunk) & 0xFFFF;
    z[zp++] = nlen & 0xFF; z[zp++] = (nlen >>> 8) & 0xFF;
    z.set(raw.subarray(rp, rp + chunk), zp);
    zp += chunk; rp += chunk;
  }
  z[zp++] = (adler >>> 24) & 0xFF; z[zp++] = (adler >>> 16) & 0xFF;
  z[zp++] = (adler >>> 8) & 0xFF; z[zp++] = adler & 0xFF;

  // Assemble PNG: 8-byte sig + IHDR (25B) + IDAT (12 + zLen) + IEND (12B)
  const total = 8 + 25 + (12 + zLen) + 12;
  const png = new Uint8Array(total);
  const dv = new DataView(png.buffer);
  png.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  // IHDR
  dv.setUint32(8, 13, false);
  png.set([73, 72, 68, 82], 12);
  dv.setUint32(16, w, false);
  dv.setUint32(20, h, false);
  png[24] = 8; png[25] = 6; png[26] = 0; png[27] = 0; png[28] = 0; // 8-bit RGBA
  dv.setUint32(29, crc32(png, 12, 29), false);
  // IDAT
  const idatOff = 33;
  dv.setUint32(idatOff, zLen, false);
  png.set([73, 68, 65, 84], idatOff + 4);
  png.set(z, idatOff + 8);
  dv.setUint32(idatOff + 8 + zLen, crc32(png, idatOff + 4, idatOff + 8 + zLen), false);
  // IEND
  const iendOff = idatOff + 12 + zLen;
  dv.setUint32(iendOff, 0, false);
  png.set([73, 69, 78, 68], iendOff + 4);
  dv.setUint32(iendOff + 8, crc32(png, iendOff + 4, iendOff + 8), false);

  const nsRawPng = $.NSData.alloc.initWithBase64EncodedStringOptions(bytesToB64(png), 0);
  const rep = $.NSBitmapImageRep.imageRepWithData(nsRawPng);
  const compressed = rep ? rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $.NSDictionary.dictionary) : nsRawPng;
  (compressed || nsRawPng).writeToFileAtomically(outPath, true);
}

// Chroma key + de-spill for 'green' (#00FF00), 'cyan' (#00FFFF), or 'magenta' (#FF00FF)
function chromaKey(img, mode) {
  const { w, h, data } = img;
  // Auto-sample corner pixel too in case Nano Banana shifted exact shade slightly (e.g. #02FA04)
  const cr = data[0], cg = data[1], cb = data[2];
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const dc = Math.hypot(r - cr, g - cg, b - cb);
    let isBg = dc < 62;
    if (!isBg) {
      if (mode === "green" && g > 155 && g - Math.max(r, b) > 55) isBg = true;
      else if (mode === "cyan" && g > 165 && b > 165 && Math.min(g, b) - r > 65) isBg = true;
      else if (mode === "magenta" && r > 165 && b > 165 && Math.min(r, b) - g > 65) isBg = true;
    }
    if (isBg) {
      data[p + 3] = 0;
      data[p] = 0; data[p + 1] = 0; data[p + 2] = 0;
    } else {
      // De-spill any anti-aliased fringe pixel into crisp dark #1b1030 pixel outline!
      let spill = false;
      if (mode === "green" && g > 110 && g - Math.max(r, b) > 26) spill = true;
      else if (mode === "cyan" && Math.min(g, b) > 120 && Math.min(g, b) - r > 32) spill = true;
      else if (mode === "magenta" && Math.min(r, b) > 120 && Math.min(r, b) - g > 32) spill = true;
      if (spill) {
        data[p] = 27; data[p + 1] = 16; data[p + 2] = 48; data[p + 3] = 255;
      }
    }
  }
  return img;
}

// Nearest-neighbor downscale to crisp pixel-art dimensions!
function resizeNearest(img, newW, newH) {
  const out = new Uint8Array(newW * newH * 4);
  for (let y = 0; y < newH; y++) {
    const sy = Math.min(img.h - 1, Math.floor((y + 0.5) * img.h / newH));
    for (let x = 0; x < newW; x++) {
      const sx = Math.min(img.w - 1, Math.floor((x + 0.5) * img.w / newW));
      const si = (sy * img.w + sx) * 4;
      const di = (y * newW + x) * 4;
      out[di] = img.data[si];
      out[di + 1] = img.data[si + 1];
      out[di + 2] = img.data[si + 2];
      out[di + 3] = img.data[si + 3];
    }
  }
  return { w: newW, h: newH, data: out };
}

// Crop sub-rect
function cropRect(img, rx, ry, rw, rh) {
  const out = new Uint8Array(rw * rh * 4);
  for (let y = 0; y < rh; y++) {
    const sy = ry + y;
    if (sy < 0 || sy >= img.h) continue;
    for (let x = 0; x < rw; x++) {
      const sx = rx + x;
      if (sx < 0 || sx >= img.w) continue;
      const si = (sy * img.w + sx) * 4;
      const di = (y * rw + x) * 4;
      out[di] = img.data[si];
      out[di + 1] = img.data[si + 1];
      out[di + 2] = img.data[si + 2];
      out[di + 3] = img.data[si + 3];
    }
  }
  return { w: rw, h: rh, data: out };
}

// Find tight opaque bounding box inside a region
function getOpaqueBounds(img, x0 = 0, y0 = 0, rw = img.w, rh = img.h) {
  let minX = rw, minY = rh, maxX = -1, maxY = -1;
  for (let y = 0; y < rh; y++) {
    const sy = y0 + y;
    if (sy < 0 || sy >= img.h) continue;
    for (let x = 0; x < rw; x++) {
      const sx = x0 + x;
      if (sx < 0 || sx >= img.w) continue;
      if (img.data[(sy * img.w + sx) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX) return null;
  return { x: x0 + minX, y: y0 + minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

// Pack an array of frames into a horizontal strip where EVERY frame is bottom-aligned to cellH - 1 and horizontally centered in cellW!
function packGroundedStrip(frames, targetH, padX = 4) {
  // Scale each frame proportionally by nearest-neighbor so max height = targetH (or preserve relative height!)
  const maxOrigH = Math.max(...frames.map(f => f.h));
  const scaled = frames.map(f => {
    const sc = targetH / maxOrigH;
    const nw = Math.max(1, Math.round(f.w * sc));
    const nh = Math.max(1, Math.round(f.h * sc));
    return resizeNearest(f, nw, nh);
  });
  const cellW = Math.max(...scaled.map(f => f.w)) + padX * 2;
  const cellH = targetH + 2;
  const outW = cellW * scaled.length;
  const out = new Uint8Array(outW * cellH * 4);

  scaled.forEach((f, idx) => {
    const ox = idx * cellW + Math.floor((cellW - f.w) / 2);
    const oy = cellH - f.h; // EXACT FOOT BASELINE AT BOTTOM PIXEL (cellH)! ZERO FLOATING!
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
  });
  return { img: { w: outW, h: cellH, data: out }, cellW, cellH, count: scaled.length };
}
