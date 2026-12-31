const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
ObjC.import('Foundation');

function readJSON(path) {
  const s = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null);
  if (!s) throw new Error("Failed to read " + path);
  return JSON.parse(ObjC.unwrap(s));
}
function writeJSON(path, obj) {
  const ns = $(JSON.stringify(obj, null, 2));
  const ok = ns.writeToFileAtomicallyEncodingError(path, true, $.NSUTF8StringEncoding, null);
  if (!ok) throw new Error("Failed to write " + path);
}

const all = readJSON(REPO_ROOT + '/data/base_worlds_1_to_6.json');

/**
 * Helper: Raise any 68px doorway gate to 78px so Leo's 73px-tall HD panda hood never clips the stone arch above!
 */
function raiseGateHeadroom(w, gateId, towerId, minH = 78) {
  const g = w.gates.find(q => q.id === gateId);
  if (!g || g.h >= minH) return;
  const floorY = g.y + g.h;
  g.h = minH;
  g.y = floorY - minH;
  if (towerId) {
    const t = w.platforms.find(p => p.id === towerId);
    if (t) {
      t.y = -900;
      t.h = g.y - (-900);
      t.stoneArch = true;
    }
  }
}

/**
 * Helper: Seals a Papá bridge with:
 *  - 500px span + 78px sprite headroom (zero panda-ear clipping!) + 360px Royal Covered Stone Gallery + -900 Gatehouse Tower
 *  - 204px deep un-climbable ravine + sheer solid east cliff
 *  - Open 72px West Geyser Well covered by a thin 16px wooden hatch (`woodDeck: true`) so Leo NEVER passes visually through solid stone rock!
 */
function sealBridge(w, brId, opts) {
  const {
    brX, brY, span = 500,
    lintelW = 316,
    addTerraceCoins = true,
    westBankId, eastBankId,
    removePlatformIds = [],
    removeLadderIds = [],
    removeSpringIds = [],
    shiftAfterX = null,
    useExistingFloorBelow = false
  } = opts;

  w.platforms = w.platforms.filter(p => !removePlatformIds.includes(p.id));
  w.ladders = w.ladders.filter(l => !removeLadderIds.includes(l.id));
  w.springs = w.springs.filter(s => !removeSpringIds.includes(s.id));

  if (shiftAfterX && shiftAfterX.dx !== 0) {
    const { fromX, dx } = shiftAfterX;
    w.width += dx;
    w.regions.forEach(r => {
      if (r.x1 >= fromX) r.x1 += dx;
      if (r.x2 >= fromX) r.x2 += dx;
    });
    w.platforms.forEach(p => {
      if (p.id === westBankId) return;
      if (p.x >= fromX) {
        p.x += dx;
        if (p.baseX !== undefined) p.baseX += dx;
      } else if (p.x + p.w > fromX && !p.solidBlock) {
        p.w += dx;
      }
    });
    w.ladders.forEach(l => { if (l.x >= fromX) l.x += dx; });
    w.bridges.forEach(b => { if (b.id !== brId && b.x >= fromX) { b.x += dx; b.promptX += dx; } });
    w.springs.forEach(s => { if (s.x >= fromX) s.x += dx; });
    w.gates.forEach(g => { if (g.x >= fromX) g.x += dx; });
    (w.crates || []).forEach(c => {
      if (c.x >= fromX) { c.x += dx; if (c.minX !== undefined) c.minX += dx; if (c.maxX !== undefined) c.maxX += dx; }
    });
    (w.plates || []).forEach(p => { if (p.x >= fromX) p.x += dx; });
    (w.buriedSpots || []).forEach(b => { if (b.x >= fromX) b.x += dx; });
    (w.tunnels || []).forEach(t => { if (t.x >= fromX) { t.x += dx; t.exitX += dx; } });
    (w.carryItems || []).forEach(i => { if (i.x >= fromX) i.x += dx; });
    (w.altars || []).forEach(a => { if (a.x >= fromX) a.x += dx; });
    (w.mirrors || []).forEach(m => { if (m.x >= fromX) m.x += dx; if (m.beamToX >= fromX) m.beamToX += dx; });
    if (w.memoryGroup) w.memoryGroup.switches.forEach(s => { if (s.x >= fromX) s.x += dx; });
    w.enemies.forEach(e => { if (e.x >= fromX) { e.x += dx; e.minX += dx; e.maxX += dx; } });
    w.checkpoints.forEach(c => { if (c.x >= fromX) c.x += dx; });
    if (w.chest && w.chest.x >= fromX) w.chest.x += dx;
    if (w.secretRoom && w.secretRoom.x >= fromX) w.secretRoom.x += dx;
    w.hearts.forEach(h => { if (h.x >= fromX) h.x += dx; });
    w.stars.forEach(s => { if (s.x >= fromX) s.x += dx; });
    w.coins.forEach(c => { if (c.x >= fromX) c.x += dx; });
    w.signs.forEach(s => { if (s.x >= fromX) s.x += dx; });
    if (w.kingNPC && w.kingNPC.x >= fromX) w.kingNPC.x += dx;
    if (w.portal && w.portal.x >= fromX) w.portal.x += dx;
  }

  const westPl = w.platforms.find(p => p.id === westBankId);
  if (westPl) {
    // If there is a deep ravine with a rescue geyser below, end solid ground at brX - 72 and bridge the 72px geyser well with a thin wooden hatch!
    westPl.w = (useExistingFloorBelow ? brX : (brX - 72)) - westPl.x;
  }
  const eastPl = w.platforms.find(p => p.id === eastBankId);
  if (eastPl) {
    const oldRight = eastPl.x + eastPl.w;
    eastPl.x = brX + span;
    eastPl.w = Math.max(150, oldRight - eastPl.x);
  }

  const br = w.bridges.find(b => b.id === brId);
  br.x = brX;
  br.y = brY;
  br.w = span;
  br.promptX = brX - 42;
  br.promptY = brY - 24;

  const brPlat = w.platforms.find(p => p.id === br.platformId);
  brPlat.x = brX;
  brPlat.y = brY;
  brPlat.w = span;
  brPlat.active = false;

  // 1. 78px headroom Royal Brick Gatehouse Tower + Walkable Brick Rooftop Terrace ("Almena del Puente") + East Bridge Access Step!
  //    - Before Papá builds the bridge, the tower + terrace ceiling physically prevent any aerial/glide bypass.
  //    - Once Papá builds the bridge, Leo crosses to the east side, hops up `_step` (56px), and climbs onto `_lintel` (58px) to collect real rewards!
  const clearanceTop = brY - 78;
  const terraceTop = clearanceTop - 36; // brY - 114
  const stepX = brX + 24 + lintelW + 20;
  const stepY = brY - 56;
  w.platforms.push(
    { id: brId + "_wtower", x: brX - 24, y: -900, w: 48, h: clearanceTop - (-900), active: true, solidBlock: true, stoneArch: true, archTrimBottom: true },
    { id: brId + "_lintel", x: brX + 24, y: terraceTop, w: lintelW, h: 36, active: true, solidBlock: true, stoneArch: true, archTrimBottom: true },
    { id: brId + "_step", x: stepX, y: stepY, w: 78, h: 18, active: true }
  );
  // Guiding coin above the access step so the player immediately sees how to climb up onto the brick terrace!
  w.coins.push({ id: "c_" + brId + "_step", x: Math.round(stepX + 39), y: stepY - 26 });
  if (addTerraceCoins) {
    w.coins.push(
      { id: "c_" + brId + "_t1", x: Math.round(brX + 24 + lintelW * 0.25), y: terraceTop - 26 },
      { id: "c_" + brId + "_t2", x: Math.round(brX + 24 + lintelW * 0.52), y: terraceTop - 38 },
      { id: "c_" + brId + "_t3", x: Math.round(brX + 24 + lintelW * 0.78), y: terraceTop - 26 }
    );
  }

  // 2. Deep Un-Climbable Ravine (brY + 204) + Open 72px West Geyser Well with Wooden Hatch (`woodDeck: true`)
  if (!useExistingFloorBelow) {
    const basinY = brY + 204;
    const deckId = brId + "_well_deck";
    const westBot = westPl ? (westPl.y + westPl.h) : (brY + 55);
    const eastBot = eastPl ? (eastPl.y + eastPl.h) : (brY + 55);
    w.deathY = Math.max(w.deathY, basinY + 150);
    w.cameraBottom = Math.max(w.cameraBottom, basinY - 110);
    w.platforms.push(
      { id: deckId, x: brX - 72, y: brY, w: 72, h: 16, active: true, woodDeck: true },
      { id: brId + "_wcliff", x: brX - 104, y: westBot, w: 32, h: (basinY + 55) - westBot, active: true, solidBlock: true, stoneArch: true },
      { id: brId + "_basin", x: brX - 72, y: basinY, w: span + 72, h: 55, active: true },
      { id: brId + "_ecliff", x: brX + span, y: eastBot, w: 36, h: (basinY + 55) - eastBot, active: true, solidBlock: true, stoneArch: true }
    );
    w.springs.push({
      id: "sp_" + brId + "_rescue",
      x: brX - 54,
      y: basinY - 12,
      w: 26,
      h: 12,
      power: -648,
      targetPlatform: deckId
    });
  }
}

