const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import('Foundation');

function readUTF8(path) {
  const s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
  if (!s) throw new Error("Failed to read " + path);
  return ObjC.unwrap(s);
}
function writeUTF8(path, content) {
  const ns = $(content);
  const ok = ns.writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, null);
  if (!ok) throw new Error("Failed to write " + path);
}
function readBase64(path) {
  const d = $.NSData.dataWithContentsOfFile(path);
  if (!d) throw new Error("Failed to read binary " + path);
  return ObjC.unwrap(d.base64EncodedStringWithOptions(0));
}

const allWorldsObj = JSON.parse(readUTF8(REPO_ROOT + '/data/worlds_1_to_6_geometry.json'));
delete allWorldsObj[4].bridges[0].hudSlot;
const allWorldsJson = JSON.stringify(allWorldsObj);

const b64StoneWall = "data:image/png;base64," + readBase64(REPO_ROOT + '/assets/tex_stone_wall_opt.png');
const b64StoneArch = "data:image/png;base64," + readBase64(REPO_ROOT + '/assets/tex_stone_arch_opt.png');
const b64RoyalGate = "data:image/png;base64," + readBase64(REPO_ROOT + '/assets/tex_royal_gate_opt.png');
const b64CinReforged = "data:image/jpeg;base64," + readBase64(REPO_ROOT + '/assets/cin_star_reforged_opt.jpg');
const b64PalomaAnim9f = "data:image/png;base64," + readBase64(REPO_ROOT + '/assets/paloma_anim_9f.png');
const b64BelcebuAnim9f = "data:image/png;base64," + readBase64(REPO_ROOT + '/assets/belcebu_anim_9f.png');
const royalShopCode714 = readUTF8(REPO_ROOT + '/scripts/royal_shop_714.js');

const srcHtml = readUTF8(REPO_ROOT + '/base_engine.html');
let outHtml = srcHtml.replace(
  'const STORAGE_KEY = "leo_reino_reyes_production_v1";',
  'const STORAGE_KEY = "leo_reino_reyes_w1_redesign_preview_v1";'
);

// Remove mid-air invisible bridge wall in update657 (replaced by 500px covered gatehouses + 204px ravines + open geyser wells)
outHtml = outHtml.replace(
  "for(const b of l.bridges){if(b.built)continue;const edge=b.x+b.w/2;if(oldX+p.w<=edge+1&&p.x+p.w>edge){p.x=edge-p.w;p.vx=0;p.dashTimer=0;}else if(oldX>=edge-1&&p.x<edge){p.x=edge;p.vx=0;p.dashTimer=0;}}",
  "/* 7.10: real 500px covered bridges + 204px ravines + open geyser wells */"
);

// Responsive double jump on quick touch taps across all worlds
outHtml = outHtml.replace(
  "else if (p.jumpsLeft > 0 && (p.firstJumpCharged || !p.unlocked?.doubleJump)) {",
  "else if (p.jumpsLeft > 0) {"
);

