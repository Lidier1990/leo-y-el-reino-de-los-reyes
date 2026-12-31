const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import('Foundation');

function readJSON(path) {
  const s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
  return JSON.parse(ObjC.unwrap(s));
}

const allWorlds = readJSON(REPO_ROOT + '/data/worlds_1_to_6_geometry.json');

function cloneWorld(wid, opts = {}) {
  const lv = JSON.parse(JSON.stringify(allWorlds[wid]));
  const doubleJump = opts.doubleJump !== undefined ? opts.doubleJump : true;
  const glide = opts.glide !== undefined ? opts.glide : (wid >= 4);
  const powerJump = opts.powerJump !== undefined ? opts.powerJump : (wid >= 5);
  const dash = opts.dash !== undefined ? opts.dash : (wid >= 3);

  lv.platforms.forEach(p => { if (p.active === undefined) p.active = true; });
  lv.gates.forEach(g => { g.open = !!g.open; });
  (lv.crates || []).forEach(c => { c.vx = 0; c.vy = 0; c.latched = false; c.originX = c.x; c.originY = c.y; });
  (lv.plates || []).forEach(p => { p.pressed = false; });
  (lv.carryItems || []).forEach(i => { i.w = 20; i.h = 20; i.vx = 0; i.vy = 0; i.carried = false; i.placed = false; i.hiddenBuried = !!i.buried; });
  (lv.altars || []).forEach(a => { a.solved = false; });
  (lv.mirrors || []).forEach(m => { m.solved = false; });
  if (lv.memoryGroup) { lv.memoryGroup.progress = 0; lv.memoryGroup.switches.forEach(s => s.lit = false); }
  lv.bridges.forEach(b => { b.built = false; });
  lv.tunnels.forEach(t => { t.completed = false; });
  lv.buriedSpots.forEach(b => { b.dug = false; });
  lv.stars.forEach(s => { s.taken = false; });
  lv.coins.forEach(c => { c.taken = false; });
  lv.hearts.forEach(h => { h.taken = false; });
  lv.chest.opened = false;

  const p = {
    x: 64, y: lv.groundY - 44, w: 26, h: 44, baseH: 44,
    vx: 0, vy: 0, facingLeft: false, onGround: false, onLadder: false,
    coyoteTimer: 0, jumpBuffer: 0, jumpsLeft: doubleJump ? 2 : 1,
    carryingItem: null, spawnX: 64, spawnY: lv.groundY - 44,
    doubleJump, glide, powerJump, dash,
    dashTimer: 0, dashCooldown: 0, dashDir: 1,
    jumpCutApplied: false, manualJump: false, falls: 0
  };
  return { wid, lv, p, flags: {}, prevJump: false, worldTime: 0 };
}