/* ============================================================================
   SEAL & POLISH WORLD 1 (Valle de los Números)
   ============================================================================ */
{
  const w1 = all[1];
  w1.platforms.find(p => p.id === "pl_r1_drop").y = 168;
  raiseGateHeadroom(w1, "gate_r1", "pl_r1_arch", 78);
  raiseGateHeadroom(w1, "gate_r3", "pl_r3_cliff_arch", 78);

  // Make R3 stepped altar pedestals SOLID STONE BLOCKS (`solidBlock: true`) so Leo NEVER walks inside them (Screenshot 1 fix!)
  const r3Ground = w1.platforms.find(p => p.id === "pl_r3_ground");
  const pedStep = w1.platforms.find(p => p.id === "pl_r3_ped_step");
  const pedTop = w1.platforms.find(p => p.id === "pl_r3_ped_top");
  r3Ground.w = pedStep.x - r3Ground.x; // Clean flush seam, no double grass!
  pedStep.w = pedTop.x - pedStep.x;
  pedStep.h = 30; // 222..252 flush with ground!
  pedStep.solidBlock = true;
  pedTop.h = 60; // 192..252 flush with ground!
  pedTop.solidBlock = true;

  // Widen pl_r2_west so there is solid bank + 72px wooden geyser deck before Bridge 1
  w1.platforms.find(p => p.id === "pl_r2_west").w = 165; // 800..965
  sealBridge(w1, "b1", {
    brX: 965, brY: 252, span: 500,
    addTerraceCoins: false,
    westBankId: "pl_r2_west", eastBankId: "pl_r3_ground",
    removePlatformIds: ["pl_r2_basin", "pl_r2_cliff", "pl_r3_heart1"],
    removeLadderIds: ["ladder_r2_rec"],
    shiftAfterX: { fromX: 1280, dx: (965 + 500) - 1280 }
  });
  // Place Heart 1 + 2 golden coins on top of Bridge 1's brick rooftop terrace!
  {
    const lin = w1.platforms.find(p => p.id === "b1_lintel");
    const h1 = w1.hearts.find(h => h.id === "heart_1");
    if (lin && h1) { h1.x = lin.x + 85; h1.y = lin.y - 26; }
    if (lin) {
      w1.coins.push(
        { id: "c_b1_t1", x: lin.x + 165, y: lin.y - 26 },
        { id: "c_b1_t2", x: lin.x + 240, y: lin.y - 26 }
      );
    }
  }

  // Seal Cave R4 Ceiling up to y = -900 with crisp stone masonry
  const step2R4 = w1.platforms.find(p => p.id === "pl_r4_step2");
  const step1R4 = w1.platforms.find(p => p.id === "pl_r4_step1");
  step1R4.x = step2R4.x + 72;
  step1R4.w = 82;
  const caveCeil = w1.platforms.find(p => p.id === "pl_r4_ceiling");
  const caveBot = caveCeil.y + caveCeil.h;
  caveCeil.y = -900;
  caveCeil.h = caveBot - (-900);
  caveCeil.stoneArch = true;
  caveCeil.archTrimBottom = true;

  // Seal Adri's [8] in R5
  w1.platforms = w1.platforms.filter(p => p.id !== "pl_r5_step_down");
  const adri8 = w1.platforms.find(p => p.id === "adri_number8");
  adri8.y = 30;
  w1.carryItems.find(i => i.id === "item_n8").y = 8;
  w1.platforms.find(p => p.id === "intro_adri_1").y = 172;
  w1.platforms.find(p => p.id === "intro_adri_2").y = 124;
  w1.platforms.find(p => p.id === "intro_adri_3").y = 76;

  const altarPlaza = w1.platforms.find(p => p.id === "pl_r5_altar_plaza");
  altarPlaza.y = 200;
  altarPlaza.solidBlock = true; // Clean solid stone step up (+20px) from pl_r5_meadow (y=220)!
  const meadow5 = w1.platforms.find(p => p.id === "pl_r5_meadow");
  meadow5.w = altarPlaza.x - meadow5.x;
  w1.altars.find(a => a.id === "altar_n8").y = 186;
  const gateR5 = w1.gates.find(g => g.id === "gate_r5");
  gateR5.y = 200 - 78; gateR5.h = 78;
  const r5Tower = w1.platforms.find(p => p.id === "pl_r5_tower");
  r5Tower.y = -900; r5Tower.h = gateR5.y - (-900); r5Tower.stoneArch = true; r5Tower.archTrimBottom = true;

  // Trim R4 cave vertical walls flush under pl_r3_ped_top (bot=252) and pl_r5_meadow (bot=275)
  const r4LeftW = w1.platforms.find(p => p.id === "pl_r4_leftwall");
  if (r4LeftW) { const bot = r4LeftW.y + r4LeftW.h; r4LeftW.y = 252; r4LeftW.h = bot - 252; }
  const r4EndW = w1.platforms.find(p => p.id === "pl_r4_endwall");
  if (r4EndW) { const bot = r4EndW.y + r4EndW.h; r4EndW.y = meadow5.y + meadow5.h; r4EndW.h = bot - r4EndW.y; }

  const r6Walk = w1.platforms.find(p => p.id === "pl_r6_walk");
  r6Walk.y = 200;
  r6Walk.w = 270;
  w1.enemies.find(e => e.id === "en_3").y = 182;
  w1.enemies.find(e => e.id === "en_3").baseY = 182;
  const r6Over = w1.platforms.find(p => p.id === "pl_r6_over");
  r6Over.x = r6Walk.x + 42;
  r6Over.y = 148;
  w1.hearts.find(h => h.id === "heart_2").x = r6Over.x + 45;
  w1.hearts.find(h => h.id === "heart_2").y = 123;

  const br2Start = r6Walk.x + r6Walk.w;
  const oldLaunchX = w1.platforms.find(p => p.id === "pl_r6_launch").x;
  sealBridge(w1, "v4_build", {
    brX: br2Start, brY: 200, span: 500,
    westBankId: "pl_r6_walk", eastBankId: "pl_r6_launch",
    removePlatformIds: ["pl_r6_basin", "pl_r6_cliff"],
    removeSpringIds: ["spring_r6_rescue"],
    shiftAfterX: { fromX: oldLaunchX, dx: (br2Start + 500) - oldLaunchX }
  });
  const r6Launch = w1.platforms.find(p => p.id === "pl_r6_launch");
  r6Launch.y = 200;
  const spR6_1 = w1.springs.find(s => s.id === "spring_r6_1");
  spR6_1.y = 188;
  spR6_1.power = -620;
  w1.signs[5].y = 200;
}

