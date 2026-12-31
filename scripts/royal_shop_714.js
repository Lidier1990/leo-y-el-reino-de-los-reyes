const REPO_ROOT = ObjC.unwrap($.NSFileManager.defaultManager.currentDirectoryPath);
/* ============================================================================
   5. TALLER Y ARMARIO REAL DEL REINO (RoyalShop714 + Cosmetics714)
   ============================================================================ */
(() => {
  const SHOP_CATEGORIES_714 = [
    { id: "hat",    label: "👑 Tocados",  sub: "Sobre el gorro de Leo" },
    { id: "back",   label: "🧣 Capas",    sub: "Espalda y guardián mágico" },
    { id: "trail",  label: "✨ Estelas",  sub: "Al correr y saltar" },
    { id: "pet",    label: "🐾 Mascotas", sub: "Accesorios para Paloma y Belcebú" },
    { id: "escort", label: "🐕 Escoltas", sub: "Post-Juego: Te acompañan y ayudan con enemigos" }
  ];

  const SHOP_ITEMS_714 = [
    // 1. TOCADOS (hat)
    {
      id: "hat_plume", cat: "hat", name: "Pluma del Bosque", cost: 14,
      badge: "EXPLORADOR", color: "#5ce8b8",
      desc: "Diadema real con pluma esmeralda que se inclina con el viento al correr."
    },
    {
      id: "hat_halo", cat: "hat", name: "Lucero de Oriente", cost: 28,
      badge: "LUMINOSO", color: "#ffe066",
      desc: "Aureola mágica dorada con una estrellita viva flotando sobre Leo."
    },
    {
      id: "hat_crown", cat: "hat", name: "Corona de los Tres Reyes", cost: 50,
      badge: "LEGENDARIO", color: "#ffd24c",
      desc: "Corona real en oro pixel-art con las 3 gemas de Melchor, Gaspar y Baltasar."
    },

    // 2. CAPAS Y GUARDIÁN (back)
    {
      id: "back_crimson", cat: "back", name: "Capa Real Escarlata", cost: 18,
      badge: "HEROICO", color: "#ff6b6b",
      desc: "Capa roja de terciopelo con borde blanco real que ondea al saltar y correr."
    },
    {
      id: "back_astral", cat: "back", name: "Manto Astral Estelar", cost: 36,
      badge: "MÁGICO", color: "#c084fc",
      desc: "Manto nocturno bordado con chispas de constelaciones al planear por el cielo."
    },
    {
      id: "back_fairy", cat: "back", name: "Hada Estrella Guardiana", cost: 58,
      badge: "COMPAÑERA", color: "#7ce0ff",
      desc: "Una pequeña hadita luminosa que vuela junto a Leo dejando polvo estelar."
    },

    // 3. ESTELAS (trail)
    {
      id: "trail_stars", cat: "trail", name: "Polvo de Estrellas", cost: 12,
      badge: "DESTELLOS", color: "#ffd24c",
      desc: "Tus pasos y saltos sueltan estrellitas doradas y turquesas en el aire."
    },
    {
      id: "trail_snow", cat: "trail", name: "Ventisca de Reyes", cost: 26,
      badge: "INVERNAL", color: "#9be7ff",
      desc: "Copos de nieve mágicos y cristales celestes acompañan cada salto."
    },
    {
      id: "trail_rainbow", cat: "trail", name: "Cometa Arcoíris Real", cost: 45,
      badge: "SUPER ESTRELLA", color: "#ff9be2",
      desc: "Estela prismática multicolor digna de un campeón al correr a toda velocidad."
    },

    // 4. MASCOTAS: PALOMA Y BELCEBÚ (pet)
    {
      id: "pet_bell", cat: "pet", name: "Cascabeles de Oro Real", cost: 15,
      badge: "EQUIPO FIEL", color: "#ffd24c",
      desc: "Medallones dorados relucientes en los pañuelos de Paloma y Belcebú."
    },
    {
      id: "pet_crown", cat: "pet", name: "Coronitas de Escuderos", cost: 32,
      badge: "REALEZA CANINA", color: "#ffe066",
      desc: "Mini-coronas reales hechas a medida para las cabecitas de Paloma y Belcebú."
    },
    {
      id: "pet_wings", cat: "pet", name: "Alitas de Pegaso", cost: 52,
      badge: "MÍTICO", color: "#a5f3fc",
      desc: "Alitas pixel-art luminosas que aletean cuando Paloma y Belcebú entran en acción."
    },

    // 5. ESCOLTAS REALES POST-JUEGO (se compran y equipan POR SEPARADO al completar el juego por 1.ª vez)
    {
      id: "escort_paloma", cat: "escort", dogKey: "paloma", name: "Paloma · Escolta Guardiana", cost: 60,
      requiresPostGame: true, badge: "POST-JUEGO · PALOMA", color: "#63e6be",
      desc: "Paloma corre contigo todo el nivel, derriba enemigos (incluso voladores), rompe escudos con su ladrido luminoso y atrae monedas cercanas."
    },
    {
      id: "escort_belcebu", cat: "escort", dogKey: "belcebu", name: "Belcebú · Escolta Relámpago", cost: 60,
      requiresPostGame: true, badge: "POST-JUEGO · BELCEBÚ", color: "#ff8787",
      desc: "Belcebú te escolta por las plataformas y se lanza en embestida acrobática contra los enemigos cercanos (¡rompe hasta corazas dobles!)."
    }
  ];

  const COIN_PNG_714 = "data:image/png;base64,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";

  function coinIcon714(sz = 16) {
    return `<img src="${COIN_PNG_714}" width="${sz}" height="${sz}" alt="monedas" style="width:${sz}px;height:${sz}px;display:inline-block;vertical-align:-3px;image-rendering:pixelated;object-fit:contain;flex-shrink:0;" />`;
  }
  const PX_MATRICES_714 = {
    crown: {
      pal: {
        "1": "#231138", "2": "#b76a19", "3": "#f5ad24", "4": "#ffe885",
        "5": "#ff4d6d", "6": "#38d9a9", "7": "#4dabf7", "8": "#ffffff"
      },
      rows: [
        "..11...11...11..",
        ".1431.1431.1431.",
        ".14311148311431.",
        ".13433443343431.",
        ".13583368337831.",
        ".12333333333321.",
        "..122422422421..",
        "...1111111111..."
      ]
    },
    plume: {
      pal: {
        "1": "#1d1130", "2": "#197a56", "3": "#38d9a9", "4": "#96f2d7",
        "5": "#b76a19", "6": "#ffd24c", "7": "#fff3bf"
      },
      rows: [
        ".......11111....",
        ".....11443321...",
        "....14433221....",
        "...14332211.....",
        "..1332211.......",
        ".11676111111....",
        "1566765556521...",
        ".11111111111...."
      ]
    },
    haloStar: {
      pal: {
        "1": "#26133d", "2": "#f59f00", "3": "#ffd43b", "4": "#fff9db"
      },
      rows: [
        "....11....",
        "...1431...",
        ".11344311.",
        "1434444321",
        ".11343211.",
        "...1321...",
        "....11...."
      ]
    },
    petCrown: {
      pal: {
        "1": "#231138", "2": "#c7771a", "3": "#ffd24c", "4": "#fff3bf", "5": "#ff5c8a"
      },
      rows: [
        ".1..11..1.",
        "1411431141",
        "1343543431",
        "1233333321",
        ".11111111."
      ]
    },
    petBell: {
      pal: {
        "1": "#231138", "2": "#b76a19", "3": "#ffd24c", "4": "#fff9db"
      },
      rows: [
        "..1111..",
        ".144331.",
        "14333221",
        "13311321",
        ".123321.",
        "..1111.."
      ]
    },
    petWingUp: {
      pal: {
        "1": "#1f1238", "2": "#74c0fc", "3": "#c5f6fa", "4": "#ffffff", "5": "#ffd43b"
      },
      rows: [
        "11111.......",
        "1444311.....",
        ".14433311...",
        "..12443321..",
        "...11233521.",
        ".....11111.."
      ]
    },
    petWingDown: {
      pal: {
        "1": "#1f1238", "2": "#74c0fc", "3": "#c5f6fa", "4": "#ffffff", "5": "#ffd43b"
      },
      rows: [
        ".....11111..",
        "...11443521.",
        "..14433321..",
        ".14332211...",
        "143211......",
        "111........."
      ]
    },
    shopIconCrown: {
      pal: { "1": "#1d0f33", "2": "#e09119", "3": "#ffd86b", "4": "#fff8d6", "5": "#ff4d6d", "6": "#5ce8b8" },
      rows: [
        ".11...11...11.",
        "1431.1431.1431",
        "13431344313431",
        "13533364333531",
        "12333333333321",
        ".122422242221.",
        "..1111111111.."
      ]
    }
  };

  const pxSpriteCache714 = new Map();
  function getMatrixCanvas714(name) {
    if (pxSpriteCache714.has(name)) return pxSpriteCache714.get(name);
    const spec = PX_MATRICES_714[name];
    if (!spec) return null;
    const h = spec.rows.length, w = spec.rows[0].length;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const c = cv.getContext("2d");
    c.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = spec.rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch !== "." && spec.pal[ch]) {
          c.fillStyle = spec.pal[ch];
          c.fillRect(x, y, 1, 1);
        }
      }
    }
    pxSpriteCache714.set(name, cv);
    return cv;
  }

  /* -------------------------------------------------------------------------
     PERSISTENT ECONOMY, POST-GAME UNLOCK & WARDROBE STATE
     ------------------------------------------------------------------------- */
  function isPostGameUnlocked715(st) {
    const s = st || Storage.load();
    if (s.gameCompletedOnce715) return true;
    const done = (s.completedWorlds || []).map(Number);
    return [1, 2, 3, 4, 5, 6].every(n => done.includes(n));
  }

  function getShopState714(st) {
    const raw = (st && st.shop714) || {};
    return {
      owned: Array.isArray(raw.owned) ? [...new Set(raw.owned)] : [],
      spent: Math.max(0, Number(raw.spent) || 0),
      bonusCoins: Math.max(0, Number(raw.bonusCoins) || 0),
      equipped: {
        hat: raw.equipped?.hat || null,
        back: raw.equipped?.back || null,
        trail: raw.equipped?.trail || null,
        pet: raw.equipped?.pet || null,
        // Independent toggles so Paloma and Belcebú can be equipped separately OR together!
        escort_paloma: !!raw.equipped?.escort_paloma,
        escort_belcebu: !!raw.equipped?.escort_belcebu
      }
    };
  }

  // Permanently record first-time game completion as soon as all 6 worlds are completed or GrandFinale opens!
  const prevCompleteLevel715 = Storage.completeLevel.bind(Storage);
  Storage.completeLevel = function(worldId, stars, coins) {
    const st = prevCompleteLevel715(worldId, stars, coins);
    if (isPostGameUnlocked715(st) && !st.gameCompletedOnce715) {
      st.gameCompletedOnce715 = true;
      this.save(st);
    }
    return st;
  };
  if (typeof window.GrandFinale710 !== "undefined") {
    const prevGFOpen715 = window.GrandFinale710.open.bind(window.GrandFinale710);
    window.GrandFinale710.open = function() {
      const st = Storage.load();
      if (!st.gameCompletedOnce715) {
        st.gameCompletedOnce715 = true;
        Storage.save(st);
      }
      return prevGFOpen715();
    };
  }

  function getTotalEarnedCoins714(st) {
    const s = st || Storage.load();
    let sum = 0;
    for (let wid = 1; wid <= 6; wid++) {
      sum += Math.max(0, Number(s.coinsByWorld?.[wid]) || 0);
    }
    const shop = getShopState714(s);
    return sum + shop.bonusCoins;
  }

  function getAvailableCoins714(st) {
    const s = st || Storage.load();
    const shop = getShopState714(s);
    return Math.max(0, getTotalEarnedCoins714(s) - shop.spent);
  }

  // Bank mid-level coins immediately whenever Leo collects coins, chests, or secret room treasure!
  const prevUpdateHUD714 = Game.updateHUD.bind(Game);
  Game.updateHUD = function(changedType) {
    const r = prevUpdateHUD714(changedType);
    const wid = Number(this.currentWorldId) || 1;
    const pCoins = Number(this.player?.coins) || 0;
    if (wid >= 1 && wid <= 6 && pCoins > 0) {
      const st = Storage.load();
      const prevBest = Number(st.coinsByWorld?.[wid]) || 0;
      if (pCoins > prevBest) {
        st.coinsByWorld = { ...(st.coinsByWorld || {}), [wid]: pCoins };
        Storage.save(st);
      }
    }
    return r;
  };

  // Support "REINO100" (100% master test unlock), "MONEDAS" & "ESCOLTA" / "POSTJUEGO" codes directly in index.html SOBRE QR!
  const prevUnlock714 = Storage.unlockByCode.bind(Storage);
  Storage.unlockByCode = function(rawCode) {
    const clean = String(rawCode || "").trim().toUpperCase().replace(/\s+/g, "");
    if (["REINO100", "TODO100", "LEO100", "PRUEBA", "PRUEBAS", "TEST100", "100%", "100"].includes(clean)) {
      const st = this.load();
      st.unlockedWorld = 6;
      st.completedWorlds = [1, 2, 3, 4, 5, 6];
      st.starsByWorld = { 1: 5, 2: 5, 3: 5, 4: 5, 5: 5, 6: 5 };
      st.chestIntroSeen = true;
      if (typeof COMPANION_ORDER !== "undefined") {
        st.storyTeam41 = [...COMPANION_ORDER];
      } else {
        st.storyTeam41 = ["paloma", "adri", "papa", "belcebu"];
      }
      st.gameCompletedOnce715 = true;
      const shop = getShopState714(st);
      shop.owned = SHOP_ITEMS_714.map(it => it.id);
      shop.bonusCoins = Math.max(shop.bonusCoins, shop.spent + 500);
      shop.equipped = {
        hat: shop.equipped.hat || "hat_crown",
        back: shop.equipped.back || "back_crimson",
        trail: shop.equipped.trail || "trail_stars",
        pet: shop.equipped.pet || "pet_crown",
        escort_paloma: true,
        escort_belcebu: true
      };
      st.shop714 = shop;
      this.save(st);
      if (typeof StoryTeam !== "undefined") StoryTeam.restore?.();
      setTimeout(() => {
        WorldMapUI.refresh?.();
        RoyalShop714.open(false);
      }, 920);
      return { ok: true, world: WORLDS_DATA[5] || WORLDS_DATA[0], msg: "¡MODO PRUEBAS 100%! Los 6 niveles, compañeros, escoltas y toda la Tienda Real están desbloqueados." };
    }
    if (clean === "ESCOLTA" || clean === "ESCOLTAS" || clean === "POSTJUEGO") {
      const st = this.load();
      st.completedWorlds = [1, 2, 3, 4, 5, 6];
      st.unlockedWorld = 6;
      st.gameCompletedOnce715 = true;
      const shop = getShopState714(st);
      shop.bonusCoins += 200;
      st.shop714 = shop;
      this.save(st);
      setTimeout(() => {
        WorldMapUI.refresh?.();
        RoyalShop714.activeCat = "escort";
        RoyalShop714.open(false);
      }, 920);
      return { ok: true, world: WORLDS_DATA[0], msg: "¡Post-Juego activo (+200 monedas)! Ya puedes reclutar a Paloma y Belcebú por separado." };
    }
    if (clean === "MONEDAS" || clean === "TIENDA") {
      const st = this.load();
      const shop = getShopState714(st);
      shop.bonusCoins += 400;
      st.shop714 = shop;
      this.save(st);
      setTimeout(() => {
        WorldMapUI.refresh?.();
        RoyalShop714.open(false);
      }, 920);
      return { ok: true, world: WORLDS_DATA[0], msg: "¡+400 Monedas Reales añadidas para probar el Taller Real!" };
    }
    return prevUnlock714(rawCode);
  };

  /* -------------------------------------------------------------------------
     PIXEL-ART COSMETICS & TRAIL RENDERING ENGINE (Cosmetics714)
     ------------------------------------------------------------------------- */
  const Cosmetics714 = {
    previewOverride: null, // Used ONLY while rendering inside the Shop's live preview stage!
    previewVx: null,
    trailParticles: [],
    lastTrailAt: 0,
    suppressHook: false,

    activeLoadout() {
      if (this.previewOverride) return this.previewOverride;
      return getShopState714(Storage.load()).equipped;
    },

    drawPixelCape(ctx, kind, anchorX, anchorY, h, facingLeft, vx = 0, vy = 0, t = 0) {
      const dir = facingLeft ? -1 : 1; // Leo faces right (+1) or left (-1); cape flows behind (-dir)
      const scale = Math.max(0.55, h / 73);
      const speed = Math.min(1.4, Math.hypot(vx, vy * 0.5) / 170);
      const isAstral = kind === "back_astral";
      const segs = 6;
      const segLen = 4.2 * scale;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const wave = Math.sin(t * (7 + speed * 7) - i * 0.95) * (1.8 + speed * 3.2) * u * scale;
        const flare = -dir * (2 + (6 + speed * 14) * Math.pow(u, 1.15)) * scale;
        const drop = (i * segLen * (1 - speed * 0.24)) + (vy < -30 ? u * 4 * scale : (vy > 40 ? -u * 5 * scale : 0)) + wave * 0.35;
        pts.push({
          x: Math.round(anchorX + flare + wave * 0.45),
          y: Math.round(anchorY + drop),
          thick: Math.max(3, Math.round((4.5 + u * 6.5) * scale))
        });
      }

      // Outer pixel-snapped dark outline
      ctx.fillStyle = "#1d0f33";
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        ctx.fillRect(p.x - Math.ceil(p.thick / 2) - 1, p.y - 1, p.thick + 2, Math.ceil(segLen) + 3);
      }
      // Main pixel cloth body + shaded lower edge
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const left = p.x - Math.ceil(p.thick / 2);
        ctx.fillStyle = isAstral ? (i % 2 === 0 ? "#6b21a8" : "#7e22ce") : (i % 2 === 0 ? "#d92b4b" : "#c21d3e");
        ctx.fillRect(left, p.y, p.thick, Math.ceil(segLen) + 1);
        // Top highlight / royal trim
        ctx.fillStyle = isAstral ? "#d8b4fe" : (i === pts.length - 1 ? "#fff8e7" : "#ff8fa3");
        ctx.fillRect(left + (facingLeft ? p.thick - 2 : 0), p.y, 2, Math.ceil(segLen));
      }

      // Astral constellation sparkles on Manto Astral
      if (isAstral) {
        ctx.fillStyle = "#ffe066";
        const pMid = pts[3], pTip = pts[5];
        if (Math.sin(t * 6) > -0.2) ctx.fillRect(pMid.x - 1, pMid.y + 1, 2, 2);
        if (Math.cos(t * 7) > -0.2) ctx.fillRect(pTip.x, pTip.y, 2, 2);
      }

      // Golden royal clasp at shoulder
      const claspSz = Math.max(3, Math.round(4 * scale));
      ctx.fillStyle = "#231138";
      ctx.fillRect(Math.round(anchorX - claspSz / 2) - 1, Math.round(anchorY) - 1, claspSz + 2, claspSz + 2);
      ctx.fillStyle = "#ffd24c";
      ctx.fillRect(Math.round(anchorX - claspSz / 2), Math.round(anchorY), claspSz, claspSz);
      ctx.restore();
    },

    drawGuardianFairy(ctx, cx, feet, h, facingLeft, t = 0) {
      const dir = facingLeft ? -1 : 1;
      const scale = Math.max(0.6, h / 73);
      const fx = Math.round(cx - dir * 24 * scale + Math.cos(t * 3.4) * 5 * scale);
      const fy = Math.round(feet - h * 0.82 + Math.sin(t * 5.2) * 5 * scale);
      const flap = Math.floor(t * 11) % 2 === 0;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      // Soft pixel aura
      ctx.fillStyle = "rgba(124, 224, 255, 0.28)";
      ctx.fillRect(fx - 7, fy - 7, 14, 14);
      // Pixel fairy wings
      ctx.fillStyle = "#1d1138";
      ctx.fillRect(fx - 7, fy - (flap ? 5 : 2), 14, 5);
      ctx.fillStyle = "#c5f6fa";
      ctx.fillRect(fx - 6, fy - (flap ? 4 : 1), 4, 3);
      ctx.fillRect(fx + 2, fy - (flap ? 4 : 1), 4, 3);
      // Glowing star core
      const starCv = getMatrixCanvas714("haloStar");
      if (starCv) {
        const sw = Math.round(10 * scale), sh = Math.round(7 * scale);
        ctx.drawImage(starCv, fx - Math.round(sw / 2), fy - Math.round(sh / 2), sw, sh);
      }
      // Twinkling dust mote behind fairy
      const mx = fx - Math.round(Math.cos(t * 3.4) * 7);
      const my = fy + 4;
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(mx, my, 2, 2);
      ctx.restore();
    },

    drawLeoHat(ctx, kind, cx, feet, dh, facingLeft, vx = 0, t = 0) {
      if (!kind) return;
      const dir = facingLeft ? -1 : 1;
      const scale = Math.max(0.55, dh / 73);
      const headX = Math.round(cx + dir * 2 * scale);
      const headY = Math.round(feet - dh * 0.93);

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (kind === "hat_crown") {
        const cv = getMatrixCanvas714("crown");
        if (cv) {
          const w = Math.round(cv.width * 1.45 * scale);
          const h = Math.round(cv.height * 1.45 * scale);
          ctx.translate(headX, headY);
          if (facingLeft) ctx.scale(-1, 1);
          ctx.drawImage(cv, Math.round(-w / 2), Math.round(-h * 0.78), w, h);
          // Occasional pixel gem sparkle on crown tip
          if (Math.sin(t * 5.5) > 0.55) {
            ctx.fillStyle = "#fffbe6";
            ctx.fillRect(-1, Math.round(-h * 0.92), 2, 2);
          }
        }
      } else if (kind === "hat_plume") {
        const cv = getMatrixCanvas714("plume");
        if (cv) {
          const w = Math.round(cv.width * 1.5 * scale);
          const h = Math.round(cv.height * 1.5 * scale);
          const tilt = Math.max(-0.18, Math.min(0.18, -Math.abs(vx) * 0.0007));
          ctx.translate(headX, headY + Math.round(2 * scale));
          if (facingLeft) ctx.scale(-1, 1);
          if (tilt) ctx.rotate(tilt);
          // Flip plume matrix horizontally so feather sweeps heroically backward!
          ctx.scale(-1, 1);
          ctx.drawImage(cv, Math.round(-w * 0.45), Math.round(-h * 0.80), w, h);
        }
      } else if (kind === "hat_halo") {
        const bob = Math.round(Math.sin(t * 4.8) * 2 * scale);
        const rw = Math.round(22 * scale);
        const hy = headY - Math.round(7 * scale) + bob;
        // Crisp pixel-stepped golden halo ring
        ctx.fillStyle = "#26133d";
        ctx.fillRect(headX - Math.round(rw / 2) - 1, hy - 1, rw + 2, 5);
        ctx.fillStyle = "#ffd43b";
        ctx.fillRect(headX - Math.round(rw / 2), hy, rw, 3);
        ctx.fillStyle = "#fff9db";
        ctx.fillRect(headX - Math.round(rw * 0.3), hy, Math.round(rw * 0.6), 1);
        // Floating star jewel above center of halo
        const starCv = getMatrixCanvas714("haloStar");
        if (starCv) {
          const sw = Math.round(10 * scale), sh = Math.round(7 * scale);
          ctx.drawImage(starCv, headX - Math.round(sw / 2), hy - sh - 1, sw, sh);
        }
      }
      ctx.restore();
    },

    drawPetAccessory(ctx, petKey, cx, feet, dh, dw, flip, t = 0, frameIdx = 0) {
      const eq = this.activeLoadout();
      if (!eq.pet) return;
      // Original & 9-frame paloma/belcebu strips face RIGHT when flip === false, LEFT when flip === true
      const dir = flip ? -1 : 1;
      const scale = Math.max(0.55, dh / 50);

      // Frame-aware posture offsets: [0:idle, 1..4:walk/run, 5:crouch, 6:jump_up, 7:jump_fall, 8:dig/coil]
      let headDx = 0, headDy = 0, chestDx = 0, chestDy = 0, backDy = 0;
      if (frameIdx === 5) { // crouch
        headDx = 0.04; headDy = 0.11; chestDx = 0.03; chestDy = 0.08; backDy = 0.09;
      } else if (frameIdx === 6) { // jump_up
        headDx = -0.02; headDy = -0.16; chestDx = 0.01; chestDy = -0.14; backDy = -0.10;
      } else if (frameIdx === 7) { // jump_fall
        headDx = 0.08; headDy = 0.12; chestDx = 0.05; chestDy = 0.06; backDy = -0.04;
      } else if (frameIdx === 8) { // dig (paloma) / gallop_coil (belcebu)
        if (petKey === "paloma") { headDx = 0.09; headDy = 0.16; chestDx = 0.05; chestDy = 0.10; backDy = 0.03; }
        else { headDx = 0.04; headDy = 0.06; chestDx = 0.02; chestDy = 0.05; backDy = 0.05; }
      } else if (frameIdx === 4) { // full sprint bound
        headDx = 0.05; headDy = 0.04; chestDx = 0.04; chestDy = 0.03; backDy = 0.03;
      }

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (eq.pet === "pet_crown") {
        const cv = getMatrixCanvas714("petCrown");
        if (cv) {
          const cw = Math.round(cv.width * 1.45 * scale);
          const ch = Math.round(cv.height * 1.45 * scale);
          const hx = Math.round(cx + dir * dw * (0.20 + headDx));
          const hy = Math.round(feet - dh * ((petKey === "paloma" ? 0.90 : 0.88) - headDy));
          ctx.drawImage(cv, hx - Math.round(cw / 2), hy - Math.round(ch * 0.7), cw, ch);
        }
      } else if (eq.pet === "pet_bell") {
        const cv = getMatrixCanvas714("petBell");
        if (cv) {
          const bw = Math.round(cv.width * 1.35 * scale);
          const bh = Math.round(cv.height * 1.35 * scale);
          const bx = Math.round(cx + dir * dw * (0.19 + chestDx));
          const by = Math.round(feet - dh * (0.38 - chestDy) + Math.sin(t * 9) * 1);
          ctx.drawImage(cv, bx - Math.round(bw / 2), by - Math.round(bh / 2), bw, bh);
        }
      } else if (eq.pet === "pet_wings") {
        const flapRate = (frameIdx === 6 || frameIdx === 7 || frameIdx === 4) ? 16 : 9;
        const flapUp = Math.floor(t * flapRate + (petKey === "paloma" ? 0 : 1)) % 2 === 0;
        const cv = getMatrixCanvas714(flapUp ? "petWingUp" : "petWingDown");
        if (cv) {
          const ww = Math.round(cv.width * 1.55 * scale);
          const wh = Math.round(cv.height * 1.55 * scale);
          const wx = Math.round(cx - dir * dw * 0.03);
          const wy = Math.round(feet - dh * (0.62 - backDy));
          ctx.translate(wx, wy);
          if (!flip) ctx.scale(-1, 1); // Sweep wing feathers toward the tail!
          ctx.drawImage(cv, Math.round(-ww * 0.2), Math.round(-wh * 0.75), ww, wh);
        }
      }
      ctx.restore();
    },

    updateAndSpawnTrail(game, dt) {
      const eq = this.activeLoadout();
      const p = game.player;
      if (!p || game.paused) return;

      // Update active trail particles
      this.trailParticles = this.trailParticles.filter(pt => {
        pt.t += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        return pt.t < pt.dur;
      });

      if (!eq.trail) return;
      const movingFast = Math.abs(p.vx) > 35 || Math.abs(p.vy) > 55 || p.dashTimer > 0;
      if (!movingFast) return;

      this.lastTrailAt += dt;
      const interval = eq.trail === "trail_rainbow" ? 0.032 : 0.055;
      if (this.lastTrailAt < interval) return;
      this.lastTrailAt = 0;

      const cx = p.x + p.w / 2 + (p.facingLeft ? 8 : -8);
      const fy = p.y + p.h - (p.onGround ? 4 : 12);

      if (eq.trail === "trail_stars") {
        const cols = ["#ffd24c", "#63e6be", "#fff9db", "#ff9be2"];
        this.trailParticles.push({
          kind: "star",
          x: cx + (Math.random() - 0.5) * 8,
          y: fy + (Math.random() - 0.5) * 8,
          vx: -p.vx * 0.12 + (Math.random() - 0.5) * 18,
          vy: -18 - Math.random() * 20,
          col: cols[Math.floor(Math.random() * cols.length)],
          sz: Math.random() > 0.45 ? 4 : 3,
          t: 0, dur: 0.46
        });
      } else if (eq.trail === "trail_snow") {
        const cols = ["#e0f7ff", "#7ce0ff", "#ffffff", "#b8e8ff"];
        this.trailParticles.push({
          kind: "snow",
          x: cx + (Math.random() - 0.5) * 10,
          y: fy - Math.random() * 10,
          vx: (Math.random() - 0.5) * 24,
          vy: 14 + Math.random() * 22,
          col: cols[Math.floor(Math.random() * cols.length)],
          sz: 4,
          t: 0, dur: 0.55
        });
      } else if (eq.trail === "trail_rainbow") {
        this.trailParticles.push({
          kind: "rainbow",
          x: cx,
          y: p.y + p.h - 18,
          vx: -p.vx * 0.08,
          vy: 0,
          sz: 14,
          t: 0, dur: 0.34
        });
      }
    },

    drawTrail(ctx) {
      if (!this.trailParticles.length) return;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const rainbowBands = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#b5179e"];
      for (const pt of this.trailParticles) {
        const alpha = Math.max(0, 1 - pt.t / pt.dur);
        ctx.globalAlpha = alpha * 0.9;
        const rx = Math.round(pt.x), ry = Math.round(pt.y);
        if (pt.kind === "rainbow") {
          const w = Math.max(4, Math.round(10 * alpha));
          rainbowBands.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.fillRect(rx - Math.round(w / 2), ry + i * 3 - 6, w, 3);
          });
        } else if (pt.kind === "snow") {
          ctx.fillStyle = "#1b2845";
          ctx.fillRect(rx - 2, ry - 2, 5, 5);
          ctx.fillStyle = pt.col;
          ctx.fillRect(rx - 2, ry, 5, 1);
          ctx.fillRect(rx, ry - 2, 1, 5);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(rx, ry, 1, 1);
        } else {
          // Crisp pixel cross star
          ctx.fillStyle = "#231138";
          ctx.fillRect(rx - 2, ry - 2, 5, 5);
          ctx.fillStyle = pt.col;
          ctx.fillRect(rx - 2, ry, 5, 1);
          ctx.fillRect(rx, ry - 2, 1, 5);
          ctx.fillStyle = "#fffbe6";
          ctx.fillRect(rx, ry, 1, 1);
        }
      }
      ctx.restore();
    }
  };

  /* -------------------------------------------------------------------------
     9-FRAME PIXEL-ART PET WALK & JUMP ANIMATION ENGINE (PetSprites716)
     Frames: [0:idle, 1:walk1, 2:walk2, 3:walk3, 4:walk4_bound, 5:crouch, 6:jump_up, 7:jump_fall, 8:dig/coil]
     ------------------------------------------------------------------------- */
  const PetSprites716 = {
    sheets: {},
    overrideFrame: null,

    init() {
      const cfg = window.__PET_ANIM_716__ || {};
      for (const k of ["paloma", "belcebu"]) {
        if (!cfg[k]?.src) continue;
        const im = new Image();
        im.src = cfg[k].src;
        this.sheets[k] = { ...cfg[k], img: im };
      }
    },

    ready(key) {
      const s = this.sheets[key];
      return !!(s && s.img && s.img.complete && s.img.naturalWidth > 0);
    },

    autoSelectFrame(key, nowT) {
      if (typeof this.overrideFrame === "number") return this.overrideFrame;

      // 1. Belcebú Tunnel Run sequence
      if (key === "belcebu" && typeof Game !== "undefined" && Game.tunnelRun) {
        const e = Game.tunnelRun.elapsed || 0;
        if (e < 0.55) return [4, 8, 3, 2][Math.floor(e * 15) % 4];
        if (e < 1.65) return [8, 4, 5, 4][Math.floor(e * 18) % 4];
        return e < 1.95 ? 6 : 7;
      }

      // 2. Active Story Companion Summons (running in, excavating/acting, running out)
      if (typeof Game !== "undefined" && Array.isArray(Game.activeSummons)) {
        const s = Game.activeSummons.find(q => q.type === key);
        if (s) {
          if (s.phase === "enter" || s.phase === "exit") {
            return [1, 2, 3, 4][Math.floor(nowT * 14) % 4];
          }
          if (key === "paloma") {
            return [8, 5, 8, 6][Math.floor(nowT * 7) % 4]; // Sniff/dig + joyful hop!
          }
          return [5, 6, 7, 0][Math.floor(nowT * 8) % 4];
        }
      }

      // 3. Title Screen / Menus: cheerful subtle idle + occasional paw step
      const beat = Math.floor(nowT * 2.4 + (key === "belcebu" ? 1.5 : 0)) % 8;
      return beat === 6 ? 2 : (beat === 7 ? 1 : 0);
    },

    draw(ctx, key, cx, feet, h, flip, sx, sy, nowT) {
      if (!this.ready(key)) return false;
      const sh = this.sheets[key];
      const fIdx = Math.max(0, Math.min(sh.count - 1, this.autoSelectFrame(key, nowT)));
      const cellDrawH = h * (sh.cellH / sh.refIdleH) * sy;
      const cellDrawW = h * (sh.cellW / sh.refIdleH) * sx;

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(Math.round(cx), Math.round(feet));
      if (flip) ctx.scale(-1, 1);
      ctx.drawImage(
        sh.img,
        fIdx * sh.cellW, 0, sh.cellW, sh.cellH,
        Math.round(-cellDrawW / 2), Math.round(-cellDrawH),
        Math.round(cellDrawW), Math.round(cellDrawH)
      );
      ctx.restore();

      Cosmetics714.drawPetAccessory(ctx, key, cx, feet, h * sy, cellDrawW, flip, nowT, fIdx);
      return true;
    }
  };
  PetSprites716.init();

  // Hook HD.blit so Paloma, Belcebú, AND Leo automatically wear their cosmetics & 9-frame animations everywhere!
  const LEO_BLIT_KEYS_714 = new Set([
    "idle1", "blink", "thinking", "celebrate", "leoHero",
    "run1", "run2", "run3", "jump", "fall", "front", "side"
  ]);
  const prevBlit714 = HD.blit.bind(HD);
  HD.blit = function(ctx, key, cx, feet, h, flip = false, sx = 1, sy = 1) {
    if (Cosmetics714.suppressHook) {
      return prevBlit714(ctx, key, cx, feet, h, flip, sx, sy);
    }
    const img = this.images[key];
    const eq = Cosmetics714.activeLoadout();
    const nowT = (typeof Game !== "undefined" && Game.worldTime) ? Game.worldTime : (performance.now() / 1000);

    if (img && LEO_BLIT_KEYS_714.has(key)) {
      const dh = h * sy;
      const vx = Cosmetics714.previewVx !== null ? Cosmetics714.previewVx : ((Game.running && AppState.scene === "game" && Game.player) ? Game.player.vx : 0);
      const vy = Cosmetics714.previewVx !== null ? 0 : ((Game.running && AppState.scene === "game" && Game.player) ? Game.player.vy : 0);
      if (eq.back === "back_crimson" || eq.back === "back_astral") {
        const dir = flip ? -1 : 1;
        Cosmetics714.drawPixelCape(ctx, eq.back, cx - dir * dh * 0.08, feet - dh * 0.49, dh, flip, vx, vy, nowT);
      }
      const ok = prevBlit714(ctx, key, cx, feet, h, flip, sx, sy);
      if (ok) {
        if (eq.hat) Cosmetics714.drawLeoHat(ctx, eq.hat, cx, feet, dh, flip, vx, nowT);
        if (eq.back === "back_fairy") Cosmetics714.drawGuardianFairy(ctx, cx, feet, dh, flip, nowT);
      }
      return ok;
    }

    if (key === "paloma" || key === "belcebu") {
      if (PetSprites716.draw(ctx, key, cx, feet, h, flip, sx, sy, nowT)) {
        return true;
      }
      if (img) {
        const dh = h * sy, dw = h * (img.width / img.height) * sx;
        const ok = prevBlit714(ctx, key, cx, feet, h, flip, sx, sy);
        if (ok) Cosmetics714.drawPetAccessory(ctx, key, cx, feet, dh, dw, flip, nowT, 0);
        return ok;
      }
    }

    return prevBlit714(ctx, key, cx, feet, h, flip, sx, sy);
  };

  // Also decorate Leo when carrying math crystals (`HD.drawCarryingLeo` draws directly instead of calling `HD.blit`)
  const prevCarryLeo714 = HD.drawCarryingLeo.bind(HD);
  HD.drawCarryingLeo = function(ctx, game, cx, feet, sx, sy) {
    const p = game.player;
    const eq = Cosmetics714.activeLoadout();
    const airborne = p && !p.onGround && !p.onLadder;
    const dh = (airborne || p?.slidingTimer > 0 ? 69 : 76) * (sy || 1);
    const nowT = game.worldTime || 0;
    if (p && (eq.back === "back_crimson" || eq.back === "back_astral")) {
      const dir = p.facingLeft ? -1 : 1;
      Cosmetics714.drawPixelCape(ctx, eq.back, cx - dir * dh * 0.08, feet - dh * 0.49, dh, p.facingLeft, p.vx, p.vy, nowT);
    }
    const ok = prevCarryLeo714(ctx, game, cx, feet, sx, sy);
    if (ok && p) {
      if (eq.hat) Cosmetics714.drawLeoHat(ctx, eq.hat, cx, feet, dh, p.facingLeft, p.vx, nowT);
      if (eq.back === "back_fairy") Cosmetics714.drawGuardianFairy(ctx, cx, feet, dh, p.facingLeft, nowT);
    }
    return ok;
  };

  /* -------------------------------------------------------------------------
     POST-GAME COMPANION ESCORT & ENEMY COMBAT AI (EscortAI715)
     ------------------------------------------------------------------------- */
  const EscortAI715 = {
    dogs: {}, // keyed by "paloma" | "belcebu"
    fxRings: [],

    reset(game) {
      this.dogs = {};
      this.fxRings = [];
      if (!game?.player) return;
      this.ensureDogs(game, true);
    },

    activeDogKeys() {
      const st = Storage.load();
      if (!isPostGameUnlocked715(st)) return [];
      const shop = getShopState714(st);
      const out = [];
      if (shop.owned.includes("escort_paloma") && shop.equipped.escort_paloma) out.push("paloma");
      if (shop.owned.includes("escort_belcebu") && shop.equipped.escort_belcebu) out.push("belcebu");
      return out;
    },

    ensureDogs(game, snapToPlayer = false) {
      const p = game.player;
      if (!p) return [];
      const keys = this.activeDogKeys();
      // Remove deactivated dogs
      for (const k of Object.keys(this.dogs)) {
        if (!keys.includes(k)) delete this.dogs[k];
      }
      keys.forEach((k, idx) => {
        const offset = (p.facingLeft ? 1 : -1) * (34 + idx * 28);
        if (!this.dogs[k] || snapToPlayer) {
          this.dogs[k] = {
            key: k,
            x: p.x + p.w / 2 + offset,
            y: p.y + p.h,
            vx: 0,
            vy: 0,
            onGround: true,
            facingLeft: p.facingLeft,
            state: "follow", // "follow" | "attack"
            atkTimer: 0,
            atkDur: 0.30,
            atkStartX: 0,
            atkStartY: 0,
            targetEnemy: null,
            cooldown: 0.4 + idx * 0.35,
            stride: idx * 1.7,
            walkDist: idx * 14,
            crouchTimer: 0,
            pendingJumpVy: 0,
            landTimer: 0,
            idleTimer: idx * 1.9,
            trail: []
          };
        }
      });
      return keys;
    },

    isBusyInStorySkill(game, key) {
      if (game.comboCutin) return true;
      if (key === "belcebu" && game.tunnelRun) return true;
      if ((game.activeSummons || []).some(s => s.type === key)) return true;
      return false;
    },

    hasClearLineToEnemy(lv, x1, y1, x2, y2) {
      const minX = Math.min(x1, x2), maxX = Math.max(x1, x2);
      const midY = (y1 + y2) / 2;
      for (const g of lv.gates || []) {
        if (!g.open && g.x + g.w > minX && g.x < maxX && midY > g.y && midY < g.y + g.h) return false;
      }
      for (const pl of lv.platforms || []) {
        if (pl.active && pl.solidBlock && pl.x + pl.w > minX + 4 && pl.x < maxX - 4 && midY > pl.y + 4 && midY < pl.y + pl.h - 4) {
          return false;
        }
      }
      return true;
    },

    defeatOrHitEnemy(game, dog, en) {
      const p = game.player;
      if (!en || en.boss || en.stunTimer > 0) return;

      const ex = en.x + en.w / 2, ey = en.y + en.h / 2;
      if (dog.key === "paloma") {
        // Paloma breaks guardian shields + deals 1 hit + emits turquoise sonic howl ring!
        en.distractTimer = 4.0;
        en.shieldUp = false;
        en.hp = Math.max(0, (en.hp || 1) - 1);
        this.fxRings.push({ x: ex, y: ey, col: "#63e6be", t: 0, dur: 0.34 });
        game.spawnParticles(ex, ey, "#63e6be", 14, 105);
        Sound.tone?.(660, 0.08, "triangle", 0.045);
        Sound.tone?.(880, 0.10, "sine", 0.04);
      } else {
        // Belcebú lightning somersault cracks even 2-HP armored/shielded enemies in one strike!
        en.distractTimer = 4.0;
        en.shieldUp = false;
        en.hp = 0;
        this.fxRings.push({ x: ex, y: ey, col: "#ff8787", t: 0, dur: 0.34 });
        game.spawnParticles(ex, ey, "#ffd24c", 16, 120);
        Sound.jump?.();
      }

      if (en.hp <= 0) {
        en.stunTimer = en.type === "flyer" ? 15 : 20;
        en.hp = en.maxHp || 1;
        if (p && !en.rewarded) {
          p.coins += 1;
          en.rewarded = true;
          game.updateHUD("coin");
        }
        game.addFloatingText(
          ex,
          en.y - 10,
          dog.key === "paloma" ? "¡PALOMA! ★" : "¡BELCEBÚ! ⚡",
          dog.key === "paloma" ? "#63e6be" : "#ffd24c"
        );
        if (en.opensGate) game.openGateById(en.opensGate);
      } else {
        en.vx = (ex < dog.x ? -1 : 1) * Math.abs(en.vx || 40);
        game.addFloatingText(ex, en.y - 8, "¡ATURDIDO!", "#63e6be");
      }
    },

    update(game, dt) {
      if (!game.running || game.paused || !game.level || !game.player) return;
      const lv = game.level, p = game.player;
      const keys = this.ensureDogs(game, false);
      this.fxRings = this.fxRings.filter(r => { r.t += dt; return r.t < r.dur; });
      if (!keys.length) return;

      const pcx = p.x + p.w / 2, pFeet = p.y + p.h;

      keys.forEach((k, idx) => {
        const d = this.dogs[k];
        if (!d) return;
        d.cooldown = Math.max(0, d.cooldown - dt);
        d.trail = d.trail.filter(tr => { tr.life -= dt; return tr.life > 0; });

        if (this.isBusyInStorySkill(game, k)) {
          d.state = "follow";
          d.x = pcx + (p.facingLeft ? 28 : -28);
          d.y = pFeet;
          d.vx = 0; d.vy = 0;
          return;
        }

        // Teleport smoothly to Leo if separated by a spring launch, wall, secretRoom transition, or cliff (> 210px)
        if (d.state === "follow" && Math.hypot(d.x - pcx, d.y - pFeet) > 210) {
          d.x = pcx + (p.facingLeft ? 1 : -1) * (30 + idx * 22);
          d.y = pFeet - 4;
          d.vx = 0; d.vy = 0;
          game.spawnParticles(d.x, d.y - 14, k === "paloma" ? "#63e6be" : "#ff8787", 8, 70);
        }

        // Paloma bonus: magnetize nearby loose coins within 42px of her straight to Leo!
        if (k === "paloma") {
          for (const c of lv.coins || []) {
            if (!c.taken && Math.hypot(c.x - d.x, c.y - (d.y - 16)) < 42) {
              c.taken = true;
              p.coins++;
              Sound.coin?.();
              game.spawnParticles(c.x, c.y, "#63e6be", 6, 65);
              game.addFloatingText(c.x, c.y - 8, "+1", "#63e6be");
              game.updateHUD("coin");
            }
          }
        }

        // State 1: Active Pounce Attack on Enemy
        if (d.state === "attack") {
          d.atkTimer += dt;
          const u = Math.min(1, d.atkTimer / d.atkDur);
          const en = d.targetEnemy;
          const tx = en ? (en.x + en.w / 2) : d.x;
          const ty = en ? (en.y + en.h) : d.y;
          d.x = d.atkStartX + (tx - d.atkStartX) * u;
          d.y = d.atkStartY + (ty - d.atkStartY) * u - Math.sin(u * Math.PI) * (k === "belcebu" ? 38 : 28);
          d.facingLeft = tx < d.atkStartX;
          d.trail.push({ x: d.x, y: d.y, life: 0.12, frame: u < 0.56 ? 6 : 7 });

          if (u >= 1) {
            this.defeatOrHitEnemy(game, d, en);
            d.state = "follow";
            d.targetEnemy = null;
            d.vy = -195; // Cheerful rebound hop!
            d.onGround = false;
            d.cooldown = k === "belcebu" ? 1.85 : 2.05;
          }
          return;
        }

        // Scan for nearby active enemies threatening Leo (within 185px of Leo or dog!)
        if (d.cooldown <= 0 && !p.celebrating) {
          const candidates = (lv.enemies || []).filter(en => {
            if (en.boss || en.defeated || en.stunTimer > 0 || en.hp <= 0) return false;
            // Avoid double-targeting the exact same 1-HP enemy if the other dog is already mid-pounce on it
            const otherKey = k === "paloma" ? "belcebu" : "paloma";
            if (this.dogs[otherKey]?.state === "attack" && this.dogs[otherKey]?.targetEnemy === en && (en.hp || 1) <= 1) {
              return false;
            }
            const ex = en.x + en.w / 2, ey = en.y + en.h;
            const nearLeo = Math.abs(ex - pcx) < 185 && Math.abs(ey - pFeet) < 95;
            const nearDog = Math.abs(ex - d.x) < 155 && Math.abs(ey - d.y) < 85;
            if (!nearLeo && !nearDog) return false;
            return this.hasClearLineToEnemy(lv, d.x, d.y - 16, ex, ey - 12);
          }).sort((a, b) => Math.abs((a.x + a.w / 2) - pcx) - Math.abs((b.x + b.w / 2) - pcx));

          if (candidates[0]) {
            d.state = "attack";
            d.atkTimer = 0;
            d.atkDur = k === "belcebu" ? 0.26 : 0.30;
            d.atkStartX = d.x;
            d.atkStartY = d.y;
            d.targetEnemy = candidates[0];
            Sound.jump?.();
            return;
          }
        }

        // State 2: Responsive Ground-Snapped Platform Following with Pre-Jump Crouch & Landing Cushion!
        const wasOnGround = d.onGround;
        d.landTimer = Math.max(0, (d.landTimer || 0) - dt);
        const side = p.facingLeft ? 1 : -1;
        const targetX = Math.max(20, Math.min((game.levelWidth || lv.width) - 20, pcx + side * (34 + idx * 28)));
        const dx = targetX - d.x;

        if (Math.abs(dx) > 6) {
          const desiredVx = Math.max(-235, Math.min(235, dx * 6.2));
          d.vx += (desiredVx - d.vx) * Math.min(1, dt * 14);
          d.facingLeft = d.vx < -8 ? true : (d.vx > 8 ? false : p.facingLeft);
          d.stride += Math.abs(d.vx) * dt * 0.09;
          d.walkDist = (d.walkDist || 0) + Math.abs(d.vx) * dt;
          d.idleTimer = 0;
        } else {
          d.vx *= Math.max(0, 1 - dt * 16);
          d.facingLeft = p.facingLeft;
          d.idleTimer = (d.idleTimer || 0) + dt;
        }

        // Pre-jump crouch coil (60ms) before springing onto higher ledges or jumping with Leo!
        if (d.crouchTimer > 0) {
          d.crouchTimer -= dt;
          if (d.crouchTimer <= 0 && d.onGround) {
            d.vy = d.pendingJumpVy || -365;
            d.pendingJumpVy = 0;
            d.onGround = false;
            game.spawnParticles(d.x, d.y - 2, "#ffe8d6", 4, 42);
          }
        } else if (d.onGround && (pFeet < d.y - 24 || (!p.onGround && p.vy < -180 && Math.abs(dx) < 75))) {
          d.crouchTimer = 0.06;
          d.pendingJumpVy = pFeet < d.y - 52 ? -435 : -355;
        }

        const prevX = d.x, prevY = d.y;
        d.x += d.vx * dt;
        // Respect solid stone blocks & closed gates horizontally (hop up low steps automatically!)
        for (const b of [...(lv.gates || []).filter(g => !g.open), ...(lv.platforms || []).filter(q => q.active && q.solidBlock)]) {
          if (d.y - 4 <= b.y || d.y - 24 >= b.y + b.h) continue;
          if (prevX <= b.x - 10 && d.x > b.x - 10) {
            d.x = b.x - 10; d.vx = 0;
            if (d.onGround && d.y - b.y <= 68) { d.crouchTimer = 0; d.vy = -375; d.onGround = false; }
          } else if (prevX >= b.x + b.w + 10 && d.x < b.x + b.w + 10) {
            d.x = b.x + b.w + 10; d.vx = 0;
            if (d.onGround && d.y - b.y <= 68) { d.crouchTimer = 0; d.vy = -375; d.onGround = false; }
          }
        }
        d.vy = Math.min(520, d.vy + 980 * dt);
        d.y += d.vy * dt;
        d.onGround = false;

        // Land on walkable platforms (preferring platforms near Leo's height!)
        for (const pl of lv.platforms || []) {
          if (!pl.active || (pl.invisible && game.adriRevealTimer <= 0)) continue;
          if (pl.solidBlock && pl.y <= -450) continue;
          if (d.x < pl.x + 4 || d.x > pl.x + pl.w - 4) continue;
          if (d.vy >= 0 && prevY <= pl.y + 10 && d.y >= pl.y) {
            const impactVy = d.vy;
            d.y = pl.y;
            d.vy = 0;
            d.onGround = true;
            if (pl.dx) d.x += pl.dx;
            if (!wasOnGround && impactVy > 110) {
              d.landTimer = 0.095;
              game.spawnParticles(d.x, d.y - 1, "#ffe8d6", 3, 34);
            }
            break;
          }
        }
      });
    },

    selectDogFrame(d, k) {
      // [0:idle, 1:walk1, 2:walk2, 3:walk3, 4:walk4_bound, 5:crouch, 6:jump_up, 7:jump_fall, 8:dig/coil]
      if (d.state === "attack") {
        const u = d.atkDur > 0 ? (d.atkTimer / d.atkDur) : 0.5;
        if (u < 0.14) return 5;
        return u < 0.56 ? 6 : 7;
      }
      if (d.crouchTimer > 0) return 5;
      if (!d.onGround) {
        if (d.vy < -70) return 6;
        if (d.vy <= 70) return 4;
        return 7;
      }
      if (d.landTimer > 0) return 5;

      const spd = Math.abs(d.vx || 0);
      if (spd > 155) {
        const step = Math.floor((d.walkDist || 0) / 16) % 4;
        return k === "belcebu" ? [4, 8, 3, 2][step] : [4, 2, 3, 1][step];
      }
      if (spd > 10) {
        const step = Math.floor((d.walkDist || 0) / 13) % 4;
        return [1, 2, 3, 4][step];
      }
      // Subtle playful idle life when standing next to Leo
      const idleMod = (d.idleTimer || 0) % 5.2;
      if (idleMod > 4.4 && idleMod < 4.95) return k === "paloma" ? 8 : 2;
      return 0;
    },

    draw(ctx, game) {
      if (!game.level || !game.player) return;
      const keys = Object.keys(this.dogs);
      if (!keys.length && !this.fxRings.length) return;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // Render sonic/impact rings
      for (const r of this.fxRings) {
        const k = r.t / r.dur;
        const rad = Math.round(8 + 28 * k);
        ctx.globalAlpha = Math.max(0, 1 - k);
        ctx.fillStyle = r.col;
        ctx.fillRect(Math.round(r.x - rad), Math.round(r.y - 2), rad * 2, 3);
        ctx.fillRect(Math.round(r.x - 2), Math.round(r.y - rad), 3, rad * 2);
      }
      ctx.globalAlpha = 1;

      for (const k of keys) {
        if (this.isBusyInStorySkill(game, k)) continue;
        const d = this.dogs[k];
        if (!d) continue;
        const h = k === "paloma" ? 46 : 48;
        const frameIdx = this.selectDogFrame(d, k);
        const strideBob = (d.onGround && Math.abs(d.vx) > 14 && (frameIdx === 2 || frameIdx === 4)) ? 1 : 0;

        // Speed afterimages during pounce attack
        for (const tr of d.trail) {
          ctx.save();
          ctx.globalAlpha = Math.max(0.12, tr.life * 2.5);
          PetSprites716.overrideFrame = tr.frame ?? 6;
          HD.blit(ctx, k, tr.x, tr.y, h, d.facingLeft, 1.04, 0.96);
          PetSprites716.overrideFrame = null;
          ctx.restore();
        }

        // Crisp pixel contact shadow on platform below dog
        if (d.onGround) {
          ctx.fillStyle = "rgba(20, 10, 42, 0.42)";
          ctx.fillRect(Math.round(d.x - 13), Math.round(d.y - 2), 26, 3);
        }

        PetSprites716.overrideFrame = frameIdx;
        try {
          HD.blit(ctx, k, d.x, d.y - strideBob, h, d.facingLeft, 1, 1);
        } finally {
          PetSprites716.overrideFrame = null;
        }
      }
      ctx.restore();
    }
  };

  // Render Leo's movement trail & Post-Game Escort Companions in gameplay and update in Game.update!
  const prevUpdate714 = Game.update.bind(Game);
  Game.update = function(dt) {
    const r = prevUpdate714(dt);
    Cosmetics714.updateAndSpawnTrail(this, dt);
    EscortAI715.update(this, dt);
    return r;
  };
  const prevStart714 = Game.startLevel.bind(Game);
  Game.startLevel = function(id) {
    Cosmetics714.trailParticles = [];
    const r = prevStart714(id);
    EscortAI715.reset(this);
    return r;
  };
  const prevDrawLeo714 = Game.drawLeo.bind(Game);
  Game.drawLeo = function(ctx) {
    Cosmetics714.drawTrail(ctx);
    EscortAI715.draw(ctx, this);
    return prevDrawLeo714(ctx);
  };

  /* -------------------------------------------------------------------------
     INTERACTIVE ROYAL SHOP MODAL & WORLD MAP / PAUSE INTEGRATION (RoyalShop714)
     ------------------------------------------------------------------------- */
  const RoyalShop714 = {
    isOpen: false,
    activeCat: "hat",
    previewItemId: null,
    rafId: null,
    confetti: [],
    resumeGameOnClose: false,

    injectDOM() {
      if (this._injected) return;
      this._injected = true;

      const style = document.createElement("style");
      style.id = "royal-shop-714-styles";
      style.textContent = `
        #modal-royal-shop[hidden] { display: none !important; }
        #modal-royal-shop {
          position: fixed; inset: 0; z-index: 9500;
          background: rgba(11, 7, 26, 0.84);
          backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          padding: max(10px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
          user-select: none; -webkit-user-select: none;
        }
        .rshop-card {
          width: min(920px, 96vw); max-height: min(600px, 94dvh);
          background: linear-gradient(180deg, #2d1b54 0%, #190f33 100%);
          border: 3px solid #ffd24c; border-radius: 18px;
          box-shadow: 0 18px 50px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,244,196,0.4);
          display: flex; flex-direction: column; overflow: hidden;
          color: #fff6e3;
        }
        .rshop-header {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          padding: 10px 16px; background: rgba(14, 8, 30, 0.55);
          border-bottom: 2px solid rgba(255, 210, 76, 0.35); flex-shrink: 0;
        }
        .rshop-wallet {
          display: inline-flex; align-items: center; gap: 7px;
          background: #120b26; border: 2px solid #ffd24c; border-radius: 999px;
          padding: 4px 12px; font-weight: 900; color: #ffe47a; font-size: 13px;
          box-shadow: 0 0 14px rgba(255, 210, 76, 0.28);
        }
        .rshop-tabs {
          display: flex; gap: 6px; padding: 8px 14px; overflow-x: auto; flex-shrink: 0;
          background: rgba(20, 12, 42, 0.5); border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .rshop-tab {
          cursor: pointer; border-radius: 10px; padding: 7px 12px; font-size: 12px; font-weight: 800;
          background: #231542; color: #d8c8f8; border: 2px solid #483278; white-space: nowrap;
          transition: all 0.15s ease;
        }
        .rshop-tab.active {
          background: linear-gradient(180deg, #ffe588, #f2a31b); color: #241138;
          border-color: #fff6c7; box-shadow: 0 3px 0 #8c4a08;
        }
        .rshop-body {
          display: grid; grid-template-columns: 255px 1fr; gap: 12px;
          padding: 12px 14px; flex: 1; min-height: 0; overflow: hidden;
        }
        .rshop-stage-box {
          background: #140c29; border: 2px solid #573d8a; border-radius: 14px;
          padding: 8px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px;
        }
        #rshop-stage-canvas {
          width: 100%; height: 185px; border-radius: 10px; display: block;
          border: 2px solid #0b0818; background: #26184a; image-rendering: pixelated;
        }
        .rshop-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
          gap: 10px; overflow-y: auto; padding-right: 4px; align-content: start;
        }
        .rshop-item {
          background: linear-gradient(180deg, rgba(52, 33, 94, 0.9), rgba(29, 18, 56, 0.95));
          border: 2px solid #553c8b; border-radius: 13px; padding: 10px 11px;
          display: flex; flex-direction: column; justify-content: space-between; gap: 7px;
          cursor: pointer; transition: transform 0.12s ease, border-color 0.15s ease;
        }
        .rshop-item:hover { border-color: #b794f4; }
        .rshop-item.is-equipped {
          border-color: #42c985; box-shadow: 0 0 0 2px rgba(66, 201, 133, 0.32);
          background: linear-gradient(180deg, rgba(32, 74, 68, 0.88), rgba(22, 42, 54, 0.95));
        }
        .rshop-item.is-previewing { border-color: #ffd24c; box-shadow: 0 0 14px rgba(255, 210, 76, 0.35); }
        .rshop-cta {
          width: 100%; border-radius: 8px; padding: 6px 10px; font-weight: 900; font-size: 11px;
          border: 2px solid #0b0818; cursor: pointer; text-transform: uppercase; letter-spacing: 0.03em;
        }
        .rshop-cta.buy-ready { background: linear-gradient(180deg, #ffe47a, #f29d18); color: #261138; }
        .rshop-cta.buy-locked { background: #2a1f47; color: #9c8ec0; cursor: not-allowed; }
        .rshop-cta.equip { background: #3b7191; color: #fff6e3; }
        .rshop-cta.equipped { background: #42c985; color: #0b0818; }
        #btn-map-shop { position: relative; }
        .shop-badge-dot {
          position: absolute; top: -5px; right: -5px;
          background: #42c985; color: #0b0818; border: 2px solid #0b0818;
          font-size: 8px; font-weight: 900; padding: 1px 5px; border-radius: 999px;
          animation: shopDotPulse 1.4s ease-in-out infinite;
        }
        @keyframes shopDotPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.14); }
        }
        @media (max-width: 680px), (max-height: 470px) {
          .rshop-body { grid-template-columns: 185px 1fr; gap: 8px; padding: 8px 10px; }
          #rshop-stage-canvas { height: 128px; }
          .rshop-header { padding: 6px 12px; }
          .rshop-tabs { padding: 5px 10px; }
          .rshop-tab { padding: 5px 9px; font-size: 11px; }
        }
      `;
      document.head.appendChild(style);

      // Inject Modal HTML
      const sec = document.createElement("section");
      sec.id = "modal-royal-shop";
      sec.hidden = true;
      sec.setAttribute("role", "dialog");
      sec.setAttribute("aria-label", "Taller y Armario Real");
      sec.innerHTML = `
        <div class="rshop-card">
          <div class="rshop-header">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <canvas id="rshop-crown-icon" width="28" height="14" style="width:28px;height:14px;image-rendering:pixelated;flex-shrink:0;"></canvas>
              <div style="min-width:0;">
                <div class="font-pixel" style="font-size:11px;color:#ffd24c;">TALLER Y ARMARIO REAL</div>
                <div style="font-size:11px;color:#d6c7f7;" class="hidden sm:block">Canjea tus monedas por coronas, capas, estelas y accesorios</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">
              <div class="rshop-wallet" id="rshop-wallet-pill" title="Monedas disponibles para canjear">
                <span id="rshop-coin-icon" style="width:16px;height:16px;display:inline-flex;"></span>
                <span id="rshop-coins-avail">0</span>
              </div>
              <button type="button" id="btn-rshop-close" class="px-btn px-btn-night" style="min-width:38px;height:38px;padding:0 10px;font-weight:900;">✕</button>
            </div>
          </div>

          <div class="rshop-tabs" id="rshop-tabs"></div>

          <div class="rshop-body">
            <div class="rshop-stage-box">
              <div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
                  <span style="font-size:10px;font-weight:900;color:#ffd24c;letter-spacing:0.05em;">PROBADOR EN VIVO</span>
                  <span id="rshop-owned-count" style="font-size:10px;font-weight:800;color:#9be7c4;">0/12</span>
                </div>
                <canvas id="rshop-stage-canvas" width="240" height="185"></canvas>
              </div>
              <div id="rshop-preview-caption" style="font-size:11px;line-height:1.3;color:#ffeec9;text-align:center;min-height:30px;display:flex;align-items:center;justify-content:center;">
                Toca cualquier artículo para probárselo a Leo, Paloma y Belcebú.
              </div>
              <button type="button" id="btn-rshop-unequip-all" class="px-btn px-btn-petrol" style="height:32px;font-size:10px;font-weight:800;width:100%;">
                Quitar accesorios puestos
              </button>
            </div>

            <div class="rshop-grid" id="rshop-grid"></div>
          </div>
        </div>
      `;
      document.body.appendChild(sec);

      // Draw pixel crown icon in modal header & coin icon
      const icCv = document.getElementById("rshop-crown-icon");
      const srcCrown = getMatrixCanvas714("shopIconCrown");
      if (icCv && srcCrown) {
        const c = icCv.getContext("2d");
        c.imageSmoothingEnabled = false;
        c.drawImage(srcCrown, 0, 0, icCv.width, icCv.height);
      }
      const coinSlot = document.getElementById("rshop-coin-icon");
      if (coinSlot) coinSlot.innerHTML = coinIcon714(18);

      document.getElementById("btn-rshop-close").onclick = () => this.close();
      sec.addEventListener("click", (e) => { if (e.target === sec) this.close(); });
      document.getElementById("btn-rshop-unequip-all").onclick = () => {
        const st = Storage.load();
        const shop = getShopState714(st);
        shop.equipped = { hat: null, back: null, trail: null, pet: null, escort_paloma: false, escort_belcebu: false };
        st.shop714 = shop;
        Storage.save(st);
        if (typeof EscortAI715 !== "undefined" && AppState.scene === "game") EscortAI715.ensureDogs(Game, false);
        this.previewItemId = null;
        Sound.coin?.();
        this.renderUI();
      };

      // Inject "TALLER REAL" button into World Map header + make coin pill open Shop!
      const qrBtn = document.getElementById("btn-map-qr");
      if (qrBtn && qrBtn.parentElement) {
        const shopBtn = document.createElement("button");
        shopBtn.id = "btn-map-shop";
        shopBtn.type = "button";
        shopBtn.className = "px-btn px-btn-gold px-3 h-12 text-xs font-bold";
        shopBtn.setAttribute("aria-label", "Abrir Taller y Armario Real");
        shopBtn.innerHTML = `
          <canvas id="icon-map-shop-crown" width="20" height="10" style="width:18px;height:10px;image-rendering:pixelated;"></canvas>
          <span class="hidden sm:inline font-pixel text-[9px]">TALLER</span>
          <span id="shop-afford-dot" class="shop-badge-dot" hidden>¡NUEVO!</span>
        `;
        qrBtn.parentElement.insertBefore(shopBtn, qrBtn);
        const mapCrown = document.getElementById("icon-map-shop-crown");
        if (mapCrown && srcCrown) {
          const mc = mapCrown.getContext("2d");
          mc.imageSmoothingEnabled = false;
          mc.drawImage(srcCrown, 0, 0, mapCrown.width, mapCrown.height);
        }
        shopBtn.onclick = () => { Sound.coin?.(); this.open(false); };
      }

      const mapCoinsEl = document.getElementById("map-total-coins");
      if (mapCoinsEl && mapCoinsEl.parentElement) {
        mapCoinsEl.parentElement.style.cursor = "pointer";
        mapCoinsEl.parentElement.title = "Toca para abrir el Taller Real y canjear tus monedas";
        mapCoinsEl.parentElement.onclick = () => { Sound.coin?.(); this.open(false); };
      }

      // Also add a convenient "Taller Real" button inside the Pause Menu!
      const pauseActions = document.querySelector("#panel-pause .hd-pause-actions");
      if (pauseActions && !document.getElementById("btn-pause-shop")) {
        const pBtn = document.createElement("button");
        pBtn.id = "btn-pause-shop";
        pBtn.type = "button";
        pBtn.className = "px-btn px-btn-gold";
        pBtn.style.gridColumn = "1 / -1";
        pBtn.textContent = "👑 Taller y Armario Real";
        pBtn.onclick = () => {
          Sound.coin?.();
          document.getElementById("panel-pause").classList.add("hidden");
          document.getElementById("panel-pause").classList.remove("flex");
          this.open(true);
        };
        pauseActions.appendChild(pBtn);
      }
    },

    refreshMapWalletUI() {
      this.injectDOM();
      const st = Storage.load();
      const avail = getAvailableCoins714(st);
      const earned = getTotalEarnedCoins714(st);
      const shop = getShopState714(st);

      const coinsEl = document.getElementById("map-total-coins");
      if (coinsEl) {
        coinsEl.textContent = String(avail);
        if (coinsEl.parentElement) {
          coinsEl.parentElement.title = `Monedas disponibles: ${avail} (Total reunidas: ${earned}) · Toca para abrir el Taller Real`;
        }
      }

      const postGameOk = isPostGameUnlocked715(st);
      const canAffordNew = SHOP_ITEMS_714.some(it =>
        !shop.owned.includes(it.id) &&
        (!it.requiresPostGame || postGameOk) &&
        avail >= it.cost
      );
      const dot = document.getElementById("shop-afford-dot");
      if (dot) dot.hidden = !canAffordNew;
    },

    open(fromPause = false) {
      this.injectDOM();
      this.isOpen = true;
      this.resumeGameOnClose = !!fromPause;
      this.previewItemId = null;
      const modal = document.getElementById("modal-royal-shop");
      modal.hidden = false;
      this.renderUI();
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const loop = (now) => {
        if (!this.isOpen) return;
        this.renderStage(now / 1000);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    },

    close() {
      this.isOpen = false;
      this.previewItemId = null;
      Cosmetics714.previewOverride = null;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      const modal = document.getElementById("modal-royal-shop");
      if (modal) modal.hidden = true;
      this.refreshMapWalletUI();
      if (this.resumeGameOnClose && AppState.scene === "game") {
        this.resumeGameOnClose = false;
        Game.paused = false;
        TouchControls.setDisabled(false);
        Game.lastTime = performance.now();
      }
    },

    spawnStageConfetti() {
      const cols = ["#ffd24c", "#42c985", "#7ce0ff", "#ff9be2", "#fff9db"];
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2 + Math.random() * 0.3;
        const sp = 45 + Math.random() * 115;
        this.confetti.push({
          x: 120, y: 85,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
          col: cols[i % cols.length],
          t: 0, dur: 0.85
        });
      }
    },

    buyOrToggleItem(item) {
      const st = Storage.load();
      const shop = getShopState714(st);
      const avail = getAvailableCoins714(st);
      const postGameOk = isPostGameUnlocked715(st);
      const owned = shop.owned.includes(item.id);
      const isEscort = item.cat === "escort";

      if (item.requiresPostGame && !postGameOk) {
        this.previewItemId = item.id;
        Sound.bounce?.();
        const cap = document.getElementById("rshop-preview-caption");
        if (cap) cap.textContent = `🔒 Completa los 6 Mundos por primera vez para reclutar a ${item.dogKey === "paloma" ? "Paloma" : "Belcebú"} como escolta.`;
        this.renderUI(true);
        return;
      }

      if (!owned) {
        if (avail < item.cost) {
          this.previewItemId = item.id;
          Sound.bounce?.();
          const cap = document.getElementById("rshop-preview-caption");
          if (cap) cap.innerHTML = `<span>Vista previa: te faltan <b>${item.cost - avail}</b> ${coinIcon714(14)} para desbloquear «${item.name}».</span>`;
          this.renderUI(true);
          return;
        }
        shop.spent += item.cost;
        shop.owned.push(item.id);
        if (isEscort) {
          shop.equipped[item.id] = true; // Independent toggle per dog!
        } else {
          shop.equipped[item.cat] = item.id;
        }
        st.shop714 = shop;
        Storage.save(st);
        if (isEscort && AppState.scene === "game") EscortAI715.ensureDogs(Game, true);
        this.previewItemId = null;
        this.spawnStageConfetti();
        Sound.star?.();
        [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => Sound.tone?.(n, 0.16, "triangle", 0.05), i * 70));
        const cap = document.getElementById("rshop-preview-caption");
        if (cap) cap.textContent = isEscort
          ? `🐾 ¡«${item.name}» ahora te acompañará y ayudará contra los enemigos!`
          : `🎉 ¡Desbloqueaste y equipaste «${item.name}»!`;
      } else {
        let currentlyOn = false;
        if (isEscort) {
          currentlyOn = !!shop.equipped[item.id];
          shop.equipped[item.id] = !currentlyOn;
        } else {
          currentlyOn = shop.equipped[item.cat] === item.id;
          shop.equipped[item.cat] = currentlyOn ? null : item.id;
        }
        st.shop714 = shop;
        Storage.save(st);
        if (isEscort && AppState.scene === "game") EscortAI715.ensureDogs(Game, !currentlyOn);
        this.previewItemId = null;
        Sound.coin?.();
        const cap = document.getElementById("rshop-preview-caption");
        if (cap) cap.textContent = currentlyOn
          ? (isEscort ? `${item.dogKey === "paloma" ? "Paloma" : "Belcebú"} descansará en el campamento.` : `Quitaste «${item.name}».`)
          : `✨ ¡Activaste «${item.name}»!`;
      }
      this.renderUI(true);
      this.refreshMapWalletUI();
    },

    renderUI(keepCaption = false) {
      const st = Storage.load();
      const shop = getShopState714(st);
      const avail = getAvailableCoins714(st);
      const earned = getTotalEarnedCoins714(st);

      document.getElementById("rshop-coins-avail").textContent = String(avail);
      document.getElementById("rshop-wallet-pill").title = `Disponibles: ${avail} monedas · Total ganadas en la aventura: ${earned}`;
      document.getElementById("rshop-owned-count").textContent = `${shop.owned.length}/${SHOP_ITEMS_714.length} desbloqueados`;

      const postGameOk = isPostGameUnlocked715(st);
      const tabsEl = document.getElementById("rshop-tabs");
      tabsEl.innerHTML = "";
      SHOP_CATEGORIES_714.forEach(cat => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "rshop-tab" + (this.activeCat === cat.id ? " active" : "");
        const eqInCat = cat.id === "escort"
          ? (shop.equipped.escort_paloma || shop.equipped.escort_belcebu)
          : shop.equipped[cat.id];
        const lockTag = (cat.id === "escort" && !postGameOk) ? " 🔒" : "";
        b.textContent = cat.label + lockTag + (eqInCat ? " ✓" : "");
        b.onclick = () => {
          this.activeCat = cat.id;
          this.previewItemId = null;
          Sound.tone?.(580, 0.05, "triangle", 0.04);
          this.renderUI();
        };
        tabsEl.appendChild(b);
      });

      const gridEl = document.getElementById("rshop-grid");
      gridEl.innerHTML = "";
      if (this.activeCat === "escort") {
        const banner = document.createElement("div");
        banner.style.cssText = "grid-column: 1 / -1; background: rgba(18, 10, 38, 0.72); border: 1.5px solid " + (postGameOk ? "#42c985" : "#ffd24c") + "; border-radius: 10px; padding: 8px 11px; font-size: 11px; color: #fff4d6; line-height: 1.35;";
        banner.innerHTML = postGameOk
          ? "🌟 <b>¡Modo Rejuego Desbloqueado!</b> Puedes reclutar a <b>Paloma</b> y a <b>Belcebú por separado</b> (llevar solo a uno, al otro o a los dos juntos) para que corran contigo y derriben enemigos al volver a jugar cualquier nivel."
          : "🔒 <b>Recompensa Post-Juego:</b> Completa los <b>6 Mundos por primera vez</b> para poder reclutar a <b>Paloma</b> y a <b>Belcebú por separado</b> como escoltas contra los enemigos al rejugar.";
        gridEl.appendChild(banner);
      }

      SHOP_ITEMS_714.filter(it => it.cat === this.activeCat).forEach(it => {
        const isEscort = it.cat === "escort";
        const lockedPostGame = !!(it.requiresPostGame && !postGameOk);
        const isOwned = shop.owned.includes(it.id);
        const isEquipped = isEscort ? !!shop.equipped[it.id] : (shop.equipped[it.cat] === it.id);
        const isPreview = this.previewItemId === it.id;
        const canBuy = !lockedPostGame && avail >= it.cost;

        let btnHtml = "";
        let btnClass = "buy-locked";
        if (lockedPostGame) {
          btnHtml = "🔒 Completa los 6 Mundos";
          btnClass = "buy-locked";
        } else if (isEquipped) {
          btnHtml = isEscort ? "✓ Acompañándote (Descansar)" : "✓ Equipado (Quitar)";
          btnClass = "equipped";
        } else if (isOwned) {
          btnHtml = isEscort ? "¡Llevar conmigo!" : "Equipar ahora";
          btnClass = "equip";
        } else if (canBuy) {
          btnHtml = `${isEscort ? "¡Reclutar por" : "¡Canjear por"} ${it.cost} ${coinIcon714(14)}!`;
          btnClass = "buy-ready";
        } else {
          btnHtml = `Faltan ${it.cost - avail} ${coinIcon714(13)} (Probar)`;
          btnClass = "buy-locked";
        }

        const card = document.createElement("div");
        card.className = "rshop-item" + (isEquipped ? " is-equipped" : "") + (isPreview ? " is-previewing" : "");
        card.innerHTML = `
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;">
              <span style="font-size:9px;font-weight:900;padding:2px 6px;border-radius:6px;background:rgba(0,0,0,0.38);color:${it.color};border:1px solid ${it.color}66;">
                ${it.badge}
              </span>
              <span style="font-size:12px;font-weight:900;color:${isOwned ? "#9be7c4" : "#ffd24c"};display:inline-flex;align-items:center;gap:4px;">
                ${isOwned ? "✓ TUYO" : (`<span>${it.cost}</span>${coinIcon714(16)}`)}
              </span>
            </div>
            <div style="font-size:13px;font-weight:900;color:#fff8e7;margin-bottom:3px;">${it.name}</div>
            <div style="font-size:11px;line-height:1.3;color:#d8c8f2;">${it.desc}</div>
          </div>
          <button type="button" class="rshop-cta ${btnClass}" style="display:inline-flex;align-items:center;justify-content:center;gap:5px;">${btnHtml}</button>
        `;
        card.onclick = (e) => {
          if (e.target.closest(".rshop-cta")) {
            this.buyOrToggleItem(it);
          } else {
            this.previewItemId = (this.previewItemId === it.id) ? null : it.id;
            const cap = document.getElementById("rshop-preview-caption");
            if (cap) cap.textContent = `Probando: «${it.name}» — ${it.desc}`;
            Sound.tone?.(660, 0.04, "sine", 0.035);
            this.renderUI(true);
          }
        };
        gridEl.appendChild(card);
      });

      if (!keepCaption) {
        const cap = document.getElementById("rshop-preview-caption");
        const catObj = SHOP_CATEGORIES_714.find(c => c.id === this.activeCat);
        if (cap && catObj) cap.textContent = `${catObj.label}: ${catObj.sub}. Toca una tarjeta para probarla.`;
      }
    },

    renderStage(t) {
      const cv = document.getElementById("rshop-stage-canvas");
      if (!cv) return;
      const ctx = cv.getContext("2d");
      const w = cv.width, h = cv.height;
      ctx.imageSmoothingEnabled = false;

      const st = Storage.load();
      const shop = getShopState714(st);
      const loadout = { ...shop.equipped };
      if (this.previewItemId) {
        const pItem = SHOP_ITEMS_714.find(q => q.id === this.previewItemId);
        if (pItem) {
          if (pItem.cat === "escort") loadout[pItem.id] = true;
          else loadout[pItem.cat] = pItem.id;
        }
      }

      // Backdrop & Royal Stage Floor
      if (!HD.backdrop(ctx, w, h, 80 + Math.sin(t * 0.4) * 30, AppState.selectedWorldId || 1)) {
        ctx.fillStyle = "#2b1b54";
        ctx.fillRect(0, 0, w, h);
      }
      const gy = 148;
      ctx.fillStyle = "#160a2b";
      ctx.fillRect(0, gy - 2, w, h - gy + 2);
      ctx.fillStyle = "#3c2669";
      ctx.fillRect(0, gy, w, h - gy);
      ctx.fillStyle = "#42c985";
      ctx.fillRect(0, gy, w, 6);
      ctx.fillStyle = "#ffd24c";
      ctx.fillRect(18, gy + 12, w - 36, 3);

      // Simulated trail preview behind Leo when a trail is equipped/previewed!
      if (loadout.trail) {
        const rainbowCols = ["#ff595e", "#ffca3a", "#8ac926", "#1982c4", "#b5179e"];
        for (let i = 1; i <= 5; i++) {
          const tx = Math.round(108 - i * 13 - ((t * 48) % 13));
          const ty = Math.round(gy - 14 - Math.sin(t * 6 + i) * 4);
          ctx.save();
          ctx.globalAlpha = Math.max(0.18, 1 - i * 0.17);
          if (loadout.trail === "trail_rainbow") {
            rainbowCols.forEach((col, bi) => {
              ctx.fillStyle = col;
              ctx.fillRect(tx - 4, ty - 10 + bi * 3, 9, 3);
            });
          } else if (loadout.trail === "trail_snow") {
            ctx.fillStyle = "#9be7ff";
            ctx.fillRect(tx - 2, ty, 5, 1);
            ctx.fillRect(tx, ty - 2, 1, 5);
          } else {
            ctx.fillStyle = i % 2 === 0 ? "#ffd24c" : "#63e6be";
            ctx.fillRect(tx - 2, ty, 5, 1);
            ctx.fillRect(tx, ty - 2, 1, 5);
          }
          ctx.restore();
        }
      }

      // Render Paloma (left), Running/Hopping Leo (center), and Belcebú (right) with live preview loadout!
      const prevTime = Game.worldTime;
      Game.worldTime = t;
      Cosmetics714.previewOverride = loadout;
      try {
        const runFrames = ["run1", "run3", "run2", "run3"];
        const leoKey = loadout.trail || loadout.back ? runFrames[Math.floor(t * 7) % 4] : (Math.floor(t * 2) % 2 === 0 ? "idle1" : "celebrate");
        const leoHop = (loadout.trail || loadout.back) ? Math.abs(Math.sin(t * 7)) * 4 : 0;

        const palomaActive = this.activeCat !== "escort" || !!loadout.escort_paloma;
        const belcebuActive = this.activeCat !== "escort" || !!loadout.escort_belcebu;

        // Ground shadows
        ctx.fillStyle = "rgba(18, 9, 38, 0.45)";
        if (palomaActive) ctx.fillRect(30, gy - 2, 32, 3);
        ctx.fillRect(96, gy - 2, 36, 3);
        if (belcebuActive) ctx.fillRect(174, gy - 2, 32, 3);

        // Showcase walk + jump choreography for Paloma & Belcebú in the live stage!
        const stagePetPose = (phaseOffset) => {
          const cyc = (t * 0.85 + phaseOffset) % 1; // ~1.18s showcase cycle
          if (this.activeCat === "escort" || this.activeCat === "pet") {
            if (cyc < 0.44) {
              return { frame: [1, 2, 3, 4][Math.floor((cyc / 0.44) * 8) % 4], yOff: 0 };
            }
            if (cyc < 0.54) return { frame: 5, yOff: 0 }; // crouch coil
            if (cyc < 0.86) {
              const ju = (cyc - 0.54) / 0.32;
              const yOff = Math.sin(ju * Math.PI) * 18;
              return { frame: ju < 0.48 ? 6 : 7, yOff };
            }
            return { frame: 5, yOff: 0 }; // cushioned landing crouch
          }
          if (loadout.trail || loadout.back) {
            return { frame: [1, 2, 3, 4][Math.floor(t * 9 + phaseOffset * 4) % 4], yOff: 0 };
          }
          return { frame: Math.floor(t * 2.2 + phaseOffset * 2) % 6 === 5 ? 2 : 0, yOff: 0 };
        };

        if (palomaActive) {
          const pp = stagePetPose(0);
          PetSprites716.overrideFrame = pp.frame;
          HD.blit(ctx, "paloma", 46, gy - pp.yOff, 46, false);
          PetSprites716.overrideFrame = null;
        }
        Cosmetics714.previewVx = (loadout.trail || loadout.back || this.activeCat === "escort") ? 175 : 25;
        HD.blit(ctx, leoKey, 114, gy - leoHop, 80, false);
        Cosmetics714.previewVx = null;
        if (belcebuActive) {
          const bp = stagePetPose(0.5);
          PetSprites716.overrideFrame = bp.frame;
          HD.blit(ctx, "belcebu", 190, gy - bp.yOff, 46, true);
          PetSprites716.overrideFrame = null;
        }
      } finally {
        Cosmetics714.previewVx = null;
        Cosmetics714.previewOverride = null;
        Game.worldTime = prevTime;
      }

      // Render purchase celebration confetti
      this.confetti = this.confetti.filter(c => {
        c.t += 1 / 60;
        c.x += c.vx * (1 / 60);
        c.y += c.vy * (1 / 60);
        c.vy += 170 * (1 / 60);
        if (c.t >= c.dur) return false;
        ctx.fillStyle = c.col;
        ctx.fillRect(Math.round(c.x), Math.round(c.y), 4, 4);
        return true;
      });
    }
  };

  window.RoyalShop714 = RoyalShop714;
  window.Cosmetics714 = Cosmetics714;

  // Hook WorldMapUI.refresh so the Map header wallet & "TALLER" badge always stay synced!
  const prevMapRefresh714 = WorldMapUI.refresh.bind(WorldMapUI);
  WorldMapUI.refresh = function() {
    const r = prevMapRefresh714();
    RoyalShop714.refreshMapWalletUI();
    return r;
  };

  function initRoyalShopBindings714() {
    RoyalShop714.refreshMapWalletUI();
    const qrInput = document.getElementById("qr-code-input");
    if (qrInput && !qrInput._enterBound714) {
      qrInput._enterBound714 = true;
      qrInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          document.getElementById("btn-qr-validate")?.click();
        }
      });
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get("qr") || params.get("key") || params.get("test");
      if (urlCode) {
        const res = Storage.unlockByCode(urlCode);
        if (res?.ok) {
          MainMenuUI.refreshContinueButton?.();
          WorldMapUI.refresh?.();
        }
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", initRoyalShopBindings714);
  } else {
    setTimeout(initRoyalShopBindings714, 0);
  }
})();
