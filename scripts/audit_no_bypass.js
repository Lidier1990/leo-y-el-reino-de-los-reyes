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

function makeWorldState(wid, maxAbilities = true) {
  const lv = JSON.parse(JSON.stringify(allWorlds[wid]));
  lv.platforms.forEach(p => { if (p.active === undefined) p.active = true; });
  lv.gates.forEach(g => { g.open = !!g.open; });
  (lv.crates || []).forEach(c => { c.vx = 0; c.vy = 0; c.latched = false; });
  (lv.plates || []).forEach(p => { p.pressed = false; });
  const p = {
    x: 64, y: lv.groundY - 44, w: 26, h: 44, baseH: 44,
    vx: 0, vy: 0, facingLeft: false, onGround: true, onLadder: false,
    coyoteTimer: 0.10, jumpBuffer: 0, jumpsLeft: 2,
    doubleJump: true,
    glide: maxAbilities ? true : wid >= 4,
    powerJump: maxAbilities ? true : wid >= 5,
    dash: maxAbilities ? true : wid >= 3,
    dashTimer: 0, dashCooldown: 0, dashDir: 1,
    jumpCutApplied: false, manualJump: false, falls: 0, carryingItem: null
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
    const maxSpeed = keys.crouch && p.onGround ? 75 : (p.carryingItem ? 172 : 202);
    const targetVx = moveDir * maxSpeed;
    const accel = p.onGround ? (moveDir !== 0 ? 1620 : 1920) : 1220;
    if (p.vx < targetVx) p.vx = Math.min(targetVx, p.vx + accel * dt);
    else if (p.vx > targetVx) p.vx = Math.max(targetVx, p.vx - accel * dt);
  }

  const jumpJustPressed = !!keys.jump && !st.prevJump;
  st.prevJump = !!keys.jump;
  if (jumpJustPressed) p.jumpBuffer = 0.10;
  else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;

  if (p.onGround) {
    p.coyoteTimer = 0.10; p.manualJump = false; p.jumpsLeft = 2;
  } else if (p.coyoteTimer > 0) p.coyoteTimer -= dt;

  if (p.onLadder && touchingLadder) {
    p.x = touchingLadder.x + 10 - p.w / 2; p.vx = 0;
    p.vy = keys.down ? 115 : (keys.jump || keys.up) ? -125 : 0;
    if (keys.down && p.y + p.h >= touchingLadder.y + touchingLadder.h) {
      p.y = touchingLadder.y + touchingLadder.h - p.h; p.vy = 0; p.onLadder = false;
    }
    p.jumpBuffer = 0; p.jumpsLeft = 2;
    if (p.y + p.h <= touchingLadder.y + 4 && (keys.jump || keys.up)) {
      p.y = touchingLadder.y - p.h; p.vy = 0; p.onGround = true; p.onLadder = false;
    }
  } else {
    const baseJumpV = p.powerJump ? -395 : -378;
    if (p.jumpBuffer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = baseJumpV; p.onGround = false; p.coyoteTimer = 0; p.jumpBuffer = 0;
        p.jumpsLeft = 1; p.jumpCutApplied = false; p.manualJump = true;
      } else if (p.jumpsLeft > 0) {
        p.vy = baseJumpV * 0.91; p.jumpsLeft = 0; p.jumpBuffer = 0;
        p.jumpCutApplied = false; p.manualJump = true;
      }
    }
    if (!keys.jump && p.vy < 0 && !p.jumpCutApplied && p.manualJump && !p.onLadder) {
      p.vy *= 0.45; p.jumpCutApplied = true;
    }
    const gliding = p.glide && keys.jump && p.vy > 45 && !p.onGround;
    p.vy = Math.min(gliding ? 135 : 540, p.vy + (gliding ? 320 : 940) * dt);
    if (p.dashTimer > 0) { p.vx = p.dashDir * 430; p.vy = 0; }
  }

  p.x += p.vx * dt;
  if (p.x < 8) { p.x = 8; p.vx = 0; }
  if (p.x > lv.width - p.w - 8) { p.x = lv.width - p.w - 8; p.vx = 0; }

  for (const pl of lv.platforms) {
    if (!pl.solidBlock || !pl.active || pl.invisible) continue;
    if (aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
      if (p.vx > 0) p.x = pl.x - p.w;
      else if (p.vx < 0) p.x = pl.x + pl.w;
      p.vx = 0;
    }
  }
  for (const gt of lv.gates) {
    if (gt.open) continue;
    if (aabb(p.x, p.y, p.w, p.h, gt.x, gt.y, gt.w, gt.h)) {
      if (p.x + p.w / 2 < gt.x + gt.w / 2) p.x = gt.x - p.w;
      else p.x = gt.x + gt.w;
      p.vx = 0;
    }
  }

  const prevBottom = p.y + p.h;
  p.y += p.vy * dt;
  p.onGround = false;
  let landedPlatId = null;

  for (const pl of lv.platforms) {
    if (!pl.active || pl.invisible) continue;
    if (pl.solidBlock) {
      if (aabb(p.x, p.y, p.w, p.h, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vy >= 0 && prevBottom <= pl.y + 8) {
          p.y = pl.y - p.h; p.vy = 0; p.onGround = true; landedPlatId = pl.id;
        } else if (p.vy < 0) {
          p.y = pl.y + pl.h; p.vy = 0;
        }
      }
      continue;
    }
    if (p.x + p.w - 4 <= pl.x || p.x + 4 >= pl.x + pl.w) continue;
    if (p.onLadder && touchingLadder && keys.down && pl.y >= touchingLadder.y - 5 && pl.y < touchingLadder.y + touchingLadder.h - 5 && touchingLadder.x + 10 >= pl.x - 4 && touchingLadder.x + 10 <= pl.x + pl.w + 4) continue;
    if (p.vy >= 0 && prevBottom <= pl.y + 11 && (p.y + p.h) >= pl.y) {
      p.y = pl.y - p.h; p.vy = 0; p.onGround = true; landedPlatId = pl.id;
      if (pl.dx) p.x += pl.dx;
      break;
    }
  }

  for (const cr of (lv.crates || [])) {
    if ((p.x + p.w - 3 > cr.x) && (p.x + 3 < cr.x + cr.w) && p.vy >= 0 && prevBottom <= cr.y + 9 && (p.y + p.h) >= cr.y) {
      p.y = cr.y - p.h; p.vy = 0; p.onGround = true; landedPlatId = "crate_" + cr.id;
    }
  }

  if (p.y > lv.deathY) { p.falls++; return "dead"; }

  for (const sp of lv.springs) {
    if (aabb(p.x, p.y, p.w, p.h, sp.x, sp.y - 4, sp.w, sp.h + 4) && p.vy >= 0) {
      p.vy = -Math.abs(sp.power); p.onGround = false; p.jumpsLeft = 1; landedPlatId = null;
    }
  }
  return landedPlatId;
}

