const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import('Foundation');

function readUTF8(path) {
  return ObjC.unwrap($.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null));
}
function writeUTF8(path, content) {
  $(content).writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, null);
}

const allSpecsJson = readUTF8(REPO_ROOT + '/data/worlds_1_to_6_geometry.json');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Graybox Studio (Mundos 1–6) · Leo y el Reino de los Reyes</title>
  <style>
    :root {
      --bg: #0f1322; --panel: #181e36; --ink: #090b14;
      --gold: #ffd24c; --mint: #42c985; --cyan: #4dabf7;
      --violet: #c084fc; --coral: #f0645a; --cream: #fff6e3;
    }
    * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      background: var(--bg); color: var(--cream);
      font-family: system-ui, -apple-system, sans-serif; overflow: hidden;
    }
    #app { display: grid; grid-template-rows: auto 44px 1fr auto; width: 100vw; height: 100dvh; }
    header {
      background: var(--panel); border-bottom: 2px solid #2b355c;
      padding: 6px 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px;
    }
    .brand { display: flex; align-items: center; gap: 8px; font-weight: 800; flex-wrap: wrap; }
    .badge { background: var(--gold); color: var(--ink); padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 900; }
    .world-tabs { display: flex; gap: 4px; }
    .stats, .toggles { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .pill {
      background: #101528; border: 1px solid #33406e; padding: 3px 9px; border-radius: 999px;
      font-weight: 700; font-size: 11px; display: inline-flex; align-items: center; gap: 5px;
    }
    button.ui-btn {
      background: #253057; color: var(--cream); border: 1px solid #495c9c;
      border-radius: 6px; padding: 4px 8px; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    button.ui-btn.active { background: var(--gold); color: var(--ink); border-color: var(--gold); }
    #minimap-wrap { background: #0b0e1a; border-bottom: 1px solid #263054; position: relative; }
    #minimap { width: 100%; height: 100%; display: block; }
    #viewport { position: relative; width: 100%; height: 100%; overflow: hidden; }
    #game-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
    #toast {
      position: absolute; top: 12px; left: 50%; transform: translateX(-50%);
      background: rgba(16, 21, 40, 0.94); border: 2px solid var(--gold);
      padding: 7px 16px; border-radius: 10px; font-weight: 800; font-size: 13px;
      pointer-events: none; opacity: 0; transition: opacity 0.2s ease;
      box-shadow: 0 6px 18px rgba(0,0,0,0.45); text-align: center; max-width: 90vw;
    }
    #toast.show { opacity: 1; }
    #comp-dock {
      position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
      display: flex; flex-direction: column; gap: 6px; z-index: 10;
    }
    .comp-btn {
      width: 64px; height: 50px; border-radius: 10px; background: rgba(20, 26, 48, 0.92);
      border: 2px solid #41528c; color: var(--cream); font-weight: 800; font-size: 10px;
      display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer;
    }
    .comp-btn.locked { opacity: 0.35; filter: grayscale(1); }
    .comp-btn.hinted { border-color: var(--gold); box-shadow: 0 0 14px rgba(255, 210, 76, 0.8); transform: scale(1.06); }
    footer {
      background: var(--panel); border-top: 2px solid #2b355c;
      padding: 6px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 11px;
    }
    .touch-bar { display: flex; gap: 6px; align-items: center; }
    .pad-btn {
      min-width: 48px; height: 40px; border-radius: 8px; background: #27335c; border: 2px solid #5266ad;
      color: var(--cream); font-weight: 900; font-size: 13px; cursor: pointer; touch-action: none;
    }
    .pad-btn.action { background: #226b50; border-color: var(--mint); min-width: 92px; }
    .pad-btn.jump { background: #8a5a14; border-color: var(--gold); min-width: 68px; }
    #victory-modal {
      position: fixed; inset: 0; background: rgba(9, 11, 20, 0.84);
      display: none; align-items: center; justify-content: center; z-index: 50;
    }
    #victory-modal.open { display: flex; }
    .modal-card {
      background: var(--panel); border: 3px solid var(--gold); border-radius: 16px;
      padding: 24px 28px; max-width: 460px; text-align: center;
    }
  </style>
</head>
<body>
<div id="app">
  <header>
    <div class="brand">
      <span class="badge">GRAYBOX STUDIO</span>
      <div class="world-tabs" id="world-tabs">
        <button class="ui-btn active" data-w="1">M1</button>
        <button class="ui-btn" data-w="2">M2</button>
        <button class="ui-btn" data-w="3">M3</button>
        <button class="ui-btn" data-w="4">M4</button>
        <button class="ui-btn" data-w="5">M5</button>
        <button class="ui-btn" data-w="6">M6</button>
      </div>
      <span id="region-indicator">Mundo 1</span>
    </div>
    <div class="stats">
      <div class="pill">Objetivos: <span id="stat-obj">0/4</span></div>
      <div class="pill">⭐ <span id="stat-stars">0/4</span></div>
      <div class="pill">🪙 <span id="stat-coins">0</span></div>
      <div class="pill">❤️ <span id="stat-hp">5/5</span></div>
    </div>
    <div class="toggles">
      <button id="btn-guides" class="ui-btn active" type="button">[G] Guías</button>
      <button id="btn-reset" class="ui-btn" type="button">[R] Reiniciar</button>
    </div>
  </header>

  <div id="minimap-wrap"><canvas id="minimap"></canvas></div>

  <div id="viewport">
    <canvas id="game-canvas"></canvas>
    <div id="toast"></div>
    <div id="comp-dock">
      <button class="comp-btn locked" id="dock-paloma"><span>[1] PALOMA</span></button>
      <button class="comp-btn locked" id="dock-papa"><span>[2] PAPÁ</span></button>
      <button class="comp-btn locked" id="dock-adri"><span>[3] ADRI</span></button>
      <button class="comp-btn locked" id="dock-belcebu"><span>[4] BELCEBÚ</span></button>
    </div>
  </div>

  <footer>
    <div><b>WASD / Flechas</b> mover · <b>Espacio</b> saltar / planear (M4+) · <b>E / Enter</b> tomar, colocar, girar prisma o runa · <b>1–4</b> familia</div>
    <div class="touch-bar">
      <button class="pad-btn" id="t-left">◀</button>
      <button class="pad-btn" id="t-down">▼</button>
      <button class="pad-btn" id="t-up">▲</button>
      <button class="pad-btn" id="t-right">▶</button>
      <button class="pad-btn action" id="t-act">ACCIÓN [E]</button>
      <button class="pad-btn jump" id="t-jump">SALTO</button>
    </div>
  </footer>
</div>

<div id="victory-modal">
  <div class="modal-card">
    <div class="badge" style="display:inline-block;margin-bottom:8px;">¡MUNDO COMPLETADO!</div>
    <h2 id="victory-title" style="margin:6px 0 10px;">¡Santuario alcanzado!</h2>
    <p id="victory-summary" style="font-size:14px;line-height:1.5;opacity:0.9;"></p>
    <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;">
      <button class="ui-btn" onclick="Graybox.loadWorld(Graybox.wid)">Repetir</button>
      <button class="ui-btn active" onclick="Graybox.loadWorld(Math.min(6, Graybox.wid + 1))">Siguiente Mundo ▶</button>
    </div>
  </div>
</div>

<script>
const ALL_SPECS = ${allSpecsJson};

const SFX = {
  ctx: null,
  play(f1, f2, dur = 0.11, type = "triangle") {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === "suspended") this.ctx.resume();
      const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur);
    } catch (_) {}
  }
};

