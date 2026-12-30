/* Bizarre Chess • FX Core (True Voronoi 3D Shards), 5 Stand Modules & App Controller (File 4/4) */
(() => {
  'use strict';

  const { ASSETS, DB, SFX, ChessEngine } = window.BC;
  const {
    PIECE_SVGS, DIO_RING_SVG, SP_RING_SVG, KC_RING_SVG, KQ_RING_SVG, SC_RING_SVG, TUSK_RING_SVG,
    SP_ORA_ARM_SVG, SP_SF_HAND_SVG, TUSK_ARM_SVG, TUSK_NAIL_SVG, TUSK_HOLE_SVG,
    SAINT_CORPSE_SVG, TUSK_HORSE_SVG, KC_PIERCE_FIST_SVG, KQ_SHA_SVG, KQ_HAND_SVG,
    KQ_SEAL_SVG, KQ_COIN_SVG, KQ_SKULL_SVG, ORANGE_WINGS_SVG, KNIFE_SVG, ZUDOO_SVG, USER_ROLLER_SVG,
    VALS, ORD, FILES, KNIFE_R_PCT, ANIME_SFX_SLOTS, MOVE_META
  } = ASSETS;

  /* Sutherland-Hodgman clipper to clamp Voronoi/radial glass shards strictly to [0..1]×[0..1] */
  function clipPolyToUnit(poly) {
    const edges = [
      { in: p => p.x >= 0, hit: (a, b) => ({ x: 0, y: a.y + (b.y - a.y) * ((0 - a.x) / ((b.x - a.x) || 1e-6)) }) },
      { in: p => p.x <= 1, hit: (a, b) => ({ x: 1, y: a.y + (b.y - a.y) * ((1 - a.x) / ((b.x - a.x) || 1e-6)) }) },
      { in: p => p.y >= 0, hit: (a, b) => ({ x: a.x + (b.x - a.x) * ((0 - a.y) / ((b.y - a.y) || 1e-6)), y: 0 }) },
      { in: p => p.y <= 1, hit: (a, b) => ({ x: a.x + (b.x - a.x) * ((1 - a.y) / ((b.y - a.y) || 1e-6)), y: 1 }) }
    ];
    let out = poly;
    for (const e of edges) {
      if (!out.length) break;
      const inp = out; out = [];
      for (let i = 0; i < inp.length; i++) {
        const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
        if (e.in(cur)) { if (!e.in(prev)) out.push(e.hit(prev, cur)); out.push(cur); }
        else if (e.in(prev)) out.push(e.hit(prev, cur));
      }
    }
    return out;
  }

  /* =====================================================================
     1. FX CORE (Real Irregular 3–7 Sided 3D Polygons + Dust/Soot Explosions)
     ===================================================================== */
  class FXCore {
    constructor(sfx) {
      this.sfx = sfx;
      this.sc = document.getElementById('fx-screen'); this.sCtx = this.sc.getContext('2d');
      this.bc = document.getElementById('fx-board');  this.bCtx = this.bc.getContext('2d');
      this.cc = document.getElementById('fx-cracks'); this.cCtx = this.cc.getContext('2d');
      this.blC = document.getElementById('fx-blood'); this.blCtx = this.blC.getContext('2d');
      this.kcC = document.getElementById('kc-stars'); this.kcCtx = this.kcC.getContext('2d');
      this.kcWipeEl = document.getElementById('kc-wipe');
      this.cutinEl = document.getElementById('cutin-banner');
      this.cutinT = document.getElementById('cutin-title'); this.cutinS = document.getElementById('cutin-sub');
      this.kqThumb = document.getElementById('kq-thumb-overlay');
      this.vp = document.getElementById('cam-viewport'); this.rig = document.getElementById('cam-rig');
      this.zone = document.getElementById('zone-frame'); this.glow = document.getElementById('zone-glow');
      this.shadow = document.getElementById('roller-shadow');
      this.rActor = document.getElementById('roller-actor'); this.rWrap = document.getElementById('roller-media-wrap');
      this.kActor = document.getElementById('king-slam-actor'); this.kSvg = document.getElementById('king-slam-svg');
      this.tsActor = document.getElementById('ts-king-actor'); this.tsSvg = document.getElementById('ts-actor-svg');
      this.tsWings = document.getElementById('ts-actor-wings');
      this.kGhosts = document.getElementById('king-ghosts'); this.kLayer = document.getElementById('knives-layer');
      this.aLayer = document.getElementById('arms-layer');
      this.haloO = document.getElementById('halo-outer'); this.haloI = document.getElementById('halo-inner');
      this.wryy = document.getElementById('wryy-wrap'); this.zudoo = document.getElementById('zudoo-wrap');
      this.flash = document.getElementById('ts-flash'); this.dome = document.getElementById('ts-dome');
      this.stitch = document.getElementById('reality-stitch');
      this.epiFrame = document.getElementById('epitaph-frame'); this.epiEye = document.getElementById('epitaph-eye-center');
      this.callout = document.getElementById('fx-callout');
      this.spot = document.getElementById('active-spotlight');
      this.clockEl = document.getElementById('astral-clock');
      this.acHour = document.getElementById('ac-hour'); this.acMin = document.getElementById('ac-min');
      this.acSec = document.getElementById('ac-sec'); this.acG1 = document.getElementById('ac-gear-1'); this.acG2 = document.getElementById('ac-gear-2');
      this.menaces = ['m-1', 'm-2', 'm-3'].map(id => document.getElementById(id));

      this.spArmHtml = SP_ORA_ARM_SVG;
      this.tsWings.innerHTML = ORANGE_WINGS_SVG;
      this.rWrap.innerHTML = USER_ROLLER_SVG;
      this.zudoo.innerHTML = ZUDOO_SVG;
      this.buildClockTicks();

      this.smoke = []; this.dust = []; this.sparks = []; this.debris = []; this.rings = []; this.arcs = []; this.bolts = [];
      this.flames = []; this.feathers = []; this.slashes = []; this.cracks = []; this.motes = []; this.winds = [];
      this.frozenShards = []; this.bloodDrops = []; this.bloodPuddles = []; this.scorchMarks = [];
      this.fireballs = []; this.starbursts = [];
      this.shatter3D = []; this.shatter3DTime = 0; this.shatter3DActive = false;
      this.kcStars = []; this.kcNebulaPos = { fx: 0.65, fy: 0.35 };
      this.ambientDust = Array.from({ length: 24 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 10, vy: -(5 + Math.random() * 12), r: 0.9 + Math.random() * 1.8, a: 0.12 + Math.random() * 0.25, ph: Math.random() * 6.28 }));
      this.tiltRX = 0; this.tiltRY = 0; this.tiltVX = 0; this.tiltVY = 0;
      this.speedLines = 0; this.speedColor = '#ffd43b'; this.shake = 0;
      this.clockSpin = false; this.clockSpinDir = -1; this.clockAng = 0; this.clockSec = 0; this.tickTimer = null; this.tickHigh = true;
      this.motesOn = false; this.kcVoidOn = false;
      this.cam = { fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 };
      this.running = false; this.aborted = false; this.lastT = 0;

      this.resize(); addEventListener('resize', () => this.resize());
      this.startLoop();
    }

    buildClockTicks() {
      let h = ''; for (let i = 0; i < 60; i++) { const r = (i / 60) * 360 * Math.PI / 180, mj = i % 5 === 0, r1 = mj ? 156 : 162, r2 = 170; h += `<line x1="${(200+Math.sin(r)*r1).toFixed(1)}" y1="${(204-Math.cos(r)*r1).toFixed(1)}" x2="${(200+Math.sin(r)*r2).toFixed(1)}" y2="${(204-Math.cos(r)*r2).toFixed(1)}" stroke="${mj?'#ffd43b':'#8ce8ff'}" stroke-width="${mj?3.2:1.4}" stroke-linecap="round"/>`; }
      document.getElementById('ac-ticks').innerHTML = h;
    }
    setSpotlight(fx, fy, col) { this.spot.style.left = `${fx * 100}%`; this.spot.style.top = `${fy * 100}%`; this.spot.style.background = `radial-gradient(circle, ${col} 0%, rgba(0,0,0,0) 70%)`; }
    addBoardTilt(fx, fy, p = 1) { this.tiltVY += (fx - 0.5) * 44 * p; this.tiltVX -= (fy - 0.5) * 38 * p; this.startLoop(); }
    setClockSpin(on, dir = -1) { this.clockSpin = on; this.clockSpinDir = dir; this.clockEl.classList.toggle('spinning', on); if (on) this.startLoop(); }
    stepClock(deg = 6, audible = true) { this.clockSec += deg; this.acSec.setAttribute('transform', `rotate(${this.clockSec} 200 204)`); this.acMin.setAttribute('transform', `rotate(${60 + this.clockSec * 0.08} 200 204)`); this.acG1.setAttribute('transform', `rotate(${this.clockSec * 1.2} 200 204)`); this.acG2.setAttribute('transform', `rotate(${-this.clockSec * 1.8} 200 204)`); this.clockEl.classList.add('tick-pulse'); setTimeout(() => this.clockEl.classList.remove('tick-pulse'), 140); if (audible) { this.tickHigh = !this.tickHigh; this.sfx.clockTick(this.tickHigh); } }
    startClockTicking(ms = 820, aud = true) { this.stopClockTicking(); this.stepClock(6, aud); this.tickTimer = setInterval(() => this.stepClock(6, aud), ms); }
    stopClockTicking() { if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; } }
    setRollerMarkup(h) { this.rWrap.innerHTML = h; }
    setArmMarkup(h) { this.spArmHtml = h; }
    resize() { const dpr = Math.min(devicePixelRatio || 1, 2); this.sc.width = Math.floor(innerWidth * dpr); this.sc.height = Math.floor(innerHeight * dpr); this.sCtx.setTransform(dpr, 0, 0, dpr, 0, 0); this.kcC.width = Math.floor(innerWidth * dpr); this.kcC.height = Math.floor(innerHeight * dpr); this.kcCtx.setTransform(dpr, 0, 0, dpr, 0, 0); for (const [cv, ct] of [[this.bc, this.bCtx], [this.cc, this.cCtx], [this.blC, this.blCtx]]) { const w = cv.offsetWidth, h = cv.offsetHeight; if (w > 0) { cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr); ct.setTransform(dpr, 0, 0, dpr, 0, 0); } } }
    toBC(fx, fy) { const w = this.bc.offsetWidth || 600, h = this.bc.offsetHeight || 600; return { x: ((fx + 0.42) / 1.84) * w, y: ((fy + 0.42) / 1.84) * h }; }
    startLoop() { if (this.running) return; this.running = true; this.lastT = performance.now(); const tick = (now) => { if (!this.running) return; const dt = Math.min((now - this.lastT) / 1000, 0.05); this.lastT = now; this.update(dt); this.render(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    setAmbientTS(on) { this.motesOn = on; if (on && !this.motes.length) { for (let i = 0; i < 38; i++) this.motes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 14, vy: -(4 + Math.random() * 14), r: 1.4 + Math.random() * 2.8, ph: Math.random() * 6.28, col: i % 2 === 0 ? '#a7e8ff' : '#ffe07d' }); this.startLoop(); } if (!on) this.motes = []; }
    setKCVoid(on, nx = 0.6, ny = 0.35) { this.kcVoidOn = on; this.kcNebulaPos = { fx: nx, fy: ny }; document.body.classList.toggle('kc-void-on', on); if (on) { if (!this.kcStars.length) this.kcStars = Array.from({ length: 135 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 0.8 + Math.random() * 2.4, z: 0.3 + Math.random() * 1.3, ph: Math.random() * 6.28, col: Math.random() < 0.25 ? '#ff3868' : (Math.random() < 0.38 ? '#b9a5ff' : '#f4f2ff') })); this.menaces.forEach(m => m.classList.add('on')); this.startLoop(); } else { this.kcStars = []; if (!document.body.classList.contains('time-stopped')) this.menaces.forEach(m => m.classList.remove('on')); } }
    applyCam() { const W = this.rig.offsetWidth || 540, H = this.rig.offsetHeight || 540, sx = (Math.random() - 0.5) * 2 * this.shake, sy = (Math.random() - 0.5) * 2 * this.shake; this.rig.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotateX(${(this.cam.rotX + this.tiltRX).toFixed(2)}deg) rotateY(${this.tiltRY.toFixed(2)}deg) rotateZ(${this.cam.rotZ.toFixed(2)}deg) scale(${this.cam.scale.toFixed(3)}) translate(${((0.5 - this.cam.fx) * W).toFixed(1)}px,${((0.5 - this.cam.fy) * H).toFixed(1)}px)`; }
    trackPoint(fx, fy, sc = 1.32, rZ = 0, rX = 4) { this.cam.fx += (fx - this.cam.fx) * 0.22; this.cam.fy += (fy - this.cam.fy) * 0.22; this.cam.scale += (sc - this.cam.scale) * 0.16; this.cam.rotZ += (rZ - this.cam.rotZ) * 0.14; this.cam.rotX += (rX - this.cam.rotX) * 0.14; this.startLoop(); }
    tweenCam(to, ms = 360) { return new Promise(res => { const st = { ...this.cam }, t0 = performance.now(); const go = (now) => { if (this.aborted) { res(); return; } const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3); for (const k of ['fx', 'fy', 'scale', 'rotZ', 'rotX']) this.cam[k] = st[k] + (to[k] - st[k]) * e; if (t < 1) requestAnimationFrame(go); else res(); }; requestAnimationFrame(go); }); }
    wait(ms) { return new Promise(res => { const t0 = performance.now(); const c = () => { if (this.aborted || performance.now() - t0 >= ms) res(); else setTimeout(c, Math.min(24, ms - (performance.now() - t0))); }; c(); }); }

    playCutIn(title, sub, bg = 'linear-gradient(90deg,#1a040e,#ff1e56,#2b0618)', ms = 980) {
      this.cutinT.textContent = title; this.cutinS.textContent = sub; this.cutinEl.style.background = bg;
      this.cutinEl.style.transition = 'none'; this.cutinEl.style.opacity = '1'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(-115%)';
      void this.cutinEl.offsetWidth;
      this.cutinEl.style.transition = 'transform 0.22s cubic-bezier(0.16,0.92,0.26,1)'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(0%)';
      setTimeout(() => { this.cutinEl.style.transition = 'transform 0.26s ease-in, opacity 0.2s ease 0.08s'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(115%)'; this.cutinEl.style.opacity = '0'; }, ms);
    }
    async hitstop(ms = 80, pal = 'jojo') { const c = pal === 'kq' ? 'kq-invert' : 'jojo-palette'; document.body.classList.add(c); await this.wait(ms); document.body.classList.remove(c); }
    async playKCWipe(ms = 600) { this.sfx.kcWipe(); this.kcWipeEl.style.transition = 'none'; this.kcWipeEl.style.opacity = '1'; this.kcWipeEl.style.transform = 'translateX(-115%) skewX(-10deg)'; void this.kcWipeEl.offsetWidth; this.kcWipeEl.style.transition = `transform ${ms}ms cubic-bezier(0.22,0.85,0.26,1)`; this.kcWipeEl.style.transform = 'translateX(120%) skewX(-10deg)'; await this.wait(ms); this.kcWipeEl.style.opacity = '0'; }
    showCallout(text, fx, fy, col = '#ffd43b', ms = 720) { this.callout.textContent = text; this.callout.style.color = col; this.callout.style.left = `${fx * 100}%`; this.callout.style.top = `${fy * 100}%`; this.callout.style.transition = 'none'; this.callout.style.opacity = '0'; this.callout.style.transform = 'translate(-50%,-50%) scale(0.45) rotate(-6deg)'; void this.callout.offsetWidth; this.callout.style.transition = 'transform 0.16s cubic-bezier(0.18,0.92,0.28,1.25), opacity 0.14s'; this.callout.style.opacity = '1'; this.callout.style.transform = 'translate(-50%,-62%) scale(1.06) rotate(-5deg)'; setTimeout(() => { this.callout.style.transition = 'opacity 0.25s, transform 0.25s'; this.callout.style.opacity = '0'; this.callout.style.transform = 'translate(-50%,-88%) scale(0.92) rotate(-5deg)'; }, ms); }
    flashScreen(col = '#fff6d0', peak = 0.7, ms = 180) { this.flash.style.transition = 'none'; this.flash.style.background = col; this.flash.style.opacity = String(peak); void this.flash.offsetWidth; this.flash.style.transition = `opacity ${ms}ms ease-out`; this.flash.style.opacity = '0'; }
    fireStitchLine() { this.stitch.style.transition = 'none'; this.stitch.style.opacity = '1'; this.stitch.style.transform = 'translateY(-50%) scaleX(0)'; void this.stitch.offsetWidth; this.stitch.style.transition = 'transform 0.36s cubic-bezier(0.18,0.9,0.28,1), opacity 0.36s ease 0.22s'; this.stitch.style.transform = 'translateY(-50%) scaleX(1)'; this.stitch.style.opacity = '0'; }
    rgbSplit(ms = 110) { this.vp.classList.add('rgb-hit'); setTimeout(() => this.vp.classList.remove('rgb-hit'), ms); }
    kcGlitch(ms = 180) { this.vp.classList.add('kc-glitch'); setTimeout(() => this.vp.classList.remove('kc-glitch'), ms); }
    fireDome(cx, cy, bCol = 'rgba(185,232,255,0.96)') { const md = Math.max(innerWidth, innerHeight) * 2.4; this.dome.style.borderColor = bCol; this.dome.style.transition = 'none'; this.dome.style.left = cx + 'px'; this.dome.style.top = cy + 'px'; this.dome.style.width = md + 'px'; this.dome.style.height = md + 'px'; this.dome.style.opacity = '1'; this.dome.style.transform = 'translate(-50%,-50%) scale(0)'; void this.dome.offsetWidth; this.dome.style.transition = 'transform 0.72s cubic-bezier(0.12,0.88,0.22,1), opacity 0.36s ease 0.38s'; this.dome.style.transform = 'translate(-50%,-50%) scale(1)'; this.dome.style.opacity = '0'; }
    emitTrail(fx, fy, cols = ['#fff3a1', '#ffaa00', '#ff4d00'], ringCol = null, int = 1) { this.spawnFlames(fx, fy, Math.round(4 * int), cols); this.spawnSparks(fx, fy, Math.round(5 * int), 200 * int, [...cols, '#ffffff']); if (ringCol) this.spawnRing(fx, fy, 58 + 28 * int, ringCol, 5, 0.28); }

    /* =====================================================================
       ★ TRUE IRREGULAR 3–7 SIDED SHATTERED GLASS 3D POLYGONS (ZERO SQUARES!) ★
       Radial fractured rings from impact point, clipped cleanly to [0..1]²!
       ===================================================================== */
    init3DPolygonShatter(originFx = 0.5, originFy = 0.5) {
      const ringsR = [0, 0.24, 0.52, 0.92, 1.48];
      const angCounts = [0, 6, 10, 14, 16];
      const ringPts = [];
      for (let ri = 1; ri < ringsR.length; ri++) {
        const cnt = angCounts[ri], arr = [];
        let ang = Math.random() * Math.PI * 2;
        for (let i = 0; i < cnt; i++) {
          const step = ((Math.PI * 2) / cnt) * (0.62 + Math.random() * 0.76);
          ang += step;
          const rJit = ringsR[ri] * (0.76 + Math.random() * 0.48);
          arr.push({ x: originFx + Math.cos(ang) * rJit, y: originFy + Math.sin(ang) * rJit, ang });
        }
        arr.sort((a, b) => Math.atan2(a.y - originFy, a.x - originFx) - Math.atan2(b.y - originFy, b.x - originFx));
        ringPts.push(arr);
      }

      const rawPolys = [];
      // Ring 0 -> Sharp triangular / wedge shards from exact epicenter!
      const r0 = ringPts[0];
      for (let i = 0; i < r0.length; i++) {
        const a = r0[i], b = r0[(i + 1) % r0.length];
        rawPolys.push([{ x: originFx, y: originFy }, a, b]);
      }
      // Outer rings -> Wild jagged 4, 5, 6, 7-sided irregular shards!
      for (let ri = 0; ri < ringPts.length - 1; ri++) {
        const inner = ringPts[ri], outer = ringPts[ri + 1];
        for (let i = 0; i < inner.length; i++) {
          const iA = inner[i], iB = inner[(i + 1) % inner.length];
          const a1 = Math.atan2(iA.y - originFy, iA.x - originFx);
          const a2 = Math.atan2(iB.y - originFy, iB.x - originFx);
          const midA = Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2));
          // Pick 2 or 3 nearest outer vertices to create sharp irregular polygons!
          const picks = outer.map(op => ({ op, d: Math.abs(Math.atan2(Math.sin(Math.atan2(op.y - originFy, op.x - originFx) - midA), Math.cos(Math.atan2(op.y - originFy, op.x - originFx) - midA))) }))
            .sort((x, y) => x.d - y.d).slice(0, Math.random() < 0.55 ? 3 : 2).map(x => x.op);
          picks.sort((u, v) => Math.atan2(u.y - originFy, u.x - originFx) - Math.atan2(v.y - originFy, v.x - originFx));
          rawPolys.push([iA, iB, ...picks.reverse()]);
        }
      }

      const o = this.toBC(originFx, originFy), prisms = [];
      for (const raw of rawPolys) {
        const clipped = clipPolyToUnit(raw);
        if (clipped.length < 3) continue;
        // Deduplicate tiny adjacent vertices
        const clean = clipped.filter((p, i) => { const n = clipped[(i + 1) % clipped.length]; return Math.hypot(p.x - n.x, p.y - n.y) > 0.015; });
        if (clean.length < 3) continue;
        const bcPts = clean.map(q => this.toBC(q.x, q.y));
        let cx = 0, cy = 0; bcPts.forEach(p => { cx += p.x; cy += p.y; }); cx /= bcPts.length; cy /= bcPts.length;
        const area = Math.abs(bcPts.reduce((s, p, i) => { const n = bcPts[(i + 1) % bcPts.length]; return s + p.x * n.y - n.x * p.y; }, 0) / 2);
        if (area < 360) continue;

        const local = bcPts.map(p => ({ x: p.x - cx, y: p.y - cy }));
        const avgFx = clean.reduce((s, p) => s + p.x, 0) / clean.length, avgFy = clean.reduce((s, p) => s + p.y, 0) / clean.length;
        const isLight = (Math.floor(avgFx * 8) + Math.floor(avgFy * 8)) % 2 === 0;
        const dx = cx - o.x, dy = cy - o.y, dist = Math.hypot(dx, dy) || 1;
        prisms.push({
          x: cx, y: cy, z: 0,
          vx: (dx / dist) * (35 + Math.random() * 110),
          vy: (dy / dist) * (18 + Math.random() * 52) - (28 + Math.random() * 56),
          vz: 48 + Math.random() * 96,
          rx: 0, ry: 0, rz: 0,
          vrx: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 2.1),
          vry: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * 2.1),
          vrz: (Math.random() - 0.5) * 1.4,
          thick: 18 + Math.random() * 12,
          local, baseCol: isLight ? [232, 230, 200] : [110, 146, 80],
          delay: (dist / 420) * 0.95 + Math.random() * 0.18,
          detached: false, popped: false, life: 2.75 + Math.random() * 0.45
        });
      }

      this.shatter3D = prisms; this.shatter3DTime = 0; this.shatter3DActive = true;
      document.body.classList.add('board-broken');
      this.startLoop();
    }

    _draw3DPrisms(bc) {
      const fov = 720, ox = (this.bc.offsetWidth || 600) / 2, oy = (this.bc.offsetHeight || 600) / 2;
      const rot = (v, rx, ry, rz) => {
        const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
        const y = v.y * cx - v.z * sx, z = v.y * sx + v.z * cx;
        const x2 = v.x * cy + z * sy, z2 = -v.x * sy + z * cy;
        return { x: x2 * cz - y * sz, y: x2 * sz + y * cz, z: z2 };
      };
      const proj = (p, px, py, pz) => { const wx = px + p.x, wy = py + p.y, wz = pz + p.z, s = fov / Math.max(120, fov - wz); return { sx: ox + (wx - ox) * s, sy: oy + (wy - oy) * s, z: wz }; };

      const ordered = [...this.shatter3D].sort((a, b) => a.z - b.z);
      for (const m of ordered) {
        const alpha = m.detached ? Math.min(1, m.life / 1.15) : 1; if (alpha <= 0.02) continue;
        const n = m.local.length, ht = m.thick / 2, topW = [], botW = [];
        for (let i = 0; i < n; i++) {
          const lv = m.local[i];
          topW.push(proj(rot({ x: lv.x, y: lv.y, z: ht }, m.rx, m.ry, m.rz), m.x, m.y, m.z));
          botW.push(proj(rot({ x: lv.x, y: lv.y, z: -ht }, m.rx, m.ry, m.rz), m.x, m.y, m.z));
        }
        const faces = [{ type: 'bot', pts: botW, z: botW.reduce((s, p) => s + p.z, 0) / n }];
        for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [topW[i], topW[j], botW[j], botW[i]]; faces.push({ type: 'side', pts: q, z: (q[0].z + q[1].z + q[2].z + q[3].z) / 4 }); }
        faces.push({ type: 'top', pts: topW, z: topW.reduce((s, p) => s + p.z, 0) / n });
        faces.sort((a, b) => a.z - b.z);

        bc.save(); bc.globalAlpha = alpha;
        for (const f of faces) {
          bc.beginPath(); f.pts.forEach((p, idx) => idx === 0 ? bc.moveTo(p.sx, p.sy) : bc.lineTo(p.sx, p.sy)); bc.closePath();
          if (f.type === 'bot') { bc.fillStyle = '#17060f'; bc.fill(); }
          else if (f.type === 'side') {
            const dx = f.pts[1].sx - f.pts[0].sx, dy = f.pts[1].sy - f.pts[0].sy;
            const sh = Math.max(0.26, Math.min(1, 0.56 + (dy - dx) / (Math.hypot(dx, dy) || 1) * 0.34));
            bc.fillStyle = `rgb(${Math.round(98 * sh)},${Math.round(22 * sh)},${Math.round(44 * sh)})`; bc.fill();
            bc.strokeStyle = 'rgba(255,48,96,0.78)'; bc.lineWidth = 1.1; bc.stroke();
          } else {
            const lt = Math.max(0.45, Math.min(1.22, 0.85 + Math.sin(m.rx) * 0.25 - Math.sin(m.ry) * 0.22));
            const [r, g, b] = m.baseCol;
            bc.fillStyle = `rgb(${Math.min(255, Math.round(r * lt))},${Math.min(255, Math.round(g * lt))},${Math.min(255, Math.round(b * lt))})`; bc.fill();
            bc.strokeStyle = '#ff3666'; bc.lineWidth = 1.9; bc.stroke();
          }
        }
        bc.restore();
      }
    }

    // ★ 7-LAYER REALISTIC ANIME EXPLOSION (Ground Dust Skirt, Soot Crater, Launching Debris, Starburst!) ★
    async spawnCinemaExplosion(fx, fy, { palette = 'kq', scale = 1.0, implosion = true } = {}) {
      const palMap = {
        kq:   { core:'#fff', mid:'#ffd43b', hot:'#ff5eb8', edge:'#5e0f4e', sparks:['#fff','#ffd43b','#ff78c8','#d946ef'], ring:'#ff78c8' },
        bub:  { core:'#fff', mid:'#a7ffeb', hot:'#ff6ec7', edge:'#134e4a', sparks:['#fff','#6ef5b8','#ff78c8','#ffd43b'], ring:'#6ef5b8' },
        sha:  { core:'#fff', mid:'#ffe066', hot:'#ff6b00', edge:'#2d140a', sparks:['#fff','#ffd43b','#ff7b00','#ff2b55'], ring:'#ffd43b' },
        tusk: { core:'#fff', mid:'#ffe98a', hot:'#ff6eb4', edge:'#183b5c', sparks:['#fff','#ffd43b','#ff6eb4','#5ce1ff'], ring:'#5ce1ff' }
      };
      const pal = palMap[palette] || palMap.kq;
      if (implosion) { this.sfx.kqImplode(); this.spawnRing(fx, fy, 175 * scale, pal.ring, 7, 0.22); await this.wait(190); }
      this.addBoardTilt(fx, fy, 1.2 * scale);
      await this.hitstop(80, palette === 'kq' ? 'kq' : 'jojo');
      this.flashScreen(pal.core, 0.9, 260); this.rgbSplit(180); this.shake = 32 * scale;

      const p = this.toBC(fx, fy);
      this.starbursts.push({ x: p.x, y: p.y, r: 195 * scale, rays: 18, rot: Math.random() * Math.PI, col: pal.mid, core: pal.core, life: 0.34, maxLife: 0.34 });
      for (let i = 0; i < 16; i++) {
        const a = Math.random() * Math.PI * 2, d = Math.random() * 62 * scale;
        this.fireballs.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.7, vx: Math.cos(a) * (40 + Math.random() * 98) * scale, vy: -(30 + Math.random() * 95) * scale, r: (22 + Math.random() * 38) * scale, maxR: (68 + Math.random() * 58) * scale, colCore: pal.core, colMid: pal.mid, colHot: pal.hot, colEdge: pal.edge, life: 0.68 + Math.random() * 0.52, maxLife: 1.2 });
      }
      // Outward billowing ground dust skirt!
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25, spd = (110 + Math.random() * 210) * scale;
        this.dust.push({ x: p.x, y: p.y + 8, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd * 0.48 - 18, r: (14 + Math.random() * 20) * scale, grow: 36 * scale, life: 0.9 + Math.random() * 0.55, maxLife: 1.45 });
      }
      this.spawnRing(fx, fy, 315 * scale, pal.core, 19 * scale, 0.56);
      this.spawnRing(fx, fy, 250 * scale, pal.hot, 14 * scale, 0.48);
      this.spawnRing(fx, fy, 170 * scale, pal.mid, 10 * scale, 0.38);
      this.spawnSmoke(fx, fy, Math.round(32 * scale), 108 * scale, 1.4);
      this.spawnSparks(fx, fy, Math.round(64 * scale), 520 * scale, pal.sparks);
      this.spawnDebris(fx, fy, Math.round(34 * scale), [pal.mid, pal.hot, '#2b2421', '#e8e5d8']);
      // Persistent dark carbon soot crater + ember glow!
      const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600;
      this.scorchMarks.push({ x: fx * lw, y: fy * lh, r: 88 * scale, life: 10.5, maxLife: 10.5 });
      this.seismic(fy * 8 - 0.5, fx * 8 - 0.5, 1.4 * scale);

      if (palette === 'kq' || palette === 'sha') {
        const sk = document.createElement('div');
        sk.style.cssText = `position:absolute;width:${32 * scale}%;aspect-ratio:1/1;left:${fx * 100}%;top:${fy * 100}%;transform:translate(-50%,-50%) scale(0.28);opacity:1;pointer-events:none;z-index:40;filter:drop-shadow(0 0 26px ${pal.hot});`;
        sk.innerHTML = KQ_SKULL_SVG; this.aLayer.appendChild(sk); void sk.offsetWidth;
        sk.style.transition = 'transform 0.68s cubic-bezier(0.16,0.9,0.28,1), opacity 0.44s ease 0.28s';
        sk.style.transform = 'translate(-50%,-50%) scale(1.65)'; sk.style.opacity = '0';
        setTimeout(() => sk.remove(), 820);
      }
      this.startLoop();
    }

    spawnBloodBurst(fx, fy, dirAng = null, int = 1.0) {
      const p = this.toBC(fx, fy), cols = ['#ff0a2f', '#c9001f', '#850016', '#ff405e', '#52000d'];
      for (let i = 0; i < Math.round(48 * int); i++) { const a = dirAng !== null ? dirAng + (Math.random() - 0.5) * 1.45 : Math.random() * Math.PI * 2, spd = (145 + Math.random() * 430) * int; this.bloodDrops.push({ x: p.x + (Math.random() - 0.5) * 14, y: p.y + (Math.random() - 0.5) * 14, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 80, r: 2.6 + Math.random() * 7.5, col: cols[i % cols.length], life: 0.55 + Math.random() * 0.68, maxLife: 1.23 }); }
      const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600, bx = fx * lw, by = fy * lh;
      this.bloodPuddles.push({ x: bx, y: by, r: 28 * int, alpha: 0.9, col: '#9c0018', life: 5.5, maxLife: 5.5 });
      for (let i = 0; i < Math.round(14 * int); i++) { const a = Math.random() * Math.PI * 2, d = (10 + Math.random() * 58) * int; this.bloodPuddles.push({ x: bx + Math.cos(a) * d, y: by + Math.sin(a) * d, r: 3.5 + Math.random() * 11, alpha: 0.85, col: i % 2 === 0 ? '#bf0020' : '#7a0014', life: 4.4, maxLife: 4.4 }); }
      this.startLoop();
    }

    shatterPieceFrozen(fx, fy, col) {
      const p = this.toBC(fx, fy), isW = col === 'w', cols = isW ? ['#fffdf7', '#e8e2d5', '#ffd970', '#a8eeff'] : ['#3c3547', '#1d1a24', '#b39eff', '#ffcf70'];
      this.sfx.shardFreeze(); this.spawnRing(fx, fy, 115, '#8ce8ff', 8, 0.34); this.spawnSparks(fx, fy, 16, 240, ['#fff', '#a8eeff', '#ffd43b']);
      for (let i = 0; i < 36; i++) { const ang = (i / 36) * Math.PI * 2 + (Math.random() - 0.5) * 0.32, spd = 130 + Math.random() * 290, sz = 4 + Math.random() * 9, verts = [], vc = 3 + Math.floor(Math.random() * 2); for (let v = 0; v < vc; v++) { const va = (v / vc) * Math.PI * 2 + Math.random() * 0.6; verts.push({ x: Math.cos(va) * sz * (0.55 + Math.random() * 0.65), y: Math.sin(va) * sz * (0.55 + Math.random() * 0.65) }); } this.frozenShards.push({ cx: p.x, cy: p.y, x: p.x + (Math.random() - 0.5) * 14, y: p.y + (Math.random() - 0.5) * 14, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 20, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 16, ang, verts, col: cols[i % cols.length], rim: isW ? '#6ecfff' : '#c69cff', state: 'burst', age: 0, freezeAt: 0.12 + Math.random() * 0.09, life: 1.05, maxLife: 1.05, ph: Math.random() * 6.28 }); }
      this.startLoop();
    }
    releaseFrozenShards() { if (!this.frozenShards.length) return; this.sfx.shardScatter(); for (const s of this.frozenShards) { s.state = 'scatter'; const bs = 260 + Math.random() * 420; s.vx = Math.cos(s.ang) * bs; s.vy = Math.sin(s.ang) * bs - 120; s.vr = (Math.random() - 0.5) * 28; s.life = 0.85 + Math.random() * 0.4; s.maxLife = s.life; } this.shake = Math.max(this.shake, 14); this.startLoop(); }

    seedCracks(fx, fy, cnt = 7, maxL = 0.58, col = '#ff1e56') {
      this.cracks = [];
      const br = (x, y, ang, len, dep) => { const pts = [{ x, y }], segs = Math.max(3, Math.round(len * 10)); let cx = x, cy = y, ca = ang; for (let s = 1; s <= segs; s++) { ca += (Math.random() - 0.5) * 0.42; const st = (len / segs) * (0.8 + Math.random() * 0.4); cx += Math.cos(ca) * st; cy += Math.sin(ca) * st; pts.push({ x: cx, y: cy }); if (dep > 0 && s === Math.floor(segs * 0.55) && Math.random() < 0.65) br(cx, cy, ca + (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.35), len * 0.42, dep - 1); } this.cracks.push({ pts, depth: dep, progress: 0, alpha: 1, col }); };
      for (let i = 0; i < cnt; i++) br(fx, fy, (i / cnt) * Math.PI * 2 + (Math.random() - 0.5) * 0.24, maxL * (0.75 + Math.random() * 0.4), 1);
      this.startLoop();
    }

    spawnFlames(fx, fy, n = 16, cs = ['#fff3a1', '#ffaa00', '#ff4d00']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) this.flames.push({ x: p.x + (Math.random() - 0.5) * 46, y: p.y + 10 + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 42, vy: -(90 + Math.random() * 190), r: 8 + Math.random() * 15, col: cs[i % cs.length], life: 0.3 + Math.random() * 0.32, maxLife: 0.62 }); this.startLoop(); }
    spawnFeathers(fx, fy, n = 14) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const sd = Math.random() < 0.5 ? -1 : 1; this.feathers.push({ x: p.x + sd * (12 + Math.random() * 58), y: p.y + (Math.random() - 0.5) * 36, vx: sd * (35 + Math.random() * 95), vy: 18 + Math.random() * 58, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, ph: Math.random() * 6.28, sz: 7 + Math.random() * 7, col: i % 3 === 0 ? '#ffe268' : (i % 2 === 0 ? '#ff8c1a' : '#ff4a00'), life: 0.9 + Math.random() * 0.8, maxLife: 1.7 }); } this.startLoop(); }
    spawnSlash(fx, fy, ang, col = '#ff3855', len = 115) { const p = this.toBC(fx, fy); this.slashes.push({ x: p.x, y: p.y, ang, len, col, life: 0.28, maxLife: 0.28 }); this.startLoop(); }
    spawnSmoke(fx, fy, n = 30, spread = 85, mul = 1) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * spread, w = Math.random() < 0.44; this.smoke.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.52 - 10, vx: Math.cos(a) * (24 + Math.random() * 78), vy: -18 - Math.random() * 66, r: 20 + Math.random() * 36, grow: 22 + Math.random() * 30, life: (1 + Math.random() * 0.75) * mul, maxLife: 1.75 * mul, base: w ? '#694b3e' : '#4e3e3b', mid: w ? '#b88b6d' : '#8b7266', lit: w ? '#f7d39b' : '#d2baa8' }); } this.startLoop(); }
    spawnSparks(fx, fy, n = 20, spd = 340, cols = ['#fff9c4', '#ffd43b', '#ff8c1a', '#ffffff']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = spd * (0.3 + Math.random() * 0.95); this.sparks.push({ x: p.x + (Math.random() - 0.5) * 28, y: p.y + (Math.random() - 0.5) * 22, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, sz: 2.2 + Math.random() * 3.6, col: cols[i % cols.length], life: 0.2 + Math.random() * 0.36, maxLife: 0.56 }); } this.startLoop(); }
    spawnRing(fx, fy, maxR = 180, col = '#ffd43b', lw = 9, dur = 0.36) { const p = this.toBC(fx, fy); this.rings.push({ x: p.x, y: p.y, r: 10, maxR, col, lw, life: dur, maxLife: dur }); this.startLoop(); }
    spawnDebris(fx, fy, n = 22, cols = ['#f5be5b', '#edebd6', '#2d2732']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 150 + Math.random() * 340; this.debris.push({ x: p.x + (Math.random() - 0.5) * 30, y: p.y + (Math.random() - 0.5) * 20, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a) * v) - 90 - Math.random() * 180, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, w: 5 + Math.random() * 9, h: 4 + Math.random() * 7, col: cols[i % cols.length], life: 0.8 + Math.random() * 0.55, maxLife: 1.35 }); } this.startLoop(); }
    spawnBolt(fx, fy, rad = 95, col = '#ffd43b') { const p = this.toBC(fx, fy), a1 = Math.random() * Math.PI * 2, a2 = a1 + 1.3 + Math.random() * 1.5, pts = []; for (let i = 0; i <= 5; i++) { const t = i / 5, a = a1 + (a2 - a1) * t, rr = rad * (0.72 + Math.random() * 0.5); pts.push({ x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr * 0.7 }); } this.bolts.push({ pts, col, life: 0.15, maxLife: 0.15 }); this.startLoop(); }
    spawnWindInward(fx, fy, n = 16) { const c = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = 155 + Math.random() * 165; this.winds.push({ cx: c.x, cy: c.y, ang: a, r, vr: -(240 + Math.random() * 180), col: i % 2 === 0 ? '#a0f2ff' : '#cf98ff', lw: 2 + Math.random() * 2.5, life: 0.55 + Math.random() * 0.25, maxLife: 0.8 }); } this.startLoop(); }
    spawnGhost(fx, fy, svg, sx, sy, rot) { const el = document.createElement('div'); el.className = 'k-ghost'; const tr = `translate(-50%,-86%) scale(${sx.toFixed(2)},${sy.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`; el.style.left = `${fx * 100}%`; el.style.top = `${fy * 100}%`; el.style.transform = tr; el.style.setProperty('--gt', tr); el.innerHTML = svg; this.kGhosts.appendChild(el); setTimeout(() => el.remove(), 250); }
    spawnAfterimage(fx, fy, svg, dur = 460) { const el = document.createElement('div'); el.className = 'kc-afterimage'; el.style.left = `${(fx - 0.0625) * 100}%`; el.style.top = `${(fy - 0.0625) * 100}%`; el.style.opacity = '0.88'; el.innerHTML = svg; this.aLayer.appendChild(el); void el.offsetWidth; el.style.transition = `opacity ${dur}ms ease-out, transform ${dur}ms ease-out`; el.style.opacity = '0'; el.style.transform = 'scale(1.14)'; setTimeout(() => el.remove(), dur + 40); }
    seismic(cR, cC, str = 1) { document.querySelectorAll('#pieces-layer .piece').forEach(el => { const r = +el.dataset.r, c = +el.dataset.c, d = Math.hypot(r - cR, c - cC); if (d < 0.7 || d > 4.6) return; const f = (1 - d / 4.8) * str; setTimeout(() => { el.style.transition = 'transform 0.14s cubic-bezier(0.2,0.9,0.2,1)'; el.style.transform = `translate(${((c - cC) / (d || 1) * 9 * f).toFixed(1)}px,${(-22 * f).toFixed(1)}px) rotate(${(((c - cC) > 0 ? 1 : -1) * 8 * f).toFixed(1)}deg)`; setTimeout(() => { el.style.transform = ''; }, 160); }, d * 22); }); }

    update(dt) {
      this.shake = Math.max(0, this.shake - dt * 38);
      this.tiltVX += (-this.tiltRX * 120 - this.tiltVX * 11) * dt; this.tiltVY += (-this.tiltRY * 120 - this.tiltVY * 11) * dt;
      this.tiltRX += this.tiltVX * dt; this.tiltRY += this.tiltVY * dt;
      for (const d of this.ambientDust) { d.ph += dt * 1.6; d.x += d.vx * dt + Math.sin(d.ph) * 5 * dt; d.y += d.vy * dt; if (d.y < -10) { d.y = innerHeight + 10; d.x = Math.random() * innerWidth; } }

      if (this.shatter3DActive) {
        this.shatter3DTime += dt; let alive = 0;
        for (const m of this.shatter3D) {
          if (this.shatter3DTime < m.delay) { m.z = Math.min(14, m.z + dt * 32); alive++; }
          else {
            if (!m.detached) { m.detached = true; if (!m.popped && Math.random() < 0.45) { m.popped = true; this.sfx.glassCrackStep(0.9 + Math.random() * 0.35); } }
            m.life -= dt; if (m.life <= 0) continue; alive++;
            m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.vy += 340 * dt;
            m.rx += m.vrx * dt; m.ry += m.vry * dt; m.rz += m.vrz * dt;
          }
        }
        if (!alive) { this.shatter3D = []; this.shatter3DActive = false; document.body.classList.remove('board-broken'); }
      }
      if (this.clockSpin) { this.clockAng += this.clockSpinDir * dt * 920; this.acHour.setAttribute('transform', `rotate(${300 + this.clockAng * 0.18} 200 204)`); this.acMin.setAttribute('transform', `rotate(${60 + this.clockAng} 200 204)`); this.acSec.setAttribute('transform', `rotate(${this.clockAng * 1.6} 200 204)`); this.acG1.setAttribute('transform', `rotate(${this.clockAng * 0.7} 200 204)`); this.acG2.setAttribute('transform', `rotate(${-this.clockAng * 1.1} 200 204)`); }
      for (const m of this.motes) { m.ph += dt * 2; m.x += m.vx * dt + Math.sin(m.ph) * 6 * dt; m.y += m.vy * dt; if (m.y < -10) { m.y = innerHeight + 10; m.x = Math.random() * innerWidth; } }
      if (this.kcVoidOn) { for (const s of this.kcStars) { s.ph += dt * 2.4; s.y -= dt * 16 * s.z; if (s.y < -10) { s.y = innerHeight + 10; s.x = Math.random() * innerWidth; } } }
      for (let i = this.fireballs.length - 1; i >= 0; i--) { const f = this.fireballs[i]; f.life -= dt; if (f.life <= 0) { this.fireballs.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; f.vy *= 0.96; f.r += (f.maxR - f.r) * dt * 4.2; }
      for (let i = this.dust.length - 1; i >= 0; i--) { const d = this.dust[i]; d.life -= dt; if (d.life <= 0) { this.dust.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.92; d.vy *= 0.92; d.r += d.grow * dt; }
      for (let i = this.starbursts.length - 1; i >= 0; i--) { if ((this.starbursts[i].life -= dt) <= 0) this.starbursts.splice(i, 1); }
      for (let i = this.scorchMarks.length - 1; i >= 0; i--) { if ((this.scorchMarks[i].life -= dt) <= 0) this.scorchMarks.splice(i, 1); }
      for (let i = this.bloodDrops.length - 1; i >= 0; i--) { const d = this.bloodDrops[i]; d.life -= dt; if (d.life <= 0) { this.bloodDrops.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 680 * dt; }
      for (let i = this.bloodPuddles.length - 1; i >= 0; i--) { if ((this.bloodPuddles[i].life -= dt) <= 0) this.bloodPuddles.splice(i, 1); }
      for (let i = this.frozenShards.length - 1; i >= 0; i--) { const s = this.frozenShards[i]; s.ph += dt * 3.2; if (s.state === 'burst') { s.age += dt; const damp = Math.max(0.05, 1 - s.age / s.freezeAt); s.x += s.vx * dt * damp; s.y += s.vy * dt * damp; s.rot += s.vr * dt * damp; if (s.age >= s.freezeAt) s.state = 'frozen'; } else if (s.state === 'scatter') { s.life -= dt; if (s.life <= 0) { this.frozenShards.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 760 * dt; s.rot += s.vr * dt; } }
      for (let i = this.flames.length - 1; i >= 0; i--) { const f = this.flames[i]; f.life -= dt; if (f.life <= 0) { this.flames.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.r *= 0.95; }
      for (let i = this.feathers.length - 1; i >= 0; i--) { const f = this.feathers[i]; f.life -= dt; if (f.life <= 0) { this.feathers.splice(i, 1); continue; } f.ph += dt * 4; f.x += f.vx * dt + Math.sin(f.ph) * 24 * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.vx *= 0.98; }
      for (let i = this.slashes.length - 1; i >= 0; i--) { if ((this.slashes[i].life -= dt) <= 0) this.slashes.splice(i, 1); }
      for (let i = this.winds.length - 1; i >= 0; i--) { const w = this.winds[i]; w.life -= dt; if (w.life <= 0 || w.r <= 12) { this.winds.splice(i, 1); continue; } w.r += w.vr * dt; w.ang += dt * 2.4; }
      for (let i = this.smoke.length - 1; i >= 0; i--) { const s = this.smoke[i]; s.life -= dt; if (s.life <= 0) { this.smoke.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.94; s.vy *= 0.96; s.r += s.grow * dt; }
      for (let i = this.sparks.length - 1; i >= 0; i--) { const s = this.sparks[i]; s.life -= dt; if (s.life <= 0) { this.sparks.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 360 * dt; }
      for (let i = this.debris.length - 1; i >= 0; i--) { const d = this.debris[i]; d.life -= dt; if (d.life <= 0) { this.debris.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 860 * dt; d.rot += d.vr * dt; }
      for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.life -= dt; if (r.life <= 0) { this.rings.splice(i, 1); continue; } r.r = 10 + (r.maxR - 10) * (1 - Math.pow(r.life / r.maxLife, 3)); }
      for (let i = this.arcs.length - 1; i >= 0; i--) { const a = this.arcs[i]; a.life -= dt; a.ang += a.spd * dt; if (a.life <= 0) this.arcs.splice(i, 1); }
      for (let i = this.bolts.length - 1; i >= 0; i--) { if ((this.bolts[i].life -= dt) <= 0) this.bolts.splice(i, 1); }
      if (this.shake > 0.1 || Math.abs(this.tiltRX) > 0.05 || Math.abs(this.tiltRY) > 0.05 || document.body.classList.contains('cine')) this.applyCam();
      else this.rig.style.transform = '';
    }

    render() {
      const kCtx = this.kcCtx; kCtx.clearRect(0, 0, innerWidth, innerHeight);
      if (this.kcVoidOn) {
        const nx = innerWidth * this.kcNebulaPos.fx, ny = innerHeight * this.kcNebulaPos.fy;
        const ng = kCtx.createRadialGradient(nx, ny, 18, nx, ny, Math.min(innerWidth, innerHeight) * 0.58);
        ng.addColorStop(0, 'rgba(255,34,88,0.44)'); ng.addColorStop(0.4, 'rgba(120,18,74,0.28)'); ng.addColorStop(1, 'rgba(0,0,0,0)');
        kCtx.fillStyle = ng; kCtx.fillRect(0, 0, innerWidth, innerHeight);
        for (const s of this.kcStars) { kCtx.save(); kCtx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(s.ph)); kCtx.fillStyle = s.col; kCtx.beginPath(); kCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); kCtx.fill(); kCtx.restore(); }
      }
      const cw = this.cc.offsetWidth || 600, ch = this.cc.offsetHeight || 600, cc = this.cCtx; cc.clearRect(0, 0, cw, ch);
      for (const cr of this.cracks) { if (cr.progress <= 0) continue; const m = Math.max(2, Math.ceil(cr.pts.length * cr.progress)), sc = cr.depth ? 1 : 0.55; cc.save(); cc.lineCap = 'round'; cc.lineJoin = 'round'; cc.beginPath(); cr.pts.slice(0, m).forEach((pt, i) => i === 0 ? cc.moveTo(pt.x * cw, pt.y * ch) : cc.lineTo(pt.x * cw, pt.y * ch)); cc.strokeStyle = cr.col; cc.lineWidth = 4.5 * sc; cc.globalAlpha = cr.alpha * 0.42; cc.stroke(); cc.strokeStyle = '#150107'; cc.lineWidth = 2.0 * sc; cc.globalAlpha = cr.alpha * 0.92; cc.stroke(); cc.strokeStyle = '#fff5f8'; cc.lineWidth = 0.9 * sc; cc.globalAlpha = cr.alpha; cc.stroke(); cc.restore(); }

      const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600, bl = this.blCtx; bl.clearRect(0, 0, lw, lh);
      for (const sc of this.scorchMarks) {
        const a = Math.min(0.84, (sc.life / sc.maxLife) * 1.15);
        const g = bl.createRadialGradient(sc.x, sc.y, 4, sc.x, sc.y, sc.r);
        g.addColorStop(0, `rgba(10,6,8,${a})`); g.addColorStop(0.42, `rgba(38,24,20,${a * 0.78})`); g.addColorStop(0.75, `rgba(62,48,42,${a * 0.36})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        bl.fillStyle = g; bl.beginPath(); bl.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2); bl.fill();
      }
      for (const p of this.bloodPuddles) { const a = Math.min(p.alpha, (p.life / Math.min(1.2, p.maxLife)) * p.alpha); bl.save(); bl.globalAlpha = Math.max(0, a); bl.fillStyle = p.col; bl.beginPath(); bl.ellipse(p.x, p.y, p.r, p.r * 0.76, 0.2, 0, Math.PI * 2); bl.fill(); bl.restore(); }

      const bw = this.bc.offsetWidth || 600, bh = this.bc.offsetHeight || 600, bc = this.bCtx; bc.clearRect(0, 0, bw, bh);
      if (this.shatter3DActive) this._draw3DPrisms(bc);
      for (const d of this.dust) { const a = Math.max(0, d.life / d.maxLife) * 0.52; bc.save(); bc.globalAlpha = a; const g = bc.createRadialGradient(d.x, d.y, 2, d.x, d.y, d.r); g.addColorStop(0, 'rgba(135,112,96,0.9)'); g.addColorStop(0.6, 'rgba(72,58,52,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); bc.fillStyle = g; bc.beginPath(); bc.arc(d.x, d.y, d.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const f of this.flames) { bc.save(); bc.globalAlpha = Math.max(0, f.life / f.maxLife) * 0.9; bc.fillStyle = f.col; bc.beginPath(); bc.ellipse(f.x, f.y, f.r * 0.72, f.r * 1.65, 0, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const f of this.fireballs) { const t = 1 - f.life / f.maxLife, a = Math.max(0, 1 - Math.pow(t, 1.8)); const g = bc.createRadialGradient(f.x - f.r * 0.18, f.y - f.r * 0.18, 2, f.x, f.y, f.r); g.addColorStop(0, t < 0.3 ? f.colCore : f.colMid); g.addColorStop(0.42, t < 0.55 ? f.colMid : f.colHot); g.addColorStop(0.78, f.colHot); g.addColorStop(1, f.colEdge); bc.save(); bc.globalAlpha = a; bc.fillStyle = g; bc.beginPath(); bc.arc(f.x, f.y, f.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const s of this.smoke) { const t = Math.max(0, s.life / s.maxLife); bc.save(); bc.globalAlpha = Math.min(0.92, t < 0.65 ? t / 0.65 : 1); bc.fillStyle = s.base; bc.beginPath(); bc.arc(s.x, s.y + s.r * 0.09, s.r, 0, Math.PI * 2); bc.fill(); bc.fillStyle = s.mid; bc.beginPath(); bc.arc(s.x - s.r * 0.05, s.y - s.r * 0.04, s.r * 0.88, 0, Math.PI * 2); bc.fill(); const g = bc.createRadialGradient(s.x - s.r * 0.28, s.y - s.r * 0.34, 2, s.x - s.r * 0.14, s.y - s.r * 0.2, s.r * 0.72); g.addColorStop(0, s.lit); g.addColorStop(0.55, 'rgba(225,185,145,0.28)'); g.addColorStop(1, 'rgba(225,185,145,0)'); bc.fillStyle = g; bc.beginPath(); bc.arc(s.x - s.r * 0.12, s.y - s.r * 0.16, s.r * 0.74, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const sb of this.starbursts) { const a = sb.life / sb.maxLife, rCur = sb.r * (1.15 - a * 0.35); bc.save(); bc.globalAlpha = a; bc.translate(sb.x, sb.y); bc.rotate(sb.rot); bc.fillStyle = sb.col; for (let i = 0; i < sb.rays; i++) { const ang = (i / sb.rays) * Math.PI * 2, len = i % 2 === 0 ? rCur : rCur * 0.58; bc.beginPath(); bc.moveTo(Math.cos(ang - 0.08) * 12, Math.sin(ang - 0.08) * 12); bc.lineTo(Math.cos(ang) * len, Math.sin(ang) * len); bc.lineTo(Math.cos(ang + 0.08) * 12, Math.sin(ang + 0.08) * 12); bc.closePath(); bc.fill(); } bc.fillStyle = sb.core; bc.beginPath(); bc.arc(0, 0, rCur * 0.28 * a, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const w of this.winds) { const x1 = w.cx + Math.cos(w.ang) * w.r, y1 = w.cy + Math.sin(w.ang) * w.r, x2 = w.cx + Math.cos(w.ang - 0.38) * (w.r + 38), y2 = w.cy + Math.sin(w.ang - 0.38) * (w.r + 38); bc.save(); bc.globalAlpha = Math.min(1, w.life / w.maxLife * 1.5); bc.strokeStyle = w.col; bc.lineWidth = w.lw; bc.lineCap = 'round'; bc.beginPath(); bc.moveTo(x2, y2); bc.lineTo(x1, y1); bc.stroke(); bc.restore(); }
      for (const r of this.rings) { const a = Math.max(0, r.life / r.maxLife); bc.save(); bc.globalAlpha = a; bc.strokeStyle = r.col; bc.lineWidth = r.lw * a; bc.beginPath(); bc.ellipse(r.x, r.y, r.r, r.r * 0.52, 0, 0, Math.PI * 2); bc.stroke(); bc.restore(); }
      for (const a of this.arcs) { bc.save(); bc.globalAlpha = Math.min(1, (a.life / a.maxLife) * 2.2); bc.strokeStyle = a.col; bc.lineWidth = a.lw; bc.lineCap = 'round'; bc.beginPath(); bc.arc(a.x, a.y, a.r, a.ang, a.ang + a.span); bc.stroke(); bc.restore(); }
      for (const b of this.bolts) { bc.save(); bc.globalAlpha = b.life / b.maxLife; bc.strokeStyle = b.col; bc.lineWidth = 3.2; bc.lineCap = 'round'; bc.beginPath(); b.pts.forEach((p, i) => i === 0 ? bc.moveTo(p.x, p.y) : bc.lineTo(p.x, p.y)); bc.stroke(); bc.restore(); }
      for (const sl of this.slashes) { const a = Math.max(0, sl.life / sl.maxLife); bc.save(); bc.globalAlpha = a; bc.translate(sl.x, sl.y); bc.rotate(sl.ang); bc.fillStyle = sl.col; bc.beginPath(); bc.moveTo(-sl.len, 0); bc.lineTo(0, -11 * a); bc.lineTo(sl.len, 0); bc.lineTo(0, 11 * a); bc.closePath(); bc.fill(); bc.fillStyle = '#fff'; bc.beginPath(); bc.moveTo(-sl.len * 0.85, 0); bc.lineTo(0, -4 * a); bc.lineTo(sl.len * 0.85, 0); bc.lineTo(0, 4 * a); bc.closePath(); bc.fill(); bc.restore(); }
      for (const f of this.feathers) { bc.save(); bc.globalAlpha = Math.min(1, (f.life / f.maxLife) * 2); bc.translate(f.x, f.y); bc.rotate(f.rot); bc.fillStyle = f.col; bc.beginPath(); bc.ellipse(0, 0, f.sz, f.sz * 0.32, 0, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const s of this.sparks) { bc.save(); bc.globalAlpha = Math.max(0, s.life / s.maxLife); bc.strokeStyle = s.col; bc.lineWidth = s.sz; bc.lineCap = 'round'; bc.beginPath(); bc.moveTo(s.x, s.y); bc.lineTo(s.x - s.vx * 0.038, s.y - s.vy * 0.038); bc.stroke(); bc.restore(); }
      for (const d of this.debris) { bc.save(); bc.globalAlpha = Math.min(1, d.life * 1.8); bc.translate(d.x, d.y); bc.rotate(d.rot); bc.fillStyle = d.col; bc.strokeStyle = '#160f0c'; bc.lineWidth = 1.5; bc.fillRect(-d.w / 2, -d.h / 2, d.w, d.h); bc.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h); bc.restore(); }
      for (const d of this.bloodDrops) { const a = Math.max(0, d.life / d.maxLife); bc.save(); bc.globalAlpha = Math.min(1, a * 1.4); bc.fillStyle = d.col; bc.beginPath(); bc.ellipse(d.x, d.y, d.r * 1.3, d.r * 0.85, Math.atan2(d.vy, d.vx), 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const sh of this.frozenShards) { const bob = sh.state === 'frozen' ? Math.sin(sh.ph) * 1.1 : 0, alpha = sh.state === 'scatter' ? Math.min(1, (sh.life / sh.maxLife) * 1.6) : 0.94; bc.save(); bc.globalAlpha = Math.max(0, alpha); bc.translate(sh.x, sh.y + bob); bc.rotate(sh.rot); bc.beginPath(); sh.verts.forEach((v, i) => i === 0 ? bc.moveTo(v.x, v.y) : bc.lineTo(v.x, v.y)); bc.closePath(); bc.fillStyle = sh.col; bc.fill(); bc.strokeStyle = sh.state === 'frozen' ? sh.rim : '#18121f'; bc.lineWidth = sh.state === 'frozen' ? 1.4 : 1.1; bc.stroke(); bc.restore(); }

      const sw = innerWidth, sh = innerHeight, sc = this.sCtx; sc.clearRect(0, 0, sw, sh);
      for (const d of this.ambientDust) { sc.save(); sc.globalAlpha = d.a * (0.55 + 0.45 * Math.sin(d.ph)); sc.fillStyle = '#ffe8f7'; sc.beginPath(); sc.arc(d.x, d.y, d.r, 0, Math.PI * 2); sc.fill(); sc.restore(); }
      for (const m of this.motes) { const a = 0.25 + 0.45 * Math.abs(Math.sin(m.ph)); sc.save(); sc.globalAlpha = a; sc.fillStyle = m.col; sc.beginPath(); sc.arc(m.x, m.y, m.r, 0, Math.PI * 2); sc.fill(); sc.restore(); }
      if (this.speedLines > 0.02) { sc.save(); const n = Math.floor(28 * this.speedLines); for (let i = 0; i < n; i++) { const x = Math.random() * sw, y = Math.random() * sh, len = 140 + Math.random() * 280, ang = Math.PI * 0.73 + (Math.random() - 0.5) * 0.08; sc.strokeStyle = i % 3 === 0 ? this.speedColor : 'rgba(255,255,255,0.68)'; sc.lineWidth = 1.5 + Math.random() * 3; sc.beginPath(); sc.moveTo(x, y); sc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); sc.stroke(); } sc.restore(); }
    }

    resetAll() {
      this.aborted = false; this.stopClockTicking(); this.setClockSpin(false);
      this.zone.style.opacity = '0'; this.glow.style.opacity = '0'; this.shadow.style.opacity = '0';
      this.rActor.style.opacity = '0'; this.kActor.style.opacity = '0'; this.tsActor.style.opacity = '0';
      this.haloO.style.opacity = '0'; this.haloI.style.opacity = '0';
      this.wryy.style.opacity = '0'; this.zudoo.style.opacity = '0'; this.speedLines = 0;
      this.kGhosts.innerHTML = ''; this.aLayer.innerHTML = '';
      this.frozenShards = []; this.bloodDrops = []; this.bloodPuddles = []; this.scorchMarks = []; this.cracks = [];
      this.fireballs = []; this.dust = []; this.starbursts = []; this.shatter3D = []; this.shatter3DActive = false;
      this.tiltRX = 0; this.tiltRY = 0; this.tiltVX = 0; this.tiltVY = 0;
      this.setAmbientTS(false); this.setKCVoid(false);
      this.epiFrame.classList.remove('show'); this.epiEye.classList.remove('open');
      this.kqThumb.classList.remove('show', 'pressed'); this.kcWipeEl.style.opacity = '0'; this.cutinEl.style.opacity = '0';
      this.menaces.forEach(m => m.classList.remove('on')); this.vp.classList.remove('rgb-hit', 'kc-glitch');
      document.body.classList.remove('board-broken', 'time-stopped', 'roller-ts', 'cine', 'roller-active', 'sp-aura-bg', 'inhale-bg', 'kc-aura-bg', 'kc-void-on', 'kq-aura-bg', 'tusk-aura-bg', 'jojo-palette', 'kq-invert');
      this.rig.style.transform = '';
    }
  }

  /* =====================================================================
     2. STAND CINEMA MODULES (DIO, SP, KC, KQ+SC, TUSK ACT 1→4!)
     ===================================================================== */
  class StandDIO {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playZaWarudo(color, kingV, boardKingEl) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      fx.playCutIn('ZA WARUDO!', 'ТОКИ ЙО ТОМАРЭ', 'linear-gradient(90deg,#1a1204,#d48806,#1e2a5c)', 1080);
      fx.tsSvg.innerHTML = PIECE_SVGS[color + 'K']; fx.tsWings.classList.remove('folded');
      fx.tsActor.style.left = `${kingV.vc * 12.5}%`; fx.tsActor.style.top = `${kingV.vr * 12.5}%`;
      fx.tsActor.style.opacity = '1'; fx.tsActor.style.transform = 'translateY(0%) scale(1)';
      if (boardKingEl) boardKingEl.style.opacity = '0';
      this.sfx.zaWarudoLong(); fx.tweenCam({ fx: kFx, fy: Math.max(0.28, kFy - 0.1), scale: 1.72, rotZ: -2, rotX: 7 }, 600);
      fx.tsActor.style.transition = 'transform 0.16s ease-out'; fx.tsActor.style.transform = 'translateY(8%) scale(1.06,0.92)';
      fx.emitTrail(kFx, kFy, ['#fff3a1', '#ffaa00', '#ff4d00'], '#ff9d2e', 1.35); fx.spawnFeathers(kFx, kFy, 16); await fx.wait(210);
      fx.tsActor.style.transition = 'transform 0.6s cubic-bezier(0.2,0.88,0.28,1)'; fx.tsActor.style.transform = 'translateY(-190%) scale(1.08)';
      fx.speedLines = 0.68; fx.speedColor = '#ff9d2e';
      for (let i = 0; i < 6; i++) { const py = Math.max(0.08, kFy - 0.042 * i); fx.trackPoint(kFx, py, 1.62, -1.5, 6); fx.emitTrail(kFx, py, ['#fff3a1', '#ffaa00', '#ff4d00'], i % 2 === 0 ? '#ffd43b' : null, 1); await fx.wait(85); }
      const vr = fx.vp.getBoundingClientRect(); fx.fireDome(vr.left + kFx * vr.width, vr.top + Math.max(0.15, kFy - 0.18) * vr.height);
      fx.setClockSpin(true, -1); document.body.classList.add('time-stopped'); fx.menaces.forEach(m => m.classList.add('on')); fx.setAmbientTS(true);
      await fx.hitstop(85, 'jojo'); fx.addBoardTilt(kFx, kFy, 0.9);
      fx.spawnRing(kFx, Math.max(0.14, kFy - 0.18), 330, '#8ce8ff', 15, 0.68); fx.rgbSplit(180); fx.flashScreen('#d9f5ff', 0.68, 340); fx.shake = 22;
      fx.showCallout('ZA WARUDO!', kFx, Math.max(0.16, kFy - 0.34), '#ffd43b', 1400);
      for (let i = 0; i < 7; i++) { fx.spawnFlames(kFx, Math.max(0.12, kFy - 0.22), 8); if (i % 2 === 0) fx.spawnFeathers(kFx, Math.max(0.12, kFy - 0.22), 6); await fx.wait(185); }
      fx.setClockSpin(false); fx.speedLines = 0; fx.tsWings.classList.add('folded'); fx.spawnFeathers(kFx, Math.max(0.12, kFy - 0.24), 26); await fx.wait(210);
      fx.tsActor.style.transition = 'transform 0.68s cubic-bezier(0.32,0.08,0.22,1)'; fx.tsActor.style.transform = 'translateY(0%) scale(1)';
      fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 720); await fx.wait(680);
      this.sfx.landingThump(); fx.addBoardTilt(kFx, kFy, 0.55); fx.emitTrail(kFx, kFy + 0.02, ['#8ce8ff', '#ffd43b', '#fff'], '#8ce8ff', 1.4); await fx.wait(110);
      fx.tsActor.style.opacity = '0'; fx.tsActor.style.transition = ''; if (boardKingEl) boardKingEl.style.opacity = '1';
      fx.startClockTicking(850, true); document.body.classList.remove('cine');
    }
    async playKnifeThrow(kingV, targetV, frozen, onDone) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const dx = tFx - sFx, dy = tFy - sFy, len = Math.hypot(dx, dy) || 0.1, px = -dy / len, py = dx / len;
      const useClip = this.sfx.playClip('knives');
      fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.28, rotZ: -1.2, rotX: 3.5 }, 200);
      const count = frozen ? 8 : 6, rBoard = (KNIFE_R_PCT / 100) * 0.125, tCols = frozen ? ['#d8f3ff', '#a98bff', '#fff'] : ['#ffe8a3', '#ff526a', '#fff'], temp = [], jobs = [];
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2, eX = tFx + Math.cos(ang) * rBoard, eY = tFy + Math.sin(ang) * rBoard, fDeg = (ang * 180 / Math.PI) + 180;
        const cv = (i % 2 === 0 ? 1 : -1) * (0.06 + (i % 3) * 0.025), cX = (sFx + eX) / 2 + px * cv, cY = (sFy + eY) / 2 + py * cv;
        const el = document.createElement('div'); el.className = 'flying-knife'; el.innerHTML = KNIFE_SVG; el.style.left = `${sFx * 100}%`; el.style.top = `${sFy * 100}%`;
        fx.kLayer.appendChild(el); temp.push(el);
        jobs.push((async () => {
          await fx.wait(i * 52); if (!useClip) this.sfx.knifeThrow(0.92 + (i % 4) * 0.07);
          const t0 = performance.now(), dur = 340;
          await new Promise(res => { const step = (now) => { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 2.5), iv = 1 - e; const cx = iv * iv * sFx + 2 * iv * e * cX + e * e * eX, cy = iv * iv * sFy + 2 * iv * e * cY + e * e * eY; const vx = 2 * iv * (cX - sFx) + 2 * e * (eX - cX), vy = 2 * iv * (cY - sFy) + 2 * e * (eY - cY); let deg = Math.atan2(vy, vx) * 180 / Math.PI; if (e > 0.74) deg += (((fDeg - deg + 540) % 360) - 180) * ((e - 0.74) / 0.26); el.style.left = `${cx * 100}%`; el.style.top = `${cy * 100}%`; el.style.transform = `translate(-50%,-50%) rotate(${deg.toFixed(1)}deg)`; if (i === 0) fx.trackPoint(cx, cy, 1.34, -1.4, 4); if (Math.random() < 0.45) fx.spawnSparks(cx, cy, 1, 90, tCols); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
          if (frozen) this.sfx.knifeFreeze(); fx.spawnSparks(eX, eY, 5, 130, tCols); fx.shake = 4;
        })());
      }
      await Promise.all(jobs); fx.spawnRing(tFx, tFy, 105, frozen ? '#b894ff' : '#ff3855', 7, 0.34);
      onDone(); temp.forEach(e => e.remove());
      await fx.wait(220); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 270); document.body.classList.remove('cine');
    }
    async playKnifeTrigger(events, onKill) {
      if (!events.length) return; const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      await fx.tweenCam({ fx: (events[0].vc + 0.5) / 8, fy: (events[0].vr + 0.5) / 8, scale: 1.4, rotZ: -1.6, rotX: 4.5 }, 220);
      const halos = []; for (const ev of events) { const h = fx.kLayer.querySelector(`.knife-halo[data-kid="${ev.id}"]`); if (!h) continue; halos.push({ ev, h }); h.querySelectorAll('.blade-item').forEach(b => { const a = +b.dataset.ang; b.style.transition = 'left 0.14s, top 0.14s'; b.style.left = `${50 + Math.cos(a) * 102}%`; b.style.top = `${50 + Math.sin(a) * 102}%`; }); }
      await fx.wait(165); for (const { h } of halos) h.querySelectorAll('.blade-item').forEach(b => { b.style.transition = 'left 0.085s ease-in, top 0.085s ease-in'; b.style.left = '50%'; b.style.top = '50%'; });
      await fx.wait(92);
      for (const ev of events) {
        const tx = (ev.vc + 0.5) / 8, ty = (ev.vr + 0.5) / 8; fx.trackPoint(tx, ty, 1.44, -2, 5);
        if (ev.hit) { this.sfx.knifeStab(); await fx.hitstop(70, 'jojo'); fx.addBoardTilt(tx, ty, 0.8); fx.spawnSlash(tx, ty, 0.72, '#ff2e4c', 130); fx.spawnSlash(tx, ty, -0.78, '#fff4b0', 115); fx.spawnRing(tx, ty, 160, '#ff3855', 11, 0.38); fx.spawnSparks(tx, ty, 32, 420, ['#fff', '#ffd43b', '#ff2b4a']); fx.spawnBloodBurst(tx, ty, null, 0.75); fx.showCallout('ПРОНЗЕНО!', tx, Math.max(0.1, ty - 0.11), '#ff475e', 650); fx.shake = 22; fx.rgbSplit(120); fx.flashScreen('#ffe2e6', 0.48, 170); onKill(ev); }
        else { this.sfx.knifeMiss(); fx.spawnSparks(tx, ty, 14, 260, ['#dce8ff', '#a6b8d4']); fx.showCallout('УКЛОН!', tx, Math.max(0.1, ty - 0.11), '#a6d8ff', 650); fx.shake = 7; }
      }
      for (const { h } of halos) h.remove();
      await fx.wait(320); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 290); document.body.classList.remove('cine');
    }
    async playRoadRoller({ attacker, kingEl, targetV, targetC, victimEls, onDestroy }) {
      const fx = this.fx; fx.aborted = false; fx.stopClockTicking();
      const abortClean = () => { const keep = fx.frozenShards; onDestroy(); fx.resetAll(); if (keep.length) { fx.frozenShards = keep; fx.releaseFrozenShards(); } };
      document.body.classList.add('cine', 'roller-active'); fx.resize(); fx.startLoop();
      const tFx = (targetV.vcMin + 1) / 8, tFy = (targetV.vrMin + 1) / 8, kSvg = PIECE_SVGS[attacker + 'K']; fx.kSvg.innerHTML = kSvg;
      const useCustom = this.sfx.playClip('road_roller');
      fx.playCutIn('ROAD ROLLER DA!', 'МОЁ ВРЕМЯ — ВЕЧНОСТЬ', 'linear-gradient(90deg,#2b1b00,#f59b00,#2b1b00)', 1180);
      fx.zone.style.left = `${targetV.vcMin * 12.5}%`; fx.zone.style.top = `${targetV.vrMin * 12.5}%`; fx.zone.style.opacity = '1';
      fx.glow.style.left = `${tFx * 100}%`; fx.glow.style.top = `${tFy * 100}%`; fx.glow.style.opacity = '0.35';
      fx.shadow.style.left = `${tFx * 100}%`; fx.shadow.style.top = `${(tFy + 0.05) * 100}%`; fx.shadow.style.opacity = '0'; fx.rActor.style.left = `${tFx * 100}%`; fx.rActor.style.top = `${(tFy + 0.08) * 100}%`; fx.rActor.style.opacity = '0';
      const kBFx = tFx - 0.015, kBFy = tFy - 0.045; fx.kActor.style.left = `${kBFx * 100}%`; fx.kActor.style.top = `${kBFy * 100}%`; fx.kActor.style.opacity = '0'; fx.haloO.style.opacity = '0'; fx.haloI.style.opacity = '0';
      const setR = (y, sx = 1, sy = 1, r = 0) => fx.rActor.style.transform = `translate(-50%,-72%) translateY(${y}%) scale(${sx},${sy}) rotate(${r}deg)`;
      const setK = (ox, oy, sx = 1, sy = 1, r = 0) => fx.kActor.style.transform = `translate(-50%,-86%) translate(${ox}%,${oy}%) scale(${sx},${sy}) rotate(${r}deg)`;
      let kFx = 0.5, kFy = 0.88;
      if (kingEl) { kFx = (kingEl.offsetLeft / fx.rig.offsetWidth) + 0.0625; kFy = (kingEl.offsetTop / fx.rig.offsetHeight) + 0.0625; kingEl.style.transition = 'transform 0.14s'; kingEl.style.transform = 'scale(1.08,0.9)'; }
      await fx.wait(180); if (!useCustom) this.sfx.rocketTrail();
      if (kingEl) { kingEl.style.transition = 'transform 0.45s cubic-bezier(0.25,0,0.85,0.4),opacity 0.18s ease 0.28s'; kingEl.style.transform = 'translateY(-520%) scale(0.92,1.12)'; kingEl.style.opacity = '0'; }
      for (let tr = 0; tr < 10; tr++) { const py = kFy - tr * 0.085; fx.trackPoint(kFx, Math.max(0.2, py), 1.32, -1.5, 5); fx.emitTrail(kFx, py, ['#fff3a1', '#ffaa00', '#ff4d00'], tr % 3 === 0 ? '#ffd43b' : null, 1.1); await fx.wait(42); }
      if (!useCustom) this.sfx.zaWarudoLong();
      const vr = fx.vp.getBoundingClientRect(); fx.fireDome(vr.left + tFx * vr.width, vr.top + tFy * vr.height);
      document.body.classList.add('time-stopped', 'roller-ts'); fx.setClockSpin(true, -1); fx.menaces.forEach(m => m.classList.add('on')); fx.setAmbientTS(true);
      await fx.wait(720); if (fx.aborted) { abortClean(); return; }
      fx.setClockSpin(false); fx.startClockTicking(640, !useCustom); fx.flashScreen('#ebdfff', 0.5, 280);
      fx.tweenCam({ fx: tFx * 0.42 + 0.29, fy: tFy * 0.42 + 0.29, scale: 1.1, rotZ: -3, rotX: 8.8 }, 1100);
      const s0 = performance.now(); await new Promise(res => { const a = (n) => { if (fx.aborted) { res(); return; } const t = Math.min(1, (n - s0) / 2400), e = t * t; fx.shadow.style.opacity = String(0.18 + e * 0.82); fx.shadow.style.transform = `translate(-50%,-50%) scale(${0.1 + e * 1.18})`; if (t < 1) requestAnimationFrame(a); else res(); }; requestAnimationFrame(a); });
      if (fx.aborted) { abortClean(); return; }
      if (!useCustom) this.sfx.whistleDrop(); fx.speedLines = 0.78; fx.speedColor = '#ffd43b'; fx.rActor.style.opacity = '1'; fx.kActor.style.opacity = '1';
      const d0 = performance.now(); await new Promise(res => { const a = (n) => { if (fx.aborted) { res(); return; } const t = Math.min(1, (n - d0) / 560), e = t * t * t; setR(-360 * (1 - e), 0.96 + e * 0.04, 1.08 - e * 0.08, -5 * (1 - e)); setK(0, -580 * (1 - e), 0.94 + e * 0.06, 1.1 - e * 0.1, -5 * (1 - e)); if (t < 1) requestAnimationFrame(a); else res(); }; requestAnimationFrame(a); });
      if (fx.aborted) { abortClean(); return; }
      if (!useCustom) this.sfx.slam(false); fx.addBoardTilt(tFx, tFy, 1.25); fx.flashScreen('#fff3be', 0.72, 190); fx.rgbSplit(120); fx.shake = 26;
      fx.glow.style.opacity = '0.9'; fx.haloO.style.opacity = '1'; fx.haloI.style.opacity = '1';
      fx.seedCracks(tFx, tFy + 0.04, 7, 0.42, '#ffb31f'); fx.cracks.forEach(c => c.progress = 0.75);
      fx.spawnRing(tFx, tFy + 0.05, 240, '#ffd43b', 13, 0.44); fx.spawnSmoke(tFx, tFy + 0.03, 40, 98, 1.35); fx.spawnSparks(tFx, tFy + 0.04, 40, 410); fx.spawnDebris(tFx, tFy + 0.05, 22); fx.seismic(targetC.r, targetC.c, 1.2);
      victimEls.forEach(el => { el.classList.add('victim-squash'); el.style.transform = 'scale(1.16,0.46)'; });
      setR(10, 1.14, 0.84, 0); setK(0, 12, 1.14, 0.86, 0); await fx.wait(130); setR(0, 1, 1, 0); setK(0, 0, 1, 1, 0); fx.speedLines = 0;
      await fx.wait(850); fx.tweenCam({ fx: tFx * 0.52 + 0.24, fy: tFy * 0.52 + 0.24, scale: 1.17, rotZ: -3.5, rotX: 9.2 }, 1400); await fx.wait(1650);
      if (fx.aborted) { abortClean(); return; }
      fx.speedLines = 1.0; fx.speedColor = '#ffd43b';
      for (let i = 0; i < 28; i++) {
        if (fx.aborted) break; const sd = i % 2 === 0 ? -1 : 1, ox = sd * (14 + Math.random() * 20), tilt = sd * (7 + Math.random() * 7), pY = -(105 + Math.random() * 55);
        setK(ox, pY, 0.92, 1.12, tilt); fx.spawnGhost(kBFx + (ox / 100) * 0.11, kBFy + (pY / 100) * 0.11, kSvg, 0.94, 1.1, tilt); setR(0, 1, 1, 0); await fx.wait(50);
        setK(ox * 0.25, 14, 1.14, 0.86, -tilt * 0.35); fx.spawnGhost(kBFx + (ox / 100) * 0.05, kBFy - 0.03, kSvg, 1.04, 1.06, tilt * 0.4); setR(10, 1.09, 0.88, sd * 3.2);
        if (!useCustom) this.sfx.oraPunch(i); fx.shake = 10 + (i / 28) * 8; fx.spawnSparks(tFx, tFy - 0.02, 12, 360); fx.spawnRing(tFx, tFy + 0.01, 115 + (i % 3) * 36, '#ffd43b', 6.5, 0.24);
        if (i % 4 === 0) { fx.spawnSmoke(tFx, tFy + 0.05, 6, 78, 0.7); fx.spawnBolt(tFx, tFy - 0.02, 84, '#ffd43b'); fx.seismic(targetC.r, targetC.c, 0.5); fx.stepClock(6, false); }
        victimEls.forEach(el => { el.style.transform = `scale(${(1.16 + (i / 28) * 0.22).toFixed(2)},${Math.max(0.14, 0.46 - (i / 28) * 0.32).toFixed(2)})`; });
        await fx.wait(64);
      }
      if (fx.aborted) { abortClean(); return; }
      fx.speedLines = 0.25; setR(0, 1, 1, 0); setK(0, 0, 1, 1, 0); await fx.wait(220);
      fx.wryy.style.transition = 'none'; fx.wryy.style.opacity = '1'; fx.wryy.style.transform = 'translateX(44%) rotate(-3deg)'; void fx.wryy.offsetWidth;
      fx.wryy.style.transition = 'transform 2.1s cubic-bezier(0.16,0.88,0.28,1),opacity 0.45s ease 1.95s'; fx.wryy.style.transform = 'translateX(-88%) rotate(-3deg)'; fx.wryy.style.opacity = '0';
      fx.speedLines = 0.6; fx.cracks.forEach(c => c.progress = 1);
      for (let w = 0; w < 14; w++) { if (fx.aborted) break; fx.spawnSparks(tFx, tFy + 0.02, 6, 260); if (w % 2 === 0) fx.spawnBolt(tFx, tFy - 0.02, 92, '#ffd43b'); fx.shake = 6 + (w / 14) * 6; await fx.wait(165); }
      if (fx.aborted) { abortClean(); return; }
      fx.speedLines = 0; if (!useCustom) this.sfx.charge(); fx.stopClockTicking(); fx.setClockSpin(true, 1);
      fx.tweenCam({ fx: tFx * 0.6 + 0.2, fy: tFy * 0.6 + 0.2, scale: 1.26, rotZ: -4.2, rotX: 10.5 }, 1100);
      const cp = fx.toBC(tFx, tFy - 0.02);
      fx.arcs.push({ x: cp.x, y: cp.y, r: 108, ang: -1.3, span: 1.7, spd: 5.8, col: '#ffd43b', lw: 5.5, life: 1.65, maxLife: 1.65 }, { x: cp.x, y: cp.y, r: 128, ang: 0.6, span: 2.0, spd: -4.6, col: '#ff8fc4', lw: 4.2, life: 1.65, maxLife: 1.65 });
      for (let q = 0; q < 16; q++) { if (fx.aborted) break; fx.spawnSparks(tFx, tFy + 0.02, 7, 300); const l = q / 16; setR(-10 * l, 0.97, 1 + l * 0.06, q % 2 ? 2.5 : -2.5); setK(0, -155 * l, 0.94, 1.1, 0); fx.shake = 5 + q * 0.8; await fx.wait(94); }
      if (fx.aborted) { abortClean(); return; }
      setK(0, 16, 1.18, 0.84, 0); await fx.wait(65); if (!useCustom) this.sfx.slam(true);
      fx.setClockSpin(false); fx.rActor.style.opacity = '0'; fx.kActor.style.opacity = '0'; fx.shadow.style.opacity = '0'; fx.haloO.style.opacity = '0'; fx.haloI.style.opacity = '0'; fx.glow.style.opacity = '1';
      await fx.spawnCinemaExplosion(tFx, tFy, { palette: 'sha', scale: 1.3, implosion: false });
      fx.zudoo.style.left = `${(tFx + 0.06) * 100}%`; fx.zudoo.style.top = `${Math.max(0.08, tFy - 0.14) * 100}%`; fx.zudoo.style.transition = 'none'; fx.zudoo.style.opacity = '1'; fx.zudoo.style.transform = 'translate(-50%,-50%) scale(0.38) rotate(-9deg)'; void fx.zudoo.offsetWidth; fx.zudoo.style.transition = 'transform 0.2s cubic-bezier(0.18,0.92,0.26,1.25),opacity 0.45s ease 1.15s'; fx.zudoo.style.transform = 'translate(-50%,-62%) scale(1.08) rotate(-6deg)'; fx.zudoo.style.opacity = '0';
      const rrRes = onDestroy(); fx.releaseFrozenShards();
      if (rrRes?.savedKing) { this.sfx.shieldSave(); fx.showCallout('КОРОЛЬ ВЫЖИЛ!', tFx, Math.max(0.1, tFy - 0.18), '#8ce8ff', 1100); }
      await fx.wait(1100); const f0 = performance.now(); fx.zone.style.opacity = '0'; fx.glow.style.opacity = '0'; fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('time-stopped', 'roller-ts'); fx.setAmbientTS(false); fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 950);
      await new Promise(res => { const fd = (n) => { const p = Math.min(1, (n - f0) / 950); fx.cracks.forEach(c => c.alpha = 1 - p); if (p < 1 && !fx.aborted) requestAnimationFrame(fd); else res(); }; requestAnimationFrame(fd); });
      fx.cracks = []; fx.resetAll();
    }
  }

  class StandSP {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playStarFinger(kingV, targetV, onHit) {
      const fx = this.fx; document.body.classList.add('cine', 'sp-aura-bg'); fx.menaces.forEach(m => m.classList.add('on')); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const dx = tFx - sFx, dy = tFy - sFy, dist = Math.hypot(dx, dy) || 0.1, ux = dx / dist, uy = dy / dist, deg = Math.atan2(dy, dx) * 180 / Math.PI;
      const knOff = 0.068, knFx = sFx + ux * knOff, knFy = sFy + uy * knOff, lenPct = Math.max(3, (dist - knOff + 0.015) * 100);
      fx.playCutIn('STAR FINGER!', 'ЗВЁЗДНЫЙ ВЫПАД', 'linear-gradient(90deg,#1a0633,#7c3aed,#0e7490)', 1000);
      this.sfx.starFingerLaunch(); fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.48, rotZ: -1.6, rotX: 5.5 }, 340);
      fx.emitTrail(sFx, sFy, ['#e8c2ff', '#9d4dff', '#78ecff'], '#c27aff', 1.4);
      const hand = document.createElement('div'); hand.className = 'sf-hand'; hand.innerHTML = SP_SF_HAND_SVG;
      hand.style.left = `${knFx * 100}%`; hand.style.top = `${knFy * 100}%`; hand.style.transform = `translate(-84.6%,-43.8%) rotate(${deg}deg) scale(1)`;
      fx.aLayer.appendChild(hand);
      const rune = document.createElement('div'); rune.style.cssText = `position:absolute;width:16%;aspect-ratio:1/1;left:${knFx * 100}%;top:${knFy * 100}%;transform:translate(-50%,-50%) scale(0.2);opacity:0.95;pointer-events:none;z-index:33;`; rune.innerHTML = SP_RING_SVG; fx.aLayer.appendChild(rune); void rune.offsetWidth; rune.style.transition = 'transform 0.4s, opacity 0.28s ease 0.4s'; rune.style.transform = 'translate(-50%,-50%) scale(1.25) rotate(120deg)'; rune.style.opacity = '0';
      await fx.wait(420);
      const dual = document.createElement('div'); dual.className = 'sf-dual-fingers'; dual.innerHTML = '<div class="sf-finger"></div><div class="sf-finger"></div>';
      dual.style.left = `${knFx * 100}%`; dual.style.top = `${knFy * 100}%`; dual.style.transform = `translate(0%,-50%) rotate(${deg}deg)`; dual.style.width = '0%'; fx.aLayer.appendChild(dual); void dual.offsetWidth;
      fx.speedLines = 0.85; fx.speedColor = '#c780ff'; dual.style.transition = 'width 0.32s cubic-bezier(0.14,0.9,0.22,1)'; dual.style.width = `${lenPct}%`;
      for (let s = 0; s <= 6; s++) { const p = s / 6, px = knFx + ux * (dist - knOff) * p, py = knFy + uy * (dist - knOff) * p; fx.trackPoint(px, py, 1.6, -2, 6); fx.emitTrail(px, py, ['#f0dcff', '#a64dff', '#78ecff'], s % 2 === 0 ? '#78ecff' : null, 0.85); await fx.wait(46); }
      this.sfx.knifeStab(); await fx.hitstop(85, 'jojo'); fx.addBoardTilt(tFx, tFy, 1.1);
      fx.spawnSlash(tFx, tFy, deg * Math.PI / 180, '#78ecff', 165); fx.spawnRing(tFx, tFy, 200, '#c27aff', 14, 0.44);
      fx.showCallout('STAR FINGER!', (sFx + tFx) / 2, Math.max(0.12, (sFy + tFy) / 2 - 0.14), '#dfb8ff', 1100);
      fx.flashScreen('#f0dcff', 0.65, 220); fx.rgbSplit(150); fx.shake = 24;
      for (let i = 0; i < 6; i++) { fx.spawnSparks(tFx + ux * 0.04, tFy + uy * 0.04, 12, 380, ['#fff', '#78ecff', '#d89eff', '#ffd43b']); await fx.wait(80); }
      this.sfx.slam(false); fx.spawnDebris(tFx, tFy, 26, ['#e5c2ff', '#78ecff', '#241d2e']); onHit();
      fx.speedLines = 0; await fx.wait(260); dual.style.transition = 'width 0.24s, opacity 0.2s'; dual.style.width = '0%'; dual.style.opacity = '0'; hand.style.transition = 'opacity 0.24s'; hand.style.opacity = '0'; await fx.wait(260);
      dual.remove(); hand.remove(); rune.remove(); fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('sp-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 380); document.body.classList.remove('cine');
    }
    async playInhale(kingEl, kingV, killList, pullList, onKillVisual, onFinish) {
      const fx = this.fx; document.body.classList.add('cine', 'inhale-bg'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      fx.playCutIn('STAR PLATINUM', 'ВДЫХАНИЕ ДУШ', 'linear-gradient(90deg,#08233d,#06b6d4,#6d28d9)', 960);
      this.sfx.inhaleVortex(); fx.tweenCam({ fx: kFx, fy: kFy, scale: 1.4, rotZ: -1.4, rotX: 5 }, 600);
      fx.showCallout('ВДЫХАНИЕ...', kFx, Math.max(0.11, kFy - 0.17), '#8ff2ff', 1550);
      let kScale = 1.0; if (kingEl) { kingEl.style.transition = 'transform 0.55s ease-out'; kingEl.style.transform = 'scale(1.06)'; }
      for (let i = 0; i < 14; i++) { fx.spawnWindInward(kFx, kFy, 20); if (i % 2 === 0) fx.spawnRing(kFx, kFy, 255 - i * 12, '#7cf3ff', 5.5, 0.44); fx.shake = 3 + i * 0.45; await fx.wait(108); }
      const jobs = killList.map((it, idx) => (async () => {
        await fx.wait(idx * 230); const sx = (it.vc + 0.5) / 8, sy = (it.vr + 0.5) / 8, dx = kFx - sx, dy = kFy - sy, pullDeg = Math.atan2(dy, dx) * 180 / Math.PI;
        onKillVisual(it); const g = document.createElement('div'); g.className = 'ghost-soul'; g.innerHTML = PIECE_SVGS[it.piece.color + it.piece.type];
        g.style.left = `${sx * 100}%`; g.style.top = `${sy * 100}%`; fx.aLayer.appendChild(g);
        const t0 = performance.now(), dur = 1320;
        await new Promise(res => { const step = (n) => { const t = Math.min(1, (n - t0) / dur), e = Math.pow(t, 2.2), wob = Math.sin(t * 22) * (1 - t) * 0.015; const cx = sx + dx * e - Math.sin(pullDeg * Math.PI / 180) * wob, cy = sy + dy * e + Math.cos(pullDeg * Math.PI / 180) * wob - Math.sin(t * Math.PI) * 0.03; g.style.left = `${cx * 100}%`; g.style.top = `${cy * 100}%`; g.style.opacity = String(0.92 * (1 - Math.pow(t, 3))); g.style.transform = `translate(-50%,-50%) rotate(${pullDeg * t * 0.25}deg) scale(${(1 + Math.sin(t * Math.PI) * 0.65).toFixed(2)},${(1 - t * 0.58).toFixed(2)}) skewX(${(Math.sin(t * 16) * 18).toFixed(1)}deg)`; if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
        g.remove(); kScale = Math.min(1.44, kScale + 0.12); this.sfx.soulGulp(); if (kingEl) kingEl.style.transform = `scale(${kScale.toFixed(2)})`;
        fx.emitTrail(kFx, kFy, ['#b6f7ff', '#d59dff', '#fff'], '#a8efff', 1.25); fx.shake = 10;
      })());
      if (killList.length) await Promise.all(jobs); else await fx.wait(420);
      killList.forEach(it => { const el = document.querySelector(`#pieces-layer .piece[data-r="${it.r}"][data-c="${it.c}"]`); if (el) { el.style.transition = 'opacity 0.3s'; el.style.opacity = '0'; } });
      await fx.wait(240);
      if (pullList.length) {
        fx.showCallout('ПРИТЯЖЕНИЕ!', kFx, Math.max(0.11, kFy - 0.18), '#c79dff', 950);
        for (const m of pullList) { const el = document.querySelector(`#pieces-layer .piece[data-r="${m.r}"][data-c="${m.c}"]`); if (!el) continue; el.classList.add('crawling'); void el.offsetWidth; el.style.left = `${m.toVC * 12.5}%`; el.style.top = `${m.toVR * 12.5}%`; }
        for (let i = 0; i < 9; i++) { fx.spawnWindInward(kFx, kFy, 14); fx.shake = 3.5; await fx.wait(120); }
        await fx.wait(160);
      }
      this.sfx.landingThump(); fx.addBoardTilt(kFx, kFy, 0.8); fx.spawnRing(kFx, kFy, 205, '#8ff2ff', 11, 0.46); onFinish();
      await fx.wait(260); if (kingEl) { kingEl.style.transition = 'transform 0.55s ease-out'; kingEl.style.transform = 'scale(1)'; }
      document.body.classList.remove('inhale-bg'); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 420); document.body.classList.remove('cine');
    }
    async playOraOra(kingV, targetV, onKill, armSvg = null, colPal = ['#fff', '#78ecff', '#dfabff', '#ffd43b'], title = 'ORA ORA ORA!') {
      const fx = this.fx; document.body.classList.add('cine', armSvg ? 'tusk-aura-bg' : 'sp-aura-bg'); fx.menaces.forEach(m => m.classList.add('on')); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const dx = tFx - sFx, dy = tFy - sFy, baseAng = Math.atan2(dy, dx), baseDeg = baseAng * 180 / Math.PI, px = -Math.sin(baseAng), py = Math.cos(baseAng);
      const victimEl = document.querySelector(`#pieces-layer .piece[data-r="${targetV.r}"][data-c="${targetV.c}"]`);
      const useClip = !armSvg && this.sfx.playClip('ora');
      fx.playCutIn(title, armSvg ? 'CHUMIMIN~!' : 'ЯРЭ ЯРЭ ДАЗЭ...', armSvg ? 'linear-gradient(90deg,#3d082d,#ff6eb4,#1c7ed6)' : 'linear-gradient(90deg,#1a0433,#9333ea,#4338ca)', 1060);
      await fx.tweenCam({ fx: (sFx + tFx) / 2, fy: (sFy + tFy) / 2, scale: 1.7, rotZ: -2, rotX: 6.5 }, 280);
      fx.showCallout(title, (sFx + tFx) / 2, Math.max(0.1, (sFy + tFy) / 2 - 0.19), colPal[2], 2200);
      fx.speedLines = 1.0; fx.speedColor = colPal[2];
      const crest = document.createElement('div'); crest.style.cssText = `position:absolute;width:24%;aspect-ratio:1/1;left:${tFx * 100}%;top:${tFy * 100}%;transform:translate(-50%,-50%);opacity:0.85;pointer-events:none;z-index:30;`; crest.innerHTML = armSvg ? TUSK_RING_SVG : SP_RING_SVG; fx.aLayer.appendChild(crest);
      const punches = 36;
      for (let i = 0; i < punches; i++) {
        const sd = i % 2 === 0 ? -1 : 1, hDeg = baseDeg + sd * (11 + Math.random() * 16), hRad = hDeg * Math.PI / 180;
        const hX = tFx + px * sd * (0.008 + Math.random() * 0.025), hY = tFy + py * sd * (0.008 + Math.random() * 0.025), pull = 0.09 + Math.random() * 0.032;
        const arm = document.createElement('div'); arm.className = armSvg ? 'tusk-arm' : 'ora-arm'; arm.innerHTML = armSvg || fx.spArmHtml;
        arm.style.left = `${(hX - Math.cos(hRad) * pull) * 100}%`; arm.style.top = `${(hY - Math.sin(hRad) * pull) * 100}%`; arm.style.transform = `translate(-90.5%,-50%) rotate(${hDeg.toFixed(1)}deg) scale(0.88)`; fx.aLayer.appendChild(arm); void arm.offsetWidth;
        arm.style.transition = 'left 0.068s, top 0.068s, transform 0.068s, opacity 0.12s ease 0.14s'; arm.style.left = `${hX * 100}%`; arm.style.top = `${hY * 100}%`; arm.style.transform = `translate(-90.5%,-50%) rotate(${hDeg.toFixed(1)}deg) scale(1.06)`; arm.style.opacity = '0'; setTimeout(() => arm.remove(), 290);
        if (victimEl) { victimEl.style.transition = 'transform 0.042s, filter 0.042s'; victimEl.style.transform = `translate(${(Math.cos(baseAng) * 6 + px * sd * 3).toFixed(1)}px,${(Math.sin(baseAng) * 6 + py * sd * 3).toFixed(1)}px) scale(1.12,0.88)`; victimEl.style.filter = i % 2 === 0 ? 'brightness(2.2)' : 'brightness(1.25)'; }
        if (!useClip) this.sfx.oraPunch(i); fx.spawnSparks(hX, hY, 10, 360, colPal); if (i % 3 === 0) fx.spawnRing(tFx, tFy, 100 + (i % 3) * 26, colPal[i % colPal.length], 6, 0.24); fx.shake = 10 + (i / punches) * 9; await fx.wait(56);
      }
      fx.speedLines = 0.25; if (victimEl) { victimEl.style.transform = ''; victimEl.style.filter = ''; }
      await fx.tweenCam({ fx: tFx, fy: tFy, scale: 1.54, rotZ: -1.2, rotX: 5 }, 260);
      this.sfx.slam(false); await fx.hitstop(90, 'jojo'); fx.addBoardTilt(tFx, tFy, 1.2);
      fx.spawnSlash(tFx, tFy, baseAng + 0.55, colPal[1], 165); fx.spawnSlash(tFx, tFy, baseAng - 0.55, '#ffd43b', 155);
      await fx.spawnCinemaExplosion(tFx, tFy, { palette: armSvg ? 'tusk' : 'kq', scale: 0.9, implosion: false });
      fx.speedLines = 0; onKill(); await fx.wait(400); crest.remove();
      fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('sp-aura-bg', 'tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 360); document.body.classList.remove('cine');
    }
  }

  class StandKC {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playEpitaphVision(pCol, pType, fromV, toV, san, rewind = false) {
      const fx = this.fx; document.body.classList.add('cine', 'kc-aura-bg'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      fx.playCutIn('EPITAPH', 'ПРЕДСКАЗАНИЕ СУДЬБЫ', 'linear-gradient(90deg,#1f040c,#b80f3c,#0b3b2c)', 1000);
      this.sfx.epitaphPulse(); await fx.playKCWipe(520);
      fx.setKCVoid(true, (sFx + tFx) / 2, (sFy + tFy) / 2); fx.epiFrame.classList.add('show'); fx.epiEye.classList.add('open');
      fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.32, rotZ: -1.2, rotX: 4.5 }, 420); fx.showCallout(`ЭПИТАФИЯ: ${san}`, 0.5, 0.14, '#47e69b', 1400);
      await fx.wait(480); fx.epiEye.classList.remove('open');
      const g = document.createElement('div'); g.className = 'epi-ghost'; g.innerHTML = PIECE_SVGS[pCol + pType]; g.style.left = `${fromV.vc * 12.5}%`; g.style.top = `${fromV.vr * 12.5}%`; fx.aLayer.appendChild(g); void g.offsetWidth;
      g.style.transition = 'left 0.74s cubic-bezier(0.22,0.85,0.28,1), top 0.74s cubic-bezier(0.22,0.85,0.28,1)'; g.style.left = `${toV.vc * 12.5}%`; g.style.top = `${toV.vr * 12.5}%`;
      for (let i = 0; i <= 6; i++) { const p = i / 6, cx = sFx + (tFx - sFx) * p, cy = sFy + (tFy - sFy) * p; fx.trackPoint(cx, cy, 1.38, -1.5, 5); fx.spawnSparks(cx, cy, 4, 140, ['#47e69b', '#ff2a55', '#fff']); await fx.wait(118); }
      fx.spawnRing(tFx, tFy, 125, '#47e69b', 8, 0.42); await fx.wait(480);
      if (rewind) { this.sfx.epitaphRewind(); fx.kcGlitch(280); fx.flashScreen('#ff2050', 0.46, 240); fx.showCallout('ХОДИ ПРЯМО В КОСМОСЕ!', 0.5, 0.18, '#ff4d79', 880); g.style.transition = 'left 0.4s ease-in, top 0.4s ease-in, opacity 0.34s'; g.style.left = `${fromV.vc * 12.5}%`; g.style.top = `${fromV.vr * 12.5}%`; g.style.opacity = '0'; await fx.wait(420); }
      g.remove(); fx.epiFrame.classList.remove('show'); document.body.classList.remove('kc-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 360); document.body.classList.remove('cine');
    }
    async playErasedTimeStart(kingV, autoSave = false) {
      const fx = this.fx; fx.aborted = false; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      if (autoSave) { this.sfx.autoSavePanic(); fx.playCutIn('МАТ ОТМЕНЁН!', 'СУДЬБА СТЁРТА', 'linear-gradient(90deg,#300010,#ff0033,#120208)', 1300); fx.flashScreen('#ff0e38', 0.76, 340); fx.kcGlitch(400); }
      else { this.sfx.glassCrackStep(0.95); fx.playCutIn('KING CRIMSON!', 'СТЁРТОЕ ВРЕМЯ', 'linear-gradient(90deg,#20030c,#d9043d,#11041a)', 1250); }
      fx.tweenCam({ fx: kFx * 0.5 + 0.25, fy: kFy * 0.5 + 0.25, scale: 1.18, rotZ: -1.4, rotX: 7.5 }, 640);
      fx.seedCracks(kFx, kFy, 8, 0.6, '#ff1e56'); for (let i = 1; i <= 6; i++) { fx.cracks.forEach(c => c.progress = i / 6); this.sfx.glassCrackStep(0.85 + i * 0.09); fx.shake = 3 + i * 2; await fx.wait(220); }
      this.sfx.boardShatter(); const vr = fx.vp.getBoundingClientRect(); fx.fireDome(vr.left + kFx * vr.width, vr.top + kFy * vr.height, 'rgba(255,30,78,0.96)');
      fx.setKCVoid(true, kFx, kFy); fx.init3DPolygonShatter(kFx, kFy);
      fx.flashScreen('#2b0314', 0.58, 360); fx.kcGlitch(280); fx.shake = 20; fx.cracks = [];
      await fx.wait(2000); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 660); document.body.classList.remove('cine');
    }
    async playStomachPierce(attCol, vV, doWipe, onDone) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      let done = false; const safe = () => { if (!done) { done = true; onDone(); } };
      try {
        if (!vV) { if (doWipe) await fx.playKCWipe(620); fx.setKCVoid(false); fx.flashScreen('#ff2455', 0.45, 260); fx.showCallout('ВРЕМЯ ВЕРНУЛОСЬ', 0.5, 0.16, '#ff8aa4', 820); await fx.wait(400); return; }
        const tFx = (vV.vc + 0.5) / 8, tFy = (vV.vr + 0.5) / 8;
        if (doWipe) await fx.playKCWipe(600); fx.setKCVoid(false); fx.flashScreen('#ffe6ec', 0.46, 240); fx.kcGlitch(180);
        document.querySelectorAll('#pieces-layer .kc-peek-actor').forEach(el => el.remove());
        document.querySelectorAll('#pieces-layer .piece').forEach(el => { if (el.querySelector('.king-ring') && el.dataset.col === attCol && !(+el.dataset.r === vV.r && +el.dataset.c === vV.c)) el.style.opacity = '0'; });
        const side = tFx > 0.78 ? -1 : -1, startBx = tFx + side * 0.14, targetBx = tFx + side * 0.052;
        const actor = document.createElement('div'); actor.style.cssText = `position:absolute;width:12.5%;height:12.5%;left:${(startBx - 0.0625) * 100}%;top:${(tFy - 0.0625) * 100}%;z-index:31;opacity:0;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 18px #ff1744);`;
        actor.innerHTML = PIECE_SVGS[attCol + 'K']; fx.aLayer.appendChild(actor); void actor.offsetWidth;
        actor.style.transition = 'left 0.54s cubic-bezier(0.22,0.85,0.28,1), opacity 0.36s'; actor.style.left = `${(targetBx - 0.0625) * 100}%`; actor.style.opacity = '1';
        await fx.tweenCam({ fx: (targetBx + tFx) / 2, fy: tFy, scale: 1.72, rotZ: side * 1.3, rotX: 5 }, 560);
        this.sfx.epitaphPulse(); fx.spawnRing(tFx, tFy + 0.015, 105, '#ff1e56', 6, 0.62); fx.showCallout('...ПОЗАДИ.', (targetBx + tFx) / 2, Math.max(0.1, tFy - 0.16), '#ff4d79', 900);
        await fx.wait(820); fx.tweenCam({ fx: tFx, fy: tFy + 0.014, scale: 1.96, rotZ: side * 1.8, rotX: 7.5 }, 340); await fx.wait(220);
        const pierce = document.createElement('div'); pierce.style.cssText = `position:absolute;width:8.2%;aspect-ratio:1/1;left:${tFx * 100}%;top:${(tFy + 0.016) * 100}%;z-index:37;transform:translate(-50%,-50%) scale(0.1);opacity:0;filter:drop-shadow(0 0 14px #ff0a35);`; pierce.innerHTML = KC_PIERCE_FIST_SVG; fx.aLayer.appendChild(pierce); void pierce.offsetWidth;
        pierce.style.transition = 'transform 0.22s cubic-bezier(0.18,0.92,0.28,1.12), opacity 0.14s'; pierce.style.transform = 'translate(-50%,-50%) scale(1.08)'; pierce.style.opacity = '1'; await fx.wait(200);
        this.sfx.donutPunch(); await fx.hitstop(90, 'jojo'); fx.addBoardTilt(tFx, tFy, 1.3);
        fx.spawnBloodBurst(tFx, tFy + 0.016, Math.PI / 2, 1.65); fx.spawnSlash(tFx, tFy + 0.016, 0.45, '#ff1744', 145); fx.spawnRing(tFx, tFy + 0.016, 230, '#ff1e56', 14, 0.52);
        fx.flashScreen('#ff2a55', 0.68, 260); fx.kcGlitch(280); fx.shake = 30; fx.showCallout('KING CRIMSON!', tFx, Math.max(0.12, tFy - 0.18), '#ff3864', 1100);
        await fx.wait(600); safe(); await fx.wait(440); actor.remove(); pierce.remove(); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 460);
      } finally { safe(); fx.setKCVoid(false); document.body.classList.remove('cine'); }
    }
    async playBloodInEyes(kingV, targetV, onApply) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      this.sfx.bloodSplash(); fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.4, rotZ: -1.2, rotX: 4 }, 240);
      for (let i = 0; i <= 8; i++) { const p = i / 8, cx = sFx + (tFx - sFx) * p, cy = sFy + (tFy - sFy) * p - Math.sin(p * Math.PI) * 0.095; fx.emitTrail(cx, cy, ['#ff0a2f', '#a80019', '#ff4d6d'], null, 0.9); await fx.wait(48); }
      fx.spawnBloodBurst(tFx, tFy, Math.atan2(tFy - sFy, tFx - sFx), 1.0); fx.showCallout('КРОВЬ В ГЛАЗА!', tFx, Math.max(0.1, tFy - 0.14), '#ff3b5c', 960); onApply();
      await fx.wait(460); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 320); document.body.classList.remove('cine');
    }
    async playTimeSkip(attCol, fromV, toV, keepVoid, onCommit) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      this.sfx.timeSkipCut(); fx.fireStitchLine(); if (!keepVoid) fx.setKCVoid(true, (sFx + tFx) / 2, (sFy + tFy) / 2);
      fx.kcGlitch(260); fx.flashScreen('#ff1e56', 0.48, 240);
      const kSvg = PIECE_SVGS[attCol + 'K'];
      for (let i = 0; i <= 8; i++) { const p = i / 8, cx = sFx + (tFx - sFx) * p, cy = sFy + (tFy - sFy) * p - Math.sin(p * Math.PI) * 0.095; fx.trackPoint(cx, cy, 1.46, 2 - p * 4, 7); fx.spawnAfterimage(cx, cy, kSvg, 820); fx.emitTrail(cx, cy, ['#ff1e56', '#47e69b', '#fff'], null, 1.0); await fx.wait(110); }
      fx.spawnRing(tFx, tFy, 190, '#47e69b', 11, 0.5); fx.showCallout('ТАЙМ СКИП!', tFx, Math.max(0.12, tFy - 0.16), '#47e69b', 880); onCommit();
      await fx.wait(500); if (!keepVoid) { await fx.playKCWipe(580); fx.setKCVoid(false); }
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 420); document.body.classList.remove('cine');
    }
  }

  class StandKQ {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playCoinToss(kingV, targetV, onPlant) {
      const fx = this.fx; document.body.classList.add('cine', 'kq-aura-bg'); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      this.sfx.coinToss(); fx.showCallout('🪙 БРОСОК МОНЕТКИ...', 0.5, 0.16, '#ffd43b', 1300);
      await fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.45, rotZ: -1.2, rotX: 5 }, 260);
      const coin = document.createElement('div'); coin.style.cssText = `position:absolute;width:6.8%;aspect-ratio:1/1;left:${sFx * 100}%;top:${sFy * 100}%;transform:translate(-50%,-50%);z-index:37;pointer-events:none;filter:drop-shadow(0 0 14px #ffd43b);`; coin.innerHTML = KQ_COIN_SVG; fx.aLayer.appendChild(coin);
      const t0 = performance.now(), dur = 760;
      await new Promise(res => { const st = (n) => { const t = Math.min(1, (n - t0) / dur), cx = sFx + (tFx - sFx) * t, cy = sFy + (tFy - sFy) * t - Math.sin(t * Math.PI) * 0.24; coin.style.left = `${cx * 100}%`; coin.style.top = `${cy * 100}%`; coin.style.transform = `translate(-50%,-50%) scale(${(0.85 + Math.sin(t * Math.PI) * 0.65).toFixed(2)}) rotateY(${(t * 1260).toFixed(0)}deg)`; fx.trackPoint(cx, Math.max(0.18, cy), 1.48, -1, 5); if (Math.random() < 0.45) fx.spawnSparks(cx, cy, 2, 120, ['#ffd43b', '#ff78c8', '#fff']); if (t < 1) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
      this.sfx.coinClink(1.1); fx.spawnRing(tFx, tFy, 48, '#ffd43b', 4, 0.26); onPlant();
      await fx.wait(300); coin.remove(); document.body.classList.remove('kq-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 340); document.body.classList.remove('cine');
    }
    async playMarkTouch(kingV, targetV, onPlant) {
      const fx = this.fx; document.body.classList.add('cine', 'kq-aura-bg'); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const deg = Math.atan2(tFy - sFy, tFx - sFx) * 180 / Math.PI;
      await fx.tweenCam({ fx: (sFx + tFx) / 2, fy: (sFy + tFy) / 2, scale: 1.72, rotZ: -1.6, rotX: 5.5 }, 380);
      const hand = document.createElement('div'); hand.style.cssText = `position:absolute;width:19%;aspect-ratio:190/120;left:${sFx * 100}%;top:${sFy * 100}%;z-index:38;pointer-events:none;transform-origin:92% 38%;transform:translate(-92%,-38%) rotate(${deg}deg) scale(0.84);filter:drop-shadow(0 0 18px #ff78c8);`;
      hand.innerHTML = KQ_HAND_SVG; fx.aLayer.appendChild(hand); void hand.offsetWidth;
      hand.style.transition = 'left 0.54s cubic-bezier(0.22,0.85,0.28,1), top 0.54s cubic-bezier(0.22,0.85,0.28,1), transform 0.54s';
      hand.style.left = `${tFx * 100}%`; hand.style.top = `${tFy * 100}%`; hand.style.transform = `translate(-92%,-38%) rotate(${deg}deg) scale(1.06)`;
      await fx.wait(540);
      this.sfx.kqMarkTouch(); await fx.hitstop(75, 'kq'); fx.addBoardTilt(tFx, tFy, 0.75);
      fx.spawnRing(tFx, tFy, 130, '#ff78c8', 9, 0.46); fx.spawnRing(tFx, tFy, 86, '#ffd43b', 6, 0.36); fx.spawnBolt(tFx, tFy, 62, '#ffd43b');
      fx.emitTrail(tFx, tFy, ['#ff78c8', '#ffd43b', '#fff'], null, 1.35);
      fx.showCallout('ПЕРВАЯ БОМБА!', tFx, Math.max(0.1, tFy - 0.16), '#ff85d0', 1050); onPlant();
      await fx.wait(650); hand.style.transition = 'opacity 0.28s'; hand.style.opacity = '0'; await fx.wait(280); hand.remove();
      document.body.classList.remove('kq-aura-bg'); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 340); document.body.classList.remove('cine');
    }
    async playDetonate(kind, onDetonate) {
      const fx = this.fx; document.body.classList.add('cine', 'kq-aura-bg'); fx.resize(); fx.startLoop();
      fx.playCutIn(kind === 'sha' ? 'SHEER HEART ATTACK' : 'KILLER QUEEN!', 'ПЕРВАЯ БОМБА • CLICK', 'linear-gradient(90deg,#300836,#d63384,#804800)', 1000);
      if (kind !== 'sha' && kind !== 'mine') { fx.kqThumb.classList.add('show'); await fx.wait(280); this.sfx.kqClick(); fx.kqThumb.classList.add('pressed'); fx.flashScreen('#fff', 0.36, 120); fx.showCallout('CLICK!', 0.5, 0.22, '#ffd43b', 460); await fx.wait(220); fx.kqThumb.classList.remove('show', 'pressed'); }
      const res = onDetonate();
      if (res?.zone) {
        const fxC = (res.zone.cTL + 1) / 8, fyC = (res.zone.rTL + 1) / 8;
        fx.tweenCam({ fx: fxC, fy: fyC, scale: 1.44, rotZ: -1.8, rotX: 6 }, 220);
        this.sfx.kqExplosion();
        await fx.spawnCinemaExplosion(fxC, fyC, { palette: kind === 'sha' ? 'sha' : (kind === 'bubble' || kind === 'mine' ? 'bub' : 'kq'), scale: 1.24, implosion: true });
        for (const ev of res.events) { const ex = (ev.c + 0.5) / 8, ey = (ev.r + 0.5) / 8; if (ev.status === 'bleed') fx.spawnBloodBurst(ex, ey, null, 0.75); else if (ev.status === 'shield') { this.sfx.shieldSave(); fx.showCallout('КОРОЛЬ ВЫЖИЛ!', ex, Math.max(0.1, ey - 0.12), '#8ce8ff', 900); } }
      }
      await fx.wait(760); document.body.classList.remove('kq-aura-bg'); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 400); document.body.classList.remove('cine');
    }
    async playSHARoll(fromV, toV) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8, deg = (Math.atan2(tFy - sFy, tFx - sFx) * 180 / Math.PI) - 90;
      const sha = document.createElement('div'); sha.className = 'sha-unit'; sha.innerHTML = KQ_SHA_SVG; sha.style.left = `${sFx * 100}%`; sha.style.top = `${sFy * 100}%`;
      document.querySelectorAll('#pieces-layer .sha-unit').forEach(el => el.style.opacity = '0'); fx.aLayer.appendChild(sha);
      this.sfx.shaRoll(); fx.showCallout('КОТЧИ ВО МИРО!', tFx, Math.max(0.1, tFy - 0.14), '#ffd43b', 780);
      const t0 = performance.now(), dur = 760; let lastD = 0;
      await new Promise(res => { const st = (n) => { const t = Math.min(1, (n - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, cx = sFx + (tFx - sFx) * e, cy = sFy + (tFy - sFy) * e; sha.style.left = `${cx * 100}%`; sha.style.top = `${cy * 100}%`; sha.style.transform = `translate(-50%,-50%) rotate(${deg.toFixed(1)}deg)`; fx.trackPoint(cx, cy, 1.38, -0.8, 4.5); if (n - lastD > 55) { lastD = n; fx.spawnSmoke(cx, cy, 2, 18, 0.45); fx.spawnSparks(cx, cy, 3, 110, ['#ffd43b', '#ff78c8']); } if (t < 1) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
      sha.remove(); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 320); document.body.classList.remove('cine');
    }
    async playBubbleTravel(fromV, toV) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      this.sfx.bubbleLaunch();
      const bub = document.createElement('div'); bub.className = 'sc-bubble'; bub.style.left = `${sFx * 100}%`; bub.style.top = `${sFy * 100}%`; fx.aLayer.appendChild(bub);
      const t0 = performance.now(), dur = 600;
      await new Promise(res => { const st = (n) => { const t = Math.min(1, (n - t0) / dur), cx = sFx + (tFx - sFx) * t, cy = sFy + (tFy - sFy) * t; bub.style.left = `${cx * 100}%`; bub.style.top = `${cy * 100}%`; fx.trackPoint(cx, cy, 1.38, -1, 4.5); if (Math.random() < 0.4) fx.spawnSparks(cx, cy, 2, 90, ['#6ef5b8', '#ff78c8']); if (t < 1) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
      bub.remove(); document.body.classList.remove('cine');
    }
    // ★ FIXED Heavy Bubble: SINGLE continuous flight + ONE continuous air-cannon sound! ★
    async playHeavyBubbleFlight(fromV, toV) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      const distSq = Math.hypot(toV.vc - fromV.vc, toV.vr - fromV.vr), durMs = Math.max(950, distSq * 300);
      fx.playCutIn('STRAY CAT!', 'МОЩНЫЙ ПУЗЫРЬ', 'linear-gradient(90deg,#083b2c,#0ca678,#9c196e)', 980);
      this.sfx.heavyBubbleFly(durMs / 1000); // ONE smooth continuous pressurized whoosh!

      const bub = document.createElement('div'); bub.className = 'sc-bubble heavy';
      bub.style.left = `${sFx * 100}%`; bub.style.top = `${sFy * 100}%`; fx.aLayer.appendChild(bub);
      fx.spawnRing(sFx, sFy, 90, '#6ef5b8', 8, 0.36);

      const t0 = performance.now(); let lastRing = 0;
      await new Promise(res => {
        const step = (now) => {
          const t = Math.min(1, (now - t0) / durMs), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const cx = sFx + (tFx - sFx) * e, cy = sFy + (tFy - sFy) * e + Math.sin(t * Math.PI * 3) * 0.014;
          bub.style.left = `${cx * 100}%`; bub.style.top = `${cy * 100}%`;
          bub.style.transform = `translate(-50%,-50%) scale(${(0.7 + e * 0.65).toFixed(2)})`;
          fx.trackPoint(cx, cy, 1.44, -1.2, 5);
          if (now - lastRing > 130) { lastRing = now; fx.spawnRing(cx, cy, 72, '#6ef5b8', 4, 0.32); fx.spawnSparks(cx, cy, 4, 150, ['#6ef5b8', '#ff78c8', '#fff']); }
          if (t < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
      bub.remove(); this.sfx.bubbleExplode();
      await fx.spawnCinemaExplosion(tFx, tFy, { palette: 'bub', scale: 0.92, implosion: false });
      fx.showCallout('МИНА 3×1!', tFx, Math.max(0.1, tFy - 0.15), '#6ef5b8', 1000);
      await fx.wait(360); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 340); document.body.classList.remove('cine');
    }
    async playBubbleExplode1(rV, killed, shield) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const x = (rV.vc + 0.5) / 8, y = (rV.vr + 0.5) / 8;
      await fx.tweenCam({ fx: x, fy: y, scale: 1.52, rotZ: -1.4, rotX: 5 }, 200);
      this.sfx.bubbleExplode();
      await fx.spawnCinemaExplosion(x, y, { palette: 'bub', scale: 0.95, implosion: true });
      if (shield) { this.sfx.shieldSave(); fx.showCallout('КОРОЛЬ ВЫЖИЛ!', x, Math.max(0.1, y - 0.12), '#8ce8ff', 900); }
      else if (killed) fx.showCallout('ВЗРЫВ ПУЗЫРЯ!', x, Math.max(0.1, y - 0.12), '#6ef5b8', 900);
      await fx.wait(420); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 320); document.body.classList.remove('cine');
    }
  }

  /* =====================================================================
     3. STAND MODULE: TUSK (ACT 1 → ACT 2 → ACT 3 → ACT 4 CHUMIMIN~!)
     ===================================================================== */
  class StandTusk {
    constructor(fx, sfx, sp) { this.fx = fx; this.sfx = sfx; this.sp = sp; }

    async playAwakening(kingV, actNum) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const x = (kingV.vc + 0.5) / 8, y = (kingV.vr + 0.5) / 8;
      const subs = { 2: 'ЗОЛОТОЕ СЕЧЕНИЕ!', 3: 'СВЕТ СВЯТОГО!', 4: 'УРОК 5 • CHUMIMIN~!' };
      fx.playCutIn(`TUSK ACT ${actNum}!`, subs[actNum] || 'ЭВОЛЮЦИЯ', 'linear-gradient(90deg,#3d082d,#ff6eb4,#ffd43b,#1c7ed6)', 1350);
      this.sfx.saintAwaken();
      await fx.tweenCam({ fx: x, fy: y, scale: 1.72, rotZ: -2, rotX: 7 }, 520);
      for (let i = 0; i < 6; i++) { fx.spawnRing(x, y, 80 + i * 38, i % 2 === 0 ? '#ffd43b' : '#ff6eb4', 8, 0.52); fx.spawnSparks(x, y, 16, 280, ['#fff', '#ffd43b', '#ff6eb4', '#5ce1ff']); await fx.wait(130); }
      fx.flashScreen('#fff9d6', 0.85, 320); fx.rgbSplit(180); fx.shake = 22;
      fx.showCallout(`ACT ${actNum}!`, x, Math.max(0.12, y - 0.2), '#ffd43b', 1200);
      await fx.wait(600); document.body.classList.remove('tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 420); document.body.classList.remove('cine');
    }

    async playNailShot(fromV, toV, act, onDone) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      const deg = Math.atan2(tFy - sFy, tFx - sFx) * 180 / Math.PI;
      fx.tweenCam({ fx: (sFx + tFx) / 2, fy: (sFy + tFy) / 2, scale: 1.38, rotZ: -1.5, rotX: 5 }, 260);
      const shots = act >= 4 ? 5 : (act >= 2 ? 4 : 3);
      for (let i = 0; i < shots; i++) {
        this.sfx.nailShoot(0.92 + i * 0.08);
        const nail = document.createElement('div'); nail.className = 'flying-knife'; nail.style.width = '8.5%'; nail.innerHTML = TUSK_NAIL_SVG;
        nail.style.left = `${sFx * 100}%`; nail.style.top = `${sFy * 100}%`; nail.style.transform = `translate(-50%,-50%) rotate(${deg}deg)`;
        fx.kLayer.appendChild(nail); void nail.offsetWidth;
        const off = (i - 1) * 0.015;
        nail.style.transition = 'left 0.24s cubic-bezier(0.2,0.9,0.2,1), top 0.24s cubic-bezier(0.2,0.9,0.2,1)';
        nail.style.left = `${(tFx + off) * 100}%`; nail.style.top = `${(tFy + off) * 100}%`;
        fx.emitTrail(sFx, sFy, ['#ff6eb4', '#5ce1ff', '#ffd43b'], '#ffd43b', 0.8);
        await fx.wait(90); setTimeout(() => nail.remove(), 220);
      }
      await fx.wait(220);
      if (act >= 4) { this.sfx.tuskLaser(); fx.spawnSlash(tFx, tFy, Math.PI / 2, '#ffd43b', 140); }
      fx.spawnRing(tFx, tFy, 115, '#ff6eb4', 7, 0.36); fx.spawnSparks(tFx, tFy, 20, 320, ['#fff', '#ffd43b', '#ff6eb4', '#5ce1ff']);
      fx.shake = 10; onDone();
      await fx.wait(320); document.body.classList.remove('tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 300); document.body.classList.remove('cine');
    }

    async playNailKill(rV, isBeam, onKill) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const x = (rV.vc + 0.5) / 8, y = (rV.vr + 0.5) / 8;
      await fx.tweenCam({ fx: x, fy: y, scale: 1.5, rotZ: -1.5, rotX: 5 }, 200);
      if (isBeam) { this.sfx.tuskLaser(); fx.spawnSlash(x, y, Math.PI / 2, '#ffd43b', 200); fx.spawnSlash(x, y, Math.PI / 3, '#ffd43b', 180); fx.showCallout('НЕУКЛОНИМО!', x, Math.max(0.1, y - 0.16), '#ffd43b', 800); }
      this.sfx.knifeStab(); await fx.spawnCinemaExplosion(x, y, { palette: 'tusk', scale: 0.85, implosion: false }); onKill();
      await fx.wait(360); document.body.classList.remove('tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 300); document.body.classList.remove('cine');
    }

    async playDrill(kingV, targetV, onApply) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      this.sfx.nailDrill(); await fx.tweenCam({ fx: tFx, fy: tFy, scale: 1.62, rotZ: -2, rotX: 6 }, 260);
      fx.showCallout('ВРАЩЕНИЕ 50%!', tFx, Math.max(0.1, tFy - 0.16), '#ff6eb4', 900);
      for (let i = 0; i < 8; i++) { fx.spawnRing(tFx, tFy, 60 + i * 10, i % 2 === 0 ? '#ffd43b' : '#ff6eb4', 5, 0.25); fx.spawnSparks(tFx, tFy, 8, 220, ['#ffd43b', '#ff6eb4', '#5ce1ff']); fx.shake = 7; await fx.wait(80); }
      onApply();
      await fx.wait(280); document.body.classList.remove('tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 320); document.body.classList.remove('cine');
    }

    async playWormhole(v, entering = true, onDone) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const x = (v.vc + 0.5) / 8, y = (v.vr + 0.5) / 8;
      this.sfx.wormholeOpen(); await fx.tweenCam({ fx: x, fy: y, scale: 1.5, rotZ: -1.5, rotX: 5 }, 260);
      fx.spawnRing(x, y, 165, '#5ce1ff', 10, 0.45); fx.spawnRing(x, y, 110, '#ff6eb4', 7, 0.36);
      if (entering) fx.spawnWindInward(x, y, 22); else fx.spawnSparks(x, y, 28, 340, ['#5ce1ff', '#ff6eb4', '#ffd43b']);
      fx.showCallout(entering ? 'В ДЫРУ!' : 'ВЫХОД!', x, Math.max(0.1, y - 0.16), '#5ce1ff', 760);
      await fx.wait(420); onDone(); await fx.wait(260);
      document.body.classList.remove('tusk-aura-bg'); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 320); document.body.classList.remove('cine');
    }

    // ★ ACT 3 ABSOLUTE CINEMA: Warp behind holed enemy -> uppercut stun -> 2nd nail hole -> dive underneath -> Tusk Barrage -> sky slam! ★
    async playAct3Cinema(kingV, targetV, onKill) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.resize(); fx.startLoop();
      const tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const vEl = document.querySelector(`#pieces-layer .piece[data-r="${targetV.r}"][data-c="${targetV.c}"]`);
      fx.playCutIn('TUSK ACT 3!', 'АБСОЛЮТ СИНЕМА', 'linear-gradient(90deg,#15041f,#ff6eb4,#15aabf)', 1100);
      this.sfx.wormholeOpen(); await fx.tweenCam({ fx: tFx, fy: tFy, scale: 1.65, rotZ: -2, rotX: 6 }, 340);
      fx.spawnRing(tFx, tFy, 150, '#5ce1ff', 9, 0.42); await fx.wait(220);
      // 1. Uppercut stun!
      this.sfx.oraPunch(0); fx.spawnSlash(tFx, tFy, -Math.PI / 2.2, '#ffd43b', 120); fx.shake = 18;
      if (vEl) { vEl.classList.add('tusk-stunned'); vEl.style.transform = 'translateY(-18px)'; }
      fx.showCallout('ОГЛУШЕНИЕ!', tFx, Math.max(0.1, tFy - 0.16), '#5ce1ff', 700);
      await fx.wait(420);
      // 2. Shoot nail -> creates 2nd hole beneath victim -> dive & erupt!
      this.sfx.nailShoot(1.25); fx.spawnRing(tFx, tFy + 0.05, 130, '#ff6eb4', 10, 0.45);
      await fx.wait(300);
      if (vEl) { vEl.style.transition = 'transform 0.3s ease-in'; vEl.style.transform = 'translateY(8px) scale(1.1,0.85)'; }
      await this.sp.playOraOra(kingV, targetV, onKill, TUSK_ARM_SVG, ['#fff', '#ff6eb4', '#5ce1ff', '#ffd43b'], 'TUSK ACT 3!');
    }

    // ★ ACT 4 CHUMIMIN~! ULTIMATE: Launch into air -> King flies up -> Barrage -> Slow-Mo RIGHT/LEFT/CENTER -> Drop flat -> Ground Barrage -> Finisher! ★
    async playAct4Chumimin(kingCol, kingV, targetV, onKill) {
      const fx = this.fx; document.body.classList.add('cine', 'tusk-aura-bg'); fx.menaces.forEach(m => m.classList.add('on')); fx.resize(); fx.startLoop();
      const tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const vEl = document.querySelector(`#pieces-layer .piece[data-r="${targetV.r}"][data-c="${targetV.c}"]`);
      fx.playCutIn('CHUMIMIN~!', 'TUSK ACT 4 • БЕСКОНЕЧНОЕ ВРАЩЕНИЕ', 'linear-gradient(90deg,#300826,#ffd43b,#ff6eb4,#1c7ed6)', 1350);
      this.sfx.saintAwaken(); await fx.tweenCam({ fx: tFx, fy: tFy - 0.06, scale: 1.56, rotZ: -2, rotX: 6 }, 380);

      // 1. Punch launches victim HIGH into the air!
      this.sfx.oraPunch(2); fx.spawnRing(tFx, tFy, 150, '#ffd43b', 10, 0.4); fx.shake = 18;
      if (vEl) { vEl.style.transition = 'transform 0.42s cubic-bezier(0.2,0.9,0.28,1)'; vEl.style.transform = 'translateY(-135%) scale(1.12)'; }
      const airY = Math.max(0.18, tFy - 0.16);
      await fx.wait(420);

      // 2. King flies up to hover face-to-face!
      fx.tsSvg.innerHTML = PIECE_SVGS[kingCol + 'K']; fx.tsWings.classList.add('folded');
      fx.tsActor.style.left = `${targetV.vc * 12.5}%`; fx.tsActor.style.top = `${targetV.vr * 12.5}%`; fx.tsActor.style.opacity = '1';
      fx.tsActor.style.transition = 'transform 0.35s cubic-bezier(0.2,0.9,0.28,1)'; fx.tsActor.style.transform = 'translate(-52%, -132%) scale(1.06)';
      await fx.tweenCam({ fx: tFx, fy: airY, scale: 1.72, rotZ: 2, rotX: 7 }, 360);

      // 3. Rapid-fire aerial Tusk Act 4 arm barrage!
      fx.speedLines = 1.0; fx.speedColor = '#ff6eb4';
      for (let i = 0; i < 20; i++) {
        const sd = i % 2 === 0 ? -1 : 1, hDeg = sd * (12 + Math.random() * 14);
        const a = document.createElement('div'); a.className = 'tusk-arm'; a.innerHTML = TUSK_ARM_SVG;
        a.style.left = `${(tFx + sd * 0.04) * 100}%`; a.style.top = `${(airY + (Math.random() - 0.5) * 0.04) * 100}%`;
        a.style.transform = `translate(-90.5%,-50%) rotate(${hDeg}deg)`; fx.aLayer.appendChild(a); setTimeout(() => a.remove(), 220);
        this.sfx.oraPunch(i); fx.spawnSparks(tFx, airY, 8, 320, ['#fff', '#ffd43b', '#ff6eb4', '#5ce1ff']); fx.shake = 10; await fx.wait(60);
      }

      // 4. Slow-Mo Power Triplet: RIGHT FLANK -> LEFT FLANK -> CENTER!
      const triplet = [
        { lbl: 'СПРАВА!', ox: 0.055, col: '#ffd43b', deg: -165 },
        { lbl: 'СЛЕВА!',  ox: -0.055, col: '#ff6eb4', deg: 15 },
        { lbl: 'ЦЕНТР!!', ox: 0, col: '#5ce1ff', deg: -90 }
      ];
      for (const hit of triplet) {
        fx.speedLines = 0.28;
        await fx.wait(160);
        this.sfx.slam(false); await fx.hitstop(95, 'jojo'); fx.rgbSplit(150);
        fx.spawnSlash(tFx + hit.ox, airY, hit.deg * Math.PI / 180, hit.col, 165);
        fx.spawnRing(tFx + hit.ox, airY, 175, hit.col, 12, 0.44);
        fx.spawnSparks(tFx + hit.ox, airY, 30, 420, ['#fff', hit.col, '#ffd43b']);
        fx.showCallout(hit.lbl, tFx + hit.ox, Math.max(0.08, airY - 0.14), hit.col, 480);
        fx.shake = 26;
        await fx.wait(280);
      }

      // 5. Victim plummets flat onto board! King drops straight above it!
      if (vEl) { vEl.style.transition = 'transform 0.28s ease-in'; vEl.style.transform = 'translateY(10%) scale(1.24, 0.56)'; }
      fx.tsActor.style.transition = 'transform 0.28s ease-in'; fx.tsActor.style.transform = 'translate(0%, -68%) scale(1.06)';
      await fx.wait(280);
      this.sfx.slam(false); fx.addBoardTilt(tFx, tFy, 1.3); fx.spawnSmoke(tFx, tFy, 22, 65, 1.0); fx.shake = 22;

      // 6. Ground pounding barrage + Final Colossal Infinite Spin Explosion!
      fx.speedLines = 1.0; fx.speedColor = '#ffd43b';
      for (let i = 0; i < 14; i++) {
        const a = document.createElement('div'); a.className = 'tusk-arm'; a.innerHTML = TUSK_ARM_SVG;
        a.style.left = `${(tFx + (Math.random() - 0.5) * 0.05) * 100}%`; a.style.top = `${tFy * 100}%`;
        a.style.transform = `translate(-90.5%,-50%) rotate(${82 + (Math.random() - 0.5) * 28}deg)`; fx.aLayer.appendChild(a); setTimeout(() => a.remove(), 220);
        this.sfx.oraPunch(i); fx.spawnSparks(tFx, tFy, 10, 340, ['#ffd43b', '#ff6eb4', '#5ce1ff', '#fff']); fx.shake = 12; await fx.wait(62);
      }
      this.sfx.slam(true); fx.tsActor.style.opacity = '0'; fx.speedLines = 0;
      await fx.spawnCinemaExplosion(tFx, tFy, { palette: 'tusk', scale: 1.4, implosion: true });
      fx.showCallout('ORA!! CHUMIMIN~!', tFx, Math.max(0.1, tFy - 0.2), '#ffd43b', 1100);
      onKill();
      await fx.wait(560); fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 420); document.body.classList.remove('cine');
    }
  }

  /* =====================================================================
     4. MAIN APP CONTROLLER (ELO 100–3200, Eval Bar, Accuracy %, Counter-Dodge!)
     ===================================================================== */
  class App {
    constructor() {
      this.engine = new ChessEngine(); this.sfx = new SFX(); this.fx = new FXCore(this.sfx);
      this.dio = new StandDIO(this.fx, this.sfx);
      this.sp = new StandSP(this.fx, this.sfx);
      this.kc = new StandKC(this.fx, this.sfx);
      this.kq = new StandKQ(this.fx, this.sfx);
      this.tusk = new StandTusk(this.fx, this.sfx, this.sp);

      this.flipped = false; this.mode = 'pvp'; this.botElo = 1400; this.inf = true; this.botSk = true;
      this.chars = { w: 'tusk', b: 'dio' }; this.demoIdx = 0; this.kqMenuOpen = false;
      this.selected = null; this.legals = []; this.marks = new Set();
      this.targetMode = null; this.hoverV = null; this.drag = null; this.anim = false; this.botTimer = null;
      this.clocks = { w: 600, b: 600 }; this.clockOn = false;
      this.rrImgUrl = null; this.spImgUrl = null; this._pickingSlot = null;
      this._counterResolve = null;

      this.$board = document.getElementById('board'); this.$pieces = document.getElementById('pieces-layer');
      this.$knives = document.getElementById('knives-layer'); this.$tOv = document.getElementById('target-overlay');
      this.$tBox = document.getElementById('target-box'); this.$promo = document.getElementById('promo');
      this.$skillsBox = document.getElementById('skills-box');
      this.$epiSvg = document.getElementById('epitaph-arrow-layer'); this.$shaSvg = document.getElementById('sha-laser-layer');
      this.$moves = document.getElementById('moves-list'); this.$empty = document.getElementById('empty-moves');
      this.$scroll = document.getElementById('moves-scroll'); this.$modal = document.getElementById('modal');
      this.$toast = document.getElementById('toast'); this.$evalBadge = document.getElementById('eval-badge-layer');

      this.buildSquares(); this.buildSFXSlotsUI(); this.bindEvents(); this.restoreAssets(); this.render();
      setInterval(() => this.tickClock(), 100);
      setInterval(() => {
        if (this.anim || this.engine.gameOver) return;
        ['w', 'b'].forEach(col => {
          const kp = this.engine.findKing(col); if (!kp) return;
          const v = this.toV(kp.r, kp.c), ch = this.chars[col];
          const cols = ch === 'dio' ? ['#ffe070', '#ffaa1a'] : (ch === 'kc' ? ['#ff1e56', '#47e69b'] : (ch === 'tusk' ? ['#ff6eb4', '#5ce1ff', '#ffd43b'] : (ch === 'kq' ? ['#ff78c8', '#ffd43b'] : ['#d29cff', '#78ecff'])));
          if (Math.random() < 0.65) this.fx.spawnSparks((v.vc + 0.5) / 8, (v.vr + 0.5) / 8 + 0.02, 1, 58, cols);
        });
      }, 360);
    }

    toast(m) { this.$toast.textContent = m; this.$toast.classList.add('show'); clearTimeout(this._tt); this._tt = setTimeout(() => this.$toast.classList.remove('show'), 3100); }
    buildSquares() { this.$board.innerHTML = ''; this.sqEls = []; for (let i = 0; i < 64; i++) { const d = document.createElement('div'); d.className = 'sq'; d.dataset.vr = Math.floor(i / 8); d.dataset.vc = i % 8; this.$board.appendChild(d); this.sqEls.push(d); } }
    buildSFXSlotsUI() {
      const list = document.getElementById('sfx-slots-list');
      list.innerHTML = ANIME_SFX_SLOTS.map(s => `<div class="sfx-row" id="sfxrow-${s.key}"><span class="sfx-lbl">${s.label}</span><button class="mbtn" data-play="${s.key}">▶</button><button class="mbtn gold" data-pick="${s.key}">MP3</button><button class="mbtn del" data-del="${s.key}" disabled>✕</button></div>`).join('');
      list.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { this._pickingSlot = b.dataset.pick; document.getElementById('sfx-slot-input').click(); });
      list.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { this.sfx.unlock(); if (!this.sfx.playClip(b.dataset.play)) this.toast(`Нет MP3 для ${b.dataset.play}`); });
      list.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { this.sfx.clearClip(b.dataset.del); await DB.del(`sfx_${b.dataset.del}`); this.refreshSFXSlotUI(b.dataset.del); });
    }
    refreshSFXSlotUI(k) { const h = !!this.sfx.clips[k], r = document.getElementById(`sfxrow-${k}`); if (!r) return; r.classList.toggle('has', h); r.querySelector('[data-del]').disabled = !h; }

    async restoreAssets() {
      document.getElementById('rr-prev').innerHTML = USER_ROLLER_SVG; document.getElementById('sp-prev').innerHTML = SP_ORA_ARM_SVG;
      const si = await DB.get('rr_img'); if (si?.blob) this.applyImg('rr', si.blob, si.name, false);
      const sp = await DB.get('sp_img'); if (sp?.blob) this.applyImg('sp', sp.blob, sp.name, false);
      for (const s of ANIME_SFX_SLOTS) { const sv = await DB.get(`sfx_${s.key}`); if (sv?.blob) { this.sfx.setClip(s.key, sv.blob, sv.name, true); this.refreshSFXSlotUI(s.key); } }
    }
    async applyImg(k, b, n, sv = true) {
      if (k === 'rr') { if (this.rrImgUrl) URL.revokeObjectURL(this.rrImgUrl); this.rrImgUrl = URL.createObjectURL(b); const h = `<img src="${this.rrImgUrl}"/>`; this.fx.setRollerMarkup(h); document.getElementById('rr-prev').innerHTML = h; document.getElementById('rr-img-status').textContent = n.slice(0, 14); document.getElementById('btn-rr-img-reset').disabled = false; if (sv) await DB.put('rr_img', { blob: b, name: n }); }
      else { if (this.spImgUrl) URL.revokeObjectURL(this.spImgUrl); this.spImgUrl = URL.createObjectURL(b); const h = `<img src="${this.spImgUrl}"/>`; this.fx.setArmMarkup(h); document.getElementById('sp-prev').innerHTML = h; document.getElementById('sp-img-status').textContent = n.slice(0, 14); document.getElementById('btn-sp-img-reset').disabled = false; if (sv) await DB.put('sp_img', { blob: b, name: n }); }
    }

    // ★ BALANCE: REAL-TIME COUNTER-DODGE / INTERCEPT WINDOW (LOCKS ENEMY SKILL 7 TURNS!) ★
    async promptCounter(attackerCol, skillKey, label) {
      const def = attackerCol === 'w' ? 'b' : 'w';
      const defChar = this.chars[def];
      const valid = defChar === 'dio' || defChar === 'sp' || defChar === 'kc' || (defChar === 'tusk' && this.engine.tusk[def].act >= 3);
      if (!valid) return false;
      // vs Bot: high-ELO Bot may intercept player's ultimate!
      if (this.mode === 'bot' && def === 'b') {
        const chance = Math.min(0.65, Math.max(0.05, (this.botElo - 900) / 3600));
        if (Math.random() < chance) {
          this.sfx.counterParry(); this.fx.flashScreen('#ffebf0', 0.65, 220); this.fx.shake = 18;
          this.fx.showCallout('БОТ ПЕРЕХВАТИЛ! (БЛОК 7)', 0.5, 0.24, '#ff4767', 1300);
          this.engine.lockSkill(attackerCol, skillKey, 7);
          this.engine.pushSkillLog(`🛡️ Перехват! ${label} блок на 7 х.`, 'kc');
          await this.wait(650); return true;
        }
        return false;
      }
      // PvP or Bot attacking Player -> Interactive 1.35s Intercept Window!
      const box = document.getElementById('counter-prompt'), bar = document.getElementById('cp-bar');
      document.getElementById('cp-sub').textContent = `${attackerCol === 'w' ? 'Белые' : 'Чёрные'}: ${label}`;
      box.classList.add('show'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)';
      void bar.offsetWidth; bar.style.transition = 'transform 1.35s linear'; bar.style.transform = 'scaleX(0)';
      const triggered = await new Promise(res => {
        let done = false;
        const finish = (v) => { if (done) return; done = true; this._counterResolve = null; clearTimeout(tm); box.classList.remove('show'); res(v); };
        this._counterResolve = () => finish(true);
        const tm = setTimeout(() => finish(false), 1350);
      });
      if (triggered) {
        this.sfx.counterParry(); this.fx.flashScreen('#d9f5ff', 0.72, 240); this.fx.rgbSplit(160); this.fx.shake = 20;
        this.fx.showCallout('ПЕРЕХВАТ! БЛОК 7 Х.', 0.5, 0.22, '#ffd43b', 1300);
        this.engine.lockSkill(attackerCol, skillKey, 7);
        this.engine.pushSkillLog(`🛡️ ПЕРЕХВАТ! ${label} блок 7 х.`, 'sp');
        await this.wait(520); this.render(); return true;
      }
      return false;
    }

    eloLabel(v) { return v < 500 ? 'Новичок' : v < 1000 ? 'Любитель' : v < 1600 ? 'Клубный' : v < 2100 ? 'Сильный' : v < 2600 ? 'Мастер' : v < 3000 ? 'Гроссмейстер' : 'Стокфиш-Бог'; }

    bindEvents() {
      ['pointerdown', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => this.sfx.unlock(), { passive: true }));
      document.getElementById('btn-counter-now').onclick = () => { if (this._counterResolve) this._counterResolve(); };
      document.querySelectorAll('.tab-btn').forEach(b => b.onclick = () => { document.querySelectorAll('.tab-btn').forEach(x => x.classList.toggle('active', x === b)); document.getElementById('pane-game').classList.toggle('active', b.dataset.tab === 'game'); document.getElementById('pane-studio').classList.toggle('active', b.dataset.tab === 'studio'); });
      document.getElementById('elo-slider').oninput = e => { this.botElo = +e.target.value; document.getElementById('elo-val').textContent = this.botElo; document.getElementById('elo-lbl').textContent = `(${this.eloLabel(this.botElo)})`; };
      document.getElementById('sfx-slot-input').onchange = async e => { const f = e.target.files?.[0]; if (!f || !this._pickingSlot) return; this.sfx.setClip(this._pickingSlot, f, f.name, true); await DB.put(`sfx_${this._pickingSlot}`, { blob: f, name: f.name }); this.refreshSFXSlotUI(this._pickingSlot); this.toast(`🎧 Звук "${this._pickingSlot}" сохранён!`); e.target.value = ''; };
      document.getElementById('btn-rr-img').onclick = () => document.getElementById('rr-img-input').click();
      document.getElementById('rr-img-input').onchange = e => { if (e.target.files?.[0]) this.applyImg('rr', e.target.files[0], e.target.files[0].name); };
      document.getElementById('btn-rr-img-reset').onclick = async () => { await DB.del('rr_img'); this.fx.setRollerMarkup(USER_ROLLER_SVG); document.getElementById('rr-prev').innerHTML = USER_ROLLER_SVG; document.getElementById('btn-rr-img-reset').disabled = true; };
      document.getElementById('btn-sp-img').onclick = () => document.getElementById('sp-img-input').click();
      document.getElementById('sp-img-input').onchange = e => { if (e.target.files?.[0]) this.applyImg('sp', e.target.files[0], e.target.files[0].name); };
      document.getElementById('btn-sp-img-reset').onclick = async () => { await DB.del('sp_img'); this.fx.setArmMarkup(SP_ORA_ARM_SVG); document.getElementById('sp-prev').innerHTML = SP_ORA_ARM_SVG; document.getElementById('btn-sp-img-reset').disabled = true; };
      document.getElementById('vol-slider').oninput = e => { this.sfx.setVol(+e.target.value); document.getElementById('vol-val').textContent = Math.round(this.sfx.vol * 100) + '%'; };
      document.getElementById('btn-skip').onclick = () => { this.fx.aborted = true; this.sfx.stopAllClips(); };
      document.getElementById('mode-pvp').onclick = () => this.setMode('pvp');
      document.getElementById('mode-bot').onclick = () => this.setMode('bot');
      document.getElementById('sel-char-w').onchange = e => { this.chars.w = e.target.value; this.kqMenuOpen = false; this.setTarget(null); this.render(); };
      document.getElementById('sel-char-b').onchange = e => { this.chars.b = e.target.value; this.kqMenuOpen = false; this.setTarget(null); this.render(); };
      document.getElementById('chk-inf').onchange = e => { this.inf = e.target.checked; this.renderSkills(); };
      document.getElementById('chk-bot-sk').onchange = e => { this.botSk = e.target.checked; };

      document.getElementById('btn-demo').onclick = () => {
        if (this.anim) return; this.sfx.stopAllClips(); this.fx.resetAll(); this.kqMenuOpen = false;
        const p = this.demoIdx; this.demoIdx = (this.demoIdx + 1) % 5; this.engine.loadDemo(p);
        if (p === 0) { this.chars = { w: 'tusk', b: 'dio' }; this.toast('💅 1/5 Tusk: Забери Святой труп на f4 или стреляй [1]/[2]! Конь рядом для ACT 4!'); }
        else if (p === 1) { this.chars = { w: 'kq', b: 'dio' }; this.toast('💣 2/5 Killer Queen: Новая рука + печать метки + сажа взрывов!'); }
        else if (p === 2) { this.chars = { w: 'kq', b: 'dio' }; this.toast('🐱 3/5 Stray Cat: Мощный пузырь [2] — 1 длинный плавный звук и мина 3×1!'); }
        else if (p === 3) { this.chars = { w: 'kc', b: 'dio' }; this.toast('👁 4/5 King Crimson: Настоящие 3D-многоугольники Voronoi!'); }
        else { this.chars = { w: 'sp', b: 'dio' }; this.toast('⭐ 5/5 Star Platinum vs DIO!'); }
        document.getElementById('sel-char-w').value = this.chars.w; document.getElementById('sel-char-b').value = this.chars.b;
        this.selected = null; this.legals = []; this.setTarget(null); this.$modal.classList.remove('open'); this.render();
      };

      document.getElementById('btn-flip').onclick = () => { this.flipped = !this.flipped; this.render(); };
      document.getElementById('btn-undo').onclick = () => this.undo();
      document.getElementById('btn-new').onclick = () => this.newGame();
      document.getElementById('btn-rematch').onclick = () => this.newGame();
      document.getElementById('btn-view').onclick = () => this.$modal.classList.remove('open');
      const bs = document.getElementById('btn-sound');
      bs.onclick = () => { this.sfx.on = !this.sfx.on; if (!this.sfx.on) this.sfx.stopAllClips(); bs.classList.toggle('off', !this.sfx.on); bs.textContent = this.sfx.on ? '🔊' : '🔇'; };

      addEventListener('keydown', e => {
        if (e.code === 'Space' && this._counterResolve) { e.preventDefault(); this._counterResolve(); return; }
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
        if (e.key === 'Escape') { if (this.targetMode) this.setTarget(null); else if (this.kqMenuOpen) { this.kqMenuOpen = false; this.renderSkills(); } }
        else if (/[fFаА]/.test(e.key) && !this.anim) { this.flipped = !this.flipped; this.render(); }
        else if (/[zZяЯ]/.test(e.key) && !this.anim) this.undo();
      });

      this.$board.oncontextmenu = e => { e.preventDefault(); if (this.anim || this.targetMode) return; const sq = this.c2b(e.clientX, e.clientY); if (!sq) return; const k = `${sq.r},${sq.c}`; if (this.marks.has(k)) this.marks.delete(k); else this.marks.add(k); this.renderSquares(); };
      this.$board.onpointerdown = e => this.onDown(e); addEventListener('pointermove', e => this.onMove(e)); addEventListener('pointerup', e => this.onUp(e));
      this.$tOv.onpointermove = e => this.onTMove(e); this.$tOv.onpointerleave = () => { this.$tBox.style.display = 'none'; }; this.$tOv.onpointerdown = e => this.onTClick(e);
    }

    toV(r, c) { return { vr: this.flipped ? 7 - r : r, vc: this.flipped ? 7 - c : c }; }
    toB(vr, vc) { return { r: this.flipped ? 7 - vr : vr, c: this.flipped ? 7 - vc : vc }; }
    c2b(cx, cy) { const r = this.$board.getBoundingClientRect(), fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height; return (fx < 0 || fx >= 1 || fy < 0 || fy >= 1) ? null : this.toB(Math.floor(fy * 8), Math.floor(fx * 8)); }
    setMode(m) { this.mode = m; document.getElementById('mode-pvp').classList.toggle('active', m === 'pvp'); document.getElementById('mode-bot').classList.toggle('active', m === 'bot'); document.getElementById('elo-row').classList.toggle('show', m === 'bot'); this.newGame(); }
    newGame() { if (this.botTimer) clearTimeout(this.botTimer); if (this.anim) return; this.sfx.stopAllClips(); this.engine.reset(); this.fx.resetAll(); this.$evalBadge.innerHTML = ''; this.kqMenuOpen = false; this.selected = null; this.legals = []; this.marks.clear(); this.setTarget(null); this.$promo.classList.remove('open'); this.$modal.classList.remove('open'); this.clocks = { w: 600, b: 600 }; this.clockOn = false; this.render(); }
    undo() { if (this.anim) return; if (this.botTimer) clearTimeout(this.botTimer); this.setTarget(null); this.kqMenuOpen = false; this.$modal.classList.remove('open'); const n = this.mode === 'bot' && this.engine.turn === 'w' && this.engine.snapshots.length >= 2 ? 2 : 1; for (let i = 0; i < n; i++) this.engine.undo(); const inTS = !!this.engine.timeStop; document.body.classList.toggle('time-stopped', inTS); this.fx.setAmbientTS(inTS); if (inTS) this.fx.startClockTicking(850, true); else this.fx.stopClockTicking(); this.selected = null; this.legals = []; this.render(); }

    // Checks lockouts even in ∞ mode (7-turn penalty from Counter-Dodge!)
    canSkill(type, col = this.engine.turn) {
      if (this.engine.gameOver || this.anim || (this.mode === 'bot' && col === 'b')) return false;
      const cd = this.engine.cooldowns[col][type] || 0;
      if (cd >= 7) return false; // hard-locked by Counter-Dodge even in ∞ mode!
      const ok = this.inf || (this.engine.charges[col][type] > 0 && cd === 0);
      if (type === 'ts' && this.engine.timeStop) return this.engine.timeStop.owner === col;
      if (type === 'kn') return ok && this.engine.getKnifeTargets(col).length > 0;
      if (type === 'ora') return ok && this.engine.getOraTargets(col).length > 0;
      if (type === 'sf') return ok && this.engine.getStarFingerTargets(col).length > 0;
      if (type === 'ep') return ok && (!this.engine.epitaph || this.engine.epitaph.mode === 'pvp_armed') && !this.engine.timeStop && !this.engine.erasedTime;
      if (type === 'te') return ok && !this.engine.erasedTime && !this.engine.timeStop;
      if (type === 'sk') return ok && this.engine.getTimeSkipTargets(col).length > 0 && !this.engine.timeStop;
      if (type === 'bl') return !!this.engine.erasedTime && this.engine.erasedTime.owner === col && this.engine.getBloodTargets(col).length > 0;
      if (type === 'cc') return ok && this.engine.getCrimsonChopTargets(col).length > 0 && !this.engine.erasedTime;
      if (type === 'kq_coin') return ok && !this.engine.kqCoin && this.engine.getKQCoinTargets(col).length > 0;
      if (type === 'kq_sha') return ok && !this.engine.kqSha;
      if (type === 'kq_mark') return ok && !this.engine.kqMark && this.engine.getKQMarkTargets(col).length > 0;
      if (type === 'sc_bub') return ok && !this.engine.kqBubble;
      if (type === 'tk_nail') return ok && this.engine.getTuskNailTargets(col).length > 0;
      if (type === 'tk_drill') return ok && this.engine.getTuskDrillTargets(col).length > 0;
      if (type === 'tk_hole') return ok && (this.engine.tusk[col].holePos ? this.engine.getTuskHoleExitTargets(col).length > 0 : this.engine.getTuskHoleCreateTargets(col).length > 0);
      if (type === 'tk_ult') return ok && this.engine.getTuskUltTargets(col).length > 0;
      if (type === 'tk_chum') return ok && this.engine.getTuskDrillTargets(col).length > 0;
      return ok;
    }

    toggleTarget(mode) { if (this.targetMode === mode) { this.setTarget(null); return; } const m = { knife:'kn', roller:'rr', sf:'sf', ora:'ora', kc_skip:'sk', kc_blood:'bl', kc_chop:'cc', kq_coin:'kq_coin', kq_mark:'kq_mark', sc_bub:'sc_bub', sc_heavy:'sc_heavy', tk_nail:'tk_nail', tk_drill:'tk_drill', tk_hole:'tk_hole', tk_exit:'tk_hole', tk_ult:'tk_ult', tk_chum:'tk_chum' }; if (mode === 'tk_exit' || this.canSkill(m[mode])) this.setTarget(mode); else this.toast('Скилл недоступен (КД / блок / нет цели)!'); }
    setTarget(m) { this.targetMode = m; this.$tOv.classList.toggle('active', !!m); this.$tOv.classList.toggle('cross', m && m !== 'roller'); this.$tBox.style.display = 'none'; if (m) { this.selected = null; this.legals = []; } this.renderSquares(); this.renderSkills(); }

    showEvalBadge(meta, r, c) {
      const v = this.toV(r, c);
      this.$evalBadge.innerHTML = `<div class="board-q-badge" style="left:${(v.vc + 0.85) * 12.5}%;top:${(v.vr + 0.15) * 12.5}%;background:${meta.color};">${meta.icon}</div>`;
      document.getElementById('ev-dot').textContent = meta.icon;
      document.getElementById('ev-dot').style.background = meta.color;
      document.getElementById('ev-text').textContent = this.engine.lastEvalBadge?.text || meta.label;
    }

    /* === SKILL DISPATCH === */
    async onTimeStopClick() {
      if (this.anim || this.engine.gameOver) return; this.setTarget(null);
      if (this.engine.timeStop) { await this.resumeTimeStop(); return; }
      if (!this.canSkill('ts')) return;
      const att = this.engine.turn;
      if (await this.promptCounter(att, 'ts', 'ZA WARUDO!')) return;
      const kp = this.engine.findKing(att), kEl = kp ? this.$pieces.querySelector(`.piece[data-r="${kp.r}"][data-c="${kp.c}"]`) : null;
      this.anim = true; this.clockOn = false; this.engine.startTimeStop(this.inf); this.renderSkills();
      await this.dio.playZaWarudo(att, this.toV(kp.r, kp.c), kEl); this.anim = false; this.render();
    }
    async resumeTimeStop() {
      if (!this.engine.timeStop) return; this.anim = true; this.fx.stopClockTicking();
      const owner = this.engine.timeStop.owner; this.sfx.timeResume(); this.fx.setAmbientTS(false); this.fx.releaseFrozenShards();
      const frozen = this.engine.knives.filter(k => k.frozen), evs = frozen.map(k => ({ id: k.id, r: k.r, c: k.c, owner: k.owner, hit: !!this.engine.board[k.r][k.c], ...this.toV(k.r, k.c) }));
      this.engine.timeStop = null; document.body.classList.remove('time-stopped'); this.fx.menaces.forEach(m => m.classList.remove('on'));
      if (evs.length) await this.dio.playKnifeTrigger(evs, ev => { this.engine.destroyPieceAt(ev.r, ev.c, ev.owner); this.renderPieces(); });
      this.engine.knives = this.engine.knives.filter(k => !k.frozen); this.engine.advanceTurn(owner); this.engine.finalizeTurnCheck();
      this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); }
    }
    async executeKnives(tr, tc) { const att = this.engine.turn, kp = this.engine.findKing(att); if (!kp) return; this.anim = true; this.clockOn = false; const pre = this.engine.evalBoard(), isF = !!(this.engine.timeStop && this.engine.timeStop.owner === att); let res = null; await this.dio.playKnifeThrow(this.toV(kp.r, kp.c), this.toV(tr, tc), isF, () => { res = this.engine.addKnives(tr, tc, this.inf); this.renderKnives(); }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard() + (att === 'w' ? 95 : -95), tr, tc, 'Ножи', { isSkill: true }), tr, tc); this.anim = false; this.render(); if (res?.endTS) { await this.wait(260); await this.resumeTimeStop(); } else if (!isF) { this.clockOn = true; this.maybeBot(); } }
    async runRR(rTL, cTL) {
      const att = this.engine.turn; if (await this.promptCounter(att, 'rr', 'ROAD ROLLER DA!')) return;
      this.anim = true; this.clockOn = false; const pre = this.engine.evalBoard(), kp = this.engine.findKing(att), kEl = kp ? this.$pieces.querySelector(`.piece[data-r="${kp.r}"][data-c="${kp.c}"]`) : null, victims = [];
      for (let dr = 0; dr < 2; dr++) for (let dc = 0; dc < 2; dc++) { const p = this.engine.board[rTL + dr][cTL + dc]; if (!p || p.type === 'K') continue; const el = this.$pieces.querySelector(`.piece[data-r="${rTL + dr}"][data-c="${cTL + dc}"]`); if (el) victims.push(el); }
      const p1 = this.toV(rTL, cTL), p2 = this.toV(rTL + 1, cTL + 1);
      await this.dio.playRoadRoller({ attacker: att, kingEl: kEl, targetV: { vrMin: Math.min(p1.vr, p2.vr), vcMin: Math.min(p1.vc, p2.vc) }, targetC: { r: rTL + 0.5, c: cTL + 0.5 }, victimEls: victims, onDestroy: () => { const r = this.engine.applyRR(rTL, cTL, this.inf); this.renderPieces(); this.renderKnives(); return r; } });
      this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), rTL, cTL, 'Road Roller', { isSkill: true }), rTL, cTL);
      this.engine.finalizeTurnCheck(); this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); }
    }
    async executeStarFinger(tr, tc) { const att = this.engine.turn; if (await this.promptCounter(att, 'sf', 'STAR FINGER!')) return; const pre = this.engine.evalBoard(), kp = this.engine.findKing(att); this.anim = true; this.clockOn = false; await this.sp.playStarFinger(this.toV(kp.r, kp.c), this.toV(tr, tc), () => { this.engine.applyStarFinger(tr, tc, this.inf); this.renderPieces(); }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), tr, tc, 'Star Finger', { isSkill: true }), tr, tc); this.engine.finalizeTurnCheck(); this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); } }
    async onInhaleClick() { if (this.anim || !this.canSkill('inh')) return; const att = this.engine.turn, pre = this.engine.evalBoard(), { kill, pull, k } = this.engine.computeInhale(att); if (!k) return; const acc = this.engine.planInhalePulls(kill, pull), kEl = this.$pieces.querySelector(`.piece[data-r="${k.r}"][data-c="${k.c}"]`); this.anim = true; this.clockOn = false; await this.sp.playInhale(kEl, this.toV(k.r, k.c), kill.map(x => ({ ...x, ...this.toV(x.r, x.c) })), acc.map(m => { const fr = this.toV(m.r, m.c), to = this.toV(m.toR, m.toC); return { ...m, vr: fr.vr, vc: fr.vc, toVR: to.vr, toVC: to.vc }; }), it => { const el = this.$pieces.querySelector(`.piece[data-r="${it.r}"][data-c="${it.c}"]`); if (el) el.classList.add('drained'); }, () => { this.engine.commitInhale(kill, acc, this.inf); this.renderPieces(); }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), k.r, k.c, 'Вдыхание душ', { isSkill: true }), k.r, k.c); this.engine.finalizeTurnCheck(); this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); } }
    async executeOraOra(tr, tc) { const att = this.engine.turn, pre = this.engine.evalBoard(), kp = this.engine.findKing(att); this.anim = true; this.clockOn = false; await this.sp.playOraOra(this.toV(kp.r, kp.c), { ...this.toV(tr, tc), r: tr, c: tc }, () => { this.engine.applyOraOra(tr, tc, this.inf); this.renderPieces(); }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), tr, tc, 'ORA ORA', { isSkill: true }), tr, tc); this.engine.finalizeTurnCheck(); this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); } }
    async onEpitaphClick() { if (!this.canSkill('ep')) return; this.setTarget(null); const col = this.engine.turn, opp = col === 'w' ? 'b' : 'w'; this.engine.snapshots.push(this.engine.clone()); if (!this.inf) { this.engine.charges[col].ep--; this.engine.cooldowns[col].ep = 5; } if (this.mode === 'bot' && col === 'w') { const pred = this.engine.pickBotMove('b', this.botElo); if (!pred) return; const p = this.engine.board[pred.from[0]][pred.from[1]], san = this.engine.formatSAN(pred); this.anim = true; await this.kc.playEpitaphVision(p.color, p.type, this.toV(pred.from[0], pred.from[1]), this.toV(pred.to[0], pred.to[1]), san, false); this.engine.epitaph = { owner: 'w', mode: 'bot', move: pred, san }; this.anim = false; this.render(); } else { this.engine.epitaph = { owner: col, mode: 'pvp_armed' }; this.engine.turn = opp; this.render(); } }
    async onErasedTimeClick() { if (!this.canSkill('te')) return; const col = this.engine.turn, kp = this.engine.findKing(col); this.anim = true; this.clockOn = false; this.engine.startErasedTime(col, this.inf, false); this.render(); await this.kc.playErasedTimeStart(this.toV(kp.r, kp.c), false); this.anim = false; this.render(); }
    async finishErasedTime() { if (!this.engine.erasedTime) return; const et = this.engine.erasedTime, v = et.victim, vV = v ? { ...this.toV(v.r, v.c), r: v.r, c: v.c } : null; this.anim = true; await this.kc.playStomachPierce(et.owner, vV, true, () => { this.engine.finishErasedTimeExecution(v); this.renderPieces(); }); this.engine.finalizeTurnCheck(); this.anim = false; this.render(); if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else { this.clockOn = true; this.maybeBot(); } }
    async executeTimeSkip(tr, tc) { const kp = this.engine.findKing(this.engine.turn); this.anim = true; let res = {}; await this.kc.playTimeSkip(this.engine.turn, this.toV(kp.r, kp.c), this.toV(tr, tc), !!this.engine.erasedTime, () => { res = this.engine.applyTimeSkip(tr, tc, this.inf); this.renderPieces(); }); this.anim = false; if (res.endET) await this.finishErasedTime(); else { this.render(); this.maybeBot(); } }
    async executeBloodInEyes(tr, tc) { const kp = this.engine.findKing(this.engine.turn); this.anim = true; let r = {}; await this.kc.playBloodInEyes(this.toV(kp.r, kp.c), this.toV(tr, tc), () => { r = this.engine.applyBloodInEyes(tr, tc); this.renderPieces(); }); this.anim = false; if (r.endET) await this.finishErasedTime(); else this.render(); }
    async executeCrimsonChop(tr, tc) { const att = this.engine.turn, pre = this.engine.evalBoard(); this.anim = true; await this.kc.playStomachPierce(att, { ...this.toV(tr, tc), r: tr, c: tc }, false, () => { this.engine.applyCrimsonChop(tr, tc, this.inf); this.renderPieces(); }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), tr, tc, 'Алый разрез', { isSkill: true }), tr, tc); this.anim = false; this.render(); this.maybeBot(); }
    onKQSwapClick() { const c = this.engine.turn; this.engine.kqMode[c] = this.engine.kqMode[c] === 'sc' ? 'kq' : 'sc'; this.sfx.bubbleLaunch(); this.setTarget(null); this.kqMenuOpen = false; this.render(); }
    async onSHAClick() { if (!this.canSkill('kq_sha')) return; const sha = this.engine.summonSHA(this.inf); if (!sha) { this.toast('Нет клетки рядом с королём!'); return; } this.sfx.shaRoll(); this.fx.playCutIn('SHEER HEART ATTACK', 'КОТЧИ ВО МИРО!', 'linear-gradient(90deg,#1a2238,#b8860b,#1a2238)', 980); this.render(); this.maybeBot(); }
    async executeKQCoinPlant(tr, tc) { const kp = this.engine.findKing(this.engine.turn); this.anim = true; await this.kq.playCoinToss(this.toV(kp.r, kp.c), this.toV(tr, tc), () => this.engine.plantKQCoin(tr, tc, this.inf)); this.anim = false; this.render(); this.maybeBot(); }
    async executeKQMarkPlant(tr, tc) { const kp = this.engine.findKing(this.engine.turn); this.anim = true; await this.kq.playMarkTouch(this.toV(kp.r, kp.c), this.toV(tr, tc), () => this.engine.plantKQMark(tr, tc, this.inf)); this.anim = false; this.render(); this.maybeBot(); }
    async executeKQDetonate(kind) { this.kqMenuOpen = false; const att = this.engine.turn, pre = this.engine.evalBoard(); this.anim = true; await this.kq.playDetonate(kind, () => { const r = this.engine.detonateDetonator(kind, this.inf); this.renderPieces(); return r; }); this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), 3, 3, 'Взрыв KQ', { isSkill: true }), 3, 3); this.anim = false; this.render(); this.maybeBot(); }
    async executeSCBubble(dr, dc) { const info = this.engine.launchSCBubble(dr, dc, this.inf); if (!info) return; this.anim = true; await this.kq.playBubbleTravel(this.toV(info.from.r, info.from.c), this.toV(info.to.r, info.to.c)); this.renderPieces(); if (info.autoPop) { const pr = this.engine.popBubble1Tile(); if (pr) await this.kq.playBubbleExplode1(this.toV(pr.r, pr.c), pr.killed, pr.shield); } this.anim = false; this.render(); this.maybeBot(); }
    async executeSCHeavyBubble(dr, dc) { const info = this.engine.launchSCHeavyBubble(dr, dc, this.inf); if (!info) { this.toast('Нет направления!'); return; } this.anim = true; await this.kq.playHeavyBubbleFlight(this.toV(info.from.r, info.from.c), this.toV(info.to.r, info.to.c)); this.anim = false; this.render(); this.maybeBot(); }

    /* === TUSK ACT 1→4 ACTIONS === */
    async executeTuskNail(tr, tc) { const att = this.engine.turn, kp = this.engine.findKing(att), act = this.engine.tusk[att].act; this.anim = true; await this.tusk.playNailShot(this.toV(kp.r, kp.c), this.toV(tr, tc), act, () => this.engine.addTuskNail(tr, tc, this.inf)); this.anim = false; this.render(); this.maybeBot(); }
    async executeTuskDrill(tr, tc) { const att = this.engine.turn, kp = this.engine.findKing(att); this.anim = true; await this.tusk.playDrill(this.toV(kp.r, kp.c), this.toV(tr, tc), () => this.engine.applyTuskDrill(tr, tc, this.inf)); this.anim = false; this.render(); this.maybeBot(); }
    async executeTuskHoleEnter(tr, tc) { const att = this.engine.turn, kp = this.engine.findKing(att); this.anim = true; await this.tusk.playWormhole(this.toV(kp.r, kp.c), true, () => this.engine.enterTuskHole(tr, tc, this.inf)); this.anim = false; this.render(); this.maybeBot(); }
    async executeTuskHoleExit(tr, tc) { this.anim = true; await this.tusk.playWormhole(this.toV(tr, tc), false, () => this.engine.exitTuskHole(tr, tc)); this.anim = false; this.render(); this.maybeBot(); }
    async onTuskEvolve(nextAct) {
      const att = this.engine.turn, kp = this.engine.findKing(att); if (!kp) return;
      this.anim = true; this.engine.evolveTusk(att, nextAct);
      await this.tusk.playAwakening(this.toV(kp.r, kp.c), nextAct);
      this.anim = false; this.render();
    }
    async executeTuskUlt(tr, tc, isChum = false) {
      const att = this.engine.turn, skKey = isChum ? 'tk_chum' : 'tk_ult';
      if (await this.promptCounter(att, skKey, isChum ? 'CHUMIMIN~!' : 'TUSK ACT 3!')) return;
      const kp = this.engine.findKing(att), pre = this.engine.evalBoard(); this.anim = true;
      if (isChum) await this.tusk.playAct4Chumimin(att, this.toV(kp.r, kp.c), { ...this.toV(tr, tc), r: tr, c: tc }, () => this.engine.applyTuskUlt(tr, tc, this.inf, true));
      else await this.tusk.playAct3Cinema(this.toV(kp.r, kp.c), { ...this.toV(tr, tc), r: tr, c: tc }, () => this.engine.applyTuskUlt(tr, tc, this.inf, false));
      this.showEvalBadge(this.engine.recordEval(att, pre, this.engine.evalBoard(), tr, tc, isChum ? 'CHUMIMIN~!' : 'Tusk ACT 3', { brilliant: true }), tr, tc);
      this.anim = false; this.render(); this.maybeBot();
    }

    onTMove(e) { if (this.targetMode !== 'roller') return; const r = this.$tOv.getBoundingClientRect(), fx = Math.max(0, Math.min(0.999, (e.clientX - r.left) / r.width)), fy = Math.max(0, Math.min(0.999, (e.clientY - r.top) / r.height)); const vcMin = Math.max(0, Math.min(6, Math.floor(fx * 8 - 0.5))), vrMin = Math.max(0, Math.min(6, Math.floor(fy * 8 - 0.5))); this.hoverV = { vrMin, vcMin }; this.$tBox.style.display = 'block'; this.$tBox.style.left = `${vcMin * 12.5}%`; this.$tBox.style.top = `${vrMin * 12.5}%`; }
    async onTClick(e) {
      if (e.button !== 0 || this.anim || !this.targetMode) return; e.preventDefault(); e.stopPropagation(); const sq = this.c2b(e.clientX, e.clientY);
      if (this.targetMode === 'roller') { this.onTMove(e); if (!this.hoverV) return; const { vrMin, vcMin } = this.hoverV, a = this.toB(vrMin, vcMin), b = this.toB(vrMin + 1, vcMin + 1); this.setTarget(null); await this.runRR(Math.min(a.r, b.r), Math.min(a.c, b.c)); return; }
      if (!sq) return; const m = this.targetMode;
      if (m === 'knife' && this.engine.getKnifeTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeKnives(sq.r, sq.c); }
      else if (m === 'sf' && this.engine.getStarFingerTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeStarFinger(sq.r, sq.c); }
      else if (m === 'ora' && this.engine.getOraTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeOraOra(sq.r, sq.c); }
      else if (m === 'kc_skip' && this.engine.getTimeSkipTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTimeSkip(sq.r, sq.c); }
      else if (m === 'kc_blood' && this.engine.getBloodTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeBloodInEyes(sq.r, sq.c); }
      else if (m === 'kc_chop' && this.engine.getCrimsonChopTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeCrimsonChop(sq.r, sq.c); }
      else if (m === 'kq_coin' && this.engine.getKQCoinTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeKQCoinPlant(sq.r, sq.c); }
      else if (m === 'kq_mark' && this.engine.getKQMarkTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeKQMarkPlant(sq.r, sq.c); }
      else if (m === 'sc_bub' || m === 'sc_heavy') { const d = this.engine.getSCBubbleDirs().find(x => x.r === sq.r && x.c === sq.c); if (d) { this.setTarget(null); m === 'sc_heavy' ? await this.executeSCHeavyBubble(d.dr, d.dc) : await this.executeSCBubble(d.dr, d.dc); } }
      else if (m === 'tk_nail' && this.engine.getTuskNailTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskNail(sq.r, sq.c); }
      else if (m === 'tk_drill' && this.engine.getTuskDrillTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskDrill(sq.r, sq.c); }
      else if (m === 'tk_hole' && this.engine.getTuskHoleCreateTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskHoleEnter(sq.r, sq.c); }
      else if (m === 'tk_exit' && this.engine.getTuskHoleExitTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskHoleExit(sq.r, sq.c); }
      else if (m === 'tk_ult' && this.engine.getTuskUltTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskUlt(sq.r, sq.c, false); }
      else if (m === 'tk_chum' && this.engine.getTuskDrillTargets().some(t => t.r === sq.r && t.c === sq.c)) { this.setTarget(null); await this.executeTuskUlt(sq.r, sq.c, true); }
      else this.toast('Неверная клетка для выбранного скилла!');
    }
    wait(ms) { return new Promise(r => setTimeout(r, ms)); }
    onDown(e) {
      if (e.button !== 0 || this.anim || this.targetMode || this.engine.gameOver || (this.mode === 'bot' && this.engine.turn === 'b')) return;
      this.marks.clear();
      const sq = this.c2b(e.clientX, e.clientY); if (!sq) return;
      if (this.selected) {
        const cs = this.legals.filter(m => m.to[0] === sq.r && m.to[1] === sq.c);
        if (cs.length) { this.chooseMove(cs); return; }
      }
      const et = this.engine.erasedTime;
      if (et && et.owner === this.engine.turn && et.peekPos && et.peekPos.r === sq.r && et.peekPos.c === sq.c) {
        this.selected = sq; this.legals = this.engine.legalFor(sq.r, sq.c); this.renderSquares(); return;
      }
      const p = this.engine.board[sq.r][sq.c];
      if (p?.color === this.engine.turn) {
        if (p.immobile > 0) { this.toast('🌀 Фигура просверлена Tusk — не может двигаться!'); return; }
        if (et?.owner === p.color && p.type !== 'K') { this.toast('В стёртом времени может ходить только Король!'); return; }
        if (this.engine.timeStop?.owner === p.color && p.type !== 'K' && this.engine.timeStop.lockedSqs.includes(`${sq.r},${sq.c}`)) {
          this.toast('В тайм-стопе обычная фигура ходит 1 раз!'); return;
        }
        this.selected = sq; this.legals = this.engine.legalFor(sq.r, sq.c); this.renderSquares();
        const el = this.$pieces.querySelector(`.piece[data-r="${sq.r}"][data-c="${sq.c}"]`);
        if (el) { this.drag = { r: sq.r, c: sq.c, el, sx: e.clientX, sy: e.clientY, moved: false }; el.classList.add('dragging'); }
      } else { this.selected = null; this.legals = []; this.renderSquares(); }
    }

    onMove(e) {
      if (!this.drag) return;
      if (Math.hypot(e.clientX - this.drag.sx, e.clientY - this.drag.sy) > 4) this.drag.moved = true;
      if (this.drag.moved) {
        const rc = this.$pieces.getBoundingClientRect();
        this.drag.el.style.left = `${((e.clientX - rc.left) / rc.width - 0.0625) * 100}%`;
        this.drag.el.style.top  = `${((e.clientY - rc.top) / rc.height - 0.0625) * 100}%`;
      }
    }

    onUp(e) {
      if (!this.drag) return;
      const d = this.drag; d.el.classList.remove('dragging'); this.drag = null;
      if (d.moved) {
        const sq = this.c2b(e.clientX, e.clientY);
        if (sq && (sq.r !== d.r || sq.c !== d.c)) {
          const cs = this.legals.filter(m => m.to[0] === sq.r && m.to[1] === sq.c);
          if (cs.length) { this.chooseMove(cs); return; }
        }
        const { vr, vc } = this.toV(d.r, d.c);
        d.el.style.left = `${vc * 12.5}%`; d.el.style.top = `${vr * 12.5}%`;
      }
    }

    chooseMove(cs) {
      if (cs.some(m => m.promo)) {
        const dst = cs[0].to, col = this.engine.turn, { vr, vc } = this.toV(dst[0], dst[1]);
        this.$promo.innerHTML = '';
        ['Q', 'R', 'B', 'N'].forEach(t => {
          const b = document.createElement('button'); b.className = 'promo-btn';
          b.innerHTML = PIECE_SVGS[col + t];
          b.onclick = () => { this.$promo.classList.remove('open'); this.commit(cs.find(m => m.promo === t)); };
          this.$promo.appendChild(b);
        });
        this.$promo.style.left = `${vc * 12.5}%`;
        this.$promo.style.top = vr <= 3 ? `${vr * 12.5}%` : 'auto';
        this.$promo.style.bottom = vr > 3 ? `${(7 - vr) * 12.5}%` : 'auto';
        this.$promo.classList.add('open'); return;
      }
      this.commit(cs[0]);
    }

    async commit(m) {
      const ep = this.engine.epitaph;
      if (ep && ep.mode === 'pvp_armed' && this.engine.turn !== ep.owner) {
        const p = this.engine.board[m.from[0]][m.from[1]], san = this.engine.formatSAN(m);
        this.selected = null; this.legals = []; this.anim = true;
        await this.kc.playEpitaphVision(p.color, p.type, this.toV(m.from[0], m.from[1]), this.toV(m.to[0], m.to[1]), san, true);
        this.engine.epitaph = { owner: ep.owner, mode: 'pvp_counter', move: m, san };
        this.engine.turn = ep.owner;
        this.engine.pushSkillLog(`👁 Эпитафия: ${san}`, 'kc');
        this.anim = false; this.render();
        this.toast(`👁 Ходи прямо в космосе! Затем исполнится ${san}!`);
        return;
      }

      const moverCol = this.engine.turn;
      const fromV = this.toV(m.from[0], m.from[1]), toV = this.toV(m.to[0], m.to[1]);

      // Chess.com Eval BEFORE move
      const preEval = this.engine.evalBoard();
      const bestMove = (!this.engine.timeStop && !this.engine.erasedTime) ? this.engine.pickBotMove(moverCol, 3200) : null;
      let bestDelta = 0;
      if (bestMove) {
        const nb = this.engine.board.map(rw => rw.map(x => x ? { ...x } : null));
        this.engine._app(nb, bestMove);
        bestDelta = (this.engine.evalBoard(nb) - preEval) * (moverCol === 'w' ? 1 : -1);
      }

      const res = this.engine.makeMove(m);
      if (res.blockedKingCap) { this.selected = null; this.legals = []; this.render(); this.toast('Нельзя съесть короля!'); return; }
      if (res.blockedSecondKill) { this.selected = null; this.legals = []; this.render(); this.toast('⚠️ В стёртом времени можно казнить только 1 фигуру!'); return; }

      this.selected = null; this.legals = [];
      if (res.markedVictim) {
        this.sfx.epitaphPulse();
        const vv = this.toV(res.markedVictim.r, res.markedVictim.c);
        this.fx.spawnRing((vv.vc + 0.5) / 8, (vv.vr + 0.5) / 8, 135, '#ff1e56', 9, 0.4);
        this.toast('🎯 Жертва помечена! Отойди или заверши.');
        this.render();
        if (res.endET) { await this.wait(400); await this.finishErasedTime(); }
        return;
      }

      if (!this.clockOn && !this.engine.gameOver && !this.engine.timeStop && !this.engine.erasedTime) this.clockOn = true;
      this.sfx.move(!!res.cap);

      // Record Chess.com move rating & attach badge to move log + board!
      const postEval = this.engine.evalBoard();
      const lastHist = this.engine.history[this.engine.history.length - 1];
      const meta = this.engine.recordEval(moverCol, preEval, postEval, m.to[0], m.to[1], lastHist?.san || 'Ход', { bestDelta });
      if (lastHist && !lastHist.skillRow) lastHist.badge = meta;
      this.showEvalBadge(meta, m.to[0], m.to[1]);

      if (res.inTS) {
        const sx = (fromV.vc + 0.5) / 8, sy = (fromV.vr + 0.5) / 8, tx = (toV.vc + 0.5) / 8, ty = (toV.vr + 0.5) / 8;
        for (let i = 0; i <= 3; i++) this.fx.emitTrail(sx + (tx - sx) * (i / 3), sy + (ty - sy) * (i / 3), ['#ffe47a', '#8ce8ff', '#ffae1a'], null, 0.55);
        if (res.cap) { const cv = this.toV(res.cap.r, res.cap.c); this.fx.shatterPieceFrozen((cv.vc + 0.5) / 8, (cv.vr + 0.5) / 8, res.cap.color); this.fx.shake = 11; }
      }
      if (res.inET) {
        const sx = (fromV.vc + 0.5) / 8, sy = (fromV.vr + 0.5) / 8, tx = (toV.vc + 0.5) / 8, ty = (toV.vr + 0.5) / 8;
        this.fx.spawnAfterimage(sx, sy, PIECE_SVGS[res.mover.color + res.mover.type], 440);
        this.fx.emitTrail(tx, ty, ['#ff1e56', '#47e69b', '#fff'], null, 0.65);
        this.fx.kcNebulaPos = { fx: tx, fy: ty };
      }

      if (res.shaTriggered) { this.anim = true; this.renderPieces(); await this.kq.playDetonate('sha', () => { const r = this.engine.detonateDetonator('sha', this.inf); this.renderPieces(); return r; }); this.anim = false; }
      if (res.mineTriggered) { const mt = res.mineTriggered; this.anim = true; this.renderPieces(); await this.kq.playDetonate('mine', () => { const r = this.engine.trigger2x2Blast(mt.r, mt.c, mt.owner, 'МИНА ПУЗЫРЯ'); this.renderPieces(); return r; }); this.anim = false; }

      if (res.knifeEvents?.length) {
        this.renderSquares(); this.renderPieces(); this.renderMoves(); this.renderBars(); this.anim = true;
        await this.dio.playKnifeTrigger(res.knifeEvents.map(ev => ({ ...ev, ...this.toV(ev.r, ev.c) })), ev => {
          this.engine.destroyPieceAt(ev.r, ev.c, ev.owner); this.renderPieces();
        });
        this.anim = false;
      }

      // Resolve Tusk Nail Chase / Laser Kill / Drill Shred!
      if (res.nailEvents?.length) {
        this.anim = true;
        for (const ne of res.nailEvents) {
          const nv = this.toV(ne.r, ne.c);
          if (ne.outcome === 'kill' || ne.outcome === 'undodgeable_kill') {
            await this.tusk.playNailKill(nv, ne.outcome === 'undodgeable_kill', () => { this.engine.destroyPieceAt(ne.r, ne.c, ne.owner); this.renderPieces(); });
          } else if (ne.outcome === 'chase') {
            this.sfx.nailShoot(1.15); this.fx.showCallout(ne.isBeam ? 'ЛУЧИ!' : 'ПОГОНЯ!', (nv.vc + 0.5) / 8, Math.max(0.1, (nv.vr + 0.5) / 8 - 0.14), '#ffd43b', 720);
          } else { this.sfx.knifeMiss(); this.fx.showCallout('УКЛОН!', (nv.vc + 0.5) / 8, Math.max(0.1, (nv.vr + 0.5) / 8 - 0.14), '#a6d8ff', 680); }
        }
        this.anim = false;
      }
      if (res.drillEvents?.length) {
        this.anim = true;
        for (const de of res.drillEvents) {
          const dv = this.toV(de.r, de.c);
          if (de.outcome === 'shred_kill') {
            await this.tusk.playNailKill(dv, true, () => { this.engine.destroyPieceAt(de.r, de.c, de.owner); this.renderPieces(); });
          } else {
            this.fx.spawnBloodBurst((dv.vc + 0.5) / 8, (dv.vr + 0.5) / 8, null, 0.7);
            this.fx.showCallout(de.act >= 2 ? 'ДЫРЫ • СКОВАН!' : 'КРОВОТОК!', (dv.vc + 0.5) / 8, Math.max(0.1, (dv.vr + 0.5) / 8 - 0.14), '#ff6eb4', 860);
          }
        }
        this.anim = false;
      }

      // Check Tusk Canon Relic / Horseshoe pickups & damage milestones!
      if (res.tuskPickup === 'act2') await this.onTuskEvolve(2);
      else if (res.tuskPickup === 'act4') await this.onTuskEvolve(4);
      if (res.dmgEvent?.spawned === 'relic') this.toast('✨ Святой труп появился на доске! Подойди королём → TUSK ACT 2!');
      if (res.dmgEvent?.spawned === 'saint') this.toast('✨ Свет Святого! Нажми [ВЫСТРЕЛ В СЕБЯ → ACT 3]!');

      if (res.endTS) { this.render(); await this.wait(220); await this.resumeTimeStop(); return; }
      if (res.endET) { this.render(); await this.wait(220); await this.finishErasedTime(); return; }
      if (!res.inTS && !res.inET) await this.advanceAutoUnits(moverCol);
      if (!this.engine.timeStop && !this.engine.erasedTime) { const chk = this.engine.finalizeTurnCheck(); if (chk && !this.engine.gameOver) this.sfx.check(); }
      this.render();
      if (await this.checkKCAutoSave()) return;
      if (this.engine.gameOver) { this.clockOn = false; this.sfx.gameOver(); this.showModal(); }
      else await this.afterTurnCheck();
    }

    async advanceAutoUnits(finishedCol) {
      if (this.engine.gameOver || this.engine.timeStop || this.engine.erasedTime) return;
      if (this.engine.kqSha?.owner === finishedCol) {
        const st = this.engine.stepSHA();
        if (st) { this.anim = true; await this.kq.playSHARoll(this.toV(st.from.r, st.from.c), this.toV(st.to.r, st.to.c)); this.renderPieces(); if (st.explode) await this.kq.playDetonate('sha', () => { const r = this.engine.detonateDetonator('sha', this.inf); this.renderPieces(); return r; }); this.anim = false; this.render(); }
      }
      if (this.engine.kqBubble?.owner === finishedCol) {
        const bst = this.engine.stepSCBubble();
        if (bst) { this.anim = true; await this.kq.playBubbleTravel(this.toV(bst.from.r, bst.from.c), this.toV(bst.to.r, bst.to.c)); this.renderPieces(); if (bst.autoPop) { const pr = this.engine.popBubble1Tile(); if (pr) await this.kq.playBubbleExplode1(this.toV(pr.r, pr.c), pr.killed, pr.shield); } this.anim = false; this.render(); }
      }
    }

    async checkKCAutoSave() {
      if (this.engine.gameOver?.reason === 'Мат' && this.engine.gameOver.mateTarget) {
        const m = this.engine.gameOver.mateTarget;
        if (this.chars[m] === 'kc' && !this.engine.kcAutoSaveUsed[m]) {
          this.engine.kcAutoSaveUsed[m] = true; this.toast('⚡ ПАССИВКА KING CRIMSON: МАТ ОТМЕНЁН!');
          await this.triggerErasedTime(m, true); return true;
        }
      }
      return false;
    }

    async afterTurnCheck() {
      if (this.engine.gameOver || this.engine.timeStop || this.engine.erasedTime) return;
      const ep = this.engine.epitaph;
      if (ep && ep.mode === 'pvp_counter') {
        const owner = ep.owner, opp = owner === 'w' ? 'b' : 'w', pred = ep.move; this.engine.epitaph = null;
        await this.fx.playKCWipe(600); this.fx.setKCVoid(false);
        const forced = this.engine.findMatchingLegalMove(opp, pred);
        if (forced) {
          this.anim = true; this.sfx.epitaphPulse(); this.fx.showCallout(`СУДЬБА: ${ep.san}`, 0.5, 0.16, '#47e69b', 880);
          await this.wait(440); this.engine.turn = opp; const res = this.engine.makeMove(forced); this.sfx.move(!!res.cap); this.engine.turn = owner;
          this.engine.finalizeTurnCheck(); this.anim = false; this.render();
          if (this.engine.gameOver) { this.sfx.gameOver(); this.showModal(); } else this.toast('👁 Судьба исполнена! Снова ход Дьяволо!');
          return;
        } else { this.sfx.epitaphRewind(); this.fx.showCallout('НИТЬ РАЗОРВАНА!', 0.5, 0.16, '#ff4d79', 760); this.render(); }
      }
      if (ep && ep.mode === 'bot' && this.engine.turn !== ep.owner) { await this.fx.playKCWipe(560); this.fx.setKCVoid(false); }
      const bl = this.engine.blinded;
      if (bl && bl.owner === this.engine.turn) {
        this.engine.blinded = null; const weak = this.engine.pickWeakestMoveForPiece(bl.r, bl.c);
        if (weak) { this.anim = true; this.sfx.bloodSplash(); this.fx.showCallout('ОСЛЕПЛЁН КРОВЬЮ!', 0.5, 0.16, '#ff3b5c', 880); await this.wait(560); this.anim = false; await this.commit(weak); return; }
      }
      this.maybeBot();
    }

    maybeBot() {
      if (this.mode !== 'bot' || this.engine.turn !== 'b' || this.engine.gameOver || this.engine.timeStop || this.engine.erasedTime) return;
      this.botTimer = setTimeout(async () => {
        if (this.anim || this.engine.gameOver || this.engine.turn !== 'b') return;
        if (this.engine.epitaph?.mode === 'bot') { const pred = this.engine.epitaph.move; this.engine.epitaph = null; const lk = this.engine.findMatchingLegalMove('b', pred); if (lk) { this.commit(lk); return; } }
        const thr = this.engine.knives.find(k => !k.frozen && k.owner === 'w') || this.engine.tuskNails.find(n => n.owner === 'w');
        if (thr && Math.random() < (this.botElo > 1200 ? 0.85 : 0.45)) { const esc = this.engine.legalFor(thr.r, thr.c); if (esc.length) { this.commit(esc[Math.floor(Math.random() * esc.length)]); return; } }
        if (this.botSk && this.engine.fullMove >= 2 && Math.random() < (0.1 + this.botElo / 14000)) {
          const ch = this.chars.b, ok = k => this.inf || (this.engine.charges.b[k] > 0 && this.engine.cooldowns.b[k] === 0);
          if (ch === 'sp') { const oT = this.engine.getOraTargets('b'); if (oT.length && ok('ora')) { await this.executeOraOra(oT[0].r, oT[0].c); return; } const sT = this.engine.getStarFingerTargets('b'); if (sT.length && ok('sf')) { await this.executeStarFinger(sT[0].r, sT[0].c); return; } }
          else if (ch === 'kc') { const cT = this.engine.getCrimsonChopTargets('b'); if (cT.length && ok('cc')) { await this.executeCrimsonChop(cT[0].r, cT[0].c); return; } }
          else if (ch === 'tusk') { const nT = this.engine.getTuskNailTargets('b'); if (nT.length && ok('tk_nail')) { await this.executeTuskNail(nT[0].r, nT[0].c); return; } }
          else if (ch === 'dio' && ok('kn')) { const kT = this.engine.getKnifeTargets('b'); if (kT.length) { await this.executeKnives(kT[0].r, kT[0].c); return; } }
        }
        const m = this.engine.pickBotMove('b', this.botElo); if (m) this.commit(m);
      }, 420);
    }

    /* === RENDERING === */
    render() { this.renderEvalBar(); this.renderSpotlight(); this.renderSquares(); this.renderPieces(); this.renderSHALaser(); this.renderEpitaphArrow(); this.renderKnives(); this.renderMoves(); this.renderBars(); this.updateStatus(); this.renderSkills(); this.renderClocks(); }

    renderEvalBar() {
      const cp = this.engine.evalBoard(); // + White, - Black
      const pct = Math.max(4, Math.min(96, 50 + (Math.tanh(cp / 480) * 46)));
      document.getElementById('eval-bar-white').style.height = `${pct.toFixed(1)}%`;
      const sc = document.getElementById('eval-score');
      const val = (cp / 100).toFixed(1);
      sc.textContent = cp >= 0 ? `+${val}` : val;
      sc.className = cp >= 0 ? '' : 'dark-adv';
    }

    renderSpotlight() { const kp = this.engine.findKing(this.engine.turn); if (!kp) return; const v = this.toV(kp.r, kp.c), ch = this.chars[this.engine.turn]; const c = ch === 'dio' ? 'rgba(255,212,59,0.5)' : (ch === 'kc' ? 'rgba(255,34,78,0.52)' : (ch === 'tusk' ? 'rgba(255,110,180,0.52)' : (ch === 'kq' ? 'rgba(255,120,200,0.48)' : 'rgba(180,100,255,0.5)'))); this.fx.setSpotlight((v.vc + 0.5) / 8, (v.vr + 0.5) / 8, c); }
    renderSHALaser() { if (!this.engine.kqSha) { this.$shaSvg.innerHTML = ''; return; } const t = this.engine.findNearestSHATarget(); if (!t) { this.$shaSvg.innerHTML = ''; return; } const sv = this.toV(this.engine.kqSha.r, this.engine.kqSha.c), tv = this.toV(t.r, t.c); this.$shaSvg.innerHTML = `<line x1="${sv.vc*100+50}" y1="${sv.vr*100+50}" x2="${tv.vc*100+50}" y2="${tv.vr*100+50}" stroke="#ff2b55" stroke-width="5" stroke-dasharray="12 10" opacity="0.72"/><circle cx="${tv.vc*100+50}" cy="${tv.vr*100+50}" r="34" fill="none" stroke="#ffd43b" stroke-width="4" stroke-dasharray="8 6"/>`; }
    renderEpitaphArrow() { const ep = this.engine.epitaph, pill = document.getElementById('kc-banner-pill'); if (!ep || ep.mode === 'pvp_armed') { this.$epiSvg.innerHTML = ''; pill.classList.remove('show'); return; } pill.classList.add('show'); document.getElementById('kc-status-txt').textContent = `ПРОГНОЗ: ${ep.san}`; const f = this.toV(ep.move.from[0], ep.move.from[1]), t = this.toV(ep.move.to[0], ep.move.to[1]); this.$epiSvg.innerHTML = `<defs><marker id="epiArr" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto"><polygon points="0 0,10 5,0 10" fill="#47e69b"/></marker></defs><line x1="${f.vc*100+50}" y1="${f.vr*100+50}" x2="${t.vc*100+50}" y2="${t.vr*100+50}" stroke="#ff1e56" stroke-width="14" opacity="0.5"/><line x1="${f.vc*100+50}" y1="${f.vr*100+50}" x2="${t.vc*100+50}" y2="${t.vr*100+50}" stroke="#47e69b" stroke-width="6" stroke-dasharray="14 10" marker-end="url(#epiArr)"/>`; }

    renderSquares() {
      const last = this.engine.lastMove, ck = this.engine.inCheck(this.engine.turn) && !this.engine.erasedTime ? this.engine.findKing(this.engine.turn) : null, tm = this.targetMode;
      const toSet = arr => new Set(arr.map(x => `${x.r},${x.c}`));
      const sets = {
        knife: tm === 'knife' ? toSet(this.engine.getKnifeTargets()) : null, sf: tm === 'sf' ? toSet(this.engine.getStarFingerTargets()) : null,
        ora: tm === 'ora' ? toSet(this.engine.getOraTargets()) : null, kc_skip: tm === 'kc_skip' ? toSet(this.engine.getTimeSkipTargets()) : null,
        kc_blood: tm === 'kc_blood' ? toSet(this.engine.getBloodTargets()) : null, kc_chop: tm === 'kc_chop' ? toSet(this.engine.getCrimsonChopTargets()) : null,
        kq_coin: tm === 'kq_coin' ? toSet(this.engine.getKQCoinTargets()) : null, kq_mark: tm === 'kq_mark' ? toSet(this.engine.getKQMarkTargets()) : null,
        bub: (tm === 'sc_bub' || tm === 'sc_heavy') ? toSet(this.engine.getSCBubbleDirs()) : null,
        tk_nail: tm === 'tk_nail' ? toSet(this.engine.getTuskNailTargets()) : null, tk_drill: (tm === 'tk_drill' || tm === 'tk_chum') ? toSet(this.engine.getTuskDrillTargets()) : null,
        tk_hole: tm === 'tk_hole' ? toSet(this.engine.getTuskHoleCreateTargets()) : null, tk_exit: tm === 'tk_exit' ? toSet(this.engine.getTuskHoleExitTargets()) : null,
        tk_ult: tm === 'tk_ult' ? toSet(this.engine.getTuskUltTargets()) : null
      };
      const mineSet = new Set(this.engine.mineStripSqs.map(s => `${s.r},${s.c}`));
      const coinZone = (this.engine.kqCoin && this.engine.kqCoin.owner === this.engine.turn) ? this.engine.getKQBlastZone(this.engine.kqCoin.r, this.engine.kqCoin.c) : null;
      for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
        const el = this.sqEls[vr * 8 + vc], { r, c } = this.toB(vr, vc), k = `${r},${c}`;
        let cls = 'sq ' + ((vr + vc) % 2 === 0 ? 'light' : 'dark');
        if (last?.from && ((last.from[0] === r && last.from[1] === c) || (last.to[0] === r && last.to[1] === c))) cls += ' last';
        if (this.selected?.r === r && this.selected?.c === c) cls += ' sel';
        if (ck?.r === r && ck?.c === c) cls += ' chk'; if (this.marks.has(k)) cls += ' mk';
        if (coinZone && r >= coinZone.rTL && r <= coinZone.rTL + 1 && c >= coinZone.cTL && c <= coinZone.cTL + 1) cls += ' kq-blast-zone';
        if (mineSet.has(k)) cls += ' mine-strip';
        el.className = cls; let h = '';
        if (vc === 0) h += `<span class="cr">${8 - r}</span>`; if (vr === 7) h += `<span class="cf">${FILES[c]}</span>`;
        const leg = this.legals.find(m => m.to[0] === r && m.to[1] === c); if (leg) h += `<div class="dot ${leg.cap ? 'c' : 'q'}"></div>`;
        if (sets.knife?.has(k)) h += `<div class="t-ring knife"></div>`;
        if (sets.sf?.has(k)) h += `<div class="t-ring sp"></div>`;
        if (sets.ora?.has(k)) h += `<div class="t-ring ora"></div>`;
        if (sets.kc_skip?.has(k)) h += `<div class="t-ring kc-skip"></div>`;
        if (sets.kc_blood?.has(k)) h += `<div class="t-ring kc-blood"></div>`;
        if (sets.kc_chop?.has(k)) h += `<div class="t-ring kc-chop"></div>`;
        if (sets.kq_coin?.has(k)) h += `<div class="t-ring kq-coin"></div>`;
        if (sets.kq_mark?.has(k)) h += `<div class="t-ring kq-mark"></div>`;
        if (sets.bub?.has(k)) h += `<div class="t-ring kq-bubble"></div>`;
        if (sets.tk_nail?.has(k) || sets.tk_drill?.has(k) || sets.tk_ult?.has(k)) h += `<div class="t-ring tusk"></div>`;
        if (sets.tk_hole?.has(k) || sets.tk_exit?.has(k)) h += `<div class="t-ring tusk-hole"></div>`;
        el.innerHTML = h;
      }
    }

    renderPieces() {
      this.$pieces.innerHTML = ''; const g = this.engine.glowKingSq, ts = this.engine.timeStop, et = this.engine.erasedTime, bl = this.engine.blinded, km = this.engine.kqMark;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = this.engine.board[r][c]; if (!p) continue;
        if (et?.peekPos && p.type === 'K' && p.color === et.owner) continue;
        const { vr, vc } = this.toV(r, c), el = document.createElement('div'); let cls = 'piece', ring = '', extra = '';
        if (p.type === 'K') {
          const ch = this.chars[p.color];
          if (ts?.owner === p.color) { cls += ' aura-dio-ts'; ring = `<div class="king-ring dio-ts">${DIO_RING_SVG}</div>`; }
          else if (ch === 'dio') { cls += ' aura-dio'; ring = `<div class="king-ring dio">${DIO_RING_SVG}</div>`; }
          else if (ch === 'kc') { cls += ' aura-kc'; ring = `<div class="king-ring kc">${KC_RING_SVG}</div>`; }
          else if (ch === 'kq') { const sc = this.engine.kqMode[p.color] === 'sc'; cls += sc ? ' aura-sc' : ' aura-kq'; ring = `<div class="king-ring ${sc ? 'sc' : 'kq'}">${sc ? SC_RING_SVG : KQ_RING_SVG}</div>`; }
          else if (ch === 'tusk') { cls += ' aura-tusk'; ring = `<div class="king-ring tusk">${TUSK_RING_SVG}</div>`; }
          else { cls += ' aura-sp'; ring = `<div class="king-ring sp">${SP_RING_SVG}</div>`; }
          if (g && g.r === r && g.c === c) cls += ' king-glow';
        }
        if (km && km.r === r && km.c === c) { cls += ' kq-marked'; extra += `<div class="kq-seal-badge">${KQ_SEAL_SVG}</div>`; }
        if (p.bleed > 0) extra += `<div class="bleed-badge">🩸${p.bleed}</div>`;
        if (p.hasHole || this.engine.tuskDrills.some(d => d.r === r && d.c === c)) { cls += ' tusk-holed'; extra += `<div class="hole-badge"></div>`; }
        if (p.bubbleMine) { cls += ' bubble-mined'; extra += `<div class="bmine-badge">🫧</div>`; }
        if (bl && bl.r === r && bl.c === c) extra += `<div class="blind-badge">👁</div>`;
        if (this.engine.tuskNails.some(n => n.r === r && n.c === c)) extra += `<div class="nail-badge">💅 ${this.engine.tuskNails.find(n => n.r === r && n.c === c).isBeam ? 'ЛУЧ!' : 'УЙДИ!'}</div>`;
        el.className = cls; el.dataset.r = r; el.dataset.c = c; el.dataset.col = p.color;
        el.style.left = `${vc * 12.5}%`; el.style.top = `${vr * 12.5}%`;
        el.innerHTML = `${ring}<div class="p-svg">${PIECE_SVGS[p.color + p.type]}</div>${extra}`;
        this.$pieces.appendChild(el);
      }
      // Render World Relics (Saint's Corpse, Horseshoe, Wormholes, Coin, SHA, Bubble)
      ['w', 'b'].forEach(col => {
        const tk = this.engine.tusk[col];
        if (tk.relicSq) { const v = this.toV(tk.relicSq.r, tk.relicSq.c), el = document.createElement('div'); el.className = 'saint-corpse-el'; el.style.left = `${(v.vc + 0.5) * 12.5}%`; el.style.top = `${(v.vr + 0.5) * 12.5}%`; el.innerHTML = SAINT_CORPSE_SVG; this.$pieces.appendChild(el); }
        if (tk.horseSq) { const v = this.toV(tk.horseSq.r, tk.horseSq.c), el = document.createElement('div'); el.className = 'tusk-horse-el'; el.style.left = `${(v.vc + 0.5) * 12.5}%`; el.style.top = `${(v.vr + 0.5) * 12.5}%`; el.innerHTML = TUSK_HORSE_SVG; this.$pieces.appendChild(el); }
        if (tk.holePos) { const v = this.toV(tk.holePos.r, tk.holePos.c), el = document.createElement('div'); el.className = 'tusk-hole-el'; el.style.left = `${(v.vc + 0.5) * 12.5}%`; el.style.top = `${(v.vr + 0.5) * 12.5}%`; el.innerHTML = TUSK_HOLE_SVG; this.$pieces.appendChild(el); }
      });
      if (this.engine.kqCoin && this.engine.kqCoin.owner === this.engine.turn) { const cv = this.toV(this.engine.kqCoin.r, this.engine.kqCoin.c), e = document.createElement('div'); e.className = 'kq-coin-el'; e.style.left = `${(cv.vc + 0.5) * 12.5}%`; e.style.top = `${(cv.vr + 0.5) * 12.5}%`; e.innerHTML = KQ_COIN_SVG; this.$pieces.appendChild(e); }
      if (this.engine.kqSha) { const sv = this.toV(this.engine.kqSha.r, this.engine.kqSha.c), e = document.createElement('div'); e.className = 'sha-unit'; e.style.left = `${(sv.vc + 0.5) * 12.5}%`; e.style.top = `${(sv.vr + 0.5) * 12.5}%`; e.innerHTML = KQ_SHA_SVG; this.$pieces.appendChild(e); }
      if (this.engine.kqBubble) { const bv = this.toV(this.engine.kqBubble.r, this.engine.kqBubble.c), e = document.createElement('div'); e.className = 'sc-bubble'; e.style.left = `${(bv.vc + 0.5) * 12.5}%`; e.style.top = `${(bv.vr + 0.5) * 12.5}%`; this.$pieces.appendChild(e); }
    }

    renderKnives() {
      this.$knives.innerHTML = '';
      for (const kn of this.engine.knives) {
        if (!this.engine.board[kn.r][kn.c]) continue;
        const { vr, vc } = this.toV(kn.r, kn.c), w = document.createElement('div');
        w.className = 'knife-halo ' + (kn.frozen ? 'frozen' : 'warn'); w.dataset.kid = String(kn.id);
        w.style.left = `${vc * 12.5}%`; w.style.top = `${vr * 12.5}%`; w.innerHTML = `<div class="kh-ring"></div><div class="kh-badge">УЙДИ!</div>`;
        const cnt = kn.frozen ? 8 : 6;
        for (let i = 0; i < cnt; i++) { const a = (i / cnt) * Math.PI * 2, b = document.createElement('div'); b.className = 'blade-item'; b.dataset.ang = String(a); b.style.left = `${50 + Math.cos(a) * KNIFE_R_PCT}%`; b.style.top = `${50 + Math.sin(a) * KNIFE_R_PCT}%`; b.style.transform = `translate(-50%,-50%) rotate(${(a * 180 / Math.PI) + 180}deg)`; b.innerHTML = KNIFE_SVG; w.appendChild(b); }
        this.$knives.appendChild(w);
      }
      for (const n of this.engine.tuskNails) {
        if (!this.engine.board[n.r][n.c]) continue;
        const { vr, vc } = this.toV(n.r, n.c), w = document.createElement('div');
        w.className = 'knife-halo nail'; w.style.left = `${vc * 12.5}%`; w.style.top = `${vr * 12.5}%`;
        w.innerHTML = `<div class="kh-ring"></div><div class="kh-badge">${n.act >= 4 ? 'НЕУКЛОНИМО!' : (n.isBeam ? 'ЛУЧИ!' : `×${n.chasesLeft + 1}`)}</div>`;
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4, b = document.createElement('div'); b.className = 'blade-item'; b.style.left = `${50 + Math.cos(a) * 68}%`; b.style.top = `${50 + Math.sin(a) * 68}%`; b.style.transform = `translate(-50%,-50%) rotate(${(a * 180 / Math.PI) + 180}deg)`; b.innerHTML = TUSK_NAIL_SVG; w.appendChild(b); }
        this.$knives.appendChild(w);
      }
    }

    renderSkills() {
      const col = this.engine.turn, who = this.chars[col], ch = this.engine.charges[col], cds = this.engine.cooldowns[col], ts = this.engine.timeStop, et = this.engine.erasedTime;
      const tPill = document.getElementById('tusk-act-pill');
      if (who === 'tusk') { tPill.classList.add('show'); document.getElementById('tusk-act-txt').textContent = `ACT ${this.engine.tusk[col].act}`; } else tPill.classList.remove('show');
      const info = k => cds[k] >= 7 ? `БЛОК:${cds[k]}` : (this.inf ? '∞' : (cds[k] > 0 ? `КД:${cds[k]}` : `×${ch[k]}`));
      const kCls = k => cds[k] >= 7 ? 'sk-key locked' : 'sk-key';

      if (et && et.owner === col) {
        this.$skillsBox.innerHTML = `<button class="skill-btn sk-kc2" id="sk-1"><div class="sk-left"><span class="sk-ico">💥</span><div><div class="sk-title">ЗАВЕРШИТЬ (${et.left}/3)</div><div class="sk-sub">Пробой живота!</div></div></div><span class="sk-key">1</span></button><button class="skill-btn sk-kc-blood" id="sk-2"><div class="sk-left"><span class="sk-ico">🩸</span><div><div class="sk-title">КРОВЬ В ГЛАЗА</div></div></div><span class="sk-key">2</span></button><button class="skill-btn sk-kc-skip" id="sk-3"><div class="sk-left"><span class="sk-ico">⚡</span><div><div class="sk-title">ТАЙМ СКИП</div></div></div><span class="sk-key">3</span></button>`;
        document.getElementById('sk-1').onclick = () => this.finishErasedTime(); document.getElementById('sk-2').onclick = () => this.toggleTarget('kc_blood'); document.getElementById('sk-3').onclick = () => this.toggleTarget('kc_skip');
      } else if (who === 'tusk') {
        const tk = this.engine.tusk[col], act = tk.act;
        const canEvolve3 = act === 2 && tk.saintReady;
        const canEvolve4 = act === 3 && this.engine.hasFriendlyKnightNear(col);
        let html = '';
        if (tk.holePos) html += `<button class="skill-btn sk-tusk3" id="tk-exit"><div class="sk-left"><span class="sk-ico">🕳️</span><div><div class="sk-title">ВЫЛЕЗТИ ИЗ ДЫРЫ</div><div class="sk-sub">Любая клетка вокруг дыры</div></div></div><span class="sk-key">★</span></button>`;
        if (canEvolve3) html += `<button class="skill-btn sk-tusk4" id="tk-ev3"><div class="sk-left"><span class="sk-ico">✝️</span><div><div class="sk-title">ВЫСТРЕЛ В СЕБЯ → ACT 3!</div><div class="sk-sub">Канон: Свет Святого</div></div></div><span class="sk-key">UP</span></button>`;
        if (canEvolve4) html += `<button class="skill-btn sk-tusk4" id="tk-ev4"><div class="sk-left"><span class="sk-ico">🐴</span><div><div class="sk-title">УРОК 5 → ACT 4!</div><div class="sk-sub">Конь рядом • CHUMIMIN~!</div></div></div><span class="sk-key">UP</span></button>`;
        if (act >= 3) html += `<button class="skill-btn sk-tusk3" id="tk-hole" ${!this.canSkill('tk_hole') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🕳️</span><div><div class="sk-title">ДЫРА (ACT ${act})</div><div class="sk-sub">${act >= 4 ? '2 кл., 2 хода внутри' : '1 кл., 1 ход внутри'}</div></div></div><span class="${kCls('tk_hole')}">${info('tk_hole')}</span></button>`;
        html += `<button class="skill-btn sk-tusk1" id="tk-nail" ${!this.canSkill('tk_nail') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">💅</span><div><div class="sk-title">НОГТИ (ACT ${act})</div><div class="sk-sub">${act >= 4 ? 'Жёлтые лучи (неуклонимо!)' : (act === 3 ? '2 погони + стрельба из дыр' : (act === 2 ? 'Золотой догон 2×' : 'Выстрел 4 кл.'))}</div></div></div><span class="${kCls('tk_nail')}">${info('tk_nail')}</span></button>`;
        if (act <= 3) html += `<button class="skill-btn sk-tusk2" id="tk-drill" ${!this.canSkill('tk_drill') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🌀</span><div><div class="sk-title">ВРАЩЕНИЕ (50%–100%)</div><div class="sk-sub">${act === 1 ? 'Отход=кровоток' : (act === 2 ? 'Отход=дыры + стоп 5х.' : 'Дыры → телепорт/ульта')}</div></div></div><span class="${kCls('tk_drill')}">${info('tk_drill')}</span></button>`;
        if (act === 3) html += `<button class="skill-btn sk-tusk4" id="tk-ult" ${!this.canSkill('tk_ult') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🌀</span><div><div class="sk-title">АБСОЛЮТ СИНЕМА</div><div class="sk-sub">По дырявой фигуре!</div></div></div><span class="${kCls('tk_ult')}">${info('tk_ult')}</span></button>`;
        if (act >= 4) html += `<button class="skill-btn sk-tusk3" id="tk-ult" ${!this.canSkill('tk_ult') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🌀</span><div><div class="sk-title">АБСОЛЮТ СИНЕМА (2 кл.)</div><div class="sk-sub">Ногти + нырок + барраж</div></div></div><span class="${kCls('tk_ult')}">${info('tk_ult')}</span></button><button class="skill-btn sk-tusk4" id="tk-chum" ${!this.canSkill('tk_chum') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">👑</span><div><div class="sk-title">CHUMIMIN~! (ACT 4)</div><div class="sk-sub">Воздушное комбо 1 кл.!</div></div></div><span class="${kCls('tk_chum')}">${info('tk_chum')}</span></button>`;
        this.$skillsBox.innerHTML = html;
        if (document.getElementById('tk-exit')) document.getElementById('tk-exit').onclick = () => this.toggleTarget('tk_exit');
        if (document.getElementById('tk-ev3')) document.getElementById('tk-ev3').onclick = () => this.onTuskEvolve(3);
        if (document.getElementById('tk-ev4')) document.getElementById('tk-ev4').onclick = () => this.onTuskEvolve(4);
        if (document.getElementById('tk-hole')) document.getElementById('tk-hole').onclick = () => this.toggleTarget('tk_hole');
        document.getElementById('tk-nail').onclick = () => this.toggleTarget('tk_nail');
        if (document.getElementById('tk-drill')) document.getElementById('tk-drill').onclick = () => this.toggleTarget('tk_drill');
        if (document.getElementById('tk-ult')) document.getElementById('tk-ult').onclick = () => this.toggleTarget('tk_ult');
        if (document.getElementById('tk-chum')) document.getElementById('tk-chum').onclick = () => this.toggleTarget('tk_chum');
      } else if (who === 'dio') {
        this.$skillsBox.innerHTML = `
          <button class="skill-btn sk-ts${ts ? ' active-ts' : ''}" id="sk-1" ${!this.canSkill('ts') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🔥</span><div><div class="sk-title">${ts ? 'ПУСТИТЬ ВРЕМЯ' : 'ZA WARUDO!'}</div><div class="sk-sub">${ts ? `Осталось ${ts.left}/3` : `Стоп + часы`}</div></div></div><span class="${kCls('ts')}">${info('ts')}</span></button>
          <button class="skill-btn sk-kn" id="sk-2" ${!this.canSkill('kn') && this.targetMode !== 'knife' ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🗡</span><div><div class="sk-title">НОЖИ</div><div class="sk-sub">3 кл. (не король)</div></div></div><span class="${kCls('kn')}">${info('kn')}</span></button>
          <button class="skill-btn sk-rr" id="sk-3" ${!this.canSkill('rr') && this.targetMode !== 'roller' ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🚜</span><div><div class="sk-title">ROAD ROLLER DA!</div><div class="sk-sub">18с удар (2×2)</div></div></div><span class="${kCls('rr')}">${info('rr')}</span></button>`;
        document.getElementById('sk-1').onclick = () => this.onTimeStopClick(); document.getElementById('sk-2').onclick = () => this.toggleTarget('knife'); document.getElementById('sk-3').onclick = () => this.toggleTarget('roller');
      } else if (who === 'sp') {
        const chk = this.engine.inCheck(col);
        this.$skillsBox.innerHTML = `
          <button class="skill-btn sk-sf" id="sk-1" ${!this.canSkill('sf') && this.targetMode !== 'sf' ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">✌️</span><div><div class="sk-title">STAR FINGER!</div><div class="sk-sub">2 пальца 1–3 кл.</div></div></div><span class="${kCls('sf')}">${info('sf')}</span></button>
          <button class="skill-btn sk-in" id="sk-2" ${!this.canSkill('inh') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">💨</span><div><div class="sk-title">ВДЫХАНИЕ ДУШ</div><div class="sk-sub">Души + ползут</div></div></div><span class="${kCls('inh')}">${info('inh')}</span></button>
          <button class="skill-btn sk-ora" id="sk-3" ${!this.canSkill('ora') && this.targetMode !== 'ora' ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">✊</span><div><div class="sk-title">${chk ? 'ORA COUNTER!' : 'ORA ORA!'}</div><div class="sk-sub">Шторм рук (1 кл.)</div></div></div><span class="${kCls('ora')}">${info('ora')}</span></button>`;
        document.getElementById('sk-1').onclick = () => this.toggleTarget('sf'); document.getElementById('sk-2').onclick = () => this.onInhaleClick(); document.getElementById('sk-3').onclick = () => this.toggleTarget('ora');
      } else if (who === 'kc') {
        this.$skillsBox.innerHTML = `
          <button class="skill-btn sk-kc1" id="sk-1" ${!this.canSkill('ep') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">👁</span><div><div class="sk-title">ЭПИТАФИЯ</div><div class="sk-sub">100% предикт</div></div></div><span class="${kCls('ep')}">${info('ep')}</span></button>
          <button class="skill-btn sk-kc2" id="sk-2" ${!this.canSkill('te') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🌌</span><div><div class="sk-title">СТЕРТОЕ ВРЕМЯ</div><div class="sk-sub">3D Voronoi раскол</div></div></div><span class="${kCls('te')}">${info('te')}</span></button>
          <button class="skill-btn sk-kc-skip" id="sk-3" ${!this.canSkill('sk') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">⚡</span><div><div class="sk-title">ТАЙМ СКИП</div><div class="sk-sub">Телепорт 3 кл.</div></div></div><span class="${kCls('sk')}">${info('sk')}</span></button>
          <button class="skill-btn sk-kc3" id="sk-4" ${!this.canSkill('cc') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🩸</span><div><div class="sk-title">АЛЫЙ РАЗРЕЗ</div><div class="sk-sub">Пробой живота</div></div></div><span class="${kCls('cc')}">${info('cc')}</span></button>`;
        document.getElementById('sk-1').onclick = () => this.onEpitaphClick(); document.getElementById('sk-2').onclick = () => this.onErasedTimeClick(); document.getElementById('sk-3').onclick = () => this.toggleTarget('kc_skip'); document.getElementById('sk-4').onclick = () => this.toggleTarget('kc_chop');
      } else {
        const isSC = this.engine.kqMode[col] === 'sc', hasC = this.engine.kqCoin?.owner === col, hasB = this.engine.kqBubble?.owner === col, hasM = this.engine.kqMark?.owner === col;
        const menu = this.kqMenuOpen ? `<div class="kq-menu-grid"><button class="kq-subbtn${hasC ? ' boom' : ''}" id="kqm-coin" ${!hasC ? 'disabled' : ''}>💥 Монетка</button><button class="kq-subbtn${hasB ? ' boom' : ''}" id="kqm-bub" ${!hasB ? 'disabled' : ''}>🫧 Пузырь</button><button class="kq-subbtn" id="kqm-mark" ${!this.canSkill('kq_mark') ? 'disabled' : ''}>☠️ Метка</button><button class="kq-subbtn${hasM ? ' boom' : ''}" id="kqm-boom" ${!hasM ? 'disabled' : ''}>🧨 Взрыв</button></div>` : '';
        this.$skillsBox.innerHTML = `${isSC ? `<button class="skill-btn sk-sc1" id="sk-1" ${!this.canSkill('sc_bub') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🫧</span><div><div class="sk-title">ПУЗЫРЬ (3 кл.)</div></div></div><span class="${kCls('sc_bub')}">${info('sc_bub')}</span></button><button class="skill-btn sk-sc2" id="sk-2" ${!this.canSkill('sc_heavy') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🌪️</span><div><div class="sk-title">МОЩНЫЙ ПУЗЫРЬ (5 кл.)</div><div class="sk-sub">1 звук • мина 3×1!</div></div></div><span class="${kCls('sc_heavy')}">${info('sc_heavy')}</span></button>` : `<button class="skill-btn sk-kq1" id="sk-1" ${!this.canSkill('kq_coin') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🪙</span><div><div class="sk-title">МОНЕТКА</div></div></div><span class="${kCls('kq_coin')}">${info('kq_coin')}</span></button><button class="skill-btn sk-kq-sha" id="sk-2" ${!this.canSkill('kq_sha') ? 'disabled' : ''}><div class="sk-left"><span class="sk-ico">🤖</span><div><div class="sk-title">SHEER HEART ATTACK</div></div></div><span class="${kCls('kq_sha')}">${info('kq_sha')}</span></button>`}<button class="skill-btn sk-kq-det" id="sk-3"><div class="sk-left"><span class="sk-ico">💣</span><div><div class="sk-title">ДЕТОНАТОР / МЕТКА</div></div></div><span class="sk-key">3</span></button>${menu}<button class="skill-btn sk-kq-swap" id="sk-4"><div class="sk-left"><span class="sk-ico">🐱</span><div><div class="sk-title">${isSC ? 'К KILLER QUEEN' : 'К STRAY CAT'}</div></div></div><span class="sk-key">4</span></button>`;
        document.getElementById('sk-1').onclick = () => this.toggleTarget(isSC ? 'sc_bub' : 'kq_coin'); document.getElementById('sk-2').onclick = () => isSC ? this.toggleTarget('sc_heavy') : this.onSHAClick(); document.getElementById('sk-3').onclick = () => { this.kqMenuOpen = !this.kqMenuOpen; this.renderSkills(); }; document.getElementById('sk-4').onclick = () => this.onKQSwapClick();
        if (this.kqMenuOpen) { document.getElementById('kqm-coin').onclick = () => this.executeKQDetonate('coin'); document.getElementById('kqm-bub').onclick = () => this.executeKQDetonate('bubble'); document.getElementById('kqm-mark').onclick = () => { this.kqMenuOpen = false; this.toggleTarget('kq_mark'); }; document.getElementById('kqm-boom').onclick = () => this.executeKQDetonate('mark'); }
      }
    }

    renderMoves() {
      const h = this.engine.history; this.$empty.style.display = h.length ? 'none' : 'block'; let out = '', pair = [], num = 1;
      const bTag = it => it?.badge ? `<span class="mv-tag" style="background:${it.badge.color};">${it.badge.icon}</span>` : '';
      const flush = () => { if (!pair.length) return; const w = pair[0], b = pair[1]; out += `<div class="move-row"><div class="move-num">${num++}.</div><div class="move-cell${w.latest ? ' latest' : ''}">${bTag(w)}${w.san}</div><div class="move-cell${b?.latest ? ' latest' : ''}">${b ? bTag(b) + b.san : ''}</div></div>`; pair = []; };
      h.forEach((it, idx) => { if (it.skillRow) { flush(); out += `<div class="move-sk-row ${it.kind || ''}"><span>${it.text}</span>${bTag(it)}</div>`; } else { pair.push({ ...it, latest: idx === h.length - 1 }); if (pair.length === 2) flush(); } });
      flush(); this.$moves.innerHTML = out; this.$scroll.scrollTop = this.$scroll.scrollHeight;
    }

    renderBars() {
      const { wScore, bScore, diff } = this.engine.getMaterialStats();
      const meta = { dio:{cls:'dio',ico:'🧛',tag:'DIO',lbl:'DIO'}, sp:{cls:'sp',ico:'⭐',tag:'SP',lbl:'Star Platinum'}, kc:{cls:'kc',ico:'👁',tag:'KC',lbl:'King Crimson'}, kq:{cls:'kq',ico:'💣',tag:'KQ',lbl:'Killer Queen'}, tusk:{cls:'tusk',ico:'💅',tag:'TUSK',lbl:'Tusk'} };
      const fill = (pre, col) => {
        const opp = col === 'w' ? 'b' : 'w', m = meta[this.chars[col]], sc = col === 'w' ? wScore : bScore;
        const av = document.getElementById(`${pre}-av`); av.className = 'avatar ' + m.cls; av.textContent = m.ico;
        document.getElementById(`${pre}-name`).textContent = col === 'w' ? 'Белые' : (this.mode === 'bot' ? `Бот (${this.botElo})` : 'Чёрные');
        const tag = document.getElementById(`${pre}-tag`); tag.className = 'char-tag ' + m.cls;
        tag.textContent = this.chars[col] === 'tusk' ? `TUSK ${this.engine.tusk[col].act}` : m.tag;
        const pts = document.getElementById(`${pre}-pts`); pts.textContent = `${sc} очк.`; pts.classList.add('show');
        const list = [...this.engine.captured[col]].sort((a, b) => ORD[b] - ORD[a]), adv = col === 'w' ? diff : -diff;
        document.getElementById(`${pre}-cap`).innerHTML = list.map(t => `<div class="cap-mini">${PIECE_SVGS[opp + t]}</div>`).join('') + (adv > 0 ? `<span class="mat-adv">+${adv}</span>` : '');
      };
      fill('top', this.flipped ? 'w' : 'b'); fill('bot', this.flipped ? 'b' : 'w');
      document.getElementById('match-header').textContent = `${meta[this.chars.w].lbl} vs ${meta[this.chars.b].lbl}`;
    }

    updateStatus() {
      const go = this.engine.gameOver, dot = document.getElementById('status-dot'), txt = document.getElementById('status-text');
      document.getElementById('move-num-label').textContent = `Ход ${this.engine.fullMove}`;
      if (go) { dot.className = go.winner === 'b' ? 'b' : ''; txt.textContent = go.winner ? `${go.winner === 'w' ? 'Белые' : 'Чёрные'} победили!` : `Ничья`; }
      else if (this.engine.timeStop) { dot.className = 'ts'; txt.textContent = `СТОП ВРЕМЕНИ • ${this.engine.timeStop.left}/3`; }
      else if (this.engine.erasedTime) { dot.className = 'kc'; txt.textContent = `СТЕРТОЕ ВРЕМЯ • ${this.engine.erasedTime.left}/3`; }
      else if (this.chars[this.engine.turn] === 'tusk' && this.engine.tusk[this.engine.turn].holePos) { dot.className = 'tusk'; txt.textContent = 'В ДЫРЕ — вылези!'; }
      else if (this.engine.inCheck(this.engine.turn)) { dot.className = 'chk'; txt.textContent = 'ШАХ!'; }
      else { dot.className = this.engine.turn === 'b' ? 'b' : ''; txt.textContent = this.engine.turn === 'w' ? 'Ход белых' : 'Ход чёрных'; }
    }

    tickClock() { if (this.anim || this.engine.gameOver || !this.clockOn || this.engine.timeStop || this.engine.erasedTime) return; const t = this.engine.turn; this.clocks[t] = Math.max(0, this.clocks[t] - 0.1); this.renderClocks(); if (this.clocks[t] <= 0) { this.clockOn = false; this.engine.gameOver = { winner: t === 'w' ? 'b' : 'w', reason: 'Время вышло' }; this.render(); this.showModal(); } }
    renderClocks() { const fmt = s => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`; const set = (id, c) => { const el = document.getElementById(id); el.textContent = fmt(this.clocks[c]); el.className = 'clock'; if (!this.engine.gameOver && this.engine.turn === c) el.classList.add(c === 'w' ? 'aw' : 'ab'); if (this.clocks[c] <= 30 && this.clocks[c] > 0) el.classList.add('low'); }; set('top-clock', this.flipped ? 'w' : 'b'); set('bot-clock', this.flipped ? 'b' : 'w'); }

    showModal() {
      const go = this.engine.gameOver; if (!go) return;
      document.getElementById('mtitle').textContent = !go.winner ? 'Ничья!' : `${go.winner === 'w' ? 'Белые' : 'Чёрные'} победили!`;
      document.getElementById('mreason').textContent = go.reason;
      const fmtStats = col => {
        const c = this.engine.evalStats[col].counts;
        return `!! ${c.brilliant} • ! ${c.great} • ★ ${c.best}<br/>?! ${c.inacc} • ? ${c.mistake} • ?? ${c.blunder}`;
      };
      document.getElementById('acc-w').textContent = `${this.engine.getAccuracy('w')}%`;
      document.getElementById('acc-b').textContent = `${this.engine.getAccuracy('b')}%`;
      document.getElementById('acc-w-stats').innerHTML = fmtStats('w');
      document.getElementById('acc-b-stats').innerHTML = fmtStats('b');
      this.$modal.classList.add('open');
    }
  }

  new App();
})();