/**
 * Multi-hop 120Hz BFS Reachability Explorer!
 * Given a world configuration (e.g. one specific bridge unbuilt or one gate closed or Adri hidden),
 * explores EVERY reachable standing point via walking, dropping off edges ("desniveles"),
 * single/double/power jumps, delayed air-jumps, single/double dashes, Panda glide, springs, ladders, and enemy stomps!
 */
function resetPlayer(st, x, y) {
  const p = st.p;
  p.x = x; p.y = y; p.vx = 0; p.vy = 0;
  p.facingLeft = false; p.onGround = true; p.onLadder = false;
  p.coyoteTimer = 0.10; p.jumpBuffer = 0; p.jumpsLeft = 2;
  p.dashTimer = 0; p.dashCooldown = 0; p.dashDir = 1;
  p.jumpCutApplied = false; p.manualJump = false;
  st.prevJump = false; st.worldTime = 0;
}

function findBypass(wid, setupFn, forbiddenPredicate, startX = 64, startY = null) {
  const st = makeWorldState(wid, true); // MAX ABILITIES EVEN IN WORLD 1!
  setupFn(st.lv);
  const base = st;
  const sY = startY !== null ? startY : base.lv.groundY - 44;

  const visited = new Set();
  const queue = [{ x: startX, y: sY, via: "spawn" }];
  visited.add(Math.round(startX / 45) + ":" + Math.round(sY / 24));

  const tryRecord = (x, y, via) => {
    if (forbiddenPredicate(x, y, base.lv)) return { bypassed: true, atX: Math.round(x), atY: Math.round(y + 44), via };
    if (Math.abs(x - startX) > 950) return null;
    const key = Math.round(x / 45) + ":" + Math.round(sY === y ? y / 24 : y / 24);
    if (!visited.has(key) && queue.length < 160) {
      visited.add(key);
      queue.push({ x, y, via });
    }
    return null;
  };

  // Pre-build maneuver recipes (direction x jumpMode x airDelay x dashMode)
  const maneuvers = [];
  for (const dir of [1, -1]) {
    // 1. Pure walk / drop off edge with glide + late air-jump + dash ("desnivel" & under-lintel explorer!)
    for (const airAt of [0, 35, 70, 105]) {
      maneuvers.push({ dir, j1Hold: 0, airAt, dash1: airAt ? airAt + 8 : 20, dash2: 85, glide: true });
    }
    // 2. Full Jump + Double Jump + Single/Double Dash + Glide at all timings
    for (const airAt of [18, 36, 58, 88]) {
      for (const useDash of [false, true]) {
        maneuvers.push({
          dir, j1Hold: 30, airAt,
          dash1: useDash ? 12 : -1,
          dash2: useDash ? airAt + 10 : -1,
          glide: true
        });
      }
    }
  }

  let head = 0;
  while (head < queue.length) {
    const node = queue[head++];

    // A) Walk left & right along current floor, testing ladders & springs encountered
    for (const dir of [1, -1]) {
      resetPlayer(st, node.x, node.y);
      for (let f = 0; f < 220; f++) {
        const res = stepPhysics(st, { right: dir > 0, left: dir < 0 });
        if (res === "dead") break;
        if (forbiddenPredicate(st.p.x, st.p.y, st.lv)) {
          return { bypassed: true, atX: Math.round(st.p.x), atY: Math.round(st.p.y + 44), via: node.via + " -> walk(" + dir + ")" };
        }
        if (st.p.onGround && f % 20 === 0) {
          const hit = tryRecord(st.p.x, st.p.y, node.via + "->walk");
          if (hit) return hit;
        }
      }
    }

    // B) Climb any nearby ladder up or down
    for (const ld of base.lv.ladders) {
      if (Math.abs((node.x + 13) - (ld.x + 10)) < 55 && node.y + 44 >= ld.y - 8 && node.y <= ld.y + ld.h + 8) {
        for (const up of [true, false]) {
          resetPlayer(st, ld.x - 3, node.y);
          for (let f = 0; f < 260; f++) {
            if (stepPhysics(st, { up, down: !up }) === "dead") break;
            if (st.p.onGround && !st.p.onLadder) {
              const hit = tryRecord(st.p.x, st.p.y, node.via + "->ladder_" + ld.id);
              if (hit) return hit;
            }
          }
        }
      }
    }

    // C) Enemy stomp boost if an enemy patrols near node!
    for (const en of base.lv.enemies) {
      if (Math.abs(node.y + 44 - (en.y + en.h)) < 45 && node.x >= en.minX - 90 && node.x <= en.maxX + 90) {
        for (const dir of [1, -1]) {
          resetPlayer(st, dir > 0 ? en.maxX : en.minX, en.y - 44);
          st.p.vy = -395; st.p.onGround = false; st.p.coyoteTimer = 0; st.p.jumpsLeft = 1;
          for (let f = 0; f < 180; f++) {
            const j2 = (f === 36);
            if (j2) st.prevJump = false;
            const d = (f === 46);
            if (stepPhysics(st, { right: dir > 0, left: dir < 0, jump: j2 || f < 30 || st.p.vy > 40, dash: d }) === "dead") break;
            if (forbiddenPredicate(st.p.x, st.p.y, st.lv)) {
              return { bypassed: true, atX: Math.round(st.p.x), atY: Math.round(st.p.y + 44), via: node.via + " -> stomp_" + en.id };
            }
            if (st.p.onGround && f > 5) {
              const hit = tryRecord(st.p.x, st.p.y, node.via + "->stomp_" + en.id);
              if (hit) return hit;
              break;
            }
          }
        }
      }
    }

    // D) Run all airborne & drop-down maneuvers from this standing node!
    for (const m of maneuvers) {
      resetPlayer(st, node.x, node.y);
      let airFrames = 0, usedAir = false;
      for (let f = 0; f < 220; f++) {
        let wantJump = false;
        if (f < m.j1Hold) wantJump = true;
        if (!st.p.onGround) {
          airFrames++;
          if (m.airAt > 0 && !usedAir && airFrames >= m.airAt) {
            st.prevJump = false;
            wantJump = true;
            usedAir = true;
          } else if (m.glide && st.p.vy > 40) {
            wantJump = true;
          }
        }
        const wantDash = (airFrames === m.dash1 || airFrames === m.dash2);
        const res = stepPhysics(st, { right: m.dir > 0, left: m.dir < 0, jump: wantJump, dash: wantDash });
        if (res === "dead") break;
        if (forbiddenPredicate(st.p.x, st.p.y, st.lv)) {
          return {
            bypassed: true,
            atX: Math.round(st.p.x),
            atY: Math.round(st.p.y + 44),
            via: node.via + ` -> air(dir=${m.dir},j1=${m.j1Hold},air=${m.airAt},d1=${m.dash1})`
          };
        }
        if (st.p.onGround && airFrames > 3) {
          const hit = tryRecord(st.p.x, st.p.y, node.via + `->hop(${Math.round(st.p.x)},${Math.round(st.p.y + 44)})`);
          if (hit) return hit;
          break;
        }
      }
    }
  }
  return { bypassed: false, statesExplored: visited.size };
}