/* ============================================================================
   SEAL & POLISH WORLD 2 (Bosque de las Sumas)
   ============================================================================ */
{
  const w2 = all[2];
  w2.platforms.find(p => p.id === "w2_step_pre_br").x = 435;

  const oldForkX = w2.platforms.find(p => p.id === "w2_fork_ground").x;
  sealBridge(w2, "b_w2_1", {
    brX: 720, brY: 252, span: 500,
    westBankId: "w2_start", eastBankId: "w2_fork_ground",
    removePlatformIds: ["w2_basin_1", "w2_cliff_1", "w2_br1_arch"],
    removeLadderIds: ["w2_lad_rec1"],
    shiftAfterX: { fromX: oldForkX, dx: (720 + 500) - oldForkX }
  });

  // Mark w2_fork_ground with hasCaveBelow so HD renderer draws a clean 28px forest floor/ceiling without covering the Roots cave below!
  const forkG = w2.platforms.find(p => p.id === "w2_fork_ground");
  forkG.hasCaveBelow = true;
  forkG.h = 28;

  w2.platforms.find(p => p.id === "w2_adri_1").y = 16;
  w2.platforms.find(p => p.id === "w2_adri_2").y = -32;
  const adri2 = w2.platforms.find(p => p.id === "w2_adri_2");
  w2.platforms.push({ id: "w2_adri_3", x: adri2.x - 110, y: -76, w: 105, h: 18, active: true, invisible: true });
  const cSun = w2.platforms.find(p => p.id === "w2_canopy_sun");
  cSun.y = -116;
  w2.carryItems.find(i => i.id === "item_sun").y = -138;
  const cHeart = w2.platforms.find(p => p.id === "w2_canopy_heart1");
  cHeart.y = -132;
  w2.hearts.find(h => h.id === "w2_h1").y = -157;
  const cAltar = w2.platforms.find(p => p.id === "w2_canopy_altar");
  cAltar.y = 112;
  w2.altars.find(a => a.id === "altar_sun").y = 98;

  // w2_fork_ground (y=252..280, hasCaveBelow=true) already serves as the Roots cave ceiling with bottom trim!
  w2.platforms = w2.platforms.filter(p => p.id !== "w2_roots_ceiling");
  for (const wid of ["w2_roots_leftwall", "w2_roots_endwall"]) {
    const pw = w2.platforms.find(p => p.id === wid);
    if (pw) { const bot = pw.y + pw.h; pw.y = 280; pw.h = bot - 280; }
  }
  const gW2Bel = w2.gates.find(g => g.id === "gate_w2_belcebu");
  gW2Bel.y = 280; gW2Bel.h = 96;

  const uTower = w2.platforms.find(p => p.id === "w2_union_tower");
  const uBot = uTower.y + uTower.h;
  uTower.y = -900; uTower.h = uBot - (-900); uTower.stoneArch = true; uTower.archTrimBottom = true;
  raiseGateHeadroom(w2, "gate_w2_final", "w2_final_tower", 78);
  w2.platforms.find(p => p.id === "w2_final_tower").archTrimBottom = true;

  const uPlaza = w2.platforms.find(p => p.id === "w2_union_plaza");
  forkG.w = uPlaza.x - forkG.x;
  uPlaza.w = 480;
  w2.platforms.find(p => p.id === "w2_arch_mid").x = uPlaza.x + 150;
  const br2X = uPlaza.x + uPlaza.w;
  const oldGroveX = w2.platforms.find(p => p.id === "w2_grove_east").x;
  sealBridge(w2, "v4_build", {
    brX: br2X, brY: 252, span: 500,
    addTerraceCoins: false,
    westBankId: "w2_union_plaza", eastBankId: "w2_grove_east",
    removePlatformIds: ["w2_basin_2", "w2_cliff_2", "w2_br2_arch", "w2_star3_ledge"],
    removeSpringIds: ["sp_w2_rescue2"],
    shiftAfterX: { fromX: oldGroveX, dx: (br2X + 500) - oldGroveX }
  });
  // Place Star 3 (w2_s3) + 2 coins directly on Bridge 2's brick rooftop terrace!
  {
    const lin = w2.platforms.find(p => p.id === "v4_build_lintel");
    const s3 = w2.stars.find(s => s.id === "w2_s3");
    if (lin && s3) { s3.x = lin.x + 95; s3.y = lin.y - 26; }
    if (lin) {
      w2.coins.push(
        { id: "c_w2b2_t1", x: lin.x + 175, y: lin.y - 26 },
        { id: "c_w2b2_t2", x: lin.x + 245, y: lin.y - 26 }
      );
    }
  }

  const groveE = w2.platforms.find(p => p.id === "w2_grove_east");
  const launchW2 = w2.platforms.find(p => p.id === "w2_launch_pad");
  if (groveE && launchW2) groveE.w = launchW2.x - groveE.x;

  // Move w2_star4_branch + w2_s4 clear of w2_final_tower onto an easy jump above v4_sanctuary!
  const sancW2 = w2.platforms.find(p => p.id === "v4_sanctuary");
  const s4BrW2 = w2.platforms.find(p => p.id === "w2_star4_branch");
  if (s4BrW2 && sancW2) {
    s4BrW2.x = sancW2.x + 85;
    s4BrW2.y = sancW2.y - 54;
    s4BrW2.w = 110;
    const s4 = w2.stars.find(s => s.id === "w2_s4");
    if (s4) { s4.x = s4BrW2.x + 55; s4.y = s4BrW2.y - 26; }
  }

  const shroomLedge = w2.platforms.find(p => p.id === "w2_shroom_ledge");
  shroomLedge.y = 74;
  w2.carryItems.find(i => i.id === "item_gem").y = 52;
  w2.springs.find(s => s.id === "sp_w2_gem").power = -615;
  const h2Ledge = w2.platforms.find(p => p.id === "w2_heart2_ledge");
  h2Ledge.y = 36;
  w2.hearts.find(h => h.id === "w2_h2").y = 11;
}

