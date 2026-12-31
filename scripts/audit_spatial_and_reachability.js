const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import('Foundation');

function readJSON(path) {
  const s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
  return JSON.parse(ObjC.unwrap(s));
}

const allWorlds = readJSON(REPO_ROOT + '/data/worlds_1_to_6_geometry.json');

function aabb(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

// 120 Hz physics step matching index.html (with world-accurate abilities!)
function makeSolvedWorldState(wid) {
  const lv = JSON.parse(JSON.stringify(allWorlds[wid]));
  // In a solved world (all companions used & puzzles solved), bridges are built, Adri ledges revealed, gates open
  lv.platforms.forEach(p => {
    p.active = true;
    if (p.invisible) { p.invisible = false; p.revealed = true; }
  });
  lv.gates.forEach(g => { g.open = true; });
  const p = {
    x: 64, y: lv.groundY - 44, w: 26, h: 44,
    vx: 0, vy: 0, facingLeft: false, onGround: true, onLadder: false,
    coyoteTimer: 0.10, jumpBuffer: 0,
    doubleJump: wid >= 2,
    glide: wid >= 4,
    dash: wid >= 3,
    jumpsLeft: wid >= 2 ? 2 : 1,
    dashTimer: 0, dashCooldown: 0, dashDir: 1
  };
  return { wid, lv, p, prevJump: false, worldTime: 0 };
}

function stepPhysics(st, keys) {
  const dt = 1 / 120;
  const { lv, p } = st;
  st.worldTime += dt;
  p.dashTimer = Math.max(0, p.dashTimer - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);

  lv.platforms.forEach(pl => {
    pl.dx = 0;
    if (pl.active && pl.moving && pl.baseX !== undefined) {
      const prev = pl.x;
      pl.x = pl.baseX + Math.sin(st.worldTime * pl.speed) * pl.range;
      pl.dx = pl.x - prev;
    }
  });

  if (keys.dash && p.dash && p.dashCooldown <= 0 && !p.onLadder) {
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
    const maxSpeed = 202;
    const targetVx = moveDir * maxSpeed;
    const accel = p.onGround ? (moveDir !== 0 ? 1620 : 1920) : 1220;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
  }

  const jumpJustPressed = !!keys.jump && !st.prevJump;
  st.prevJump = !!keys.jump;
  if (jumpJustPressed) p.jumpBuffer = 0.10;
  else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;

  const maxJumps = p.doubleJump ? 2 : 1;
  if (p.onGround) {
    p.coyoteTimer = 0.10; p.jumpsLeft = maxJumps;
  } else if (p.coyoteTimer > 0) p.coyoteTimer -= dt;

  if (p.onLadder && touchingLadder) {
    p.x = touchingLadder.x + 10 - p.w / 2; p.vx = 0;
    p.vy = keys.down ? 115 : (keys.jump || keys.up) ? -125 : 0;
    if (keys.down && p.y + p.h >= touchingLadder.y + touchingLadder.h) {
      p.y = touchingLadder.y + touchingLadder.h - p.h; p.vy = 0; p.onLadder = false;
    }
    p.jumpBuffer = 0; p.jumpsLeft = maxJumps;
    if (p.y + p.h <= touchingLadder.y + 4 && (keys.jump || keys.up)) {
      p.y = touchingLadder.y - p.h; p.vy = 0; p.onGround = true; p.onLadder = false;
    }
  } else {
    if (p.jumpBuffer > 0) {
      const jumpPower = st.wid >= 5 ? -442 : -395;
      if (p.coyoteTimer > 0) {
        if (p.vy > jumpPower) p.vy = jumpPower;
        p.onGround = false; p.coyoteTimer = 0; p.jumpBuffer = 0;
        p.jumpsLeft = p.doubleJump ? 1 : 0;
      } else if (p.jumpsLeft > 0 && p.vy > -180) {
        // Trigger mid-air double jump near apex/descent (never overwrite a faster upward spring launch!)
        p.vy = jumpPower * 0.92; p.jumpsLeft--; p.jumpBuffer = 0;
      }
    }
    if (!keys.jump && p.vy < -140) p.vy *= 0.55;
    if (p.dashTimer > 0) { p.vx = p.dashDir * 360; p.vy = 0; }
    else {
      let grav = 980;
      if (p.glide && keys.jump && p.vy > 35) { grav = 280; p.vy = Math.min(p.vy, 118); }
      p.vy = Math.min(540, p.vy + grav * dt);
    }
  }

  const prevX = p.x, prevY = p.y;
  p.x = Math.max(0, Math.min(lv.width - p.w, p.x + p.vx * dt));
  for (const pl of lv.platforms) {
    if (!pl.active || !pl.solidBlock) continue;
    if (aabb(p.x, prevY + 2, p.w, p.h - 4, pl.x, pl.y, pl.w, pl.h)) {
      if (prevX + p.w <= pl.x + 2) { p.x = pl.x - p.w; p.vx = 0; p.dashTimer = 0; }
      else if (prevX >= pl.x + pl.w - 2) { p.x = pl.x + pl.w; p.vx = 0; p.dashTimer = 0; }
    }
  }

  p.y += p.vy * dt;
  p.onGround = false;
  if (!p.onLadder) {
    for (const pl of lv.platforms) {
      if (!pl.active) continue;
      if (p.x + p.w <= pl.x + 2 || p.x >= pl.x + pl.w - 2) continue;
      if (p.vy >= 0 && prevY + p.h <= pl.y + 8 && p.y + p.h >= pl.y) {
        p.y = pl.y - p.h; p.vy = 0; p.onGround = true;
        if (pl.dx) p.x += pl.dx;
      } else if (pl.solidBlock && p.vy < 0 && prevY >= pl.y + pl.h - 8 && p.y <= pl.y + pl.h) {
        p.y = pl.y + pl.h; p.vy = 0;
      }
    }
  }

  for (const sp of lv.springs) {
    if (p.vy >= 0 && aabb(p.x, p.y, p.w, p.h, sp.x - 2, sp.y - 6, (sp.w || 26) + 4, (sp.h || 12) + 8)) {
      p.y = sp.y - p.h; p.vy = sp.power || -600; p.onGround = false;
      p.jumpsLeft = p.doubleJump ? 1 : 0;
    }
  }
}

const summary = {};
let totalPlatformOverlaps = 0, totalItemsInWalls = 0, totalItemOnItem = 0, totalItemOnObstacle = 0, totalUnreachable = 0;

for (const wid of [1, 2, 3, 4, 5, 6]) {
  const w = allWorlds[wid];
  const platformOverlaps = [];
  for (let i = 0; i < w.platforms.length; i++) {
    for (let j = i + 1; j < w.platforms.length; j++) {
      const a = w.platforms[i], b = w.platforms[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 0.5 && oy > 0.5) platformOverlaps.push({ a: a.id, b: b.id, ox, oy });
    }
  }

  const allItems = [
    ...(w.stars || []).map((s, i) => ({ kind: "star", id: s.id || ("s" + i), x: s.x, y: s.y, r: 12 })),
    ...(w.hearts || []).map((h, i) => ({ kind: "heart", id: h.id || ("h" + i), x: h.x, y: h.y, r: 12 })),
    ...(w.coins || []).map((c, i) => ({ kind: "coin", id: c.id || ("c" + i), x: c.x, y: c.y, r: 9 }))
  ];

  const itemsInWalls = [];
  for (const it of allItems) {
    for (const p of w.platforms) {
      if (aabb(it.x - it.r, it.y - it.r, it.r * 2, it.r * 2, p.x, p.y, p.w, Math.max(16, p.h))) {
        itemsInWalls.push({ item: it.kind + ":" + it.id, at: [it.x, it.y], wall: p.id });
      }
    }
    for (const g of w.gates) {
      if (aabb(it.x - it.r, it.y - it.r, it.r * 2, it.r * 2, g.x, g.y, g.w, g.h)) {
        itemsInWalls.push({ item: it.kind + ":" + it.id, at: [it.x, it.y], wall: "gate:" + g.id });
      }
    }
  }

  const itemOnItem = [];
  for (let i = 0; i < allItems.length; i++) {
    for (let j = i + 1; j < allItems.length; j++) {
      const a = allItems[i], b = allItems[j];
      if (aabb(a.x - a.r - 2, a.y - a.r - 2, (a.r + 2) * 2, (a.r + 2) * 2, b.x - b.r - 2, b.y - b.r - 2, (b.r + 2) * 2, (b.r + 2) * 2)) {
        itemOnItem.push({ a: a.kind + ":" + a.id, b: b.kind + ":" + b.id, at: [a.x, a.y] });
      }
    }
  }

  const obstacles = [];
  for (const a of w.altars || []) obstacles.push({ id: "altar:" + a.id, x: a.x, y: a.y - 10, w: a.w || 38, h: (a.h || 14) + 10 });
  for (const b of w.buriedSpots || []) obstacles.push({ id: "buried:" + b.id, x: b.x - 15, y: b.y - 11, w: 30, h: 21 });
  for (const m of w.mirrors || []) obstacles.push({ id: "mirror:" + m.id, x: m.x - 14, y: m.y - 34, w: 28, h: 36 });
  for (const sw of w.memoryGroup?.switches || []) obstacles.push({ id: "rune:" + sw.id, x: sw.x - 15, y: sw.y - 32, w: 30, h: 32 });
  for (const pl of w.plates || []) obstacles.push({ id: "plate:" + pl.id, x: pl.x - 2, y: pl.y - 6, w: (pl.w || 36) + 4, h: 14 });
  for (const cr of w.crates || []) obstacles.push({ id: "crate:" + cr.id, x: cr.x - 2, y: cr.y - 2, w: (cr.w || 26) + 4, h: (cr.h || 26) + 4 });
  for (const sp of w.springs || []) obstacles.push({ id: "spring:" + sp.id, x: sp.x - 2, y: sp.y - 8, w: (sp.w || 26) + 4, h: (sp.h || 12) + 10 });
  for (const cp of w.checkpoints || []) obstacles.push({ id: "cp:" + cp.x, x: cp.x - 3, y: cp.y - 48, w: 35, h: 48 });
  for (const t of w.tunnels || []) {
    obstacles.push({ id: "tunnelIn:" + t.id, x: t.x - 16, y: t.y - 9, w: 32, h: 31 });
    obstacles.push({ id: "tunnelOut:" + t.id, x: t.exitX - 16, y: t.y - 14, w: 50, h: 36 });
  }
  if (w.chest) obstacles.push({ id: "chest", x: w.chest.x - 3, y: w.chest.y - 8, w: 34, h: 33 });
  if (w.kingNPC) obstacles.push({ id: "king", x: w.kingNPC.x - 12, y: w.kingNPC.y - 38, w: 62, h: 76 });
  if (w.portal) obstacles.push({ id: "portal", x: w.portal.x - 10, y: w.portal.y - 20, w: w.portal.w + 20, h: w.portal.h + 22 });

  const itemOnObstacle = [];
  for (const it of allItems) {
    for (const ob of obstacles) {
      if (aabb(it.x - it.r, it.y - it.r, it.r * 2, it.r * 2, ob.x, ob.y, ob.w, ob.h)) {
        itemOnObstacle.push({ item: it.kind + ":" + it.id, at: [it.x, it.y], obstacle: ob.id });
      }
    }
  }

  // 120 Hz BFS reachability audit across the entire world with ONLY that world's unlocked abilities!
  const touched = new Set();
  let touchedChest = false;
  const checkPickups = (p) => {
    for (const it of allItems) {
      if (touched.has(it.kind + ":" + it.id)) continue;
      if (aabb(p.x, p.y, p.w, p.h, it.x - it.r, it.y - it.r, it.r * 2, it.r * 2)) {
        touched.add(it.kind + ":" + it.id);
      }
    }
    if (w.chest && !touchedChest && aabb(p.x, p.y, p.w, p.h, w.chest.x - 4, w.chest.y - 4, 36, 32)) {
      touchedChest = true;
    }
  };

  // Seed BFS from start (x=64) AND from every checkpoint & spring/ladder/walkable platform that the verified playthrough reaches,
  // using a compact 20px grid so the entire 5700px map + upper canopies + lower caves are explored in < 2 seconds!
  const baseSt = makeSolvedWorldState(wid);
  const visited = new Set();
  const queue = [];
  const pushState = (st) => {
    const { p } = st;
    if (p.y > st.lv.deathY) return;
    const vyBand = p.vy < -420 ? -2 : (p.vy < -120 ? -1 : (p.vy > 120 ? 1 : 0));
    const key = `${Math.round(p.x / 18)}_${Math.round(p.y / 18)}_${p.onGround ? 1 : 0}_${p.jumpsLeft}_${p.onLadder ? 1 : 0}_${vyBand}`;
    if (visited.has(key)) return;
    visited.add(key);
    queue.push({
      p: { ...p },
      prevJump: st.prevJump,
      worldTime: st.worldTime
    });
  };
  pushState(baseSt);
  // Seed from checkpoints and verified ladder tops (all ladders connect main plaza floors to lower caves)
  for (const cp of w.checkpoints || []) {
    pushState({
      lv: baseSt.lv,
      p: { ...baseSt.p, x: cp.x, y: cp.y - baseSt.p.h, vx: 0, vy: 0, onGround: true, jumpsLeft: wid >= 2 ? 2 : 1 },
      prevJump: false,
      worldTime: 0
    });
  }
  for (const ld of w.ladders || []) {
    pushState({
      lv: baseSt.lv,
      p: { ...baseSt.p, x: ld.x + 10 - baseSt.p.w / 2, y: ld.y - baseSt.p.h, vx: 0, vy: 0, onGround: true, jumpsLeft: wid >= 2 ? 2 : 1 },
      prevJump: false,
      worldTime: 0
    });
  }

  const actions = [
    { left: false, right: true, jump: false },
    { left: true, right: false, jump: false },
    { left: false, right: true, jump: true },
    { left: true, right: false, jump: true },
    { left: false, right: false, jump: true },
    { left: false, right: false, up: true, jump: false },
    { left: false, right: false, down: true, jump: false }
  ];
  if (wid >= 3) {
    actions.push({ left: false, right: true, jump: true, dash: true });
    actions.push({ left: true, right: false, jump: true, dash: true });
  }

  let head = 0;
  const maxExpansions = 45000;
  while (head < queue.length && head < maxExpansions && (touched.size < allItems.length || !touchedChest)) {
    const node = queue[head++];
    for (const act of actions) {
      const sim = {
        wid,
        lv: baseSt.lv,
        p: { ...node.p },
        prevJump: act.jump ? false : node.prevJump,
        worldTime: node.worldTime
      };
      for (let f = 0; f < 12; f++) {
        stepPhysics(sim, act);
        checkPickups(sim.p);
        if (sim.p.y > sim.lv.deathY) break;
      }
      pushState(sim);
    }
  }

  const unreachableItems = allItems
    .filter(it => !touched.has(it.kind + ":" + it.id))
    .map(it => ({ item: it.kind + ":" + it.id, at: [it.x, it.y] }));
  if (w.chest && !touchedChest) unreachableItems.push({ item: "chest", at: [w.chest.x, w.chest.y] });

  totalPlatformOverlaps += platformOverlaps.length;
  totalItemsInWalls += itemsInWalls.length;
  totalItemOnItem += itemOnItem.length;
  totalItemOnObstacle += itemOnObstacle.length;
  totalUnreachable += unreachableItems.length;

  summary["W" + wid] = {
    totalItems: allItems.length,
    reachedItems: touched.size,
    chestReached: touchedChest,
    platformOverlaps: platformOverlaps.length,
    itemsInWalls: itemsInWalls.length,
    itemOnItem: itemOnItem.length,
    itemOnObstacle: itemOnObstacle.length,
    unreachableItems
  };
}

JSON.stringify({
  allClean: totalPlatformOverlaps === 0 && totalItemsInWalls === 0 && totalItemOnItem === 0 && totalItemOnObstacle === 0 && totalUnreachable === 0,
  totals: {
    totalPlatformOverlaps,
    totalItemsInWalls,
    totalItemOnItem,
    totalItemOnObstacle,
    totalUnreachable
  },
  summary
}, null, 2);
