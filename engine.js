/* Bizarre Chess • Core Engine, Assets, Hybrid Audio & Chess.com Analyzer (File 3/4) */
(() => {
  'use strict';

  /* =====================================================================
     1. VECTOR ASSETS (Upgraded KQ Hand/Seal + Tusk Act 1–4 + All Stands)
     ===================================================================== */
  const PIECE_SVGS = {
    wP:`<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-2 1.1-3.3 3.2-3.3 5.6 0 2 .9 3.8 2.4 5-3 1.1-7.4 5.6-7.4 13.5h23c0-7.9-4.4-12.4-7.4-13.5 1.5-1.2 2.4-3 2.4-5 0-2.4-1.3-4.5-3.3-5.6.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z" fill="#fff" stroke="#1a1918" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bP:`<svg viewBox="0 0 45 45"><path d="M22.5 9c-2.2 0-4 1.8-4 4 0 .9.3 1.7.8 2.4-2 1.1-3.3 3.2-3.3 5.6 0 2 .9 3.8 2.4 5-3 1.1-7.4 5.6-7.4 13.5h23c0-7.9-4.4-12.4-7.4-13.5 1.5-1.2 2.4-3 2.4-5 0-2.4-1.3-4.5-3.3-5.6.5-.7.8-1.5.8-2.4 0-2.2-1.8-4-4-4z" fill="#212024" stroke="#101012" stroke-width="1.6" stroke-linecap="round"/></svg>`,
    wR:`<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#1a1918" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3M31 17v12.5H14V17M31 29.5l1.5 2.5h-20l1.5-2.5M11 14h23"/></g></svg>`,
    bR:`<svg viewBox="0 0 45 45"><g fill="#212024" stroke="#101012" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12zM14 29.5v-13h17v13H14zM14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z"/><path d="M12 35.5h21M14 29.5h17M14 16.5h17" fill="none" stroke="#c8c6ce" stroke-width="1"/></g></svg>`,
    wN:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#1a1918" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#fff"/><path d="M24 18c.4 2.9-5.6 7.4-8 9-3 2-2.8 4.3-5 4-1-.9 1.4-3 0-3-1 0 .2 1.2-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.9-1.9 2-3.5c-.7-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.8-2 2.5-3c1 0 1 3 1 3" fill="#fff"/><circle cx="9.5" cy="25.5" r=".7" fill="#1a1918"/><ellipse cx="14.9" cy="15.8" rx=".7" ry="1.5" transform="rotate(30 14.9 15.8)" fill="#1a1918"/></g></svg>`,
    bN:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#101012" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" fill="#212024"/><path d="M24 18c.4 2.9-5.6 7.4-8 9-3 2-2.8 4.3-5 4-1-.9 1.4-3 0-3-1 0 .2 1.2-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.9-1.9 2-3.5c-.7-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.8-2 2.5-3c1 0 1 3 1 3" fill="#212024"/><circle cx="9.5" cy="25.5" r=".7" fill="#d8d6de" stroke="none"/><ellipse cx="14.9" cy="15.8" rx=".7" ry="1.4" transform="rotate(30 14.9 15.8)" fill="#d8d6de" stroke="none"/></g></svg>`,
    wB:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#1a1918" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff"><path d="M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.7.5 3 2-.7 1-1.7 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-1.9 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"/></g></svg>`,
    bB:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#101012" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><g fill="#212024"><path d="M9 36c3.4-1 10.1.4 13.5-2 3.4 2.4 10.1 1 13.5 2 0 0 1.7.5 3 2-.7 1-1.7 1-3 .5-3.4-1-10.1.5-13.5-1-3.4 1.5-10.1 0-13.5 1-1.4.5-2.3.5-3-.5 1.4-1.9 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#d8d6de"/></g></svg>`,
    wQ:`<svg viewBox="0 0 45 45"><g fill="#fff" stroke="#1a1918" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="7.5" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g></svg>`,
    bQ:`<svg viewBox="0 0 45 45"><g fill="#212024" stroke="#101012" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2"/><circle cx="14" cy="9" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="31" cy="9" r="2"/><circle cx="39" cy="12" r="2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0" fill="none" stroke="#d8d6de" stroke-width="1"/></g></svg>`,
    wK:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#1a1918" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.6V6M20 8h5"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g></svg>`,
    bK:`<svg viewBox="0 0 45 45"><g fill="none" stroke="#101012" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.6V6M20 8h5"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#212024"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#212024"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#d8d6de" stroke-width="1"/></g></svg>`
  };

  const DIO_RING_SVG  = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ffd43b" stroke-width="1.6" stroke-dasharray="10 4 2 4"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ff9d1a" stroke-width="1.1" opacity="0.65"/><g fill="#ffe270"><circle cx="50" cy="6" r="2.2"/><circle cx="94" cy="50" r="2.2"/><circle cx="50" cy="94" r="2.2"/><circle cx="6" cy="50" r="2.2"/></g></svg>`;
  const SP_RING_SVG   = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#d49bff" stroke-width="1.8" stroke-dasharray="8 5"/><polygon points="50,6 56,44 94,50 56,56 50,94 44,56 6,50 44,44" fill="none" stroke="#78e8ff" stroke-width="1" opacity="0.68"/></svg>`;
  const KC_RING_SVG   = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ff1e56" stroke-width="1.8" stroke-dasharray="12 4 3 4"/><circle cx="50" cy="50" r="37" fill="none" stroke="#47e69b" stroke-width="0.9" stroke-dasharray="4 8" opacity="0.72"/><polygon points="50,4 54,10 50,16 46,10" fill="#ff1e56"/><circle cx="50" cy="10" r="1.8" fill="#47e69b"/></svg>`;
  const KQ_RING_SVG   = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ff78c8" stroke-width="1.8" stroke-dasharray="9 4 2 4"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ffd43b" stroke-width="1.1" stroke-dasharray="5 7"/><g fill="#ffd43b"><polygon points="50,3 54,11 46,11"/><polygon points="97,50 89,54 89,46"/><polygon points="50,97 46,89 54,89"/><polygon points="3,50 11,46 11,54"/></g></svg>`;
  const SC_RING_SVG   = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#6ef5b8" stroke-width="2" stroke-dasharray="6 5"/><circle cx="50" cy="50" r="36" fill="none" stroke="#ff78c8" stroke-width="1.2"/></svg>`;
  const TUSK_RING_SVG = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ff6eb4" stroke-width="1.9" stroke-dasharray="11 4 3 4"/><path d="M50 50 m-1 0 a1 1 0 1 1 2 0 a4 4 0 1 1 -8 0 a9 9 0 1 1 18 0 a16 16 0 1 1 -32 0 a25 25 0 0 1 46 -10" fill="none" stroke="#ffd43b" stroke-width="1.4" opacity="0.85"/><circle cx="50" cy="6" r="2.6" fill="#5ce1ff"/></svg>`;

  const SP_ORA_ARM_SVG = `<svg viewBox="0 0 210 86"><defs><linearGradient id="oM" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d3dff" stop-opacity="0"/><stop offset="50%" stop-color="#a855ff" stop-opacity="0.45"/><stop offset="100%" stop-color="#d49bff" stop-opacity="0.92"/></linearGradient><linearGradient id="oS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2d6ff"/><stop offset="32%" stop-color="#a856f2"/><stop offset="72%" stop-color="#5d20a8"/><stop offset="100%" stop-color="#2f0c5c"/></linearGradient><linearGradient id="oG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff9bf"/><stop offset="48%" stop-color="#f0bd42"/><stop offset="100%" stop-color="#9e670e"/></linearGradient></defs><path d="M2 24 L98 12 L94 74 L2 62 Z" fill="url(#oM)"/><path d="M52 24 L82 14 L126 19 L126 67 L82 72 L52 62 L44 43 Z" fill="url(#oS)" stroke="#120521" stroke-width="3.2"/><polygon points="124,13 139,14 140,72 124,73" fill="url(#oG)" stroke="#1a0e04" stroke-width="2.4"/><path d="M140 16 L176 15 L196 24 L200 43 L196 62 L176 71 L140 70 Z" fill="#251f30" stroke="#0b0510" stroke-width="3.4"/><g fill="url(#oG)" stroke="#1a0e04" stroke-width="1.8"><polygon points="175,18 189,22 187,31 174,29"/><polygon points="178,31 195,33 195,42 178,41"/><polygon points="178,44 195,44 195,53 178,54"/><polygon points="174,56 188,55 186,64 173,65"/></g><path d="M198 25 L203 43 L198 61" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>`;
  const SP_SF_HAND_SVG = `<svg viewBox="0 0 156 96"><defs><linearGradient id="sfM" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9e4dff" stop-opacity="0"/><stop offset="100%" stop-color="#9e4dff" stop-opacity="0.72"/></linearGradient><linearGradient id="sfS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2d6ff"/><stop offset="48%" stop-color="#9c4ee8"/><stop offset="100%" stop-color="#481685"/></linearGradient><linearGradient id="sfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8bf"/><stop offset="100%" stop-color="#94600c"/></linearGradient></defs><path d="M0 30 L56 20 L56 76 L0 66 Z" fill="url(#sfM)"/><path d="M24 27 L58 20 L62 76 L24 69 L16 48 Z" fill="url(#sfS)" stroke="#140626" stroke-width="3"/><polygon points="55,18 69,18 71,78 55,78" fill="url(#sfG)" stroke="#1a0e04" stroke-width="2.8"/><path d="M68 20 L108 18 L128 28 L130 56 L114 78 L69 75 Z" fill="#231c2e" stroke="#0c0512" stroke-width="3.2"/><rect x="122" y="30" width="22" height="10.5" rx="3" fill="url(#sfS)" stroke="#140626" stroke-width="2.2"/><rect x="122" y="43.5" width="22" height="10.5" rx="3" fill="url(#sfS)" stroke="#140626" stroke-width="2.2"/></svg>`;

  // ★ Tusk ACT 3/4 Geometric Pink-Gold-Cyan Arm (for Barrages & CHUMIMIN!) ★
  const TUSK_ARM_SVG = `<svg viewBox="0 0 210 86"><defs><linearGradient id="tM" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff6eb4" stop-opacity="0"/><stop offset="55%" stop-color="#5ce1ff" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff6eb4" stop-opacity="0.95"/></linearGradient><linearGradient id="tS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff0f8"/><stop offset="45%" stop-color="#ff78c8"/><stop offset="100%" stop-color="#b0226a"/></linearGradient><linearGradient id="tG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8bf"/><stop offset="55%" stop-color="#ffd43b"/><stop offset="100%" stop-color="#c97a00"/></linearGradient></defs><path d="M2 24 L98 12 L94 74 L2 62 Z" fill="url(#tM)"/><path d="M48 22 L126 16 L126 70 L48 64 L40 43 Z" fill="url(#tS)" stroke="#290418" stroke-width="3.2"/><path d="M62 24 L118 43 L62 62" fill="none" stroke="#5ce1ff" stroke-width="2.6"/><polygon points="122,12 140,14 140,72 122,74" fill="url(#tG)" stroke="#2e1600" stroke-width="2.6"/><polygon points="131,32 135,43 131,54 127,43" fill="#5ce1ff" stroke="#180820" stroke-width="1.4"/><path d="M140 16 L178 15 L198 25 L202 43 L198 61 L178 71 L140 70 Z" fill="url(#tS)" stroke="#290418" stroke-width="3.4"/><g fill="url(#tG)" stroke="#2e1600" stroke-width="1.8"><circle cx="182" cy="26" r="5"/><circle cx="188" cy="38" r="5"/><circle cx="188" cy="50" r="5"/><circle cx="182" cy="61" r="5"/></g><path d="M199 24 L205 43 L199 62" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>`;

  // ★ Tusk Spinning Conical Nail Bullet + Spatial Wormhole + Saint's Corpse + Slow Dancer Horseshoe ★
  const TUSK_NAIL_SVG = `<svg viewBox="0 0 68 20"><defs><linearGradient id="tnG" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff6eb4"/><stop offset="45%" stop-color="#5ce1ff"/><stop offset="100%" stop-color="#fff8d6"/></linearGradient></defs><path d="M4 10 L26 2 L64 10 L26 18 Z" fill="url(#tnG)" stroke="#1b051a" stroke-width="2" stroke-linejoin="round"/><path d="M18 5 L22 15 M30 4 L34 16 M42 6 L46 14" stroke="#ffd43b" stroke-width="2.2" stroke-linecap="round"/><circle cx="62" cy="10" r="3" fill="#fff"/></svg>`;
  const TUSK_HOLE_SVG = `<svg viewBox="0 0 100 100"><defs><radialGradient id="thC" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#05010a"/><stop offset="48%" stop-color="#1d0936"/><stop offset="76%" stop-color="#ff6eb4"/><stop offset="92%" stop-color="#5ce1ff"/><stop offset="100%" stop-color="rgba(255,212,59,0)"/></radialGradient></defs><circle cx="50" cy="50" r="46" fill="url(#thC)"/><circle cx="50" cy="50" r="38" fill="none" stroke="#ffd43b" stroke-width="3" stroke-dasharray="12 6"/><circle cx="50" cy="50" r="28" fill="none" stroke="#5ce1ff" stroke-width="2.2" stroke-dasharray="7 5"/><circle cx="50" cy="50" r="18" fill="#040108" stroke="#ff6eb4" stroke-width="2"/></svg>`;
  const SAINT_CORPSE_SVG = `<svg viewBox="0 0 80 80"><defs><radialGradient id="scBg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff"/><stop offset="42%" stop-color="#ffd43b"/><stop offset="100%" stop-color="rgba(255,212,59,0)"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="url(#scBg)"/><path d="M36 10 H44 V32 H62 V40 H44 V70 H36 V40 H18 V32 H36 Z" fill="#fff8d6" stroke="#8a5a00" stroke-width="2.5"/><path d="M22 50 C30 42,46 38,56 44 C58 46,56 54,48 56 L30 58 Z" fill="#f7d7a8" stroke="#593505" stroke-width="2.4"/><circle cx="40" cy="36" r="6" fill="#ff6eb4" stroke="#fff" stroke-width="1.6"/></svg>`;
  const TUSK_HORSE_SVG = `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="rgba(92,225,255,0.22)" stroke="#ffd43b" stroke-width="3" stroke-dasharray="8 5"/><path d="M24 22 C14 42,22 64,40 66 C58 64,66 42,56 22 L48 26 C55 40,51 54,40 56 C29 54,25 40,32 26 Z" fill="#ffe066" stroke="#5c3500" stroke-width="3" stroke-linejoin="round"/><g fill="#1d0d2e"><circle cx="24" cy="38" r="2.2"/><circle cx="30" cy="54" r="2.2"/><circle cx="50" cy="54" r="2.2"/><circle cx="56" cy="38" r="2.2"/></g><polygon points="40,14 44,24 40,30 36,24" fill="#5ce1ff" stroke="#fff" stroke-width="1.5"/></svg>`;

  const KC_PIERCE_FIST_SVG = `<svg viewBox="0 0 110 110"><defs><radialGradient id="kpH" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#0d0003"/><stop offset="56%" stop-color="#5e0012"/><stop offset="100%" stop-color="#ff1a4d" stop-opacity="0"/></radialGradient><linearGradient id="kpF" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ff6b8b"/><stop offset="48%" stop-color="#c40830"/><stop offset="100%" stop-color="#42010f"/></linearGradient></defs><circle cx="55" cy="55" r="50" fill="url(#kpH)"/><path d="M30 42 C32 28,46 24,55 25 C64 24,78 28,80 42 L78 68 C72 80,38 82,32 68 Z" fill="url(#kpF)" stroke="#1a0106" stroke-width="3.6"/><path d="M41 28 L42 74 M55 26 L55 76 M69 28 L68 74 M33 54 L77 54" stroke="#f5f0f2" stroke-width="2" opacity="0.88"/><g fill="#ff3b66" stroke="#180106" stroke-width="2.5"><rect x="33" y="42" width="11.5" height="17" rx="4.5"/><rect x="44" y="39" width="12" height="19" rx="4.5"/><rect x="55.5" y="40" width="12" height="18" rx="4.5"/><rect x="66.5" y="43" width="10.5" height="16" rx="4.5"/></g></svg>`;
  const KQ_SHA_SVG = `<svg viewBox="0 0 120 120"><defs><linearGradient id="ss" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4e5d8a"/><stop offset="100%" stop-color="#121624"/></linearGradient><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff099"/><stop offset="100%" stop-color="#8c5a08"/></linearGradient></defs><rect x="34" y="6" width="10" height="18" rx="3" fill="#232838" stroke="#0c0e14" stroke-width="3"/><rect x="76" y="6" width="10" height="18" rx="3" fill="#232838" stroke="#0c0e14" stroke-width="3"/><rect x="8" y="18" width="22" height="86" rx="8" fill="#1a1d28" stroke="#0a0b10" stroke-width="4"/><rect x="90" y="18" width="22" height="86" rx="8" fill="#1a1d28" stroke="#0a0b10" stroke-width="4"/><g stroke="#556080" stroke-width="3.2"><line x1="11" y1="32" x2="27" y2="32"/><line x1="11" y1="52" x2="27" y2="52"/><line x1="11" y1="72" x2="27" y2="72"/><line x1="93" y1="32" x2="109" y2="32"/><line x1="93" y1="52" x2="109" y2="52"/><line x1="93" y1="72" x2="109" y2="72"/></g><path d="M26 20 L94 20 L98 88 C86 106,34 106,22 88 Z" fill="url(#ss)" stroke="#0d101a" stroke-width="4.5"/><path d="M32 32 L88 32 L90 76 C80 94,40 94,30 76 Z" fill="url(#sg)" stroke="#472a02" stroke-width="4"/><circle cx="47" cy="58" r="9.5" fill="#120c14"/><circle cx="73" cy="58" r="9.5" fill="#120c14"/><circle cx="47" cy="58" r="5.5" fill="#ff2b55"/><circle cx="73" cy="58" r="5.5" fill="#ff2b55"/><circle cx="45" cy="55.5" r="2" fill="#fff"/><circle cx="71" cy="55.5" r="2" fill="#fff"/><rect x="44" y="77" width="32" height="10" rx="3" fill="#1f1a18"/></svg>`;

  // ★ Completely REDESIGNED Sleek Anatomical Killer Queen Hand + Glowing Seal Badge! ★
  const KQ_HAND_SVG = `<svg viewBox="0 0 190 120" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="kqhS" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0%" stop-color="#f2e4f2"/><stop offset="52%" stop-color="#d49dd4"/><stop offset="100%" stop-color="#874896"/></linearGradient>
      <linearGradient id="kqhG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8bf"/><stop offset="50%" stop-color="#e8b228"/><stop offset="100%" stop-color="#8c5808"/></linearGradient>
      <linearGradient id="kqhMist" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff78c8" stop-opacity="0"/><stop offset="100%" stop-color="#ff78c8" stop-opacity="0.55"/></linearGradient>
    </defs>
    <path d="M0 50 L62 42 L62 84 L0 76 Z" fill="url(#kqhMist)"/>
    <!-- Slender forearm -->
    <path d="M22 48 L72 42 L74 84 L22 78 Z" fill="url(#kqhS)" stroke="#240822" stroke-width="3"/>
    <!-- Gold wrist cuff + cat seal -->
    <rect x="64" y="38" width="18" height="50" rx="4" fill="url(#kqhG)" stroke="#2b1702" stroke-width="3"/>
    <circle cx="73" cy="63" r="6.5" fill="#42093a" stroke="#ffd43b" stroke-width="1.8"/>
    <path d="M70 63 L71.5 59 L73 61.5 L74.5 59 L76 63 L75.5 67 L70.5 67 Z" fill="#ffd43b"/>
    <!-- Crisp palm & sleek curled fingers -->
    <path d="M82 40 L118 39 C130 42,134 52,132 68 C128 80,114 87,94 86 L82 84 Z" fill="url(#kqhS)" stroke="#240822" stroke-width="3"/>
    <path d="M98 40 C108 26,120 24,126 30 C129 33,124 41,114 44" fill="url(#kqhS)" stroke="#240822" stroke-width="2.6"/>
    <!-- Extended sleek INDEX FINGER glowing at tip! -->
    <path d="M126 42 L172 41 C179 41,179 51,172 51 L126 53 Z" fill="url(#kqhS)" stroke="#240822" stroke-width="2.8" stroke-linejoin="round"/>
    <ellipse cx="172" cy="46" rx="5.5" ry="3.2" fill="#fff5fc" stroke="#420a33" stroke-width="1.2"/>
    <circle cx="175" cy="46" r="9" fill="rgba(255,110,195,0.55)"/>
    <circle cx="175" cy="46" r="4" fill="#fff"/>
    <!-- Lower curled fingers -->
    <path d="M124 54 L144 55 C148 56,147 63,142 63 L122 62 M122 63 L139 65 C143 66,142 73,137 73 L118 71 M116 73 L131 75 C135 76,134 82,129 82 L110 80" fill="url(#kqhS)" stroke="#240822" stroke-width="2.4" stroke-linejoin="round"/>
  </svg>`;

  const KQ_SEAL_SVG = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#3a0730" stroke="#ffd43b" stroke-width="3"/><path d="M11 19 L14 9 L19 15 L21 15 L26 9 L29 19 C30 26,26 32,20 33 C14 32,10 26,11 19 Z" fill="#ffe6f5" stroke="#24031e" stroke-width="2"/><polygon points="15,21 18,24 14,25" fill="#24031e"/><polygon points="25,21 22,24 26,25" fill="#24031e"/><line x1="17" y1="28" x2="23" y2="28" stroke="#24031e" stroke-width="2"/></svg>`;
  const KQ_COIN_SVG = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#ffd43b" stroke="#6b3e00" stroke-width="4"/><circle cx="30" cy="30" r="19" fill="#ffe98a" stroke="#c98500" stroke-width="2.2"/><path d="M22 25 L26 17 L30 22 L34 17 L38 25 L36 39 L24 39 Z" fill="#8f2470" stroke="#2c0626" stroke-width="1.8"/></svg>`;
  const KQ_SKULL_SVG = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="rgba(255,115,205,0.28)" stroke="#ffd43b" stroke-width="4.5"/><path d="M36 46 L42 20 L54 38 L66 38 L78 20 L84 46 C86 68,78 88,60 92 C42 88,34 68,36 46 Z" fill="#fff2fa" stroke="#3b0528" stroke-width="4.5"/><polygon points="48,54 55,60 46,64" fill="#3b0528"/><polygon points="72,54 65,60 74,64" fill="#3b0528"/><path d="M52 76 L56 83 M60 76 L60 84 M68 76 L64 83" stroke="#3b0528" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const ORANGE_WINGS_SVG = `<svg viewBox="0 0 280 130"><defs><linearGradient id="wfO" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#ffe156"/><stop offset="45%" stop-color="#ff7a00"/><stop offset="100%" stop-color="#b82500"/></linearGradient><linearGradient id="wfI" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stop-color="#fff8b0"/><stop offset="55%" stop-color="#ffae1a"/><stop offset="100%" stop-color="#e64d00"/></linearGradient></defs><g stroke="#2a0b02" stroke-width="2.6" stroke-linejoin="round"><path d="M132 66 C104 38,56 12,8 10 C32 28,48 38,70 46 C42 40,22 40,14 42 C40 54,62 58,84 62 C52 60,32 62,22 68 C48 74,72 74,96 74 C66 78,46 86,36 96 C66 92,92 86,114 78 C92 92,74 104,66 116 C96 104,118 90,134 78 Z" fill="url(#wfO)"/><path d="M128 68 C104 46,68 28,34 26 C56 42,78 52,98 60 C72 58,56 60,44 64 C70 68,92 70,112 72 C92 78,76 86,66 96 C92 88,114 80,130 74 Z" fill="url(#wfI)"/></g><g transform="translate(280,0) scale(-1,1)" stroke="#2a0b02" stroke-width="2.6" stroke-linejoin="round"><path d="M132 66 C104 38,56 12,8 10 C32 28,48 38,70 46 C42 40,22 40,14 42 C40 54,62 58,84 62 C52 60,32 62,22 68 C48 74,72 74,96 74 C66 78,46 86,36 96 C66 92,92 86,114 78 C92 92,74 104,66 116 C96 104,118 90,134 78 Z" fill="url(#wfO)"/><path d="M128 68 C104 46,68 28,34 26 C56 42,78 52,98 60 C72 58,56 60,44 64 C70 68,92 70,112 72 C92 78,76 86,66 96 C92 88,114 80,130 74 Z" fill="url(#wfI)"/></g></svg>`;
  const KNIFE_SVG = `<svg viewBox="0 0 64 16"><rect x="2" y="5.5" width="16" height="5" rx="2" fill="#23222a" stroke="#0b0a0e" stroke-width="1.4"/><circle cx="3" cy="8" r="2.2" fill="#707585"/><rect x="17" y="2.8" width="3.8" height="10.4" rx="1" fill="#9097aa" stroke="#0b0a0e" stroke-width="1.2"/><path d="M20.8 4 L47 4 L62 8 L46 12 L20.8 12 Z" fill="#f3f7ff" stroke="#161822" stroke-width="1.3"/><path d="M21.2 8 L58 8 L46 11.4 L21.2 11.4 Z" fill="#9ca7bf"/></svg>`;
  const ZUDOO_SVG = `<svg viewBox="0 0 430 128"><defs><linearGradient id="zdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff475"/><stop offset="48%" stop-color="#ffaa00"/><stop offset="100%" stop-color="#d64a00"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#1b0c04" stroke-width="26"><path d="M22 30 L82 22 L32 96"/><path d="M56 64 L92 98"/><path d="M88 14 L98 28 M76 18 L86 32"/><path d="M138 18 L130 102"/><path d="M136 52 L176 72"/><path d="M168 18 L178 32 M156 22 L166 36"/><path d="M196 42 L286 32"/><path d="M250 16 L244 104 L224 94"/><path d="M246 42 L198 92"/><path d="M306 38 L402 26"/><path d="M364 12 L356 108 L334 96"/><path d="M360 38 L308 94"/></g><g stroke="url(#zdG)" stroke-width="14"><path d="M22 30 L82 22 L32 96"/><path d="M56 64 L92 98"/><path d="M88 14 L98 28 M76 18 L86 32"/><path d="M138 18 L130 102"/><path d="M136 52 L176 72"/><path d="M168 18 L178 32 M156 22 L166 36"/><path d="M196 42 L286 32"/><path d="M250 16 L244 104 L224 94"/><path d="M246 42 L198 92"/><path d="M306 38 L402 26"/><path d="M364 12 L356 108 L334 96"/><path d="M360 38 L308 94"/></g></g></svg>`;
  const USER_ROLLER_SVG = `<svg viewBox="0 0 360 330"><defs><linearGradient id="uD" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#aba2b0"/><stop offset="30%" stop-color="#8b8290"/><stop offset="75%" stop-color="#5d5361"/><stop offset="100%" stop-color="#312a34"/></linearGradient><linearGradient id="uY" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#ffd548"/><stop offset="55%" stop-color="#e5aa1d"/><stop offset="100%" stop-color="#b8760c"/></linearGradient></defs><g transform="translate(298 242)"><ellipse cx="0" cy="0" rx="45" ry="56" fill="#2d2732" stroke="#130e14" stroke-width="5.5"/><ellipse cx="14" cy="2" rx="15" ry="22" fill="#161219" stroke="#e8ac1d" stroke-width="6"/></g><path d="M214 148 L224 58 C227 38,240 30,260 28 L296 24 C308 24,316 34,316 50 L316 154 L298 158 L298 56 C298 44,292 40,282 41 L258 43 C246 44,240 52,238 66 L230 148 Z" fill="url(#uY)" stroke="#130e14" stroke-width="5.5"/><path d="M218 106 L258 102 L292 132 L288 188 L222 184 Z" fill="#3a323e" stroke="#130e14" stroke-width="5.5"/><path d="M90 162 L134 128 L226 124 L318 164 L334 196 L282 222 L228 214 L182 182 Z" fill="url(#uY)" stroke="#130e14" stroke-width="5.5"/><path d="M46 184 L222 178 C202 204,198 264,224 302 L50 302 C2 288,2 200,46 184 Z" fill="url(#uD)" stroke="#130e14" stroke-width="6"/><path d="M36 176 L232 166 L246 214 L224 222 L212 180 L32 190 Z" fill="url(#uY)" stroke="#130e14" stroke-width="5.5"/></svg>`;

  const VALS = { P:1, N:3, B:3, R:5, Q:9, K:0 }, ORD = { Q:5, R:4, B:3, N:2, P:1, K:0 }, FILES = ['a','b','c','d','e','f','g','h'];
  const MAX_CHARGES = { ts:2, kn:3, rr:1, sf:3, inh:2, ora:3, ep:2, te:2, sk:3, cc:3, kq_coin:3, kq_sha:1, kq_mark:3, sc_bub:4, sc_heavy:2, tk_nail:5, tk_drill:4, tk_hole:3, tk_ult:2, tk_chum:1 };
  const SKILL_CD    = { ts:6, kn:4, rr:0, sf:4, inh:6, ora:4, ep:5, te:7, sk:4, cc:4, kq_coin:7, kq_sha:0, kq_mark:7, sc_bub:3, sc_heavy:6, tk_nail:2, tk_drill:3, tk_hole:4, tk_ult:6, tk_chum:0 };

  const MOVE_META = {
    brilliant: { icon:'!!', label:'Бриллиантовый ход!', color:'#1baca6' },
    great:     { icon:'!',  label:'Отличный ход!',     color:'#5c8bb0' },
    best:      { icon:'★',  label:'Лучший ход',        color:'#81b64c' },
    good:      { icon:'✓',  label:'Хороший ход',       color:'#96bc4b' },
    inacc:     { icon:'?!', label:'Неточность',        color:'#f7c631' },
    mistake:   { icon:'?',  label:'Ошибка',            color:'#e58f2a' },
    blunder:   { icon:'??', label:'Зевок!',            color:'#ca3431' },
    trick:     { icon:'⚡', label:'Трик / Скилл!',     color:'#b26dff' }
  };

  const ANIME_SFX_SLOTS = [
    { key:'za_warudo', label:'ZA WARUDO!' }, { key:'road_roller', label:'ROAD ROLLER DA!' },
    { key:'knives', label:'Ножи DIO' }, { key:'star_finger', label:'STAR FINGER!' },
    { key:'ora', label:'ORA ORA!' }, { key:'inhale', label:'Вдыхание SP' },
    { key:'king_crimson', label:'KING CRIMSON!' }, { key:'epitaph', label:'Эпитафия' },
    { key:'time_skip', label:'Тайм Скип' }, { key:'kq_click', label:'Killer Queen CLICK!' },
    { key:'kq_boom', label:'Взрыв KQ' }, { key:'sha', label:'Sheer Heart Attack' },
    { key:'stray_cat', label:'Пузырь Stray Cat' }, { key:'tusk_nail', label:'Tusk Ногти' },
    { key:'tusk_chum', label:'CHUMIMIN~!' }
  ];

  // Piece-square bonus tables for strong ELO-scaled Bot & Move Evaluation
  const PST = [
    [0,0,0,0,0,0,0,0], [0.5,1,1,1.5,1.5,1,1,0.5], [0.2,0.8,1.6,2.2,2.2,1.6,0.8,0.2],
    [0.2,0.8,1.8,2.8,2.8,1.8,0.8,0.2], [0.2,0.8,1.8,2.8,2.8,1.8,0.8,0.2],
    [0.2,0.8,1.6,2.2,2.2,1.6,0.8,0.2], [0.5,1,1,1.5,1.5,1,1,0.5], [0,0,0,0,0,0,0,0]
  ];

  /* =====================================================================
     2. INDEXEDDB
     ===================================================================== */
  class DB {
    static open(){ return new Promise((res,rej)=>{ const r=indexedDB.open('bizarre_cinema_v2',1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
    static async put(k,v){ try{ const db=await this.open(); return new Promise(res=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').put(v,k); tx.oncomplete=()=>res(); }); }catch{} }
    static async get(k){ try{ const db=await this.open(); return await new Promise(res=>{ const q=db.transaction('kv','readonly').objectStore('kv').get(k); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); }catch{return null;} }
    static async del(k){ try{ const db=await this.open(); return new Promise(res=>{ const tx=db.transaction('kv','readwrite'); tx.objectStore('kv').delete(k); tx.oncomplete=()=>res(); }); }catch{} }
  }

  /* =====================================================================
     3. HYBRID SFX ENGINE (FIXED: 1 Continuous Heavy Bubble Sound + Tusk SFX!)
     ===================================================================== */
  class SFX {
    constructor(){ this.ctx=null; this.master=null; this.bus=null; this.reverb=null; this.pinkBuf=null; this.whiteBuf=null; this.on=true; this.vol=0.9; this.clips={}; }
    unlock(){
      if(!this.ctx){
        const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return;
        this.ctx=new AC();
        const comp=this.ctx.createDynamicsCompressor();
        comp.threshold.value=-6; comp.knee.value=16; comp.ratio.value=3.5; comp.attack.value=0.004; comp.release.value=0.08;
        this.master=this.ctx.createGain(); this.master.gain.value=this.vol;
        comp.connect(this.master).connect(this.ctx.destination); this.bus=comp;
        const sr=this.ctx.sampleRate;
        this.whiteBuf=this.ctx.createBuffer(1,sr,sr); const wd=this.whiteBuf.getChannelData(0); for(let i=0;i<wd.length;i++) wd[i]=Math.random()*2-1;
        this.pinkBuf=this.ctx.createBuffer(1,sr*2,sr); const pd=this.pinkBuf.getChannelData(0); let b0=0,b1=0,b2=0;
        for(let i=0;i<pd.length;i++){ const w=Math.random()*2-1; b0=0.99765*b0+w*0.099046; b1=0.963*b1+w*0.2965164; b2=0.57*b2+w*1.0526913; pd[i]=(b0+b1+b2+w*0.1848)*0.17; }
        const rLen=Math.floor(sr*0.64), ir=this.ctx.createBuffer(2,rLen,sr);
        for(let c=0;c<2;c++){ const d=ir.getChannelData(c); for(let i=0;i<rLen;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/rLen,2.5)*0.5; }
        this.reverb=this.ctx.createConvolver(); this.reverb.buffer=ir;
        const rLp=this.ctx.createBiquadFilter(); rLp.type='lowpass'; rLp.frequency.value=2800;
        const rWet=this.ctx.createGain(); rWet.gain.value=0.3;
        this.reverb.connect(rLp).connect(rWet).connect(this.bus);
      }
      if(this.ctx.state==='suspended'||this.ctx.state==='interrupted') this.ctx.resume().catch(()=>{});
      if(this.master) this.master.gain.setTargetAtTime(this.vol,this.ctx.currentTime,0.015);
    }
    setClip(k,u,n,b=true){ if(this.clips[k]){this.clips[k].el.pause();if(this.clips[k].b)URL.revokeObjectURL(this.clips[k].url);} const url=b?URL.createObjectURL(u):u, el=new Audio(url); el.preload='auto'; this.clips[k]={url,name:n,el,b}; }
    clearClip(k){ if(this.clips[k]){this.clips[k].el.pause();if(this.clips[k].b)URL.revokeObjectURL(this.clips[k].url);delete this.clips[k];} }
    playClip(k){ if(!this.on||!this.clips[k]) return false; try{ const c=this.clips[k].el; c.volume=this.vol; c.currentTime=0; c.play().catch(()=>{}); return true; }catch{return false;} }
    stopAllClips(){ Object.values(this.clips).forEach(c=>{ try{c.el.pause();c.el.currentTime=0;}catch{} }); }
    setVol(v){ this.vol=v; if(this.master&&this.ctx) this.master.gain.setTargetAtTime(v,this.ctx.currentTime,0.01); }
    _t(d=0){ this.unlock(); if(!this.on||!this.ctx) return null; return this.ctx.currentTime+Math.max(0.008,d); }
    _con(n,w=0.18){ n.connect(this.bus); let s=null; if(w>0&&this.reverb){s=this.ctx.createGain();s.gain.value=w;n.connect(s).connect(this.reverb);} return()=>{try{n.disconnect();if(s)s.disconnect();}catch{}}; }
    _noise(dur,{buf='pink',type='bandpass',f0=1200,f1=null,q=1.5,gain=0.3,delay=0,wet=0.16}={}){ const t=this._t(delay); if(t===null) return; try{ const s=this.ctx.createBufferSource(); s.buffer=buf==='white'?this.whiteBuf:this.pinkBuf; s.loop=true; const f=this.ctx.createBiquadFilter(); f.type=type; f.Q.value=q; f.frequency.setValueAtTime(Math.max(40,f0),t); if(f1!==null) f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur); const g=this.ctx.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(gain,t+Math.min(0.015,dur*0.22)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f).connect(g); const cl=this._con(g,wet); s.onended=()=>{try{s.disconnect();f.disconnect();}catch{}cl();}; s.start(t,Math.random()*0.8); s.stop(t+dur+0.03); }catch{} }
    _osc(type,f0,f1,dur,gain=0.25,delay=0,wet=0.18){ const t=this._t(delay); if(t===null) return; try{ const o=this.ctx.createOscillator(),g=this.ctx.createGain(); o.type=type; o.frequency.setValueAtTime(Math.max(20,f0),t); if(f1!==null) o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(gain,t+Math.min(0.012,dur*0.2)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); const cl=this._con(g,wet); o.onended=()=>{try{o.disconnect();}catch{}cl();}; o.start(t); o.stop(t+dur+0.03); }catch{} }

    move(cap=false){ this._osc('sine',cap?190:148,60,0.08,cap?0.42:0.28,0,0.08); this._noise(0.045,{type:'bandpass',f0:cap?1400:860,q:1.8,gain:cap?0.36:0.22,wet:0.06}); }
    check(){ this._osc('sine',523.25,523.25,0.34,0.14,0,0.32); this._osc('sine',659.25,659.25,0.36,0.13,0.04,0.32); }
    clockTick(h=true){ this._noise(0.032,{buf:'white',type:'bandpass',f0:h?3900:2900,q:5.5,gain:0.34,wet:0.24}); this._osc('sine',h?1280:980,210,0.025,0.12,0,0.15); }
    shardFreeze(){ this._osc('triangle',1680,620,0.14,0.14,0,0.34); this._noise(0.11,{buf:'white',type:'highpass',f0:3400,gain:0.22,wet:0.25}); }
    shardScatter(){ this._osc('sine',200,42,0.3,0.5,0,0.28); this._noise(0.32,{buf:'white',type:'bandpass',f0:4400,f1:1100,q:1.2,gain:0.34,wet:0.4}); }
    shieldSave(){ this._osc('triangle',880,1320,0.26,0.2,0,0.45); this._osc('sine',1760,1320,0.32,0.12,0.04,0.5); }
    counterParry(){ this._osc('triangle',1420,420,0.22,0.26,0,0.42); this._noise(0.24,{buf:'white',type:'highpass',f0:2800,gain:0.42,wet:0.46}); this._osc('sine',210,48,0.28,0.55,0,0.24); }
    zaWarudoLong(){ if(this.playClip('za_warudo')) return; this._noise(0.9,{type:'bandpass',f0:220,f1:1700,q:1.1,gain:0.4,wet:0.35}); this._osc('sine',145,25,2.05,0.72,0.72,0.24); [110,165,220].forEach((f,i)=>this._osc('sawtooth',f,f*0.32,1.85,0.1/(i+1),0.72,0.5)); }
    rocketTrail(){ this._noise(0.66,{type:'lowpass',f0:440,f1:1850,gain:0.44,wet:0.3}); }
    landingThump(){ this._osc('sine',130,32,0.3,0.44,0,0.26); }
    timeResume(){ this._osc('sine',85,520,0.36,0.34,0,0.42); this.clockTick(true); }
    knifeThrow(p=1){ this._noise(0.12,{buf:'white',type:'bandpass',f0:3400*p,f1:1100*p,q:2.2,gain:0.3,wet:0.2}); this._osc('triangle',1550*p,580*p,0.08,0.09,0,0.18); }
    knifeFreeze(){ this._osc('sine',1920,1920,0.2,0.07,0,0.38); }
    knifeStab(){ this._osc('sine',180,32,0.36,0.68,0,0.22); this._noise(0.2,{buf:'white',type:'lowpass',f0:2600,f1:520,gain:0.46,wet:0.28}); }
    knifeMiss(){ this._osc('triangle',1340,980,0.2,0.12,0,0.28); }
    whistleDrop(){ this._osc('sine',700,82,0.56,0.26,0,0.3); }
    slam(mega=false){ const d=mega?1.45:0.85; this._osc('sine',mega?136:122,24,d*0.8,mega?0.78:0.62,0,0.28); this._noise(d,{type:'lowpass',f0:mega?2900:1800,f1:95,gain:mega?0.6:0.44,wet:0.44}); }
    oraPunch(i=0){ const p=0.92+(i%6)*0.044; this._noise(0.055,{buf:'white',type:'bandpass',f0:2300*p,f1:680*p,q:1.6,gain:0.36,wet:0.12}); this._osc('triangle',320*p,78,0.068,0.34,0,0.08); this._osc('sine',175*p,48,0.085,0.4,0,0.12); }
    charge(){ this._osc('sawtooth',95,420,1.4,0.14,0,0.38); this._noise(1.35,{type:'bandpass',f0:260,f1:1400,q:1.4,gain:0.22,wet:0.35}); }
    starFingerLaunch(){ if(this.playClip('star_finger')) return; this._osc('triangle',260,1380,0.32,0.26,0,0.38); this._noise(0.28,{buf:'white',type:'bandpass',f0:1800,f1:4200,q:2.2,gain:0.22,wet:0.32}); }
    inhaleVortex(){ if(this.playClip('inhale')) return; this._noise(3.6,{type:'bandpass',f0:160,f1:1220,q:1.3,gain:0.54,wet:0.46}); this._osc('sine',92,225,2.8,0.18,0,0.44); }
    soulGulp(){ this._osc('sine',350,68,0.28,0.42,0,0.35); }
    epitaphPulse(){ if(this.playClip('epitaph')) return; this._osc('sine',68,36,0.24,0.6,0,0.24); this._osc('triangle',880,1240,0.3,0.09,0.02,0.48); }
    epitaphRewind(){ this._noise(0.48,{buf:'white',type:'bandpass',f0:3400,f1:340,q:1.8,gain:0.36,wet:0.38}); }
    kcWipe(){ this._noise(0.45,{buf:'white',type:'bandpass',f0:420,f1:3400,q:1.3,gain:0.36,wet:0.44}); this._osc('sine',190,55,0.4,0.48,0,0.32); }
    glassCrackStep(p=1){ this._noise(0.14,{buf:'white',type:'highpass',f0:2200*p,gain:0.28,wet:0.32}); }
    boardShatter(){ if(this.playClip('king_crimson')) return; this._osc('sine',150,24,1.2,0.85,0,0.4); this._noise(0.85,{buf:'white',type:'highpass',f0:1500,gain:0.52,wet:0.58}); }
    timeSkipCut(){ if(this.playClip('time_skip')) return; this._noise(0.42,{buf:'white',type:'bandpass',f0:5200,f1:320,q:1.9,gain:0.46,wet:0.44}); this._osc('sine',240,34,0.68,0.72,0,0.34); }
    bloodSplash(){ this._noise(0.34,{buf:'pink',type:'bandpass',f0:950,f1:320,q:1.3,gain:0.52,wet:0.28}); }
    donutPunch(){ this._osc('sine',195,22,0.78,0.9,0,0.34); this._noise(0.32,{buf:'white',type:'lowpass',f0:3400,f1:420,gain:0.64,wet:0.36}); }
    autoSavePanic(){ this._osc('sawtooth',185,55,0.6,0.24,0,0.42); this.boardShatter(); }
    coinToss(){ this._osc('sine',2680,3420,0.46,0.2,0,0.52); }
    coinClink(p=1){ this._osc('sine',3200*p,2980*p,0.18,0.16,0,0.45); }
    kqMarkTouch(){ this._osc('sine',640,980,0.22,0.16,0,0.4); this._noise(0.12,{buf:'white',type:'bandpass',f0:2800,q:3,gain:0.24,wet:0.32}); }
    kqClick(){ if(this.playClip('kq_click')) return; this._noise(0.032,{buf:'white',type:'highpass',f0:3900,gain:0.74,wet:0.18}); this._osc('square',1540,220,0.03,0.32,0,0.1); }
    kqImplode(){ this._osc('sine',320,55,0.32,0.26,0,0.4); this._noise(0.28,{buf:'pink',type:'bandpass',f0:2600,f1:200,q:1.6,gain:0.34,wet:0.38}); }
    kqExplosion(){ if(this.playClip('kq_boom')) return; this._osc('sine',175,16,1.45,0.96,0,0.48); this._noise(1.15,{buf:'pink',type:'lowpass',f0:3800,f1:110,gain:0.86,wet:0.56}); }
    shaRoll(){ if(this.playClip('sha')) return; this._osc('sawtooth',68,46,0.52,0.18,0,0.14); this._noise(0.48,{buf:'pink',type:'lowpass',f0:460,f1:280,gain:0.28,wet:0.12}); }
    bubbleLaunch(){ if(this.playClip('stray_cat')) return; this._osc('sine',420,980,0.28,0.18,0,0.45); }
    // ★ FIXED: ONE SINGLE LONG CONTINUOUS PRESSURIZED AIR-BUBBLE SOUND! ★
    heavyBubbleFly(dur=1.5){
      if(this.playClip('stray_cat')) return;
      this._noise(dur,{type:'bandpass',f0:260,f1:1450,q:1.8,gain:0.46,wet:0.42});
      this._osc('sine',220,680,dur*0.72,0.2,0,0.4);
      this._osc('triangle',440,190,dur*0.95,0.11,dur*0.05,0.38);
    }
    bubbleExplode(){ this._osc('sine',190,22,0.85,0.84,0,0.42); this._noise(0.68,{buf:'pink',type:'lowpass',f0:3200,f1:150,gain:0.68,wet:0.46}); }
    // ★ NEW TUSK SFX ★
    nailShoot(p=1){ if(this.playClip('tusk_nail')) return; this._noise(0.14,{buf:'white',type:'bandpass',f0:3800*p,f1:1400*p,q:3.2,gain:0.32,wet:0.24}); this._osc('sawtooth',1280*p,360*p,0.13,0.14,0,0.22); }
    nailDrill(){ this._noise(0.65,{buf:'white',type:'bandpass',f0:1800,f1:2800,q:4.5,gain:0.32,wet:0.25}); this._osc('sawtooth',240,560,0.62,0.14,0,0.22); }
    wormholeOpen(){ this._osc('sine',90,420,0.48,0.32,0,0.5); this._noise(0.55,{type:'bandpass',f0:260,f1:1600,q:2,gain:0.34,wet:0.48}); }
    saintAwaken(){ if(this.playClip('tusk_chum')) return; [392,523.25,659.25,783.99,1046.5].forEach((f,i)=>this._osc('triangle',f,f*1.02,0.9,0.15,i*0.08,0.58)); }
    tuskLaser(){ this._osc('sawtooth',1800,480,0.38,0.22,0,0.4); this._noise(0.32,{buf:'white',type:'highpass',f0:2400,gain:0.3,wet:0.38}); }
    gameOver(){ [392,493.88,587.33,783.99].forEach((f,i)=>this._osc('sine',f,f,0.65,0.14,i*0.07,0.42)); }
  }

  /* =====================================================================
     4. CHESS ENGINE + MOVE ANALYZER + ELO BOT + TUSK ACT 1→4 CANON!
     ===================================================================== */
  class ChessEngine {
    constructor(){ this.reset(); }
    reset(){
      this.board=Array.from({length:8},()=>Array(8).fill(null));
      const back=['R','N','B','Q','K','B','N','R'];
      for(let c=0;c<8;c++){ this.board[0][c]={color:'b',type:back[c]}; this.board[1][c]={color:'b',type:'P'}; this.board[6][c]={color:'w',type:'P'}; this.board[7][c]={color:'w',type:back[c]}; }
      this.turn='w'; this.castling={wK:true,wQ:true,bK:true,bQ:true}; this.enPassant=null;
      this.captured={w:[],b:[]}; this.lastMove=null; this.history=[]; this.snapshots=[];
      this.fullMove=1; this.gameOver=null; this.glowKingSq=null;
      this.charges={ w:{...MAX_CHARGES}, b:{...MAX_CHARGES} };
      this.cooldowns={ w:Object.fromEntries(Object.keys(MAX_CHARGES).map(k=>[k,0])), b:Object.fromEntries(Object.keys(MAX_CHARGES).map(k=>[k,0])) };
      this.kqMode={ w:'kq', b:'kq' };
      this.timeStop=null; this.knives=[]; this._kid=1;
      this.epitaph=null; this.erasedTime=null; this.kcAutoSaveUsed={w:false,b:false};
      this.blinded=null; this.kqCoin=null; this.kqMark=null; this.kqSha=null; this.kqBubble=null; this.mineStripSqs=[];

      // TUSK Canon Progression (Act 1 -> 2 Corpse Relic -> 3 Jesus's Light -> 4 Lesson 5 Horse!)
      this.tusk={
        w:{ act:1, dmg:0, holesMade:0, relicSq:null, saintReady:false, horseSq:null, holePos:null, holeTurns:0 },
        b:{ act:1, dmg:0, holesMade:0, relicSq:null, saintReady:false, horseSq:null, holePos:null, holeTurns:0 }
      };
      this.tuskNails=[];   // { id, r, c, owner, act, chasesLeft, isBeam }
      this.tuskDrills=[];  // { id, r, c, owner, act, turnsLeft, isHole }
      this._tid=1;

      // Chess.com Analytics & Accuracy
      this.evalStats={
        w:{ losses:[], counts:{brilliant:0,great:0,best:0,good:0,inacc:0,mistake:0,blunder:0,trick:0} },
        b:{ losses:[], counts:{brilliant:0,great:0,best:0,good:0,inacc:0,mistake:0,blunder:0,trick:0} }
      };
      this.lastEvalBadge=null; // { col, r, c, meta, text }
    }

    loadDemo(preset=0){
      this.reset();
      this.board=Array.from({length:8},()=>Array(8).fill(null));
      this.castling={wK:false,wQ:false,bK:false,bQ:false};
      if(preset===0){ // Tusk ACT 1–4 showcase!
        this.board[4][3]={color:'w',type:'K'}; this.board[4][2]={color:'w',type:'N'}; // Friendly Horse = Lesson 5 ready!
        this.board[3][4]={color:'b',type:'N'}; this.board[4][4]={color:'b',type:'P'};
        this.board[2][5]={color:'b',type:'R'}; this.board[2][2]={color:'b',type:'Q'};
        this.board[0][4]={color:'b',type:'K'}; this.board[7][0]={color:'w',type:'R'};
        this.tusk.w.relicSq={r:4,c:5}; // Grab relic on f4 or deal >=2 dmg!
      } else if(preset===1){
        this.board[4][3]={color:'w',type:'K'}; this.board[3][4]={color:'b',type:'N'}; this.board[3][5]={color:'b',type:'P'}; this.board[2][4]={color:'b',type:'R'}; this.board[4][2]={color:'b',type:'Q'}; this.board[0][4]={color:'b',type:'K'}; this.board[7][0]={color:'w',type:'R'};
      } else if(preset===2){
        this.kqMode.w='sc'; this.board[6][3]={color:'w',type:'K'}; this.board[1][2]={color:'b',type:'N'}; this.board[1][3]={color:'b',type:'R'}; this.board[1][4]={color:'b',type:'B'}; this.board[3][5]={color:'b',type:'P'}; this.board[0][4]={color:'b',type:'K'}; this.board[7][0]={color:'w',type:'R'};
      } else if(preset===3){
        this.board[2][5]={color:'w',type:'K'}; this.board[1][3]={color:'b',type:'K'}; this.board[0][2]={color:'b',type:'Q'}; this.board[1][2]={color:'b',type:'B'}; this.board[3][1]={color:'b',type:'R'}; this.board[2][4]={color:'b',type:'N'}; this.board[6][3]={color:'w',type:'R'};
      } else {
        this.board[4][3]={color:'w',type:'K'}; this.board[3][3]={color:'b',type:'R'}; this.board[4][4]={color:'b',type:'P'}; this.board[5][2]={color:'b',type:'N'}; this.board[2][2]={color:'b',type:'Q'}; this.board[2][5]={color:'b',type:'B'}; this.board[1][4]={color:'b',type:'K'}; this.board[7][0]={color:'w',type:'R'};
      }
      this.turn='w';
    }

    clone(){ return JSON.parse(JSON.stringify({ board:this.board,turn:this.turn,castling:this.castling,enPassant:this.enPassant,captured:this.captured,lastMove:this.lastMove,history:this.history,fullMove:this.fullMove,gameOver:this.gameOver,glowKingSq:this.glowKingSq,charges:this.charges,cooldowns:this.cooldowns,kqMode:this.kqMode,timeStop:this.timeStop,knives:this.knives,_kid:this._kid,epitaph:this.epitaph,erasedTime:this.erasedTime,kcAutoSaveUsed:this.kcAutoSaveUsed,blinded:this.blinded,kqCoin:this.kqCoin,kqMark:this.kqMark,kqSha:this.kqSha,kqBubble:this.kqBubble,mineStripSqs:this.mineStripSqs,tusk:this.tusk,tuskNails:this.tuskNails,tuskDrills:this.tuskDrills,_tid:this._tid,evalStats:this.evalStats,lastEvalBadge:this.lastEvalBadge })); }
    restore(s){ Object.assign(this, JSON.parse(JSON.stringify(s))); }
    inB(r,c){ return r>=0&&r<8&&c>=0&&c<8; }
    findKing(col,b=this.board){ for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(b[r][c]?.color===col&&b[r][c]?.type==='K') return {r,c}; return null; }

    /* ---- Chess.com Style Position Evaluation & ELO Bot Search ---- */
    evalBoard(b=this.board){
      let score=0;
      for(let r=0;r<8;r++) for(let c=0;c<8;c++){
        const p=b[r][c]; if(!p) continue;
        let v=VALS[p.type]*100 + PST[r][c]*(p.type==='K'?-4:6);
        if(p.type==='P') v+=(p.color==='w'?(6-r):(r-1))*9;
        score += p.color==='w'?v:-v;
      }
      return score; // centipawns, + White, - Black
    }

    _minimax(b, depth, alpha, beta, maximizing){
      if(depth<=0) return this.evalBoard(b);
      const col=maximizing?'w':'b';
      const moves=[];
      for(let r=0;r<8;r++) for(let c=0;c<8;c++){
        if(b[r][c]?.color!==col) continue;
        for(const m of this.pseudo(r,c,b)){ if(b[m.to[0]][m.to[1]]?.type==='K') continue; moves.push(m); }
      }
      if(!moves.length) return this.evalBoard(b);
      // Capture-first ordering for fast pruning
      moves.sort((a,b2)=>(b[b2.to[0]][b2.to[1]]?VALS[b[b2.to[0]][b2.to[1]].type]:0)-(b[a.to[0]][a.to[1]]?VALS[b[a.to[0]][a.to[1]].type]:0));
      if(maximizing){
        let best=-1e9;
        for(const m of moves){ const nb=b.map(rw=>rw.map(x=>x?{...x}:null)); this._app(nb,m); const s=this._minimax(nb,depth-1,alpha,beta,false); if(s>best) best=s; if(s>alpha) alpha=s; if(beta<=alpha) break; }
        return best;
      } else {
        let best=1e9;
        for(const m of moves){ const nb=b.map(rw=>rw.map(x=>x?{...x}:null)); this._app(nb,m); const s=this._minimax(nb,depth-1,alpha,beta,true); if(s<best) best=s; if(s<beta) beta=s; if(beta<=alpha) break; }
        return best;
      }
    }

    pickBotMove(col='b', elo=1400){
      const mvs=this.allLegal(col); if(!mvs.length) return null;
      const depth = elo>=2400 ? 2 : (elo>=1200 ? 1 : 0);
      const maxFlag = col==='w';
      const scored = mvs.map(m => {
        const nb=this.board.map(rw=>rw.map(x=>x?{...x}:null));
        this._app(nb,m);
        let sc = depth===0 ? this.evalBoard(nb) : this._minimax(nb, depth, -1e9, 1e9, !maxFlag);
        if(!maxFlag) sc = -sc;
        // Inject smooth human-like blunder/noise inverse to ELO (100 = wild, 3200 = ruthless!)
        const noise = elo>=3000 ? 2 : Math.max(4, (3100 - elo) * 0.22);
        return { m, sc: sc + (Math.random()-0.5)*noise };
      });
      scored.sort((a,b)=>b.sc-a.sc);
      if(elo<=500 && Math.random()<0.42) return scored[Math.min(scored.length-1, Math.floor(Math.random()*Math.min(6,scored.length)))].m;
      return scored[0].m;
    }

    recordEval(col, preEvalCP, postEvalCP, targetR, targetC, labelText, opts={}){
      const sign = col==='w' ? 1 : -1;
      const delta = (postEvalCP - preEvalCP) * sign;
      const loss = opts.isSkill ? Math.max(0, -delta) : Math.max(0, opts.bestDelta ? opts.bestDelta - delta : -delta);
      let kind = 'good';
      if(opts.brilliant) kind = 'brilliant';
      else if(opts.isSkill) kind = delta>=250 ? 'brilliant' : (delta>=90 ? 'great' : 'trick');
      else if(loss<=12) kind = delta>=180 ? 'brilliant' : (delta>=90 ? 'great' : 'best');
      else if(loss<=38) kind = 'good';
      else if(loss<=115) kind = 'inacc';
      else if(loss<=250) kind = 'mistake';
      else kind = 'blunder';

      this.evalStats[col].losses.push(kind==='brilliant'||kind==='great'||kind==='trick'?0:loss);
      this.evalStats[col].counts[kind] = (this.evalStats[col].counts[kind]||0) + 1;
      const meta = MOVE_META[kind];
      this.lastEvalBadge = { col, r:targetR, c:targetC, meta, text:`${labelText}: ${meta.label}` };
      return meta;
    }

    getAccuracy(col){
      const ls = this.evalStats[col].losses;
      if(!ls.length) return 100.0;
      const avg = ls.reduce((a,b)=>a+b,0) / ls.length;
      const raw = 103.1668 * Math.exp(-0.0042 * avg) - 3.1669;
      return Math.max(12.0, Math.min(99.9, +raw.toFixed(1)));
    }

    getMaterialStats(){
      let w=0, b=0;
      for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(p){ if(p.color==='w') w+=VALS[p.type]; else b+=VALS[p.type]; } }
      return { wScore:w, bScore:b, diff:w-b };
    }

    pushSkillLog(text, kind='dio', badge=null){ this.history.push({skillRow:true, text, kind, badge}); }

    lockSkill(col, skillKey, turns=7){
      if(this.cooldowns[col] && skillKey in this.cooldowns[col]){
        this.cooldowns[col][skillKey] = Math.max(this.cooldowns[col][skillKey], turns);
      }
    }

    addTuskDamage(col, pts){
      const tk=this.tusk[col]; if(!tk) return null;
      tk.dmg += pts;
      // ACT 1 -> ACT 2 Canon Trigger: Spawn Saint's Corpse Left Arm on a random empty square!
      if(tk.act===1 && tk.dmg>=2 && !tk.relicSq){
        const sq=this.findRandomEmptySquare(col);
        if(sq){ tk.relicSq=sq; return { spawned:'relic', sq }; }
      }
      // ACT 2 -> ACT 3 Canon Trigger: Saint's Light awakens after >=4 dmg (total >=6) OR >=2 holes!
      if(tk.act===2 && (tk.dmg>=6 || tk.holesMade>=2) && !tk.saintReady){
        tk.saintReady=true; return { spawned:'saint' };
      }
      return null;
    }

    findRandomEmptySquare(nearCol){
      const k=this.findKing(nearCol), opts=[];
      for(let r=1;r<7;r++) for(let c=1;c<7;c++){
        if(!this.board[r][c]){ const d=k?Math.max(Math.abs(r-k.r),Math.abs(c-k.c)):3; if(d>=2&&d<=5) opts.push({r,c}); }
      }
      if(!opts.length){ for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(!this.board[r][c]) opts.push({r,c}); }
      return opts.length ? opts[Math.floor(Math.random()*opts.length)] : null;
    }

    hasFriendlyKnightNear(col){
      const k=this.findKing(col); if(!k) return false;
      for(let r=Math.max(0,k.r-1);r<=Math.min(7,k.r+1);r++) for(let c=Math.max(0,k.c-1);c<=Math.min(7,k.c+1);c++){
        const p=this.board[r][c]; if(p&&p.color===col&&p.type==='N') return true;
      }
      return false;
    }

    hasAnyFriendlyKnight(col){
      for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(this.board[r][c]?.color===col&&this.board[r][c]?.type==='N') return true;
      return false;
    }

    checkTuskPickups(col){
      const tk=this.tusk[col], k=this.findKing(col); if(!tk||!k) return null;
      if(tk.act===1 && tk.relicSq && k.r===tk.relicSq.r && k.c===tk.relicSq.c){
        tk.relicSq=null; tk.act=2; return 'act2';
      }
      if(tk.act===3 && !tk.horseSq && !this.hasAnyFriendlyKnight(col)){
        tk.horseSq=this.findRandomEmptySquare(col);
      }
      if(tk.act===3 && tk.horseSq && k.r===tk.horseSq.r && k.c===tk.horseSq.c){
        tk.horseSq=null; tk.act=4; return 'act4';
      }
      return null;
    }

    advanceTurn(fromCol){
      const opp=fromCol==='w'?'b':'w'; if(fromCol==='b') this.fullMove++; this.turn=opp;
      for(const k of Object.keys(this.cooldowns[opp])){ if(this.cooldowns[opp][k]>0) this.cooldowns[opp][k]--; }
      for(let r=0;r<8;r++) for(let c=0;c<8;c++){
        const p=this.board[r][c]; if(!p||p.color!==opp) continue;
        if(p.bleed>0){ p.bleed--; if(p.bleed<=0) delete p.bleed; }
        if(p.immobile>0){ p.immobile--; if(p.immobile<=0){ delete p.immobile; delete p.hasHole; } }
      }
      if(this.mineStripSqs.length&&this.mineStripSqs[0].owner===opp){
        this.mineStripSqs=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ if(this.board[r][c]?.bubbleMine===opp) delete this.board[r][c].bubbleMine; }
      }
      // Advance Act 3 Tusk spinning holes -> morph into wormhole portals after 1 turn!
      for(const d of this.tuskDrills){
        if(d.owner===opp && d.turnsLeft>0){ d.turnsLeft--; if(d.turnsLeft<=0&&d.act>=3) d.isHole=true; }
      }
      // Auto-decrement Tusk Wormhole hide timer
      if(this.tusk[opp].holePos){
        this.tusk[opp].holeTurns--;
        if(this.tusk[opp].holeTurns<=0){ this.tusk[opp].mustExitHole=true; }
      }
    }

    isAtt(r,c,by,b=this.board){
      const pd=by==='w'?1:-1;
      for(const dc of [-1,1]) if(this.inB(r+pd,c+dc)&&b[r+pd][c+dc]?.color===by&&b[r+pd][c+dc]?.type==='P') return true;
      for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) if(this.inB(r+dr,c+dc)&&b[r+dr][c+dc]?.color===by&&b[r+dr][c+dc]?.type==='N') return true;
      for(const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]){ let nr=r+dr,nc=c+dc; while(this.inB(nr,nc)){ const p=b[nr][nc]; if(p){if(p.color===by&&(p.type==='B'||p.type==='Q'))return true;break;} nr+=dr;nc+=dc; } }
      for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){ let nr=r+dr,nc=c+dc; while(this.inB(nr,nc)){ const p=b[nr][nc]; if(p){if(p.color===by&&(p.type==='R'||p.type==='Q'))return true;break;} nr+=dr;nc+=dc; } }
      for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) if((dr||dc)&&this.inB(r+dr,c+dc)&&b[r+dr][c+dc]?.color===by&&b[r+dr][c+dc]?.type==='K') return true;
      return false;
    }
    inCheck(col,b=this.board){ if(this.tusk[col]?.holePos) return false; const k=this.findKing(col,b); return k?this.isAtt(k.r,k.c,col==='w'?'b':'w',b):false; }
    pieceAttacks(pr,pc,tr,tc){ const p=this.board[pr][pc]; if(!p) return false; const dr=tr-pr,dc=tc-pc,ar=Math.abs(dr),ac=Math.abs(dc); if(p.type==='P') return dr===(p.color==='w'?-1:1)&&ac===1; if(p.type==='N') return (ar===2&&ac===1)||(ar===1&&ac===2); if(p.type==='K') return ar<=1&&ac<=1&&(ar||ac); if((p.type==='B'||p.type==='Q')&&ar===ac&&ar>0){const sr=Math.sign(dr),sc=Math.sign(dc);for(let i=1;i<ar;i++)if(this.board[pr+sr*i][pc+sc*i])return false;return true;} if((p.type==='R'||p.type==='Q')&&(ar===0||ac===0)&&(ar||ac)){const sr=Math.sign(dr),sc=Math.sign(dc),st=Math.max(ar,ac);for(let i=1;i<st;i++)if(this.board[pr+sr*i][pc+sc*i])return false;return true;} return false; }
    formatSAN(m){ const p=this.board[m.from[0]][m.from[1]]; if(!p) return '?'; const cap=m.ep||!!this.board[m.to[0]][m.to[1]], dst=FILES[m.to[1]]+(8-m.to[0]); if(m.castle==='K') return 'O-O'; if(m.castle==='Q') return 'O-O-O'; return p.type==='P'?(cap?FILES[m.from[1]]+'x':'')+dst+(m.promo?'='+m.promo:''):p.type+(cap?'x':'')+dst; }

    // Target finders
    getKnifeTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',o=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K'&&Math.max(Math.abs(r-k.r),Math.abs(c-k.c))<=3&&!this.knives.some(x=>x.r===r&&x.c===c)) o.push({r,c}); } return o; }
    getStarFingerTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',o=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K'){ const d=Math.max(Math.abs(r-k.r),Math.abs(c-k.c)); if(d>=1&&d<=3) o.push({r,c}); } } return o; }
    getOraTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',chk=this.inCheck(col),o=[]; for(let r=Math.max(0,k.r-1);r<=Math.min(7,k.r+1);r++) for(let c=Math.max(0,k.c-1);c<=Math.min(7,k.c+1);c++){ if(r===k.r&&c===k.c) continue; const p=this.board[r][c]; if(!p||p.color!==opp||p.type==='K') continue; if(!chk||this.pieceAttacks(r,c,k.r,k.c)) o.push({r,c}); } return o; }
    getTimeSkipTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const o=[]; for(let r=Math.max(0,k.r-3);r<=Math.min(7,k.r+3);r++) for(let c=Math.max(0,k.c-3);c<=Math.min(7,k.c+3);c++) if((r!==k.r||c!==k.c)&&!this.board[r][c]) o.push({r,c}); return o; }
    getBloodTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',o=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K'&&Math.max(Math.abs(r-k.r),Math.abs(c-k.c))<=3) o.push({r,c}); } return o; }
    getCrimsonChopTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',maxD=(this.epitaph&&this.epitaph.owner===col&&this.epitaph.mode!=='pvp_armed')?2:1,o=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K'&&Math.max(Math.abs(r-k.r),Math.abs(c-k.c))<=maxD) o.push({r,c}); } return o; }
    getKQCoinTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const o=[]; for(let r=Math.max(0,k.r-2);r<=Math.min(7,k.r+2);r++) for(let c=Math.max(0,k.c-2);c<=Math.min(7,k.c+2);c++){ if((r===k.r&&c===k.c)||this.board[r][c]?.type==='K') continue; o.push({r,c}); } return o; }
    getKQMarkTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',o=[]; for(let r=Math.max(0,k.r-1);r<=Math.min(7,k.r+1);r++) for(let c=Math.max(0,k.c-1);c<=Math.min(7,k.c+1);c++){ if(r===k.r&&c===k.c) continue; const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K') o.push({r,c}); } return o; }
    getKQBlastZone(r,c){ return {rTL:r===7?6:r, cTL:c===7?6:c}; }
    getSCBubbleDirs(col=this.turn){ const k=this.findKing(col); if(!k) return []; const o=[]; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const nr=k.r+dr,nc=k.c+dc; if(this.inB(nr,nc)) o.push({r:nr,c:nc,dr,dc}); } return o; }

    // Tusk target finders
    getTuskNailTargets(col=this.turn){
      const k=this.findKing(col), tk=this.tusk[col]; if(!k) return [];
      const opp=col==='w'?'b':'w', out=[], seen=new Set();
      const add=(r,c)=>{ const key=`${r},${c}`; if(seen.has(key)) return; const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K'&&!this.tuskNails.some(n=>n.r===r&&n.c===c)){ seen.add(key); out.push({r,c}); } };
      for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(Math.max(Math.abs(r-k.r),Math.abs(c-k.c))<=4) add(r,c);
      // ACT 3+: Can also shoot nails FROM any existing enemy hole to pieces adjacent to it!
      if(tk.act>=3){
        for(const d of this.tuskDrills){
          if(d.owner!==col||!d.isHole) continue;
          for(let r=Math.max(0,d.r-1);r<=Math.min(7,d.r+1);r++) for(let c=Math.max(0,d.c-1);c<=Math.min(7,d.c+1);c++) add(r,c);
        }
      }
      return out;
    }
    getTuskDrillTargets(col=this.turn){ const k=this.findKing(col); if(!k) return []; const opp=col==='w'?'b':'w',o=[]; for(let r=Math.max(0,k.r-1);r<=Math.min(7,k.r+1);r++) for(let c=Math.max(0,k.c-1);c<=Math.min(7,k.c+1);c++){ if(r===k.r&&c===k.c) continue; const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K') o.push({r,c}); } return o; }
    getTuskHoleCreateTargets(col=this.turn){ const k=this.findKing(col),tk=this.tusk[col]; if(!k) return []; const rad=tk.act>=4?2:1, o=[]; for(let r=Math.max(0,k.r-rad);r<=Math.min(7,k.r+rad);r++) for(let c=Math.max(0,k.c-rad);c<=Math.min(7,k.c+rad);c++) if(!this.board[r][c]) o.push({r,c}); return o; }
    getTuskHoleExitTargets(col=this.turn){ const hp=this.tusk[col].holePos; if(!hp) return []; const o=[]; for(let r=Math.max(0,hp.r-1);r<=Math.min(7,hp.r+1);r++) for(let c=Math.max(0,hp.c-1);c<=Math.min(7,hp.c+1);c++) if(!this.board[r][c]) o.push({r,c}); return o; }
    getTuskUltTargets(col=this.turn){
      const k=this.findKing(col), tk=this.tusk[col]; if(!k) return []; const opp=col==='w'?'b':'w', o=[];
      if(tk.act===3){
        // Act 3 Ult: any holed enemy piece anywhere (wormhole teleport!) OR adjacent holed enemy
        for(const d of this.tuskDrills) if(d.owner===col && this.board[d.r][d.c]?.color===opp && this.board[d.r][d.c]?.type!=='K') o.push({r:d.r,c:d.c});
      } else if(tk.act>=4){
        for(let r=Math.max(0,k.r-2);r<=Math.min(7,k.r+2);r++) for(let c=Math.max(0,k.c-2);c<=Math.min(7,k.c+2);c++){ const p=this.board[r][c]; if(p&&p.color===opp&&p.type!=='K') o.push({r,c}); }
      }
      return o;
    }

    findNearestSHATarget(){ if(!this.kqSha) return null; const s=this.kqSha,opp=s.owner==='w'?'b':'w'; let n=null,md=99; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(!p||p.color!==opp||p.type==='K') continue; const d=Math.max(Math.abs(r-s.r),Math.abs(c-s.c)); if(d<md){md=d;n={r,c};} } return n; }

    pseudo(r,c,b=this.board){
      const p=b[r][c]; if(!p) return []; const opp=p.color==='w'?'b':'w', o=[];
      if(p.type==='P'){ const d=p.color==='w'?-1:1,sr=p.color==='w'?6:1,pr=p.color==='w'?0:7; if(this.inB(r+d,c)&&!b[r+d][c]){if(r+d===pr)['Q','R','B','N'].forEach(t=>o.push({from:[r,c],to:[r+d,c],promo:t}));else{o.push({from:[r,c],to:[r+d,c]});if(r===sr&&!b[r+d*2][c])o.push({from:[r,c],to:[r+d*2,c],dbl:true});}} for(const dc of [-1,1]){const nc=c+dc;if(!this.inB(r+d,nc))continue;if(b[r+d][nc]?.color===opp){if(r+d===pr)['Q','R','B','N'].forEach(t=>o.push({from:[r,c],to:[r+d,nc],cap:true,promo:t}));else o.push({from:[r,c],to:[r+d,nc],cap:true});}else if(this.enPassant?.r===r+d&&this.enPassant?.c===nc)o.push({from:[r,c],to:[r+d,nc],cap:true,ep:true});} }
      else if(p.type==='N'){ for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) if(this.inB(r+dr,c+dc)&&(!b[r+dr][c+dc]||b[r+dr][c+dc].color===opp)) o.push({from:[r,c],to:[r+dr,c+dc],cap:!!b[r+dr][c+dc]}); }
      else if('BRQ'.includes(p.type)){ const dirs=[]; if('BQ'.includes(p.type)) dirs.push([-1,-1],[-1,1],[1,-1],[1,1]); if('RQ'.includes(p.type)) dirs.push([-1,0],[1,0],[0,-1],[0,1]); for(const [dr,dc] of dirs){ let nr=r+dr,nc=c+dc; while(this.inB(nr,nc)){ if(!b[nr][nc]) o.push({from:[r,c],to:[nr,nc]}); else {if(b[nr][nc].color===opp) o.push({from:[r,c],to:[nr,nc],cap:true}); break;} nr+=dr;nc+=dc; } } }
      else if(p.type==='K'){ for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++) if((dr||dc)&&this.inB(r+dr,c+dc)&&(!b[r+dr][c+dc]||b[r+dr][c+dc].color===opp)) o.push({from:[r,c],to:[r+dr,c+dc],cap:!!b[r+dr][c+dc]}); const hr=p.color==='w'?7:0; if(r===hr&&c===4&&!this.isAtt(hr,4,opp,b)){ if((p.color==='w'?this.castling.wK:this.castling.bK)&&b[hr][7]?.type==='R'&&!b[hr][5]&&!b[hr][6]&&!this.isAtt(hr,5,opp,b)&&!this.isAtt(hr,6,opp,b)) o.push({from:[r,c],to:[hr,6],castle:'K'}); if((p.color==='w'?this.castling.wQ:this.castling.bQ)&&b[hr][0]?.type==='R'&&!b[hr][1]&&!b[hr][2]&&!b[hr][3]&&!this.isAtt(hr,3,opp,b)&&!this.isAtt(hr,2,opp,b)) o.push({from:[r,c],to:[hr,2],castle:'Q'}); } }
      return o;
    }
    _app(b,m){ const p=b[m.from[0]][m.from[1]]; b[m.from[0]][m.from[1]]=null; if(m.ep) b[p.color==='w'?m.to[0]+1:m.to[0]-1][m.to[1]]=null; if(m.castle==='K'){b[m.to[0]][5]=b[m.to[0]][7];b[m.to[0]][7]=null;} if(m.castle==='Q'){b[m.to[0]][3]=b[m.to[0]][0];b[m.to[0]][0]=null;} b[m.to[0]][m.to[1]]=m.promo?{color:p.color,type:m.promo}:p; }

    legalFor(r,c){
      const p=this.board[r][c]; if(!p||p.color!==this.turn||this.gameOver) return [];
      if(p.immobile>0) return []; // Tusk ACT 2/3 Drill hole immobilization!
      if(this.tusk[p.color]?.holePos && p.type!=='K') return this.pseudo(r,c).filter(m=>this.board[m.to[0]][m.to[1]]?.type!=='K');
      const et=this.erasedTime, noK=(arr)=>arr.filter(m=>this.board[m.to[0]][m.to[1]]?.type!=='K');
      if(et && et.owner===this.turn){
        if(et.peekPos&&et.peekPos.r===r&&et.peekPos.c===c){ const o=[]; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const nr=r+dr,nc=c+dc; if(this.inB(nr,nc)&&!this.board[nr][nc]) o.push({from:[r,c],to:[nr,nc],fromPeek:true,erased:true}); } return o; }
        if(p.type!=='K') return [];
        return noK(this.pseudo(r,c)).map(m=>({...m,erased:true}));
      }
      if(this.timeStop&&this.timeStop.owner===p.color&&p.type!=='K'&&this.timeStop.lockedSqs.includes(`${r},${c}`)) return [];
      return noK(this.pseudo(r,c).filter(m=>{ const b=this.board.map(rw=>rw.map(x=>x?{...x}:null)); this._app(b,m); return !this.inCheck(p.color,b); }));
    }
    allLegal(col=this.turn){ const s=this.turn; this.turn=col; const a=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(this.board[r][c]?.color===col) a.push(...this.legalFor(r,c)); this.turn=s; return a; }
    findMatchingLegalMove(col,ref){ return this.allLegal(col).find(m=>m.from[0]===ref.from[0]&&m.from[1]===ref.from[1]&&m.to[0]===ref.to[0]&&m.to[1]===ref.to[1]&&(m.promo||null)===(ref.promo||null))||null; }

    destroyPieceAt(r,c,killer){
      const p=this.board[r][c]; if(!p||p.type==='K') return null;
      this.board[r][c]=null;
      this.knives=this.knives.filter(k=>!(k.r===r&&k.c===c));
      this.tuskNails=this.tuskNails.filter(n=>!(n.r===r&&n.c===c));
      this.tuskDrills=this.tuskDrills.filter(d=>!(d.r===r&&d.c===c));
      this.captured[p.color===killer?(killer==='w'?'b':'w'):killer].push(p.type);
      if(this.blinded?.r===r&&this.blinded?.c===c) this.blinded=null;
      if(this.kqMark?.r===r&&this.kqMark?.c===c) this.kqMark=null;
      if(r===7&&c===0)this.castling.wQ=false; if(r===7&&c===7)this.castling.wK=false;
      if(r===0&&c===0)this.castling.bQ=false; if(r===0&&c===7)this.castling.bK=false;
      return p;
    }

    makeMove(m){
      this.snapshots.push(this.clone()); this.glowKingSq=null;
      if(m.fromPeek && this.erasedTime){
        const att=this.erasedTime.owner, k=this.findKing(att); if(k) this.board[k.r][k.c]=null;
        this.board[m.to[0]][m.to[1]]={color:att,type:'K'}; this.erasedTime.peekPos=null; this.erasedTime.left--;
        this.pushSkillLog(`👣 Выход → ${FILES[m.to[1]]}${8-m.to[0]}`,'kc');
        return{movedFromPeek:true,inET:true,endET:this.erasedTime.left<=0,mover:{color:att,type:'K'}};
      }
      const p=this.board[m.from[0]][m.from[1]], inET=!!(this.erasedTime&&this.erasedTime.owner===p.color);
      const capPos=m.ep?{r:p.color==='w'?m.to[0]+1:m.to[0]-1,c:m.to[1]}:{r:m.to[0],c:m.to[1]};
      const cap=this.board[capPos.r][capPos.c]?{...this.board[capPos.r][capPos.c],r:capPos.r,c:capPos.c}:null;
      if(cap?.type==='K') return {blockedKingCap:true};
      const san=this.formatSAN(m);
      if(inET&&cap){ if(this.erasedTime.victim) return{blockedSecondKill:true}; this.erasedTime.victim={r:cap.r,c:cap.c,piece:{color:cap.color,type:cap.type}}; this.erasedTime.peekPos={r:cap.r,c:cap.c}; this.erasedTime.left--; this.pushSkillLog(`🎯 Жертва: ${san}`,'kc'); return{markedVictim:this.erasedTime.victim,inET:true,endET:this.erasedTime.left<=0}; }
      if(inET) this.erasedTime.peekPos=null;
      let shaTriggered=null; if(this.kqSha&&this.kqSha.owner!==p.color&&m.to[0]===this.kqSha.r&&m.to[1]===this.kqSha.c) shaTriggered={r:m.to[0],c:m.to[1]};
      let mineTriggered=null; if(p.bubbleMine&&p.bubbleMine!==p.color){ mineTriggered={r:m.to[0],c:m.to[1],owner:p.bubbleMine}; delete p.bubbleMine; }
      if(this.kqMark){ if(this.kqMark.r===capPos.r&&this.kqMark.c===capPos.c) this.kqMark=null; else if(this.kqMark.r===m.from[0]&&this.kqMark.c===m.from[1]){this.kqMark.r=m.to[0];this.kqMark.c=m.to[1];} }
      this.knives=this.knives.filter(k=>!(k.r===m.to[0]&&k.c===m.to[1]));
      if(this.blinded?.r===capPos.r&&this.blinded?.c===capPos.c) this.blinded=null;
      if(p.type==='K'){ this.castling[p.color==='w'?'wK':'bK']=false; this.castling[p.color==='w'?'wQ':'bQ']=false; }
      const uR=(r,c)=>{ if(r===7&&c===0)this.castling.wQ=false; if(r===7&&c===7)this.castling.wK=false; if(r===0&&c===0)this.castling.bQ=false; if(r===0&&c===7)this.castling.bK=false; };
      uR(m.from[0],m.from[1]); uR(m.to[0],m.to[1]);
      this._app(this.board,m); if(cap) this.captured[p.color].push(cap.type);
      this.enPassant=m.dbl?{r:(m.from[0]+m.to[0])/2,c:m.from[1]}:null; this.lastMove={from:m.from,to:m.to};

      // Resolve DIO warning knives
      const knifeEvents=[], keptKn=[];
      if(!inET){ for(const kn of this.knives){ if(!kn.frozen&&kn.owner!==p.color) knifeEvents.push({id:kn.id,r:kn.r,c:kn.c,owner:kn.owner,hit:!(m.from[0]===kn.r&&m.from[1]===kn.c)}); else keptKn.push(kn); } this.knives=keptKn; }

      // Resolve Tusk nail chasing & drill responses!
      const nailEvents=[], keptN=[];
      if(!inET){
        for(const n of this.tuskNails){
          if(n.owner!==p.color){
            const dodged=(m.from[0]===n.r&&m.from[1]===n.c);
            if(dodged){
              if(n.act===4){ nailEvents.push({...n, outcome:'undodgeable_kill'}); } // Act 4 nails bore giant yellow beams => UNDODGEABLE!
              else if(n.chasesLeft>0){ n.r=m.to[0]; n.c=m.to[1]; n.chasesLeft--; if(n.act===3&&n.chasesLeft===0) n.isBeam=true; keptN.push(n); nailEvents.push({...n, outcome:'chase'}); }
              else { nailEvents.push({...n, outcome:'miss'}); }
            } else { nailEvents.push({...n, outcome:'kill'}); }
          } else keptN.push(n);
        }
        this.tuskNails=keptN;
      }

      const drillEvents=[], keptD=[];
      if(!inET){
        for(const d of this.tuskDrills){
          if(d.owner!==p.color && d.turnsLeft===0 && !d.isHole){
            const dodged=(m.from[0]===d.r&&m.from[1]===d.c);
            if(dodged){
              const movedP=this.board[m.to[0]][m.to[1]];
              if(movedP){
                movedP.bleed=5;
                if(d.act>=2){ movedP.immobile=5; movedP.hasHole=true; }
                this.tusk[d.owner].holesMade++;
              }
              keptD.push({...d, r:m.to[0], c:m.to[1], turnsLeft:1, isHole:d.act>=3});
              drillEvents.push({r:m.to[0],c:m.to[1],owner:d.owner,act:d.act,outcome:'escaped_bleed'});
            } else { drillEvents.push({r:d.r,c:d.c,owner:d.owner,act:d.act,outcome:'shred_kill'}); }
          } else keptD.push(d);
        }
        this.tuskDrills=keptD;
      }

      // Check Tusk canon pickup & damage tracking
      const tuskPickup = this.checkTuskPickups(p.color);
      const dmgEvent = (cap && !inET) ? this.addTuskDamage(p.color, VALS[cap.type]) : null;

      const inTS=!!(this.timeStop&&this.timeStop.owner===p.color);
      if(inTS){ this.timeStop.left--; if(p.type!=='K') this.timeStop.lockedSqs.push(`${m.to[0]},${m.to[1]}`); }
      else if(inET){ this.erasedTime.left--; }
      else this.advanceTurn(p.color);

      this.history.push({san, sk:inTS||inET});
      return { cap, inTS, inET, mover:p, knifeEvents, nailEvents, drillEvents, shaTriggered, mineTriggered, tuskPickup, dmgEvent, endTS:inTS&&this.timeStop.left<=0, endET:inET&&this.erasedTime.left<=0 };
    }

    finalizeTurnCheck(){ if(this.gameOver||this.erasedTime) return false; const chk=this.inCheck(this.turn), mv=this.allLegal(this.turn); if(!mv.length) this.gameOver=chk?{winner:this.turn==='w'?'b':'w',reason:'Мат',mateTarget:this.turn}:{winner:null,reason:'Пат (ничья)'}; return chk; }

    trigger2x2Blast(cR,cC,ownerCol,label='BOOM'){
      const opp=ownerCol==='w'?'b':'w', zone=this.getKQBlastZone(cR,cC), events=[];
      for(let dr=0;dr<2;dr++) for(let dc=0;dc<2;dc++){
        const tr=zone.rTL+dr, tc=zone.cTL+dc, p=this.board[tr][tc]; if(!p) continue;
        const isC=(tr===cR&&tc===cC); if(p.color===ownerCol&&!isC) continue;
        if(p.type==='K'){ events.push({r:tr,c:tc,status:'shield'}); continue; }
        if(isC){ this.destroyPieceAt(tr,tc,ownerCol); events.push({r:tr,c:tc,status:'killed',center:true}); }
        else if(p.color===opp){ if(p.bleed>0){this.destroyPieceAt(tr,tc,ownerCol);events.push({r:tr,c:tc,status:'killed_bleed'});}else{p.bleed=5;events.push({r:tr,c:tc,status:'bleed'});} }
      }
      this.pushSkillLog(`💥 ${label} 2×2 (${events.filter(e=>e.status.startsWith('kill')).length} уб.)`,'kq');
      return {events,zone,center:{r:cR,c:cC}};
    }

    startTimeStop(inf){ this.snapshots.push(this.clone()); const c=this.turn; if(!inf){this.charges[c].ts=Math.max(0,this.charges[c].ts-1);this.cooldowns[c].ts=SKILL_CD.ts;} this.timeStop={owner:c,left:3,lockedSqs:[]}; this.pushSkillLog('⏱ ZA WARUDO','dio'); }
    addKnives(r,c,inf){ this.snapshots.push(this.clone()); const att=this.turn,f=!!(this.timeStop&&this.timeStop.owner===att); if(!inf){this.charges[att].kn=Math.max(0,this.charges[att].kn-1);this.cooldowns[att].kn=SKILL_CD.kn;} this.knives.push({id:this._kid++,r,c,owner:att,frozen:f}); this.pushSkillLog(`🗡 Ножи на ${FILES[c]}${8-r}${f?' (TS)':'!'}`,'dio'); if(f){this.timeStop.left--;return{frozen:true,endTS:this.timeStop.left<=0};} this.advanceTurn(att); return{frozen:false,endTS:false}; }
    applyRR(r,c,inf){ this.snapshots.push(this.clone()); const att=this.turn,opp=att==='w'?'b':'w',ok=this.findKing(att); if(ok) this.board[ok.r][ok.c]=null; let killed=0,savedKing=null,land=null; for(let dr=0;dr<2;dr++) for(let dc=0;dc<2;dc++){ const tr=r+dr,tc=c+dc,p=this.board[tr][tc]; this.knives=this.knives.filter(k=>!(k.r===tr&&k.c===tc)); if(!p) continue; if(p.type==='K'&&p.color===opp){savedKing={r:tr,c:tc};continue;} this.destroyPieceAt(tr,tc,att); killed++; } const pref=att==='w'?[[1,0],[1,1],[0,0],[0,1]]:[[0,0],[0,1],[1,0],[1,1]]; for(const [dr,dc] of pref){ if(!this.board[r+dr][c+dc]){land={r:r+dr,c:c+dc};break;} } if(!land) land=ok||{r:att==='w'?7:0,c:4}; this.castling[att==='w'?'wK':'bK']=false; this.castling[att==='w'?'wQ':'bQ']=false; this.board[land.r][land.c]={color:att,type:'K'}; this.glowKingSq=land; if(!inf) this.charges[att].rr=Math.max(0,this.charges[att].rr-1); this.enPassant=null; this.lastMove={roller:[r,c]}; this.pushSkillLog(`🚜 ROAD ROLLER ${FILES[c]}${8-r} ×${killed}`,'dio'); this.timeStop=null; this.advanceTurn(att); return{savedKing}; }
    applyStarFinger(tr,tc,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf){this.charges[att].sf=Math.max(0,this.charges[att].sf-1);this.cooldowns[att].sf=SKILL_CD.sf;} this.destroyPieceAt(tr,tc,att); this.pushSkillLog(`✌️ STAR FINGER → ${FILES[tc]}${8-tr}`,'sp'); this.advanceTurn(att); }
    applyOraOra(tr,tc,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf){this.charges[att].ora=Math.max(0,this.charges[att].ora-1);this.cooldowns[att].ora=SKILL_CD.ora;} this.destroyPieceAt(tr,tc,att); this.pushSkillLog(`✊ ORA ORA → ${FILES[tc]}${8-tr}`,'sp'); this.advanceTurn(att); }
    computeInhale(att){ const k=this.findKing(att); if(!k) return{kill:[],pull:[],k:null}; const opp=att==='w'?'b':'w',kill=[],pull=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++){ const p=this.board[r][c]; if(!p||p.color!==opp||p.type==='K') continue; const d=Math.max(Math.abs(r-k.r),Math.abs(c-k.c)); if(d===1) kill.push({r,c,piece:{...p}}); else if(d===2) pull.push({r,c,toR:r+Math.sign(k.r-r),toC:c+Math.sign(k.c-c),piece:{...p}}); } return{kill,pull,k}; }
    planInhalePulls(kill,pull){ const occ=new Set(); for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(this.board[r][c]) occ.add(`${r},${c}`); kill.forEach(x=>occ.delete(`${x.r},${x.c}`)); const acc=[]; for(const m of pull){ const dst=`${m.toR},${m.toC}`; if(!occ.has(dst)){occ.delete(`${m.r},${m.c}`);occ.add(dst);acc.push(m);} } return acc; }
    commitInhale(kill,acc,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf){this.charges[att].inh=Math.max(0,this.charges[att].inh-1);this.cooldowns[att].inh=SKILL_CD.inh;} kill.forEach(x=>this.destroyPieceAt(x.r,x.c,att)); const mv=acc.map(m=>({m,p:this.board[m.r][m.c]})); mv.forEach(({m})=>{this.board[m.r][m.c]=null;}); mv.forEach(({m,p})=>{if(p)this.board[m.toR][m.toC]=p;}); this.pushSkillLog(`💨 ВДЫХАНИЕ ДУШ ×${kill.length}`,'sp'); this.advanceTurn(att); }

    startErasedTime(col,inf,autoSave=false){ this.snapshots.push(this.clone()); if(!autoSave&&!inf){this.charges[col].te=Math.max(0,this.charges[col].te-1);this.cooldowns[col].te=SKILL_CD.te;} this.erasedTime={owner:col,left:3,secs:30,victim:null,peekPos:null,autoSave}; this.turn=col; this.gameOver=null; this.pushSkillLog(autoSave?'⚡ МАТ ОТМЕНЁН • СТЕРТОЕ ВРЕМЯ!':'💥 СТЕРТОЕ ВРЕМЯ (3 хода)','kc'); }
    finishErasedTimeExecution(victim){ if(!this.erasedTime) return; const att=this.erasedTime.owner; if(victim&&this.board[victim.r][victim.c]&&this.board[victim.r][victim.c].type!=='K'){ const ok=this.findKing(att); if(ok&&!(ok.r===victim.r&&ok.c===victim.c)) this.board[ok.r][ok.c]=null; this.destroyPieceAt(victim.r,victim.c,att); this.board[victim.r][victim.c]={color:att,type:'K'}; this.lastMove={from:ok?[ok.r,ok.c]:[victim.r,victim.c],to:[victim.r,victim.c]}; this.pushSkillLog(`🩸 ПРОБОЙ ЖИВОТА: ${FILES[victim.c]}${8-victim.r}`,'kc'); } this.erasedTime=null; this.advanceTurn(att); }
    applyBloodInEyes(tr,tc){ this.snapshots.push(this.clone()); const p=this.board[tr][tc]; if(!p||!this.erasedTime) return{endET:false}; this.blinded={r:tr,c:tc,owner:p.color}; this.erasedTime.left--; this.pushSkillLog(`🩸 КРОВЬ В ГЛАЗА → ${FILES[tc]}${8-tr}`,'kc'); return{endET:this.erasedTime.left<=0}; }
    applyTimeSkip(tr,tc,inf){ this.snapshots.push(this.clone()); const att=this.turn,ok=this.findKing(att); if(!ok) return{endET:false}; this.board[ok.r][ok.c]=null; this.board[tr][tc]={color:att,type:'K'}; if(!inf){this.charges[att].sk=Math.max(0,this.charges[att].sk-1);this.cooldowns[att].sk=SKILL_CD.sk;} if(this.erasedTime) this.erasedTime.peekPos=null; this.lastMove={from:[ok.r,ok.c],to:[tr,tc]}; this.pushSkillLog(`⚡ ТАЙМ СКИП → ${FILES[tc]}${8-tr}`,'kc'); if(this.erasedTime&&this.erasedTime.owner===att){this.erasedTime.left--;return{inET:true,endET:this.erasedTime.left<=0};} this.advanceTurn(att); return{inET:false,endET:false}; }
    applyCrimsonChop(tr,tc,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf){this.charges[att].cc=Math.max(0,this.charges[att].cc-1);this.cooldowns[att].cc=SKILL_CD.cc;} this.destroyPieceAt(tr,tc,att); this.pushSkillLog(`🩸 ПРОБОЙ ЖИВОТА → ${FILES[tc]}${8-tr}`,'kc'); this.advanceTurn(att); }

    plantKQCoin(r,c,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf) this.charges[att].kq_coin=Math.max(0,this.charges[att].kq_coin-1); this.kqCoin={owner:att,r,c}; this.pushSkillLog('🪙 Кира бросил монетку','kq'); this.advanceTurn(att); }
    plantKQMark(r,c,inf){ this.snapshots.push(this.clone()); const att=this.turn; if(!inf) this.charges[att].kq_mark=Math.max(0,this.charges[att].kq_mark-1); this.kqMark={owner:att,r,c}; this.pushSkillLog(`☠️ Метка Первой Бомбы → ${FILES[c]}${8-r}`,'kq'); this.advanceTurn(att); }
    summonSHA(inf){ const att=this.turn,opp=att==='w'?'b':'w',k=this.findKing(att); if(!k) return null; const targets=[]; for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(this.board[r][c]?.color===opp&&this.board[r][c]?.type!=='K') targets.push({r,c}); let best=null,bd=99; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; const nr=k.r+dr,nc=k.c+dc; if(!this.inB(nr,nc)||this.board[nr][nc]) continue; const d=targets.length?Math.min(...targets.map(t=>Math.max(Math.abs(t.r-nr),Math.abs(t.c-nc)))):0; if(d<bd){bd=d;best={r:nr,c:nc};} } if(!best) return null; this.snapshots.push(this.clone()); if(!inf) this.charges[att].kq_sha=Math.max(0,this.charges[att].kq_sha-1); this.kqSha={owner:att,r:best.r,c:best.c}; this.pushSkillLog(`🤖 SHEER HEART ATTACK (${FILES[best.c]}${8-best.r})`,'kq'); this.advanceTurn(att); return this.kqSha; }
    stepSHA(){ if(!this.kqSha) return null; const s=this.kqSha,opp=s.owner==='w'?'b':'w',n=this.findNearestSHATarget(); if(!n) return null; const nr=s.r+Math.sign(n.r-s.r),nc=s.c+Math.sign(n.c-s.c),from={r:s.r,c:s.c}; s.r=nr; s.c=nc; return{from,to:{r:nr,c:nc},explode:this.board[nr][nc]?.color===opp&&this.board[nr][nc]?.type!=='K'}; }
    detonateDetonator(kind,inf){ this.snapshots.push(this.clone()); if(kind==='coin'&&this.kqCoin){const c=this.kqCoin;this.kqCoin=null;if(!inf)this.cooldowns[c.owner].kq_coin=SKILL_CD.kq_coin;return this.trigger2x2Blast(c.r,c.c,c.owner,'МОНЕТКА');} if(kind==='mark'&&this.kqMark){const m=this.kqMark;this.kqMark=null;if(!inf)this.cooldowns[m.owner].kq_mark=SKILL_CD.kq_mark;return this.trigger2x2Blast(m.r,m.c,m.owner,'ПЕРВАЯ БОМБА');} if(kind==='bubble'&&this.kqBubble){const b=this.kqBubble;this.kqBubble=null;if(!inf)this.cooldowns[b.owner].sc_bub=SKILL_CD.sc_bub;return this.trigger2x2Blast(b.r,b.c,b.owner,'ПУЗЫРЬ');} if(kind==='sha'&&this.kqSha){const s=this.kqSha;this.kqSha=null;return this.trigger2x2Blast(s.r,s.c,s.owner,'SHEER HEART ATTACK');} return{events:[],zone:null}; }
    launchSCBubble(dr,dc,inf){ const att=this.turn,opp=att==='w'?'b':'w',k=this.findKing(att); if(!k) return null; this.snapshots.push(this.clone()); if(!inf){this.charges[att].sc_bub=Math.max(0,this.charges[att].sc_bub-1);this.cooldowns[att].sc_bub=SKILL_CD.sc_bub;} const nr=k.r+dr,nc=k.c+dc; this.kqBubble={owner:att,r:nr,c:nc,dr,dc,stepsLeft:2}; const hit=this.board[nr][nc]?.color===opp&&this.board[nr][nc]?.type!=='K'; this.pushSkillLog('🫧 Пузырь Stray Cat вылетел!','kq'); this.advanceTurn(att); return{from:{r:k.r,c:k.c},to:{r:nr,c:nc},autoPop:hit}; }
    stepSCBubble(){ if(!this.kqBubble) return null; const b=this.kqBubble,opp=b.owner==='w'?'b':'w',nr=b.r+b.dr,nc=b.c+b.dc; if(!this.inB(nr,nc)) return{from:{r:b.r,c:b.c},to:{r:b.r,c:b.c},autoPop:true}; const from={r:b.r,c:b.c}; b.r=nr; b.c=nc; b.stepsLeft--; return{from,to:{r:nr,c:nc},autoPop:(this.board[nr][nc]?.color===opp&&this.board[nr][nc]?.type!=='K')||b.stepsLeft<=0}; }
    popBubble1Tile(){ if(!this.kqBubble) return null; const b=this.kqBubble,opp=b.owner==='w'?'b':'w'; this.kqBubble=null; const p=this.board[b.r][b.c]; let killed=false,shield=false; if(p&&p.color===opp){ if(p.type==='K') shield=true; else {this.destroyPieceAt(b.r,b.c,b.owner);killed=true;} } this.pushSkillLog(`💥 ВЗРЫВ ПУЗЫРЯ → ${FILES[b.c]}${8-b.r}`,'kq'); return{r:b.r,c:b.c,killed,shield}; }
    // ★ FIXED Heavy Bubble: travels smoothly 5 squares & creates unmistakable 3×1 mine strip! ★
    launchSCHeavyBubble(dr,dc,inf){
      const att=this.turn,opp=att==='w'?'b':'w',k=this.findKing(att); if(!k) return null;
      this.snapshots.push(this.clone());
      if(!inf){this.charges[att].sc_heavy=Math.max(0,this.charges[att].sc_heavy-1);this.cooldowns[att].sc_heavy=SKILL_CD.sc_heavy;}
      const path=[]; let cr=k.r, cc=k.c;
      for(let s=1;s<=5;s++){ const nr=cr+dr,nc=cc+dc; if(!this.inB(nr,nc)) break; cr=nr; cc=nc; path.push({r:cr,c:cc}); if(this.board[cr][cc]?.color===opp) break; }
      if(!path.length) return null;
      const pR=dr!==0?0:1, pC=dr!==0?1:0, strip=[];
      for(const off of [-1,0,1]){ const sr=cr+pR*off, sc=cc+pC*off; if(!this.inB(sr,sc)) continue; strip.push({r:sr,c:sc,owner:att}); const p=this.board[sr][sc]; if(p&&p.color===opp&&p.type!=='K') p.bubbleMine=att; }
      this.mineStripSqs=strip;
      this.pushSkillLog(`🌪️ МОЩНЫЙ ПУЗЫРЬ → мина 3×1 у ${FILES[cc]}${8-cr}`,'kq');
      this.advanceTurn(att);
      return { from:{r:k.r,c:k.c}, to:{r:cr,c:cc}, path, strip };
    }

    // ★ TUSK ACT 1–4 State Mutations ★
    addTuskNail(r,c,inf){
      this.snapshots.push(this.clone()); const att=this.turn, tk=this.tusk[att];
      if(!inf){this.charges[att].tk_nail=Math.max(0,this.charges[att].tk_nail-1);this.cooldowns[att].tk_nail=SKILL_CD.tk_nail;}
      const chases = tk.act===1 ? 0 : (tk.act===2 ? 1 : (tk.act===3 ? 2 : 0));
      this.tuskNails.push({ id:this._tid++, r, c, owner:att, act:tk.act, chasesLeft:chases, isBeam:tk.act>=4 });
      this.pushSkillLog(`💅 Ногти ACT ${tk.act} → ${FILES[c]}${8-r}`,'tusk');
      this.advanceTurn(att);
    }
    applyTuskDrill(r,c,inf){
      this.snapshots.push(this.clone()); const att=this.turn, tk=this.tusk[att];
      if(!inf){this.charges[att].tk_drill=Math.max(0,this.charges[att].tk_drill-1);this.cooldowns[att].tk_drill=SKILL_CD.tk_drill;}
      const p=this.board[r][c]; if(p){ p.bleed=Math.max(p.bleed||0, 4); }
      this.tuskDrills.push({ id:this._tid++, r, c, owner:att, act:tk.act, turnsLeft:0, isHole:false });
      tk.holesMade++;
      this.pushSkillLog(`🌀 Вращение ACT ${tk.act} → ${FILES[c]}${8-r} (50%)`,'tusk');
      this.advanceTurn(att);
    }
    enterTuskHole(r,c,inf){
      this.snapshots.push(this.clone()); const att=this.turn, tk=this.tusk[att], k=this.findKing(att); if(!k) return;
      if(!inf){this.charges[att].tk_hole=Math.max(0,this.charges[att].tk_hole-1);this.cooldowns[att].tk_hole=SKILL_CD.tk_hole;}
      this.board[k.r][k.c]=null;
      tk.holePos={r,c}; tk.holeTurns=tk.act>=4?2:1; tk.mustExitHole=false;
      this.pushSkillLog(`🕳️ Дыра ACT ${tk.act} → ${FILES[c]}${8-r}`,'tusk');
      this.advanceTurn(att);
    }
    exitTuskHole(r,c){
      this.snapshots.push(this.clone()); const att=this.turn, tk=this.tusk[att];
      this.board[r][c]={color:att,type:'K'};
      tk.holePos=null; tk.holeTurns=0; tk.mustExitHole=false;
      this.checkTuskPickups(att);
      this.pushSkillLog(`🕳️ Выход из дыры → ${FILES[c]}${8-r}`,'tusk');
      this.advanceTurn(att);
    }
    applyTuskUlt(tr,tc,inf,isChum=false){
      this.snapshots.push(this.clone()); const att=this.turn, tk=this.tusk[att], killed=this.board[tr][tc];
      if(!inf){ const k=isChum?'tk_chum':'tk_ult'; this.charges[att][k]=Math.max(0,this.charges[att][k]-1); this.cooldowns[att][k]=SKILL_CD[k]; }
      if(killed) this.addTuskDamage(att, VALS[killed.type]);
      this.destroyPieceAt(tr,tc,att);
      this.pushSkillLog(isChum?`★ CHUMIMIN~! ACT 4 → ${FILES[tc]}${8-tr}`:`🌀 АБСОЛЮТ СИНЕМА → ${FILES[tc]}${8-tr}`,'tusk');
      this.advanceTurn(att);
    }
    evolveTusk(col, nextAct){
      const tk=this.tusk[col]; tk.act=nextAct; tk.saintReady=false; tk.relicSq=null; tk.horseSq=null;
      this.pushSkillLog(`★ ЭВОЛЮЦИЯ: TUSK ACT ${nextAct}!`,'tusk');
    }

    undo(){ if(!this.snapshots.length) return false; this.restore(this.snapshots.pop()); return true; }
  }

  window.BC = {
    ASSETS: {
      PIECE_SVGS, DIO_RING_SVG, SP_RING_SVG, KC_RING_SVG, KQ_RING_SVG, SC_RING_SVG, TUSK_RING_SVG,
      SP_ORA_ARM_SVG, SP_SF_HAND_SVG, TUSK_ARM_SVG, TUSK_NAIL_SVG, TUSK_HOLE_SVG,
      SAINT_CORPSE_SVG, TUSK_HORSE_SVG, KC_PIERCE_FIST_SVG, KQ_SHA_SVG, KQ_HAND_SVG,
      KQ_SEAL_SVG, KQ_COIN_SVG, KQ_SKULL_SVG, ORANGE_WINGS_SVG, KNIFE_SVG, ZUDOO_SVG, USER_ROLLER_SVG,
      VALS, ORD, FILES, KNIFE_R_PCT: 76, MAX_CHARGES, SKILL_CD, ANIME_SFX_SLOTS, MOVE_META
    },
    DB, SFX, ChessEngine
  };
})();