/* ============================================================================
   SEAL & POLISH WORLD 3 (Laberinto de Enigmas)
   ============================================================================ */
{
  const w3 = all[3];
  w3.platforms.find(p => p.id === "w3_ruin_step2").x = 355;
  const oldPlazaX = w3.platforms.find(p => p.id === "w3_plaza_hub").x;
  sealBridge(w3, "b_w3_1", {
    brX: 640, brY: 252, span: 500,
    westBankId: "w3_start", eastBankId: "w3_plaza_hub",
    removePlatformIds: ["w3_basin_1", "w3_cliff_1", "w3_br1_arch"],
    removeLadderIds: ["w3_lad_rec1"],
    shiftAfterX: { fromX: oldPlazaX, dx: (640 + 500) - oldPlazaX }
  });

  // Clean 28px ceiling slab over Crypt Camera B!
  const plazaHub = w3.platforms.find(p => p.id === "w3_plaza_hub");
  plazaHub.hasCaveBelow = true;
  plazaHub.h = 28;

  const camAEntry = w3.platforms.find(p => p.id === "w3_camA_entry");
  w3.platforms.find(p => p.id === "w3_adri_1").x = camAEntry.x + 150;
  w3.platforms.find(p => p.id === "w3_adri_1").y = 38;
  w3.platforms.find(p => p.id === "w3_adri_2").x = camAEntry.x + 265;
  w3.platforms.find(p => p.id === "w3_adri_2").y = -12;
  w3.platforms.push({ id: "w3_adri_3", x: camAEntry.x + 150, y: -62, w: 105, h: 18, active: true, invisible: true });
  const runesPlat = w3.platforms.find(p => p.id === "w3_camA_runes");
  runesPlat.x = camAEntry.x + 275;
  runesPlat.y = -112;
  w3.memoryGroup.switches.forEach((sw, idx) => {
    sw.x = runesPlat.x + 95 + idx * 180;
    sw.y = -112;
  });
  w3.signs[2].x = runesPlat.x + 40;
  w3.signs[2].y = -112;
  const s1Plat = w3.platforms.find(p => p.id === "w3_camA_star1");
  s1Plat.x = runesPlat.x + runesPlat.w + 30;
  s1Plat.y = -148;
  w3.stars.find(s => s.id === "w3_s1").x = s1Plat.x + 30;
  w3.stars.find(s => s.id === "w3_s1").y = -174;
  w3.hearts.find(h => h.id === "w3_h1").x = s1Plat.x + 70;
  w3.hearts.find(h => h.id === "w3_h1").y = -173;
  w3.enemies.find(e => e.id === "w3_en4").y = -156;
  w3.enemies.find(e => e.id === "w3_en4").baseY = -156;

  // w3_plaza_hub (y=252..280, hasCaveBelow=true) serves as Crypt Camera B ceiling!
  w3.platforms = w3.platforms.filter(p => p.id !== "w3_camB_ceiling");
  for (const wid of ["w3_camB_leftwall", "w3_camB_endwall"]) {
    const pw = w3.platforms.find(p => p.id === wid);
    if (pw) { const bot = pw.y + pw.h; pw.y = 280; pw.h = bot - 280; }
  }
  for (const gid of ["gate_w3_crate", "gate_w3_belcebu"]) {
    const g = w3.gates.find(q => q.id === gid);
    g.y = 280; g.h = 104;
  }

  // Reposition coins 10..12 that were stranded in mid-air when w3_camA_runes rose to y = -112
  ["coin_10", "coin_11", "coin_12"].forEach((cid, idx) => {
    const c = w3.coins.find(q => q.id === cid);
    if (c) {
      c.x = runesPlat.x + 185 + idx * 180;
      c.y = runesPlat.y - 28;
    }
  });

  const hubT = w3.platforms.find(p => p.id === "w3_hub_tower");
  const hubBot = hubT.y + hubT.h;
  hubT.y = -900; hubT.h = hubBot - (-900); hubT.stoneArch = true; hubT.archTrimBottom = true;

  const eastPlaza = w3.platforms.find(p => p.id === "w3_east_plaza");
  eastPlaza.w = 340;
  const br2X = eastPlaza.x + eastPlaza.w;
  const oldAscentX = w3.platforms.find(p => p.id === "w3_ascent_base").x;
  sealBridge(w3, "v4_build", {
    brX: br2X, brY: 252, span: 500,
    addTerraceCoins: false,
    westBankId: "w3_east_plaza", eastBankId: "w3_ascent_base",
    removePlatformIds: ["w3_basin_2", "w3_cliff_2", "w3_br2_arch", "w3_star3_ledge"],
    removeSpringIds: ["sp_w3_rescue2"],
    shiftAfterX: { fromX: oldAscentX, dx: (br2X + 500) - oldAscentX }
  });
  // Place Star 3 (w3_s3) + 2 coins directly on Bridge 2's brick rooftop terrace!
  {
    const lin = w3.platforms.find(p => p.id === "v4_build_lintel");
    const s3 = w3.stars.find(s => s.id === "w3_s3");
    if (lin && s3) { s3.x = lin.x + 95; s3.y = lin.y - 26; }
    if (lin) {
      w3.coins.push(
        { id: "c_w3b2_t1", x: lin.x + 175, y: lin.y - 26 },
        { id: "c_w3b2_t2", x: lin.x + 245, y: lin.y - 26 }
      );
    }
  }
  w3.platforms = w3.platforms.filter(p => p.id !== "w3_ascent_over");
  // Move w3_star4_ledge slightly left of v4_sanctuary so it doesn't sit right under sanctuary rock
  const s4W3 = w3.platforms.find(p => p.id === "w3_star4_ledge");
  const sanc3 = w3.platforms.find(p => p.id === "v4_sanctuary");
  s4W3.x = sanc3.x - 125;
  s4W3.y = -45;
  w3.stars.find(s => s.id === "w3_s4").x = s4W3.x + 50;
  w3.stars.find(s => s.id === "w3_s4").y = -71;
}

