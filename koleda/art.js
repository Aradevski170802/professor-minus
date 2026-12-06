'use strict';
/* Коледна мисия — рисунките на стаите (SVG) */
const ART = (() => {
  const colHex = id => (COLORS.find(c => c.id === id) || {}).hex || '#ccc';
  const hot = (id, label, inner) => `<g class="hot" data-id="${id}" data-label="${label}">${inner}</g>`;
  const sock = (x, y, c, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-15 0h30v50q0 10 10 10h12q14 0 14 15v3q0 11-11 11h-36q-19 0-19-19z" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="2"/><path d="M-15 24h30M-15 38h30" stroke="rgba(255,255,255,.35)" stroke-width="4"/><rect x="-19" y="-8" width="38" height="17" rx="6" fill="#fdfdfd" stroke="rgba(0,0,0,.2)"/></g>`;
  const ball = (x, y, r, c) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".55"/><rect x="${x - r * .25}" y="${y - r - 5}" width="${r * .5}" height="6" rx="2" fill="#d8b04a"/></g>`;
  const cane = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-14" y="-10" width="48" height="72" fill="transparent"/><path d="M0 50V8a10 10 0 0 1 20 0v6" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M0 50V8a10 10 0 0 1 20 0v6" fill="none" stroke="#e0283a" stroke-width="7" stroke-linecap="round" stroke-dasharray="6 7"/></g>`;
  const garland = (y0, w = 1600) => {
    let p = `M-10 ${y0}`, bulbs = '';
    const cols = ['#ff4a5a', '#ffd23f', '#3dff9a', '#4ab8ff', '#ff7ae0'];
    for (let x = 0, i = 0; x <= w; x += 100, i++) {
      p += ` Q${x + 50} ${y0 + 46} ${x + 100} ${y0}`;
      for (let j = 1; j <= 3; j++) { const t = j / 4, bx = x + 100 * t, by = y0 + 2 * (1 - t) * t * 46; bulbs += `<g class="bulb" style="animation-delay:${((i * 3 + j) % 7) * .31}s"><rect x="${bx - 3}" y="${by - 2}" width="6" height="7" fill="#333"/><ellipse cx="${bx}" cy="${by + 12}" rx="7" ry="10" fill="${cols[(i * 3 + j) % 5]}"/></g>`; }
    }
    return `<path d="${p}" fill="none" stroke="#1c4d2c" stroke-width="5"/>${bulbs}`;
  };
  const snowfall = (x, y, w, h, n, id) => {
    let s = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`;
    for (let i = 0; i < n; i++) { const fx = x + ((i * 97) % w), r = 1.5 + (i % 3), d = 4 + (i % 5) * 1.3; s += `<circle class="flake" cx="${fx}" cy="${y - 10}" r="${r}" fill="#fff" style="animation-duration:${d}s;animation-delay:${-(i * 0.73) % d}s;--fall:${h + 20}px"/>`; }
    return s + '</g>';
  };
  const tree = (cx, base, h, w, orn = true) => {
    const t = (y, ww, hh) => `<path d="M${cx} ${y}L${cx + ww / 2} ${y + hh}Q${cx} ${y + hh + 18} ${cx - ww / 2} ${y + hh}Z" fill="url(#pine)" stroke="#0e3a1f" stroke-width="3"/>`;
    const top = base - h;
    let s = `<rect x="${cx - w * .07}" y="${base - 30}" width="${w * .14}" height="40" fill="#5b3a1e"/><path d="M${cx - w * .2} ${base}h${w * .4}l-${w * .04} ${h * .12}h-${w * .32}z" fill="#b8282f" stroke="#7a1a1f" stroke-width="3"/>`;
    s += t(top + h * .52, w, h * .42) + t(top + h * .27, w * .78, h * .36) + t(top + h * .06, w * .52, h * .3);
    if (orn) {
      const cols = ['#ff4a5a', '#ffd23f', '#4ab8ff', '#ff7ae0', '#fff'];
      [[-.28, .82], [.05, .86], [.3, .8], [-.18, .6], [.17, .62], [-.05, .4], [.12, .36], [-.12, .26]].forEach(([dx, dy], i) => { s += ball(cx + dx * w, top + dy * h, w * .045, cols[i % 5]); });
    }
    s += `<path class="star" d="M${cx} ${top - 34}l9 20 22 2-17 14 5 22-19-12-19 12 5-22-17-14 22-2z" fill="#ffd23f" stroke="#e8a000" stroke-width="2"/>`;
    return s;
  };
  const clockFace = (cx, cy, r, h, m, frozen) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="#6b3d1f" stroke="#3b200f" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbf3dd" stroke="#c9a66b" stroke-width="4"/>`;
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += `<text x="${cx + Math.sin(a) * r * .78}" y="${cy - Math.cos(a) * r * .78 + r * .09}" font-size="${r * .24}" text-anchor="middle" font-family="Nunito" font-weight="800" fill="#3b2a1a">${i}</text>`; }
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r1 = i % 5 ? r * .93 : r * .88; s += `<line x1="${cx + Math.sin(a) * r1}" y1="${cy - Math.cos(a) * r1}" x2="${cx + Math.sin(a) * r * .98}" y2="${cy - Math.cos(a) * r * .98}" stroke="#3b2a1a" stroke-width="${i % 5 ? 1 : 3}"/>`; }
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    s += `<g class="hh" style="transform-origin:${cx}px ${cy}px;transform:rotate(${ha}deg)"><line x1="${cx}" y1="${cy + 8}" x2="${cx}" y2="${cy - r * .5}" stroke="#1c120a" stroke-width="${r * .08}" stroke-linecap="round"/></g>`;
    s += `<g class="mh" style="transform-origin:${cx}px ${cy}px;transform:rotate(${ma}deg)"><line x1="${cx}" y1="${cy + 10}" x2="${cx}" y2="${cy - r * .78}" stroke="#1c120a" stroke-width="${r * .045}" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="${r * .06}" fill="#b8282f"/>`;
    if (frozen) s += `<path d="M${cx - r - 14} ${cy - r * .4}q20 10 30 -8q10 22 26 4l4 -30q-30 -12 -60 34z" fill="#dff4ff" opacity=".85"/><path d="M${cx + r * .5} ${cy + r + 10}q10-20 30-14q-2-18 6-30q-26 6-44 38z" fill="#dff4ff" opacity=".8"/>`;
    return s;
  };
  const deer = (x, y, s, name, glow) => `<g transform="translate(${x} ${y}) scale(${s})">
    <g class="antler ${glow ? 'glow' : ''}"><path d="M-30 -60q-20-40-10-80M-36 -100q-22-6-30-24M-34 -80q-28 0-40-14M30 -60q20-40 10-80M36 -100q22-6 30-24M34 -80q28 0 40-14" fill="none" stroke="${glow ? '#ffd23f' : '#a87a4a'}" stroke-width="9" stroke-linecap="round"/></g>
    <ellipse cx="-56" cy="-40" rx="26" ry="11" fill="#7a4a26" transform="rotate(-25 -56 -40)"/><ellipse cx="56" cy="-40" rx="26" ry="11" fill="#7a4a26" transform="rotate(25 56 -40)"/>
    <path d="M-42 -50q42-34 84 0q14 50-12 92q-30 22-60 0q-26-42-12-92z" fill="#8b5a2e"/><ellipse cx="0" cy="30" rx="30" ry="22" fill="#c99a6b"/>
    <circle cx="-17" cy="-14" r="8" fill="#1a0e06"/><circle cx="17" cy="-14" r="8" fill="#1a0e06"/><circle cx="-14" cy="-17" r="3" fill="#fff"/><circle cx="20" cy="-17" r="3" fill="#fff"/>
    <ellipse cx="0" cy="18" rx="12" ry="9" fill="#2a1a10"/><path d="M-10 40q10 7 20 0" stroke="#4a2a16" stroke-width="3" fill="none"/>
    ${name ? `<rect x="-58" y="66" width="116" height="34" rx="6" fill="#d9b26a" stroke="#7a5320" stroke-width="3"/><text x="0" y="90" font-size="22" text-anchor="middle" font-family="Nunito" font-weight="800" fill="#3b2a12">${name}</text>` : ''}
  </g>`;
  const padlock = (x, y, s = 1, c = '#d8b04a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0v-12a12 12 0 0 1 24 0v12" fill="none" stroke="#999" stroke-width="5"/><rect x="-18" y="-2" width="36" height="30" rx="5" fill="${c}" stroke="rgba(0,0,0,.4)" stroke-width="2"/><circle cx="0" cy="11" r="4" fill="#3b2a12"/></g>`;
  const check = (x, y) => `<g class="solvedMark" transform="translate(${x} ${y})"><circle r="20" fill="#2fa35b" stroke="#fff" stroke-width="4"/><path d="M-9 0l6 7 12-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  const DEFS = `<defs>
    <linearGradient id="pine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9b58"/><stop offset="1" stop-color="#16603a"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3420"/><stop offset="1" stop-color="#2c170d"/></linearGradient>
    <linearGradient id="barn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b2a22"/><stop offset="1" stop-color="#341310"/></linearGradient>
    <linearGradient id="floorW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f2414"/><stop offset="1" stop-color="#1b0e07"/></linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a24"/><stop offset=".6" stop-color="#14245a"/><stop offset="1" stop-color="#2c3f86"/></linearGradient>
    <linearGradient id="snowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9cdea"/></linearGradient>
    <linearGradient id="sleighG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8343f"/><stop offset="1" stop-color="#8e1520"/></linearGradient>
    <radialGradient id="warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ff7b00" stop-opacity="0"/></radialGradient>
    <radialGradient id="lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonG" cx=".4" cy=".4" r=".6"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#e8dcae"/></radialGradient>
    <radialGradient id="dark" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="glowF" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;
  const planks = (fill, step, y1, y2) => { let s = ''; for (let x = 0; x <= 1600; x += step) s += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="rgba(0,0,0,.35)" stroke-width="3"/><circle cx="${x + step / 2}" cy="${y1 + 30}" r="3" fill="rgba(0,0,0,.4)"/><circle cx="${x + step / 2}" cy="${y2 - 30}" r="3" fill="rgba(0,0,0,.4)"/>`; return s; };
  const floor = (y, fill) => { let s = `<rect y="${y}" width="1600" height="${900 - y}" fill="${fill}"/>`; for (let i = -8; i <= 8; i++) s += `<line x1="${800 + i * 110}" y1="${y}" x2="${800 + i * 230}" y2="900" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`; return s + `<rect y="${y - 6}" width="1600" height="12" fill="#24130a"/>`; };

  /* ====== СТАЯ 1: РАБОТИЛНИЦАТА ====== */
  function room1(G, S) {
    const has = id => S.items.includes(id), ok = id => !!S.solved[id];
    let s = DEFS + `<rect width="1600" height="900" fill="url(#wood)"/>` + planks('', 80, 0, 740) + floor(740, 'url(#floorW)');
    s += `<rect x="0" y="0" width="1600" height="24" fill="#2a160b"/>` + garland(18);
    // топлина от камината
    s += `<ellipse class="flicker" cx="500" cy="600" rx="420" ry="300" fill="url(#warm)"/>`;
    // прозорец
    s += hot('window', 'Заскреженият прозорец', `<rect x="1050" y="110" width="290" height="270" fill="url(#night)"/>
      <circle cx="1270" cy="170" r="30" fill="url(#moonG)"/><path d="M1050 330q60-40 110-10q50-35 100 0q40-20 80 0v60h-290z" fill="#dfe9f7"/>
      <rect x="1080" y="300" width="40" height="40" fill="#1b2440"/><rect x="1090" y="310" width="12" height="12" fill="#ffd27a"/><rect x="1200" y="290" width="50" height="50" fill="#1b2440"/><rect x="1215" y="302" width="14" height="14" fill="#ffd27a"/>
      ${snowfall(1050, 110, 290, 270, 26, 'wclip')}
      ${S.flags.uv ? `<text x="1195" y="230" font-size="34" text-anchor="middle" font-family="Lobster" fill="#d58bff" filter="url(#glowF)" class="uvtext">Тайна!</text>` : ''}
      <path d="M1050 110l70 0q-30 30-70 50zM1340 110l-60 0q30 26 60 44z M1050 380l0-50q30 20 60 50zM1340 380l0-46q-30 18-54 46z" fill="#eef8ff" opacity=".85"/>
      <rect x="1040" y="100" width="310" height="290" fill="none" stroke="#6b3d1f" stroke-width="20"/><rect x="1187" y="100" width="16" height="290" fill="#6b3d1f"/><rect x="1040" y="236" width="310" height="16" fill="#6b3d1f"/>
      <rect x="1025" y="388" width="340" height="22" rx="4" fill="#7a4a2a"/><path d="M1030 388q40-16 80 0q50-14 100 0q60-16 150 0z" fill="#fff"/>`);
    // огледална бележка
    s += hot('note', 'Странна бележка', `<g transform="rotate(-4 1190 470)"><rect x="1110" y="425" width="170" height="95" fill="#f3e3bd" stroke="#b8975a" stroke-width="2"/>
      <g transform="translate(2390 0) scale(-1 1)" opacity=".75">${[0, 1, 2, 3].map(i => `<rect x="1125" y="${442 + i * 18}" width="${140 - (i % 2) * 40}" height="6" rx="3" fill="#4a3520"/>`).join('')}</g><circle cx="1195" cy="430" r="7" fill="#c0392b"/></g>`);
    // камина
    let bricks = ''; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = 300 + c * 46 - (r % 2) * 23, y = 410 + r * 36; if (x < 296 || x > 662) continue; bricks += `<rect x="${x}" y="${y}" width="44" height="34" rx="3" fill="${['#7d6f68', '#6d625d', '#8a7c73'][(r * 7 + c) % 3]}"/>`; }
    s += `<rect x="300" y="400" width="400" height="340" fill="#4d4440"/>${bricks}
      <path d="M385 740V560q0-50 50-50h130q50 0 50 50v180z" fill="#140805"/>
      <g class="fire"><path d="M420 735q-10-60 30-100q-6 50 26 70q-4-70 40-110q0 60 30 80q10-40 34-50q14 50-6 110z" fill="#ff7b1c"/><path d="M450 735q0-40 26-60q4 30 20 40q4-36 26-56q10 40 26 50q6-20 18-26q4 34-6 52z" fill="#ffc43d"/><path d="M480 735q4-22 16-30q6 16 14 18q6-14 16-20q6 18 2 32z" fill="#fff2a8"/></g>
      <rect x="410" y="722" width="180" height="18" rx="8" fill="#5b3a1e"/><rect x="430" y="712" width="140" height="16" rx="8" fill="#6e4726" transform="rotate(-6 500 720)"/>
      <rect x="270" y="370" width="460" height="34" rx="6" fill="#7a4a2a" stroke="#4a2a14" stroke-width="3"/>`;
    s += hot('socks', 'Чорапите на камината', `<rect x="290" y="400" width="420" height="150" fill="transparent"/>${G.socks.pile.map((c, i) => `<circle cx="${335 + i * 82}" cy="408" r="5" fill="#d8b04a"/>` + sock(335 + i * 82, 418, colHex(ok('chest') ? G.socks.answer[i] : c), (i % 2 ? 5 : -5), .95)).join('')}`);
    // часовник
    s += hot('clock', 'Замръзналият часовник', clockFace(500, 230, 82, ok('clock') ? G.clock.h : 11, ok('clock') ? G.clock.m : 15, !ok('clock')));
    // рафт + буркан с меденки
    s += `<rect x="770" y="250" width="230" height="18" rx="4" fill="#7a4a2a"/><path d="M790 268l10 26M980 268l-10 26" stroke="#4a2a14" stroke-width="6"/>
      ${[['#b8282f', 22, 78], ['#2f6b8f', 18, 70], ['#d8b04a', 26, 84], ['#2fa35b', 16, 64]].map(([c, w, h], i) => `<rect x="${785 + i * 30}" y="${250 - h}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="rgba(0,0,0,.3)"/>`).join('')}`;
    s += hot('jar', 'Бурканът с меденки', `<rect x="905" y="150" width="78" height="100" rx="14" fill="rgba(200,230,255,.28)" stroke="#dff1ff" stroke-width="3"/><rect x="900" y="138" width="88" height="18" rx="5" fill="#b8282f"/>
      ${[[925, 225], [955, 228], [940, 200], [968, 196], [922, 180]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="13" fill="#b8742e"/><circle cx="${x - 4}" cy="${y - 3}" r="2" fill="#fff"/><circle cx="${x + 4}" cy="${y - 3}" r="2" fill="#fff"/><path d="M${x - 5} ${y + 4}q5 4 10 0" stroke="#fff" stroke-width="2" fill="none"/></g>`).join('')}
      ${ok('jar') ? '' : padlock(944, 158, .8)}`);
    // елха
    s += hot('tree1', 'Елхата', tree(880, 745, 380, 250));
    // сандък
    s += hot('chest', 'Сандъкът с играчки', `<rect x="70" y="600" width="210" height="140" rx="10" fill="#a3262f" stroke="#5e1318" stroke-width="5"/><path d="M70 640h210" stroke="#5e1318" stroke-width="5"/>
      <rect x="70" y="${ok('chest') ? 560 : 590}" width="210" height="${ok('chest') ? 20 : 50}" rx="12" fill="#c33039" stroke="#5e1318" stroke-width="5" ${ok('chest') ? 'transform="rotate(-14 70 580)"' : ''}/>
      <rect x="110" y="590" width="18" height="150" fill="#d8b04a"/><rect x="222" y="590" width="18" height="150" fill="#d8b04a"/>
      ${ok('chest') ? '' : `<g transform="translate(175 650)"><path d="M-12 0v-12a12 12 0 0 1 24 0v12" fill="none" stroke="#999" stroke-width="5"/><rect x="-26" y="-2" width="52" height="34" rx="6" fill="#e9e2d0" stroke="#555" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${-18 + i * 9}" cy="15" r="4" fill="${COLORS[i].hex}"/>`).join('')}</g>`}`);
    // бюро
    s += `<ellipse cx="1360" cy="460" rx="120" ry="90" fill="url(#lamp)"/>`;
    s += hot('desk', 'Бюрото на Дядо Коледа', `<rect x="1020" y="560" width="400" height="26" rx="5" fill="#7a4a2a" stroke="#4a2a14" stroke-width="3"/><rect x="1040" y="586" width="22" height="160" fill="#5b3a1e"/><rect x="1380" y="586" width="22" height="160" fill="#5b3a1e"/>
      <rect x="1200" y="586" width="200" height="80" fill="#6e4726" stroke="#4a2a14" stroke-width="3"/><rect x="1215" y="600" width="170" height="52" rx="4" fill="#7d5230" stroke="#4a2a14" stroke-width="2"/>
      <rect x="1272" y="618" width="56" height="16" rx="3" fill="#d8b04a"/>${ok('desk') ? '' : `<rect x="1280" y="610" width="40" height="32" rx="5" fill="#e9e2d0" stroke="#555" stroke-width="2"/><text x="1300" y="632" font-size="16" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#333">АБВ</text>`}
      <path d="M1340 560l-6-40h52l-6 40z" fill="#2f6b8f"/><path d="M1325 520h66l-14-40h-38z" fill="#2fa35b"/>`);
    s += hot('letter', 'Писмото', `<g transform="rotate(-6 1110 545)"><rect x="1060" y="520" width="110" height="64" rx="4" fill="#fffaf0" stroke="#c9b48a" stroke-width="2"/><path d="M1060 520l55 34 55-34" fill="none" stroke="#c9b48a" stroke-width="2"/><circle cx="1115" cy="556" r="10" fill="#3f7fd6"/><path d="M1110 550l10 12M1120 550l-10 12" stroke="#fff" stroke-width="2"/></g>`);
    // врата
    s += hot('door', 'Вратата към конюшнята', `<rect x="1440" y="250" width="150" height="490" rx="8" fill="${ok('door') ? '#0b1620' : '#1f6b45'}" stroke="#123d27" stroke-width="6"/>
      ${ok('door') ? `<rect x="1446" y="256" width="40" height="478" fill="#1f6b45" stroke="#123d27" stroke-width="4" transform="skewY(-8)" style="transform-origin:1446px 256px"/><text x="1530" y="500" font-size="28" fill="#ffd23f" text-anchor="middle" font-family="Lobster">→</text>` :
      `<rect x="1460" y="275" width="110" height="200" rx="6" fill="none" stroke="#123d27" stroke-width="4"/><rect x="1460" y="500" width="110" height="210" rx="6" fill="none" stroke="#123d27" stroke-width="4"/>
       <circle cx="1515" cy="330" r="44" fill="none" stroke="#2f9b58" stroke-width="18"/><circle cx="1500" cy="300" r="6" fill="#e0283a"/><circle cx="1535" cy="350" r="6" fill="#e0283a"/><path d="M1505 372l10 14 10-14z" fill="#e0283a"/>
       <rect x="1540" y="470" width="40" height="64" rx="5" fill="#222" stroke="#999" stroke-width="2"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${1545 + c * 12}" y="${478 + r * 15}" width="8" height="10" rx="2" fill="#bbb"/>`).join('')).join('')}`}`);
    if (ok('chest')) s += check(175, 590);
    if (ok('clock')) s += check(575, 160);
    if (ok('jar')) s += check(985, 150);
    if (ok('desk')) s += check(1300, 600);
    if (ok('door')) s += check(1515, 260);
    return s;
  }

  /* ====== СТАЯ 2: КОНЮШНЯТА ====== */
  const CANE_POS = [[90, 230, -10], [470, 168, 18], [758, 98, 90], [1040, 610, -20], [1400, 822, 70], [1190, 850, -70], [1270, 300, 10], [1330, 130, -15]];
  function room2(G, S) {
    const ok = id => !!S.solved[id];
    let s = DEFS + `<rect width="1600" height="900" fill="url(#barn)"/>` + planks('', 100, 0, 760);
    s += `<path d="M0 70h1600M0 70l220 160M1600 70l-220 160" stroke="#3a1a0d" stroke-width="26"/><rect y="60" width="1600" height="24" fill="#4a2414"/>`;
    s += floor(760, '#3a2a18');
    s += `<path d="M0 790q200-20 400 0t400 0t400 0t400 0V900H0z" fill="#d8c48a" opacity=".55"/>`;
    // фенер
    s += `<ellipse class="flicker" cx="800" cy="260" rx="380" ry="260" fill="url(#lamp)"/><line x1="800" y1="84" x2="800" y2="160" stroke="#222" stroke-width="4"/><rect x="776" y="160" width="48" height="66" rx="8" fill="#2b2b2b"/><rect x="784" y="170" width="32" height="46" rx="4" fill="#ffd27a"/>`;
    // сеновал
    s += hot('loft', 'Сеновалът', `<rect x="0" y="230" width="520" height="24" fill="#5b3a1e"/><rect x="0" y="120" width="520" height="110" fill="rgba(0,0,0,.25)"/>
      ${[[20, 150], [140, 160], [260, 150], [380, 165]].map(([x, y]) => `<rect x="${x}" y="${y}" width="110" height="${230 - y}" rx="10" fill="#e6c25a" stroke="#a8862a" stroke-width="4"/><path d="M${x + 10} ${y + 22}h90M${x + 10} ${y + 44}h90" stroke="#a8862a" stroke-width="3"/>`).join('')}
      <rect x="300" y="250" width="140" height="20" fill="#6e4726"/>${ok('loft') ? `<rect x="320" y="240" width="100" height="10" fill="#111"/>` : padlock(370, 286, 1.2)}<text x="370" y="345" font-size="20" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#ffe7a8">${ok('loft') ? '' : 'АБВ…'}</text>`);
    s += `<path d="M540 250l40 510M600 250l40 510" stroke="#6e4726" stroke-width="12"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${545 + i * 5.6}" y1="${300 + i * 68}" x2="${605 + i * 5.6}" y2="${300 + i * 68}" stroke="#6e4726" stroke-width="10"/>`).join('')}`;
    // шифър на стената
    s += hot('cipher', 'Надписът на стената', `<rect x="70" y="390" width="400" height="190" rx="8" fill="#9c7a4f" stroke="#5b3a1e" stroke-width="6"/>
      <text x="270" y="450" font-size="28" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#3b2410" letter-spacing="3">${G.cipher.enc.split(' ').slice(0, 3).join(' ')}</text>
      <text x="270" y="495" font-size="28" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#3b2410" letter-spacing="3">${G.cipher.enc.split(' ').slice(3).join(' ')}</text>
      <circle cx="270" cy="545" r="20" fill="none" stroke="#3b2410" stroke-width="4"/><circle cx="270" cy="545" r="8" fill="none" stroke="#3b2410" stroke-width="3"/><path d="M270 525v8M270 557v8M250 545h8M282 545h8" stroke="#3b2410" stroke-width="3"/>`);
    // звънчета
    s += hot('bells', 'Хамут със звънчета', `<path d="M1180 140q120 120 240 0" fill="none" stroke="#5b2a12" stroke-width="12"/>${[0, 1, 2, 3, 4].map(i => { const t = (i + 1) / 6, x = 1180 + 240 * t, y = 140 + 2 * t * (1 - t) * 120; return `<g class="bell" style="transform-origin:${x}px ${y}px;animation-delay:${i * .2}s"><circle cx="${x}" cy="${y + 16}" r="14" fill="#e8b830" stroke="#9b7410" stroke-width="2"/><circle cx="${x}" cy="${y + 24}" r="3" fill="#5b3a12"/></g>`; }).join('')}`);
    // боксове с елени
    for (let i = 0; i < 3; i++) {
      const x = 690 + i * 210;
      s += `<rect x="${x}" y="300" width="190" height="460" fill="#2a120c" stroke="#4a2414" stroke-width="6"/>`;
    }
    s += deer(785, 470, .95, 'Комета', false) + deer(1205, 470, .95, 'Снежко', false);
    s += hot('reindeer', 'Звездан', `<rect x="900" y="300" width="190" height="300" fill="transparent"/>${deer(995, 470, 1.05, 'Звездан', !!S.flags.fed)}`);
    for (let i = 0; i < 3; i++) { const x = 690 + i * 210; s += `<rect x="${x}" y="580" width="190" height="180" fill="#7a3a24" stroke="#4a2414" stroke-width="6"/><path d="M${x} 580l190 180M${x + 190} 580l-190 180" stroke="#4a2414" stroke-width="10"/>`; }
    // табло + сандък с храна
    s += hot('feed', 'Сандъкът с храна', `<rect x="260" y="612" width="230" height="140" rx="6" fill="#8b5a2e" stroke="#4a2a14" stroke-width="5"/><path d="M260 650h230M260 700h230" stroke="#4a2a14" stroke-width="3"/>
      <text x="375" y="690" font-size="26" text-anchor="middle" font-family="Lobster" fill="#f3d9a6">Храна</text>
      ${ok('feed') ? '' : `<rect x="345" y="700" width="60" height="38" rx="6" fill="#e9e2d0" stroke="#555" stroke-width="2"/><text x="375" y="726" font-size="18" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#333">0 0</text>`}`);
    s += hot('board', 'Черната дъска', `<rect x="1400" y="330" width="180" height="200" rx="6" fill="#1f2a24" stroke="#6e4726" stroke-width="10"/>
      <text x="1490" y="380" font-size="20" text-anchor="middle" font-family="Nunito" font-weight="800" fill="#e8f0e8">глави: ${G.feed.heads}</text><text x="1490" y="415" font-size="20" text-anchor="middle" font-family="Nunito" font-weight="800" fill="#e8f0e8">крака: ${G.feed.legs}</text>
      <text x="1490" y="465" font-size="34" text-anchor="middle" font-family="Lobster" fill="#ffd23f">елени = ?</text>`);
    // следи в снега
    const lit = !!S.flags.fed;
    s += hot('tracks', 'Следите на пода', `<rect x="640" y="772" width="400" height="122" rx="18" fill="${lit ? 'rgba(255,244,214,.55)' : 'rgba(0,0,0,.35)'}"/>
      ${lit ? G.tracks.grid.map((v, i) => `<text x="${700 + (i % 4) * 92}" y="${797 + Math.floor(i / 4) * 27}" font-size="23" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#5b3a1e">${v}</text>`).join('') :
      `<text x="840" y="840" font-size="22" text-anchor="middle" font-family="Nunito" font-weight="800" fill="rgba(255,255,255,.4)">твърде тъмно е…</text>`}
      ${lit ? '' : [0, 1, 2, 3, 4].map(i => `<g fill="rgba(0,0,0,.4)"><ellipse cx="${680 + i * 80}" cy="${878 - (i % 2) * 8}" rx="7" ry="11"/><ellipse cx="${694 + i * 80}" cy="${878 - (i % 2) * 8}" rx="7" ry="11"/></g>`).join('')}`);
    // порта
    s += hot('gate', 'Голямата порта', `<rect x="1420" y="560" width="170" height="200" fill="${ok('gate') ? '#0a1030' : '#7a3a24'}" stroke="#4a2414" stroke-width="8"/>
      ${ok('gate') ? `<text x="1505" y="680" font-size="40" fill="#ffd23f" text-anchor="middle" font-family="Lobster">→</text>` : `<path d="M1420 560l170 200M1590 560l-170 200" stroke="#4a2414" stroke-width="12"/><rect x="1470" y="630" width="70" height="56" rx="8" fill="#e9e2d0" stroke="#555" stroke-width="3"/><path d="M1505 640v36M1490 655l15-15 15 15" stroke="#333" stroke-width="5" fill="none" stroke-linecap="round"/>`}`);
    // захарни бастунчета (скрити)
    G.cipher.canes.forEach(p => { const [x, y, r] = CANE_POS[p]; s += `<g class="cane ${S.canes.includes(p) ? 'marked' : ''}" data-cane="${p}">${cane(x, y, r, .55)}</g>`; });
    
    if (ok('loft')) s += check(470, 240);
    if (ok('feed')) s += check(490, 615);
    if (ok('gate')) s += check(1505, 560);
    if (S.flags.fed) s += check(1080, 320);
    return s;
  }

  /* ====== СТАЯ 3: ПЛОЩАДКАТА НА ШЕЙНАТА ====== */
  function room3(G, S) {
    const ok = id => !!S.solved[id];
    let s = DEFS + `<rect width="1600" height="900" fill="url(#night)"/>`;
    for (let i = 0; i < 90; i++) s += `<circle class="tw" cx="${(i * 173) % 1600}" cy="${(i * 97) % 520}" r="${1 + (i % 3) * .7}" fill="#fff" style="animation-delay:${(i % 9) * .4}s"/>`;
    s += `<path class="aurora" d="M0 220q200-120 400-40t400-20t400 30t400-60v80q-200 60-400 30t-400 20t-400-30t-400 40z" fill="#3dff9a" opacity=".18" filter="url(#soft)"/><path class="aurora a2" d="M0 300q300-90 600-20t500 0t500-40v60q-250 50-500 20t-500 10t-600 30z" fill="#ff7ae0" opacity=".12" filter="url(#soft)"/>`;
    s += `<circle cx="1320" cy="170" r="90" fill="url(#moonG)"/><circle cx="1290" cy="150" r="14" fill="#e3d6a6" opacity=".6"/><circle cx="1350" cy="200" r="10" fill="#e3d6a6" opacity=".6"/>`;
    s += `<path d="M0 640q160-60 320-20t320 0t320-30t320 20t320-10V900H0z" fill="#1d2f6b"/>`;
    for (let i = 0; i < 12; i++) { const x = 40 + i * 135, h = 40 + (i * 37) % 50; s += `<path d="M${x} 640v-${h}l30-24 30 24v${h}z" fill="#141f45"/><rect x="${x + 22}" y="${640 - h + 14}" width="14" height="14" fill="#ffd27a" opacity="${i % 3 ? .9 : .4}"/>`; }
    s += `<path d="M0 700q200-40 400-10t400 0t400-20t400 10V900H0z" fill="url(#snowG)"/>`;
    s += snowfall(0, 0, 1600, 900, 70, 'sclip3');
    // елха с вълшебния квадрат
    s += hot('tree', 'Голямата елха', (() => {
      let t = `<rect x="235" y="720" width="50" height="50" fill="#5b3a1e"/>`;
      t += `<path d="M260 120L460 420Q260 450 60 420Z" fill="url(#pine)" stroke="#0e3a1f" stroke-width="3"/><path d="M260 250L490 560Q260 600 30 560Z" fill="url(#pine)" stroke="#0e3a1f" stroke-width="3"/><path d="M260 400L520 730Q260 770 0 730Z" fill="url(#pine)" stroke="#0e3a1f" stroke-width="3"/>`;
      const g = S.magic || [];
      const pos = [[180, 360], [260, 340], [340, 360], [150, 510], [260, 500], [370, 510], [120, 670], [260, 660], [400, 670]];
      pos.forEach(([x, y], i) => { const v = G.magic.given.includes(i) ? G.magic.sol[i] : g[i]; t += ball(x, y, 26, G.magic.given.includes(i) ? '#ffd23f' : (v ? '#4ab8ff' : '#e0e6f0')) + `<text x="${x}" y="${y + 9}" font-size="26" text-anchor="middle" font-family="Nunito" font-weight="900" fill="#1a1a2a">${v || '?'}</text>`; });
      t += `<path class="star ${ok('tree') ? 'lit' : ''}" d="M260 70l12 28 30 3-23 19 7 30-26-16-26 16 7-30-23-19 30-3z" fill="${ok('tree') ? '#4ab8ff' : '#8a8f9c'}" stroke="#fff" stroke-width="2"/>`;
      return t;
    })());
    // шейната
    s += `<ellipse cx="830" cy="770" rx="360" ry="30" fill="rgba(0,0,0,.25)"/>`;
    s += hot('sack', 'Чувалът с подаръци', `<path d="M860 420q-40-120 70-150q110 20 70 150z" fill="#8b6a3e" stroke="#5b4020" stroke-width="4"/><path d="M905 285q25-14 50 0" stroke="#d8b04a" stroke-width="8" fill="none"/>
      <rect x="880" y="330" width="44" height="44" fill="#e0283a"/><rect x="896" y="330" width="12" height="44" fill="#ffd23f"/><rect x="950" y="345" width="40" height="38" fill="#2fa35b"/><rect x="950" y="358" width="40" height="10" fill="#fff"/>
      ${ok('sack') ? '' : padlock(930, 400, 1.1)}`);
    s += hot('panel', 'Таблото на шейната', `<path d="M560 450h560q40 0 40 40v120q0 60-60 80H640q-80-10-100-90z" fill="url(#sleighG)" stroke="#5e0f17" stroke-width="5"/>
      <path d="M560 450q-60-10-70-80q-4-40 30-46" fill="none" stroke="#d8b04a" stroke-width="12" stroke-linecap="round"/>
      <path d="M580 470h560" stroke="#d8b04a" stroke-width="8"/><path d="M620 620q100 30 480 0" stroke="#d8b04a" stroke-width="6" fill="none"/>
      <path d="M520 740h660q50 0 60-40" fill="none" stroke="#c9ced8" stroke-width="12" stroke-linecap="round"/><path d="M640 690v50M1060 690v50" stroke="#c9ced8" stroke-width="10"/>
      <rect x="680" y="500" width="300" height="100" rx="14" fill="#1a1d2e" stroke="#d8b04a" stroke-width="5"/>
      ${['red', 'green', 'blue'].map((c, i) => `<path d="M${740 + i * 90} 520l18 20-18 30-18-30z" fill="${S.items.includes('cr_' + c) ? CRYST[c].hex : '#2c3048'}" stroke="#555a7a" stroke-width="2" ${S.items.includes('cr_' + c) ? 'filter="url(#glowF)"' : ''}/>`).join('')}
      <rect x="760" y="575" width="140" height="18" rx="4" fill="#0e1020"/><circle cx="1010" cy="550" r="16" fill="${S.items.includes('key') ? '#ffd23f' : '#333'}" stroke="#d8b04a" stroke-width="3"/>`);
    // везна
    s += hot('scale', 'Везната', `<rect x="1300" y="560" width="16" height="170" fill="#b89a5a"/><rect x="1250" y="720" width="116" height="20" rx="6" fill="#8a7040"/>
      <g class="beam"><rect x="1190" y="552" width="236" height="10" rx="4" fill="#d8b04a"/><path d="M1200 562l-26 70h60zM1416 562l-26 70h60z" fill="none" stroke="#999" stroke-width="2"/>
      <ellipse cx="1200" cy="634" rx="40" ry="8" fill="#d8b04a"/><ellipse cx="1416" cy="634" rx="40" ry="8" fill="#d8b04a"/>
      <circle cx="1186" cy="618" r="13" fill="#8b5a2e"/><circle cx="1212" cy="618" r="13" fill="#8b5a2e"/><circle cx="1400" cy="620" r="11" fill="#e0283a"/><circle cx="1424" cy="620" r="11" fill="#2f7be6"/><circle cx="1412" cy="600" r="11" fill="#ffd23f"/></g>`);
    if (ok('tree')) s += check(330, 100);
    if (ok('sack')) s += check(1000, 300);
    return s;
  }

  /* ====== ИКОНИ НА ПРЕДМЕТИТЕ ====== */
  const ICONS = {
    uv: `<svg viewBox="0 0 64 64"><rect x="10" y="26" width="34" height="14" rx="4" fill="#444"/><path d="M44 22l12-6v34l-12-6z" fill="#666"/><circle cx="20" cy="33" r="3" fill="#b06bff"/><path d="M58 20l4-4M58 46l4 4M58 33h5" stroke="#c98bff" stroke-width="3"/></svg>`,
    mirror: `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="24" rx="16" ry="20" fill="#cfe9ff" stroke="#d8b04a" stroke-width="4"/><path d="M24 16q4-6 10-6" stroke="#fff" stroke-width="3" fill="none"/><rect x="29" y="44" width="6" height="16" rx="2" fill="#d8b04a"/></svg>`,
    disk: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#c9a66b" stroke="#6b3d1f" stroke-width="3"/><circle cx="32" cy="32" r="17" fill="#e9d6a8" stroke="#6b3d1f" stroke-width="2"/><text x="32" y="15" font-size="9" text-anchor="middle" font-weight="900" fill="#3b2410">А Б В</text><text x="32" y="36" font-size="9" text-anchor="middle" font-weight="900" fill="#3b2410">Г Д</text></svg>`,
    carrot: `<svg viewBox="0 0 64 64"><path d="M22 18l26 6-30 34q-6 2-4-4z" fill="#ff8a1c" stroke="#b85a00" stroke-width="2"/><path d="M40 20q4-12 14-14M42 22q10-6 18-2M38 18q-4-10 0-16" stroke="#2fa35b" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    key: `<svg viewBox="0 0 64 64"><circle cx="20" cy="32" r="12" fill="none" stroke="#ffd23f" stroke-width="6"/><path d="M32 32h26M50 32v10M42 32v8" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/></svg>`,
    cr_red: c => `<svg viewBox="0 0 64 64"><path d="M32 4l18 18-18 38-18-38z" fill="#ff4a5a" stroke="#fff" stroke-width="2"/><path d="M14 22h36M32 4v56" stroke="rgba(255,255,255,.4)" stroke-width="2"/><text x="32" y="38" font-size="20" text-anchor="middle" font-weight="900" fill="#fff" stroke="#600" stroke-width="1">${c}</text></svg>`,
  };
  ICONS.cr_green = c => ICONS.cr_red(c).replace('#ff4a5a', '#2fd07a').replace('#600', '#063');
  ICONS.cr_blue = c => ICONS.cr_red(c).replace('#ff4a5a', '#3d9bff').replace('#600', '#036');

  return { room1, room2, room3, ICONS, clockFace, sock, deer, colHex, tree };
})();