// Define EVERY critical mechanism across Worlds 1..6 to audit!
const auditReport = [];

// A) Audit ALL 13 BRIDGES across Worlds 1..6 (including drop-down into ravine, rescue spring, glide, double dash!)
for (const wid of [1, 2, 3, 4, 5, 6]) {
  const w = allWorlds[wid];
  for (const br of w.bridges) {
    const check = findBypass(
      wid,
      lv => {
        // Open gates before this bridge, keep ONLY this bridge unbuilt!
        lv.gates.forEach(g => { if (g.x < br.x) g.open = true; });
        lv.platforms.forEach(p => { if (p.invisible && p.x < br.x) p.invisible = false; });
        lv.bridges.forEach(b => {
          if (b.id !== br.id && b.x < br.x) {
            b.built = true;
            const pl = lv.platforms.find(q => q.id === b.platformId);
            if (pl) pl.active = true;
          }
        });
      },
      // Forbidden: reaching the east bank (x >= br.x + br.w - 14 AND feet at or above br.y + 12)!
      (x, y) => (x + 26 >= br.x + br.w + 4) && (y + 44 <= br.y + 16),
      Math.max(64, br.x - 160),
      br.y - 44
    );
    auditReport.push({ world: wid, type: "bridge", id: br.id, ...check });
  }
}