/* ============================================================================
   SEAL & POLISH WORLD 4 (Torre del Conocimiento)
   ============================================================================ */
{
  const w4 = all[4];
  w4.platforms.find(p => p.id === "w4_glide_land").x = 510;

  const oldP1EastX = w4.platforms.find(p => p.id === "w4_p1_east").x;
  sealBridge(w4, "bridge_w4", {
    brX: 880, brY: 252, span: 500,
    lintelW: 256,
    westBankId: "w4_p1_start", eastBankId: "w4_p1_east",
    removePlatformIds: ["w4_basin_1", "w4_cliff_1", "w4_br1_arch"],
    removeLadderIds: ["w4_lad_rec1"],
    shiftAfterX: { fromX: oldP1EastX, dx: (880 + 500) - oldP1EastX }
  });
  // Place bridge_w4_step cleanly at x=1260 under w4_p2_underslab (90px headroom) so it connects cleanly to bridge_w4_lintel!
  {
    const stp = w4.platforms.find(p => p.id === "bridge_w4_step");
    const cStp = w4.coins.find(c => c.id === "c_bridge_w4_step");
    if (stp) stp.x = 1248;
    if (cStp) cStp.x = 1287;
  }

  const gLift1 = w4.gates.find(g => g.id === "gate_w4_lift1");
  const p2Floor = w4.platforms.find(p => p.id === "w4_p2_floor");
  p2Floor.h = 22;
  const p1EndW = w4.platforms.find(p => p.id === "w4_p1_endwall");
  if (p1EndW) { const bot = p1EndW.y + p1EndW.h; p1EndW.y = p2Floor.y + p2Floor.h; p1EndW.h = bot - p1EndW.y; }
  const archX = gLift1.x - 6, archW = Math.max(40, gLift1.w + 12);
  w4.platforms.push({
    id: "w4_lift1_arch", x: archX, y: p2Floor.y + p2Floor.h, w: archW, h: gLift1.y - (p2Floor.y + p2Floor.h), active: true, solidBlock: true, stoneArch: true, archTrimBottom: true
  });
  // Homologated solid brick ceiling slab right under p2Floor (y = 82..106) + solid brick left vault wall sealing Belcebú's Floor 2 chamber!
  w4.platforms.push({
    id: "w4_p2_underslab", x: p2Floor.x, y: p2Floor.y + p2Floor.h, w: archX - p2Floor.x, h: 24, active: true, solidBlock: true, stoneArch: true, archTrimBottom: true
  });
  const wRoof = w4.platforms.find(p => p.id === "w4_p2_west_roof");
  const gBel4 = w4.gates.find(g => g.id === "gate_w4_belcebu");
  const wRoofBot = wRoof.y + wRoof.h;
  wRoof.x = p2Floor.x - 28;
  wRoof.w = (gBel4.x + gBel4.w + 8) - wRoof.x;
  wRoof.y = -900; wRoof.h = wRoofBot - (-900); wRoof.stoneArch = true; wRoof.archTrimBottom = true;
  w4.platforms.push({
    id: "w4_p2_west_endwall", x: p2Floor.x - 28, y: wRoofBot, w: 28, h: (p2Floor.y + p2Floor.h + 24) - wRoofBot, active: true, solidBlock: true, stoneArch: true
  });

  // Floor 2 -> Floor 3 gate with 78px headroom!
  const gLift2 = w4.gates.find(g => g.id === "gate_w4_lift2");
  gLift2.h = 78; gLift2.y = 60 - 78; // -18..60
  const h1Plat = w4.platforms.find(p => p.id === "w4_p2_heart1");
  h1Plat.x = p2Floor.x + 480;
  w4.hearts.find(h => h.id === "w4_h1").x = h1Plat.x + 45;

  const p3Floor = w4.platforms.find(p => p.id === "w4_p3_floor");
  p3Floor.x = gLift2.x - 6;
  p3Floor.h = 22;
  const tGate2 = w4.platforms.find(p => p.id === "w4_p2_tower_gate");
  tGate2.x = gLift2.x - 6;
  tGate2.y = p3Floor.y + p3Floor.h; // -108
  tGate2.w = Math.max(40, gLift2.w + 12);
  tGate2.h = gLift2.y - tGate2.y; // -108..-18
  tGate2.archTrimBottom = true;

  const adriW4_1 = w4.platforms.find(p => p.id === "w4_adri_1");
  const adriW4_2 = w4.platforms.find(p => p.id === "w4_adri_2");
  const adriW4_3 = w4.platforms.find(p => p.id === "w4_adri_3");
  adriW4_1.x = p3Floor.x + 260; adriW4_1.y = -182;
  adriW4_2.x = p3Floor.x + 375; adriW4_2.y = -234;
  adriW4_3.x = p3Floor.x + 260; adriW4_3.y = -286;
  const highIsl = w4.platforms.find(p => p.id === "w4_p3_high_island");
  highIsl.x = p3Floor.x + 375;
  highIsl.y = -336;
  highIsl.w = 155;
  w4.carryItems.find(i => i.id === "item_w4_one").x = highIsl.x + 65;
  w4.carryItems.find(i => i.id === "item_w4_one").y = -358;

  const star2Plat = w4.platforms.find(p => p.id === "w4_p3_glide_star2");
  star2Plat.x = p3Floor.x + 35;
  star2Plat.y = -275;
  w4.stars.find(s => s.id === "w4_s2").x = star2Plat.x + 55;
  w4.stars.find(s => s.id === "w4_s2").y = -301;

  const en6 = w4.enemies.find(e => e.id === "w4_en6");
  en6.type = "patrol";
  en6.x = p3Floor.x + 560;
  en6.y = -148;
  en6.baseY = -148;
  en6.minX = p3Floor.x + 515;
  en6.maxX = p3Floor.x + 605;

  const prism2Plat = w4.platforms.find(p => p.id === "w4_p3_prism2_plat");
  prism2Plat.x = p3Floor.x + 760;
  prism2Plat.y = -176;
  w4.mirrors.find(m => m.id === "mirror_2").x = prism2Plat.x + 75;
  w4.altars.find(a => a.id === "altar_w4_one").x = p3Floor.x + 650;

  // Floor 3 -> Floor 4 double gates with 78px headroom!
  const gUnit = w4.gates.find(g => g.id === "gate_w4_unit");
  const gLift3 = w4.gates.find(g => g.id === "gate_w4_lift3");
  gUnit.x = p3Floor.x + 975; gUnit.h = 78; gUnit.y = -130 - 78;
  gLift3.x = p3Floor.x + 1005; gLift3.h = 78; gLift3.y = -130 - 78;
  w4.mirrors.find(m => m.id === "mirror_2").beamToX = gLift3.x + 10;
  const tGate3 = w4.platforms.find(p => p.id === "w4_p3_tower_gate");
  tGate3.x = gUnit.x - 6;
  tGate3.y = -320;
  tGate3.w = (gLift3.x + gLift3.w + 6) - (gUnit.x - 6);
  tGate3.h = gUnit.y - (-320); // -320..-208
  tGate3.archTrimBottom = true;

  const spToP4 = w4.springs.find(s => s.id === "sp_w4_to_p4");
  spToP4.x = gLift3.x + 52;
  p3Floor.w = (spToP4.x + 85) - p3Floor.x;

  const p4West = w4.platforms.find(p => p.id === "w4_p4_west");
  p4West.x = gUnit.x - 6;
  p4West.w = 210;
  p4West.h = 24;
  tGate3.y = p4West.y + p4West.h; // -296 flush under p4West!
  tGate3.h = gUnit.y - tGate3.y; // -296..-208
  const p4H2 = w4.platforms.find(p => p.id === "w4_p4_heart2");
  p4H2.x = p4West.x + 8;
  w4.hearts.find(h => h.id === "w4_h2").x = p4H2.x + 28;
  w4.stars.find(s => s.id === "w4_s3").x = p4H2.x + 68;

  const p4BrX = p4West.x + p4West.w;
  const oldSancX = w4.platforms.find(p => p.id === "v4_sanctuary").x;
  sealBridge(w4, "v4_build", {
    brX: p4BrX, brY: -320, span: 500,
    addTerraceCoins: false,
    westBankId: "w4_p4_west", eastBankId: "v4_sanctuary",
    removePlatformIds: ["w4_br2_arch", "w4_p4_star4"],
    shiftAfterX: { fromX: oldSancX, dx: (p4BrX + 500) - oldSancX },
    useExistingFloorBelow: true
  });
  const p3Catch = w4.platforms.find(p => p.id === "w4_p3_catch");
  p3Catch.x = p4BrX - 80;
  p3Catch.w = 600;
  p3Catch.y = -130;
  p3Catch.h = 22;
  p3Floor.w = p3Catch.x - p3Floor.x;
  const spCatch = w4.springs.find(s => s.id === "sp_w4_catch_back");
  spCatch.x = p4BrX - 56;
  spCatch.y = -142;
  spCatch.power = -615;
  // Place Star 4 (w4_s4) + 2 coins directly on Floor 4's high brick bridge terrace!
  {
    const lin = w4.platforms.find(p => p.id === "v4_build_lintel");
    const s4 = w4.stars.find(s => s.id === "w4_s4");
    if (lin && s4) { s4.x = lin.x + 95; s4.y = lin.y - 26; }
    if (lin) {
      w4.coins.push(
        { id: "c_w4b2_t1", x: lin.x + 175, y: lin.y - 26 },
        { id: "c_w4b2_t2", x: lin.x + 245, y: lin.y - 26 }
      );
    }
  }
  const en7 = w4.enemies.find(e => e.id === "w4_en7");
  en7.x = p4BrX + 180; en7.minX = p4BrX + 120; en7.maxX = p4BrX + 260;
}

/* ============================================================================
   SEAL & POLISH WORLD 5 (Camino del Explorador)
   ============================================================================ */
{
  const w5 = all[5];
  w5.platforms.find(p => p.id === "w5_i1_drop").y = 196;
  raiseGateHeadroom(w5, "gate_w5_1", "w5_i1_arch", 78);
  raiseGateHeadroom(w5, "gate_w5_2", "w5_i2_gate_tower", 78);
  raiseGateHeadroom(w5, "gate_w5_3", "w5_i4_tower", 78);
  for (const id of ["w5_i1_arch", "w5_i2_gate_tower", "w5_i4_tower"]) {
    w5.platforms.find(p => p.id === id).archTrimBottom = true;
  }

  w5.platforms.find(p => p.id === "w5_i1_ground").w = 890;
  const oldI2X = w5.platforms.find(p => p.id === "w5_i2_canyon").x;
  sealBridge(w5, "bridge_w5", {
    brX: 890, brY: 252, span: 500,
    westBankId: "w5_i1_ground", eastBankId: "w5_i2_canyon",
    removePlatformIds: ["w5_basin_1", "w5_cliff_1", "w5_br1_arch"],
    removeLadderIds: ["w5_lad_rec1"],
    shiftAfterX: { fromX: oldI2X, dx: (890 + 500) - oldI2X }
  });

  // Homologate w5_i2_canyon_roof as a playable brick roof terrace over Belcebú's cave (holding Heart 1 + coins, replacing floating w5_i2_cloud3!)
  w5.platforms = w5.platforms.filter(p => p.id !== "w5_i2_cloud3");
  const cRoof = w5.platforms.find(p => p.id === "w5_i2_canyon_roof");
  const gTower2 = w5.platforms.find(p => p.id === "w5_i2_gate_tower");
  cRoof.y = 114;
  cRoof.h = 38; // 114..152 solid brick vault ceiling + walkable upper terrace!
  cRoof.w = gTower2.x - cRoof.x;
  delete cRoof.isArchBeam;
  cRoof.archTrimBottom = true;
  {
    const h1 = w5.hearts.find(h => h.id === "w5_h1");
    if (h1) { h1.x = cRoof.x + 150; h1.y = cRoof.y - 26; }
    w5.coins.push(
      { id: "c_w5_croof1", x: cRoof.x + 75, y: cRoof.y - 26 },
      { id: "c_w5_croof2", x: cRoof.x + 235, y: cRoof.y - 26 }
    );
  }
  const gW5Bel = w5.gates.find(g => g.id === "gate_w5_belcebu");
  gW5Bel.y = 152;
  gW5Bel.h = 100;

  // Clean separation between Island 2 (w5_i2_canyon, y=252) and Island 3 (w5_i3_island, y=330) so Island 2 ground never overhangs w5_i3_secret_shelf!
  const i2Canyon = w5.platforms.find(p => p.id === "w5_i2_canyon");
  const i3Island = w5.platforms.find(p => p.id === "w5_i3_island");
  i2Canyon.w = (i3Island.x - 20) - i2Canyon.x;
  // Thin cloud-ledge at y=252 above sp_w5_i3_back so sp_w5_i3_back still lands cleanly without thick stone overhang!
  const spBack = w5.springs.find(s => s.id === "sp_w5_i3_back");
  w5.platforms.push({ id: "w5_i2_return_ledge", x: spBack.x - 32, y: 252, w: 92, h: 18, active: true });
  spBack.targetPlatform = "w5_i2_return_ledge";

  const liftLin = w5.platforms.find(p => p.id === "w5_lift_lintel");
  const gLift = w5.gates.find(g => g.id === "gate_w5_lift");
  const i4Main = w5.platforms.find(p => p.id === "w5_i4_main");
  const i4Right = i4Main.x + i4Main.w;
  i4Main.x = gLift.x - 8;
  i4Main.w = (i4Right + 100) - i4Main.x;
  i4Main.h = 26;
  const i3EndW = w5.platforms.find(p => p.id === "w5_i3_endwall");
  if (i3EndW) { const bot = i3EndW.y + i3EndW.h; i3EndW.y = i4Main.y + i4Main.h; i3EndW.h = bot - i3EndW.y; }
  liftLin.x = gLift.x - 8;
  liftLin.y = i4Main.y + i4Main.h; // 176 flush under w5_i4_main!
  liftLin.w = Math.max(40, gLift.w + 16);
  liftLin.h = gLift.y - liftLin.y;
  liftLin.archTrimBottom = true;

  const br2X = i4Main.x + i4Main.w;
  const oldI4LaunchX = w5.platforms.find(p => p.id === "w5_i4_launch").x;
  sealBridge(w5, "v4_build", {
    brX: br2X, brY: 150, span: 500,
    westBankId: "w5_i4_main", eastBankId: "w5_i4_launch",
    removePlatformIds: ["w5_basin_2", "w5_cliff_2", "w5_br2_arch"],
    removeSpringIds: ["sp_w5_rescue2"],
    shiftAfterX: { fromX: oldI4LaunchX, dx: (br2X + 500) - oldI4LaunchX }
  });
  // Add 3rd Adri magic step in W5 so w5_adri_2 (y=50) -> w5_i4_sky15 (y=-50) is two effortless 50px jumps!
  const adriW5_2 = w5.platforms.find(p => p.id === "w5_adri_2");
  if (adriW5_2 && !w5.platforms.some(p => p.id === "w5_adri_3")) {
    w5.platforms.push({ id: "w5_adri_3", x: adriW5_2.x - 115, y: 0, w: 105, h: 18, active: true, invisible: true });
  }
  const s4Cloud = w5.platforms.find(p => p.id === "w5_star4_cloud");
  const cloudStep = w5.platforms.find(p => p.id === "w5_cloud_step");
  s4Cloud.x = cloudStep.x - 165;
  s4Cloud.y = -45;
  s4Cloud.w = 110;
  w5.stars.find(s => s.id === "w5_s4").x = s4Cloud.x + 50;
  w5.stars.find(s => s.id === "w5_s4").y = -71;
}

