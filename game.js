/* Bizarre Chess • FX Core (Fast 18-Shard Voronoi 3D), 8 Stands (incl. Tusk 1–4) & App (File 4/4) */
(() => {
  'use strict';

  const { ASSETS, DB, SFX, ChessEngine } = window.BC;
  const {
    PIECE_SVGS, DIO_RING_SVG, SP_RING_SVG, KC_RING_SVG, KQ_RING_SVG, SC_RING_SVG, TUSK_RING_SVG,
    SP_ORA_ARM_SVG, SP_SF_HAND_SVG, TUSK_ARM_SVG, TUSK_NAIL_SVG, TUSK_DRILL_CONE_SVG, TUSK_HOLE_SVG,
    KC_PIERCE_FIST_SVG, KQ_SHA_SVG, KQ_HAND_SVG, KQ_SEAL_SVG, KQ_COIN_SVG, KQ_SKULL_SVG,
    ORANGE_WINGS_SVG, KNIFE_SVG, ZUDOO_SVG, USER_ROLLER_SVG,
    VALS, ORD, FILES, KNIFE_R_PCT, ANIME_SFX_SLOTS, MOVE_META, getTuskAct
  } = ASSETS;

  function clipPolyToUnit(poly) {
    const edges = [
      { in: p => p.x >= 0, hit: (a, b) => ({ x: 0, y: a.y + (b.y - a.y) * (-a.x / ((b.x - a.x) || 1e-6)) }) },
      { in: p => p.x <= 1, hit: (a, b) => ({ x: 1, y: a.y + (b.y - a.y) * ((1 - a.x) / ((b.x - a.x) || 1e-6)) }) },
      { in: p => p.y >= 0, hit: (a, b) => ({ x: a.x + (b.x - a.x) * (-a.y / ((b.y - a.y) || 1e-6)), y: 0 }) },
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
     1. FX CORE (60 FPS, Zero shadowBlur Lag, True Jagged Voronoi 3D Shards)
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
      this.callout = document.getElementById('fx-callout'); this.spot = document.getElementById('active-spotlight');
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
      this.fireballs = []; this.starbursts = []; this.shatter3D = []; this.shatter3DTime = 0; this.shatter3DActive = false;
      this.kcStars = []; this.kcNebulaPos = { fx: 0.65, fy: 0.35 };
      this.ambientDust = Array.from({ length: 20 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 9, vy: -(4 + Math.random() * 11), r: 1 + Math.random() * 1.6, a: 0.12 + Math.random() * 0.22, ph: Math.random() * 6.28 }));
      this.tiltRX = 0; this.tiltRY = 0; this.tiltVX = 0; this.tiltVY = 0;
      this.speedLines = 0; this.speedColor = '#ffd43b'; this.shake = 0;
      this.clockSpin = false; this.clockSpinDir = -1; this.clockAng = 0; this.clockSec = 0; this.tickTimer = null; this.tickHigh = true;
      this.motesOn = false; this.kcVoidOn = false; this.cam = { fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 };
      this.running = false; this.aborted = false; this.lastT = 0;

      this.resize(); addEventListener('resize', () => this.resize());
      this.startLoop();
    }

    buildClockTicks() {
      let h = ''; for (let i = 0; i < 60; i++) { const r = (i / 60) * 360 * Math.PI / 180, mj = i % 5 === 0, r1 = mj ? 156 : 162, r2 = 170; h += `<line x1="${(200+Math.sin(r)*r1).toFixed(1)}" y1="${(204-Math.cos(r)*r1).toFixed(1)}" x2="${(200+Math.sin(r)*r2).toFixed(1)}" y2="${(204-Math.cos(r)*r2).toFixed(1)}" stroke="${mj?'#ffd43b':'#8ce8ff'}" stroke-width="${mj?3.2:1.4}" stroke-linecap="round"/>`; }
      document.getElementById('ac-ticks').innerHTML = h;
    }
    setSpotlight(fx, fy, col) { this.spot.style.left = `${fx * 100}%`; this.spot.style.top = `${fy * 100}%`; this.spot.style.background = `radial-gradient(circle, ${col} 0%, rgba(0,0,0,0) 70%)`; }
    addBoardTilt(fx, fy, p = 1) { this.tiltVY += (fx - 0.5) * 42 * p; this.tiltVX -= (fy - 0.5) * 36 * p; }
    setClockSpin(on, dir = -1) { this.clockSpin = on; this.clockSpinDir = dir; this.clockEl.classList.toggle('spinning', on); }
    stepClock(deg = 6, aud = true) { this.clockSec += deg; this.acSec.setAttribute('transform', `rotate(${this.clockSec} 200 204)`); this.acMin.setAttribute('transform', `rotate(${60 + this.clockSec * 0.08} 200 204)`); this.acG1.setAttribute('transform', `rotate(${this.clockSec * 1.2} 200 204)`); this.acG2.setAttribute('transform', `rotate(${-this.clockSec * 1.8} 200 204)`); this.clockEl.classList.add('tick-pulse'); setTimeout(() => this.clockEl.classList.remove('tick-pulse'), 140); if (aud) { this.tickHigh = !this.tickHigh; this.sfx.clockTick(this.tickHigh); } }
    startClockTicking(ms = 820, aud = true) { this.stopClockTicking(); this.stepClock(6, aud); this.tickTimer = setInterval(() => this.stepClock(6, aud), ms); }
    stopClockTicking() { if (this.tickTimer) { clearInterval(this.tickTimer); this.tickTimer = null; } }
    setRollerMarkup(h) { this.rWrap.innerHTML = h; }
    setArmMarkup(h) { this.spArmHtml = h; }
    resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5); // Cap DPR at 1.5 for guaranteed 60 FPS!
      this.sc.width = Math.floor(innerWidth * dpr); this.sc.height = Math.floor(innerHeight * dpr); this.sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.kcC.width = Math.floor(innerWidth * dpr); this.kcC.height = Math.floor(innerHeight * dpr); this.kcCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const [cv, ct] of [[this.bc, this.bCtx], [this.cc, this.cCtx], [this.blC, this.blCtx]]) { const w = cv.offsetWidth, h = cv.offsetHeight; if (w > 0) { cv.width = Math.floor(w * dpr); cv.height = Math.floor(h * dpr); ct.setTransform(dpr, 0, 0, dpr, 0, 0); } }
    }
    toBC(fx, fy) { const w = this.bc.offsetWidth || 600, h = this.bc.offsetHeight || 600; return { x: ((fx + 0.42) / 1.84) * w, y: ((fy + 0.42) / 1.84) * h }; }
    startLoop() { if (this.running) return; this.running = true; this.lastT = performance.now(); const tick = (now) => { if (!this.running) return; const dt = Math.min((now - this.lastT) / 1000, 0.05); this.lastT = now; this.update(dt); this.render(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    setAmbientTS(on) { this.motesOn = on; if (on && !this.motes.length) { for (let i = 0; i < 32; i++) this.motes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - 0.5) * 14, vy: -(4 + Math.random() * 14), r: 1.4 + Math.random() * 2.5, ph: Math.random() * 6.28, col: i % 2 === 0 ? '#a7e8ff' : '#ffe07d' }); } if (!on) this.motes = []; }
    setKCVoid(on, nx = 0.6, ny = 0.35) { this.kcVoidOn = on; this.kcNebulaPos = { fx: nx, fy: ny }; document.body.classList.toggle('kc-void-on', on); if (on) { if (!this.kcStars.length) this.kcStars = Array.from({ length: 90 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 0.9 + Math.random() * 2.2, z: 0.3 + Math.random() * 1.2, ph: Math.random() * 6.28, col: Math.random() < 0.28 ? '#ff3868' : (Math.random() < 0.4 ? '#b9a5ff' : '#f4f2ff') })); this.menaces.forEach(m => m.classList.add('on')); } else { this.kcStars = []; if (!document.body.classList.contains('time-stopped')) this.menaces.forEach(m => m.classList.remove('on')); } }
    applyCam() { const W = this.rig.offsetWidth || 540, H = this.rig.offsetHeight || 540, sx = (Math.random() - 0.5) * 2 * this.shake, sy = (Math.random() - 0.5) * 2 * this.shake; this.rig.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotateX(${(this.cam.rotX + this.tiltRX).toFixed(2)}deg) rotateY(${this.tiltRY.toFixed(2)}deg) rotateZ(${this.cam.rotZ.toFixed(2)}deg) scale(${this.cam.scale.toFixed(3)}) translate(${((0.5 - this.cam.fx) * W).toFixed(1)}px,${((0.5 - this.cam.fy) * H).toFixed(1)}px)`; }
    trackPoint(fx, fy, sc = 1.32, rZ = 0, rX = 4) { this.cam.fx += (fx - this.cam.fx) * 0.22; this.cam.fy += (fy - this.cam.fy) * 0.22; this.cam.scale += (sc - this.cam.scale) * 0.16; this.cam.rotZ += (rZ - this.cam.rotZ) * 0.14; this.cam.rotX += (rX - this.cam.rotX) * 0.14; }
    tweenCam(to, ms = 360) { return new Promise(res => { const st = { ...this.cam }, t0 = performance.now(); const go = (now) => { if (this.aborted) { res(); return; } const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3); for (const k of ['fx', 'fy', 'scale', 'rotZ', 'rotX']) this.cam[k] = st[k] + (to[k] - st[k]) * e; if (t < 1) requestAnimationFrame(go); else res(); }; requestAnimationFrame(go); }); }
    wait(ms) { return new Promise(res => { const t0 = performance.now(); const c = () => { if (this.aborted || performance.now() - t0 >= ms) res(); else setTimeout(c, Math.min(24, ms - (performance.now() - t0))); }; c(); }); }

    playCutIn(t, s, bg = 'linear-gradient(90deg,#1a040e,#ff1e56,#2b0618)', ms = 960) {
      this.cutinT.textContent = t; this.cutinS.textContent = s; this.cutinEl.style.background = bg;
      this.cutinEl.style.transition = 'none'; this.cutinEl.style.opacity = '1'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(-115%)'; void this.cutinEl.offsetWidth;
      this.cutinEl.style.transition = 'transform 0.22s cubic-bezier(0.16,0.92,0.26,1)'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(0%)';
      setTimeout(() => { this.cutinEl.style.transition = 'transform 0.24s ease-in, opacity 0.2s ease 0.08s'; this.cutinEl.style.transform = 'rotate(-3.5deg) translateX(115%)'; this.cutinEl.style.opacity = '0'; }, ms);
    }
    async hitstop(ms = 80, pal = 'jojo') { const c = pal === 'kq' ? 'kq-invert' : 'jojo-palette'; document.body.classList.add(c); await this.wait(ms); document.body.classList.remove(c); }
    async playKCWipe(ms = 560) { this.sfx.kcWipe(); this.kcWipeEl.style.transition = 'none'; this.kcWipeEl.style.opacity = '1'; this.kcWipeEl.style.transform = 'translateX(-115%) skewX(-10deg)'; void this.kcWipeEl.offsetWidth; this.kcWipeEl.style.transition = `transform ${ms}ms cubic-bezier(0.22,0.85,0.26,1)`; this.kcWipeEl.style.transform = 'translateX(120%) skewX(-10deg)'; await this.wait(ms); this.kcWipeEl.style.opacity = '0'; }
    showCallout(text, fx, fy, col = '#ffd43b', ms = 720) { this.callout.textContent = text; this.callout.style.color = col; this.callout.style.left = `${fx * 100}%`; this.callout.style.top = `${fy * 100}%`; this.callout.style.transition = 'none'; this.callout.style.opacity = '0'; this.callout.style.transform = 'translate(-50%,-50%) scale(0.45) rotate(-6deg)'; void this.callout.offsetWidth; this.callout.style.transition = 'transform 0.16s cubic-bezier(0.18,0.92,0.28,1.25), opacity 0.14s'; this.callout.style.opacity = '1'; this.callout.style.transform = 'translate(-50%,-62%) scale(1.06) rotate(-5deg)'; setTimeout(() => { this.callout.style.transition = 'opacity 0.25s, transform 0.25s'; this.callout.style.opacity = '0'; this.callout.style.transform = 'translate(-50%,-88%) scale(0.92) rotate(-5deg)'; }, ms); }
    flashScreen(col = '#fff6d0', peak = 0.7, ms = 180) { this.flash.style.transition = 'none'; this.flash.style.background = col; this.flash.style.opacity = String(peak); void this.flash.offsetWidth; this.flash.style.transition = `opacity ${ms}ms ease-out`; this.flash.style.opacity = '0'; }
    fireStitchLine() { this.stitch.style.transition = 'none'; this.stitch.style.opacity = '1'; this.stitch.style.transform = 'translateY(-50%) scaleX(0)'; void this.stitch.offsetWidth; this.stitch.style.transition = 'transform 0.36s cubic-bezier(0.18,0.9,0.28,1), opacity 0.36s ease 0.22s'; this.stitch.style.transform = 'translateY(-50%) scaleX(1)'; this.stitch.style.opacity = '0'; }
    rgbSplit(ms = 110) { this.vp.classList.add('rgb-hit'); setTimeout(() => this.vp.classList.remove('rgb-hit'), ms); }
    kcGlitch(ms = 180) { this.vp.classList.add('kc-glitch'); setTimeout(() => this.vp.classList.remove('kc-glitch'), ms); }
    fireDome(cx, cy, bCol = 'rgba(185,232,255,0.96)') { const md = Math.max(innerWidth, innerHeight) * 2.4; this.dome.style.borderColor = bCol; this.dome.style.transition = 'none'; this.dome.style.left = cx + 'px'; this.dome.style.top = cy + 'px'; this.dome.style.width = md + 'px'; this.dome.style.height = md + 'px'; this.dome.style.opacity = '1'; this.dome.style.transform = 'translate(-50%,-50%) scale(0)'; void this.dome.offsetWidth; this.dome.style.transition = 'transform 0.72s cubic-bezier(0.12,0.88,0.22,1), opacity 0.36s ease 0.38s'; this.dome.style.transform = 'translate(-50%,-50%) scale(1)'; this.dome.style.opacity = '0'; }
    emitTrail(fx, fy, cols = ['#fff3a1', '#ffaa00', '#ff4d00'], ringCol = null, int = 1) { this.spawnFlames(fx, fy, Math.round(3 * int), cols); this.spawnSparks(fx, fy, Math.round(4 * int), 200 * int, [...cols, '#fff']); if (ringCol) this.spawnRing(fx, fy, 58 + 26 * int, ringCol, 5, 0.28); }

    /* ★ OPTIMIZED 18-SHARD TRUE IRREGULAR VORONOI 3D POLYGONS (ZERO LAG, ZERO SQUARES!) ★ */
    init3DPolygonShatter(originFx = 0.5, originFy = 0.5) {
      const ringsR = [0, 0.3, 0.7, 1.38], angCounts = [0, 5, 7, 10], ringPts = [];
      for (let ri = 1; ri < ringsR.length; ri++) {
        const cnt = angCounts[ri], arr = []; let ang = Math.random() * Math.PI * 2;
        for (let i = 0; i < cnt; i++) { ang += ((Math.PI * 2) / cnt) * (0.62 + Math.random() * 0.75); const rJ = ringsR[ri] * (0.76 + Math.random() * 0.48); arr.push({ x: originFx + Math.cos(ang) * rJ, y: originFy + Math.sin(ang) * rJ }); }
        arr.sort((a, b) => Math.atan2(a.y - originFy, a.x - originFx) - Math.atan2(b.y - originFy, b.x - originFx));
        ringPts.push(arr);
      }
      const rawPolys = [];
      const r0 = ringPts[0];
      for (let i = 0; i < r0.length; i++) rawPolys.push([{ x: originFx, y: originFy }, r0[i], r0[(i + 1) % r0.length]]);
      for (let ri = 0; ri < ringPts.length - 1; ri++) {
        const inner = ringPts[ri], outer = ringPts[ri + 1];
        for (let i = 0; i < inner.length; i++) {
          const iA = inner[i], iB = inner[(i + 1) % inner.length];
          const midA = Math.atan2(iA.y + iB.y - 2 * originFy, iA.x + iB.x - 2 * originFx);
          const picks = outer.map(op => ({ op, d: Math.abs(Math.atan2(Math.sin(Math.atan2(op.y - originFy, op.x - originFx) - midA), Math.cos(Math.atan2(op.y - originFy, op.x - originFx) - midA))) })).sort((x, y) => x.d - y.d).slice(0, Math.random() < 0.55 ? 3 : 2).map(x => x.op);
          picks.sort((u, v) => Math.atan2(u.y - originFy, u.x - originFx) - Math.atan2(v.y - originFy, v.x - originFx));
          rawPolys.push([iA, iB, ...picks.reverse()]);
        }
      }
      const o = this.toBC(originFx, originFy), prisms = [];
      for (const raw of rawPolys) {
        const cl = clipPolyToUnit(raw); if (cl.length < 3) continue;
        const bcPts = cl.map(q => this.toBC(q.x, q.y));
        let cx = 0, cy = 0; bcPts.forEach(p => { cx += p.x; cy += p.y; }); cx /= bcPts.length; cy /= bcPts.length;
        const area = Math.abs(bcPts.reduce((s, p, i) => { const n = bcPts[(i + 1) % bcPts.length]; return s + p.x * n.y - n.x * p.y; }, 0) / 2);
        if (area < 900) continue;
        const dx = cx - o.x, dy = cy - o.y, dist = Math.hypot(dx, dy) || 1;
        const isL = (Math.floor((cx / (this.bc.offsetWidth || 600)) * 8) + Math.floor((cy / (this.bc.offsetHeight || 600)) * 8)) % 2 === 0;
        prisms.push({ x: cx, y: cy, z: 0, vx: (dx / dist) * (42 + Math.random() * 115), vy: (dy / dist) * (20 + Math.random() * 52) - (30 + Math.random() * 50), vz: 52 + Math.random() * 90, rx: 0, ry: 0, rz: 0, vrx: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 2), vry: (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 2), vrz: (Math.random() - 0.5) * 1.4, thick: 20, local: bcPts.map(p => ({ x: p.x - cx, y: p.y - cy })), baseCol: isL ? [232, 230, 200] : [110, 146, 80], delay: (dist / 420) * 0.72 + Math.random() * 0.14, detached: false, popped: false, life: 2.3 + Math.random() * 0.35 });
      }
      this.shatter3D = prisms.slice(0, 20); this.shatter3DTime = 0; this.shatter3DActive = true;
      document.body.classList.add('board-broken');
    }

    _draw3DPrisms(bc) {
      const fov = 720, ox = (this.bc.offsetWidth || 600) / 2, oy = (this.bc.offsetHeight || 600) / 2;
      const rot = (v, rx, ry, rz) => { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz); const y = v.y * cx - v.z * sx, z = v.y * sx + v.z * cx; const x2 = v.x * cy + z * sy, z2 = -v.x * sy + z * cy; return { x: x2 * cz - y * sz, y: x2 * sz + y * cz, z: z2 }; };
      const proj = (p, px, py, pz) => { const wx = px + p.x, wy = py + p.y, wz = pz + p.z, s = fov / Math.max(120, fov - wz); return { sx: ox + (wx - ox) * s, sy: oy + (wy - oy) * s, z: wz }; };
      const ord = [...this.shatter3D].sort((a, b) => a.z - b.z);
      for (const m of ord) {
        const a = m.detached ? Math.min(1, m.life / 1.0) : 1; if (a <= 0.03) continue;
        const n = m.local.length, ht = m.thick / 2, tW = [], bW = [];
        for (let i = 0; i < n; i++) { const lv = m.local[i]; tW.push(proj(rot({ x: lv.x, y: lv.y, z: ht }, m.rx, m.ry, m.rz), m.x, m.y, m.z)); bW.push(proj(rot({ x: lv.x, y: lv.y, z: -ht }, m.rx, m.ry, m.rz), m.x, m.y, m.z)); }
        bc.save(); bc.globalAlpha = a;
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; bc.beginPath(); bc.moveTo(tW[i].sx, tW[i].sy); bc.lineTo(tW[j].sx, tW[j].sy); bc.lineTo(bW[j].sx, bW[j].sy); bc.lineTo(bW[i].sx, bW[i].sy); bc.closePath(); bc.fillStyle = '#3b0c1c'; bc.fill(); bc.strokeStyle = 'rgba(255,48,96,0.72)'; bc.lineWidth = 1; bc.stroke(); }
        bc.beginPath(); tW.forEach((p, idx) => idx === 0 ? bc.moveTo(p.sx, p.sy) : bc.lineTo(p.sx, p.sy)); bc.closePath();
        const lt = Math.max(0.45, Math.min(1.22, 0.85 + Math.sin(m.rx) * 0.25)), [r, g, b] = m.baseCol;
        bc.fillStyle = `rgb(${Math.min(255, Math.round(r * lt))},${Math.min(255, Math.round(g * lt))},${Math.min(255, Math.round(b * lt))})`; bc.fill();
        bc.strokeStyle = '#ff3666'; bc.lineWidth = 1.8; bc.stroke(); bc.restore();
      }
    }

    async spawnCinemaExplosion(fx, fy, { palette = 'kq', scale = 1.0, implosion = true } = {}) {
      const palMap = {
        kq: { core:'#fff', mid:'#ffd43b', hot:'#ff5eb8', edge:'#5e0f4e', sparks:['#fff','#ffd43b','#ff78c8','#d946ef'], ring:'#ff78c8' },
        bub: { core:'#fff', mid:'#a7ffeb', hot:'#ff6ec7', edge:'#134e4a', sparks:['#fff','#6ef5b8','#ff78c8','#ffd43b'], ring:'#6ef5b8' },
        sha: { core:'#fff', mid:'#ffe066', hot:'#ff6b00', edge:'#2d140a', sparks:['#fff','#ffd43b','#ff7b00','#ff2b55'], ring:'#ffd43b' },
        tusk: { core:'#fff', mid:'#ffe98a', hot:'#ff6eb4', edge:'#183b5c', sparks:['#fff','#ffd43b','#ff6eb4','#5ce1ff'], ring:'#5ce1ff' }
      };
      const pal = palMap[palette] || palMap.kq;
      if (implosion) { this.sfx.kqImplode(); this.spawnRing(fx, fy, 175 * scale, pal.ring, 7, 0.22); await this.wait(180); }
      this.addBoardTilt(fx, fy, 1.2 * scale); await this.hitstop(75, palette === 'kq' ? 'kq' : 'jojo');
      this.flashScreen(pal.core, 0.9, 250); this.rgbSplit(170); this.shake = 30 * scale;
      const p = this.toBC(fx, fy);
      this.starbursts.push({ x: p.x, y: p.y, r: 190 * scale, rays: 16, rot: Math.random() * Math.PI, col: pal.mid, core: pal.core, life: 0.34, maxLife: 0.34 });
      for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * 56 * scale; this.fireballs.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.7, vx: Math.cos(a) * (40 + Math.random() * 92) * scale, vy: -(28 + Math.random() * 88) * scale, r: (22 + Math.random() * 34) * scale, maxR: (64 + Math.random() * 52) * scale, colCore: pal.core, colMid: pal.mid, colHot: pal.hot, colEdge: pal.edge, life: 0.65 + Math.random() * 0.45, maxLife: 1.1 }); }
      for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, spd = (100 + Math.random() * 195) * scale; this.dust.push({ x: p.x, y: p.y + 8, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd * 0.46 - 16, r: (14 + Math.random() * 20) * scale, grow: 32 * scale, life: 0.9 + Math.random() * 0.5, maxLife: 1.4 }); }
      this.spawnRing(fx, fy, 300 * scale, pal.core, 17 * scale, 0.52); this.spawnRing(fx, fy, 235 * scale, pal.hot, 13 * scale, 0.44);
      this.spawnSmoke(fx, fy, Math.round(28 * scale), 102 * scale, 1.3); this.spawnSparks(fx, fy, Math.round(52 * scale), 500 * scale, pal.sparks);
      this.spawnDebris(fx, fy, Math.round(28 * scale), [pal.mid, pal.hot, '#2b2421', '#e8e5d8']);
      const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600;
      this.scorchMarks.push({ x: fx * lw, y: fy * lh, r: 84 * scale, life: 10.5, maxLife: 10.5 });
      this.seismic(fy * 8 - 0.5, fx * 8 - 0.5, 1.35 * scale);
      if (palette === 'kq' || palette === 'sha') {
        const sk = document.createElement('div'); sk.style.cssText = `position:absolute;width:${30 * scale}%;aspect-ratio:1/1;left:${fx * 100}%;top:${fy * 100}%;transform:translate(-50%,-50%) scale(0.28);pointer-events:none;z-index:40;`;
        sk.innerHTML = KQ_SKULL_SVG; this.aLayer.appendChild(sk); void sk.offsetWidth;
        sk.style.transition = 'transform 0.64s cubic-bezier(0.16,0.9,0.28,1), opacity 0.4s ease 0.24s'; sk.style.transform = 'translate(-50%,-50%) scale(1.6)'; sk.style.opacity = '0'; setTimeout(() => sk.remove(), 750);
      }
    }

    spawnBloodBurst(fx, fy, dirAng = null, int = 1.0) { const p = this.toBC(fx, fy), cols = ['#ff0a2f', '#c9001f', '#850016', '#ff405e']; for (let i = 0; i < Math.round(38 * int); i++) { const a = dirAng !== null ? dirAng + (Math.random() - 0.5) * 1.45 : Math.random() * Math.PI * 2, spd = (140 + Math.random() * 400) * int; this.bloodDrops.push({ x: p.x, y: p.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 75, r: 2.5 + Math.random() * 7, col: cols[i % cols.length], life: 0.5 + Math.random() * 0.6, maxLife: 1.1 }); } const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600; this.bloodPuddles.push({ x: fx * lw, y: fy * lh, r: 26 * int, alpha: 0.9, col: '#9c0018', life: 5.5, maxLife: 5.5 }); }
    shatterPieceFrozen(fx, fy, col) { const p = this.toBC(fx, fy), isW = col === 'w', cols = isW ? ['#fffdf7', '#e8e2d5', '#ffd970', '#a8eeff'] : ['#3c3547', '#1d1a24', '#b39eff', '#ffcf70']; this.sfx.shardFreeze(); this.spawnRing(fx, fy, 115, '#8ce8ff', 8, 0.34); for (let i = 0; i < 32; i++) { const ang = (i / 32) * Math.PI * 2, spd = 130 + Math.random() * 260, sz = 4 + Math.random() * 9; this.frozenShards.push({ cx: p.x, cy: p.y, x: p.x, y: p.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 20, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 16, ang, sz, col: cols[i % cols.length], rim: isW ? '#6ecfff' : '#c69cff', state: 'burst', age: 0, freezeAt: 0.14 + Math.random() * 0.08, life: 1.0, maxLife: 1.0, ph: Math.random() * 6.28 }); } }
    releaseFrozenShards() { if (!this.frozenShards.length) return; this.sfx.shardScatter(); for (const s of this.frozenShards) { s.state = 'scatter'; const bs = 260 + Math.random() * 420; s.vx = Math.cos(s.ang) * bs; s.vy = Math.sin(s.ang) * bs - 120; s.life = 0.85 + Math.random() * 0.4; s.maxLife = s.life; } this.shake = Math.max(this.shake, 14); }
    seedCracks(fx, fy, cnt = 7, maxL = 0.58, col = '#ff1e56') { this.cracks = []; for (let i = 0; i < cnt; i++) { let a = (i / cnt) * Math.PI * 2 + (Math.random() - 0.5) * 0.24, x = fx, y = fy; const pts = [{ x, y }]; for (let s = 1; s <= 5; s++) { a += (Math.random() - 0.5) * 0.45; x += Math.cos(a) * (maxL / 5); y += Math.sin(a) * (maxL / 5); pts.push({ x, y }); } this.cracks.push({ pts, progress: 0, alpha: 1, col }); } }
    spawnFlames(fx, fy, n = 12, cs = ['#fff3a1', '#ffaa00', '#ff4d00']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) this.flames.push({ x: p.x + (Math.random() - 0.5) * 42, y: p.y + 8, vx: (Math.random() - 0.5) * 40, vy: -(90 + Math.random() * 170), r: 8 + Math.random() * 14, col: cs[i % cs.length], life: 0.28 + Math.random() * 0.28, maxLife: 0.56 }); }
    spawnFeathers(fx, fy, n = 12) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const sd = Math.random() < 0.5 ? -1 : 1; this.feathers.push({ x: p.x + sd * (12 + Math.random() * 52), y: p.y, vx: sd * (35 + Math.random() * 88), vy: 18 + Math.random() * 54, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 6, ph: Math.random() * 6.28, sz: 7 + Math.random() * 6, col: i % 3 === 0 ? '#ffe268' : '#ff8c1a', life: 0.9 + Math.random() * 0.7, maxLife: 1.6 }); } }
    spawnSlash(fx, fy, ang, col = '#ff3855', len = 115) { const p = this.toBC(fx, fy); this.slashes.push({ x: p.x, y: p.y, ang, len, col, life: 0.26, maxLife: 0.26 }); }
    spawnSmoke(fx, fy, n = 22, spread = 80, mul = 1) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * spread; this.smoke.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d * 0.5 - 8, vx: Math.cos(a) * (24 + Math.random() * 68), vy: -18 - Math.random() * 58, r: 20 + Math.random() * 32, grow: 20 + Math.random() * 26, life: (0.9 + Math.random() * 0.6) * mul, maxLife: 1.5 * mul, base: '#4e3e3b', mid: '#8b7266', lit: '#d8bfa8' }); } }
    spawnSparks(fx, fy, n = 16, spd = 300, cols = ['#fff9c4', '#ffd43b', '#ff8c1a']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = spd * (0.3 + Math.random() * 0.9); this.sparks.push({ x: p.x + (Math.random() - 0.5) * 24, y: p.y + (Math.random() - 0.5) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 45, sz: 2 + Math.random() * 3.4, col: cols[i % cols.length], life: 0.2 + Math.random() * 0.34, maxLife: 0.54 }); } }
    spawnRing(fx, fy, maxR = 160, col = '#ffd43b', lw = 8, dur = 0.34) { const p = this.toBC(fx, fy); this.rings.push({ x: p.x, y: p.y, r: 10, maxR, col, lw, life: dur, maxLife: dur }); }
    spawnDebris(fx, fy, n = 20, cols = ['#f5be5b', '#edebd6', '#2d2732']) { const p = this.toBC(fx, fy); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 140 + Math.random() * 320; this.debris.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a) * v) - 85 - Math.random() * 165, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18, w: 5 + Math.random() * 8, h: 4 + Math.random() * 6, col: cols[i % cols.length], life: 0.78 + Math.random() * 0.5, maxLife: 1.28 }); } }
    spawnBolt(fx, fy, rad = 90, col = '#ffd43b') { const p = this.toBC(fx, fy), a1 = Math.random() * Math.PI * 2, a2 = a1 + 1.3 + Math.random() * 1.5, pts = []; for (let i = 0; i <= 4; i++) { const t = i / 4, a = a1 + (a2 - a1) * t, rr = rad * (0.72 + Math.random() * 0.45); pts.push({ x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr * 0.7 }); } this.bolts.push({ pts, col, life: 0.14, maxLife: 0.14 }); }
    spawnWindInward(fx, fy, n = 14) { const c = this.toBC(fx, fy); for (let i = 0; i < n; i++) this.winds.push({ cx: c.x, cy: c.y, ang: Math.random() * Math.PI * 2, r: 150 + Math.random() * 150, vr: -(230 + Math.random() * 170), col: i % 2 === 0 ? '#a0f2ff' : '#cf98ff', lw: 2.2, life: 0.52 + Math.random() * 0.22, maxLife: 0.74 }); }
    spawnGhost(fx, fy, svg, sx, sy, rot) { const el = document.createElement('div'); el.className = 'k-ghost'; const tr = `translate(-50%,-86%) scale(${sx.toFixed(2)},${sy.toFixed(2)}) rotate(${rot.toFixed(1)}deg)`; el.style.left = `${fx * 100}%`; el.style.top = `${fy * 100}%`; el.style.transform = tr; el.style.setProperty('--gt', tr); el.innerHTML = svg; this.kGhosts.appendChild(el); setTimeout(() => el.remove(), 250); }
    spawnAfterimage(fx, fy, svg, dur = 420) { const el = document.createElement('div'); el.className = 'kc-afterimage'; el.style.left = `${(fx - 0.0625) * 100}%`; el.style.top = `${(fy - 0.0625) * 100}%`; el.innerHTML = svg; this.aLayer.appendChild(el); void el.offsetWidth; el.style.transition = `opacity ${dur}ms ease-out, transform ${dur}ms ease-out`; el.style.opacity = '0'; el.style.transform = 'scale(1.14)'; setTimeout(() => el.remove(), dur + 40); }
    seismic(cR, cC, str = 1) { document.querySelectorAll('#pieces-layer .piece').forEach(el => { const r = +el.dataset.r, c = +el.dataset.c, d = Math.hypot(r - cR, c - cC); if (d < 0.7 || d > 4.6) return; const f = (1 - d / 4.8) * str; setTimeout(() => { el.style.transition = 'transform 0.14s cubic-bezier(0.2,0.9,0.2,1)'; el.style.transform = `translate(${((c - cC) / (d || 1) * 9 * f).toFixed(1)}px,${(-20 * f).toFixed(1)}px)`; setTimeout(() => { el.style.transform = ''; }, 155); }, d * 22); }); }

    update(dt) {
      this.shake = Math.max(0, this.shake - dt * 38);
      this.tiltVX += (-this.tiltRX * 120 - this.tiltVX * 11) * dt; this.tiltVY += (-this.tiltRY * 120 - this.tiltVY * 11) * dt;
      this.tiltRX += this.tiltVX * dt; this.tiltRY += this.tiltVY * dt;
      for (const d of this.ambientDust) { d.ph += dt * 1.6; d.x += d.vx * dt + Math.sin(d.ph) * 5 * dt; d.y += d.vy * dt; if (d.y < -10) { d.y = innerHeight + 10; d.x = Math.random() * innerWidth; } }
      if (this.shatter3DActive) {
        this.shatter3DTime += dt; let alive = 0;
        for (const m of this.shatter3D) {
          if (this.shatter3DTime < m.delay) { m.z = Math.min(14, m.z + dt * 32); alive++; }
          else { if (!m.detached) { m.detached = true; if (!m.popped && Math.random() < 0.45) { m.popped = true; this.sfx.glassCrackStep(0.95); } } m.life -= dt; if (m.life <= 0) continue; alive++; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.vy += 340 * dt; m.rx += m.vrx * dt; m.ry += m.vry * dt; m.rz += m.vrz * dt; }
        }
        if (!alive) { this.shatter3D = []; this.shatter3DActive = false; document.body.classList.remove('board-broken'); }
      }
      if (this.clockSpin) { this.clockAng += this.clockSpinDir * dt * 920; this.acHour.setAttribute('transform', `rotate(${300 + this.clockAng * 0.18} 200 204)`); this.acMin.setAttribute('transform', `rotate(${60 + this.clockAng} 200 204)`); this.acSec.setAttribute('transform', `rotate(${this.clockAng * 1.6} 200 204)`); this.acG1.setAttribute('transform', `rotate(${this.clockAng * 0.7} 200 204)`); this.acG2.setAttribute('transform', `rotate(${-this.clockAng * 1.1} 200 204)`); }
      for (const m of this.motes) { m.ph += dt * 2; m.x += m.vx * dt; m.y += m.vy * dt; if (m.y < -10) { m.y = innerHeight + 10; m.x = Math.random() * innerWidth; } }
      if (this.kcVoidOn) for (const s of this.kcStars) { s.ph += dt * 2.2; s.y -= dt * 16 * s.z; if (s.y < -10) { s.y = innerHeight + 10; s.x = Math.random() * innerWidth; } }
      for (let i = this.fireballs.length - 1; i >= 0; i--) { const f = this.fireballs[i]; f.life -= dt; if (f.life <= 0) { this.fireballs.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.r += (f.maxR - f.r) * dt * 4.2; }
      for (let i = this.dust.length - 1; i >= 0; i--) { const d = this.dust[i]; d.life -= dt; if (d.life <= 0) { this.dust.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.92; d.r += d.grow * dt; }
      for (let i = this.starbursts.length - 1; i >= 0; i--) { if ((this.starbursts[i].life -= dt) <= 0) this.starbursts.splice(i, 1); }
      for (let i = this.scorchMarks.length - 1; i >= 0; i--) { if ((this.scorchMarks[i].life -= dt) <= 0) this.scorchMarks.splice(i, 1); }
      for (let i = this.bloodDrops.length - 1; i >= 0; i--) { const d = this.bloodDrops[i]; d.life -= dt; if (d.life <= 0) { this.bloodDrops.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 680 * dt; }
      for (let i = this.bloodPuddles.length - 1; i >= 0; i--) { if ((this.bloodPuddles[i].life -= dt) <= 0) this.bloodPuddles.splice(i, 1); }
      for (let i = this.frozenShards.length - 1; i >= 0; i--) { const s = this.frozenShards[i]; s.ph += dt * 3.2; if (s.state === 'burst') { s.age += dt; const dp = Math.max(0.05, 1 - s.age / s.freezeAt); s.x += s.vx * dt * dp; s.y += s.vy * dt * dp; if (s.age >= s.freezeAt) s.state = 'frozen'; } else if (s.state === 'scatter') { s.life -= dt; if (s.life <= 0) { this.frozenShards.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 760 * dt; } }
      for (let i = this.flames.length - 1; i >= 0; i--) { const f = this.flames[i]; f.life -= dt; if (f.life <= 0) { this.flames.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; f.r *= 0.95; }
      for (let i = this.feathers.length - 1; i >= 0; i--) { const f = this.feathers[i]; f.life -= dt; if (f.life <= 0) { this.feathers.splice(i, 1); continue; } f.ph += dt * 4; f.x += f.vx * dt + Math.sin(f.ph) * 24 * dt; f.y += f.vy * dt; }
      for (let i = this.slashes.length - 1; i >= 0; i--) { if ((this.slashes[i].life -= dt) <= 0) this.slashes.splice(i, 1); }
      for (let i = this.winds.length - 1; i >= 0; i--) { const w = this.winds[i]; w.life -= dt; if (w.life <= 0 || w.r <= 12) { this.winds.splice(i, 1); continue; } w.r += w.vr * dt; w.ang += dt * 2.4; }
      for (let i = this.smoke.length - 1; i >= 0; i--) { const s = this.smoke[i]; s.life -= dt; if (s.life <= 0) { this.smoke.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.grow * dt; }
      for (let i = this.sparks.length - 1; i >= 0; i--) { const s = this.sparks[i]; s.life -= dt; if (s.life <= 0) { this.sparks.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 360 * dt; }
      for (let i = this.debris.length - 1; i >= 0; i--) { const d = this.debris[i]; d.life -= dt; if (d.life <= 0) { this.debris.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 860 * dt; d.rot += d.vr * dt; }
      for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.life -= dt; if (r.life <= 0) { this.rings.splice(i, 1); continue; } r.r = 10 + (r.maxR - 10) * (1 - Math.pow(r.life / r.maxLife, 3)); }
      for (let i = this.arcs.length - 1; i >= 0; i--) { const a = this.arcs[i]; a.life -= dt; a.ang += a.spd * dt; if (a.life <= 0) this.arcs.splice(i, 1); }
      for (let i = this.bolts.length - 1; i >= 0; i--) { if ((this.bolts[i].life -= dt) <= 0) this.bolts.splice(i, 1); }
      if (this.shake > 0.1 || Math.abs(this.tiltRX) > 0.05 || Math.abs(this.tiltRY) > 0.05 || document.body.classList.contains('cine')) this.applyCam(); else this.rig.style.transform = '';
    }

    render() {
      const kCtx = this.kcCtx; kCtx.clearRect(0, 0, innerWidth, innerHeight);
      if (this.kcVoidOn) { const nx = innerWidth * this.kcNebulaPos.fx, ny = innerHeight * this.kcNebulaPos.fy; const ng = kCtx.createRadialGradient(nx, ny, 18, nx, ny, Math.min(innerWidth, innerHeight) * 0.55); ng.addColorStop(0, 'rgba(255,34,88,0.42)'); ng.addColorStop(0.5, 'rgba(110,16,68,0.24)'); ng.addColorStop(1, 'rgba(0,0,0,0)'); kCtx.fillStyle = ng; kCtx.fillRect(0, 0, innerWidth, innerHeight); for (const s of this.kcStars) { kCtx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(s.ph)); kCtx.fillStyle = s.col; kCtx.fillRect(s.x, s.y, s.r, s.r); } kCtx.globalAlpha = 1; }
      const cw = this.cc.offsetWidth || 600, ch = this.cc.offsetHeight || 600, cc = this.cCtx; cc.clearRect(0, 0, cw, ch);
      for (const cr of this.cracks) { if (cr.progress <= 0) continue; const m = Math.max(2, Math.ceil(cr.pts.length * cr.progress)); cc.save(); cc.globalAlpha = cr.alpha; cc.beginPath(); cr.pts.slice(0, m).forEach((p, i) => i === 0 ? cc.moveTo(p.x * cw, p.y * ch) : cc.lineTo(p.x * cw, p.y * ch)); cc.strokeStyle = cr.col; cc.lineWidth = 4; cc.stroke(); cc.strokeStyle = '#fff5f8'; cc.lineWidth = 1; cc.stroke(); cc.restore(); }
      const lw = this.blC.offsetWidth || 600, lh = this.blC.offsetHeight || 600, bl = this.blCtx; bl.clearRect(0, 0, lw, lh);
      for (const sc of this.scorchMarks) { const a = Math.min(0.84, (sc.life / sc.maxLife) * 1.15), g = bl.createRadialGradient(sc.x, sc.y, 4, sc.x, sc.y, sc.r); g.addColorStop(0, `rgba(10,6,8,${a})`); g.addColorStop(0.5, `rgba(42,26,22,${a * 0.7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); bl.fillStyle = g; bl.beginPath(); bl.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2); bl.fill(); }
      for (const p of this.bloodPuddles) { bl.save(); bl.globalAlpha = Math.max(0, Math.min(p.alpha, (p.life / Math.min(1.2, p.maxLife)) * p.alpha)); bl.fillStyle = p.col; bl.beginPath(); bl.ellipse(p.x, p.y, p.r, p.r * 0.76, 0.2, 0, Math.PI * 2); bl.fill(); bl.restore(); }
      const bw = this.bc.offsetWidth || 600, bh = this.bc.offsetHeight || 600, bc = this.bCtx; bc.clearRect(0, 0, bw, bh);
      if (this.shatter3DActive) this._draw3DPrisms(bc);
      for (const d of this.dust) { bc.save(); bc.globalAlpha = Math.max(0, d.life / d.maxLife) * 0.52; bc.fillStyle = '#7d695b'; bc.beginPath(); bc.arc(d.x, d.y, d.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const f of this.flames) { bc.save(); bc.globalAlpha = Math.max(0, f.life / f.maxLife) * 0.9; bc.fillStyle = f.col; bc.beginPath(); bc.ellipse(f.x, f.y, f.r * 0.72, f.r * 1.65, 0, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const f of this.fireballs) { const t = 1 - f.life / f.maxLife; bc.save(); bc.globalAlpha = Math.max(0, 1 - Math.pow(t, 1.8)); bc.fillStyle = t < 0.35 ? f.colCore : (t < 0.65 ? f.colMid : f.colHot); bc.beginPath(); bc.arc(f.x, f.y, f.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const s of this.smoke) { bc.save(); bc.globalAlpha = Math.min(0.9, s.life / s.maxLife); bc.fillStyle = s.mid; bc.beginPath(); bc.arc(s.x, s.y, s.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const sb of this.starbursts) { const a = sb.life / sb.maxLife, rC = sb.r * (1.15 - a * 0.35); bc.save(); bc.globalAlpha = a; bc.translate(sb.x, sb.y); bc.rotate(sb.rot); bc.fillStyle = sb.col; for (let i = 0; i < sb.rays; i++) { const ag = (i / sb.rays) * Math.PI * 2, l = i % 2 === 0 ? rC : rC * 0.56; bc.beginPath(); bc.moveTo(Math.cos(ag - 0.08) * 10, Math.sin(ag - 0.08) * 10); bc.lineTo(Math.cos(ag) * l, Math.sin(ag) * l); bc.lineTo(Math.cos(ag + 0.08) * 10, Math.sin(ag + 0.08) * 10); bc.closePath(); bc.fill(); } bc.restore(); }
      for (const w of this.winds) { bc.save(); bc.globalAlpha = Math.min(1, w.life / w.maxLife * 1.5); bc.strokeStyle = w.col; bc.lineWidth = w.lw; bc.beginPath(); bc.moveTo(w.cx + Math.cos(w.ang - 0.38) * (w.r + 36), w.cy + Math.sin(w.ang - 0.38) * (w.r + 36)); bc.lineTo(w.cx + Math.cos(w.ang) * w.r, w.cy + Math.sin(w.ang) * w.r); bc.stroke(); bc.restore(); }
      for (const r of this.rings) { const a = Math.max(0, r.life / r.maxLife); bc.save(); bc.globalAlpha = a; bc.strokeStyle = r.col; bc.lineWidth = r.lw * a; bc.beginPath(); bc.ellipse(r.x, r.y, r.r, r.r * 0.52, 0, 0, Math.PI * 2); bc.stroke(); bc.restore(); }
      for (const a of this.arcs) { bc.save(); bc.globalAlpha = Math.min(1, (a.life / a.maxLife) * 2.2); bc.strokeStyle = a.col; bc.lineWidth = a.lw; bc.beginPath(); bc.arc(a.x, a.y, a.r, a.ang, a.ang + a.span); bc.stroke(); bc.restore(); }
      for (const b of this.bolts) { bc.save(); bc.globalAlpha = b.life / b.maxLife; bc.strokeStyle = b.col; bc.lineWidth = 3; bc.beginPath(); b.pts.forEach((p, i) => i === 0 ? bc.moveTo(p.x, p.y) : bc.lineTo(p.x, p.y)); bc.stroke(); bc.restore(); }
      for (const sl of this.slashes) { const a = Math.max(0, sl.life / sl.maxLife); bc.save(); bc.globalAlpha = a; bc.translate(sl.x, sl.y); bc.rotate(sl.ang); bc.fillStyle = sl.col; bc.beginPath(); bc.moveTo(-sl.len, 0); bc.lineTo(0, -10 * a); bc.lineTo(sl.len, 0); bc.lineTo(0, 10 * a); bc.closePath(); bc.fill(); bc.restore(); }
      for (const f of this.feathers) { bc.save(); bc.globalAlpha = Math.min(1, (f.life / f.maxLife) * 2); bc.translate(f.x, f.y); bc.rotate(f.rot); bc.fillStyle = f.col; bc.beginPath(); bc.ellipse(0, 0, f.sz, f.sz * 0.32, 0, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const s of this.sparks) { bc.save(); bc.globalAlpha = Math.max(0, s.life / s.maxLife); bc.strokeStyle = s.col; bc.lineWidth = s.sz; bc.beginPath(); bc.moveTo(s.x, s.y); bc.lineTo(s.x - s.vx * 0.036, s.y - s.vy * 0.036); bc.stroke(); bc.restore(); }
      for (const d of this.debris) { bc.save(); bc.globalAlpha = Math.min(1, d.life * 1.8); bc.translate(d.x, d.y); bc.rotate(d.rot); bc.fillStyle = d.col; bc.fillRect(-d.w / 2, -d.h / 2, d.w, d.h); bc.restore(); }
      for (const d of this.bloodDrops) { bc.save(); bc.globalAlpha = Math.max(0, d.life / d.maxLife); bc.fillStyle = d.col; bc.beginPath(); bc.arc(d.x, d.y, d.r, 0, Math.PI * 2); bc.fill(); bc.restore(); }
      for (const sh of this.frozenShards) { bc.save(); bc.globalAlpha = sh.state === 'scatter' ? Math.max(0, sh.life / sh.maxLife) : 0.94; bc.translate(sh.x, sh.y + (sh.state === 'frozen' ? Math.sin(sh.ph) * 1.2 : 0)); bc.rotate(sh.rot); bc.fillStyle = sh.col; bc.fillRect(-sh.sz / 2, -sh.sz / 2, sh.sz, sh.sz * 0.72); bc.restore(); }
      const sw = innerWidth, sh = innerHeight, sc = this.sCtx; sc.clearRect(0, 0, sw, sh);
      for (const d of this.ambientDust) { sc.globalAlpha = d.a; sc.fillStyle = '#ffe8f7'; sc.fillRect(d.x, d.y, d.r, d.r); }
      for (const m of this.motes) { sc.globalAlpha = 0.28 + 0.4 * Math.abs(Math.sin(m.ph)); sc.fillStyle = m.col; sc.beginPath(); sc.arc(m.x, m.y, m.r, 0, Math.PI * 2); sc.fill(); }
      sc.globalAlpha = 1;
      if (this.speedLines > 0.02) { sc.save(); const n = Math.floor(24 * this.speedLines); for (let i = 0; i < n; i++) { const x = Math.random() * sw, y = Math.random() * sh, len = 140 + Math.random() * 260, ang = Math.PI * 0.73; sc.strokeStyle = i % 3 === 0 ? this.speedColor : 'rgba(255,255,255,0.68)'; sc.lineWidth = 2; sc.beginPath(); sc.moveTo(x, y); sc.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); sc.stroke(); } sc.restore(); }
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
      this.setAmbientTS(false); this.setKCVoid(false);
      this.epiFrame.classList.remove('show'); this.epiEye.classList.remove('open');
      this.kqThumb.classList.remove('show', 'pressed'); this.kcWipeEl.style.opacity = '0'; this.cutinEl.style.opacity = '0';
      this.menaces.forEach(m => m.classList.remove('on')); this.vp.classList.remove('rgb-hit', 'kc-glitch');
      document.body.classList.remove('board-broken', 'time-stopped', 'roller-ts', 'cine', 'roller-active', 'sp-aura-bg', 'inhale-bg', 'kc-aura-bg', 'kc-void-on', 'kq-aura-bg', 'tusk-aura-bg', 'jojo-palette', 'kq-invert');
      this.rig.style.transform = '';
    }
  }

  /* =====================================================================
     2. STAND CINEMA MODULES
     ===================================================================== */
  class StandDIO {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playZaWarudo(color, kingV, boardKingEl) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      fx.playCutIn('ZA WARUDO!', 'ТОКИ ЙО ТОМАРЭ', 'linear-gradient(90deg,#1a1204,#d48806,#1e2a5c)', 1040);
      fx.tsSvg.innerHTML = PIECE_SVGS[color + 'K']; fx.tsWings.classList.remove('folded');
      fx.tsActor.style.left = `${kingV.vc * 12.5}%`; fx.tsActor.style.top = `${kingV.vr * 12.5}%`; fx.tsActor.style.opacity = '1'; fx.tsActor.style.transform = 'translateY(0%) scale(1)';
      if (boardKingEl) boardKingEl.style.opacity = '0';
      this.sfx.zaWarudoLong(); fx.tweenCam({ fx: kFx, fy: Math.max(0.28, kFy - 0.1), scale: 1.72, rotZ: -2, rotX: 7 }, 580);
      fx.tsActor.style.transition = 'transform 0.16s ease-out'; fx.tsActor.style.transform = 'translateY(8%) scale(1.06,0.92)';
      fx.emitTrail(kFx, kFy, ['#fff3a1', '#ffaa00', '#ff4d00'], '#ff9d2e', 1.3); fx.spawnFeathers(kFx, kFy, 14); await fx.wait(210);
      fx.tsActor.style.transition = 'transform 0.6s cubic-bezier(0.2,0.88,0.28,1)'; fx.tsActor.style.transform = 'translateY(-190%) scale(1.08)';
      fx.speedLines = 0.68; fx.speedColor = '#ff9d2e';
      for (let i = 0; i < 6; i++) { fx.emitTrail(kFx, Math.max(0.08, kFy - 0.042 * i), ['#fff3a1', '#ffaa00', '#ff4d00'], i % 2 === 0 ? '#ffd43b' : null, 1); await fx.wait(85); }
      const vr = fx.vp.getBoundingClientRect(); fx.fireDome(vr.left + kFx * vr.width, vr.top + Math.max(0.15, kFy - 0.18) * vr.height);
      fx.setClockSpin(true, -1); document.body.classList.add('time-stopped'); fx.menaces.forEach(m => m.classList.add('on')); fx.setAmbientTS(true);
      await fx.hitstop(80, 'jojo'); fx.spawnRing(kFx, Math.max(0.14, kFy - 0.18), 320, '#8ce8ff', 15, 0.66); fx.rgbSplit(170); fx.flashScreen('#d9f5ff', 0.65, 320); fx.shake = 22;
      for (let i = 0; i < 6; i++) { fx.spawnFlames(kFx, Math.max(0.12, kFy - 0.22), 7); await fx.wait(185); }
      fx.setClockSpin(false); fx.speedLines = 0; fx.tsWings.classList.add('folded'); fx.spawnFeathers(kFx, Math.max(0.12, kFy - 0.24), 22); await fx.wait(210);
      fx.tsActor.style.transition = 'transform 0.68s cubic-bezier(0.32,0.08,0.22,1)'; fx.tsActor.style.transform = 'translateY(0%) scale(1)';
      fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 700); await fx.wait(680);
      this.sfx.landingThump(); fx.spawnRing(kFx, kFy + 0.02, 118, '#8ce8ff', 7, 0.34); await fx.wait(110);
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
        const cv = (i % 2 === 0 ? 1 : -1) * 0.07, cX = (sFx + eX) / 2 + px * cv, cY = (sFy + eY) / 2 + py * cv;
        const el = document.createElement('div'); el.className = 'flying-knife'; el.innerHTML = KNIFE_SVG; el.style.left = `${sFx * 100}%`; el.style.top = `${sFy * 100}%`; fx.kLayer.appendChild(el); temp.push(el);
        jobs.push((async () => {
          await fx.wait(i * 50); if (!useClip) this.sfx.knifeThrow(0.92 + (i % 4) * 0.07);
          const t0 = performance.now(), dur = 330;
          await new Promise(res => { const step = (now) => { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 2.5), iv = 1 - e; const cx = iv * iv * sFx + 2 * iv * e * cX + e * e * eX, cy = iv * iv * sFy + 2 * iv * e * cY + e * e * eY; const vx = 2 * iv * (cX - sFx) + 2 * e * (eX - cX), vy = 2 * iv * (cY - sFy) + 2 * e * (eY - cY); let deg = Math.atan2(vy, vx) * 180 / Math.PI; if (e > 0.74) deg += (((fDeg - deg + 540) % 360) - 180) * ((e - 0.74) / 0.26); el.style.left = `${cx * 100}%`; el.style.top = `${cy * 100}%`; el.style.transform = `translate(-50%,-50%) rotate(${deg.toFixed(1)}deg)`; if (Math.random() < 0.4) fx.spawnSparks(cx, cy, 1, 80, tCols); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
          if (frozen) this.sfx.knifeFreeze(); fx.spawnSparks(eX, eY, 4, 120, tCols); fx.shake = 4;
        })());
      }
      await Promise.all(jobs); fx.spawnRing(tFx, tFy, 102, frozen ? '#b894ff' : '#ff3855', 6, 0.34);
      onDone(); temp.forEach(e => e.remove());
      await fx.wait(200); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 260); document.body.classList.remove('cine');
    }
    async playKnifeTrigger(events, onKill) {
      if (!events.length) return; const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      await fx.tweenCam({ fx: (events[0].vc + 0.5) / 8, fy: (events[0].vr + 0.5) / 8, scale: 1.4, rotZ: -1.6, rotX: 4.5 }, 220);
      const halos = []; for (const ev of events) { const h = fx.kLayer.querySelector(`.knife-halo[data-kid="${ev.id}"]`); if (!h) continue; halos.push({ ev, h }); h.querySelectorAll('.blade-item').forEach(b => { const a = +b.dataset.ang; b.style.left = `${50 + Math.cos(a) * 102}%`; b.style.top = `${50 + Math.sin(a) * 102}%`; }); }
      await fx.wait(160); for (const { h } of halos) h.querySelectorAll('.blade-item').forEach(b => { b.style.left = '50%'; b.style.top = '50%'; });
      await fx.wait(100);
      for (const ev of events) {
        const tx = (ev.vc + 0.5) / 8, ty = (ev.vr + 0.5) / 8;
        if (ev.hit) { this.sfx.knifeStab(); await fx.hitstop(70, 'jojo'); fx.spawnSlash(tx, ty, 0.72, '#ff2e4c', 125); fx.spawnSlash(tx, ty, -0.78, '#fff4b0', 110); fx.spawnBloodBurst(tx, ty, null, 0.75); fx.showCallout('ПРОНЗЕНО!', tx, Math.max(0.1, ty - 0.11), '#ff475e', 650); fx.shake = 20; onKill(ev); }
        else { this.sfx.knifeMiss(); fx.spawnSparks(tx, ty, 14, 240, ['#dce8ff']); fx.showCallout('УКЛОН!', tx, Math.max(0.1, ty - 0.11), '#a6d8ff', 650); }
      }
      for (const { h } of halos) h.remove();
      await fx.wait(300); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 280); document.body.classList.remove('cine');
    }
    async playRoadRoller({ attacker, kingEl, targetV, targetC, victimEls, onDestroy }) {
      const fx = this.fx; fx.aborted = false; fx.stopClockTicking();
      const abortClean = () => { const keep = fx.frozenShards; onDestroy(); fx.resetAll(); if (keep.length) { fx.frozenShards = keep; fx.releaseFrozenShards(); } };
      document.body.classList.add('cine', 'roller-active'); fx.resize(); fx.startLoop();
      const tFx = (targetV.vcMin + 1) / 8, tFy = (targetV.vrMin + 1) / 8, kSvg = PIECE_SVGS[attacker + 'K']; fx.kSvg.innerHTML = kSvg;
      const useCustom = this.sfx.playClip('road_roller');
      fx.playCutIn('ROAD ROLLER DA!', 'МОЁ ВРЕМЯ — ВЕЧНОСТЬ', 'linear-gradient(90deg,#2b1b00,#f59b00,#2b1b00)', 1150);
      fx.zone.style.left = `${targetV.vcMin * 12.5}%`; fx.zone.style.top = `${targetV.vrMin * 12.5}%`; fx.zone.style.opacity = '1';
      fx.glow.style.left = `${tFx * 100}%`; fx.glow.style.top = `${tFy * 100}%`; fx.glow.style.opacity = '0.35';
      fx.shadow.style.left = `${tFx * 100}%`; fx.shadow.style.top = `${(tFy + 0.05) * 100}%`; fx.shadow.style.opacity = '0'; fx.rActor.style.left = `${tFx * 100}%`; fx.rActor.style.top = `${(tFy + 0.08) * 100}%`; fx.rActor.style.opacity = '0';
      const kBFx = tFx - 0.015, kBFy = tFy - 0.045; fx.kActor.style.left = `${kBFx * 100}%`; fx.kActor.style.top = `${kBFy * 100}%`; fx.kActor.style.opacity = '0';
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
      const s0 = performance.now(); await new Promise(res => { const a = (n) => { if (fx.aborted) { res(); return; } const t = Math.min(1, (n - s0) / 2200), e = t * t; fx.shadow.style.opacity = String(0.18 + e * 0.82); fx.shadow.style.transform = `translate(-50%,-50%) scale(${0.1 + e * 1.18})`; if (t < 1) requestAnimationFrame(a); else res(); }; requestAnimationFrame(a); });
      if (fx.aborted) { abortClean(); return; }
      if (!useCustom) this.sfx.whistleDrop(); fx.speedLines = 0.78; fx.rActor.style.opacity = '1'; fx.kActor.style.opacity = '1';
      const d0 = performance.now(); await new Promise(res => { const a = (n) => { if (fx.aborted) { res(); return; } const t = Math.min(1, (n - d0) / 560), e = t * t * t; setR(-360 * (1 - e), 0.96 + e * 0.04, 1.08 - e * 0.08, -5 * (1 - e)); setK(0, -580 * (1 - e), 0.94 + e * 0.06, 1.1 - e * 0.1, -5 * (1 - e)); if (t < 1) requestAnimationFrame(a); else res(); }; requestAnimationFrame(a); });
      if (fx.aborted) { abortClean(); return; }
      if (!useCustom) this.sfx.slam(false); fx.addBoardTilt(tFx, tFy, 1.25); fx.flashScreen('#fff3be', 0.72, 190); fx.rgbSplit(120); fx.shake = 26;
      fx.glow.style.opacity = '0.9'; fx.haloO.style.opacity = '1'; fx.haloI.style.opacity = '1'; fx.seedCracks(tFx, tFy + 0.04, 7, 0.42, '#ffb31f'); fx.cracks.forEach(c => c.progress = 0.75);
      fx.spawnRing(tFx, tFy + 0.05, 240, '#ffd43b', 13, 0.44); fx.spawnSmoke(tFx, tFy + 0.03, 36, 95, 1.3); fx.spawnSparks(tFx, tFy + 0.04, 38, 410); fx.spawnDebris(tFx, tFy + 0.05, 22); fx.seismic(targetC.r, targetC.c, 1.2);
      victimEls.forEach(el => { el.classList.add('victim-squash'); el.style.transform = 'scale(1.16,0.46)'; }); setR(10, 1.14, 0.84, 0); setK(0, 12, 1.14, 0.86, 0); await fx.wait(130); setR(0, 1, 1, 0); setK(0, 0, 1, 1, 0); fx.speedLines = 0;
      await fx.wait(800); fx.tweenCam({ fx: tFx * 0.52 + 0.24, fy: tFy * 0.52 + 0.24, scale: 1.17, rotZ: -3.5, rotX: 9.2 }, 1300); await fx.wait(1500);
      if (fx.aborted) { abortClean(); return; }
      fx.speedLines = 1.0;
      for (let i = 0; i < 28; i++) {
        if (fx.aborted) break; const sd = i % 2 === 0 ? -1 : 1, ox = sd * (14 + Math.random() * 20), tilt = sd * 8, pY = -(105 + Math.random() * 55);
        setK(ox, pY, 0.92, 1.12, tilt); fx.spawnGhost(kBFx + (ox / 100) * 0.11, kBFy + (pY / 100) * 0.11, kSvg, 0.94, 1.1, tilt); setR(0, 1, 1, 0); await fx.wait(50);
        setK(ox * 0.25, 14, 1.14, 0.86, -tilt * 0.35); setR(10, 1.09, 0.88, sd * 3.2); if (!useCustom) this.sfx.oraPunch(i); fx.shake = 10 + (i / 28) * 8; fx.spawnSparks(tFx, tFy - 0.02, 10, 350); await fx.wait(64);
      }
      if (fx.aborted) { abortClean(); return; }
      fx.wryy.style.transition = 'none'; fx.wryy.style.opacity = '1'; fx.wryy.style.transform = 'translateX(44%) rotate(-3deg)'; void fx.wryy.offsetWidth; fx.wryy.style.transition = 'transform 2.0s cubic-bezier(0.16,0.88,0.28,1),opacity 0.45s ease 1.85s'; fx.wryy.style.transform = 'translateX(-88%) rotate(-3deg)'; fx.wryy.style.opacity = '0';
      await fx.wait(1950); if (fx.aborted) { abortClean(); return; }
      if (!useCustom) this.sfx.charge(); fx.stopClockTicking(); fx.setClockSpin(true, 1);
      for (let q = 0; q < 14; q++) { if (fx.aborted) break; const l = q / 14; setR(-10 * l, 0.97, 1 + l * 0.06, 0); setK(0, -145 * l, 0.94, 1.1, 0); fx.spawnSparks(tFx, tFy + 0.02, 6, 280); await fx.wait(90); }
      if (!useCustom) this.sfx.slam(true); fx.setClockSpin(false); fx.rActor.style.opacity = '0'; fx.kActor.style.opacity = '0'; fx.shadow.style.opacity = '0'; fx.haloO.style.opacity = '0'; fx.haloI.style.opacity = '0';
      await fx.spawnCinemaExplosion(tFx, tFy, { palette: 'sha', scale: 1.3, implosion: false });
      fx.zudoo.style.left = `${(tFx + 0.06) * 100}%`; fx.zudoo.style.top = `${Math.max(0.08, tFy - 0.14) * 100}%`; fx.zudoo.style.opacity = '1'; setTimeout(() => fx.zudoo.style.opacity = '0', 1100);
      const rrRes = onDestroy(); fx.releaseFrozenShards();
      if (rrRes?.savedKing) { this.sfx.shieldSave(); fx.showCallout('КОРОЛЬ ВЫЖИЛ!', tFx, Math.max(0.1, tFy - 0.18), '#8ce8ff', 1000); }
      await fx.wait(1050); fx.resetAll();
    }
  }

  class StandSP {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playStarFinger(kingV, targetV, onHit) {
      const fx = this.fx; document.body.classList.add('cine', 'sp-aura-bg'); fx.menaces.forEach(m => m.classList.add('on')); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const dx = tFx - sFx, dy = tFy - sFy, dist = Math.hypot(dx, dy) || 0.1, ux = dx / dist, uy = dy / dist, deg = Math.atan2(dy, dx) * 180 / Math.PI;
      const knOff = 0.068, knFx = sFx + ux * knOff, knFy = sFy + uy * knOff, lenPct = Math.max(3, (dist - knOff + 0.015) * 100);
      fx.playCutIn('STAR FINGER!', 'ЗВЁЗДНЫЙ ВЫПАД', 'linear-gradient(90deg,#1a0633,#7c3aed,#0e7490)', 980); this.sfx.starFingerLaunch();
      fx.tweenCam({ fx: sFx, fy: sFy, scale: 1.48, rotZ: -1.6, rotX: 5.5 }, 320);
      const hand = document.createElement('div'); hand.className = 'sf-hand'; hand.innerHTML = SP_SF_HAND_SVG; hand.style.left = `${knFx * 100}%`; hand.style.top = `${knFy * 100}%`; hand.style.transform = `translate(-84.6%,-43.8%) rotate(${deg}deg)`; fx.aLayer.appendChild(hand);
      await fx.wait(380);
      const dual = document.createElement('div'); dual.className = 'sf-dual-fingers'; dual.innerHTML = '<div class="sf-finger"></div><div class="sf-finger"></div>'; dual.style.left = `${knFx * 100}%`; dual.style.top = `${knFy * 100}%`; dual.style.transform = `translate(0%,-50%) rotate(${deg}deg)`; dual.style.width = '0%'; fx.aLayer.appendChild(dual); void dual.offsetWidth;
      fx.speedLines = 0.85; fx.speedColor = '#c780ff'; dual.style.transition = 'width 0.3s cubic-bezier(0.14,0.9,0.22,1)'; dual.style.width = `${lenPct}%`; await fx.wait(320);
      this.sfx.knifeStab(); await fx.hitstop(85, 'jojo'); fx.spawnSlash(tFx, tFy, deg * Math.PI / 180, '#78ecff', 165); fx.spawnRing(tFx, tFy, 195, '#c27aff', 14, 0.44); fx.showCallout('STAR FINGER!', (sFx + tFx) / 2, Math.max(0.12, (sFy + tFy) / 2 - 0.14), '#dfb8ff', 1000); fx.flashScreen('#f0dcff', 0.65, 220); fx.rgbSplit(150); fx.shake = 22; onHit();
      await fx.wait(340); dual.remove(); hand.remove(); fx.speedLines = 0; fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('sp-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 360); document.body.classList.remove('cine');
    }
    async playInhale(kingEl, kingV, killList, pullList, onKillVisual, onFinish) {
      const fx = this.fx; document.body.classList.add('cine', 'inhale-bg'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      this.sfx.inhaleVortex(); fx.tweenCam({ fx: kFx, fy: kFy, scale: 1.4, rotZ: -1.4, rotX: 5 }, 580);
      let kScale = 1.0; for (let i = 0; i < 12; i++) { fx.spawnWindInward(kFx, kFy, 18); fx.shake = 3 + i * 0.4; await fx.wait(105); }
      await Promise.all(killList.map((it, idx) => (async () => {
        await fx.wait(idx * 220); const sx = (it.vc + 0.5) / 8, sy = (it.vr + 0.5) / 8; onKillVisual(it);
        const g = document.createElement('div'); g.className = 'ghost-soul'; g.innerHTML = PIECE_SVGS[it.piece.color + it.piece.type]; g.style.left = `${sx * 100}%`; g.style.top = `${sy * 100}%`; fx.aLayer.appendChild(g);
        const t0 = performance.now(), dur = 1280;
        await new Promise(res => { const st = n => { const t = Math.min(1, (n - t0) / dur), e = Math.pow(t, 2.2); g.style.left = `${(sx + (kFx - sx) * e) * 100}%`; g.style.top = `${(sy + (kFy - sy) * e) * 100}%`; g.style.opacity = String(0.92 * (1 - t * t)); g.style.transform = `translate(-50%,-50%) scale(${(1 + Math.sin(t * Math.PI) * 0.6).toFixed(2)},${(1 - t * 0.55).toFixed(2)})`; if (t < 1) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
        g.remove(); kScale = Math.min(1.42, kScale + 0.12); this.sfx.soulGulp(); if (kingEl) kingEl.style.transform = `scale(${kScale.toFixed(2)})`;
      })()));
      killList.forEach(it => { const el = document.querySelector(`#pieces-layer .piece[data-r="${it.r}"][data-c="${it.c}"]`); if (el) el.style.opacity = '0'; });
      await fx.wait(220);
      if (pullList.length) { for (const m of pullList) { const el = document.querySelector(`#pieces-layer .piece[data-r="${m.r}"][data-c="${m.c}"]`); if (!el) continue; el.classList.add('crawling'); void el.offsetWidth; el.style.left = `${m.toVC * 12.5}%`; el.style.top = `${m.toVR * 12.5}%`; } await fx.wait(1180); }
      this.sfx.landingThump(); onFinish(); if (kingEl) kingEl.style.transform = 'scale(1)';
      document.body.classList.remove('inhale-bg'); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 400); document.body.classList.remove('cine');
    }
    async playOraOra(kingV, targetV, onKill, armSvg = null, colPal = ['#fff', '#78ecff', '#dfabff', '#ffd43b'], title = 'ORA ORA ORA!', allowExplode = true) {
      const fx = this.fx; document.body.classList.add('cine', armSvg ? 'tusk-aura-bg' : 'sp-aura-bg'); fx.menaces.forEach(m => m.classList.add('on')); fx.resize(); fx.startLoop();
      const sFx = (kingV.vc + 0.5) / 8, sFy = (kingV.vr + 0.5) / 8, tFx = (targetV.vc + 0.5) / 8, tFy = (targetV.vr + 0.5) / 8;
      const dx = tFx - sFx, dy = tFy - sFy, baseAng = Math.atan2(dy, dx), baseDeg = baseAng * 180 / Math.PI, px = -Math.sin(baseAng), py = Math.cos(baseAng);
      const victimEl = document.querySelector(`#pieces-layer .piece[data-r="${targetV.r}"][data-c="${targetV.c}"]`);
      const useClip = !armSvg && this.sfx.playClip('ora');
      fx.playCutIn(title, armSvg ? 'CHUMIMIN~!' : 'ЯРЭ ЯРЭ ДАЗЭ...', armSvg ? 'linear-gradient(90deg,#3d082d,#ff6eb4,#1c7ed6)' : 'linear-gradient(90deg,#1a0433,#9333ea,#4338ca)', 980);
      await fx.tweenCam({ fx: (sFx + tFx) / 2, fy: (sFy + tFy) / 2, scale: 1.66, rotZ: -2, rotX: 6 }, 260);
      fx.speedLines = 0.96; fx.speedColor = colPal[2];
      for (let i = 0; i < 32; i++) {
        const sd = i % 2 === 0 ? -1 : 1, hDeg = baseDeg + sd * (11 + Math.random() * 14), hRad = hDeg * Math.PI / 180;
        const hX = tFx + px * sd * 0.02, hY = tFy + py * sd * 0.02;
        const arm = document.createElement('div'); arm.className = armSvg ? 'tusk-arm' : 'ora-arm'; arm.innerHTML = armSvg || fx.spArmHtml;
        arm.style.left = `${(hX - Math.cos(hRad) * 0.1) * 100}%`; arm.style.top = `${(hY - Math.sin(hRad) * 0.1) * 100}%`; arm.style.transform = `translate(-90.5%,-50%) rotate(${hDeg.toFixed(1)}deg)`; fx.aLayer.appendChild(arm); void arm.offsetWidth;
        arm.style.transition = 'left 0.068s, top 0.068s, opacity 0.12s ease 0.14s'; arm.style.left = `${hX * 100}%`; arm.style.top = `${hY * 100}%`; arm.style.opacity = '0'; setTimeout(() => arm.remove(), 270);
        if (victimEl) { victimEl.style.transform = `translate(${(Math.cos(baseAng) * 5).toFixed(1)}px,${(Math.sin(baseAng) * 5).toFixed(1)}px)`; }
        if (!useClip) this.sfx.oraPunch(i); fx.spawnSparks(hX, hY, 9, 320, colPal); fx.shake = 9 + (i / 32) * 8; await fx.wait(56);
      }
      fx.speedLines = 0; if (victimEl) victimEl.style.transform = '';
      this.sfx.slam(false); await fx.hitstop(85, 'jojo');
      if (allowExplode) await fx.spawnCinemaExplosion(tFx, tFy, { palette: armSvg ? 'tusk' : 'kq', scale: 0.92, implosion: false });
      else { fx.spawnSlash(tFx, tFy, baseAng, '#ffd43b', 165); fx.spawnSparks(tFx, tFy, 40, 440, colPal); fx.spawnDebris(tFx, tFy, 22, colPal); }
      onKill(); await fx.wait(380);
      fx.menaces.forEach(m => m.classList.remove('on')); document.body.classList.remove('sp-aura-bg', 'tusk-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 340); document.body.classList.remove('cine');
    }
  }

  class StandKC {
    constructor(fx, sfx) { this.fx = fx; this.sfx = sfx; }
    async playEpitaphVision(pCol, pType, fromV, toV, san, rewind = false) {
      const fx = this.fx; document.body.classList.add('cine', 'kc-aura-bg'); fx.resize(); fx.startLoop();
      const sFx = (fromV.vc + 0.5) / 8, sFy = (fromV.vr + 0.5) / 8, tFx = (toV.vc + 0.5) / 8, tFy = (toV.vr + 0.5) / 8;
      fx.playCutIn('EPITAPH', 'ПРЕДСКАЗАНИЕ СУДЬБЫ', 'linear-gradient(90deg,#1f040c,#b80f3c,#0b3b2c)', 960);
      this.sfx.epitaphPulse(); await fx.playKCWipe(500);
      fx.setKCVoid(true, (sFx + tFx) / 2, (sFy + tFy) / 2); fx.epiFrame.classList.add('show'); fx.epiEye.classList.add('open');
      fx.showCallout(`ЭПИТАФИЯ: ${san}`, 0.5, 0.14, '#47e69b', 1350); await fx.wait(450); fx.epiEye.classList.remove('open');
      const g = document.createElement('div'); g.className = 'epi-ghost'; g.innerHTML = PIECE_SVGS[pCol + pType]; g.style.left = `${fromV.vc * 12.5}%`; g.style.top = `${fromV.vr * 12.5}%`; fx.aLayer.appendChild(g); void g.offsetWidth;
      g.style.transition = 'left 0.7s, top 0.7s'; g.style.left = `${toV.vc * 12.5}%`; g.style.top = `${toV.vr * 12.5}%`; await fx.wait(900);
      if (rewind) { this.sfx.epitaphRewind(); fx.kcGlitch(240); g.style.left = `${fromV.vc * 12.5}%`; g.style.top = `${fromV.vr * 12.5}%`; g.style.opacity = '0'; await fx.wait(380); }
      g.remove(); fx.epiFrame.classList.remove('show'); document.body.classList.remove('kc-aura-bg');
      await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 340); document.body.classList.remove('cine');
    }
    async playErasedTimeStart(kingV, autoSave = false) {
      const fx = this.fx; fx.aborted = false; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      const kFx = (kingV.vc + 0.5) / 8, kFy = (kingV.vr + 0.5) / 8;
      if (autoSave) { this.sfx.autoSavePanic(); fx.playCutIn('МАТ ОТМЕНЁН!', 'СУДЬБА СТЁРТА', 'linear-gradient(90deg,#300010,#ff0033,#120208)', 1200); }
      else { this.sfx.glassCrackStep(0.95); fx.playCutIn('KING CRIMSON!', 'СТЁРТОЕ ВРЕМЯ', 'linear-gradient(90deg,#20030c,#d9043d,#11041a)', 1150); }
      fx.tweenCam({ fx: kFx * 0.5 + 0.25, fy: kFy * 0.5 + 0.25, scale: 1.16, rotZ: -1.4, rotX: 7 }, 520);
      fx.seedCracks(kFx, kFy, 7, 0.58, '#ff1e56'); for (let i = 1; i <= 5; i++) { fx.cracks.forEach(c => c.progress = i / 5); this.sfx.glassCrackStep(0.85 + i * 0.08); fx.shake = 3 + i * 2; await fx.wait(190); }
      this.sfx.boardShatter(); const vr = fx.vp.getBoundingClientRect(); fx.fireDome(vr.left + kFx * vr.width, vr.top + kFy * vr.height, 'rgba(255,30,78,0.96)');
      fx.setKCVoid(true, kFx, kFy); fx.init3DPolygonShatter(kFx, kFy); fx.cracks = []; fx.shake = 18;
      await fx.wait(1650); await fx.tweenCam({ fx: 0.5, fy: 0.5, scale: 1, rotZ: 0, rotX: 0 }, 560); document.body.classList.remove('cine');
    }
    async playStomachPierce(attCol, vV, doWipe, onDone) {
      const fx = this.fx; document.body.classList.add('cine'); fx.resize(); fx.startLoop();
      let done = false; const safe = () => { if (!done) { done = true; onDone(); } };
      try {
        if (!vV) { if (doWipe) await fx.playKCWipe(560); fx.setKCVoid(false); fx.flashScreen('#ff2455', 0.4, 240); fx.showCallout('ВРЕМЯ ВЕРНУЛОСЬ', 0.5, 0.16, '#ff8aa4', 760); await fx.wait(360); return; }
        const tFx = (vV.vc + 0.5) / 8, tFy = (vV.vr + 0.5) / 8;
        if (doWipe) await fx.playKCWipe(560); fx.setKCVoid(false); fx.flashScreen('#ffe6ec', 0.45, 220); fx.kcGlitch(160);
        document.querySelectorAll('#pieces-layer .kc-peek-actor').forEach(el => el.remove());
        const side = tFx > 0.72 ? -1 : 1, startBx = tFx + side * 0.12, targetBx = tFx + side * 0.048;
        const actor = document.createElement('div'); actor.style.cssText = `position:absolute;width:12.5%;height:12.5%;left:${(startBx - 0.0625) * 1
