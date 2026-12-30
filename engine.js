:root {
  --bg-main: #13101a;
  --bg-panel: #110f17;
  --bg-panel-alt: #191622;
  --border: rgba(255,255,255,0.08);
  --text: #f5f4f8;
  --muted: #9892a8;
  --sq-light: #eeeed2;
  --sq-dark: #769656;
  --sq-last-light: #f6f669;
  --sq-last-dark: #baca44;
  --green: #81b64c;
  --green-dark: #5c8a30;
  --gold: #ffd43b;
  --crimson: #ff244e;
  --kq-pink: #ff78c8;
  --sc-mint: #6ef5b8;
  --tusk-pink: #ff6eb4;
  --tusk-cyan: #5ce1ff;
  --board-size: min(72vh, 92vw, 590px);
}
body.time-stopped { --sq-light: rgba(212,217,228,0.72); --sq-dark: rgba(108,116,136,0.72); --sq-last-light: rgba(212,217,228,0.76); --sq-last-dark: rgba(108,116,136,0.76); }
body.roller-ts { --sq-light: rgba(202,195,222,0.68); --sq-dark: rgba(112,102,154,0.68); }
body.kc-void-on { --sq-light: rgba(14,10,28,0.14); --sq-dark: rgba(8,4,20,0.28); --sq-last-light: rgba(255,28,82,0.24); --sq-last-dark: rgba(200,14,62,0.3); }
body.board-broken #board { opacity: 0.14; transition: opacity 0.25s ease; }
body.kc-void-on.board-broken #board { opacity: 1; transition: opacity 0.9s ease; }
body.jojo-palette #cam-viewport { filter: hue-rotate(165deg) saturate(1.85) contrast(1.25) brightness(1.08); }
body.kq-invert #cam-viewport { filter: invert(0.9) hue-rotate(170deg) saturate(1.7) contrast(1.22); }
body.tusk-aura-bg #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(255,110,180,0.15) 22%, rgba(36,10,48,0.9) 100%); }

* { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
html, body {
  width: 100%; height: 100%;
  background: radial-gradient(circle at 38% 30%, #231d33 0%, #0d0b14 76%);
  color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow-x: hidden;
}
body.cine { overflow: hidden; }

#drop-hint { position: fixed; inset: 0; z-index: 240; background: rgba(16,12,26,0.92); border: 4px dashed var(--gold); display: none; align-items: center; justify-content: center; flex-direction: column; gap: 10px; font-size: 19px; font-weight: 900; color: var(--gold); text-align: center; padding: 20px; pointer-events: none; }
#drop-hint span { font-size: 13px; color: #fff; font-weight: 600; }
body.file-drag #drop-hint { display: flex; }

#toast { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%) translateY(20px); background: rgba(18,14,28,0.96); color: var(--gold); border: 1.5px solid var(--gold); padding: 8px 18px; border-radius: 999px; font-size: 12.5px; font-weight: 800; z-index: 230; opacity: 0; pointer-events: none; box-shadow: 0 8px 26px rgba(0,0,0,0.65); transition: opacity 0.22s, transform 0.22s; white-space: nowrap; }
#toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }

#btn-skip { position: fixed; bottom: 18px; right: 20px; z-index: 150; background: rgba(20,16,30,0.92); color: #fff; border: 1px solid rgba(255,212,59,0.55); border-radius: 8px; padding: 8px 14px; font-size: 13px; font-weight: 700; cursor: pointer; display: none; }
body.roller-active #btn-skip { display: block; }

#counter-prompt { position: fixed; top: 18px; left: 50%; transform: translateX(-50%) translateY(-130%); z-index: 180; background: linear-gradient(135deg,#2b0616,#140826); border: 2.5px solid #ffd43b; border-radius: 12px; padding: 10px 18px; min-width: 300px; text-align: center; box-shadow: 0 0 36px rgba(255,34,78,0.85), 0 12px 32px rgba(0,0,0,0.8); transition: transform 0.22s cubic-bezier(0.18,0.92,0.28,1.25), opacity 0.2s; opacity: 0; pointer-events: none; }
#counter-prompt.show { transform: translateX(-50%) translateY(0); opacity: 1; pointer-events: auto; }
.cp-head { font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-size: 16px; color: #ffd43b; }
.cp-sub { font-size: 11px; color: #f5d8e2; margin: 2px 0 7px; font-weight: 700; }
.cp-bar-wrap { width: 100%; height: 6px; background: rgba(255,255,255,0.16); border-radius: 999px; overflow: hidden; margin-bottom: 8px; }
#cp-bar { width: 100%; height: 100%; background: linear-gradient(90deg,#ff244e,#ffd43b); transform-origin: left; }
#btn-counter-now { width: 100%; border: 2px solid #fff; border-radius: 7px; padding: 8px 12px; font-size: 13px; font-weight: 900; color: #fff; background: linear-gradient(135deg,#ff244e,#9b2cff); cursor: pointer; animation: tPulse 0.4s ease-in-out infinite alternate; }

#kc-void { position: fixed; inset: 0; pointer-events: none; z-index: 1; opacity: 0; background: radial-gradient(circle at 58% 42%, rgba(128,12,54,0.82) 0%, rgba(30,5,44,0.94) 44%, rgba(3,1,10,0.99) 100%); transition: opacity 0.55s; }
body.kc-void-on #kc-void { opacity: 1; }
#kc-stars { position: absolute; inset: 0; width: 100%; height: 100%; }

#edge-vignette { position: fixed; inset: 0; pointer-events: none; z-index: 2; opacity: 0; transition: opacity 0.35s, background 0.35s; }
body.time-stopped #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(120,128,168,0.06) 24%, rgba(10,8,24,0.88) 100%); }
body.sp-aura-bg #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(145,55,255,0.14) 22%, rgba(24,3,52,0.9) 100%); }
body.inhale-bg #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(60,220,255,0.12) 22%, rgba(8,24,48,0.88) 100%); }
body.kc-aura-bg #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(255,20,70,0.12) 24%, rgba(48,0,18,0.88) 100%); }
body.kq-aura-bg #edge-vignette { opacity: 1; background: radial-gradient(circle at 50% 45%, rgba(255,110,195,0.16) 24%, rgba(46,6,42,0.88) 100%); }

#astral-clock { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 3; opacity: 0; transition: opacity 0.4s; }
body.time-stopped #astral-clock { opacity: 0.72; }
body.roller-ts #astral-clock { opacity: 0.88; }
#astral-clock svg { width: min(94vmin,840px); height: min(94vmin,840px); filter: drop-shadow(0 0 30px rgba(255,204,70,0.46)); }
#ac-sec { transition: transform 0.14s cubic-bezier(0.3,1.65,0.45,1); }
#ac-gear-1, #ac-gear-2 { transition: transform 0.2s cubic-bezier(0.25,1.4,0.5,1); }
#astral-clock.spinning #ac-sec, #astral-clock.spinning #ac-min, #astral-clock.spinning #ac-hour, #astral-clock.spinning #ac-gear-1, #astral-clock.spinning #ac-gear-2 { transition: none !important; }
#astral-clock.tick-pulse svg { filter: drop-shadow(0 0 46px rgba(140,232,255,0.8)); }

#kc-scanlines { position: fixed; inset: 0; pointer-events: none; z-index: 84; opacity: 0; background: repeating-linear-gradient(0deg, rgba(255,20,70,0.045) 0px, rgba(255,20,70,0.045) 2px, transparent 2px, transparent 5px); transition: opacity 0.28s; }
body.kc-void-on #kc-scanlines { opacity: 1; }
#kc-wipe { position: fixed; top: -12vh; bottom: -12vh; left: -45vw; width: 145vw; pointer-events: none; z-index: 98; opacity: 0; background: linear-gradient(104deg, rgba(255,14,55,0) 0%, rgba(210,8,48,0.88) 24%, rgba(28,2,12,0.97) 44%, rgba(255,255,255,0.99) 49%, rgba(255,28,78,0.96) 54%, rgba(120,0,32,0.88) 76%, rgba(255,14,55,0) 100%); transform: translateX(-115%) skewX(-10deg); }

#cutin-banner { position: fixed; left: -12vw; right: -12vw; top: 18%; height: 92px; z-index: 92; pointer-events: none; opacity: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; border-top: 4px solid #fff; border-bottom: 4px solid #fff; box-shadow: 0 12px 44px rgba(0,0,0,0.75); transform: rotate(-3.5deg) translateX(-115%); }
#cutin-title { font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-size: clamp(26px,4.6vw,44px); letter-spacing: 0.08em; color: #fff; text-shadow: 3px 4px 0 #120208; line-height: 1; }
#cutin-sub { font-size: 12px; font-weight: 900; letter-spacing: 0.22em; color: #ffd43b; text-transform: uppercase; margin-top: 4px; }

#kq-thumb-overlay { position: fixed; right: 6vw; bottom: 8vh; width: min(32vmin,250px); aspect-ratio: 1/1; pointer-events: none; z-index: 93; opacity: 0; transform: scale(0.55) rotate(-10deg); transition: opacity 0.16s, transform 0.22s cubic-bezier(0.18,0.92,0.28,1.25); filter: drop-shadow(0 0 28px rgba(255,115,205,0.95)); }
#kq-thumb-overlay.show { opacity: 1; transform: scale(1.06) rotate(-4deg); }
#kq-thumb-overlay.pressed #kq-thumb-part { transform: translateY(15px) rotate(8deg); }
#kq-thumb-part { transform-origin: 65% 65%; transition: transform 0.08s; }

#epitaph-frame { position: fixed; inset: 0; pointer-events: none; z-index: 88; opacity: 0; box-shadow: inset 0 0 120px rgba(255,20,68,0.88), inset 0 0 32px rgba(71,230,155,0.5); transition: opacity 0.3s; }
#epitaph-frame.show { opacity: 1; }
#epitaph-badge { position: absolute; top: 18px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 10px; background: rgba(24,4,12,0.92); border: 2px solid #ff2a55; padding: 7px 18px; border-radius: 999px; color: #ffebf0; font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-size: 16px; }
#epitaph-eye-center { position: fixed; left: 50%; top: 50%; width: 220px; height: 120px; transform: translate(-50%,-50%) scale(0.4); opacity: 0; pointer-events: none; z-index: 89; transition: opacity 0.28s, transform 0.38s cubic-bezier(0.18,0.92,0.28,1.2); }
#epitaph-eye-center.open { opacity: 0.92; transform: translate(-50%,-50%) scale(1.12); }

#ts-dome { position: fixed; left: 50%; top: 50%; width: 20px; height: 20px; border-radius: 50%; border: 12px solid rgba(185,232,255,0.96); transform: translate(-50%,-50%) scale(0); opacity: 0; pointer-events: none; z-index: 86; }
#reality-stitch { position: fixed; left: 0; right: 0; top: 50%; height: 4px; transform: translateY(-50%) scaleX(0); background: linear-gradient(90deg,transparent,#ff2455,#fff,#47e69b,transparent); opacity: 0; pointer-events: none; z-index: 94; }
#ts-flash { position: fixed; inset: 0; background: #fff7d6; opacity: 0; pointer-events: none; z-index: 95; }
#fx-screen { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 82; }
#cam-viewport.rgb-hit #board-surface { filter: drop-shadow(-7px 0 0 rgba(255,35,85,0.72)) drop-shadow(7px 0 0 rgba(0,225,255,0.72)) contrast(1.2) brightness(1.1); }
#cam-viewport.kc-glitch #board-surface { filter: drop-shadow(-10px 2px 0 rgba(255,20,70,0.88)) drop-shadow(10px -2px 0 rgba(60,255,175,0.72)) contrast(1.3) saturate(1.45); }

.menace-svg { position: fixed; pointer-events: none; z-index: 26; opacity: 0; transition: opacity 0.35s; }
body.time-stopped .menace-svg.on { opacity: 0.8; animation: mBob 1.7s ease-in-out infinite alternate; }
body.kc-void-on .menace-svg.on { opacity: 0.9; animation: mBob 1.05s ease-in-out infinite alternate; }
body.kc-void-on .menace-svg .m-fill { stroke: #ff2957 !important; }
body.tusk-aura-bg .menace-svg.on { opacity: 0.88; animation: mBob 0.9s ease-in-out infinite alternate; }
body.tusk-aura-bg .menace-svg .m-fill { stroke: #ff6eb4 !important; }
@keyframes mBob { from { transform: translateY(10px) rotate(-14deg) scale(0.94); } to { transform: translateY(-13px) rotate(-7deg) scale(1.08); } }

/* Layout + Eval Bar */
#app { min-height: 100vh; display: flex; align-items: center; justify-content: center; gap: 16px; padding: 14px; max-width: 1150px; margin: 0 auto; position: relative; z-index: 10; }
#eval-bar-wrap { position: relative; width: 24px; height: var(--board-size); margin-top: 66px; background: #242129; border-radius: 6px; overflow: hidden; border: 1.5px solid rgba(255,255,255,0.14); flex-shrink: 0; }
#eval-bar-black { position: absolute; inset: 0; background: #1e1b24; }
#eval-bar-white { position: absolute; left: 0; right: 0; bottom: 0; height: 50%; background: linear-gradient(180deg,#fffdf5,#e6e4d8); transition: height 0.45s cubic-bezier(0.22,0.85,0.28,1); }
#eval-score { position: absolute; left: 0; right: 0; bottom: 6px; text-align: center; font-size: 9px; font-weight: 900; color: #1b1820; pointer-events: none; z-index: 2; }
#eval-score.dark-adv { bottom: auto; top: 6px; color: #f5f4f8; }

#board-col { display: flex; flex-direction: column; gap: 8px; width: var(--board-size); flex-shrink: 0; }
.match-header { text-align: center; font-size: 13px; font-weight: 700; color: #ddd9e8; display: flex; align-items: center; justify-content: center; gap: 7px; min-height: 24px; flex-wrap: wrap; }
#ts-banner-pill, #kc-banner-pill, #kc-erase-pill, #tusk-act-pill { display: none; font-size: 10.5px; font-weight: 900; padding: 3px 9px; border-radius: 999px; align-items: center; gap: 6px; }
#ts-banner-pill { background: linear-gradient(135deg,#6e45e2,#1fb2d4); color: #fff; }
body.time-stopped #ts-banner-pill { display: inline-flex; }
#kc-banner-pill { background: linear-gradient(135deg,#d60f3f,#54041b); color: #ffe7ee; border: 1px solid #47e69b; }
#kc-banner-pill.show { display: inline-flex; }
#kc-erase-pill { background: rgba(16,8,24,0.92); color: #fff; border: 1.5px solid #ff2455; }
body.kc-void-on #kc-erase-pill.show { display: inline-flex; }
#tusk-act-pill { background: linear-gradient(135deg,#ff6eb4,#48cae4); color: #19081b; border: 1px solid #fff; }
#tusk-act-pill.show { display: inline-flex; }
.ts-pip { display: inline-block; width: 8px; height: 8px; transform: rotate(45deg); background: #ffe169; }
.ts-pip.used { opacity: 0.22; background: #9db0d0; transform: rotate(45deg) scale(0.75); }
.kc-pip { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #ff2957; }
.kc-pip.used { opacity: 0.2; background: #6b4c57; transform: scale(0.72); }

.player-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
body.roller-active .player-bar, body.roller-active #sidebar { opacity: 0.36; }
.p-info { display: flex; align-items: center; gap: 9px; min-width: 0; }
.avatar { width: 36px; height: 36px; border-radius: 8px; background: #312d3c; border: 1px solid rgba(255,255,255,0.12); display: flex; align-items: center; justify-content: center; font-size: 17px; flex-shrink: 0; }
.avatar.dio  { background: linear-gradient(135deg,#613d0a,#16121d); border-color: rgba(255,204,50,0.55); }
.avatar.sp   { background: linear-gradient(135deg,#6222a8,#171024); border-color: rgba(180,110,255,0.58); }
.avatar.kc   { background: linear-gradient(135deg,#8f0c2e,#14050b); border-color: rgba(255,50,95,0.7); }
.avatar.kq   { background: linear-gradient(135deg,#a6247c,#260e2a); border-color: rgba(255,120,200,0.75); }
.avatar.tusk { background: linear-gradient(135deg,#ff6eb4,#1c7ed6); border-color: #ffd43b; }
.p-name { font-size: 14px; font-weight: 700; display: flex; align-items: center; gap: 6px; white-space: nowrap; }
.char-tag { font-size: 9px; font-weight: 900; padding: 1px 5px; border-radius: 4px; text-transform: uppercase; }
.char-tag.dio  { background: rgba(255,204,50,0.2); color: var(--gold); border: 1px solid rgba(255,204,50,0.45); }
.char-tag.sp   { background: rgba(165,92,255,0.24); color: #dab2ff; border: 1px solid rgba(165,92,255,0.55); }
.char-tag.kc   { background: rgba(255,34,78,0.26); color: #ff8aa4; border: 1px solid rgba(255,34,78,0.65); }
.char-tag.kq   { background: rgba(255,120,200,0.24); color: #ffb3e2; border: 1px solid rgba(255,120,200,0.65); }
.char-tag.tusk { background: rgba(255,110,180,0.28); color: #ffd4ec; border: 1px solid #ffd43b; }
.mat-badge { font-size: 10px; font-weight: 800; color: #ffe066; background: rgba(255,212,59,0.12); padding: 1px 5px; border-radius: 4px; display: none; }
.mat-badge.show { display: inline-block; }
.cap-row { display: flex; align-items: center; min-height: 17px; flex-wrap: nowrap; overflow: hidden; }
.cap-mini { width: 16px; height: 16px; margin-left: -4px; } .cap-mini:first-child { margin-left: 0; }
.mat-adv { font-size: 11px; color: #81b64c; font-weight: 900; margin-left: 6px; }
.clock { min-width: 72px; padding: 6px 11px; border-radius: 7px; background: #2d2936; color: #bdb9ca; font-size: 15px; font-weight: 700; text-align: center; font-variant-numeric: tabular-nums; }
.clock.aw { background: #6b8f43; color: #f6ffea; } .clock.ab { background: #464252; color: #fff; }
.clock.low { background: #b43430 !important; color: #fff !important; }

/* Board Stage */
#cam-viewport { position: relative; width: var(--board-size); height: var(--board-size); perspective: 1150px; z-index: 40; }
#cam-rig { position: relative; width: 100%; height: 100%; transform-origin: 50% 50%; transform-style: preserve-3d; will-change: transform; }
#board-surface { position: relative; width: 100%; height: 100%; border-radius: 10px; box-shadow: 0 28px 72px rgba(0,0,0,0.72), 0 0 0 2px rgba(255,255,255,0.06); }
#board { position: relative; width: 100%; height: 100%; border-radius: 10px; overflow: hidden; display: grid; grid-template-columns: repeat(8,1fr); grid-template-rows: repeat(8,1fr); touch-action: none; }
#active-spotlight { position: absolute; width: 38%; height: 38%; border-radius: 50%; pointer-events: none; z-index: 3; transform: translate(-50%,-50%); opacity: 0.44; transition: left 0.4s, top 0.4s, background 0.4s; mix-blend-mode: screen; }

.sq { position: relative; width: 100%; height: 100%; transition: background-color 0.32s; border: 1px solid transparent; }
body.kc-void-on .sq { border-color: rgba(185,195,255,0.16); }
.sq.light { background: var(--sq-light); } .sq.dark { background: var(--sq-dark); }
.sq.light.last { background: var(--sq-last-light); } .sq.dark.last { background: var(--sq-last-dark); }
.sq.sel::after { content:""; position:absolute; inset:0; background:rgba(246,246,105,0.52); pointer-events:none; }
.sq.chk::after { content:""; position:absolute; inset:0; background:radial-gradient(circle,rgba(255,30,40,0.92),rgba(200,0,0,0) 76%); pointer-events:none; }
.sq.mk::before { content:""; position:absolute; inset:0; background:rgba(235,97,80,0.72); pointer-events:none; }
.sq.blood-hit::after { content:""; position:absolute; inset:0; background:radial-gradient(circle,rgba(255,0,30,0.9),rgba(130,0,22,0.58) 58%,rgba(80,0,15,0) 100%); pointer-events:none; }
.sq.kq-blast-zone::before { content:""; position:absolute; inset:0; background:rgba(255,110,195,0.28); border: 2px dashed rgba(255,212,59,0.9); pointer-events:none; z-index:4; }
.sq.mine-strip::before { content:""; position:absolute; inset:0; background:rgba(110,245,184,0.28); border: 2px dashed rgba(110,245,184,0.95); pointer-events:none; z-index:4; animation: tPulse 0.8s ease-in-out infinite alternate; }

.t-ring { position: absolute; inset: 4%; border-radius: 6px; border: 2.5px dashed var(--crimson); background: rgba(255,56,85,0.18); pointer-events: none; z-index: 7; animation: tPulse 0.7s ease-in-out infinite alternate; }
.t-ring.sp { border-color: #c27aff; background: rgba(160,82,255,0.22); }
.t-ring.ora { border-color: #ffdf5e; background: rgba(160,82,255,0.34); }
.t-ring.kc-skip { border-color: #47e69b; background: rgba(71,230,155,0.18); }
.t-ring.kc-chop { border-color: #ff1e4d; background: rgba(255,20,70,0.34); }
.t-ring.kc-blood { border-color: #ff0d2e; background: rgba(185,0,28,0.38); }
.t-ring.kc-victim { border-color: #ff1e4d; border-style: solid; background: rgba(255,10,45,0.32); }
.t-ring.kq-coin { border-color: #ffd43b; background: rgba(255,115,200,0.25); }
.t-ring.kq-mark { border-color: #ff78c8; background: rgba(190,40,180,0.34); }
.t-ring.kq-bubble { border-color: #6ef5b8; background: rgba(110,245,184,0.24); }
.t-ring.tusk { border-color: #ff6eb4; background: rgba(255,110,180,0.26); }
.t-ring.tusk-hole { border-color: #5ce1ff; background: rgba(92,225,255,0.24); }
@keyframes tPulse { from { transform: scale(0.95); opacity: 0.78; } to { transform: scale(1.03); opacity: 1; } }

.cr, .cf { position: absolute; font-size: max(9px, calc(var(--board-size)/56)); font-weight: 700; line-height: 1; pointer-events: none; z-index: 2; }
.cr { top: 4%; left: 5%; } .cf { bottom: 4%; right: 5%; }
.sq.light .cr, .sq.light .cf { color: var(--sq-dark); } .sq.dark .cr, .sq.dark .cf { color: var(--sq-light); }
.dot { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none; z-index:3; }
.dot.q::after { content:""; width:28%; height:28%; border-radius:50%; background:rgba(0,0,0,0.2); }
.dot.c::after { content:""; width:84%; height:84%; border-radius:50%; border:calc(var(--board-size)/86) solid rgba(0,0,0,0.2); }

#fx-cracks, #fx-blood { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; border-radius: 10px; }
#fx-cracks { z-index: 4; } #fx-blood { z-index: 6; }
#epitaph-arrow-layer, #sha-laser-layer { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 6; overflow: visible; }
#zone-glow { position: absolute; width: 52%; height: 52%; border-radius: 50%; pointer-events: none; z-index: 5; background: radial-gradient(circle,rgba(255,205,55,0.72) 0%,rgba(255,140,20,0.3) 42%,rgba(255,140,20,0) 74%); transform: translate(-50%,-50%); opacity: 0; transition: opacity 0.28s; mix-blend-mode: screen; }
#zone-frame { position: absolute; width: 25%; height: 25%; pointer-events: none; border: 3px solid #ffd454; border-radius: 3px; background: rgba(255,206,68,0.22); opacity: 0; z-index: 5; transition: opacity 0.3s; }

#eval-badge-layer { position: absolute; inset: 0; pointer-events: none; z-index: 19; }
.board-q-badge { position: absolute; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: #fff; border: 2px solid #fff; box-shadow: 0 3px 10px rgba(0,0,0,0.65); transform: translate(-18%,-18%) scale(0); animation: qPop 0.26s cubic-bezier(0.18,0.92,0.28,1.35) forwards; }
@keyframes qPop { to { transform: translate(-18%,-18%) scale(1); } }

#pieces-layer { position: absolute; inset: 0; pointer-events: none; z-index: 8; }
.piece { position: absolute; width: 12.5%; height: 12.5%; display: flex; align-items: center; justify-content: center; transition: left 0.16s ease-out, top 0.16s ease-out, opacity 0.25s, transform 0.22s ease-out, filter 0.35s ease; }
.piece.crawling { transition: left 1.15s cubic-bezier(0.28,0.68,0.22,1), top 1.15s cubic-bezier(0.28,0.68,0.22,1) !important; z-index: 15 !important; }
.piece.dragging { z-index: 25 !important; transition: none !important; transform: scale(1.16); filter: drop-shadow(0 12px 12px rgba(0,0,0,0.45)); }
.piece.ts-locked .p-svg { opacity: 0.72; }
.piece .p-svg { width: 90%; height: 90%; display: block; position: relative; z-index: 3; }
.piece .p-svg svg { width: 100%; height: 100%; display: block; }
.piece.victim-squash { transform-origin: 50% 88%; filter: brightness(1.35) contrast(1.25); }
.piece.drained .p-svg { filter: grayscale(1) brightness(0.32); opacity: 0.36; animation: drainShake 0.08s linear infinite; }
@keyframes drainShake { 0% { transform: translate(-1.5px,1px); } 50% { transform: translate(1.5px,-1px); } 100% { transform: translate(0,0); } }
body.kc-void-on .piece.kc-dim .p-svg { filter: grayscale(0.75) brightness(0.72); opacity: 0.72; }
.piece.kc-marked { z-index: 12; }
.piece.kc-marked .p-svg { filter: drop-shadow(0 0 10px #ff1744) drop-shadow(0 0 22px #ff0033) brightness(1.18) !important; opacity: 1 !important; }
/* King Crimson standing DIRECTLY BEHIND the marked victim during Erased Time! */
.piece.kc-peek-actor { z-index: 7 !important; filter: drop-shadow(0 0 16px #ff1744); opacity: 0.96; }
.piece.kc-peek-actor .kc-peek-ring { position: absolute; inset: -10%; border-radius: 50%; border: 2px dashed #47e69b; animation: ringSpinCW 3s linear infinite; }

.piece.kq-marked .p-svg { filter: drop-shadow(0 0 10px #ff78c8) drop-shadow(0 0 20px #ffd43b) !important; }
.piece.bubble-mined .p-svg { filter: drop-shadow(0 0 10px #6ef5b8) drop-shadow(0 0 18px #ff78c8) !important; }
.piece.tusk-holed .p-svg { filter: drop-shadow(0 0 10px #ffd43b) drop-shadow(0 0 18px #ff6eb4) !important; }
.piece.tusk-stunned .p-svg { filter: drop-shadow(0 0 12px #5ce1ff) brightness(1.2); animation: drainShake 0.1s linear infinite; }

.blind-badge, .bleed-badge, .bmine-badge, .nail-badge, .hole-badge, .kq-seal-badge { position: absolute; z-index: 14; pointer-events: none; }
.blind-badge { top: -5%; right: -4%; font-size: 9px; font-weight: 900; padding: 2px 4px; border-radius: 999px; color: #fff; background: linear-gradient(135deg,#9b001c,#ff1744); border: 1.5px solid #ffd4dc; }
.bleed-badge { bottom: -4%; left: -4%; font-size: 9px; font-weight: 900; padding: 2px 4px; border-radius: 999px; color: #fff; background: linear-gradient(135deg,#780014,#e60026); border: 1.5px solid #ff99aa; }
.bmine-badge { top: -6%; right: -4%; font-size: 9px; font-weight: 900; padding: 2px 4px; border-radius: 999px; color: #fff; background: linear-gradient(135deg,#12b886,#ff6ec7); border: 1.5px solid #fff; }
.nail-badge { top: -18%; left: 50%; transform: translateX(-50%); font-size: 8.5px; font-weight: 900; padding: 1.5px 5px; border-radius: 4px; color: #1a061b; background: linear-gradient(135deg,#ffd43b,#ff6eb4); border: 1px solid #fff; white-space: nowrap; }
.hole-badge { bottom: -4%; right: -4%; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle,#050208 42%,#ff6eb4 78%,#ffd43b 100%); border: 2px solid #fff; animation: ringSpinCW 1.1s linear infinite; }
.kq-seal-badge { top: -8%; left: -6%; width: 22px; height: 22px; animation: tPulse 0.55s ease-in-out infinite alternate; }

/* Stand World Units */
.kq-coin-el, .sha-unit, .sc-bubble, .tusk-floor-portal { position: absolute; pointer-events: none; transform: translate(-50%,-50%); }
.kq-coin-el { width: 6.4%; aspect-ratio: 1/1; z-index: 13; animation: coinSpin 1.3s ease-in-out infinite alternate; }
@keyframes coinSpin { from { transform: translate(-50%,-50%) scale(0.92) rotateY(0deg); } to { transform: translate(-50%,-50%) scale(1.1) rotateY(180deg); } }
.sha-unit { width: 12.6%; aspect-ratio: 1/1; z-index: 17; }
.sc-bubble { width: 10%; aspect-ratio: 1/1; z-index: 24; border-radius: 50%; background: radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95) 0%, rgba(110,245,184,0.48) 34%, rgba(255,120,200,0.42) 72%, rgba(255,255,255,0.78) 100%); border: 2px solid #fff; box-shadow: 0 0 22px rgba(110,245,184,0.9); }
.sc-bubble.heavy { width: 14.5%; border: 2.5px solid #ffd43b; }

/* True 3D flattened wormhole floor portal for Tusk ACT 3 / ACT 4! */
.tusk-floor-portal { width: 14.8%; aspect-ratio: 1.5/1; z-index: 10; filter: drop-shadow(0 0 18px #5ce1ff) drop-shadow(0 0 24px #ff6eb4); }
.tusk-floor-portal svg { width: 100%; height: 100%; display: block; animation: ringSpinCW 1.4s linear infinite; }

/* Tusk 3-Nail Hover Squad (NOT knife halo!) */
.tusk-nail-squad { position: absolute; width: 12.5%; height: 12.5%; pointer-events: none; z-index: 19; overflow: visible; }
.tusk-nail-unit { position: absolute; width: 66%; aspect-ratio: 3.4/1; transform-origin: center; filter: drop-shadow(0 0 7px #ff6eb4) drop-shadow(0 0 10px #5ce1ff); animation: nailHover 0.35s ease-in-out infinite alternate; }
.tusk-nail-unit svg { width: 100%; height: 100%; display: block; }
@keyframes nailHover { from { margin-top: -1.5px; } to { margin-top: 1.5px; } }
.tusk-beam-ray { position: absolute; height: 4px; background: linear-gradient(90deg, rgba(255,212,59,0.2), #fff6a8, #ffd43b); border-radius: 999px; transform-origin: 0% 50%; z-index: 20; box-shadow: 0 0 14px #ffd43b; }

/* Spinning Corkscrew Drill Cone for Close-Range Tusk Skill 2 */
.tusk-drill-cone { position: absolute; width: 11%; aspect-ratio: 1/1; pointer-events: none; z-index: 33; transform: translate(-50%,-50%); filter: drop-shadow(0 0 12px #ff6eb4) drop-shadow(0 0 16px #ffd43b); }
.tusk-drill-cone svg { width: 100%; height: 100%; animation: ringSpinCW 0.22s linear infinite; }

/* King Rings & Auras */
.king-ring { position: absolute; left: 50%; top: 52%; width: 124%; height: 124%; transform: translate(-50%,-50%); pointer-events: none; z-index: 1; }
.king-ring svg { width: 100%; height: 100%; display: block; }
.king-ring.dio svg { animation: ringSpinCW 14s linear infinite; } .king-ring.dio-ts svg { animation: ringSpinCW 5.5s linear infinite; }
.king-ring.sp svg { animation: ringSpinCCW 11s linear infinite; } .king-ring.kc svg { animation: ringSpinCW 9s linear infinite; }
.king-ring.kq svg { animation: ringSpinCCW 10s linear infinite; } .king-ring.sc svg { animation: ringSpinCW 7s linear infinite; }
.king-ring.tusk svg { animation: ringSpinCW 7.5s linear infinite; }
@keyframes ringSpinCW { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes ringSpinCCW { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }

.piece.aura-dio .p-svg { filter: drop-shadow(0 0 5px rgba(255,224,96,0.95)) drop-shadow(0 0 13px rgba(255,150,20,0.68)); }
.piece.aura-dio-ts .p-svg { filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 16px rgba(255,140,20,0.88)); }
.piece.aura-sp .p-svg { filter: drop-shadow(0 0 7px rgba(225,175,255,0.98)) drop-shadow(0 0 18px rgba(120,236,255,0.72)); }
.piece.aura-kc .p-svg { filter: drop-shadow(0 0 6px rgba(255,80,115,0.98)) drop-shadow(0 0 16px rgba(220,10,55,0.85)); }
.piece.aura-kq .p-svg { filter: drop-shadow(0 0 6px rgba(255,165,225,0.98)) drop-shadow(0 0 16px rgba(255,95,195,0.82)); }
.piece.aura-sc .p-svg { filter: drop-shadow(0 0 7px #6ef5b8) drop-shadow(0 0 16px #ff78c8); }
.piece.aura-tusk .p-svg { filter: drop-shadow(0 0 6px #ff78c8) drop-shadow(0 0 16px #5ce1ff); }

.ghost-soul, .epi-ghost, .kc-afterimage { position: absolute; width: 12.5%; height: 12.5%; pointer-events: none; display: flex; align-items: center; justify-content: center; }
.ghost-soul { z-index: 34; } .ghost-soul svg { width: 92%; height: 92%; filter: grayscale(1) brightness(1.85) drop-shadow(0 0 10px #b9f6ff); opacity: 0.85; }
.epi-ghost { z-index: 9; opacity: 0.78; animation: epiPulse 0.9s ease-in-out infinite alternate; }
.epi-ghost svg { width: 88%; height: 88%; filter: sepia(1) hue-rotate(85deg) saturate(2.8) brightness(1.2); }
@keyframes epiPulse { from { opacity: 0.48; transform: scale(0.94); } to { opacity: 0.9; transform: scale(1.04); } }
.kc-afterimage { z-index: 27; } .kc-afterimage svg { width: 90%; height: 90%; filter: brightness(0.92) sepia(1) hue-rotate(-45deg) saturate(6); }

.orange-wings { position: absolute; left: 50%; top: 44%; width: 330%; pointer-events: none; z-index: 1; transform: translate(-50%,-50%); animation: wFlap 0.22s ease-in-out infinite alternate; transition: opacity 0.28s, transform 0.28s; }
.orange-wings.folded { opacity: 0 !important; transform: translate(-50%,-48%) scale(0.25,0.7) !important; }
.orange-wings svg { width: 100%; height: auto; display: block; }
@keyframes wFlap { from { transform: translate(-50%,-48%) scale(1.14,0.84); } to { transform: translate(-50%,-56%) scale(0.95,1.12); } }

#ts-king-actor { position: absolute; width: 12.5%; height: 12.5%; pointer-events: none; z-index: 30; opacity: 0; display: flex; align-items: center; justify-content: center; transform-origin: 50% 50%; }
#ts-king-actor .actor-svg { width: 90%; height: 90%; position: relative; z-index: 3; }
#ts-king-actor .actor-svg svg { width: 100%; height: 100%; }

#arms-layer { position: absolute; inset: 0; pointer-events: none; z-index: 32; overflow: visible; }
.ora-arm, .tusk-arm { position: absolute; pointer-events: none; width: 18.8%; aspect-ratio: 210 / 86; transform-origin: 90.5% 50%; will-change: left, top, transform, opacity; }
.ora-arm svg, .ora-arm img, .tusk-arm svg { width: 100%; height: 100%; display: block; object-fit: contain; }
.tusk-arm svg { filter: drop-shadow(0 0 12px #ff6eb4); }

.sf-hand { position: absolute; width: 13.2%; aspect-ratio: 156 / 96; pointer-events: none; z-index: 35; transform-origin: 84.6% 43.8%; }
.sf-hand svg { width: 100%; height: 100%; }
.sf-dual-fingers { position: absolute; height: 2.02%; width: 0%; pointer-events: none; z-index: 34; transform-origin: 0% 50%; display: flex; flex-direction: column; justify-content: space-between; }
.sf-finger { position: relative; width: 100%; height: 43%; border-radius: 0 999px 999px 0; border: 1.4px solid #16062b; background: linear-gradient(180deg,#f3dcff 0%,#b062ff 36%,#5f22b3 74%,#310d66 100%); }

#knives-layer { position: absolute; inset: 0; pointer-events: none; z-index: 18; overflow: visible; }
.knife-halo { position: absolute; width: 12.5%; height: 12.5%; pointer-events: none; }
.knife-halo .kh-ring { position: absolute; left: 50%; top: 50%; width: 152%; height: 152%; border-radius: 50%; transform: translate(-50%,-50%); border: 2px solid rgba(255,56,85,0.85); animation: wRing 0.65s ease-in-out infinite alternate; }
.knife-halo.frozen .kh-ring { border: 1.5px solid rgba(190,165,255,0.72); animation: none; }
@keyframes wRing { from { transform: translate(-50%,-50%) scale(0.94); opacity: 0.65; } to { transform: translate(-50%,-50%) scale(1.05); opacity: 1; } }
.knife-halo .kh-badge { position: absolute; top: -46%; left: 50%; transform: translateX(-50%); background: #d61f3c; color: #fff; font-size: 9px; font-weight: 900; padding: 1.5px 6px; border-radius: 4px; white-space: nowrap; }
.knife-halo.frozen .kh-badge { display: none; }
.blade-item { position: absolute; width: 64%; aspect-ratio: 4/1; transform-origin: center; transition: left 0.14s, top 0.14s, opacity 0.15s; }
.blade-item svg, .flying-knife svg { width: 100%; height: 100%; display: block; }
.flying-knife { position: absolute; width: 8%; aspect-ratio: 4/1; pointer-events: none; z-index: 33; transform-origin: center; }

#fx-callout { position: absolute; z-index: 48; pointer-events: none; opacity: 0; font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-size: calc(var(--board-size)*0.064); color: #ffd43b; -webkit-text-stroke: 1.5px #140b0e; transform: translate(-50%,-50%) scale(0.5); white-space: nowrap; }
#target-overlay { position: absolute; inset: 0; z-index: 22; cursor: pointer; display: none; }
#target-overlay.active { display: block; } #target-overlay.cross { cursor: crosshair; }
#target-box { position: absolute; width: 25%; height: 25%; pointer-events: none; border: 2.5px solid #f59b42; border-radius: 3px; background: rgba(245,166,98,0.3); display: none; transition: left 0.05s, top 0.05s; }

#roller-shadow { position: absolute; width: 28%; height: 10%; border-radius: 50%; background: radial-gradient(ellipse,rgba(14,8,24,0.94) 0%,rgba(14,8,24,0) 88%); transform: translate(-50%,-50%) scale(0); opacity: 0; pointer-events: none; z-index: 12; }
#wryy-wrap { position: absolute; left: 50%; top: 6%; pointer-events: none; z-index: 17; opacity: 0; }
.wryy-text { font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-weight: 900; white-space: nowrap; font-size: calc(var(--board-size)*0.23); line-height: 0.88; background: linear-gradient(180deg,#fff580 0%,#ffad00 60%,#d44d00 100%); -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-stroke: calc(var(--board-size)*0.009) #180d04; }
#roller-actor { position: absolute; width: 35%; aspect-ratio: 1.12/1; pointer-events: none; z-index: 23; opacity: 0; transform-origin: 50% 84%; }
#roller-media-wrap { width: 100%; height: 100%; display: flex; align-items: flex-end; justify-content: center; }
#roller-media-wrap svg, #roller-media-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }
#king-slam-actor { position: absolute; width: 15.5%; aspect-ratio: 1/1; pointer-events: none; z-index: 28; opacity: 0; transform-origin: 50% 88%; }
#halo-outer, #halo-inner { position: absolute; left: 50%; top: 44%; pointer-events: none; z-index: -1; opacity: 0; transition: opacity 0.25s; }
#halo-outer { width: 280%; height: 280%; animation: ringSpinCW 9s linear infinite; } #halo-inner { width: 195%; height: 195%; animation: ringSpinCCW 6s linear infinite; }
#king-slam-svg { width: 100%; height: 100%; position: relative; z-index: 2; } #king-slam-svg svg { width: 100%; height: 100%; }
#king-ghosts { position: absolute; inset: 0; pointer-events: none; z-index: 26; overflow: visible; }
.k-ghost { position: absolute; width: 15.5%; aspect-ratio: 1/1; pointer-events: none; transform-origin: 50% 88%; filter: brightness(1.4) sepia(1) saturate(3.5) hue-rotate(-10deg); animation: gFade 0.24s ease-out forwards; }
.k-ghost svg { width: 100%; height: 100%; }
@keyframes gFade { from { opacity: 0.72; } to { opacity: 0; transform: var(--gt) scale(0.95); } }
#fx-board { position: absolute; left: -42%; top: -42%; width: 184%; height: 184%; pointer-events: none; z-index: 38; }
#zudoo-wrap { position: absolute; width: calc(var(--board-size)*0.58); pointer-events: none; z-index: 44; opacity: 0; }
#promo { position: absolute; z-index: 50; display: none; flex-direction: column; background: #fff; border-radius: 6px; overflow: hidden; border: 2px solid #222; }
#promo.open { display: flex; }
.promo-btn { width: calc(var(--board-size)/8); height: calc(var(--board-size)/8); border: none; background: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.promo-btn:hover { background: #e8f0d8; } .promo-btn svg { width: 88%; height: 88%; }

/* Sidebar */
#sidebar { width: 358px; height: calc(var(--board-size) + 128px); min-height: 610px; background: var(--bg-panel); border-radius: 10px; border: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; flex-shrink: 0; }
.side-head { padding: 9px 14px; background: #0d0b12; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 7px; font-weight: 800; font-size: 16px; }
.brand-tag { font-size: 9px; font-weight: 900; padding: 2px 6px; border-radius: 4px; background: linear-gradient(135deg,#ff6eb4,#48cae4,#ffd43b,#ff1f4f); color: #160916; }
.side-tabs { display: grid; grid-template-columns: 1fr 1fr; background: #0b0910; border-bottom: 1px solid var(--border); }
.tab-btn { border: none; background: transparent; color: var(--muted); font-size: 12px; font-weight: 800; padding: 7px; cursor: pointer; border-bottom: 2.5px solid transparent; }
.tab-btn.active { color: #fff; border-bottom-color: var(--gold); background: rgba(255,212,59,0.06); }
.tab-pane { flex: 1; display: none; flex-direction: column; overflow: hidden; }
.tab-pane.active { display: flex; }

.mode-box { padding: 7px 10px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 5px; }
.seg { display: flex; background: #0c0a11; padding: 3px; border-radius: 6px; gap: 3px; }
.seg button { flex: 1; border: none; background: transparent; color: var(--muted); font-size: 11px; font-weight: 700; padding: 4px; border-radius: 4px; cursor: pointer; }
.seg button.active { background: #312b3e; color: #fff; }
.elo-row { display: none; flex-direction: column; gap: 2px; font-size: 10.5px; color: #d8d4e6; background: #161320; padding: 5px 8px; border-radius: 5px; }
.elo-row.show { display: flex; } .elo-row input[type="range"] { width: 100%; accent-color: var(--gold); } .elo-row small { color: var(--gold); }
.char-pick-row { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; font-size: 10px; color: var(--muted); }
.cp-box { display: flex; flex-direction: column; gap: 2px; }
.cp-box select { background: #0f0d14; color: #fff; border: 1px solid rgba(255,255,255,0.14); border-radius: 5px; padding: 3px 5px; font-size: 11px; font-weight: 700; cursor: pointer; }
.opts { display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; color: var(--muted); }
.opts label { display: flex; align-items: center; gap: 4px; cursor: pointer; }

#eval-banner { padding: 5px 10px; font-size: 11px; font-weight: 700; background: #16141f; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 7px; color: #e2e0eb; min-height: 28px; }
.ev-dot { width: 22px; height: 22px; border-radius: 50%; background: #81b64c; color: #fff; font-size: 10.5px; font-weight: 900; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }

.skills-box { padding: 6px 10px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 4px; max-height: 225px; overflow-y: auto; scrollbar-width: thin; }
.skill-btn { width: 100%; border: 2px solid #161006; border-radius: 7px; padding: 5px 9px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; text-align: left; }
.skill-btn:disabled { background: #292632 !important; color: #7e798d !important; border-color: #1f1c26 !important; cursor: not-allowed; filter: grayscale(0.85); }
.sk-left { display: flex; align-items: center; gap: 7px; } .sk-ico { font-size: 16px; }
.sk-title { font-family: Impact, "Arial Black", sans-serif; font-style: italic; font-size: 12.5px; line-height: 1.05; }
.sk-sub { font-size: 9px; font-weight: 700; opacity: 0.92; margin-top: 1px; }
.sk-key { font-size: 9px; font-weight: 900; padding: 2px 5px; border-radius: 4px; background: rgba(0,0,0,0.32); white-space: nowrap; }
.sk-key.locked { background: #9b132b; color: #fff; }
.kq-menu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #1d0c24; border: 1.5px solid #ff78c8; border-radius: 7px; padding: 5px; }
.kq-subbtn { border: 1.5px solid rgba(255,255,255,0.22); border-radius: 5px; padding: 5px 3px; font-size: 10px; font-weight: 900; cursor: pointer; color: #fff; background: linear-gradient(135deg,#8f1f6e,#38092d); }
.kq-subbtn.boom { background: linear-gradient(135deg,#ff479f,#f59b00); color: #1a0414; border-color: #fff; }
.kq-subbtn:disabled { opacity: 0.34; cursor: not-allowed; }

.sk-ts { background: linear-gradient(135deg,#ff7e14,#6e45e2); color: #fff; } .sk-ts.active-ts { background: linear-gradient(135deg,#00d2ff,#6e45e2); }
.sk-kn { background: linear-gradient(135deg,#e2e6f0,#9da6bd); color: #16181f; } .sk-rr { background: linear-gradient(135deg,#ffe24b,#f59b00); color: #161006; }
.sk-sf { background: linear-gradient(135deg,#a95cff,#5e1ec4); color: #fff; } .sk-in { background: linear-gradient(135deg,#48d1f5,#7f4de8); color: #fff; } .sk-ora { background: linear-gradient(135deg,#d866ff,#f0b929); color: #170e1c; }
.sk-kc1 { background: linear-gradient(135deg,#d91848,#193b32); color: #eafff5; } .sk-kc2 { background: linear-gradient(135deg,#ff1e56,#47051a); color: #fff; } .sk-kc-skip { background: linear-gradient(135deg,#12b886,#6c1a5c); color: #fff; } .sk-kc-blood { background: linear-gradient(135deg,#d6001f,#4a000d); color: #fff; } .sk-kc3 { background: linear-gradient(135deg,#ff476e,#2b0816); color: #ffeef2; }
.sk-kq1 { background: linear-gradient(135deg,#ff6ec7,#6e1f7d); color: #fff; } .sk-kq-sha { background: linear-gradient(135deg,#2c365e,#d4a02c); color: #fff; } .sk-kq-det { background: linear-gradient(135deg,#ff3895,#4a0c4f); color: #fff; } .sk-kq-swap { background: linear-gradient(135deg,#15b884,#ff6ec7); color: #10241c; }
.sk-sc1 { background: linear-gradient(135deg,#38d9a9,#5f3dc4); color: #fff; } .sk-sc2 { background: linear-gradient(135deg,#0ca678,#b5179e); color: #fff; }
.sk-tusk1 { background: linear-gradient(135deg,#ff6eb4,#c2255c); color: #fff; } .sk-tusk2 { background: linear-gradient(135deg,#f59f00,#ff6eb4); color: #1c081a; } .sk-tusk3 { background: linear-gradient(135deg,#15aabf,#6741d9); color: #fff; } .sk-tusk4 { background: linear-gradient(135deg,#ffd43b,#ff6eb4,#38d9a9); color: #160516; }
.skill-btn.targeting { background: linear-gradient(135deg,#ff3855,#b8142f) !important; color: #fff !important; border-color: #ffd43b !important; }

#status-bar { padding: 5px 12px; background: #0d0b12; border-bottom: 1px solid var(--border); font-size: 11.5px; font-weight: 700; display: flex; align-items: center; justify-content: space-between; }
#status-dot { width: 9px; height: 9px; border-radius: 50%; background: #fff; display: inline-block; margin-right: 6px; border: 1px solid #111; }
#status-dot.b { background: #1e1c22; } #status-dot.chk { background: #ff3b47; } #status-dot.ts { background: #8be9ff; } #status-dot.kc { background: #ff2455; } #status-dot.tusk { background: #5ce1ff; }

#moves-scroll { flex: 1; overflow-y: auto; scrollbar-width: thin; }
.empty-moves { padding: 12px; font-size: 11px; color: var(--muted); text-align: center; line-height: 1.45; }
.move-row { display: grid; grid-template-columns: 28px 1fr 1fr; font-size: 11.5px; font-weight: 600; }
.move-row:nth-child(odd) { background: var(--bg-panel); } .move-row:nth-child(even) { background: var(--bg-panel-alt); }
.move-num { padding: 4px 4px 4px 8px; color: #7a7688; font-size: 10.5px; }
.move-cell { padding: 4px 6px; color: #e2e0e8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 4px; }
.move-cell.latest { background: rgba(255,255,255,0.09); color: #fff; border-radius: 3px; }
.mv-tag { font-size: 9px; font-weight: 900; padding: 0 4px; border-radius: 3px; color: #fff; flex-shrink: 0; }
.move-sk-row { padding: 4px 8px; font-size: 10.5px; font-weight: 800; color: var(--gold); background: rgba(255,212,59,0.08); border-left: 3px solid var(--gold); display: flex; align-items: center; justify-content: space-between; }
.move-sk-row.kc { color: #ff8aa4; background: rgba(255,30,85,0.12); border-left-color: #ff1e56; }
.move-sk-row.kq { color: #ffaae0; background: rgba(255,110,195,0.14); border-left-color: #ff78c8; }
.move-sk-row.sp { color: #dfb8ff; background: rgba(155,81,255,0.14); border-left-color: #a855ff; }
.move-sk-row.tusk { color: #b0f2ff; background: rgba(255,110,180,0.15); border-left-color: #ff6eb4; }

#studio-scroll { flex: 1; overflow-y: auto; padding: 10px 12px; display: flex; flex-direction: column; gap: 7px; }
.card { background: #0f0d14; border: 1px solid var(--border); border-radius: 8px; padding: 7px 9px; display: flex; flex-direction: column; gap: 5px; }
.card.loaded { border-color: rgba(255,212,59,0.55); background: rgba(255,212,59,0.05); }
.card-title { font-size: 11px; font-weight: 800; color: var(--gold); display: flex; align-items: center; justify-content: space-between; }
.btn-row { display: flex; gap: 5px; } .flex1 { flex: 1; }
.prev-box { width: 100%; height: 52px; background: #08070c; border-radius: 5px; display: flex; align-items: center; justify-content: center; padding: 4px; }
.prev-box img, .prev-box svg { max-width: 100%; max-height: 100%; object-fit: contain; }
.sfx-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10.5px; color: #ddd9ea; background: #161320; padding: 4px 6px; border-radius: 5px; }
.sfx-row.has { border: 1px solid rgba(110,245,184,0.45); } .sfx-lbl { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mbtn { border: none; background: #2c2836; color: #eae8f2; border-radius: 4px; height: 23px; min-width: 23px; padding: 0 7px; font-size: 10.5px; font-weight: 800; cursor: pointer; }
.mbtn.gold { background: linear-gradient(135deg,#ffe047,#f59b00); color: #161006; } .mbtn.del:hover:not(:disabled) { background: #a82834; color: #fff; } .mbtn:disabled { opacity: 0.3; }
.vol-row { display: flex; align-items: center; gap: 8px; font-size: 11px; color: #d5d1e0; font-weight: 700; } .vol-row input[type="range"] { flex: 1; accent-color: var(--gold); }

.toolbar { padding: 8px 10px; background: #0d0b12; border-top: 1px solid var(--border); display: grid; grid-template-columns: repeat(5,1fr); gap: 5px; }
.tbtn { height: 35px; border: none; border-radius: 5px; background: #2c2834; color: #e0dee6; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center; }
.tbtn.demo { background: linear-gradient(135deg,#ff6eb4,#48cae4,#ff1f52,#ffae2b); color: #140614; font-weight: 900; font-size: 12px; }
.tbtn.new { background: var(--green); color: #fff; font-size: 18px; }

#modal { position: fixed; inset: 0; background: rgba(0,0,0,0.74); backdrop-filter: blur(5px); display: none; align-items: center; justify-content: center; z-index: 160; padding: 16px; }
#modal.open { display: flex; }
.mcard { width: 370px; background: #211f27; border-radius: 12px; border: 2px solid #3c3749; text-align: center; overflow: hidden; }
.mhead { padding: 18px 16px 12px; background: #18161d; } .mtitle { font-size: 22px; font-weight: 900; color: #fff; } .mreason { font-size: 13px; color: var(--muted); margin-top: 5px; }
.acc-wrap { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; padding: 14px 16px; background: #14121b; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.acc-col { display: flex; flex-direction: column; align-items: center; gap: 3px; } .acc-lbl { font-size: 11px; color: var(--muted); font-weight: 700; }
.acc-num { font-size: 26px; font-weight: 900; padding: 4px 12px; border-radius: 8px; min-width: 78px; }
.acc-num.white { background: #f2f1e8; color: #16141a; } .acc-num.black { background: #2e2a38; color: #fff; border: 1px solid rgba(255,255,255,0.2); }
.acc-div { font-size: 10px; color: var(--muted); text-transform: uppercase; font-weight: 800; } .acc-sub { font-size: 9.5px; color: #bfb9d0; line-height: 1.3; }
.mbody { padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
.b-go { border: none; border-radius: 6px; padding: 11px; font-size: 14.5px; font-weight: 800; background: var(--green); color: #fff; cursor: pointer; }
.b-sec { border: none; border-radius: 6px; padding: 9px; font-size: 13px; font-weight: 700; background: #332f3d; color: #eae8f0; cursor: pointer; }

@media (max-width: 960px) {
  :root { --board-size: min(92vw, 520px); }
  #app { flex-direction: column; gap: 10px; padding: 8px; }
  #eval-bar-wrap { display: none; }
  #sidebar { width: var(--board-size); height: auto; min-height: 410px; }
  #moves-scroll { max-height: 150px; }
}