// B) Audit ALL GATES across Worlds 1..6 (ensuring no gate can be jumped over, roof-walked over, or dropped under!)
for (const wid of [1, 2, 3, 4, 5, 6]) {
  const w = allWorlds[wid];
  for (const gt of w.gates) {
    // Determine floor where Leo approaches this gate
    const startFloorY = gt.y + gt.h;
    const check = findBypass(
      wid,
      lv => {
        // Open everything STRICTLY BEFORE this gate (x < gt.x - 30), keep gt CLOSED!
        lv.gates.forEach(g => { if (g.id !== gt.id && g.x < gt.x - 25) g.open = true; });
        lv.bridges.forEach(b => {
          if (b.x < gt.x) {
            b.built = true;
            const pl = lv.platforms.find(q => q.id === b.platformId);
            if (pl) pl.active = true;
          }
        });
        lv.platforms.forEach(p => { if (p.invisible && p.x < gt.x) p.invisible = false; });
      },
      // Forbidden: getting past gt.x + gt.w + 8 at the target elevation (or reaching a higher floor gated by gt!)
      (x, y, lv) => {
        if (wid === 4 && gt.id === "gate_w4_belcebu") {
          return x < gt.x - 10 && y + 44 <= 65;
        }
        if (wid === 4 && gt.id === "gate_w4_lift1") return (x > gt.x + gt.w + 4 && y + 44 <= 260) || (y + 44 <= 64 && x > 1200);
        if (wid === 4 && gt.id === "gate_w4_lift2") return (x > gt.x + gt.w + 4 && y + 44 <= 65) || (y + 44 <= -125);
        if (wid === 4 && (gt.id === "gate_w4_unit" || gt.id === "gate_w4_lift3")) {
          const p4X = lv.platforms.find(p => p.id === "w4_p4_west").x;
          return (x > gt.x + gt.w + 4 && y + 44 <= -125) || (y + 44 <= -315 && x >= p4X - 5);
        }
        if (wid === 5 && gt.id === "gate_w5_belcebu") {
          // Belcebú gate seals the lower canyon relic chamber (y_feet > 155), while Cloud Summit (y_feet <= 90) is the intentional upper route!
          return x > gt.x + gt.w + 4 && y + 44 > 155 && y + 44 <= 260;
        }
        if (wid === 5 && gt.id === "gate_w5_lift") return (x > gt.x + gt.w + 4 && y + 44 <= 335) || (x >= gt.x - 5 && y + 44 <= 155);
        // Underground cave gates: forbidden to pass gt.x + gt.w inside cave OR reach east exit meadow!
        if (startFloorY > 300) {
          return (x > gt.x + gt.w + 4 && y + 44 > 280 && y + 44 <= startFloorY + 12) || (wid === 1 && x >= gt.x + gt.w + 15 && y + 44 <= 230);
        }
        return x > gt.x + gt.w + 6 && y + 44 <= startFloorY + 20;
      },
      wid === 4 && gt.id === "gate_w4_belcebu" ? gt.x + 60 : Math.max(64, gt.x - 140),
      startFloorY - 44
    );
    auditReport.push({ world: wid, type: "gate", id: gt.id, ...check });
  }
}