const Graybox = {
  cv: document.getElementById("game-canvas"), ctx: null,
  miniCv: document.getElementById("minimap"), miniCtx: null,
  wid: 1, viewW: 640, viewH: 380, cameraX: 0, cameraY: 0,
  showGuides: true,
  keys: { left: false, right: false, up: false, down: false, jump: false },
  prevJump: false, lv: null, p: null, flags: {}, unlockedTeam: new Set(),
  secret: null, particles: [], toastTimer: null,
  accumulator: 0, lastTime: 0, worldTime: 0, won: false,

  init() {
    this.ctx = this.cv.getContext("2d");
    this.miniCtx = this.miniCv.getContext("2d");
    window.addEventListener("resize", () => this.resize());
    this.resize();
    this.bindInputs();
    this.loadWorld(1);
    this.lastTime = performance.now();
    requestAnimationFrame(t => this.loop(t));
  },

  resize() {
    const r = this.cv.getBoundingClientRect();
    this.viewH = 380;
    this.viewW = Math.max(380, Math.round(this.viewH * (r.width / Math.max(1, r.height))));
    this.cv.width = this.viewW * 2; this.cv.height = this.viewH * 2;
    const mr = this.miniCv.getBoundingClientRect();
    this.miniCv.width = Math.max(300, Math.round(mr.width * 2));
    this.miniCv.height = Math.max(60, Math.round(mr.height * 2));
  },

  loadWorld(wid) {
    this.wid = wid;
    document.querySelectorAll("#world-tabs button").forEach(b => b.classList.toggle("active", Number(b.dataset.w) === wid));
    document.getElementById("victory-modal").classList.remove("open");
    this.won = false;
    this.lv = JSON.parse(JSON.stringify(ALL_SPECS[wid]));
    (this.lv.crates || []).forEach(c => { c.vx = 0; c.vy = 0; c.latched = false; });
    (this.lv.plates || []).forEach(p => { p.pressed = false; });
    (this.lv.carryItems || []).forEach(i => { i.w = 20; i.h = 20; i.vx = 0; i.vy = 0; i.carried = false; i.placed = false; i.hiddenBuried = !!i.buried; });
    (this.lv.altars || []).forEach(a => { a.solved = false; });
    (this.lv.mirrors || []).forEach(m => { m.solved = false; });
    if (this.lv.memoryGroup) { this.lv.memoryGroup.progress = 0; this.lv.memoryGroup.switches.forEach(s => s.lit = false); }
    this.lv.coins.forEach(c => { c.taken = false; });
    this.lv.stars.forEach(s => { s.taken = false; });
    this.lv.hearts.forEach(h => { h.taken = false; });
    this.lv.checkpoints.forEach(c => { c.active = false; });
    this.lv.signs.forEach(s => { s._shown = false; });
    this.lv.chest.opened = false;
    this.lv.enemies.forEach(e => { e.hp = e.type === "armored" || e.type === "guardian" ? 2 : 1; e.stunTimer = 0; });
    this.flags = {};
    this.unlockedTeam = wid >= 2 ? new Set(["paloma", "papa", "adri", "belcebu"]) : new Set();
    this.secret = { ...this.lv.secretRoom, base: this.lv.width + 1800, inside: false, built: false, claimed: false };
    this.p = {
      x: 64, y: this.lv.groundY - 44, w: 26, h: 44, baseH: 44,
      vx: 0, vy: 0, facingLeft: false, onGround: false, onLadder: false,
      coyoteTimer: 0, jumpBuffer: 0, jumpsLeft: 2,
      jumpCutApplied: false, manualJump: false, carryingItem: null,
      spawnX: 64, spawnY: this.lv.groundY - 44,
      coins: 0, stars: 0, hp: 5, invuln: 0, squashX: 1, squashY: 1
    };
    this.cameraX = 0; this.cameraY = 0;
    this.syncHUD();
    this.toast(\`Mundo \${wid}: \${this.lv.name}\`);
  },

  toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg; el.classList.add("show");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  },

  bindInputs() {
    window.addEventListener("keydown", e => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") this.keys.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.keys.right = true;
      if (e.code === "ArrowUp" || e.code === "KeyW") this.keys.up = true;
      if (e.code === "ArrowDown" || e.code === "KeyS") this.keys.down = true;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); this.keys.jump = true; }
      if (!e.repeat) {
        if (e.code === "KeyE" || e.code === "KeyF" || e.code === "Enter") { e.preventDefault(); this.contextAction(); }
        if (e.code === "Digit1") this.triggerCompanion("paloma");
        if (e.code === "Digit2") this.triggerCompanion("papa");
        if (e.code === "Digit3") this.triggerCompanion("adri");
        if (e.code === "Digit4") this.triggerCompanion("belcebu");
        if (e.code === "KeyG") { this.showGuides = !this.showGuides; document.getElementById("btn-guides").classList.toggle("active", this.showGuides); }
        if (e.code === "KeyR") this.loadWorld(this.wid);
      }
    });
    window.addEventListener("keyup", e => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") this.keys.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") this.keys.right = false;
      if (e.code === "ArrowUp" || e.code === "KeyW") this.keys.up = false;
      if (e.code === "ArrowDown" || e.code === "KeyS") this.keys.down = false;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") this.keys.jump = false;
    });
    document.querySelectorAll("#world-tabs button").forEach(b => b.onclick = () => this.loadWorld(Number(b.dataset.w)));
    document.getElementById("btn-guides").onclick = () => { this.showGuides = !this.showGuides; document.getElementById("btn-guides").classList.toggle("active", this.showGuides); };
    document.getElementById("btn-reset").onclick = () => this.loadWorld(this.wid);
    const bindPad = (id, key) => {
      const b = document.getElementById(id);
      b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); this.keys[key] = true; };
      b.onpointerup = b.onpointercancel = () => { this.keys[key] = false; };
    };
    bindPad("t-left", "left"); bindPad("t-right", "right"); bindPad("t-up", "up"); bindPad("t-down", "down"); bindPad("t-jump", "jump");
    document.getElementById("t-act").onpointerdown = e => { e.preventDefault(); this.contextAction(); };
    ["paloma", "papa", "adri", "belcebu"].forEach(c => document.getElementById("dock-" + c).onclick = () => this.triggerCompanion(c));
  },

  aabb(x1, y1, w1, h1, x2, y2, w2, h2) { return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2; },

  nearbyChallenge() {
    const p = this.p, lv = this.lv, cx = p.x + p.w / 2;
    if (this.secret.inside) return null;
    const br = lv.bridges.find(b => !b.built && Math.abs(cx - b.promptX) < 92 && Math.abs(p.y + p.h - b.y) < 65);
    if (br) return { comp: "papa" };
    const dig = lv.buriedSpots.find(d => !d.dug && Math.abs(cx - d.x) < 120 && Math.abs(p.y + p.h - d.y) < 65);
    if (dig) return { comp: "paloma" };
    const tun = lv.tunnels.find(t => !t.completed && Math.abs(cx - t.x) < 92 && Math.abs(p.y + p.h - t.y) < 65);
    if (tun) return { comp: "belcebu" };
    const inv = lv.platforms.find(pl => pl.invisible && Math.abs(cx - (pl.x + pl.w / 2)) < 200 && Math.abs(p.y + p.h - pl.y) < 110);
    if (inv) return { comp: "adri" };
    return null;
  },

  triggerCompanion(comp) {
    if (!this.unlockedTeam.has(comp)) {
      const ch = this.nearbyChallenge();
      if (ch && ch.comp === comp) this.unlockedTeam.add(comp); else return;
    }
    const p = this.p, lv = this.lv, cx = p.x + p.w / 2;
    if (comp === "papa") {
      const br = lv.bridges.find(b => !b.built && Math.abs(cx - b.promptX) < 95 && Math.abs(p.y + p.h - b.y) < 65);
      if (br) { br.built = true; const pl = lv.platforms.find(q => q.id === br.platformId); if (pl) pl.active = true; this.flags[br.id] = true; SFX.play(392, 784, 0.2, "square"); this.toast("¡Puente construido por Papá!"); }
    } else if (comp === "paloma") {
      const dig = lv.buriedSpots.find(d => !d.dug && Math.abs(cx - d.x) < 125 && Math.abs(p.y + p.h - d.y) < 65);
      if (dig) { dig.dug = true; const it = lv.carryItems.find(i => i.id === dig.spawnsItemId); if (it) { it.hiddenBuried = false; it.y = dig.y - 28; it.vy = -205; } SFX.play(523, 1046, 0.2); this.toast("¡Paloma desenterró el número!"); }
    } else if (comp === "adri") {
      const inv = lv.platforms.find(pl => pl.invisible && Math.abs(cx - (pl.x + pl.w / 2)) < 220 && Math.abs(p.y + p.h - pl.y) < 110);
      if (inv) { lv.platforms.forEach(q => { if (q.invisible && Math.abs(q.x - inv.x) < 240 && Math.abs(q.y - inv.y) < 125) q.invisible = false; }); SFX.play(587, 1174, 0.2, "sine"); this.toast("¡Adri reveló el camino mágico!"); }
    } else if (comp === "belcebu") {
      const tun = lv.tunnels.find(t => !t.completed && Math.abs(cx - t.x) < 95 && Math.abs(p.y + p.h - t.y) < 65);
      if (tun) { tun.completed = true; const g = lv.gates.find(gt => gt.id === tun.opensGate); if (g) g.open = true; this.flags[tun.id] = true; SFX.play(440, 880, 0.2, "sawtooth"); this.toast("¡Belcebú cruzó el túnel y abrió la puerta!"); }
    }
  },

  evalContext() {
    const p = this.p, lv = this.lv, cx = p.x + p.w / 2, cy = p.y + p.h / 2, s = this.secret;
    if (!p.carryingItem) {
      const sx = s.inside ? s.base + 85 : s.x, sy = s.inside ? lv.groundY : s.y;
      if (Math.abs(cx - sx) < 44 && Math.abs(p.y + p.h - sy) < 32) return { type: s.inside ? "secret_exit" : "secret_enter", label: s.inside ? "SALIR [E]" : "CUEVA [E]" };
    }
    if (p.carryingItem) {
      const a = lv.altars.find(q => !q.solved && Math.abs(cx - (q.x + q.w / 2)) < 48 && Math.abs(cy - q.y) < 56);
      if (a) return { type: "place", target: a, label: \`COLOCAR EN \${a.label}\` };
    }
    if (!p.carryingItem && !s.inside) {
      const it = lv.carryItems.find(i => !i.placed && !i.hiddenBuried && Math.abs(cx - (i.x + 10)) < 42 && Math.abs(cy - (i.y + 10)) < 48);
      if (it) return { type: "pickup", target: it, label: \`TOMAR [\${it.label}]\` };
      const m = (lv.mirrors || []).find(q => Math.abs(cx - q.x) < 46 && Math.abs(cy - (q.y - 16)) < 48);
      if (m) return { type: "mirror", target: m, label: \`GIRAR PRISMA (\${m.state})\` };
      if (lv.memoryGroup && !this.flags[lv.memoryGroup.flagId]) {
        const sw = lv.memoryGroup.switches.find(q => !q.lit && Math.abs(cx - q.x) < 38 && Math.abs(cy - (q.y - 14)) < 44);
        if (sw) return { type: "rune", target: sw, label: \`RUNA [\${sw.label}]\` };
      }
    }
    if (p.carryingItem) return { type: "drop", label: "SOLTAR [E]" };
    return null;
  },

  contextAction() {
    const act = this.evalContext(), p = this.p, lv = this.lv, s = this.secret;
    if (!act) {
      const ch = this.nearbyChallenge();
      if (ch) { this.unlockedTeam.add(ch.comp); this.triggerCompanion(ch.comp); }
      return;
    }
    if (act.type === "secret_enter") {
      s.returnX = p.x; s.returnY = p.y; s.inside = true;
      if (!s.built) {
        s.built = true; const gy = lv.groundY;
        lv.platforms.push({ id: "sec_fl", x: s.base, y: gy, w: s.width, h: 55, active: true }, { id: "sec_1", x: s.base + 280, y: gy - 48, w: 130, h: 18, active: true }, { id: "sec_2", x: s.base + 480, y: gy - 96, w: 160, h: 18, active: true });
      }
      p.x = s.base + 90; p.y = lv.groundY - p.h; p.vx = p.vy = 0; return;
    }
    if (act.type === "secret_exit") { s.inside = false; p.x = s.returnX; p.y = s.returnY; p.vx = p.vy = 0; return; }
    if (act.type === "pickup") { act.target.carried = true; p.carryingItem = act.target; SFX.play(660, 990, 0.1); }
    else if (act.type === "drop") { const it = p.carryingItem; it.carried = false; it.x = p.x + 20; it.y = p.y + 12; it.vy = -60; p.carryingItem = null; }
    else if (act.type === "place") {
      const a = act.target, it = p.carryingItem;
      if (a.accepts === it.id) {
        it.carried = false; it.placed = true; it.x = a.x + 9; it.y = a.y - 20; p.carryingItem = null;
        a.solved = true; this.flags[a.id] = true;
        if (a.opensGate) { const g = lv.gates.find(gt => gt.id === a.opensGate); if (g) g.open = true; }
        SFX.play(523, 1046, 0.25, "square"); this.toast(\`¡\${a.label} resuelto! Se abre el camino.\`);
      } else this.toast(\`Este pedestal pide \${a.label}\`);
    } else if (act.type === "mirror") {
      const m = act.target;
      m.state = (m.state + 1) % 4;
      if (m.state === m.targetState) {
        m.solved = true; this.flags[m.id] = true;
        if (m.opensGate) { const g = lv.gates.find(gt => gt.id === m.opensGate); if (g) g.open = true; }
        SFX.play(523, 1046, 0.25); this.toast(\`¡Prisma alineado en \${m.state}!\`);
      } else { m.solved = false; SFX.play(440, 520, 0.08); }
    } else if (act.type === "rune") {
      const mg = lv.memoryGroup, sw = act.target;
      if (sw.id === mg.order[mg.progress]) {
        sw.lit = true; mg.progress++; SFX.play(587, 880, 0.12);
        if (mg.progress >= mg.order.length) {
          this.flags[mg.flagId] = true;
          if (mg.opensGate) { const g = lv.gates.find(gt => gt.id === mg.opensGate); if (g) g.open = true; }
          this.toast("¡Secuencia de runas completada!");
        }
      } else { mg.progress = 0; mg.switches.forEach(q => q.lit = false); this.toast("Orden reiniciado: " + mg.promptLabel); }
    }
  },

  syncHUD() {
    const lv = this.lv, p = this.p;
    const req = lv.portal.requiredFlags;
    const done = req.filter(f => !!this.flags[f]).length;
    document.getElementById("stat-obj").textContent = \`\${done}/\${req.length}\`;
    document.getElementById("stat-stars").textContent = \`\${p.stars}/\${lv.stars.length}\`;
    document.getElementById("stat-coins").textContent = p.coins;
    document.getElementById("stat-hp").textContent = \`\${p.hp}/5\`;
    const ch = this.nearbyChallenge();
    if (ch && !this.unlockedTeam.has(ch.comp)) this.unlockedTeam.add(ch.comp);
    ["paloma", "papa", "adri", "belcebu"].forEach(c => {
      const btn = document.getElementById("dock-" + c);
      btn.classList.toggle("locked", !this.unlockedTeam.has(c));
      btn.classList.toggle("hinted", ch?.comp === c);
    });
    const act = this.evalContext();
    document.getElementById("t-act").textContent = act ? act.label : (ch ? \`LLAMAR \${ch.comp.toUpperCase()}\` : "ACCIÓN [E]");
  },

  update(dt) {
    if (this.won) return;
    this.worldTime += dt;
    const p = this.p, lv = this.lv, s = this.secret;
    lv.platforms.forEach(pl => {
      pl.dx = 0;
      if (pl.active && pl.moving && pl.baseX !== undefined) {
        const prev = pl.x; pl.x = pl.baseX + Math.sin(this.worldTime * pl.speed) * pl.range; pl.dx = pl.x - prev;
      }
    });

    const touchingLadder = lv.ladders.find(ld => Math.abs((p.x + p.w / 2) - (ld.x + 10)) < 22 && (p.y + p.h) >= ld.y - 4 && p.y <= ld.y + ld.h);
    p.onLadder = !!(touchingLadder && (p.y + p.h > touchingLadder.y + 5 || this.keys.down) && (this.keys.up || this.keys.down || this.keys.jump || p.onLadder) && (!(this.keys.left || this.keys.right) || this.keys.up || this.keys.down || this.keys.jump));

    const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const maxSpeed = this.keys.down && p.onGround && !p.onLadder ? 80 : (p.carryingItem ? 172 : 202);
    p.h = (this.keys.down && p.onGround && !p.onLadder) ? 26 : 44;
    const targetVx = moveDir * maxSpeed;
    const accel = p.onGround ? (moveDir !== 0 ? 1620 : 1920) : 1220;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
    if (moveDir === 0 && !p.onGround) p.vx *= 0.85;
    if (moveDir < 0) p.facingLeft = true;
    if (moveDir > 0) p.facingLeft = false;

    const jumpJustPressed = this.keys.jump && !this.prevJump;
    this.prevJump = this.keys.jump;
    if (jumpJustPressed) p.jumpBuffer = 0.10; else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
    if (p.onGround) { p.coyoteTimer = 0.10; p.manualJump = false; p.jumpsLeft = 2; } else if (p.coyoteTimer > 0) p.coyoteTimer -= dt;

    if (p.onLadder && touchingLadder) {
      p.x = touchingLadder.x + 10 - p.w / 2; p.vx = 0;
      p.vy = this.keys.down ? 115 : (this.keys.jump || this.keys.up) ? -125 : 0;
      if (this.keys.down && p.y + p.h >= touchingLadder.y + touchingLadder.h) { p.y = touchingLadder.y + touchingLadder.h - p.h; p.vy = 0; p.onLadder = false; }
      if (p.y + p.h <= touchingLadder.y + 4 && (this.keys.jump || this.keys.up)) { p.y = touchingLadder.y - p.h; p.vy = 0; p.onGround = true; p.onLadder = false; }
    } else {
      const baseV = this.wid >= 5 ? -395 : -378;
      if (p.jumpBuffer > 0) {
        if (p.coyoteTimer > 0) { p.vy = baseV; p.onGround = false; p.coyoteTimer = 0; p.jumpBuffer = 0; p.jumpsLeft = 1; p.jumpCutApplied = false; p.manualJump = true; SFX.play(290, 560, 0.12, "square"); }
        else if (p.jumpsLeft > 0) { p.vy = baseV * 0.91; p.jumpsLeft = 0; p.jumpBuffer = 0; p.jumpCutApplied = false; p.manualJump = true; SFX.play(360, 680, 0.12, "square"); }
      }
      if (!this.keys.jump && p.vy < 0 && !p.jumpCutApplied && p.manualJump && !p.onLadder) { p.vy *= 0.45; p.jumpCutApplied = true; }
      const gliding = this.wid >= 4 && this.keys.jump && p.vy > 45 && !p.onGround;
      p.vy = Math.min(gliding ? 135 : 540, p.vy + (gliding ? 320 : 940) * dt);
    }

    p.x += p.vx * dt;
    lv.platforms.forEach(pl => {
      if (!pl.solidBlock || !pl.active) return;
      if (this.aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) { p.x = p.vx > 0 ? pl.x - p.w : pl.x + pl.w; p.vx = 0; }
    });
    lv.gates.forEach(gt => {
      if (!gt.open && this.aabb(p.x, p.y, p.w, p.h, gt.x, gt.y, gt.w, gt.h)) { p.x = (p.x + p.w / 2 < gt.x + gt.w / 2) ? gt.x - p.w : gt.x + gt.w; p.vx = 0; }
    });
    (lv.crates || []).forEach(cr => {
      if (!cr.latched && this.aabb(p.x, p.y + 4, p.w, p.h - 6, cr.x, cr.y, cr.w, cr.h)) {
        if (p.vx > 0 && p.x < cr.x) { cr.x = Math.min(cr.maxX ?? lv.width, cr.x + 95 * dt); p.x = cr.x - p.w; }
        else if (p.vx < 0 && p.x > cr.x) { cr.x = Math.max(cr.minX ?? 0, cr.x - 95 * dt); p.x = cr.x + cr.w; }
      }
    });

    const prevBottom = p.y + p.h;
    p.y += p.vy * dt; p.onGround = false;
    for (const pl of lv.platforms) {
      if (!pl.active || pl.invisible) continue;
      if (pl.solidBlock) {
        if (this.aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
          if (p.vy >= 0 && prevBottom <= pl.y + 8) { p.y = pl.y - p.h; p.vy = 0; p.onGround = true; }
          else if (p.vy < 0) { p.y = pl.y + pl.h; p.vy = 0; }
        }
        continue;
      }
      if (p.x + p.w - 4 <= pl.x || p.x + 4 >= pl.x + pl.w) continue;
      if (p.onLadder && touchingLadder && this.keys.down && pl.y >= touchingLadder.y - 5 && pl.y < touchingLadder.y + touchingLadder.h - 5) continue;
      if (p.vy >= 0 && prevBottom <= pl.y + 11 && (p.y + p.h) >= pl.y) {
        p.y = pl.y - p.h; p.vy = 0; p.onGround = true; if (pl.dx) p.x += pl.dx; break;
      }
    }

    (lv.crates || []).forEach(cr => {
      if ((p.x + p.w - 3 > cr.x) && (p.x + 3 < cr.x + cr.w) && p.vy >= 0 && prevBottom <= cr.y + 9 && (p.y + p.h) >= cr.y) { p.y = cr.y - p.h; p.vy = 0; p.onGround = true; }
    });
    (lv.plates || []).forEach(plate => {
      const was = plate.pressed;
      plate.pressed = lv.crates.some(cr => Math.abs((cr.x + cr.w / 2) - (plate.x + plate.w / 2)) < 22 && Math.abs((cr.y + cr.h) - (plate.y + 6)) < 14);
      if (plate.pressed && !was) {
        const box = lv.crates.find(cr => Math.abs((cr.x + cr.w / 2) - (plate.x + plate.w / 2)) < 22);
        if (box) { box.x = plate.x + 5; box.latched = true; }
        const g = lv.gates.find(gt => gt.id === plate.opensGate); if (g) g.open = true;
      }
    });
    (lv.carryItems || []).forEach(it => {
      if (it.hiddenBuried || it.placed) return;
      if (it.carried && p.carryingItem === it) { it.x = p.x + 10; it.y = p.y - 14; it.vy = 0; }
      else {
        it.vy = Math.min(420, (it.vy || 0) + 820 * dt); it.y += it.vy * dt;
        for (const pl of lv.platforms) {
          if (!pl.active || pl.solidBlock || pl.invisible) continue;
          if (it.x + 18 > pl.x && it.x < pl.x + pl.w && it.y + 20 >= pl.y && it.y + 20 <= pl.y + 16 && it.vy >= 0) { it.y = pl.y - 20; it.vy = 0; }
        }
      }
    });

    if (p.y > lv.deathY) { p.x = p.spawnX; p.y = p.spawnY - 10; p.vx = 0; p.vy = -110; p.hp = 5; }
    lv.springs.forEach(sp => {
      if (this.aabb(p.x, p.y, p.w, p.h, sp.x, sp.y - 4, sp.w, sp.h + 4) && p.vy >= 0) { p.vy = -Math.abs(sp.power); p.onGround = false; p.jumpsLeft = 1; SFX.play(260, 720, 0.16); }
    });
    lv.coins.forEach(c => { if (!c.taken && this.aabb(p.x, p.y, p.w, p.h, c.x - 9, c.y - 9, 18, 18)) { c.taken = true; p.coins++; } });
    lv.stars.forEach(st => { if (!st.taken && this.aabb(p.x, p.y, p.w, p.h, st.x - 12, st.y - 12, 24, 24)) { st.taken = true; p.stars++; SFX.play(523, 1046, 0.2); } });
    lv.checkpoints.forEach(cp => { if (!cp.active && Math.abs((p.x + 13) - cp.x) < 28 && Math.abs(p.y + p.h - cp.y) < 55) { cp.active = true; p.spawnX = cp.x - 12; p.spawnY = cp.y - 48; } });

    const portalReady = lv.portal.requiredFlags.every(f => !!this.flags[f]);
    if (!s.inside && portalReady && this.aabb(p.x, p.y, p.w, p.h, lv.portal.x - 14, lv.portal.y, lv.portal.w + 20, lv.portal.h)) {
      this.won = true;
      document.getElementById("victory-title").textContent = \`¡Mundo \${this.wid}: \${lv.name} superado!\`;
      document.getElementById("victory-summary").textContent = \`Estrellas opcionales: \${p.stars}/\${lv.stars.length} · Monedas: \${p.coins}\`;
      document.getElementById("victory-modal").classList.add("open");
    }

    if (s.inside) {
      this.cameraX = Math.max(s.base, Math.min(s.base + s.width - this.viewW, p.x - this.viewW * 0.36));
      this.cameraY = 0;
    } else {
      const tc = Math.max(0, Math.min(lv.width - this.viewW, p.x - this.viewW * 0.36 + (p.facingLeft ? -35 : 55)));
      this.cameraX += (tc - this.cameraX) * Math.min(1, dt * 7.5);
      const sy = p.y + p.h / 2 + 40 - this.cameraY;
      let ty = this.cameraY;
      if (sy < this.viewH * 0.34) ty += sy - this.viewH * 0.34;
      else if (sy > this.viewH * 0.68) ty += sy - this.viewH * 0.68;
      this.cameraY += (Math.max(lv.verticalTop, Math.min(lv.cameraBottom, ty)) - this.cameraY) * Math.min(1, dt * 8);
      const reg = lv.regions.find(r => p.x >= r.x1 && p.x < r.x2) || lv.regions[lv.regions.length - 1];
      document.getElementById("region-indicator").textContent = \`\${reg.name} — \${reg.kishotenketsu || reg.emotion || ""}\`;
    }
    this.syncHUD();
  },

  render() {
    const ctx = this.ctx, lv = this.lv, p = this.p, w = this.viewW, h = this.viewH;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = "#11172b"; ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-Math.round(this.cameraX), 40 - Math.round(this.cameraY));

    if (!this.secret.inside) {
      lv.regions.forEach(r => {
        ctx.fillStyle = r.tint || "rgba(255,255,255,0.03)";
        ctx.fillRect(r.x1, -550, r.x2 - r.x1, 1100);
        ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(r.x1, -550); ctx.lineTo(r.x1, 550); ctx.stroke(); ctx.setLineDash([]);
      });
    }

    lv.platforms.forEach(pl => {
      if (pl.invisible) { ctx.strokeStyle = "#c084fc"; ctx.setLineDash([4, 4]); ctx.strokeRect(pl.x, pl.y, pl.w, pl.h); ctx.setLineDash([]); return; }
      if (!pl.active) { ctx.strokeStyle = "#4dabf7"; ctx.setLineDash([5, 5]); ctx.strokeRect(pl.x, pl.y, pl.w, 16); ctx.setLineDash([]); return; }
      ctx.fillStyle = pl.solidBlock ? "#2d3554" : "#30496e"; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = pl.solidBlock ? "#64748b" : "#42c985"; ctx.fillRect(pl.x, pl.y, pl.w, 4);
    });
    lv.bridges.forEach(br => { if (br.built) { ctx.fillStyle = "#9c6631"; ctx.fillRect(br.x, br.y, br.w, 14); } });
    lv.ladders.forEach(ld => { ctx.fillStyle = "rgba(234,179,8,0.45)"; ctx.fillRect(ld.x, ld.y, 20, ld.h); });
    lv.gates.forEach(gt => { if (!gt.open) { ctx.fillStyle = "#991b1b"; ctx.fillRect(gt.x, gt.y, gt.w, gt.h); } });
    (lv.crates || []).forEach(cr => { ctx.fillStyle = "#d97706"; ctx.fillRect(cr.x, cr.y, cr.w, cr.h); });
    (lv.plates || []).forEach(pl => { ctx.fillStyle = pl.pressed ? "#42c985" : "#f0645a"; ctx.fillRect(pl.x, pl.y, pl.w, pl.h); });
    lv.springs.forEach(sp => { ctx.fillStyle = "#fde047"; ctx.fillRect(sp.x, sp.y, sp.w, sp.h); });
    ctx.textAlign = "center"; ctx.font = "bold 10px system-ui";
    (lv.altars || []).forEach(a => { ctx.fillStyle = a.solved ? "#15803d" : "#4c1d95"; ctx.fillRect(a.x, a.y, a.w, a.h); ctx.fillStyle = "#fff"; ctx.fillText(a.label, a.x + 19, a.y - 4); });
    (lv.mirrors || []).forEach(m => { ctx.fillStyle = m.solved ? "#42c985" : "#38bdf8"; ctx.fillRect(m.x - 10, m.y - 28, 20, 28); ctx.fillStyle = "#fff"; ctx.fillText((m.promptLabel || "") + " [" + m.state + "]", m.x, m.y - 34); });
    if (lv.memoryGroup) lv.memoryGroup.switches.forEach(sw => { ctx.fillStyle = sw.lit ? "#42c985" : "#a855f7"; ctx.fillRect(sw.x - 12, sw.y - 26, 24, 26); ctx.fillStyle = "#fff"; ctx.fillText(sw.label, sw.x, sw.y - 10); });
    (lv.carryItems || []).forEach(it => { if (!it.hiddenBuried) { ctx.fillStyle = it.color; ctx.fillRect(it.x, it.y, 20, 20); ctx.fillStyle = "#090b14"; ctx.fillText(it.label, it.x + 10, it.y + 14); } });
    lv.coins.forEach(c => { if (!c.taken) { ctx.fillStyle = "#ffd24c"; ctx.beginPath(); ctx.arc(c.x, c.y, 4.5, 0, 7); ctx.fill(); } });
    lv.stars.forEach(st => { if (!st.taken) { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(st.x, st.y, 9, 0, 7); ctx.fill(); } });
    const portalReady = lv.portal.requiredFlags.every(f => !!this.flags[f]);
    ctx.fillStyle = portalReady ? "#42c985" : "#475569"; ctx.fillRect(lv.portal.x, lv.portal.y, lv.portal.w, lv.portal.h);
    ctx.fillStyle = "#f8fafc"; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.restore();

    // Minimap
    const mc = this.miniCtx, mw = this.miniCv.width, mh = this.miniCv.height, sx = mw / lv.width;
    mc.clearRect(0, 0, mw, mh);
    const mapY = y => ((y + 420) / 880) * mh;
    lv.platforms.forEach(pl => { if (pl.solidBlock && pl.h > 150) return; mc.fillStyle = pl.invisible ? "#c084fc" : "#42c985"; mc.fillRect(pl.x * sx, mapY(pl.y), Math.max(2, pl.w * sx), 3); });
    mc.fillStyle = "#fff"; mc.fillRect(p.x * sx - 3, mapY(p.y) - 4, 6, 8);
  },

  loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
    this.lastTime = now; this.accumulator += dt;
    while (this.accumulator >= 1 / 120) { this.accumulator -= 1 / 120; this.update(1 / 120); }
    this.render();
    requestAnimationFrame(t => this.loop(t));
  }
};
Graybox.init();
<\/script>
</body>
</html>`;

writeUTF8(REPO_ROOT + '/graybox_6_mundos.html', html);
writeUTF8(REPO_ROOT + '/graybox_6_mundos.html', html);
JSON.stringify({ ok: true });