const patch710 = `
<style id="pro-edition-710-styles">
  #grand-finale-710[hidden] { display: none !important; }
  #grand-finale-710 {
    position: fixed; inset: 0; z-index: 10000;
    background: #0b071b; color: #fff6e3;
    display: flex; flex-direction: column; justify-content: space-between;
    overflow: hidden; user-select: none; -webkit-user-select: none;
    font-family: 'Reino Sans', system-ui, -apple-system, sans-serif;
  }
  .gf710-stage {
    position: absolute; inset: 0; overflow: hidden; background: #090616;
  }
  .gf710-art {
    position: absolute; inset: 0; width: 100%; height: 100%;
    object-fit: cover; opacity: 0; transform: scale(1.04);
    transition: opacity 0.95s ease, transform 7.5s ease-out;
    filter: saturate(1.06) contrast(1.03);
  }
  .gf710-art.contain-art { object-fit: contain; background: radial-gradient(ellipse at center, #251545 0%, #090616 78%); }
  .gf710-art.active { opacity: 1; transform: scale(1.0); }
  .gf710-vignette {
    position: absolute; inset: 0; pointer-events: none;
    background:
      linear-gradient(180deg, rgba(8,5,20,0.72) 0%, rgba(8,5,20,0.06) 22%, rgba(8,5,20,0.10) 64%, rgba(8,5,20,0.88) 100%),
      radial-gradient(ellipse at center, transparent 52%, rgba(7,4,18,0.68) 100%);
  }
  #gf710-fx-canvas {
    position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
  }
  .gf710-topbar {
    position: relative; z-index: 5;
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 12px 18px;
  }
  .gf710-steps { display: flex; gap: 6px; flex-wrap: wrap; }
  .gf710-step-pill {
    padding: 4px 10px; border-radius: 999px; font-size: 10px; font-weight: 800; letter-spacing: 0.04em;
    background: rgba(20, 13, 42, 0.78); border: 1.5px solid rgba(255, 210, 76, 0.35); color: rgba(255, 246, 227, 0.6);
    transition: all 0.25s ease;
  }
  .gf710-step-pill.active {
    background: linear-gradient(180deg, #ffe588, #f5ad24); color: #241236;
    border-color: #fff6c7; box-shadow: 0 0 14px rgba(255, 210, 76, 0.65); transform: scale(1.04);
  }
  .gf710-center {
    position: relative; z-index: 5; flex: 1;
    display: flex; align-items: center; justify-content: center; padding: 8px 18px;
    pointer-events: none;
  }
  .gf710-chest-cta {
    pointer-events: auto; cursor: pointer;
    background: radial-gradient(circle at 50% 35%, rgba(74, 38, 128, 0.94), rgba(24, 13, 48, 0.96));
    border: 3px solid #ffd86b; border-radius: 22px; padding: 20px 28px;
    max-width: 470px; text-align: center;
    box-shadow: 0 14px 45px rgba(0,0,0,0.72), 0 0 34px rgba(255, 210, 76, 0.45);
    animation: gfPulse710 1.9s ease-in-out infinite;
  }
  @keyframes gfPulse710 {
    0%, 100% { transform: translateY(0) scale(1); box-shadow: 0 14px 45px rgba(0,0,0,0.72), 0 0 26px rgba(255, 210, 76, 0.4); }
    50% { transform: translateY(-5px) scale(1.03); box-shadow: 0 20px 52px rgba(0,0,0,0.78), 0 0 46px rgba(255, 220, 105, 0.8); }
  }
  .gf710-bottom {
    position: relative; z-index: 5;
    padding: 10px 18px 16px;
    display: flex; flex-direction: column; align-items: center; gap: 10px;
  }
  .gf710-dialog {
    width: min(880px, 96vw);
    background: linear-gradient(180deg, rgba(31, 18, 58, 0.93), rgba(16, 10, 34, 0.96));
    border: 2.5px solid #e8b85e; border-radius: 16px;
    box-shadow: 0 10px 32px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,244,196,0.35);
    padding: 12px 18px; display: flex; align-items: center; gap: 14px;
  }
  .gf710-kings-row { display: flex; gap: 8px; flex-shrink: 0; }
  .gf710-king-avatar {
    width: 54px; height: 54px; border-radius: 12px;
    background: #2a194d; border: 2px solid #ffd24c; box-shadow: 0 0 12px rgba(255,210,76,0.3);
  }
  .gf710-dialog-body { flex: 1; text-align: left; min-width: 0; }
  .gf710-speaker {
    font-size: 11px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.08em;
    color: #ffd86b; margin-bottom: 3px; display: flex; align-items: center; justify-content: space-between; gap: 8px;
  }
  .gf710-text {
    font-size: clamp(13px, 2vw, 17px); font-weight: 700; color: #fff7e5; line-height: 1.38;
    text-shadow: 0 1px 2px rgba(0,0,0,0.75);
  }
  .gf710-actions { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
  .gf710-btn {
    cursor: pointer; border-radius: 10px; padding: 9px 18px; font-weight: 900; font-size: 12px;
    border: 2px solid #fff2b2; background: linear-gradient(180deg, #ffe47a, #f29d18); color: #2b133d;
    box-shadow: 0 4px 0 #8c4a08, 0 6px 16px rgba(0,0,0,0.45); transition: transform 0.12s ease;
  }
  .gf710-btn:active { transform: translateY(2px); }
  .gf710-btn.secondary {
    background: rgba(39, 24, 74, 0.92); color: #ffe9b3; border-color: #b794f4;
    box-shadow: 0 4px 0 #170d30, 0 6px 16px rgba(0,0,0,0.45);
  }
  #gf710-flash {
    position: absolute; inset: 0; z-index: 8; background: #fff9db; opacity: 0; pointer-events: none;
    transition: opacity 0.55s ease-out;
  }
  @media (max-height: 500px) {
    .gf710-topbar { padding: 6px 12px; }
    .gf710-bottom { padding: 6px 12px 10px; gap: 6px; }
    .gf710-dialog { padding: 8px 12px; }
    .gf710-king-avatar { width: 42px; height: 42px; }
  }
</style>

<section id="grand-finale-710" hidden role="dialog" aria-label="Gran Cinemática Final de los Reyes Magos">
  <div class="gf710-stage">
    <img id="gf710-img-1" class="gf710-art" alt="Leo y su familia restauran la Estrella Real" />
    <img id="gf710-img-2" class="gf710-art contain-art" alt="Melchor, Gaspar y Baltasar reciben a Leo y su familia" />
    <img id="gf710-img-4" class="gf710-art contain-art" alt="Tu regalo te espera en el árbol de Navidad" />
    <div class="gf710-vignette"></div>
    <canvas id="gf710-fx-canvas"></canvas>
    <div id="gf710-flash"></div>
  </div>

  <div class="gf710-topbar">
    <div class="gf710-steps" id="gf710-steps">
      <span class="gf710-step-pill active" data-act="0">I · LA ESTRELLA REAL</span>
      <span class="gf710-step-pill" data-act="1">II · LOS TRES REYES</span>
      <span class="gf710-step-pill" data-act="2">III · COFRE SECRETO</span>
      <span class="gf710-step-pill" data-act="3">IV · NOCHE DE REYES</span>
    </div>
    <div id="gf710-stats-pill" class="gf710-step-pill" style="color:#ffd86b;border-color:#ffd86b;">★ AVENTURA COMPLETA</div>
  </div>

  <div class="gf710-center">
    <div id="gf710-chest-box" class="gf710-chest-cta" hidden>
      <canvas id="gf710-chest-canvas" width="150" height="120" style="width:125px;height:100px;margin:0 auto 6px;display:block;"></canvas>
      <div style="font-size:11px;font-weight:900;color:#ffd86b;letter-spacing:0.08em;margin-bottom:4px;">SELLO REAL DE MELCHOR, GASPAR Y BALTASAR</div>
      <div style="font-size:17px;font-weight:900;color:#fff8e6;margin-bottom:10px;">¡Toca para abrir el mensaje secreto de los Reyes!</div>
      <button type="button" class="gf710-btn" id="gf710-open-chest-btn">✨ DESCUBRIR SORPRESA ✨</button>
    </div>
  </div>

  <div class="gf710-bottom">
    <div class="gf710-dialog" id="gf710-dialog">
      <div class="gf710-kings-row" id="gf710-portraits">
        <canvas class="gf710-king-avatar" id="gf710-av-1" width="96" height="96"></canvas>
        <canvas class="gf710-king-avatar" id="gf710-av-2" width="96" height="96"></canvas>
        <canvas class="gf710-king-avatar" id="gf710-av-3" width="96" height="96"></canvas>
      </div>
      <div class="gf710-dialog-body">
        <div class="gf710-speaker">
          <span id="gf710-speaker-name">NARRADOR DEL REINO</span>
          <span id="gf710-sub-badge" style="font-size:10px;color:#9be7c4;">6 REINOS UNIDOS</span>
        </div>
        <div class="gf710-text" id="gf710-dialog-text">
          Los seis cristales numéricos se elevan sobre el Reino junto a Leo, Papá, Adri, Paloma y Belcebú...
        </div>
      </div>
    </div>

    <div class="gf710-actions">
      <button type="button" class="gf710-btn" id="gf710-next-btn">Siguiente escena ▶</button>
      <button type="button" class="gf710-btn secondary" id="gf710-replay-btn" hidden>Repetir cinemática ↻</button>
      <button type="button" class="gf710-btn" id="gf710-finish-btn" hidden>Volver al Mapa del Reino ★</button>
    </div>
  </div>
</section>

<script id="all-6-worlds-pro-edition-710">
(() => {
  /* =========================================================================
     0. BULLETPROOF FILE:// STORAGE + DESIGNER & CINEMATIC TEST CODES
     ========================================================================= */
  let memState710 = null;
  const baseLoad710 = Storage.load.bind(Storage);
  const baseSave710 = Storage.save.bind(Storage);

  Storage.load = function() {
    const loaded = baseLoad710();
    if (memState710) {
      const mergedCompleted = [...new Set([...(loaded.completedWorlds || []), ...(memState710.completedWorlds || [])].map(Number))].filter(Boolean);
      return {
        ...loaded,
        ...memState710,
        unlockedWorld: Math.max(Number(loaded.unlockedWorld) || 1, Number(memState710.unlockedWorld) || 1),
        completedWorlds: mergedCompleted,
        starsByWorld: { ...(loaded.starsByWorld || {}), ...(memState710.starsByWorld || {}) },
        coinsByWorld: { ...(loaded.coinsByWorld || {}), ...(memState710.coinsByWorld || {}) }
      };
    }
    try {
      const prodRaw = localStorage.getItem("leo_reino_reyes_production_v1");
      if (prodRaw && (!loaded.completedWorlds || !loaded.completedWorlds.length)) {
        const prod = JSON.parse(prodRaw);
        if (prod && Array.isArray(prod.completedWorlds) && prod.completedWorlds.length) {
          loaded.completedWorlds = prod.completedWorlds.map(Number).filter(Boolean);
          loaded.unlockedWorld = Math.max(Number(loaded.unlockedWorld) || 1, Number(prod.unlockedWorld) || 1);
        }
      }
    } catch (_) {}
    memState710 = JSON.parse(JSON.stringify(loaded));
    return loaded;
  };

  Storage.save = function(state) {
    if (state && Array.isArray(state.completedWorlds)) {
      state.completedWorlds = [...new Set(state.completedWorlds.map(Number).filter(Boolean))];
    }
    memState710 = JSON.parse(JSON.stringify(state));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      try {
        const slim = { ...state };
        delete slim.archivedWorld1_656;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      } catch (_) {}
    }
    baseSave710(state);
  };

  Storage.completeLevel = function(worldId, stars, coins) {
    const wid = Number(worldId) || 1;
    const st = this.load();
    if (!st.completedWorlds.map(Number).includes(wid)) st.completedWorlds.push(wid);
    st.starsByWorld[wid] = Math.max(st.starsByWorld[wid] || 0, stars);
    st.coinsByWorld[wid] = Math.max(st.coinsByWorld[wid] || 0, coins);
    this.save(st);
    return st;
  };

  const baseUnlock710 = Storage.unlockByCode.bind(Storage);
  Storage.unlockByCode = function(rawCode) {
    const clean = String(rawCode || "").trim().toUpperCase();
    if (clean === "FINAL" || clean === "CINE") {
      setTimeout(() => {
        SettingsPanel.close();
        GrandFinale710.open();
      }, 250);
      return { ok: true, world: WORLDS_DATA[5], msg: "✨ ¡Abriendo la nueva Gran Cinemática Final!" };
    }
    if (clean === "DISENO" || clean === "DISEÑO" || clean === "ADMIN") {
      const st = this.load();
      st.completedWorlds = [1, 2, 3, 4, 5];
      st.unlockedWorld = 6;
      this.save(st);
      return { ok: true, world: WORLDS_DATA[1], msg: "¡Modo Diseño activo! Mundos 1 al 6 desbloqueados (escribe FINAL para ver la cinemática)." };
    }
    const targetWorld = WORLDS_DATA.find(w => w.qrCode === clean);
    if (targetWorld) {
      const st = this.load();
      const done = (st.completedWorlds || []).map(Number);
      if (targetWorld.id > 1 && !done.includes(targetWorld.id - 1)) {
        return {
          ok: false,
          msg: "Primero completa el Nivel " + (targetWorld.id - 1) + " (o escribe DISENO para desbloquear todos)."
        };
      }
      st.unlockedWorld = Math.max(Number(st.unlockedWorld) || 1, targetWorld.id);
      this.save(st);
      return { ok: true, world: targetWorld, msg: "¡Mundo " + targetWorld.id + ": " + targetWorld.name + " desbloqueado!" };
    }
    return baseUnlock710(rawCode);
  };

  const ALL_SPECS = ${allWorldsJson};

  /* =========================================================================
     1. NON-DISTORTING 2D PIXEL-ART TILE & ROYAL ARCHITECTURE RENDERER (7.10)
     ========================================================================= */
  const texStoneWall710 = new Image();
  texStoneWall710.src = "${b64StoneWall}";
  const texStoneArch710 = new Image();
  texStoneArch710.src = "${b64StoneArch}";
  const texRoyalGate710 = new Image();
  texRoyalGate710.src = "${b64RoyalGate}";
  const cinReforgedSrc710 = "${b64CinReforged}";

  const WORLD_FILTERS_710 = {
    1: "none",
    2: "hue-rotate(24deg) saturate(0.88)",
    3: "hue-rotate(68deg) saturate(0.75) brightness(0.86)",
    4: "hue-rotate(152deg) saturate(0.68)",
    5: "hue-rotate(312deg) saturate(0.82)",
    6: "hue-rotate(218deg) saturate(0.76)"
  };
  const WORLD_SEAL_COLORS_710 = {
    1: "#63e6be", 2: "#74e39a", 3: "#d09cff", 4: "#7ce0ff", 5: "#ffd269", 6: "#ff9be2"
  };

  const bakedCache710 = new Map();
  function getBaked710(img, wid, keyPrefix) {
    if (!img || !img.complete || !img.naturalWidth) return null;
    const w = wid || 1;
    const k = keyPrefix + "_" + w;
    if (bakedCache710.has(k)) return bakedCache710.get(k);
    const cv = document.createElement("canvas");
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    const flt = WORLD_FILTERS_710[w] || "none";
    if (flt !== "none") c.filter = flt;
    c.drawImage(img, 0, 0);
    c.filter = "none";
    bakedCache710.set(k, cv);
    return cv;
  }

  function drawTiledWallRegion710(ctx, wallTex, x, y, w, h) {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = "#2c1d4a";
    ctx.fillRect(x, y, w, h);
    if (wallTex) {
      // Fixed 80x80 world-space tile (= 160x160 on 2x HiDPI canvas): ZERO stretching at any width or height!
      const tile = 80;
      const gx0 = Math.floor(x / tile) * tile;
      const gy0 = Math.floor(y / tile) * tile;
      for (let yy = gy0; yy < y + h; yy += tile) {
        for (let xx = gx0; xx < x + w; xx += tile) {
          ctx.drawImage(wallTex, xx, yy, tile + 0.35, tile + 0.35);
        }
      }
    }
    ctx.restore();
  }

  function drawArchTrimStrip710(ctx, archTex, x, y, w, h) {
    if (w <= 0 || h <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    if (archTex) {
      // Bottom bronze-riveted gold molding from tex_stone_arch_opt (sy: 102..136 of 256x144)
      const stepW = Math.max(36, Math.round(h * (256 / 34)));
      const gx0 = Math.floor(x / stepW) * stepW;
      for (let xx = gx0; xx < x + w; xx += stepW) {
        ctx.drawImage(archTex, 0, 102, 256, 34, xx, y, stepW + 0.35, h);
      }
    } else {
      ctx.fillStyle = "#634324"; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#e5b35e"; ctx.fillRect(x, y + 1, w, Math.max(2, h - 3));
    }
    ctx.restore();
  }

  // Authoritative distortion-free platform renderer for ALL platforms in Worlds 1..6
  Game.drawPlatform = function(ctx, pl) {
    if (!pl) return;
    if (pl.x + pl.w < this.cameraX - 70 || pl.x > this.cameraX + this.viewW + 70) return;
    if (this.level?.bridges?.some(b => b.built && Math.abs(b.x - pl.x) < 3 && Math.abs(b.y - pl.y) < 3)) return;

    // Unrevealed Adri platform: subtle floating magical rune glimmer
    if (pl.invisible && this.adriRevealTimer <= 0) {
      const pulse = 0.45 + 0.35 * Math.sin(this.worldTime * 4.5 + pl.x * 0.03);
      ctx.save();
      ctx.strokeStyle = "rgba(198, 154, 255, " + (pulse * 0.55).toFixed(2) + ")";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 5]);
      ctx.strokeRect(Math.round(pl.x) + 3, Math.round(pl.y) + 2, Math.max(12, pl.w - 6), 10);
      ctx.setLineDash([]);
      HD.sparkle(ctx, pl.x + pl.w * 0.28, pl.y + 5, 3.5, this.worldTime * 4 + pl.x);
      HD.sparkle(ctx, pl.x + pl.w * 0.72, pl.y + 5, 3, this.worldTime * 4 + pl.x + 2);
      ctx.restore();
      return;
    }

    // Unbuilt bridge span guide
    if (!pl.active) {
      const b = this.level?.bridges?.find(q => q.platformId === pl.id);
      // If Papá is actively building this bridge right now, HD.bridge draws the progressive planks!
      if (b && b._buildingRatio > 0) return;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 224, 138, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(pl.x + 4, pl.y + 2);
      ctx.lineTo(pl.x + pl.w - 4, pl.y + 2);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let xx = pl.x + 24; xx < pl.x + pl.w - 16; xx += 48) {
        HD.sparkle(ctx, xx, pl.y + 2, 2.2, this.worldTime * 3 + xx * 0.05);
      }
      ctx.restore();
      return;
    }

    const wid = Number(this.currentWorldId) || 1;
    const wallTex = getBaked710(texStoneWall710, wid, "wall");
    const archTex = getBaked710(texStoneArch710, wid, "arch");
    const groundTex = getBaked710(HD.images.ground, wid, "ground");
    const ledgeTex = getBaked710(HD.images.ledge, wid, "ledge");

    const x = Math.round(pl.x), y = Math.round(pl.y), w = Math.round(pl.w), h = Math.round(pl.h);
    const camTop = (this.cameraY || 0) - 90;
    const camBot = (this.cameraY || 0) + (this.viewH || 380) + 90;
    const visTop = Math.max(y, camTop);
    const visBot = Math.min(y + h, camBot);

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // CASE 1: Wooden Bridgehead Hatch over Open Geyser Well (pl.woodDeck)
    if (pl.woodDeck) {
      const brIm = HD.images.bridge;
      ctx.fillStyle = "#3a1f10";
      ctx.fillRect(x, y, w, 14);
      if (brIm && brIm.complete && brIm.naturalWidth) {
        const n = Math.max(2, Math.ceil(w / 14)), step = w / n;
        for (let i = 0; i < n; i++) {
          ctx.drawImage(brIm, 143, 113, 42, 51, Math.round(x + i * step), y - 1, Math.ceil(step), 15);
        }
      } else {
        ctx.fillStyle = "#b5722e"; ctx.fillRect(x, y + 1, w, 11);
      }
      ctx.fillStyle = "#f2c166";
      ctx.fillRect(x + 2, y + 1, w - 4, 2);
      ctx.strokeStyle = "#221108";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, 13);
      ctx.restore();
      return;
    }

    // CASE 2: Unified Solid Brick Masonry (Towers, Walkable Bridge Terraces, Cave Roofs, Cliffs & Pedestals)
    if (pl.solidBlock) {
      if (visBot <= visTop) { ctx.restore(); return; }

      // 100% homologated 2D world-grid stone brick masonry fill across ALL solidBlock structures!
      drawTiledWallRegion710(ctx, wallTex, x, visTop, w, visBot - visTop);

      // Check if another solidBlock or floor covers the top surface of this block
      const coveredOnTop = (this.level?.platforms || []).some(o =>
        o !== pl && o.active &&
        Math.abs((o.y + o.h) - y) <= 2 &&
        o.x <= x + 4 && o.x + o.w >= x + w - 4
      );

      // Crown walkable brick terraces & stepped pedestals inside playable space with crisp grass cap!
      if (!coveredOnTop && y > -480 && y >= camTop - 30 && groundTex) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 1, y - 9, w + 2, 22);
        ctx.clip();
        const tileW = 132, srcCapH = Math.round(groundTex.height * 0.36);
        for (let xx = x; xx < x + w; xx += tileW - 4) {
          ctx.drawImage(groundTex, 0, 0, groundTex.width, srcCapH, xx, y - 9, tileW, 21);
        }
        ctx.restore();
      }

      // Bottom bronze-gold architrave molding over doorways, covered bridge ceilings & vault ceilings
      if (pl.archTrimBottom && y + h <= camBot + 20) {
        drawArchTrimStrip710(ctx, archTex, x, y + h - 9, w, 9);
      }

      // Draw crisp pixel-art vertical outlines ONLY on exposed edges (suppressing seams where two brick blocks join!)
      const drawExposedSide = (sideX, isLeft) => {
        const neighbors = (this.level?.platforms || []).filter(o =>
          o !== pl && o.active && o.solidBlock &&
          (isLeft ? Math.abs((o.x + o.w) - x) <= 2 : Math.abs(o.x - (x + w)) <= 2) &&
          o.y + o.h > visTop && o.y < visBot
        ).sort((a, b) => a.y - b.y);

        let cur = visTop;
        for (const nb of neighbors) {
          const segEnd = Math.min(visBot, Math.round(nb.y));
          if (segEnd > cur) {
            ctx.fillStyle = "#190f30";
            ctx.fillRect(sideX, cur, 2.5, segEnd - cur);
            if (isLeft) {
              ctx.fillStyle = "rgba(208, 184, 255, 0.28)";
              ctx.fillRect(sideX + 2.5, cur, 1.5, segEnd - cur);
            }
          }
          cur = Math.max(cur, Math.round(nb.y + nb.h));
        }
        if (visBot > cur) {
          ctx.fillStyle = "#190f30";
          ctx.fillRect(sideX, cur, 2.5, visBot - cur);
          if (isLeft) {
            ctx.fillStyle = "rgba(208, 184, 255, 0.28)";
            ctx.fillRect(sideX + 2.5, cur, 1.5, visBot - cur);
          }
        }
      };

      drawExposedSide(x, true);
      drawExposedSide(x + w - 2.5, false);

      if (y + h <= camBot) {
        ctx.fillStyle = "#190f30";
        ctx.fillRect(x, y + h - 2, w, 2);
      }
      ctx.restore();
      return;
    }

    // CASE 3: Ground Floors & Island Bases (h >= 26) — fixed 1:1 tile aspect ratio, NEVER covering caves below!
    if (h >= 26 && groundTex) {
      const hasCave = !!pl.hasCaveBelow;
      // Only extend deep bedrock to bottom of viewport if this is true lowest ground with NO cave/basin/platform below it!
      const anythingBelow = hasCave || (this.level?.platforms || []).some(o =>
        o !== pl && o.active && o.y > pl.y + 8 && o.x < pl.x + pl.w - 8 && o.x + o.w > pl.x + 8
      );
      const totalH = anythingBelow ? h : Math.max(h, Math.min(260, Math.ceil((this.cameraY || 0) + (this.viewH || 380) - y + 60)));

      // Fill lower bedrock below top 34px using seamless 80x80 stone wall tiles
      if (totalH > 34) {
        drawTiledWallRegion710(ctx, wallTex, x, y + 30, w, totalH - 30);
      }

      // Draw crisp fixed-scale grass & upper stone row (tileH = 48, tileW = 132 -> 1:1 natural proportions!)
      const topH = Math.min(48, totalH + 9);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 1, y - 9, w + 2, topH);
      ctx.clip();
      const tileW = 132;
      const srcRatio = Math.min(1, topH / 48);
      for (let xx = x; xx < x + w; xx += tileW - 6) {
        ctx.drawImage(groundTex, 0, 0, groundTex.width, Math.round(groundTex.height * srcRatio), xx, y - 9, tileW, topH);
      }
      ctx.restore();

      // Clean carved ceiling trim on the underside when separating an upper plaza from an underground cave/vault!
      if (anythingBelow) {
        drawArchTrimStrip710(ctx, archTex, x, y + totalH - 7, w, 7);
      }
      const adjLeft = (this.level?.platforms || []).some(o =>
        o !== pl && o.active && !o.solidBlock && o.h >= 26 &&
        Math.abs(o.y - pl.y) <= 3 && Math.abs((o.x + o.w) - pl.x) <= 3
      );
      const adjRight = (this.level?.platforms || []).some(o =>
        o !== pl && o.active && !o.solidBlock && o.h >= 26 &&
        Math.abs(o.y - pl.y) <= 3 && Math.abs(o.x - (pl.x + pl.w)) <= 3
      );
      ctx.fillStyle = "#190f30";
      if (!adjLeft) ctx.fillRect(x, y, 2, totalH);
      if (!adjRight) ctx.fillRect(x + w - 2, y, 2, totalH);

      // Tasteful non-blocking surface bushes & royal banners
      if (!pl.moving && !pl.invisible && HD.images.bush) {
        for (let bx = x + 42; bx < x + w - 48; bx += 148) {
          const bh = 15 + ((bx + y) % 3) * 2;
          const bw = bh * HD.images.bush.width / HD.images.bush.height;
          ctx.drawImage(HD.images.bush, bx, y - bh + 1, bw, bh);
        }
      }
      ctx.restore();
      return;
    }

    // CASE 4: Thin Jump-Through Ledges, Cloud Steps, Moving Leaves & Adri's Revealed Platforms (h < 26)
    if (ledgeTex) {
      const popScale = pl._revealAnim ? Math.min(1, pl._revealAnim) : 1;
      if (pl.invisible || pl.revealed || pl.moving) {
        ctx.filter = (pl.invisible || pl.revealed)
          ? "hue-rotate(68deg) saturate(1.45) brightness(1.08)"
          : "hue-rotate(325deg) saturate(1.3)";
      }
      const hh = 26, top = 7, tileW = 104;
      ctx.save();
      if (popScale < 1) {
        const cx = x + w / 2, cy = y + h / 2;
        ctx.translate(cx, cy);
        ctx.scale(0.35 + 0.65 * popScale, 0.35 + 0.65 * popScale);
        ctx.translate(-cx, -cy);
        ctx.globalAlpha = popScale;
      }
      if (w <= tileW * 1.18) {
        ctx.drawImage(ledgeTex, x - 1, y - top, w + 2, hh);
      } else {
        ctx.beginPath();
        ctx.rect(x - 1, y - top, w + 2, hh);
        ctx.clip();
        for (let xx = x; xx < x + w; xx += tileW - 6) {
          ctx.drawImage(ledgeTex, xx, y - top, tileW, hh);
        }
      }
      ctx.restore();
      ctx.filter = "none";
      if (pl.revealed) {
        HD.sparkle(ctx, x + 14, y - 2, 2.6, this.worldTime * 4 + x);
        HD.sparkle(ctx, x + w - 14, y - 2, 2.6, this.worldTime * 4 + x + 2);
      }
    }
    ctx.restore();
  };

  // Authentic 3-Slice HD Pixel-Art Royal Stone & Gold Gate Renderer (zero vector shapes, zero sprite stretching!)
  HD.barrier654 = function(ctx, wall, g) {
    const now = g.worldTime || 0;
    let state = wallMotion655.get(wall);
    if (!state) { state = { open: !!wall.open, at: -Infinity }; wallMotion655.set(wall, state); }
    if (state.open !== !!wall.open) { state.open = !!wall.open; state.at = now; }
    const t = wall.open ? Math.max(0, Math.min(1, (now - state.at) / 0.78)) : 0;
    if (t >= 1) return;

    const top = Math.round(wall.y);
    const bottom = Math.round(wall.y + wall.h);
    const fullH = bottom - top;
    if (fullH <= 4) return;

    const ease = t * t * (3 - 2 * t);
    const shift = Math.round(fullH * ease);
    const slabTop = top - shift;
    const slabBot = slabTop + fullH;
    if (slabBot <= top + 2) return;

    const wid = Number(g.currentWorldId) || 1;
    const gateTex = getBaked710(texRoyalGate710, wid, "gate");
    const drawW = Math.max(28, Math.round(wall.w + 4));
    const drawX = Math.round(wall.x + wall.w / 2 - drawW / 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.beginPath();
    ctx.rect(drawX - 1, top, drawW + 2, slabBot - top + 1);
    ctx.clip();

    if (gateTex) {
      // 3-slice pixel-art composition from 96x172 tex_royal_gate_opt.png:
      //  - Top Cap (sy=0..37, sh=37): carved purple stone lintel + ivy + gold diamond + upper gold crossbeam
      //  - Middle Body (sy=37..137, sh=100): vertical stone jambs + 4 shaded gold bars with diamond bosses (tiled 1:1)
      //  - Bottom Shoe (sy=137..172, sh=35): lower gold crossbeam + ivy + carved purple stone base + gold diamond
      const capH = Math.min(Math.floor(fullH * 0.33), Math.max(11, Math.round(drawW * (37 / 96))));
      const shoeH = Math.min(Math.floor(fullH * 0.33), Math.max(11, Math.round(drawW * (35 / 96))));
      const midTop = slabTop + capH;
      const midH = Math.max(0, fullH - capH - shoeH);

      if (midH > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(drawX, midTop, drawW, midH);
        ctx.clip();
        const segH = Math.max(20, Math.round(drawW * (100 / 96)));
        for (let yy = midTop; yy < midTop + midH; yy += segH) {
          ctx.drawImage(gateTex, 0, 37, 96, 100, drawX, yy, drawW, segH + 1);
        }
        ctx.restore();
      }

      ctx.drawImage(gateTex, 0, 0, 96, 37, drawX, slabTop, drawW, capH + 1);
      ctx.drawImage(gateTex, 0, 137, 96, 35, drawX, slabBot - shoeH, drawW, shoeH);

      // Subtle pixel-snapped magic glint on the top/bottom carved diamond gems
      const pulse = 0.25 + 0.35 * Math.sin(now * 4.5 + drawX * 0.1);
      const sealCol = WORLD_SEAL_COLORS_710[wid] || "#ffd24c";
      const gemX = Math.round(drawX + drawW / 2 - 1);
      ctx.fillStyle = sealCol;
      ctx.globalAlpha = pulse;
      ctx.fillRect(gemX, Math.round(slabTop + capH * 0.34), 2, 2);
      ctx.fillRect(gemX, Math.round(slabBot - shoeH * 0.44), 2, 2);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "#24153d";
      ctx.fillRect(drawX, top, drawW, slabBot - top);
    }
    ctx.restore();

    // Crisp pixel-art shadow line under the overhead stone slot + sparkles while opening
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#160d29";
    ctx.fillRect(drawX, top, drawW, 2);
    if (t > 0 && t < 1) {
      for (let i = 0; i < 4; i++) {
        this.sparkle(ctx, drawX + drawW * (i + 0.5) / 4, slabBot - 2, 3.2, now * 10 + i);
      }
    }
    ctx.restore();
  };

  /* =========================================================================
     2. PROGRESSIVE BRIDGE BUILDING + PRISM/MEMORY LABELS + DYNAMIC SUMMONS
     ========================================================================= */
  const prevBridge710 = HD.bridge;
  HD.bridge = function(ctx, br, t) {
    const ratio = br.built ? 1 : (br._buildingRatio || 0);
    if (ratio <= 0) return;
    if (ratio >= 0.999) return prevBridge710.call(this, ctx, br, t);
    // Progressive plank-by-plank construction clip while Papá sprints across!
    ctx.save();
    ctx.beginPath();
    ctx.rect(br.x - 12, br.y - 60, br.w * ratio + 24, 95);
    ctx.clip();
    const savedBuilt = br.built;
    br.built = true;
    prevBridge710.call(this, ctx, br, t);
    br.built = savedBuilt;
    ctx.restore();
  };

  // Enhanced Dynamic Diagonal Anime/Arcade Cut-In (0.58s, snappy & energetic!)
  Game.renderComboCutin = function(ctx, w, h) {
    const c = this.comboCutin;
    if (!c) return;
    const p = Math.max(0, Math.min(1, 1 - c.timer / c.duration));
    const easeIn = 1 - Math.pow(1 - Math.min(1, p * 3.2), 3);
    const fadeOut = p > 0.82 ? (1 - p) / 0.18 : 1;
    const meta = COMPANION_META[c.compType] || { color: "#ffd24c", name: "EQUIPO" };

    ctx.save();
    ctx.globalAlpha = fadeOut;
    ctx.fillStyle = "rgba(14, 8, 34, 0.72)";
    ctx.fillRect(0, 0, w, h);

    // Slanted dynamic royal energy banner
    const bandY = h * 0.22, bandH = h * 0.54;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, bandY + 18);
    ctx.lineTo(w, bandY - 14);
    ctx.lineTo(w, bandY + bandH - 18);
    ctx.lineTo(0, bandY + bandH + 14);
    ctx.closePath();
    ctx.clip();

    const grad = ctx.createLinearGradient(0, bandY, w, bandY + bandH);
    grad.addColorStop(0, "#24114a");
    grad.addColorStop(0.5, meta.bgMid || "#4c227a");
    grad.addColorStop(1, "#1c0e3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, bandY - 25, w, bandH + 50);

    // Racing diagonal speed lines!
    ctx.strokeStyle = meta.color + "55";
    for (let i = 0; i < 22; i++) {
      const ly = bandY - 10 + (i * (bandH + 20) / 22);
      const lx = ((i * 137 + p * 980) % (w + 260)) - 220;
      ctx.lineWidth = (i % 3 === 0) ? 3.5 : 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, ly + 8);
      ctx.lineTo(lx + 165 + (i % 4) * 35, ly - 5);
      ctx.stroke();
    }

    // Characters sliding in with energetic spring overshoot
    const spring = easeIn + Math.sin(easeIn * Math.PI) * 0.06;
    const chH = Math.min(bandH * 0.86, w * 0.22), feet = bandY + bandH * 0.92;
    HD.blit(ctx, "jump", w * (-0.10 + 0.27 * spring), feet, chH * 0.96, false);
    const compScale = ["paloma", "belcebu"].includes(c.compType) ? 0.68 : (c.compType === "papa" ? 1.38 : 1.28);
    HD.blit(ctx, c.compType, w * (1.10 - 0.27 * spring), feet, chH * compScale, true);

    // Central Burst Star & Crisp Typography
    const cx = w * 0.5, cy = bandY + bandH * 0.48;
    ctx.save();
    ctx.translate(cx, bandY + bandH * 0.19);
    ctx.rotate(p * Math.PI * 1.5);
    HD.star(ctx, 0, 0, Math.min(15, bandH * 0.11));
    ctx.restore();

    HD.text(ctx, c.header, cx, bandY + bandH * 0.36, Math.min(12, w * 0.025), w * 0.50, "#ffe48f");
    HD.text(ctx, c.moveName, cx, cy + 4, Math.min(24, w * 0.046), w * 0.54, "#ffffff");
    HD.text(ctx, "¡LEO × " + meta.name.toUpperCase() + " EN ACCIÓN!", cx, bandY + bandH * 0.75, Math.min(12, w * 0.026), w * 0.50, meta.color);
    ctx.restore();

    // Glowing gold diagonal borders
    ctx.strokeStyle = "#ffd86b";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, bandY + 18); ctx.lineTo(w, bandY - 14);
    ctx.moveTo(0, bandY + bandH + 14); ctx.lineTo(w, bandY + bandH - 18);
    ctx.stroke();
    ctx.restore();
  };

  // Bespoke, High-Energy In-World Companion Choreographies!
  Game.launchStreetFighterCombo = function(compType, actionConfig) {
    const meta = COMPANION_META[compType];
    const p = this.player;
    Sound.combo();
    p.interactTimer = 0.65;
    p.happyTimer = 1.25;
    this.comboCutin = {
      compType,
      header: meta.comboHeader,
      moveName: actionConfig.moveName || meta.comboMove,
      bgDark: meta.bgDark,
      bgMid: meta.bgMid,
      accent: meta.color,
      timer: 0.56,
      duration: 0.56,
      onFinishCutin: () => {
        this.spawnCompanionSummon(compType, actionConfig);
      }
    };
    GameBus.emit("hud:companionsSync", {
      unlockedMap: this.getUnlockedCompanionsMap(),
      hintedComp: null,
      activeComp: compType
    });
  };

  Game.spawnCompanionSummon = function(compType, actionConfig) {
    const p = this.player, lv = this.level;
    if (compType === "belcebu" && actionConfig.tunnel) {
      const t = actionConfig.tunnel;
      this.tunnelRun = {
        t, elapsed: 0, from: p.x,
        lastSpark: 0,
        execute: actionConfig.onExecute
      };
      p.vx = 0; p.vy = 0;
      return;
    }

    const summon = {
      type: compType,
      startX: p.x + (p.facingLeft ? 28 : -28),
      startY: p.y + p.h - 32,
      x: p.x + (p.facingLeft ? 28 : -28),
      y: p.y + p.h - 32,
      targetX: actionConfig.targetX,
      targetY: actionConfig.targetY,
      facingLeft: actionConfig.targetX < p.x,
      phase: "enter",
      elapsed: 0,
      enterDur: 0.28,
      actDur: compType === "papa" ? 0.78 : (compType === "adri" ? 0.72 : 0.64),
      poseDur: 0.38,
      exitDur: 0.28,
      timer: 0.28,
      trail: [],
      fx: [],
      rot: 0,
      sx: 1, sy: 1,
      lastTick: 0,
      onExecute: actionConfig.onExecute
    };

    // Bind live world targets for choreographed progressive effects!
    if (compType === "papa") {
      const br = lv.bridges.find(b => !b.built && Math.abs(b.x - (actionConfig.targetX - 16)) < 40);
      if (br) {
        summon.bridge = br;
        summon.targetX = br.x + 6;
        summon.targetY = br.y - 26;
        summon.facingLeft = false;
      }
    } else if (compType === "paloma") {
      summon.digX = actionConfig.targetX;
      summon.digY = actionConfig.targetY + 18;
    } else if (compType === "adri") {
      const cx = p.x + p.w / 2;
      const inv = lv.platforms.find(pl => pl.invisible && Math.abs(cx - (pl.x + pl.w / 2)) < 230 && Math.abs(p.y + p.h - pl.y) < 120);
      if (inv) {
        summon.adriPlatforms = lv.platforms
          .filter(q => q.invisible && Math.abs(q.x - inv.x) < 280 && Math.abs(q.y - inv.y) < 185)
          .sort((a, b) => b.y - a.y); // Reveal from lowest step upward in a magical cascade!
      }
      summon.targetX = p.x + (p.facingLeft ? -28 : 34);
      summon.targetY = p.y + p.h - 44; // Levitating!
    }

    this.activeSummons.push(summon);
  };

  Game.updateActiveSummons = function(dt) {
    // Animate newly revealed Adri platforms popping in smoothly
    if (this.level?.platforms) {
      for (const pl of this.level.platforms) {
        if (pl._revealAnim && pl._revealAnim < 1) {
          pl._revealAnim = Math.min(1, pl._revealAnim + dt * 4.2);
        }
      }
    }

    this.activeSummons = this.activeSummons.filter(s => {
      s.elapsed += dt;
      s.fx = s.fx.filter(f => { f.t += dt; return f.t < f.dur; });
      if (s.phase === "enter" || s.phase === "exit" || (s.type === "papa" && s.phase === "act")) {
        s.trail.push({ x: s.x, y: s.y, life: 0.13 });
      }
      s.trail = s.trail.filter(tr => { tr.life -= dt; return tr.life > 0; });

      if (s.phase === "enter") {
        const u = Math.min(1, 1 - (s.timer - dt) / s.enterDur);
        // Parabolic heroic leap from Leo to target!
        s.x = s.startX + (s.targetX - s.startX) * u;
        s.y = s.startY + (s.targetY - s.startY) * u - Math.sin(u * Math.PI) * (s.type === "paloma" ? 42 : 34);
        s.sx = 0.92 + 0.16 * Math.sin(u * Math.PI);
        s.sy = 1.08 - 0.14 * Math.sin(u * Math.PI);
        s.timer -= dt;
        if (s.timer <= 0) {
          s.x = s.targetX; s.y = s.targetY; s.sx = 1.18; s.sy = 0.84;
          s.phase = "act"; s.timer = s.actDur; s.actElapsed = 0; s.lastTick = 0;
          this.spawnParticles(s.x + 12, s.y + 22, COMPANION_META[s.type].color, 16, 115);
          Sound.jump();
        }
      } else if (s.phase === "act") {
        s.actElapsed = (s.actElapsed || 0) + dt;
        const u = Math.min(1, s.actElapsed / s.actDur);
        s.timer -= dt;

        if (s.type === "papa" && s.bridge) {
          // PAPÁ sprints across the chasm laying planks in real time with hammer sparks!
          const br = s.bridge;
          br._buildingRatio = u;
          s.x = br.x + br.w * u - 14;
          s.y = br.y - 26 - Math.abs(Math.sin(u * Math.PI * 8)) * 9;
          s.rot = Math.sin(s.actElapsed * 38) * 0.16;
          s.sx = 1 + Math.sin(s.actElapsed * 38) * 0.08;
          s.sy = 1 - Math.sin(s.actElapsed * 38) * 0.08;
          if (s.actElapsed - s.lastTick >= 0.085) {
            s.lastTick = s.actElapsed;
            this.spawnParticles(s.x + 18, br.y - 2, "#ffd24c", 7, 95);
            this.spawnParticles(s.x + 14, br.y + 2, "#c88a4b", 5, 75);
            s.fx.push({ kind: "ring", x: s.x + 18, y: br.y, t: 0, dur: 0.24, col: "#ffe082" });
            Sound.tone?.(260 + u * 280, 0.045, "triangle", 0.035);
          }
        } else if (s.type === "paloma") {
          // PALOMA digs rapidly with flying dirt clods, emerald leaves & a rising sunbeam!
          s.x = s.targetX + Math.sin(s.actElapsed * 44) * 3.5;
          s.y = s.targetY + Math.abs(Math.sin(s.actElapsed * 32)) * 4;
          s.sx = 1.14 * (1 + Math.sin(s.actElapsed * 42) * 0.12);
          s.sy = 0.88 * (1 - Math.sin(s.actElapsed * 42) * 0.12);
          s.rot = Math.sin(s.actElapsed * 36) * 0.14;
          if (s.actElapsed - s.lastTick >= 0.07) {
            s.lastTick = s.actElapsed;
            this.spawnParticles(s.digX, s.digY - 4, "#a66e38", 6, 115);
            this.spawnParticles(s.digX, s.digY - 6, "#63e6be", 4, 95);
            Sound.tone?.(380 + (s.actElapsed * 420) % 240, 0.04, "sine", 0.03);
          }
        } else if (s.type === "adri") {
          // ADRI levitates with orbiting runes and zaps hidden platforms one-by-one!
          s.y = s.targetY - 12 + Math.sin(s.actElapsed * 9) * 4;
          s.sx = 1; s.sy = 1; s.rot = 0;
          const list = s.adriPlatforms || [];
          list.forEach((pl, idx) => {
            const triggerAt = ((idx + 0.4) / Math.max(1, list.length)) * s.actDur * 0.85;
            if (pl.invisible && s.actElapsed >= triggerAt) {
              pl.invisible = false;
              pl.revealed = true;
              pl._revealAnim = 0.05;
              const tx = pl.x + pl.w / 2, ty = pl.y + 6;
              s.fx.push({ kind: "beam", x1: s.x + 14, y1: s.y + 4, x2: tx, y2: ty, t: 0, dur: 0.30, col: "#e5b8ff" });
              s.fx.push({ kind: "ring", x: tx, y: ty, t: 0, dur: 0.38, col: "#c084fc" });
              this.spawnParticles(tx, ty, "#e9d5ff", 18, 120);
              Sound.tone?.(523.25 * Math.pow(1.22, idx), 0.14, "sine", 0.045);
            }
          });
        }

        if (s.timer <= 0) {
          if (s.bridge) delete s.bridge._buildingRatio;
          s.rot = 0; s.sx = 1; s.sy = 1;
          if (typeof s.onExecute === "function") {
            const fn = s.onExecute; s.onExecute = null; fn();
          }
          s.phase = "pose"; s.timer = s.poseDur; s.poseElapsed = 0;
          s.fx.push({ kind: "ring", x: s.x + 14, y: s.y + 12, t: 0, dur: 0.36, col: "#ffd24c" });
        }
      } else if (s.phase === "pose") {
        s.poseElapsed = (s.poseElapsed || 0) + dt;
        const u = Math.min(1, s.poseElapsed / s.poseDur);
        // Joyful victory jump + spin/salute!
        s.y = (s.bridge ? s.bridge.y - 26 : s.targetY) - Math.sin(u * Math.PI) * 26;
        if (s.type === "paloma") s.rot = u * Math.PI * 2;
        if (s.timer <= dt) {
          s.rot = 0;
          s.phase = "exit"; s.timer = s.exitDur; s.exitStartX = s.x; s.exitStartY = s.y;
          Sound.jump();
          this.spawnParticles(s.x + 12, s.y + 14, "#ffd24c", 14, 105);
        }
        s.timer -= dt;
      } else if (s.phase === "exit") {
        const u = Math.min(1, 1 - (s.timer - dt) / s.exitDur);
        const destX = this.player ? this.player.x + (this.player.facingLeft ? 32 : -32) : s.exitStartX - 50;
        const destY = this.player ? this.player.y + 12 : s.exitStartY - 30;
        s.x = s.exitStartX + (destX - s.exitStartX) * u;
        s.y = s.exitStartY + (destY - s.exitStartY) * u - Math.sin(u * Math.PI) * 32;
        s.timer -= dt;
        if (s.timer <= 0) {
          GameBus.emit("hud:companionsSync", {
            unlockedMap: this.getUnlockedCompanionsMap(),
            hintedComp: this.helpState.recommendedComp,
            activeComp: null
          });
          return false;
        }
      }
      return true;
    });
  };

  // Render bespoke beams, shockwave rings, sunbeams, Belcebú comet-run & companion poses!
  const prevProps710 = HD.worldProps;
  HD.worldProps = function(ctx, l, g) {
    prevProps710.call(this, ctx, l, g);
    const p = g.player;
    if (!p || !l) return;

    // Clear floating math prompts on Prisms & Memory Runes
    for (const m of l.mirrors || []) {
      if (m.promptLabel && Math.abs(p.x - m.x) < 175 && Math.abs(p.y - m.y) < 120) {
        const txt = m.solved ? ("✓ " + m.promptLabel.replace("?", m.targetState)) : (m.promptLabel + "  [Giro: " + m.state + "]");
        this.text(ctx, txt, m.x, m.y - 44, 10, 175, m.solved ? "#92ee87" : "#fff5cb");
      }
    }
    if (l.memoryGroup && l.memoryGroup.promptLabel && !g.solvedFlags[l.memoryGroup.flagId]) {
      const midSw = l.memoryGroup.switches[1] || l.memoryGroup.switches[0];
      if (midSw && Math.abs(p.x - midSw.x) < 280 && Math.abs(p.y - midSw.y) < 130) {
        this.text(ctx, l.memoryGroup.promptLabel, midSw.x, midSw.y - 46, 10, 235, "#ffe49a");
      }
    }

    // Dynamic FX for Active Summons (Paloma golden sunbeam, Adri arcane beams, shockwave rings!)
    for (const s of g.activeSummons || []) {
      ctx.save();
      if (s.type === "paloma" && s.phase === "act") {
        const u = Math.min(1, (s.actElapsed || 0) / s.actDur);
        const beamW = 14 + u * 22;
        const grad = ctx.createLinearGradient(s.digX, s.digY, s.digX, s.digY - 95);
        grad.addColorStop(0, "rgba(255, 224, 115, 0.72)");
        grad.addColorStop(0.5, "rgba(99, 230, 190, 0.35)");
        grad.addColorStop(1, "rgba(255, 224, 115, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(s.digX - beamW / 2, s.digY - 95, beamW, 95);
      }
      if (s.type === "adri" && (s.phase === "act" || s.phase === "pose")) {
        // Orbiting arcane stars around Adri + magic circle at her feet
        ctx.strokeStyle = "rgba(216, 168, 255, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(s.x + 13, s.y + 32, 22, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 3; i++) {
          const ang = g.worldTime * 6 + i * (Math.PI * 2 / 3);
          this.sparkle(ctx, s.x + 13 + Math.cos(ang) * 24, s.y + 6 + Math.sin(ang) * 12, 4, ang);
        }
      }
      for (const fx of s.fx || []) {
        const k = fx.t / fx.dur;
        if (fx.kind === "ring") {
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = fx.col;
          ctx.lineWidth = 2.5 * (1 - k) + 0.5;
          ctx.beginPath();
          ctx.arc(fx.x, fx.y, 6 + 34 * k, 0, Math.PI * 2);
          ctx.stroke();
        } else if (fx.kind === "beam") {
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 5 * (1 - k);
          ctx.beginPath(); ctx.moveTo(fx.x1, fx.y1); ctx.lineTo(fx.x2, fx.y2); ctx.stroke();
          ctx.strokeStyle = fx.col;
          ctx.lineWidth = 9 * (1 - k);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Enhanced kinetic Belcebú Tunnel Run FX (glowing subterranean comet + somersault lever slam!)
    const r = g.tunnelRun;
    if (r) {
      const t = r.t, e = r.elapsed;
      ctx.save();
      if (e >= 0.45 && e < 1.55) {
        const u = (e - 0.45) / 1.1;
        const bx = t.x + (t.exitX - t.x) * u;
        const by = t.y + 14 + Math.sin(u * Math.PI * 6) * 3;
        // Glowing subterranean radar wave + comet trail!
        for (let i = 5; i >= 0; i--) {
          const tu = Math.max(0, u - i * 0.045);
          const tx = t.x + (t.exitX - t.x) * tu;
          ctx.fillStyle = i === 0 ? "#ffe066" : "rgba(255, 107, 107, " + ((6 - i) * 0.12).toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(tx, t.y + 14, 11 - i * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        this.sparkle(ctx, bx, by - 10, 5, e * 16);
      } else if (e >= 1.55 && e < 2.15) {
        // Somersault leap onto the lever with golden gear sparks!
        const u = (e - 1.55) / 0.60;
        ctx.strokeStyle = "#ffd770";
        ctx.lineWidth = 2.5 * (1 - u);
        ctx.beginPath();
        ctx.arc(t.exitX + 12, t.y - 6, 8 + 30 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  // Override drawPuzzlesAndCompanions summon loop to support rotation & squash-stretch!
  Game.drawPuzzlesAndCompanions = function(ctx, lv) {
    HD.worldProps(ctx, lv, this);
    for (const s of this.activeSummons || []) {
      const h = s.type === "papa" ? 102 : (s.type === "adri" ? 94 : 50);
      const cx = s.x + 14, feet = s.y + 28;
      for (const tr of s.trail || []) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.10, tr.life * 2.8);
        HD.blit(ctx, s.type, tr.x + 14, tr.y + 28, h, !!s.facingLeft, 1, 1);
        ctx.restore();
      }
      if (s.phase !== "exit") {
        ctx.fillStyle = "rgba(24, 12, 46, 0.42)";
        ctx.beginPath(); ctx.ellipse(cx, feet - 1, h * 0.24, 3, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      ctx.translate(cx, feet - h * 0.45);
      if (s.rot) ctx.rotate(s.rot);
      ctx.translate(-cx, -(feet - h * 0.45));
      HD.blit(ctx, s.type, cx, feet, h, !!s.facingLeft, s.sx || 1, s.sy || 1);
      ctx.restore();
    }
    if ((this.helpState.stage >= 1 || this.palomaRadarTimer > 0) && this.helpState.targetX !== null && this.palomaRadarTimer > 0 && this.player) {
      const hx = Math.round(this.helpState.targetX), hy = Math.round(115 + Math.sin(this.worldTime * 5) * 6);
      ctx.save();
      ctx.strokeStyle = "rgba(99, 230, 190, 0.72)";
      ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(this.player.x + this.player.w / 2, this.player.y + 12); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.restore();
    }
  };

  /* =========================================================================
     3. ALTARS & MEMORY RUNES OPEN GATES + AUTHORITATIVE 6-WORLD BUILDER
     ========================================================================= */
  const prevContext710 = Game.triggerContextualAction;
  Game.triggerContextualAction = function() {
    const beforeSolved = this.level?.altars?.map(a => a.solved) || [];
    const memFlag = this.level?.memoryGroup?.flagId;
    const beforeMem = memFlag ? !!this.solvedFlags[memFlag] : false;
    const res = prevContext710.call(this);
    if (this.level?.altars) {
      this.level.altars.forEach((a, idx) => {
        if (!beforeSolved[idx] && a.solved) {
          this.markObjective(a.id, typeof a.hudSlot === "number" && a.hudSlot <= 2 ? a.hudSlot : null);
          if (a.opensGate) this.openGateById(a.opensGate);
        }
      });
    }
    if (memFlag && !beforeMem && this.solvedFlags[memFlag] && this.level.memoryGroup.opensGate) {
      this.openGateById(this.level.memoryGroup.opensGate);
    }
    return res;
  };

  const prevStart710 = Game.startLevel;
  Game.startLevel = function(id) {
    const wid = Number(id) || 1;
    const specRaw = ALL_SPECS[wid];
    if (!specRaw) return prevStart710.call(this, id);

    const st0 = Storage.load();
    const saved = st0.explore67?.[wid]?.layout713 === wid ? st0.explore67[wid] : null;
    if (st0.explore67?.[wid]) {
      delete st0.explore67[wid];
      Storage.save(st0);
    }

    const r = prevStart710.call(this, wid);
    const l = this.level, p = this.player;
    if (!l || !p) return r;

    if (wid >= 2) {
      for (const c of ["paloma", "papa", "adri", "belcebu"]) StoryTeam.join(c);
    }
    if (p.unlocked) p.unlocked.wallJump = false;

    const spec = JSON.parse(JSON.stringify(specRaw));
    l.width = spec.width;
    this.levelWidth = spec.width;
    l.deathY = spec.deathY;
    l.cameraBottom = spec.cameraBottom;
    this.verticalTop = spec.verticalTop;

    l.platforms = spec.platforms.map(q => ({ hidden: false, active: q.active !== false, ...q }));
    l.ladders = spec.ladders.map(q => ({ ...q }));
    l.bridges = spec.bridges.map(q => ({ ...q, built: false }));
    l.springs = spec.springs.map(q => ({ bounceTimer: 0, ...q }));
    l.gates = spec.gates.map(q => ({ ...q, open: false, tunnelWall: false }));
    l.crates = (spec.crates || []).map(q => ({ vx: 0, vy: 0, latched: false, originX: q.x, originY: q.y, ...q }));
    l.plates = (spec.plates || []).map(q => ({ pressed: false, ...q }));
    l.buriedSpots = (spec.buriedSpots || []).map(q => ({ ...q, dug: false }));
    l.tunnels = (spec.tunnels || []).map(q => ({ ...q, completed: false }));
    l.carryItems = (spec.carryItems || []).map(q => ({
      w: 20, h: 20, vx: 0, vy: 0, carried: false, placed: false,
      hiddenBuried: !!q.buried, originX: q.x, originY: q.y, ...q
    }));
    l.altars = (spec.altars || []).map(q => ({ solved: false, currentItem: null, ...q }));
    l.mirrors = (spec.mirrors || []).map(q => ({ solved: false, ...q }));
    l.memoryGroup = spec.memoryGroup ? JSON.parse(JSON.stringify(spec.memoryGroup)) : null;
    l.enemies = (spec.enemies || []).map((q, idx) => ({
      hp: q.type === "armored" || q.type === "guardian" ? 2 : 1,
      maxHp: q.type === "armored" || q.type === "guardian" ? 2 : 1,
      baseY: q.y, phase: idx * 1.1,
      stunTimer: 0, distractTimer: 0, guardTimer: 0, shieldUp: false,
      defeated: false, rewarded: false, ...q
    }));
    l.checkpoints = spec.checkpoints.map(q => ({ ...q, active: false }));
    l.coins = spec.coins.map(q => ({ ...q, taken: false }));
    l.stars = spec.stars.map(q => ({ ...q, taken: false }));
    l.hearts63 = spec.hearts.map(q => ({ ...q, taken: false }));
    l.signs = spec.signs.map(q => ({ ...q, _shown: false }));
    l.chest = { ...spec.chest, opened: false };
    l.kingNPC = { ...spec.kingNPC };
    const sanc = l.platforms.find(q => q.id === "v4_sanctuary");
    l.finalRoute = { x: sanc ? sanc.x + 40 : spec.width - 450, y: sanc ? sanc.y : 88, top: sanc ? sanc.y : 88, low: 392 };
    l.portal = { ...spec.portal, unlocked: false, completed: false };

    if (this.secretRoom && spec.secretRoom) {
      Object.assign(this.secretRoom, {
        x: spec.secretRoom.x, y: spec.secretRoom.y, width: spec.secretRoom.width,
        base: spec.width + 2400, inside: false, claimed: false, built: false
      });
    }

    this.solvedFlags = {};
    p.x = p.spawnX = 64;
    p.y = p.spawnY = spec.groundY - p.h;
    p.vx = p.vy = 0;
    p.coins = 0; p.stars = 0;
    p.carryingItem = null;
    p.numbersCollected = [false, false, false];
    this.cameraX = 0; this.cameraY = 0;

    if (saved) {
      const s = Storage.load();
      s.explore67 = { ...(s.explore67 || {}), [wid]: saved };
      Storage.save(s);
      for (const [k, arr] of Object.entries(saved.objects || {})) {
        const target = l[k];
        if (!target) continue;
        const ids = saved.ids?.[k];
        arr.forEach((o, i) => {
          const key = ids?.[i];
          const found = key != null ? target.find(v => v.id === key) : target[i];
          if (found) Object.assign(found, o);
        });
      }
      Object.assign(this.solvedFlags, saved.flags || {});
      if (saved.numbers) p.numbersCollected = saved.numbers.slice();
      if (saved.memory && l.memoryGroup) {
        saved.memory.forEach((v, i) => { if (l.memoryGroup.switches[i]) l.memoryGroup.switches[i].lit = v; });
        l.memoryGroup.progress = l.memoryGroup.switches.filter(sw => sw.lit).length;
      }
      for (const k of ["x", "y", "spawnX", "spawnY", "coins", "stars", "health"]) {
        if (Number.isFinite(saved[k])) p[k] = saved[k];
      }
      l.chest.opened = !!saved.chest;
      if (this.secretRoom) {
        this.secretRoom.claimed = !!saved.secretClaimed;
        this.secretRoom.savedCoins = saved.secretCoins || [];
      }
    }

    if (typeof syncBridges643 === "function") syncBridges643(this);
    for (const q of l.gates) {
      if (typeof wallMotion655 !== "undefined") wallMotion655.set(q, { open: !!q.open, at: -Infinity });
    }
    p.stars = l.stars.filter(q => q.taken).length;
    const st1 = Storage.load();
    st1.starTotals50 = { ...(st1.starTotals50 || {}), [wid]: l.stars.length };
    Storage.save(st1);
    this.updateHUD();
    this.syncHealth?.();
    this.v4Save();
    return r;
  };

  Game.allMandatoryDone = function() {
    const l = this.level;
    if (!l) return false;
    return l.portal.requiredFlags.every(f => !!this.solvedFlags[f]);
  };

  Game.missing45 = function() {
    const l = this.level;
    if (!l) return [];
    const out = [];
    for (const b of l.bridges || []) {
      if (!b.built) out.push({ text: "Construye el puente con Papá", x: b.promptX || b.x });
    }
    for (const a of l.altars || []) {
      if (!a.solved) out.push({ text: "Resuelve el altar " + a.label, x: a.x });
    }
    for (const m of l.mirrors || []) {
      if (!m.solved) out.push({ text: "Alinea el prisma " + (m.promptLabel || ""), x: m.x });
    }
    if (l.memoryGroup && !this.solvedFlags[l.memoryGroup.flagId]) {
      out.push({ text: l.memoryGroup.promptLabel || "Completa la secuencia de runas", x: l.memoryGroup.switches[0]?.x || 0 });
    }
    return out;
  };

  const prevUpdate710 = Game.update;
  Game.update = function(dt) {
    if (this.player?.unlocked) this.player.unlocked.wallJump = false;
    const r = prevUpdate710.call(this, dt);
    if (this.level?.crates) {
      for (const cr of this.level.crates) {
        if (!cr.latched) {
          if (cr.minX !== undefined && cr.x < cr.minX) cr.x = cr.minX;
          if (cr.maxX !== undefined && cr.x > cr.maxX) cr.x = cr.maxX;
        }
      }
    }
    return r;
  };

  const prevKidTut710 = Game.updateKidTutorial;
  Game.updateKidTutorial = function() {
    prevKidTut710.call(this);
    if (Number(this.currentWorldId) !== 1 || !this.level || !this.player) return;
    const lv = this.level, p = this.player;
    const a2 = lv.altars.find(a => a.id === "altar_n2");
    const b1 = lv.bridges.find(b => b.id === "b1");
    const dig4 = lv.buriedSpots.find(d => d.id === "dig_n4");
    const a4 = lv.altars.find(a => a.id === "altar_n4");
    const gCrate = lv.gates.find(g => g.id === "gate_r4_crate");
    const tun = lv.tunnels.find(t => t.id === "intro_belcebu");
    const a6 = lv.altars.find(a => a.id === "v4_altar");
    const a8 = lv.altars.find(a => a.id === "altar_n8");
    const b2 = lv.bridges.find(b => b.id === "v4_build");

    let badge = "META", text = "¡Sube por los trampolines al Santuario de Melchor!";
    if (!this.kidTutorial.walked) { badge = "REGIÓN 1"; text = "Avanza y salta por los escalones siguiendo las monedas."; }
    else if (a2 && !a2.solved) {
      badge = "1 + 1";
      text = p.carryingItem?.id === "item_n2" ? "Lleva el [2] al altar 1+1 para abrir el portón." : "Salta en el trampolín para tomar el [2] en el mirador.";
    } else if (b1 && !b1.built) { badge = "REGIÓN 2"; text = "Acércate al barranco para que Papá construya el puente."; }
    else if (dig4 && !dig4.dug) { badge = "REGIÓN 3"; text = "Busca los destellos dorados en el jardín y llama a Paloma."; }
    else if (a4 && !a4.solved) {
      badge = "2 + 2";
      text = p.carryingItem?.id === "item_n4" ? "Sube los escalones de piedra y coloca el [4] en 2+2." : "Toma el número [4] que desenterró Paloma.";
    } else if (gCrate && !gCrate.open) { badge = "REGIÓN 4"; text = "Baja a la gruta y empuja la caja [+] hasta la placa."; }
    else if (tun && !tun.completed) { badge = "BELCEBÚ"; text = "Frente al túnel estrecho, llama a Belcebú."; }
    else if (a6 && !a6.solved) {
      badge = "3 + 3";
      text = p.carryingItem?.id === "v4_relic" ? "Coloca el [6] en 3+3 para abrir el géiser de salida." : "Toma el [6] tras el portón de la gruta.";
    } else if (a8 && !a8.solved) {
      badge = "4 + 4";
      text = p.carryingItem?.id === "item_n8" ? "Coloca el [8] en el altar 4+4." : "Llama a Adri junto a los destellos morados para subir por el [8].";
    } else if (b2 && !b2.built) { badge = "REGIÓN 6"; text = "Pide ayuda a Papá en el segundo puente hacia las nubes."; }

    const bEl = document.getElementById("hud-kid-step-badge");
    const tEl = document.getElementById("hud-kid-step-text");
    if (bEl) bEl.textContent = badge;
    if (tEl) tEl.textContent = text;
  };

  const prevSave710 = Game.v4Save;
  Game.v4Save = function() {
    const r = prevSave710.call(this);
    const wid = Number(this.currentWorldId) || 1;
    if (ALL_SPECS[wid]) {
      const s = Storage.load();
      if (s.explore67?.[wid]) {
        s.explore67[wid].layout713 = wid;
        Storage.save(s);
      }
    }
    return r;
  };

  /* =========================================================================
     4. EPIC 4-ACT INTERACTIVE GRAND FINALE CINEMATIC DIRECTOR (GrandFinale710)
     ========================================================================= */
  const GrandFinale710 = {
    isOpen: false,
    act: 0,
    actTime: 0,
    totalTime: 0,
    rafId: null,
    lastTs: 0,
    snow: [],
    bursts: [],

    ACTS: [
      {
        speaker: "CRÓNICA DE LA ESTRELLA REAL",
        badge: "ACTO I · LOS SEIS REINOS",
        portraits: ["leoHero", "papa", "adri"],
        text: "¡Lo lograste, Leo! Junto a Papá, Adri, Paloma y Belcebú reuniste la sabiduría del Valle, el Bosque, el Laberinto, la Torre, las Islas y el Castillo para encender de nuevo la gran Estrella Real.",
        autoAfter: 7.2
      },
      {
        speaker: "MELCHOR, GASPAR Y BALTASAR",
        badge: "ACTO II · CONCILIO DE REYES",
        portraits: ["melchor", "gaspar", "baltasar"],
        text: "«Querido Leo: vimos cada salto, cada suma, resta, división y multiplicación que resolviste en equipo. Tu perseverancia iluminó nuestro camino en esta Noche Mágica.»",
        autoAfter: 8.0
      },
      {
        speaker: "EL COFRE REAL DE ORIENTE",
        badge: "ACTO III · SELLO SECRETO",
        portraits: ["melchor", "leoHero", "baltasar"],
        text: "Los Tres Reyes Magos han depositado frente a ti su Cofre Dorado sellado con la luz de las seis estrellas...",
        autoAfter: 9.5
      },
      {
        speaker: "¡FELICIDADES, CAMPEÓN DEL REINO!",
        badge: "ACTO IV · GRAN SORPRESA",
        portraits: ["celebrate", "paloma", "belcebu"],
        text: "🎄 ¡Tu gran aventura continúa en casa! Ve ahora mismo a buscar bajo el árbol de Navidad: ¡allí te espera tu regalo de los Reyes Magos! 🎁",
        autoAfter: Infinity
      }
    ],

    initDOM() {
      if (this._inited) return;
      this._inited = true;
      const old1 = document.querySelector("#grand-finale .cin-first");
      const old2 = document.querySelector("#grand-finale .cin-second");
      document.getElementById("gf710-img-1").src = cinReforgedSrc710;
      if (old1) document.getElementById("gf710-img-2").src = old1.src;
      if (old2) document.getElementById("gf710-img-4").src = old2.src;

      document.getElementById("gf710-next-btn").onclick = () => this.nextAct();
      document.getElementById("gf710-open-chest-btn").onclick = () => this.openSecretChest();
      document.getElementById("gf710-chest-box").onclick = (e) => {
        if (e.target.id !== "gf710-open-chest-btn") this.openSecretChest();
      };
      document.getElementById("gf710-replay-btn").onclick = () => this.setAct(0);
      document.getElementById("gf710-finish-btn").onclick = () => this.close();
      document.querySelectorAll("#gf710-steps .gf710-step-pill").forEach(el => {
        el.style.cursor = "pointer";
        el.onclick = () => this.setAct(Number(el.dataset.act) || 0);
      });

      for (let i = 0; i < 75; i++) {
        this.snow.push({
          x: Math.random(), y: Math.random(),
          r: 1.2 + Math.random() * 2.4,
          vy: 0.035 + Math.random() * 0.065,
          vx: (Math.random() - 0.5) * 0.025,
          ph: Math.random() * 6.28
        });
      }
    },

    flashScreen(alpha = 0.85) {
      const fl = document.getElementById("gf710-flash");
      if (!fl) return;
      fl.style.transition = "none";
      fl.style.opacity = String(alpha);
      requestAnimationFrame(() => {
        fl.style.transition = "opacity 0.7s ease-out";
        fl.style.opacity = "0";
      });
    },

    spawnFirework(nx, ny, count = 36) {
      const cols = ["#ffe066", "#63e6be", "#ff9be2", "#7ce0ff", "#ffd24c", "#ffffff"];
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.2;
        const sp = 60 + Math.random() * 170;
        this.bursts.push({
          x: nx, y: ny,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 25,
          col: cols[i % cols.length],
          t: 0, dur: 0.9 + Math.random() * 0.65,
          sz: 2.5 + Math.random() * 3.5
        });
      }
    },

    open() {
      this.initDOM();
      this.isOpen = true;
      // Keep hidden #grand-finale flag synced so Sound.startMusic plays track 9 (ending hymn!)
      const legacy = document.getElementById("grand-finale");
      if (legacy) { legacy.hidden = false; legacy.style.opacity = "0"; legacy.style.pointerEvents = "none"; }

      const sec = document.getElementById("grand-finale-710");
      sec.hidden = false;

      // Compute Leo's real adventure totals!
      const st = Storage.load();
      const totalStars = Object.values(st.starsByWorld || {}).reduce((a, b) => a + (Number(b) || 0), 0);
      const totalCoins = Object.values(st.coinsByWorld || {}).reduce((a, b) => a + (Number(b) || 0), 0);
      document.getElementById("gf710-stats-pill").textContent = "★ " + Math.max(totalStars, 6) + " ESTRELLAS · ◆ " + totalCoins + " MONEDAS";

      Sound.init?.();
      Sound.startMusic?.();
      this.setAct(0);
      this.lastTs = performance.now();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const tick = (now) => {
        if (!this.isOpen) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
        this.lastTs = now;
        this.renderFrame(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },

    setAct(idx) {
      this.act = Math.max(0, Math.min(3, idx));
      this.actTime = 0;
      const cfg = this.ACTS[this.act];

      document.getElementById("gf710-img-1").classList.toggle("active", this.act === 0);
      document.getElementById("gf710-img-2").classList.toggle("active", this.act === 1 || this.act === 2);
      document.getElementById("gf710-img-4").classList.toggle("active", this.act === 3);

      document.querySelectorAll("#gf710-steps .gf710-step-pill").forEach(el => {
        el.classList.toggle("active", Number(el.dataset.act) === this.act);
      });

      document.getElementById("gf710-speaker-name").textContent = cfg.speaker;
      document.getElementById("gf710-sub-badge").textContent = cfg.badge;
      document.getElementById("gf710-dialog-text").textContent = cfg.text;

      cfg.portraits.forEach((key, i) => {
        const cv = document.getElementById("gf710-av-" + (i + 1));
        if (cv) HD.portrait(cv, key);
      });

      document.getElementById("gf710-chest-box").hidden = (this.act !== 2);
      document.getElementById("gf710-next-btn").hidden = (this.act >= 2);
      document.getElementById("gf710-replay-btn").hidden = (this.act !== 3);
      document.getElementById("gf710-finish-btn").hidden = (this.act !== 3);

      this.flashScreen(this.act === 3 ? 0.92 : 0.42);
      if (this.act === 0) {
        [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => Sound.tone?.(n, 0.28, "triangle", 0.05), i * 110));
      } else if (this.act === 1) {
        [587, 740, 880].forEach((n, i) => setTimeout(() => Sound.tone?.(n, 0.26, "sine", 0.045), i * 120));
      } else if (this.act === 3) {
        const cv = document.getElementById("gf710-fx-canvas");
        if (cv) {
          this.spawnFirework(cv.width * 0.25, cv.height * 0.28, 42);
          this.spawnFirework(cv.width * 0.75, cv.height * 0.26, 42);
          this.spawnFirework(cv.width * 0.50, cv.height * 0.20, 52);
        }
        [523, 659, 784, 1047, 1319, 1568].forEach((n, i) => setTimeout(() => Sound.tone?.(n, 0.36, "sine", 0.06), i * 95));
      }
    },

    nextAct() {
      if (this.act < 3) this.setAct(this.act + 1);
    },

    openSecretChest() {
      Sound.victory?.();
      this.setAct(3);
    },

    close() {
      this.isOpen = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      document.getElementById("grand-finale-710").hidden = true;
      const legacy = document.getElementById("grand-finale");
      if (legacy) { legacy.hidden = true; legacy.style.opacity = ""; legacy.style.pointerEvents = ""; }
      Game.running = false;
      Sound.stopMusic?.();
      SceneRouter.go("map");
    },

    renderFrame(dt) {
      this.actTime += dt;
      this.totalTime += dt;
      const cfg = this.ACTS[this.act];
      if (this.actTime >= cfg.autoAfter) {
        this.nextAct();
        return;
      }

      const cv = document.getElementById("gf710-fx-canvas");
      if (!cv) return;
      const r = cv.getBoundingClientRect();
      if (cv.width !== Math.round(r.width) || cv.height !== Math.round(r.height)) {
        cv.width = Math.max(320, Math.round(r.width));
        cv.height = Math.max(240, Math.round(r.height));
      }
      const ctx = cv.getContext("2d");
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);

      // 1. Gentle Magical Snowfall & Starlight across all 4 acts
      for (const s of this.snow) {
        s.y += s.vy * dt;
        s.x += s.vx * dt + Math.sin(this.totalTime * 1.4 + s.ph) * 0.0003;
        if (s.y > 1.04) { s.y = -0.04; s.x = Math.random(); }
        if (s.x < -0.02) s.x = 1.02; if (s.x > 1.02) s.x = -0.02;
        ctx.fillStyle = "rgba(255, 250, 235, 0.78)";
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Act I Special: 6 Glowing Number Gems spiraling into the Royal Star!
      if (this.act === 0) {
        const starX = w * 0.50, starY = h * 0.19;
        const nums = [
          ["2", "#63e6be"], ["5", "#ffd24c"], ["4", "#c084fc"],
          ["3", "#7ce0ff"], ["12", "#ff926b"], ["18", "#ff85d0"]
        ];
        const u = Math.min(1, this.actTime / 3.4);
        const ease = 1 - Math.pow(1 - u, 3);
        nums.forEach(([lbl, col], i) => {
          const startX = w * (0.22 + i * 0.112), startY = h * 0.76;
          const orbitAng = this.totalTime * 2.1 + i * (Math.PI * 2 / 6);
          const orbitR = (1 - ease) * 95 + 48 * Math.sin(u * Math.PI);
          const gx = startX + (starX - startX) * ease + Math.cos(orbitAng) * orbitR * (u < 0.92 ? 1 : 0);
          const gy = startY + (starY - startY) * ease + Math.sin(orbitAng) * orbitR * 0.55 * (u < 0.92 ? 1 : 0);
          if (u < 0.96) {
            HD.gem(ctx, gx - 12, gy - 12, lbl, col, 24);
            HD.sparkle(ctx, gx, gy, 5, this.totalTime * 6 + i);
          }
        });
        if (this.actTime > 3.2 && this.actTime < 3.35 && this.bursts.length < 10) {
          this.spawnFirework(starX, starY, 48);
        }
        // Pulsing Star Halo
        const pulse = 18 + Math.sin(this.totalTime * 4) * 5;
        HD.sparkle(ctx, starX, starY, pulse, this.totalTime * 3);
      }

      // 3. Act III Interactive Chest Canvas animation
      if (this.act === 2) {
        const ccv = document.getElementById("gf710-chest-canvas");
        if (ccv) {
          const cctx = ccv.getContext("2d");
          cctx.clearRect(0, 0, ccv.width, ccv.height);
          const bob = Math.sin(this.totalTime * 5) * 4;
          const glow = cctx.createRadialGradient(75, 62, 6, 75, 62, 58);
          glow.addColorStop(0, "rgba(255, 224, 110, 0.75)");
          glow.addColorStop(1, "rgba(255, 224, 110, 0)");
          cctx.fillStyle = glow;
          cctx.fillRect(0, 0, 150, 120);
          cctx.save();
          cctx.translate(75, 76 + bob);
          cctx.scale(2.1, 2.1);
          HD.chest(cctx, -14, -18, false);
          cctx.restore();
          HD.star(cctx, 75, 22 - bob * 0.5, 11);
        }
      }

      // 4. Act IV Periodic Celebratory Starbursts around the Christmas Tree!
      if (this.act === 3 && Math.random() < dt * 1.4) {
        this.spawnFirework(w * (0.18 + Math.random() * 0.64), h * (0.14 + Math.random() * 0.30), 22);
      }

      // 5. Render Firework Bursts
      this.bursts = this.bursts.filter(b => {
        b.t += dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 150 * dt;
        const k = 1 - b.t / b.dur;
        if (k <= 0) return false;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.fillStyle = b.col;
        ctx.fillRect(b.x - b.sz / 2, b.y - b.sz / 2, b.sz, b.sz);
        if (b.sz > 3.5) HD.sparkle(ctx, b.x, b.y, b.sz * 1.1, b.t * 12);
        ctx.restore();
        return true;
      });
    }
  };

  window.GrandFinale710 = GrandFinale710;

  // Hook HintPanel.open when all 6 worlds are completed (or when finishing World 6!)
  const prevHintOpen710 = HintPanel.open.bind(HintPanel);
  HintPanel.open = function(worldId) {
    const completed = (Storage.load().completedWorlds || []).map(Number);
    if (Number(worldId) === 6 || [1, 2, 3, 4, 5, 6].every(n => completed.includes(n))) {
      this.close();
      GrandFinale710.open();
      return;
    }
    return prevHintOpen710(worldId);
  };
})();
</script>
`;

const petAnimDataScript716 = `<script id="pet-anim-data-716">window.__PET_ANIM_716__={paloma:{src:"${b64PalomaAnim9f}",cellW:78,cellH:79,refIdleH:64,count:9},belcebu:{src:"${b64BelcebuAnim9f}",cellW:79,cellH:76,refIdleH:64,count:9}};</script>`;
outHtml = outHtml.replace("</body>", () => patch710 + "\n" + petAnimDataScript716 + "\n<script id=\"royal-shop-714\">\n" + royalShopCode714 + "\n</script>\n</body>");

writeUTF8(REPO_ROOT + '/index.html', outHtml);
writeUTF8(REPO_ROOT + '/index.html', outHtml);
writeUTF8(
  REPO_ROOT + '/index.html',
  outHtml.replace('const STORAGE_KEY = "leo_reino_reyes_w1_redesign_preview_v1";', 'const STORAGE_KEY = "leo_reino_reyes_production_v1";')
);

JSON.stringify({ ok: true, bytes: outHtml.length });