function aabb(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

function stepSim(st, keys) {
  const dt = 1 / 120;
  const { lv, p } = st;
  st.worldTime += dt;
  p.dashTimer = Math.max(0, p.dashTimer - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);

  lv.platforms.forEach(pl => {
    pl.dx = 0; pl.dy = 0;
    if (!pl.active) return;
    if (pl.moving && pl.baseX !== undefined) {
      const prev = pl.x;
      pl.x = pl.baseX + Math.sin(st.worldTime * pl.speed) * pl.range;
      pl.dx = pl.x - prev;
    }
  });

  if (keys.dash && p.dash && p.dashCooldown <= 0 && !p.onLadder && !p.carryingItem) {
    p.dashTimer = 0.13; p.dashCooldown = 0.38; p.dashDir = p.facingLeft ? -1 : 1;
  }

  const touchingLadder = lv.ladders.find(ld =>
    Math.abs((p.x + p.w / 2) - (ld.x + 10)) < 22 && (p.y + p.h) >= ld.y - 4 && p.y <= ld.y + ld.h
  );
  if (touchingLadder && (p.y + p.h > touchingLadder.y + 5 || keys.down) && (keys.up || keys.down || keys.jump || p.onLadder) && (!(keys.left || keys.right) || keys.up || keys.down || keys.jump)) {
    p.onLadder = true;
  } else p.onLadder = false;

  const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (moveDir < 0) p.facingLeft = true;
  if (moveDir > 0) p.facingLeft = false;

  if (p.dashTimer <= 0) {
    const maxSpeed = p.carryingItem ? 172 : 202;
    const targetVx = moveDir * maxSpeed;
    const accel = p.onGround ? (moveDir !== 0 ? 1620 : 1920) : 1220;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
    if (moveDir === 0 && !p.onGround) p.vx *= 0.85;
  }

  const jumpJustPressed = !!keys.jump && !st.prevJump;
  st.prevJump = !!keys.jump;
  if (jumpJustPressed) p.jumpBuffer = 0.10;
  else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;

  if (p.onGround) {
    p.coyoteTimer = 0.10; p.manualJump = false;
    p.jumpsLeft = p.doubleJump ? 2 : 1;
  } else if (p.coyoteTimer > 0) p.coyoteTimer -= dt;

  if (p.onLadder && touchingLadder) {
    p.x = touchingLadder.x + 10 - p.w / 2; p.vx = 0;
    p.vy = keys.down ? 115 : (keys.jump || keys.up) ? -125 : 0;
    if (keys.down && p.y + p.h >= touchingLadder.y + touchingLadder.h) {
      p.y = touchingLadder.y + touchingLadder.h - p.h; p.vy = 0; p.onLadder = false;
    }
    p.jumpBuffer = 0;
    if (p.y + p.h <= touchingLadder.y + 4 && (keys.jump || keys.up)) {
      p.y = touchingLadder.y - p.h; p.vy = 0; p.onGround = true; p.onLadder = false;
    }
  } else {
    const baseJumpV = p.powerJump ? -395 : -378;
    if (p.jumpBuffer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = baseJumpV; p.onGround = false; p.coyoteTimer = 0; p.jumpBuffer = 0;
        p.jumpsLeft = p.doubleJump ? 1 : 0; p.jumpCutApplied = false; p.manualJump = true;
      } else if (p.doubleJump && p.jumpsLeft > 0) {
        p.vy = baseJumpV * 0.91; p.jumpsLeft = 0; p.jumpBuffer = 0;
        p.jumpCutApplied = false; p.manualJump = true;
      }
    }
    if (!keys.jump && p.vy < 0 && !p.jumpCutApplied && p.manualJump && !p.onLadder) {
      p.vy *= 0.45; p.jumpCutApplied = true;
    }
    const gliding = p.glide && keys.jump && p.vy > 45 && !p.onGround;
    const maxFall = gliding ? 135 : 540;
    const grav = gliding ? 320 : 940;
    p.vy = Math.min(maxFall, p.vy + grav * dt);
    if (p.dashTimer > 0) { p.vx = p.dashDir * 430; p.vy = 0; }
  }

  p.x += p.vx * dt;
  if (p.x < 8) { p.x = 8; p.vx = 0; }
  if (p.x > lv.width - p.w - 8) { p.x = lv.width - p.w - 8; }

  lv.platforms.forEach(pl => {
    if (!pl.solidBlock || !pl.active || pl.invisible) return;
    if (aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
      if (p.vx > 0) p.x = pl.x - p.w;
      else if (p.vx < 0) p.x = pl.x + pl.w;
      p.vx = 0;
    }
  });
  lv.gates.forEach(gt => {
    if (gt.open) return;
    if (aabb(p.x, p.y, p.w, p.h, gt.x, gt.y, gt.w, gt.h)) {
      if (p.x + p.w / 2 < gt.x + gt.w / 2) p.x = gt.x - p.w;
      else p.x = gt.x + gt.w;
      p.vx = 0;
    }
  });
  (lv.crates || []).forEach(cr => {
    if (!cr.latched && aabb(p.x, p.y + 4, p.w, p.h - 6, cr.x, cr.y, cr.w, cr.h)) {
      if (p.vx > 0 && p.x < cr.x) { cr.x = Math.min(cr.maxX ?? lv.width, cr.x + 95 * dt); p.x = cr.x - p.w; }
      else if (p.vx < 0 && p.x > cr.x) { cr.x = Math.max(cr.minX ?? 0, cr.x - 95 * dt); p.x = cr.x + cr.w; }
    }
  });

  const prevBottom = p.y + p.h;
  p.y += p.vy * dt; p.onGround = false;

  for (const pl of lv.platforms) {
    if (!pl.active || pl.invisible) continue;
    if (pl.solidBlock) {
      if (aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vy >= 0 && prevBottom <= pl.y + 8) { p.y = pl.y - p.h; p.vy = 0; p.onGround = true; }
        else if (p.vy < 0) { p.y = pl.y + pl.h; p.vy = 0; }
      }
      continue;
    }
    if (p.x + p.w - 4 <= pl.x || p.x + 4 >= pl.x + pl.w) continue;
    if (p.onLadder && touchingLadder && keys.down && pl.y >= touchingLadder.y - 5 && pl.y < touchingLadder.y + touchingLadder.h - 5 && touchingLadder.x + 10 >= pl.x - 4 && touchingLadder.x + 10 <= pl.x + pl.w + 4) continue;
    if (p.vy >= 0 && prevBottom <= pl.y + 11 && (p.y + p.h) >= pl.y) {
      p.y = pl.y - p.h; p.vy = 0; p.onGround = true;
      if (pl.dx) p.x += pl.dx;
      break;
    }
  }

  (lv.crates || []).forEach(cr => {
    if ((p.x + p.w - 3 > cr.x) && (p.x + 3 < cr.x + cr.w) && p.vy >= 0 && prevBottom <= cr.y + 9 && (p.y + p.h) >= cr.y) {
      p.y = cr.y - p.h; p.vy = 0; p.onGround = true;
    }
    if (!cr.latched) {
      cr.vy = Math.min(420, (cr.vy || 0) + 860 * dt); cr.y += cr.vy * dt;
      for (const pl of lv.platforms) {
        if (!pl.active || pl.solidBlock || pl.invisible) continue;
        if (cr.x + cr.w > pl.x && cr.x < pl.x + pl.w && cr.y + cr.h >= pl.y && cr.y + cr.h <= pl.y + 18) { cr.y = pl.y - cr.h; cr.vy = 0; }
      }
    }
  });
  (lv.plates || []).forEach(plate => {
    const was = plate.pressed;
    plate.pressed = lv.crates.some(cr => Math.abs((cr.x + cr.w / 2) - (plate.x + plate.w / 2)) < 22 && Math.abs((cr.y + cr.h) - (plate.y + 6)) < 14);
    if (plate.pressed && !was) {
      const box = lv.crates.find(cr => Math.abs((cr.x + cr.w / 2) - (plate.x + plate.w / 2)) < 22);
      if (box) { box.x = plate.x + plate.w / 2 - box.w / 2; box.vy = 0; box.latched = true; }
      const g = lv.gates.find(gt => gt.id === plate.opensGate);
      if (g) g.open = true;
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

  if (p.y > lv.deathY) {
    p.falls++;
    p.x = p.spawnX; p.y = p.spawnY - 10; p.vx = 0; p.vy = -110;
  }

  lv.springs.forEach(sp => {
    if (aabb(p.x, p.y, p.w, p.h, sp.x, sp.y - 4, sp.w, sp.h + 4) && p.vy >= 0) {
      p.vy = -Math.abs(sp.power); p.onGround = false; p.jumpsLeft = p.doubleJump ? 1 : 0;
    }
  });
}

function interact(st) {
  const { lv, p, flags } = st;
  const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
  if (p.carryingItem) {
    const a = lv.altars.find(q => !q.solved && Math.abs(cx - (q.x + q.w / 2)) < 48 && Math.abs(cy - q.y) < 56);
    if (a && a.accepts === p.carryingItem.id) {
      p.carryingItem.carried = false; p.carryingItem.placed = true; p.carryingItem = null;
      a.solved = true; flags[a.id] = true;
      if (a.opensGate) { const g = lv.gates.find(gt => gt.id === a.opensGate); if (g) g.open = true; }
      return "solved_" + a.id;
    }
  }
  if (!p.carryingItem) {
    const it = lv.carryItems.find(i => !i.placed && !i.hiddenBuried && Math.abs(cx - (i.x + 10)) < 42 && Math.abs(cy - (i.y + 10)) < 48);
    if (it) { it.carried = true; p.carryingItem = it; return "picked_" + it.id; }
  }
  const m = (lv.mirrors || []).find(q => Math.abs(cx - q.x) < 46 && Math.abs(cy - (q.y - 16)) < 48);
  if (m) {
    while (m.state !== m.targetState) m.state = (m.state + 1) % 4;
    m.solved = true; flags[m.id] = true;
    if (m.opensGate) { const g = lv.gates.find(gt => gt.id === m.opensGate); if (g) g.open = true; }
    return "mirror_" + m.id;
  }
  if (lv.memoryGroup && !flags[lv.memoryGroup.flagId]) {
    const sw = lv.memoryGroup.switches.find(s => !s.lit && Math.abs(cx - s.x) < 38 && Math.abs(cy - (s.y - 14)) < 44);
    if (sw && sw.id === lv.memoryGroup.order[lv.memoryGroup.progress]) {
      sw.lit = true; lv.memoryGroup.progress++;
      if (lv.memoryGroup.progress >= lv.memoryGroup.order.length) {
        flags[lv.memoryGroup.flagId] = true;
        if (lv.memoryGroup.opensGate) { const g = lv.gates.find(gt => gt.id === lv.memoryGroup.opensGate); if (g) g.open = true; }
        return "memory_done";
      }
      return "rune_" + sw.id;
    }
  }
  return null;
}

function companion(st, comp) {
  const { lv, p, flags } = st;
  const cx = p.x + p.w / 2;
  if (comp === "papa") {
    const br = lv.bridges.find(b => !b.built && Math.abs(cx - b.promptX) < 95 && Math.abs(p.y + p.h - b.y) < 65);
    if (br) { br.built = true; const pl = lv.platforms.find(q => q.id === br.platformId); if (pl) pl.active = true; flags[br.id] = true; return true; }
  }
  if (comp === "paloma") {
    const rad = st.wid >= 3 ? 210 : 145;
    const dig = lv.buriedSpots.find(b => !b.dug && Math.abs(cx - b.x) < rad * 0.8 && Math.abs(p.y + p.h - b.y) < 65);
    if (dig) { dig.dug = true; const it = lv.carryItems.find(i => i.id === dig.spawnsItemId); if (it) { it.hiddenBuried = false; it.y = dig.y - 28; it.vy = -205; } return true; }
  }
  if (comp === "adri") {
    const inv = lv.platforms.find(pl => pl.invisible && Math.abs(cx - (pl.x + pl.w / 2)) < 220 && Math.abs(p.y + p.h - pl.y) < 110);
    if (inv) { lv.platforms.forEach(q => { if (q.invisible && Math.abs(q.x - inv.x) < 260 && Math.abs(q.y - inv.y) < 170) q.invisible = false; }); flags.adri_revealed = true; return true; }
  }
  if (comp === "belcebu") {
    const tun = lv.tunnels.find(t => !t.completed && Math.abs(cx - t.x) < 95 && Math.abs(p.y + p.h - t.y) < 65);
    if (tun) { tun.completed = true; const g = lv.gates.find(gt => gt.id === tun.opensGate); if (g) g.open = true; flags[tun.id] = true; return true; }
  }
  return false;
}

const byId = (arr, id) => arr.find(q => q.id === id);
function moveToX(st, targetX, maxF = 2400) {
  for (let f = 0; f < maxF; f++) {
    if (Math.abs(st.p.x - targetX) < 6 && st.p.onGround) return true;
    stepSim(st, { right: st.p.x < targetX, left: st.p.x > targetX });
  }
  return Math.abs(st.p.x - targetX) < 18;
}
function climbLadderToY(st, ldId, targetFootY) {
  const ld = byId(st.lv.ladders, ldId);
  moveToX(st, ld.x - 2);
  const goDown = (st.p.y + st.p.h) < targetFootY;
  for (let f = 0; f < 400; f++) {
    if (Math.abs((st.p.y + st.p.h) - targetFootY) < 4 && !st.p.onLadder) return true;
    stepSim(st, { down: goDown, up: !goDown });
  }
  return Math.abs((st.p.y + st.p.h) - targetFootY) < 8;
}
function hopTo(st, plId, landLeft = false) {
  const b = byId(st.lv.platforms, plId);
  for (let f = 0; f < 280; f++) {
    if (st.p.onGround && st.p.x + st.p.w - 4 > b.x && st.p.x + 4 < b.x + b.w && Math.abs((st.p.y + st.p.h) - b.y) <= 2) return true;
    const tx = landLeft ? (b.x + 26) : (b.x + b.w / 2 - 13);
    const goRight = st.p.x < tx - 4, goLeft = st.p.x > tx + 4;
    const dist = Math.abs((st.p.x + 13) - (tx + 13));
    const wantJump = st.p.onGround && dist < (st.p.glide ? 240 : 155);
    if (wantJump) st.prevJump = false;
    const holdJump = (!st.p.onGround && (st.p.vy < 0 || st.p.glide));
    stepSim(st, { right: goRight, left: goLeft, jump: wantJump || holdJump });
  }
  return false;
}
function settle(st, n = 90) { for (let i = 0; i < n; i++) stepSim(st, {}); }

const results = {};
for (const wid of [1, 2, 3, 4, 5, 6]) {
  const w = allWorlds[wid];
  const surfaces = w.platforms.filter(p => p.active !== false && !p.invisible && !p.moving && !p.solidBlock);
  const support = (x, y) => surfaces.some(p => p.x <= x + 2 && p.x + p.w >= x + 18 && Math.abs(p.y - y) <= 5);
  const badLadders = w.ladders.filter(l => !support(l.x, l.y) || !support(l.x, l.y + l.h)).map(l => l.id);
  const minW = Math.min(...surfaces.map(p => p.w));
  const unsafeEnemies = w.enemies.filter(e =>
    e.x < 330 || e.x >= byId(w.platforms, "v4_sanctuary").x ||
    w.checkpoints.some(cp => Math.hypot(e.x - cp.x, e.y - cp.y) < 110)
  ).map(e => e.id);

  // Check bridge arch clearance >= 54px when built
  const lowArches = [];
  for (const br of w.bridges) {
    const arches = w.platforms.filter(p => p.solidBlock && p.x < br.x + br.w && p.x + p.w > br.x && p.y + p.h <= br.y);
    for (const ar of arches) {
      const clearance = br.y - (ar.y + ar.h);
      if (clearance < 54) lowArches.push({ bridge: br.id, arch: ar.id, clearance });
    }
  }

  // Test ALL springs hands-off landing (including all new bridge rescue springs!)
  const badSprings = [];
  for (const sp of w.springs) {
    const st = cloneWorld(wid, { doubleJump: false, glide: false });
    st.lv.gates.forEach(g => g.open = true);
    st.p.x = sp.x; st.p.y = sp.y - st.p.h - 2; st.p.vy = 20;
    let landed = null;
    for (let f = 0; f < 260; f++) {
      stepSim(st, {});
      if (f > 15 && st.p.onGround) {
        const pl = st.lv.platforms.find(q => st.p.x + st.p.w - 4 > q.x && st.p.x + 4 < q.x + q.w && Math.abs((st.p.y + st.p.h) - q.y) <= 2);
        landed = pl ? pl.id : "unknown"; break;
      }
    }
    if (landed !== sp.targetPlatform) badSprings.push({ sp: sp.id, expected: sp.targetPlatform, got: landed });
  }

  results["W" + wid] = {
    staticOk: badLadders.length === 0 && minW >= 65 && unsafeEnemies.length === 0 && lowArches.length === 0,
    badLadders, minW, unsafeEnemies, lowArches,
    springsOk: badSprings.length === 0, badSprings
  };
}

// --- WORLD 1 BOT (Single Jump Only!) ---
{
  const st = cloneWorld(1, { doubleJump: false, glide: false, powerJump: false, dash: false });
  hopTo(st, "pl_r1_step1"); hopTo(st, "pl_r1_step2");
  moveToX(st, byId(st.lv.springs, "spring_r1").x); settle(st, 130);
  moveToX(st, byId(st.lv.carryItems, "item_n2").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_n2").x); settle(st, 90); moveToX(st, byId(st.lv.altars, "altar_n2").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "b1").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.buriedSpots, "dig_n4").x - 2); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_n4").x - 2); interact(st);
  hopTo(st, "pl_r3_ped_step"); hopTo(st, "pl_r3_ped_top");
  moveToX(st, byId(st.lv.altars, "altar_n4").x); interact(st);
  moveToX(st, byId(st.lv.platforms, "pl_r4_step1").x + 50); settle(st, 60);
  moveToX(st, byId(st.lv.platforms, "pl_r4_step2").x + 8); settle(st, 60);
  climbLadderToY(st, "ladder_r4_cave", 392);
  // Push crate cr1 steadily onto pl1 until gate_r4_crate opens
  for (let f = 0; f < 500 && !byId(st.lv.gates, "gate_r4_crate").open; f++) stepSim(st, { right: true });
  moveToX(st, byId(st.lv.tunnels, "intro_belcebu").x - 2); companion(st, "belcebu");
  moveToX(st, byId(st.lv.carryItems, "v4_relic").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.springs, "spring_r4_exit").x); settle(st, 140);
  moveToX(st, byId(st.lv.platforms, "intro_adri_1").x - 20); companion(st, "adri");
  hopTo(st, "intro_adri_1"); hopTo(st, "intro_adri_2"); hopTo(st, "intro_adri_3"); hopTo(st, "adri_number8");
  moveToX(st, byId(st.lv.carryItems, "item_n8").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_n8").x); settle(st, 100); moveToX(st, byId(st.lv.altars, "altar_n8").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.springs, "spring_r6_1").x); settle(st, 140);
  moveToX(st, byId(st.lv.springs, "spring_r6_2").x); settle(st, 140);
  moveToX(st, st.lv.portal.x);
  results.W1.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W1.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

// --- WORLD 2 BOT ---
{
  const st = cloneWorld(2);
  moveToX(st, byId(st.lv.bridges, "b_w2_1").promptX); companion(st, "papa");
  climbLadderToY(st, "w2_lad_roots", 376);
  moveToX(st, byId(st.lv.tunnels, "tun_w2_roots").x - 4); companion(st, "belcebu");
  moveToX(st, byId(st.lv.carryItems, "v4_relic").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w2_roots_exit").x); settle(st, 130);
  moveToX(st, byId(st.lv.buriedSpots, "dig_key").x - 2); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_key").x - 2); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_key").x); interact(st);
  moveToX(st, byId(st.lv.platforms, "w2_canopy_ped").x - 25); hopTo(st, "w2_canopy_ped", true);
  moveToX(st, byId(st.lv.springs, "sp_w2_canopy").x); settle(st, 130);
  hopTo(st, "w2_canopy_2"); hopTo(st, "w2_canopy_move"); hopTo(st, "w2_canopy_3");
  moveToX(st, byId(st.lv.platforms, "w2_adri_1").x - 25); companion(st, "adri");
  hopTo(st, "w2_adri_1"); hopTo(st, "w2_adri_2"); hopTo(st, "w2_adri_3"); hopTo(st, "w2_canopy_sun");
  moveToX(st, byId(st.lv.carryItems, "item_sun").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_sun").x); settle(st, 100); moveToX(st, byId(st.lv.altars, "altar_sun").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); settle(st, 90); moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.springs, "sp_w2_gem").x); settle(st, 130);
  moveToX(st, byId(st.lv.carryItems, "item_gem").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_gem").x); settle(st, 90); moveToX(st, byId(st.lv.altars, "altar_gem").x); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w2_sanctuary").x); settle(st, 130);
  moveToX(st, st.lv.portal.x);
  results.W2.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W2.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

// --- WORLD 3 BOT ---
{
  const st = cloneWorld(3);
  moveToX(st, byId(st.lv.bridges, "b_w3_1").promptX); companion(st, "papa");
  climbLadderToY(st, "w3_lad_crypt", 384);
  moveToX(st, byId(st.lv.plates, "pl_w3").x + 10);
  moveToX(st, byId(st.lv.tunnels, "tunnel_w3").x - 3); companion(st, "belcebu");
  moveToX(st, byId(st.lv.carryItems, "v4_relic").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w3_crypt_out").x); settle(st, 130);
  moveToX(st, byId(st.lv.buriedSpots, "dig_orb").x - 3); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_orb").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_orb").x); interact(st);
  moveToX(st, byId(st.lv.platforms, "w3_camA_ped").x - 25); hopTo(st, "w3_camA_ped", true);
  moveToX(st, byId(st.lv.springs, "sp_w3_camA").x); settle(st, 130);
  moveToX(st, byId(st.lv.platforms, "w3_adri_1").x - 35); companion(st, "adri");
  hopTo(st, "w3_adri_1"); hopTo(st, "w3_adri_2"); hopTo(st, "w3_adri_3"); hopTo(st, "w3_camA_runes", true);
  for (const id of st.lv.memoryGroup.order) {
    moveToX(st, byId(st.lv.memoryGroup.switches, id).x - 8); interact(st);
  }
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); settle(st, 110); moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.springs, "sp_w3_ascent1").x); settle(st, 140);
  moveToX(st, byId(st.lv.springs, "sp_w3_ascent2").x); settle(st, 140);
  moveToX(st, st.lv.portal.x);
  results.W3.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W3.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