/* ============================================================================
   SEAL & POLISH WORLD 6 (Castillo Perseverancia)
   ============================================================================ */
{
  const w6 = all[6];
  raiseGateHeadroom(w6, "gate_w6_r1", "w6_r1_tower", 78);
  raiseGateHeadroom(w6, "gate_w6_final", "w6_final_tower", 78);
  const hTower = w6.platforms.find(p => p.id === "w6_hall_tower");
  const hBot = hTower.y + hTower.h;
  hTower.y = -900; hTower.h = hBot - (-900); hTower.stoneArch = true; hTower.archTrimBottom = true;
  w6.platforms.find(p => p.id === "w6_r1_tower").archTrimBottom = true;
  w6.platforms.find(p => p.id === "w6_final_tower").archTrimBottom = true;

  const oldCourtX = w6.platforms.find(p => p.id === "w6_courtyard").x;
  sealBridge(w6, "bridge_w6", {
    brX: 540, brY: 252, span: 500,
    westBankId: "w6_entry", eastBankId: "w6_courtyard",
    removePlatformIds: ["w6_basin_1", "w6_cliff_1", "w6_br1_arch"],
    removeLadderIds: ["w6_lad_rec1"],
    shiftAfterX: { fromX: oldCourtX, dx: (540 + 500) - oldCourtX }
  });

  // Clean 28px castle hall floor/ceiling above Lower Vault!
  const gHall = w6.platforms.find(p => p.id === "w6_grand_hall");
  gHall.hasCaveBelow = true;
  gHall.h = 28;
  const courtW6 = w6.platforms.find(p => p.id === "w6_courtyard");
  if (courtW6) courtW6.w = gHall.x - courtW6.x;

  const uWest = w6.platforms.find(p => p.id === "w6_upper_west");
  const uEast = w6.platforms.find(p => p.id === "w6_upper_east");
  uWest.solidBlock = true; uWest.stoneArch = true; uWest.archTrimBottom = true; delete uWest.isArchBeam; uWest.h = 28;
  uEast.solidBlock = true; uEast.stoneArch = true; uEast.archTrimBottom = true; delete uEast.isArchBeam; uEast.h = 28;
  const br2X = uWest.x + uWest.w;
  const oldUEastX = uEast.x;
  const dxUpper = (br2X + 500) - oldUEastX;
  uEast.x += dxUpper;
  w6.mirrors.find(m => m.id === "mirror_w6").x += dxUpper;
  w6.coins.forEach(c => { if (c.y < 50 && c.x >= oldUEastX && c.x < oldUEastX + 500) c.x += dxUpper; });
  sealBridge(w6, "bridge_w6_2", {
    brX: br2X, brY: 62, span: 500,
    addTerraceCoins: false,
    westBankId: "w6_upper_west", eastBankId: "w6_upper_east",
    removePlatformIds: ["w6_br2_arch", "w6_upper_heart1"],
    useExistingFloorBelow: true
  });
  // Place Heart 1 (w6_h1) + 2 coins directly on the Grand Hall's upper brick bridge terrace!
  {
    const lin = w6.platforms.find(p => p.id === "bridge_w6_2_lintel");
    const h1 = w6.hearts.find(h => h.id === "w6_h1");
    if (lin && h1) { h1.x = lin.x + 95; h1.y = lin.y - 26; }
    if (lin) {
      w6.coins.push(
        { id: "c_w6b2_t1", x: lin.x + 175, y: lin.y - 26 },
        { id: "c_w6b2_t2", x: lin.x + 245, y: lin.y - 26 }
      );
    }
  }
  const en4 = w6.enemies.find(e => e.id === "w6_en4");
  en4.x = uEast.x + uEast.w + 140;
  en4.minX = en4.x - 45;
  en4.maxX = en4.x + 55;

  // w6_grand_hall (y=252..280, hasCaveBelow=true) serves as Lower Vault ceiling!
  w6.platforms = w6.platforms.filter(p => p.id !== "w6_vault_ceiling");
  for (const wid of ["w6_vault_left", "w6_vault_end"]) {
    const pw = w6.platforms.find(p => p.id === wid);
    if (pw) { const bot = pw.y + pw.h; pw.y = 280; pw.h = bot - 280; }
  }
  for (const gid of ["gate_w6_crate", "gate_w6_belcebu"]) {
    const g = w6.gates.find(q => q.id === gid);
    g.y = 280; g.h = 106;
  }

  const aWest = w6.platforms.find(p => p.id === "w6_astral_west");
  aWest.w = 300;
  const br3X = aWest.x + aWest.w;
  const oldAEastX = w6.platforms.find(p => p.id === "w6_astral_east").x;
  sealBridge(w6, "v4_build", {
    brX: br3X, brY: 252, span: 500,
    addTerraceCoins: false,
    westBankId: "w6_astral_west", eastBankId: "w6_astral_east",
    removePlatformIds: ["w6_basin_3", "w6_cliff_3", "w6_br3_arch", "w6_astral_ledge"],
    removeSpringIds: ["sp_w6_rescue3"],
    shiftAfterX: { fromX: oldAEastX, dx: (br3X + 500) - oldAEastX }
  });
  // Place Star 3 (w6_s3) + Heart 2 (w6_h2) + 2 coins on Bridge 3's Astral Brick Terrace!
  {
    const lin = w6.platforms.find(p => p.id === "v4_build_lintel");
    const s3 = w6.stars.find(s => s.id === "w6_s3");
    const h2 = w6.hearts.find(h => h.id === "w6_h2");
    if (lin && h2) { h2.x = lin.x + 70; h2.y = lin.y - 26; }
    if (lin && s3) { s3.x = lin.x + 145; s3.y = lin.y - 26; }
    if (lin) {
      w6.coins.push(
        { id: "c_w6b3_t1", x: lin.x + 215, y: lin.y - 26 },
        { id: "c_w6b3_t2", x: lin.x + 270, y: lin.y - 26 }
      );
    }
  }
  w6.enemies = w6.enemies.filter(e => e.id !== "w6_en5");

  // Move w6_star4_ledge + w6_s4 clear of w6_final_tower onto an easy jump above w6_royal_mid!
  const royalMid6 = w6.platforms.find(p => p.id === "w6_royal_mid");
  const s4Ledge6 = w6.platforms.find(p => p.id === "w6_star4_ledge");
  if (royalMid6 && s4Ledge6) {
    s4Ledge6.x = royalMid6.x + 25;
    s4Ledge6.y = royalMid6.y - 56;
    s4Ledge6.w = 115;
    const s4 = w6.stars.find(s => s.id === "w6_s4");
    if (s4) { s4.x = s4Ledge6.x + 57; s4.y = s4Ledge6.y - 26; }
  }
}