// C) Audit ALL 6 ADRI SEQUENCES across Worlds 1..6 (ensuring the target platform/item/runes cannot be reached while Adri platforms remain invisible!)
const adriTargets = [
  { wid: 1, targetPlat: "adri_number8", startX: 2980, startY: 220 - 44 },
  { wid: 2, targetPlat: "w2_canopy_sun", startX: 1960, startY: 64 - 44 },
  { wid: 3, targetPlat: "w3_camA_runes", startX: 1320, startY: 88 - 44 },
  { wid: 4, targetPlat: "w4_p3_high_island", startX: 2620, startY: -130 - 44 },
  { wid: 5, targetPlat: "w5_i4_sky15", startX: 3500, startY: 150 - 44 },
  { wid: 6, targetPlat: "w6_upper_west", startX: 1620, startY: 252 - 44 }
];
for (const at of adriTargets) {
  const tp = allWorlds[at.wid].platforms.find(p => p.id === at.targetPlat);
  const check = findBypass(
    at.wid,
    lv => {
      // Open gates before Adri, build bridges BEFORE Adri, but keep ALL invisible platforms INVISIBLE!
      lv.gates.forEach(g => { if (g.x < tp.x) g.open = true; });
      lv.bridges.forEach(b => {
        if (b.x < tp.x) {
          b.built = true;
          const pl = lv.platforms.find(q => q.id === b.platformId);
          if (pl) pl.active = true;
        }
      });
    },
    (x, y) => x + 22 > tp.x && x + 4 < tp.x + tp.w && Math.abs((y + 44) - tp.y) <= 8,
    at.startX,
    at.startY
  );
  auditReport.push({ world: at.wid, type: "adri", id: at.targetPlat, ...check });
}

const bypasses = auditReport.filter(r => r.bypassed);
JSON.stringify({
  totalMechanismsAudited: auditReport.length,
  bypassCount: bypasses.length,
  bypasses
}, null, 2);