// --- WORLD 4 BOT ---
{
  const st = cloneWorld(4);
  moveToX(st, byId(st.lv.bridges, "bridge_w4").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.buriedSpots, "dig_w4").x - 3); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_w4").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w4_to_p2").x); settle(st, 140);
  moveToX(st, byId(st.lv.tunnels, "tun_w4_lib").x); companion(st, "belcebu");
  moveToX(st, byId(st.lv.platforms, "w4_p2_prism_plat").x - 30); hopTo(st, "w4_p2_prism_plat");
  moveToX(st, byId(st.lv.mirrors, "mirror_1").x - 8); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w4_to_p3").x); settle(st, 140);
  moveToX(st, byId(st.lv.platforms, "w4_adri_1").x - 20); companion(st, "adri");
  hopTo(st, "w4_adri_1"); hopTo(st, "w4_adri_2"); hopTo(st, "w4_adri_3"); hopTo(st, "w4_p3_high_island");
  moveToX(st, byId(st.lv.carryItems, "item_w4_one").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_w4_one").x); settle(st, 100); moveToX(st, byId(st.lv.altars, "altar_w4_one").x); interact(st);
  hopTo(st, "w4_p3_prism2_plat");
  moveToX(st, byId(st.lv.mirrors, "mirror_2").x - 8); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w4_to_p4").x); settle(st, 140);
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, st.lv.portal.x);
  results.W4.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W4.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