// Frame every gate group cleanly under its stone tower (+12px left/right overhang) and standardize gate widths for crisp pixel-art rendering
{
  const w1 = all[1];
  w1.gates.find(g => g.id === "gate_r4_shaft").x -= 8;

  const frameGatesUnderTower = (w, gateIds, towerId, gw = 28, gap = 8) => {
    const tower = w.platforms.find(p => p.id === towerId);
    const gates = gateIds.map(id => w.gates.find(g => g.id === id)).filter(Boolean);
    if (!tower || !gates.length) return;
    let curX = gates[0].x;
    gates.forEach(g => {
      g.x = curX;
      g.w = gw;
      curX += gw + gap;
    });
    const last = gates[gates.length - 1];
    tower.x = gates[0].x - 12;
    tower.w = (last.x + last.w + 12) - tower.x;
  };

  frameGatesUnderTower(all[2], ["gate_w2_sun", "gate_w2_key", "gate_w2_relic"], "w2_union_tower", 28, 8);
  frameGatesUnderTower(all[3], ["gate_w3_mem", "gate_w3_crypt", "w3_orb_missing" in all[3] ? "" : "gate_w3_orb"], "w3_hub_tower", 28, 8);
  frameGatesUnderTower(all[4], ["gate_w4_unit", "gate_w4_lift3"], "w4_p3_tower_gate", 30, 10);
  // Keep p4West, w4_p3_catch & sp_w4_to_p4 aligned right of w4_p3_tower_gate with 0px overlap
  const tG3 = all[4].platforms.find(p => p.id === "w4_p3_tower_gate");
  const p4W = all[4].platforms.find(p => p.id === "w4_p4_west");
  p4W.x = tG3.x;
  const br4 = all[4].bridges.find(b => b.id === "v4_build");
  p4W.w = br4.x - p4W.x;
  tG3.y = p4W.y + p4W.h;
  tG3.h = all[4].gates.find(g => g.id === "gate_w4_unit").y - tG3.y;
  const spP4 = all[4].springs.find(s => s.id === "sp_w4_to_p4");
  spP4.x = Math.max(spP4.x, tG3.x + tG3.w + 26);
  const p3Fl = all[4].platforms.find(p => p.id === "w4_p3_floor");
  const p3Ca = all[4].platforms.find(p => p.id === "w4_p3_catch");
  p3Fl.w = p3Ca.x - p3Fl.x;
  frameGatesUnderTower(all[6], ["gate_w6_crown", "gate_w6_prism1"], "w6_hall_tower", 30, 10);

  // Ensure every single gate in W1..W6 is at least 28px wide and never overhangs its overhead stone block
  Object.values(all).forEach(w => {
    w.gates.forEach(g => {
      if (g.w < 28) {
        const cx = g.x + g.w / 2;
        g.w = 28;
        g.x = Math.round(cx - 14);
      }
      const cap = w.platforms.find(p =>
        p.active && p.solidBlock &&
        Math.abs((p.y + p.h) - g.y) <= 4 &&
        p.x < g.x + g.w && p.x + p.w > g.x
      );
      if (cap) {
        const minLeft = g.x - 6;
        const minRight = g.x + g.w + 6;
        if (cap.x > minLeft) {
          const d = cap.x - minLeft;
          cap.x = minLeft;
          cap.w += d;
        }
        if (cap.x + cap.w < minRight) {
          cap.w = minRight - cap.x;
        }
      }
    });
  });

  // Re-trim arch beams abutting gate towers + floor-to-wall micro-seams so every joint is 100% flush (0px overlap)
  {
    const uSlab = all[4].platforms.find(p => p.id === "w4_p2_underslab");
    const lArch = all[4].platforms.find(p => p.id === "w4_lift1_arch");
    if (uSlab && lArch) uSlab.w = lArch.x - uSlab.x;
    const cRoof = all[5].platforms.find(p => p.id === "w5_i2_canyon_roof");
    const gTow = all[5].platforms.find(p => p.id === "w5_i2_gate_tower");
    if (cRoof && gTow) cRoof.w = gTow.x - cRoof.x;
  }
  Object.values(all).forEach(w => {
    const ps = w.platforms;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j];
        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox <= 0.5 || oy <= 0.5) continue;
        // Floor abutting a vertical solid wall
        if (!a.solidBlock && b.solidBlock && b.h > a.h) {
          if (a.x < b.x && a.x + a.w <= b.x + b.w + 4) a.w = b.x - a.x;
          else if (b.x <= a.x && b.x + b.w < a.x + a.w) { const r = a.x + a.w; a.x = b.x + b.w; a.w = r - a.x; }
        } else if (!b.solidBlock && a.solidBlock && a.h > b.h) {
          if (b.x < a.x && b.x + b.w <= a.x + a.w + 4) b.w = a.x - b.x;
          else if (a.x <= b.x && a.x + a.w < b.x + b.w) { const r = b.x + b.w; b.x = a.x + a.w; b.w = r - b.x; }
        } else if (!a.solidBlock && !b.solidBlock && Math.abs(a.y - b.y) <= 2) {
          if (a.x < b.x) a.w = b.x - a.x;
          else b.w = a.x - b.x;
        }
      }
    }
  });
}

/* ============================================================================
   7.12 DETERMINISTIC SPATIAL & REACHABILITY SANITIZER (ZERO OVERLAPS + 100% JUMPABLE)
   ============================================================================ */
