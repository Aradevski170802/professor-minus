/* Мат·Галактика — състезателна математика за 4. клас.
   6 планети × 3 нива + финална битка. Задачите се генерират наново при всяко влизане. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const KEY = 'mat-galaktika-v1', PIN = '6789';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const S = Object.assign({ name: '', skin: 0, st: {}, sound: true, all: false }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let teacher = false, keyFn = null;

  /* ---------- звук ---------- */
  const AU = (() => {
    let ctx;
    const ac = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
    const tone = (f, t0, d, type = 'sine', v = .12, f2) => {
      const c = ac(); if (!c || !S.sound) return;
      const t = c.currentTime + t0, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05);
    };
    return {
      tap: () => tone(660, 0, .06, 'triangle', .07),
      ok: () => { tone(523, 0, .12, 'triangle'); tone(784, .08, .18, 'triangle'); },
      bad: () => tone(190, 0, .28, 'sawtooth', .06, 100),
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .1, .35, 'triangle', .1)),
      laser: () => { tone(1500, 0, .3, 'square', .05, 180); tone(90, .25, .4, 'sawtooth', .08, 40); },
      whoosh: () => tone(160, 0, .7, 'sine', .1, 1100),
    };
  })();

  /* ---------- звездно небе и частици ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let boost = 0;
  (() => {
    const c = $('#sky'), x = c.getContext('2d'); let W, H, st = [];
    const rs = () => { const d = devicePixelRatio || 1; W = c.width = innerWidth * d; H = c.height = innerHeight * d; st = Array.from({ length: 170 }, () => ({ x: Math.random() * W, y: Math.random() * H, z: Math.random() * .8 + .2 })); };
    rs(); addEventListener('resize', rs);
    const f = () => {
      const d = devicePixelRatio || 1; x.clearRect(0, 0, W, H); const sp = (.18 + boost * 14) * d; boost *= .965;
      for (const s of st) {
        s.y += sp * s.z; if (s.y > H) { s.y = -10; s.x = Math.random() * W; }
        x.globalAlpha = s.z; x.fillStyle = s.z > .85 ? '#ffe9a8' : '#cfe8ff';
        const r = s.z * 1.5 * d;
        if (boost > .05) x.fillRect(s.x, s.y, r, r + boost * 26 * s.z * d); else { x.beginPath(); x.arc(s.x, s.y, r, 0, 7); x.fill(); }
      }
      if (!still) requestAnimationFrame(f);
    };
    f();
  })();
  const FX = (() => {
    const c = $('#fx'), x = c.getContext('2d'); let P = [], run = false;
    const rs = () => { const d = devicePixelRatio || 1; c.width = innerWidth * d; c.height = innerHeight * d; }; rs(); addEventListener('resize', rs);
    const loop = () => {
      x.clearRect(0, 0, c.width, c.height); P = P.filter(p => p.l > 0);
      for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .99; p.l--; x.globalAlpha = Math.min(1, p.l / 30); x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s); }
      if (P.length) requestAnimationFrame(loop); else run = false;
    };
    const burst = (cx, cy, n = 32) => {
      if (still) return; const d = devicePixelRatio || 1;
      for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (2 + Math.random() * 6) * d; P.push({ x: cx * d, y: cy * d, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2 * d, g: .16 * d, l: 50 + Math.random() * 40, s: (3 + Math.random() * 4) * d, c: pick(['#3df5ff', '#ff4fd8', '#b6ff3d', '#ffc23d', '#ffffff']) }); }
      if (!run) { run = true; loop(); }
    };
    return {
      at: el => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 24); },
      rain: () => { for (let i = 0; i < 6; i++) setTimeout(() => burst(innerWidth * (.15 + Math.random() * .7), innerHeight * (.15 + Math.random() * .4), 40), i * 170); },
    };
  })();

  let tt;
  const toast = (m, bad) => { const t = $('#toast'); t.textContent = m; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, 2800); };
  const app = html => { $('#app').innerHTML = html; keyFn = null; scrollTo(0, 0); $('#toast').className = ''; };
  const overlay = (html, init) => { const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = `<div class="glass card">${html}</div>`; document.body.appendChild(o); if (init) init(o); return o; };
  addEventListener('keydown', e => {
    if (!keyFn || e.target.tagName === 'INPUT') return;
    if (/^[0-9]$/.test(e.key)) keyFn(e.key); else if (e.key === 'Backspace') keyFn('del'); else if (e.key === 'Enter') keyFn('enter'); else return;
    e.preventDefault();
  });

  /* ---------- данни ---------- */
  const PL = [
    { id: 'pyr', name: 'Пирамидон', sub: 'Числови пирамиди', col: '#3df5ff', dark: '#0a3d6e' },
    { id: 'tri', name: 'Триора', sub: 'Магически триъгълници', col: '#ff4fd8', dark: '#4e0d5c', ring: 1 },
    { id: 'bal', name: 'Балансия', sub: 'Космически везни', col: '#b6ff3d', dark: '#1f4d12' },
    { id: 'mat', name: 'Кибритус', sub: 'Огнени клечки', col: '#ff8a3d', dark: '#5e1a06', ring: 1 },
    { id: 'path', name: 'Лазерон', sub: 'Лазерни пътеки', col: '#ffd23d', dark: '#5e4205' },
    { id: 'cry', name: 'Шифра', sub: 'Звездни ребуси', col: '#a98bff', dark: '#241066', ring: 1 },
  ];
  const SKINS = [
    { n: 'Неон', a: '#3df5ff', b: '#1a6fff', need: 0 }, { n: 'Розова комета', a: '#ff4fd8', b: '#8a2be2', need: 6 },
    { n: 'Лайм', a: '#b6ff3d', b: '#139a6b', need: 15 }, { n: 'Златна', a: '#ffd23d', b: '#ff7a00', need: 27 },
    { n: 'Огнена', a: '#ff5a3d', b: '#b3001b', need: 40 }, { n: 'Адмиралска', a: '#ffffff', b: '#5b5bff', need: 52 },
  ];
  const RANKS = [[0, 'Кадет'], [8, 'Пилот'], [18, 'Навигатор'], [30, 'Капитан'], [42, 'Командир'], [54, 'Адмирал']];
  const total = () => Object.values(S.st).reduce((a, b) => a + b, 0);
  const rank = t => {
    let k = 0; RANKS.forEach((r, i) => { if (t >= r[0]) k = i; });
    const nx = RANKS[k + 1];
    return { n: RANKS[k][1], next: nx ? nx[0] : 0, nn: nx ? nx[1] : '', pct: nx ? Math.round((t - RANKS[k][0]) / (nx[0] - RANKS[k][0]) * 100) : 100 };
  };
  const planetDone = i => [0, 1, 2].every(j => S.st[i + '-' + j]);
  const planetOpen = i => S.all || i === 0 || planetDone(i - 1);
  const levelOpen = (i, j) => planetOpen(i) && (S.all || j === 0 || !!S.st[i + '-' + (j - 1)]);
  const bossOpen = () => S.all || PL.every((_, i) => planetDone(i));
  const starStr = n => n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '';

  /* ---------- рисунки ---------- */
  let uid = 0;
  function planetSVG(p, size = 120) {
    const id = 'pg' + (++uid);
    const ringBack = p.ring ? `<ellipse cx="60" cy="60" rx="57" ry="13" fill="none" stroke="${p.col}" stroke-opacity=".45" stroke-width="5" transform="rotate(-18 60 60)"/>` : '';
    const ringFront = p.ring ? `<path d="M3 60 A57 13 0 0 0 117 60" fill="none" stroke="${p.col}" stroke-width="5" transform="rotate(-18 60 60)"/>` : '';
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="pl" aria-hidden="true"><defs><radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".28" stop-color="${p.col}"/><stop offset="1" stop-color="${p.dark}"/></radialGradient></defs>
      <circle cx="60" cy="60" r="50" fill="${p.col}" opacity=".12"/>${ringBack}<circle cx="60" cy="60" r="38" fill="url(#${id})"/>
      <circle cx="72" cy="72" r="7" fill="${p.dark}" opacity=".35"/><circle cx="50" cy="80" r="4" fill="${p.dark}" opacity=".3"/><path d="M26 58 q34 -10 68 0" stroke="${p.dark}" stroke-opacity=".25" stroke-width="5" fill="none"/>${ringFront}</svg>`;
  }
  function blackHole(cls = 'pl boss', size = 120) {
    const id = 'bh' + (++uid);
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="${cls}" aria-hidden="true"><defs><radialGradient id="${id}"><stop offset=".45" stop-color="#000"/><stop offset=".62" stop-color="#3a1590"/><stop offset=".8" stop-color="#ff4fd8" stop-opacity=".55"/><stop offset="1" stop-color="#ff4fd8" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="60" cy="60" rx="56" ry="16" fill="none" stroke="#ff8a3d" stroke-opacity=".6" stroke-width="5"/><ellipse cx="60" cy="60" rx="44" ry="11" fill="none" stroke="#ffd23d" stroke-opacity=".6" stroke-width="3"/><circle cx="60" cy="60" r="44" fill="url(#${id})"/></svg>`;
  }
  function rocket(k = S.skin, w = 60) {
    const s = SKINS[k] || SKINS[0];
    return `<svg viewBox="0 0 60 100" width="${w}" height="${Math.round(w * 100 / 60)}" class="rocket" aria-hidden="true"><path d="M22 74 L30 98 L38 74z" fill="#ffc23d" class="flame"/><path d="M26 74 L30 88 L34 74z" fill="#fff"/>
      <path d="M30 4 C46 20 48 44 44 72 H16 C12 44 14 20 30 4z" fill="${s.a}"/><path d="M30 4 C38 14 41 26 42 40 H18 C19 26 22 14 30 4z" fill="#fff" opacity=".28"/>
      <circle cx="30" cy="38" r="8" fill="#0b1026" stroke="${s.b}" stroke-width="3"/><circle cx="27" cy="35" r="2.5" fill="#fff" opacity=".7"/>
      <path d="M16 50 L3 76 L16 71z M44 50 L57 76 L44 71z" fill="${s.b}"/><rect x="17" y="68" width="26" height="7" rx="3" fill="${s.b}"/></svg>`;
  }

  /* ---------- екран: начало ---------- */
  function intro() {
    app(`<section class="intro"><div class="introRocket">${rocket(S.skin, 84)}</div>
      <h1 class="logo">МАТ<span>·</span>ГАЛАКТИКА</h1><p class="tag">Състезателна математика · 4. клас</p>
      <div class="glass introCard">
        <p>Черната дупка е изсмукала енергията на галактиката! Само пилот, който <b>мисли като математик</b>, може да прелети през 6 планети, да разгадае тайните им и да я победи.</p>
        <ul class="feat">
          <li style="--c:#3df5ff">6 планети, всяка с различен вид състезателна задача</li>
          <li style="--c:#ff4fd8">Звезди, рангове и нови ракети в хангара</li>
          <li style="--c:#b6ff3d">Без часовник — мисли колкото ти трябва</li>
          <li style="--c:#ffc23d">Всеки път задачите са нови — играй пак за 3 звезди!</li>
        </ul>
        <form class="nameRow" id="nf"><input id="nameIn" maxlength="18" placeholder="Име на пилота" aria-label="Име на пилота" autocomplete="off"><button class="btn pink">Излитане!</button></form>
        ${S.name ? `<div class="cont"><button class="btn" id="cont">Продължи като ${esc(S.name)}</button></div>` : ''}
      </div></section>`);
    $('#nf').onsubmit = e => {
      e.preventDefault(); const n = $('#nameIn').value.trim();
      if (!n) { toast('Напиши името си, пилоте!', true); return; }
      if (S.name && n !== S.name) { S.st = {}; S.skin = 0; S.all = false; }
      S.name = n; save(); AU.whoosh(); boost = 1; map();
    };
    const c = $('#cont'); if (c) c.onclick = () => { AU.whoosh(); boost = 1; map(); };
  }

  /* ---------- екран: галактика ---------- */
  function map() {
    const tot = total(), rk = rank(tot);
    let cur = PL.findIndex((_, i) => !planetDone(i)); if (cur < 0) cur = 6;
    const node = (i, j) => { const s = S.st[i + '-' + j] || 0, ok = levelOpen(i, j); const nx = ok && !s && (j === 0 || S.st[i + '-' + (j - 1)]); return `<button class="node ${s ? 'done' : ''} ${nx ? 'next' : ''}" data-i="${i}" data-j="${j}" ${ok ? '' : 'disabled'} aria-label="Ниво ${j + 1}"><span>${j + 1}</span><small>${starStr(s)}</small></button>`; };
    const bs = S.st.boss || 0;
    app(`<header class="top"><div class="logo sm">МАТ<span>·</span>ГАЛАКТИКА</div>
      <div class="pilot glass"><b>${esc(S.name)}</b><span class="chip">${rk.n}</span><span class="tot">★ ${tot}</span></div>
      <div class="tbtn"><button class="btn ghost sm" id="bH">Хангар</button><button class="btn ghost sm" id="bS">Звук: ${S.sound ? 'да' : 'не'}</button><button class="btn ghost sm" id="bT">Учител</button></div></header>
      <div class="rankbar glass"><div>Ранг: <b>${rk.n}</b></div><div class="bar"><i style="width:${rk.pct}%"></i></div><div class="small">${rk.next ? `още ${rk.next - tot} ★ до „${rk.nn}“` : 'Най-високият ранг!'}</div></div>
      <div class="planets">${PL.map((p, i) => `<article class="pcard glass ${planetOpen(i) ? '' : 'locked'}" style="--pc:${p.col}" id="pc${i}">
          <div class="pimg">${planetSVG(p)}${cur === i ? `<div class="ship">${rocket(S.skin, 34)}</div>` : ''}</div>
          <div class="pinfo"><div class="pnum">Планета ${i + 1}</div><h3>${p.name}</h3><p>${p.sub}</p><div class="nodes">${[0, 1, 2].map(j => node(i, j)).join('')}</div>
          ${planetOpen(i) ? '' : '<div class="lockMsg">Реши трите нива на предишната планета, за да долетиш тук.</div>'}</div></article>`).join('')}
        <article class="pcard glass ${bossOpen() ? '' : 'locked'}" style="--pc:#ff4fd8" id="pc6">
          <div class="pimg">${blackHole()}${cur === 6 ? `<div class="ship">${rocket(S.skin, 34)}</div>` : ''}</div>
          <div class="pinfo"><div class="pnum">Финал</div><h3>Черната дупка</h3><p>6 олимпиадни задачи. Всеки верен отговор е лазерен удар!</p>
          <button class="btn pink bossBtn" id="bB" ${bossOpen() ? '' : 'disabled'}>${bs ? `Битка отново · ${starStr(bs)}` : 'Към битката!'}</button>
          ${bossOpen() ? '' : '<div class="lockMsg">Отключва се, когато минеш всички 6 планети.</div>'}</div></article></div>`);
    $$('.node').forEach(b => b.onclick = () => { AU.tap(); level(+b.dataset.i, +b.dataset.j); });
    $('#bB').onclick = () => { AU.whoosh(); boss(); };
    $('#bH').onclick = hangar;
    $('#bS').onclick = () => { S.sound = !S.sound; save(); $('#bS').textContent = 'Звук: ' + (S.sound ? 'да' : 'не'); AU.tap(); };
    $('#bT').onclick = teacherPanel;
    const f = $('#pc' + Math.min(cur, 6));
    if (f && cur > 0) setTimeout(() => f.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }), 150);
  }

  function hangar() {
    const tot = total();
    app(`<header class="lvlTop"><button class="back" id="bk" aria-label="Назад">←</button><div><div class="lvlPl">Хангар</div><div class="lvlN">Събирай звезди и отключвай нови ракети</div></div><div class="lvlStars">★ ${tot}</div></header>
      <div class="skins">${SKINS.map((s, k) => `<button class="glass skin ${S.skin === k ? 'cur' : ''} ${tot < s.need ? 'lk' : ''}" data-k="${k}">${rocket(k, 60)}<b>${s.n}</b><span class="small">${tot < s.need ? `нужни ★ ${s.need}` : S.skin === k ? 'избрана' : 'избери'}</span></button>`).join('')}</div>`);
    $('#bk').onclick = map;
    $$('.skin').forEach(b => b.onclick = () => { const k = +b.dataset.k; if (tot < SKINS[k].need) { toast(`Трябват ти ${SKINS[k].need} звезди.`, true); return; } S.skin = k; save(); AU.ok(); hangar(); });
  }

  /* ---------- общ екран за ниво ---------- */
  const PZ = {};
  let M = null;
  function level(i, j) {
    const p = PL[i], key = i + '-' + j, st = { hints: 0, wrong: 0, done: false };
    const stars = () => Math.max(1, 3 - (st.hints ? 1 : 0) - (st.wrong >= 2 ? 1 : 0));
    app(`<section class="lvl" style="--pc:${p.col}"><header class="lvlTop"><button class="back" id="bk" aria-label="Към галактиката">←</button>
      <div><div class="lvlPl">${p.name}</div><div class="lvlN">${p.sub} · ниво ${j + 1} от 3</div></div><div class="lvlStars" id="ls"></div></header>
      <div class="glass task"><p id="taskT"></p></div><div id="stage"></div>
      <div class="ctrl" id="ctrl"><button class="btn ghost" id="bHint">Подсказка</button></div><div id="pad"></div></section>`);
    const drawStars = () => { const n = stars(); $('#ls').innerHTML = [0, 1, 2].map(k => `<span class="${k < n ? '' : 'off'}">★</span>`).join(''); };
    drawStars();
    const C = {
      stage: $('#stage'), padEl: $('#pad'), lv: j,
      task: h => { $('#taskT').innerHTML = h; },
      wrong: m => { if (st.done) return; st.wrong++; drawStars(); AU.bad(); const s = $('#stage'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); toast(m, true); },
      win: () => {
        if (st.done) return; st.done = true; keyFn = null;
        const n = stars(), old = S.st[key] || 0, pDoneBefore = planetDone(i);
        S.st[key] = Math.max(old, n); save(); AU.win(); FX.rain();
        const last = j === 2, newPlanet = last && !pDoneBefore;
        setTimeout(() => overlay(`<h2>${last ? 'Планетата е спасена!' : 'Нивото е минато!'}</h2><div class="bigStars">${[0, 1, 2].map(k => `<span class="${k < n ? 'on' : ''}">★</span>`).join('')}</div>
          <p>${n === 3 ? 'Перфектно! Истински математик!' : n === 2 ? 'Много добре! Опитай пак за 3 звезди.' : 'Справи се! Можеш да играеш пак — задачата ще е нова.'}</p>
          ${newPlanet && i < 5 ? `<p class="small">Отключи планета <b>${PL[i + 1].name}</b>!</p>` : ''}${newPlanet && i === 5 ? '<p class="small">Пътят към <b>Черната дупка</b> е отворен!</p>' : ''}
          <div class="row"><button class="btn ghost" id="oMap">Галактика</button><button class="btn ghost" id="oAgain">Пак</button>${last ? '' : '<button class="btn" id="oNext">Следващо ниво →</button>'}</div>`, o => {
          const go = f => () => { o.remove(); f(); };
          $('#oMap', o).onclick = go(() => { if (newPlanet) { AU.whoosh(); boost = 1; } map(); });
          $('#oAgain', o).onclick = go(() => level(i, j));
          const nx = $('#oNext', o); if (nx) nx.onclick = go(() => level(i, j + 1));
        }), 650);
      },
      pad: (fn, keys) => {
        C.padEl.innerHTML = `<div class="pad">${(keys || [...'1234567890']).map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}<button class="key del" data-k="del" aria-label="Изтрий">⌫</button></div>`;
        $$('.key', C.padEl).forEach(b => b.onclick = () => { AU.tap(); fn(b.dataset.k); });
      },
      btn: (label, fn, cls = 'ghost') => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; $('#ctrl').appendChild(b); return b; },
      ok: el => { AU.ok(); if (el) FX.at(el); },
    };
    M = PZ[p.id](j, C);
    if (M.check) C.btn('Провери', () => M.check(), '');
    if (teacher) C.btn('Отговор (учител)', () => M.solve(), 'ghost');
    keyFn = k => { if (k === 'enter') { if (M.check) M.check(); } else if (M.key) M.key(k); };
    $('#bHint').onclick = () => { if (st.done) return; if (M.hint()) { st.hints++; drawStars(); AU.tap(); } };
    $('#bk').onclick = () => { AU.tap(); map(); };
    window.MG.M = M;
  }

  /* ========== 1. ЧИСЛОВИ ПИРАМИДИ ========== */
  PZ.pyr = (lv, C) => {
    const R = lv === 0 ? 3 : 4, nh = [2, 4, 6][lv], maxB = [9, 12, 15][lv];
    let v, hid;
    const ex = (r, i) => r >= 0 && r < R && i >= 0 && i < R - r;
    const solvable = () => {
      const kn = new Set(); v.forEach((row, r) => row.forEach((_, i) => { if (!hid.has(r + ',' + i)) kn.add(r + ',' + i); }));
      const K = (r, i) => kn.has(r + ',' + i);
      let ch = true;
      while (ch) {
        ch = false;
        for (const k of hid) {
          if (kn.has(k)) continue; const [r, i] = k.split(',').map(Number);
          if ((r > 0 && K(r - 1, i) && K(r - 1, i + 1)) || (ex(r + 1, i) && K(r + 1, i) && K(r, i + 1)) || (ex(r + 1, i - 1) && K(r + 1, i - 1) && K(r, i - 1))) { kn.add(k); ch = true; }
        }
      }
      return [...hid].every(k => kn.has(k));
    };
    for (let t = 0; t < 3000; t++) {
      const b = Array.from({ length: R }, () => rnd(lv === 2 ? 2 : 1, maxB));
      v = [b]; for (let r = 1; r < R; r++) v.push(v[r - 1].slice(0, -1).map((x, i) => x + v[r - 1][i + 1]));
      const cells = []; v.forEach((row, r) => row.forEach((_, i) => cells.push(r + ',' + i)));
      hid = new Set(shuffle(cells).slice(0, nh));
      if (lv >= 1 && !hid.has((R - 1) + ',0')) continue;
      if (lv === 2 && [...hid].filter(k => k.startsWith('0,')).length < 2) continue;
      if (lv === 1 && ![...hid].some(k => k.startsWith('0,'))) continue;
      if (solvable()) break;
      hid = new Set([(R - 1) + ',0']);
    }
    const V = k => { const [r, i] = k.split(',').map(Number); return v[r][i]; };
    const order = [...hid].sort((a, b) => b.split(',')[0] - a.split(',')[0] || a.split(',')[1] - b.split(',')[1]);
    const val = {}, fixed = new Set(); let bad = new Set(), sel = order[0];
    C.task(`Всяко число в пирамидата е <b>сбор на двете числа под него</b>. Попълни празните тухли. ${lv === 2 ? 'Внимавай — този път липсват и числа от най-долния ред!' : ''}`);
    const draw = () => {
      C.stage.innerHTML = `<div class="pyr">${v.map((_, k) => { const r = R - 1 - k; return `<div class="prow">${v[r].map((x, i) => { const kk = r + ',' + i; if (!hid.has(kk)) return `<div class="brick">${x}</div>`; if (fixed.has(kk)) return `<div class="brick hinted">${x}</div>`; return `<button class="brick in ${sel === kk ? 'sel' : ''} ${bad.has(kk) ? 'bad' : ''}" data-k="${kk}" aria-label="празна тухла">${val[kk] || ''}</button>`; }).join('')}</div>`; }).join('')}</div>`;
      $$('.brick.in', C.stage).forEach(b => b.onclick = () => { sel = b.dataset.k; AU.tap(); draw(); });
    };
    const open = () => order.filter(k => !fixed.has(k));
    const M = {
      key: d => { if (!sel || fixed.has(sel)) return; const cur = val[sel] || ''; val[sel] = d === 'del' ? cur.slice(0, -1) : (cur + d).replace(/^0+(?=\d)/, '').slice(0, 3); bad.delete(sel); draw(); },
      check: () => {
        const ks = open(); if (ks.some(k => !val[k])) { toast('Попълни всички празни тухли.'); return; }
        bad = new Set(ks.filter(k => +val[k] !== V(k))); draw();
        if (bad.size) C.wrong(bad.size === 1 ? 'Една тухла е грешна. Провери сметката!' : `${bad.size} тухли са грешни. Провери сметките!`); else C.win();
      },
      hint: () => {
        const ks = open().filter(k => +val[k] !== V(k)); if (!ks.length) { toast('Всичко изглежда наред — натисни „Провери“.'); return false; }
        const k = pick(ks); fixed.add(k); val[k] = String(V(k)); bad.delete(k); if (sel === k) sel = open()[0]; draw(); toast('Подсказка: открих една тухла.'); return true;
      },
      solve: () => { order.forEach(k => { val[k] = String(V(k)); }); fixed.clear(); M.check(); },
    };
    draw(); C.pad(M.key);
    return M;
  };

  /* ========== 2. МАГИЧЕСКИ ТРИЪГЪЛНИЦИ ========== */
  PZ.tri = (lv, C) => {
    const n = lv < 2 ? 6 : 9;
    const A = [200, 40], B = [48, 296], Q = [352, 296], G = [200, 211];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    let pos, sides;
    if (n === 6) { pos = [A, B, Q, lerp(A, B, .5), lerp(B, Q, .5), lerp(Q, A, .5)]; sides = [[0, 3, 1], [1, 4, 2], [2, 5, 0]]; }
    else { pos = [A, B, Q, lerp(A, B, 1 / 3), lerp(A, B, 2 / 3), lerp(B, Q, 1 / 3), lerp(B, Q, 2 / 3), lerp(Q, A, 1 / 3), lerp(Q, A, 2 / 3)]; sides = [[0, 3, 4, 1], [1, 5, 6, 2], [2, 7, 8, 0]]; }
    const all = [], a = new Array(n), used = new Array(n + 1).fill(false);
    const sumS = (arr, sd) => sd.reduce((t, k) => t + arr[k], 0);
    const rec = d => {
      if (d === n) { const s0 = sumS(a, sides[0]); if (s0 === sumS(a, sides[1]) && s0 === sumS(a, sides[2])) all.push(a.slice()); return; }
      for (let x = 1; x <= n; x++) if (!used[x]) { used[x] = true; a[d] = x; rec(d + 1); used[x] = false; }
    };
    rec(0);
    const have = new Set(all.map(s => sumS(s, sides[0])));
    const T = pick((lv === 0 ? [9, 12] : lv === 1 ? [10, 11] : [17, 19, 20, 21, 23]).filter(t => have.has(t)));
    const sols = all.filter(s => sumS(s, sides[0]) === T), sol = pick(sols);
    const val = new Array(n).fill(null), fixed = new Set();
    shuffle([0, 1, 2]).slice(0, lv === 0 ? 2 : 1).forEach(k => { val[k] = sol[k]; fixed.add(k); });
    let sel = val.findIndex(x => x == null);
    C.task(`Постави числата от <b>1 до ${n}</b> в кръгчетата така, че сборът по <b>всяка страна</b> на триъгълника да е <b>${T}</b>. Натисни кръгче, после число.`);
    const draw = () => {
      const lab = sides.map((sd, si) => {
        const full = sd.every(k => val[k] != null), any = sd.some(k => val[k] != null), s = sd.reduce((t, k) => t + (val[k] || 0), 0);
        const p = pos[sd[0]], q = pos[sd[sd.length - 1]], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const dx = m[0] - G[0], dy = m[1] - G[1], L = Math.hypot(dx, dy), off = si === 1 ? 44 : 50;
        return `<text class="sum ${full ? (s === T ? 'ok' : 'no') : ''}" x="${m[0] + dx / L * off}" y="${m[1] + dy / L * off}">${any ? s : '?'}</text>`;
      }).join('');
      C.stage.innerHTML = `<svg viewBox="-10 0 420 360" class="triSvg" role="img" aria-label="Магически триъгълник"><path class="edge" d="M${A} L${B} L${Q} Z"/>${lab}
        ${pos.map((p, k) => `<g class="cc ${val[k] != null ? 'has' : ''} ${fixed.has(k) ? 'fx' : ''} ${sel === k ? 'sel' : ''}" data-k="${k}"><circle cx="${p[0]}" cy="${p[1]}" r="27"/><text x="${p[0]}" y="${p[1]}">${val[k] ?? ''}</text></g>`).join('')}</svg>`;
      $$('.cc', C.stage).forEach(g => g.onclick = () => { const k = +g.dataset.k; if (fixed.has(k)) return; AU.tap(); if (sel === k && val[k] != null) val[k] = null; sel = k; draw(); });
      const rest = [...Array(n)].map((_, i) => i + 1).filter(x => !val.includes(x));
      C.padEl.innerHTML = `<div class="tray">${rest.map(x => `<button class="tok" data-x="${x}">${x}</button>`).join('')}<button class="tok clr" data-x="del" aria-label="Махни числото">⌫</button></div>`;
      $$('.tok', C.padEl).forEach(b => b.onclick = () => { AU.tap(); M.key(b.dataset.x); });
    };
    const after = () => {
      draw();
      if (val.every(x => x != null)) {
        if (sides.every(sd => sumS(val, sd) === T)) C.win();
        else C.wrong(`Не всички страни имат сбор ${T}. Размести числата!`);
      }
    };
    const M = {
      key: d => {
        if (sel < 0 || sel == null || fixed.has(sel)) { sel = val.findIndex((x, k) => x == null && !fixed.has(k)); if (sel < 0) return; }
        if (d === 'del') { val[sel] = null; draw(); return; }
        const x = +d; if (!x || x > n || val.includes(x)) return;
        val[sel] = x; const nx = val.findIndex((y, k) => y == null && !fixed.has(k)); sel = nx; after();
      },
      hint: () => {
        const ok = sols.filter(s => [...fixed].every(k => s[k] === val[k])); const s = ok[0] || sol;
        const cand = [0, 1, 2, ...Array(n).keys()].filter(k => !fixed.has(k) && val[k] !== s[k]);
        if (!cand.length) return false;
        const k = cand[0], other = val.indexOf(s[k]); if (other >= 0 && !fixed.has(other)) val[other] = null;
        val[k] = s[k]; fixed.add(k); if (sel === k) sel = val.findIndex((y, kk) => y == null && !fixed.has(kk));
        toast('Подсказка: поставих едно число на мястото му.'); after(); return true;
      },
      solve: () => { const s = sols.filter(x => [...fixed].every(k => x[k] === val[k]))[0] || sol; s.forEach((x, k) => { val[k] = x; }); after(); },
    };
    draw();
    return M;
  };

  /* ========== 3. КОСМИЧЕСКИ ВЕЗНИ ========== */
  PZ.bal = (lv, C) => {
    const N1 = ['триъгълник', 'кръг', 'квадрат'], N2 = ['триъгълника', 'кръга', 'квадрата'];
    const [a, b, c] = shuffle([0, 1, 2]);
    let sc, ans, hint;
    if (lv === 0) {
      const A = rnd(2, 9), Bv = rnd(2, 12);
      sc = [{ L: [a, a], R: 2 * A }, { L: [a, b], R: A + Bv }, { L: [b, b, a], q: 1 }]; ans = 2 * Bv + A;
      hint = `Виж първите везни: два ${N2[a]} тежат ${2 * A} кг. Значи един ${N1[a]} тежи наполовина. После от вторите везни ще разбереш колко тежи ${N1[b]}.`;
    } else if (lv === 1) {
      const A = rnd(2, 7), Bv = rnd(2, 9), Cv = rnd(2, 9);
      sc = [{ L: [a, a, a], R: 3 * A }, { L: [a, b, b], R: A + 2 * Bv }, { L: [b, c], R: Bv + Cv }, { L: [a, b, c], q: 1 }]; ans = A + Bv + Cv;
      hint = `Три ${N2[a]} тежат ${3 * A} кг — значи един тежи ${3 * A} : 3. На вторите везни махни ${N1[a]} и ще видиш колко тежат два ${N2[b]}.`;
    } else {
      const A = rnd(2, 6);
      sc = [{ L: [a, a], RS: [b] }, { L: [a, b], RS: [c] }, { L: [a, b, c], R: 6 * A }, { L: [b, c], q: 1 }]; ans = 5 * A;
      hint = `Един ${N1[b]} тежи колкото два ${N2[a]}, а един ${N1[c]} — колкото ${N1[a]} и ${N1[b]}, т.е. колкото три ${N2[a]}. Колко ${N2[a]} има тогава на третите везни?`;
    }
    const COL = ['#ff4fd8', '#3df5ff', '#b6ff3d'];
    const shape = (t, x, y, s = 28) => t === 0 ? `<path class="shp" style="color:${COL[0]}" d="M${x} ${y - s / 2} L${x + s / 2 + 2} ${y + s / 2} L${x - s / 2 - 2} ${y + s / 2}Z" fill="${COL[0]}"/>`
      : t === 1 ? `<circle class="shp" style="color:${COL[1]}" cx="${x}" cy="${y}" r="${s / 2}" fill="${COL[1]}"/>` : `<rect class="shp" style="color:${COL[2]}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="5" fill="${COL[2]}"/>`;
    const items = (list, px) => list.map((t, k) => { const row = Math.floor(k / 3), col = k % 3, m = Math.min(3, list.length - row * 3); return shape(t, px + (col - (m - 1) / 2) * 32, 102 - row * 30, 28); }).join('');
    const block = (txt, px, q) => `<rect x="${px - 30}" y="${84}" width="60" height="34" rx="8" fill="#141c48" stroke="${q ? '#ff4fd8' : '#ffc23d'}" stroke-width="2.5" class="${q ? 'qm' : ''}"/><text class="wt" x="${px}" y="101">${txt}</text>`;
    const scale = s => `<svg viewBox="0 0 320 160" role="img" aria-label="Везни"><path d="M135 152 L160 128 L185 152Z" fill="#2a3470"/><rect x="157" y="56" width="6" height="74" fill="#5a6ab0"/>
      <rect x="40" y="52" width="240" height="6" rx="3" fill="#8fa2ff"/><circle cx="160" cy="55" r="7" fill="#ffc23d"/>
      <path d="M80 58 L44 118 M80 58 L116 118 M240 58 L204 118 M240 58 L276 118" stroke="#5a6ab0" stroke-width="1.5"/>
      <path d="M36 118 Q80 136 124 118Z M196 118 Q240 136 284 118Z" fill="#8fa2ff"/>
      ${items(s.L, 80)}${s.q ? block('?', 240, 1) : s.RS ? items(s.RS, 240) : block(s.R + ' кг', 240)}</svg>`;
    let inp = '';
    C.task('Всички везни са в равновесие. Еднаквите фигури тежат еднакво. <b>Колко килограма тежи товарът на последните везни?</b>');
    C.stage.innerHTML = `<div class="scales">${sc.map(s => `<div class="scale ${s.q ? 'ask' : ''}">${scale(s)}</div>`).join('')}</div><div class="ansBox" id="ab"></div>`;
    const box = $('#ab', C.stage), show = () => { box.textContent = inp; box.classList.remove('bad'); };
    const M = {
      key: d => { inp = d === 'del' ? inp.slice(0, -1) : (inp + d).replace(/^0+(?=\d)/, '').slice(0, 3); show(); },
      check: () => { if (!inp) { toast('Въведи отговор.'); return; } if (+inp === ans) { C.ok(box); C.win(); } else { box.classList.add('bad'); C.wrong('Не е точно така. Започни от везните, на които има само една фигура.'); } },
      hint: () => { const h = $('.hintTxt', C.stage); if (h) return false; C.stage.insertAdjacentHTML('beforeend', `<div class="hintTxt">${hint}</div>`); return true; },
      solve: () => { inp = String(ans); show(); M.check(); },
    };
    C.pad(M.key);
    return M;
  };

  /* ========== 4. ОГНЕНИ КЛЕЧКИ ========== */
  PZ.mat = (lv, C) => {
    const SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
    const POS = []; [0, 2, 4].forEach(s => [...'abcdefg'].forEach(g => POS.push(s + g))); POS.push('1h', '1v');
    const enc = (a, op, b, c) => { const st = new Set(); [[0, a], [2, b], [4, c]].forEach(([s, d]) => [...SEG[d]].forEach(g => st.add(s + g))); st.add('1h'); if (op === '+') st.add('1v'); return st; };
    const dig = (st, s) => SEG.indexOf([...'abcdefg'].filter(g => st.has(s + g)).join(''));
    const dec = st => { const a = dig(st, 0), b = dig(st, 2), c = dig(st, 4), h = st.has('1h'), v = st.has('1v'); const op = h && v ? '+' : h ? '-' : null; return a < 0 || b < 0 || c < 0 || !op ? null : { a, b, c, op }; };
    const truth = st => { const d = dec(st); return !!d && (d.op === '+' ? d.a + d.b === d.c : d.a - d.b === d.c); };
    const mv = (st, f, t) => { const s = new Set(st); s.delete(f); s.add(t); return s; };
    const movesOf = st => { const r = []; for (const f of POS) if (st.has(f)) for (const t of POS) if (!st.has(t)) r.push([f, t]); return r; };
    const req = lv === 2 ? 2 : 1;
    let F, sol;
    for (let t = 0; t < 5000 && !F; t++) {
      const op = Math.random() < .5 ? '+' : '-', a = rnd(0, 9), b = rnd(0, 9), c = op === '+' ? a + b : a - b;
      if (c < 0 || c > 9) continue;
      const T = enc(a, op, b, c);
      if (req === 1) {
        const cand = movesOf(T).map(m => ({ m, s: mv(T, ...m) })).filter(o => dec(o.s) && !truth(o.s) && (lv === 0 ? o.m[0][0] === o.m[1][0] : o.m[0][0] !== o.m[1][0]));
        if (!cand.length) continue;
        const o = pick(cand); F = o.s; sol = [[o.m[1], o.m[0]]];
      } else {
        const m1 = pick(movesOf(T)), s1 = mv(T, ...m1), m2 = pick(movesOf(s1)), s2 = mv(s1, ...m2);
        if (!dec(s2) || truth(s2) || movesOf(s2).some(m => truth(mv(s2, ...m)))) continue;
        F = s2; sol = [[m2[1], m2[0]], [m1[1], m1[0]]];
      }
    }
    let cur = new Set(F), sel = null, done = 0, hintP = new Set(), busy = false;
    const X = { 0: 12, 1: 96, 2: 178, 4: 340 };
    const line = p => {
      const s = +p[0], g = p[1], x = X[s], y = 10;
      if (s === 1) return g === 'h' ? [x, 65, x + 52, 65] : [x + 26, 39, x + 26, 91];
      return { a: [x + 6, y, x + 46, y], b: [x + 52, y + 6, x + 52, y + 49], c: [x + 52, y + 61, x + 52, y + 104], d: [x + 6, y + 110, x + 46, y + 110], e: [x, y + 61, x, y + 104], f: [x, y + 6, x, y + 49], g: [x + 6, y + 55, x + 46, y + 55] }[g];
    };
    const stick = (p, on, cls = '') => { const [x1, y1, x2, y2] = p.length === 4 ? p : line(p); return `<g class="st ${on ? 'on' : 'off'} ${cls}" ${typeof p === 'string' ? `data-p="${p}"` : ''}><line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="ghost" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="wood" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle class="head" cx="${x1}" cy="${y1}" r="6"/></g>`; };
    C.task(`Уравнението от огнени клечки е <b>грешно</b>! Премести <b>${req === 1 ? 'една клечка' : 'две клечки'}</b>, за да стане вярно. Натисни клечка, после празно място. Можеш да местиш и клечките на знаците + и −.`);
    const draw = () => {
      C.stage.innerHTML = `<div class="status">Преместени: <span class="t">${done} от ${req}</span></div><svg viewBox="-12 -4 424 134" class="matSvg ${sel ? 'picking' : ''}" role="img" aria-label="Уравнение от клечки">
        ${POS.map(p => stick(p, cur.has(p), (sel === p ? 'sel ' : '') + (hintP.has(p) ? 'hint' : ''))).join('')}
        ${stick([258, 52, 310, 52], 1, 'fixed')}${stick([258, 78, 310, 78], 1, 'fixed')}</svg>`;
      $$('.st[data-p]', C.stage).forEach(g => g.onclick = () => tap(g.dataset.p));
    };
    const tap = p => {
      if (busy) return;
      if (cur.has(p)) { sel = sel === p ? null : p; AU.tap(); draw(); return; }
      if (!sel) { toast('Първо избери клечка, която да преместиш.'); return; }
      cur = mv(cur, sel, p); sel = null; done++; hintP.clear(); AU.tap(); draw();
      if (done >= req) {
        if (truth(cur)) { C.ok($('.matSvg', C.stage)); C.win(); }
        else { busy = true; C.wrong('Не е вярно. Връщам клечките — опитай пак!'); setTimeout(() => { busy = false; reset(); }, 900); }
      }
    };
    const reset = () => { cur = new Set(F); sel = null; done = 0; draw(); };
    C.btn('Отначало', () => { AU.tap(); hintP.clear(); reset(); });
    const M = {
      hint: () => { if (hintP.size) return false; reset(); hintP = new Set(sol[0]); draw(); toast('Светещите места подсказват първия ход.'); return true; },
      solve: () => { reset(); sol.forEach(([f, t]) => { sel = f; tap(t); }); },
    };
    draw();
    return M;
  };

  /* ========== 5. ЛАЗЕРНИ ПЪТЕКИ ========== */
  PZ.path = (lv, C) => {
    const n = lv === 2 ? 5 : 4, Z = 90;
    const ap = (v, c) => c.o === '+' ? v + c.k : c.o === '−' ? v - c.k : v * c.k;
    let G, S0, T, solP;
    for (let t = 0; t < 800; t++) {
      S0 = rnd(lv === 2 ? 1 : 2, 9); let muls = 0;
      G = [...Array(n)].map(() => [...Array(n)].map(() => { const r = Math.random(); if (lv > 0 && r < .2 && muls < n) { muls++; return { o: '×', k: rnd(2, 3) }; } return r < .62 ? { o: '+', k: rnd(1, 9) } : { o: '−', k: rnd(1, 9) }; }));
      const res = new Map();
      const dfs = (r, c, v, path) => {
        v = ap(v, G[r][c]); if (v < 0 || v > 200) return; path = path.concat([[r, c]]);
        if (r === n - 1 && c === n - 1) { const e = res.get(v) || []; e.push(path); res.set(v, e); return; }
        if (c < n - 1) dfs(r, c + 1, v, path); if (r < n - 1) dfs(r + 1, c, v, path);
      };
      dfs(0, 0, S0, []);
      const nv = [...res.values()].reduce((x, y) => x + y.length, 0);
      const uniq = [...res.entries()].filter(([v, ps]) => ps.length === 1 && v >= 5 && v <= 99);
      if (nv < (n === 4 ? 12 : 40) || uniq.length < 2) continue;
      const u = pick(uniq); T = u[0]; solP = u[1][0]; break;
    }
    let path = [];
    const value = () => path.reduce((v, [r, c]) => ap(v, G[r][c]), S0);
    C.task(`Ракетата тръгва от <b>СТАРТ</b> с енергия <b>${S0}</b>. Движи се само <b>надясно →</b> или <b>надолу ↓</b> до <b>ФИНАЛ</b>. Всяко поле променя енергията. Стигни с енергия <b>точно ${T}</b>! ${lv > 0 ? '(Знакът × умножава.)' : ''}`);
    const draw = () => {
      const last = path[path.length - 1], can = (r, c) => !path.length ? r === 0 && c === 0 : (r === last[0] && c === last[1] + 1) || (c === last[1] && r === last[0] + 1);
      const pts = path.map(([r, c]) => `${10 + c * Z + 40},${10 + r * Z + 40}`).join(' ');
      C.stage.innerHTML = `<div class="status">Енергия: <span class="t">${value()}</span> · цел: <span class="t">${T}</span></div>
        <svg viewBox="0 0 ${n * Z + 10} ${n * Z + 10}" class="gridSvg" role="img" aria-label="Лазерна мрежа">
        ${path.length > 1 ? `<polyline class="laser" points="${pts}"/>` : ''}
        ${G.map((row, r) => row.map((cl, c) => { const on = path.some(([a, b]) => a === r && b === c); return `<g class="cell ${cl.o === '+' ? 'plus' : cl.o === '−' ? 'minus' : 'mul'} ${on ? 'on' : ''} ${r === n - 1 && c === n - 1 ? 'end' : ''} ${!on && can(r, c) ? 'can' : ''}" data-r="${r}" data-c="${c}"><rect x="${10 + c * Z}" y="${10 + r * Z}" width="80" height="80" rx="16"/><text x="${10 + c * Z + 40}" y="${10 + r * Z + 42}">${cl.o}${cl.k}</text>${r === 0 && c === 0 ? `<text class="lbl" x="50" y="24">СТАРТ</text>` : ''}${r === n - 1 && c === n - 1 ? `<text class="lbl" x="${10 + c * Z + 40}" y="${10 + r * Z + 70}">ФИНАЛ</text>` : ''}</g>`; }).join('')).join('')}
        </svg>`;
      $$('.cell', C.stage).forEach(g => g.onclick = () => tap(+g.dataset.r, +g.dataset.c));
    };
    const tap = (r, c) => {
      const idx = path.findIndex(([a, b]) => a === r && b === c);
      if (idx >= 0) { path = path.slice(0, idx === path.length - 1 ? idx : idx + 1); AU.tap(); draw(); return; }
      const last = path[path.length - 1];
      if (!last) { if (r || c) { toast('Започни от полето СТАРТ (горе вляво).'); return; } }
      else if (!((r === last[0] && c === last[1] + 1) || (c === last[1] && r === last[0] + 1))) { toast('Само надясно → или надолу ↓ до съседно поле.'); return; }
      if (ap(value(), G[r][c]) < 0) { toast('Енергията не може да падне под 0!', true); return; }
      path.push([r, c]); AU.tap(); draw();
      if (r === n - 1 && c === n - 1) { const v = value(); if (v === T) { C.ok($('.gridSvg', C.stage)); C.win(); } else C.wrong(`Стигна с ${v}, а трябва ${T}. Пробвай друг път!`); }
    };
    C.btn('Изчисти пътя', () => { path = []; AU.tap(); draw(); });
    const M = {
      hint: () => { const k = n - 1; if (path.length >= k && path.slice(0, k).every(([a, b], i) => a === solP[i][0] && b === solP[i][1])) return false; path = solP.slice(0, k).map(x => x.slice()); draw(); toast(`Подсказка: първите ${k} полета от верния път.`); return true; },
      solve: () => { path = solP.slice(0, -1).map(x => x.slice()); const l = solP[solP.length - 1]; tap(l[0], l[1]); },
    };
    draw();
    return M;
  };

  /* ========== 6. ЗВЕЗДНИ РЕБУСИ ========== */
  PZ.cry = (lv, C) => {
    let rows, op, hid;
    const okNums = ds => {
      if (ds.some(s => s.length > 1 && s[0] === '0')) return false;
      const [x, y, z] = ds.map(Number); return op === '+' ? x + y === z : op === '−' ? x - y === z : x * y === z;
    };
    for (let t = 0; t < 4000; t++) {
      let a, b, h;
      if (lv === 0) { op = '+'; a = rnd(12, 98); b = rnd(12, 98); h = 3; }
      else if (lv === 1) { op = '+'; a = rnd(102, 899); b = rnd(102, 899); h = 4; }
      else if (Math.random() < .5) { op = '−'; a = rnd(300, 999); b = rnd(101, a - 100); h = 4; }
      else { op = '×'; a = rnd(102, 329); b = rnd(3, 9); h = 3; }
      const c = op === '+' ? a + b : op === '−' ? a - b : a * b;
      rows = [String(a), String(b), String(c)];
      const cells = []; rows.forEach((s, r) => [...s].forEach((_, i) => cells.push([r, i])));
      hid = shuffle(op === '×' ? cells.filter(([r]) => r !== 1) : cells).slice(0, h);
      if (new Set(hid.map(([r]) => r)).size < 2) continue;
      let cnt = 0;
      for (let m = 0; m < 10 ** h && cnt < 2; m++) { const ds = rows.map(s => [...s]); let x = m; hid.forEach(([r, i]) => { ds[r][i] = String(x % 10); x = Math.floor(x / 10); }); if (okNums(ds.map(d => d.join('')))) cnt++; }
      if (cnt === 1) break;
    }
    const W = Math.max(...rows.map(s => s.length)) + 1;
    const hk = hid.map(([r, i]) => r + ',' + i).sort();
    const isH = (r, i) => hk.includes(r + ',' + i), real = k => { const [r, i] = k.split(',').map(Number); return rows[r][i]; };
    const val = {}, fixed = new Set(); let bad = new Set(), sel = hk[0];
    C.task(`Всяка звезда <b>★</b> крие една цифра. Открий кои са, за да стане сметката вярна! Числата не започват с 0.`);
    const draw = () => {
      const cell = (r, i) => { const k = r + ',' + i; if (!isH(r, i)) return `<div class="c d">${rows[r][i]}</div>`; if (fixed.has(k)) return `<div class="c h hinted">${rows[r][i]}</div>`; return `<button class="c h ${val[k] ? 'has' : ''} ${sel === k ? 'sel' : ''} ${bad.has(k) ? 'bad' : ''}" data-k="${k}" aria-label="звезда">${val[k] || '★'}</button>`; };
      const line = r => { const s = rows[r], pad = W - s.length; return [...Array(W)].map((_, col) => col === 0 && r === 1 ? `<div class="c op">${op}</div>` : col < pad ? '<div class="c"></div>' : cell(r, col - pad)).join(''); };
      C.stage.innerHTML = `<div class="cry" style="grid-template-columns:repeat(${W}, auto)">${line(0)}${line(1)}<div class="ln" style="grid-column:1 / -1"></div>${line(2)}</div>`;
      $$('.h[data-k]', C.stage).forEach(b => b.onclick = () => { sel = b.dataset.k; AU.tap(); draw(); });
    };
    const open = () => hk.filter(k => !fixed.has(k));
    const M = {
      key: d => { if (!sel || fixed.has(sel)) return; if (d === 'del') { delete val[sel]; } else { val[sel] = d; const o = open(), i = o.indexOf(sel); sel = o.slice(i + 1).find(k => !val[k]) || o.find(k => !val[k]) || sel; } bad.clear(); draw(); },
      check: () => {
        const ks = open(); if (ks.some(k => !val[k])) { toast('Замени всички звезди с цифри.'); return; }
        bad = new Set(ks.filter(k => val[k] !== real(k))); draw();
        if (bad.size) C.wrong(bad.size === 1 ? 'Една цифра не е вярна.' : `${bad.size} цифри не са верни. Пресметни пак!`); else C.win();
      },
      hint: () => { const ks = open().filter(k => val[k] !== real(k)); if (!ks.length) return false; const k = ks[0]; fixed.add(k); if (sel === k) sel = open()[0]; bad.delete(k); draw(); toast('Подсказка: открих една цифра.'); return true; },
      solve: () => { hk.forEach(k => { val[k] = real(k); }); fixed.clear(); M.check(); },
    };
    draw(); C.pad(M.key);
    return M;
  };

  /* ========== ФИНАЛ: ЧЕРНАТА ДУПКА ========== */
  const BOSS = [
    { q: 'Петя замислила число. Умножила го по 3, прибавила 7 и получила 40. Кое число е замислила?', o: [9, 10, 11, 12, 13], a: 2, h: 'Върни се назад: преди да прибави 7, е имала 40 − 7. А преди да умножи по 3?' },
    { q: 'В двор има кокошки и зайци — общо 10 глави и 28 крака. Колко са зайците?', o: [3, 4, 5, 6, 7], a: 1, h: 'Ако всички 10 бяха кокошки, щеше да има 20 крака. Всеки заек добавя още 2 крака.' },
    { q: 'Сега Ани е на 7 години, а майка ѝ — на 33. След колко години майката ще бъде точно 3 пъти по-голяма от Ани?', o: [4, 5, 6, 7, 8], a: 2, h: 'Пробвай отговорите: след 4 години ще са на 11 и 37. Става ли 37 = 3 · 11?' },
    { q: 'Колко квадрата (малки и големи) има в мрежа 3 × 3 от квадратчета?', o: [9, 10, 12, 13, 14], a: 4, h: 'Преброй отделно: малки 1×1, средни 2×2 и един голям 3×3.' },
    { q: 'Кое е най-малкото число, по-голямо от 1, което при деление на 3, на 4 и на 5 дава остатък 1?', o: [13, 21, 41, 60, 61], a: 4, h: 'Числото минус 1 трябва да се дели на 3, на 4 и на 5 едновременно.' },
    { q: 'Сборът на три последователни числа е 48. Кое е най-голямото от тях?', o: [15, 16, 17, 18, 19], a: 2, h: 'Средното число е 48 : 3. Най-голямото е с 1 повече.' },
  ];
  function boss() {
    let k = 0, wrong = 0, hints = 0, busy = false;
    const N = BOSS.length;
    app(`<section class="lvl" style="--pc:#ff4fd8"><header class="lvlTop"><button class="back" id="bk" aria-label="Към галактиката">←</button><div><div class="lvlPl">Черната дупка</div><div class="lvlN">Финална битка · без бързане</div></div><div class="lvlStars" id="ls"></div></header>
      <div class="arena"><svg viewBox="0 0 300 200" class="bh" id="bh" aria-hidden="true"><defs><radialGradient id="bhg"><stop offset=".5" stop-color="#000"/><stop offset=".66" stop-color="#3a1590"/><stop offset=".82" stop-color="#ff4fd8" stop-opacity=".6"/><stop offset="1" stop-color="#ff4fd8" stop-opacity="0"/></radialGradient></defs>
        <g class="swirl"><ellipse cx="150" cy="100" rx="142" ry="38" fill="none" stroke="#ff8a3d" stroke-opacity=".55" stroke-width="6"/><ellipse cx="150" cy="100" rx="118" ry="28" fill="none" stroke="#ffd23d" stroke-opacity=".5" stroke-width="3"/></g>
        <circle cx="150" cy="100" r="88" fill="url(#bhg)"/><path d="M112 82 l26 10 M188 82 l-26 10" stroke="#ff3b5c" stroke-width="6" stroke-linecap="round"/><circle cx="127" cy="102" r="8" fill="#ff3b5c"/><circle cx="173" cy="102" r="8" fill="#ff3b5c"/><path d="M126 134 q24 -14 48 0" stroke="#ff3b5c" stroke-width="5" fill="none" stroke-linecap="round" id="mouth"/></svg>
        <div class="hp"><i id="hp" style="width:100%"></i></div><div class="beam" id="beam"></div>
        <div class="glass qcard" id="qc"></div><div class="bossShip">${rocket(S.skin, 46)}</div></div>
      <div class="ctrl"><button class="btn ghost" id="bHint">Подсказка</button>${teacher ? '<button class="btn ghost" id="bSol">Отговор (учител)</button>' : ''}</div></section>`);
    const stars = () => { const p = wrong + hints; return p <= 1 ? 3 : p <= 3 ? 2 : 1; };
    const drawStars = () => { const n = stars(); $('#ls').innerHTML = [0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">★</span>`).join(''); };
    const q = () => {
      const Q = BOSS[k];
      $('#qc').innerHTML = `<div class="qn">ЗАДАЧА ${k + 1} ОТ ${N}</div><div class="qt">${Q.q}</div><div class="opts">${Q.o.map((x, i) => `<button class="opt" data-i="${i}"><small>${'АБВГД'[i]}</small>${x}</button>`).join('')}</div>`;
      $$('.opt').forEach(b => b.onclick = () => answer(+b.dataset.i, b));
      busy = false;
    };
    const answer = (i, b) => {
      if (busy || b.classList.contains('no')) return;
      if (i !== BOSS[k].a) { wrong++; drawStars(); b.classList.add('no'); AU.bad(); toast('Черната дупка отби атаката! Помисли пак.', true); return; }
      busy = true; b.classList.add('yes'); AU.laser();
      const beam = $('#beam'), bh = $('#bh'); beam.classList.remove('fire'); bh.classList.remove('hit'); void beam.offsetWidth; beam.classList.add('fire'); bh.classList.add('hit');
      k++; $('#hp').style.width = (100 - k / N * 100) + '%'; FX.at(bh);
      if (k === 1) $('#mouth').setAttribute('d', 'M126 136 q24 0 48 0');
      if (k === 4) $('#mouth').setAttribute('d', 'M126 130 q24 14 48 0');
      if (k >= N) { setTimeout(win, 900); return; }
      setTimeout(q, 900);
    };
    const win = () => {
      const n = stars(); S.st.boss = Math.max(S.st.boss || 0, n); save(); AU.win(); FX.rain(); boost = 1;
      const tot = total(), rk = rank(tot);
      overlay(`<h2>Галактиката е спасена!</h2><div class="bigStars">${[0, 1, 2].map(i => `<span class="${i < n ? 'on' : ''}">★</span>`).join('')}</div>
        <div class="cert"><div class="ct">СЕРТИФИКАТ</div><h3>${esc(S.name)}</h3><div>Галактически шампион по математика</div><p class="small">Ранг: <b>${rk.n}</b> · звезди: <b>${tot}</b> от 57</p></div>
        <p class="small">Играй нивата пак за повече звезди — задачите всеки път са нови!</p><button class="btn" id="oMap">Към галактиката</button>`, o => { $('#oMap', o).onclick = () => { o.remove(); map(); }; });
    };
    $('#bk').onclick = map;
    $('#bHint').onclick = () => { if (k >= N || $('#qc .hintTxt')) return; hints++; drawStars(); $('#qc').insertAdjacentHTML('beforeend', `<div class="hintTxt">${BOSS[k].h}</div>`); };
    const sb = $('#bSol'); if (sb) sb.onclick = () => { if (!busy && k < N) answer(BOSS[k].a, $$('.opt')[BOSS[k].a]); };
    drawStars(); q();
  }

  /* ---------- учител ---------- */
  function teacherPanel() {
    let pin = '';
    overlay(`<h2>За учителя</h2><p class="small">Въведете ПИН</p><div class="pinBox" id="pb">····</div><div class="pad" id="pp"></div><div class="row" style="margin-top:12px"><button class="btn ghost" id="pc">Затвори</button></div>`, o => {
      const pp = $('#pp', o);
      pp.innerHTML = [...'1234567890'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('') + '<button class="key del" data-k="del">⌫</button>';
      $('#pc', o).onclick = () => o.remove();
      $$('.key', pp).forEach(b => b.onclick = () => {
        pin = b.dataset.k === 'del' ? pin.slice(0, -1) : (pin + b.dataset.k).slice(0, 4);
        $('#pb', o).textContent = '●'.repeat(pin.length) + '·'.repeat(4 - pin.length);
        if (pin.length === 4) { if (pin === PIN) { o.remove(); panel(); } else { pin = ''; toast('Грешен ПИН.', true); $('#pb', o).textContent = '····'; } }
      });
    });
    const panel = () => overlay(`<h2>За учителя</h2>
      <ul class="tlist"><li>Задачите на планетите се генерират наново всеки път. С режим „учител“ във всяко ниво се появява бутон <b>„Отговор“</b>.</li>
      <li>Звезди: 3 — без подсказка и с най-много 1 грешка; −1 за подсказка; −1 за 2+ грешки.</li>
      <li>Финал (отговори): 11 · 4 · 6 · 14 · 61 · 17</li></ul>
      <div class="row"><button class="btn ${teacher ? 'pink' : ''}" id="tM">Режим учител: ${teacher ? 'ВКЛ' : 'ИЗКЛ'}</button><button class="btn ghost" id="tA">${S.all ? 'Заключи планетите' : 'Отключи всичко'}</button><button class="btn ghost" id="tR">Нулирай прогреса</button><button class="btn ghost" id="tC">Затвори</button></div>`, o => {
      $('#tM', o).onclick = () => { teacher = !teacher; o.remove(); panel(); };
      $('#tA', o).onclick = () => { S.all = !S.all; save(); o.remove(); map(); };
      const r = $('#tR', o); r.onclick = () => { if (r.dataset.s) { S.st = {}; S.all = false; S.skin = 0; save(); o.remove(); map(); toast('Прогресът е нулиран.'); } else { r.dataset.s = 1; r.textContent = 'Сигурни ли сте? Натиснете пак'; } };
      $('#tC', o).onclick = () => { o.remove(); map(); };
    });
  }

  window.MG = { S, PL, level, map, boss, PZ };
  intro();
})();