// --- WORLD 5 BOT ---
{
  const st = cloneWorld(5);
  moveToX(st, byId(st.lv.platforms, "w5_i1_step").x - 25); hopTo(st, "w5_i1_step", true);
  moveToX(st, byId(st.lv.springs, "sp_w5_1").x); settle(st, 140);
  moveToX(st, byId(st.lv.carryItems, "item_m5_8").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_m5_8").x); settle(st, 90); moveToX(st, byId(st.lv.altars, "altar_m5_8").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "bridge_w5").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.tunnels, "tunnel_w5").x - 3); companion(st, "belcebu");
  moveToX(st, byId(st.lv.carryItems, "v4_relic").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.buriedSpots, "dig_compass").x - 3); settle(st, 80); moveToX(st, byId(st.lv.buriedSpots, "dig_compass").x - 3); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_compass").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_compass").x); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w5_4").x); settle(st, 140);
  moveToX(st, byId(st.lv.platforms, "w5_adri_1").x - 20); companion(st, "adri");
  hopTo(st, "w5_adri_1"); hopTo(st, "w5_adri_2"); hopTo(st, "w5_adri_3"); hopTo(st, "w5_i4_sky15");
  moveToX(st, byId(st.lv.carryItems, "item_m5_15").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "altar_m5_15").x); settle(st, 100); moveToX(st, byId(st.lv.altars, "altar_m5_15").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.springs, "sp_w5_ascent1").x); settle(st, 140);
  moveToX(st, byId(st.lv.springs, "sp_w5_ascent2").x); settle(st, 140);
  moveToX(st, st.lv.portal.x);
  results.W5.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W5.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