function sanitizeCollectiblesAndProps(w) {
  const wid = Number(w.id) || 1;
  // Max vertical distance from walkable surface top to item center:
  // In W1 (Single Jump only, max jump rise 76.8px + 38px Leo body), <= 58px guarantees effortless single-jump pickup!
  // In W2..W6 (Double Jump unlocked), <= 66px guarantees effortless single/double jump pickup!
  const maxSurfaceRise = wid === 1 ? 58 : 66;
  const minSurfaceRise = 22;

  const occupied = [];
  const reserve = (x, y, rw, rh, tag) => {
    if ([x, y, rw, rh].every(Number.isFinite) && rw > 0 && rh > 0) {
      occupied.push({ x, y, w: rw, h: rh, tag });
    }
  };

  // 1. Reserve all platforms & solid masonry blocks (including slight visual grass cap margin)
  for (const p of w.platforms) {
    reserve(p.x - 2, p.y - 6, p.w + 4, Math.max(16, p.h) + 8, "plat:" + p.id);
  }
  // 2. Reserve all gates (closed door columns + tunnelWall barriers)
  for (const g of w.gates) {
    reserve(g.x - 6, g.y - 4, g.w + 12, g.h + 8, "gate:" + g.id);
  }
  for (const t of w.tunnels || []) {
    const mid = (t.x + t.exitX) / 2;
    const bw = Math.min(48, Math.max(28, (t.exitX - t.x) - 72));
    reserve(mid - bw / 2 - 6, -900, bw + 12, 1600, "tunnelWall:" + t.id);
    // Tunnel entrance, exit, and mechanical gear lever (at exitX + 14)
    reserve(t.x - 22, t.y - 16, 44, 42, "tunnelIn:" + t.id);
    reserve(t.exitX - 22, t.y - 22, 62, 48, "tunnelOutLever:" + t.id);
  }
  // 3. Reserve interactive props & obstacles so NO item ever sits on an obstacle/prop!
  for (const a of w.altars || []) reserve(a.x - 8, a.y - 18, (a.w || 40) + 16, (a.h || 14) + 22, "altar:" + a.id);
  for (const b of w.buriedSpots || []) reserve(b.x - 20, b.y - 18, 40, 28, "buried:" + b.id);
  for (const m of w.mirrors || []) reserve(m.x - 20, m.y - 42, 40, 46, "mirror:" + m.id);
  for (const sw of w.memoryGroup?.switches || []) reserve(sw.x - 20, sw.y - 38, 40, 42, "rune:" + sw.id);
  for (const pl of w.plates || []) reserve(pl.x - 8, pl.y - 14, (pl.w || 36) + 16, 22, "plate:" + pl.id);
  for (const cr of w.crates || []) {
    // Reserve initial crate footprint + immediate push margin
    reserve(cr.x - 8, cr.y - 8, (cr.w || 26) + 16, (cr.h || 26) + 12, "crate:" + cr.id);
  }
  for (const sp of w.springs || []) reserve(sp.x - 8, sp.y - 14, (sp.w || 26) + 16, (sp.h || 12) + 18, "spring:" + sp.id);
  for (const cp of w.checkpoints || []) reserve(cp.x - 8, cp.y - 54, 46, 56, "cp:" + (cp.id || cp.x));
  for (const sg of w.signs || []) reserve(sg.x - 16, sg.y - 36, 32, 38, "sign:" + sg.x);
  for (const it of w.carryItems || []) {
    if (!it.buried) reserve(it.x - 8, it.y - 8, (it.w || 20) + 16, (it.h || 20) + 16, "carry:" + it.id);
  }
  if (w.chest) reserve(w.chest.x - 8, w.chest.y - 16, 44, 44, "chest");
  if (w.kingNPC) reserve(w.kingNPC.x - 24, w.kingNPC.y - 44, 86, 86, "king");
  if (w.portal) reserve(w.portal.x - 14, w.portal.y - 26, w.portal.w + 28, w.portal.h + 30, "portal");
  if (w.secretRoom) reserve(w.secretRoom.x - 34, w.secretRoom.y - 62, 68, 64, "secretRoom");

  const isFree = (cx, cy, r) => !occupied.some(b =>
    cx + r > b.x && cx - r < b.x + b.w &&
    cy + r > b.y && cy - r < b.y + b.h
  );

  // Walkable surfaces where Leo can actually stand and jump (includes revealed Adri ledges & built bridges, excludes overhead towers/ceilings)
  const walkable = w.platforms.filter(p => {
    if (p.solidBlock && p.y <= -450) return false;
    if (p.isArchBeam) return false;
    return p.w >= 48;
  });

  // Check unobstructed vertical air column from surface top up to item
  const hasClearAir = (cx, topY, surfY, surf) => !w.platforms.some(o =>
    o !== surf &&
    cx + 10 > o.x && cx - 10 < o.x + o.w &&
    o.y + o.h > topY && o.y < surfY - 2
  );

  const isReachableSpot = (cx, cy) => {
    // 1. Walkable surface jump check
    for (const s of walkable) {
      const sy = s.y;
      const dy = sy - cy;
      if (dy < minSurfaceRise || dy > maxSurfaceRise) continue;
      // Horizontal reach: directly over platform or within 28px of platform lip on a jump arc
      const dx = cx < s.x ? (s.x - cx) : (cx > s.x + s.w ? (cx - (s.x + s.w)) : 0);
      if (dx > 28) continue;
      if (dy + dx * 0.45 > maxSurfaceRise + 4) continue;
      if (!hasClearAir(cx, cy - 14, sy, s)) continue;
      return true;
    }
    // 2. Directly on a ladder climb line
    for (const ld of w.ladders || []) {
      if (Math.abs(cx - (ld.x + 10)) <= 12 && cy >= ld.y + 8 && cy <= ld.y + ld.h - 18) return true;
    }
    // 3. Directly in a spring's vertical launch column (with clear ceiling)
    for (const sp of w.springs || []) {
      const scx = sp.x + (sp.w || 26) / 2;
      const maxApex = ((sp.power || -600) * (sp.power || -600)) / (2 * 980) * 0.82;
      if (Math.abs(cx - scx) <= 16 && cy <= sp.y - 26 && cy >= sp.y - maxApex) {
        if (hasClearAir(cx, cy - 14, sp.y, null)) return true;
      }
    }
    return false;
  };

  // Relocate any overlapping or too-high collectible in priority order: stars -> hearts -> coins
  const groups = [
    { list: w.stars || [], r: 16, heights: [28, 42, 52] },
    { list: w.hearts || [], r: 15, heights: [27, 40, 50] },
    { list: w.coins || [], r: 13, heights: [26, 38, 48, 54] }
  ];

  for (const grp of groups) {
    for (const item of grp.list) {
      const ox = item.x, oy = item.y;
      if (ox >= 24 && ox <= w.width - 24 && isFree(ox, oy, grp.r) && isReachableSpot(ox, oy)) {
        reserve(ox - grp.r, oy - grp.r, grp.r * 2, grp.r * 2, "item:" + (item.id || ox));
        continue;
      }
      // Search nearby walkable surfaces for the closest clean, comfortably-jumpable position!
      let best = null;
      for (const s of walkable) {
        if (s.x > ox + 420 || s.x + s.w < ox - 420) continue;
        if (Math.abs(s.y - oy) > 320) continue;
        const xMin = Math.max(28, s.x + 18);
        const xMax = Math.min(w.width - 28, s.x + s.w - 18);
        for (const hOff of grp.heights) {
          const cy = Math.round(s.y - hOff);
          for (let cx = Math.round(xMin); cx <= Math.round(xMax); cx += 10) {
            if (!isFree(cx, cy, grp.r)) continue;
            if (!isReachableSpot(cx, cy)) continue;
            const score = Math.abs(cx - ox) + Math.abs(cy - oy) * 1.4;
            if (!best || score < best.score) best = { x: cx, y: cy, score };
          }
        }
      }
      if (best) {
        item.x = best.x;
        item.y = best.y;
      }
      reserve(item.x - grp.r, item.y - grp.r, grp.r * 2, grp.r * 2, "item:" + (item.id || item.x));
    }
  }
}

Object.values(all).forEach(w => sanitizeCollectiblesAndProps(w));

// Strict build-time assertion: ZERO interior platform-on-platform overlaps across W1..W6!
Object.values(all).forEach(w => {
  const ps = w.platforms;
  for (let i = 0; i < ps.length; i++) {
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > 0.5 && oy > 0.5) {
        throw new Error(`Platform overlap in W${w.id}: ${a.id} [${a.x},${a.y},${a.w},${a.h}] vs ${b.id} [${b.x},${b.y},${b.w},${b.h}] (ox=${ox}, oy=${oy})`);
      }
    }
  }
});

// Require every bridge in portal.requiredFlags across all 6 worlds & ensure camera verticalTop frames every high terrace
Object.values(all).forEach(w => {
  const brIds = w.bridges.map(b => b.id);
  w.portal.requiredFlags = [...new Set([...w.portal.requiredFlags, ...brIds])];
  const minItemY = Math.min(...w.stars.map(s => s.y), ...w.hearts.map(h => h.y), ...w.coins.map(c => c.y));
  w.verticalTop = Math.min(w.verticalTop || 0, minItemY - 95);
});

writeJSON(REPO_ROOT + '/data/worlds_1_to_6_geometry.json', all);
writeJSON(REPO_ROOT + '/data/world1_geometry.json', all[1]);

JSON.stringify({
  ok: true,
  widths: Object.fromEntries(Object.values(all).map(w => ["W" + w.id, w.width]))
});