// --- WORLD 6 BOT ---
{
  const st = cloneWorld(6);
  moveToX(st, byId(st.lv.bridges, "bridge_w6").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.buriedSpots, "dig_w6_relic").x - 3); companion(st, "paloma"); settle(st, 75);
  moveToX(st, byId(st.lv.buriedSpots, "dig_w6_relic").x - 3); interact(st);
  moveToX(st, byId(st.lv.altars, "v4_altar").x); interact(st);
  moveToX(st, byId(st.lv.platforms, "w6_adri_1").x - 20); companion(st, "adri");
  hopTo(st, "w6_adri_1"); hopTo(st, "w6_adri_2"); hopTo(st, "w6_adri_3"); hopTo(st, "w6_upper_west");
  moveToX(st, byId(st.lv.bridges, "bridge_w6_2").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.mirrors, "mirror_w6").x - 8); interact(st);
  moveToX(st, byId(st.lv.platforms, "w6_upper_east").x + byId(st.lv.platforms, "w6_upper_east").w + 15); settle(st, 100);
  climbLadderToY(st, "w6_lad_vault", 386);
  moveToX(st, byId(st.lv.plates, "pl_w6").x + 10);
  moveToX(st, byId(st.lv.tunnels, "tunnel_w6").x - 3); companion(st, "belcebu");
  moveToX(st, byId(st.lv.carryItems, "item_crown").x - 3); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w6_vault_out").x); settle(st, 130);
  moveToX(st, byId(st.lv.altars, "altar_crown").x); interact(st);
  moveToX(st, byId(st.lv.bridges, "v4_build").promptX); companion(st, "papa");
  moveToX(st, byId(st.lv.platforms, "w6_prism2_step").x - 25); hopTo(st, "w6_prism2_step"); hopTo(st, "w6_prism2_top");
  moveToX(st, byId(st.lv.mirrors, "mirror_w6_2").x - 8); interact(st);
  moveToX(st, byId(st.lv.springs, "sp_w6_ascent1").x); settle(st, 150);
  moveToX(st, byId(st.lv.springs, "sp_w6_ascent2").x); settle(st, 150);
  moveToX(st, st.lv.portal.x);
  results.W6.playthroughOk = st.lv.portal.requiredFlags.every(f => !!st.flags[f]) && Math.abs(st.p.x - st.lv.portal.x) < 25 && st.p.falls === 0;
  results.W6.botState = { x: Math.round(st.p.x), y: Math.round(st.p.y + st.p.h), flags: st.flags, falls: st.p.falls };
}

const allPassed = Object.values(results).every(r => r.staticOk && r.springsOk && r.playthroughOk);
JSON.stringify({ allPassed, results }, null, 2);
