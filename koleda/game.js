'use strict';
/* Коледна мисия — двигател на играта */
(() => {
  const $ = s => document.querySelector(s);
  const KEY = 'koleda-mission-v1', DURATION = 45 * 60 * 1000, PIN = '6789';
  const ROOMS = ['Работилницата', 'Конюшнята', 'Шейната'];
  const STEPS = ['chest', 'door', 'clock', 'desk', 'jar', 'feed', 'fed', 'loft', 'gate', 'tree', 'sack', 'panel'];
  let G = null, S = null;
  const fresh = team => ({ team, start: Date.now(), room: 0, rooms: [0], solved: {}, items: [], flags: {}, hints: {}, wrong: {}, cool: {}, canes: [], magic: Array(9).fill(0), disk: 0, bonus: 0, end: 0, warned: false, over: false });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- звук ---------- */
  const AU = {
    ctx: null, sfx: true, music: true, master: null, mus: null, timer: null,
    init() {
      if (this.ctx) { this.ctx.resume?.(); return; }
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
      this.master = this.ctx.createGain(); this.master.gain.value = .9; this.master.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = .16; this.mus.connect(this.master);
      try { const m = localStorage.getItem(KEY + '-music'); if (m === '0') this.music = false; } catch (e) {}
      this.startMusic();
    },
    tone(f, d = .3, type = 'sine', v = .2, when = 0, dest) {
      if (!this.ctx) return; const t = this.ctx.currentTime + when;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + d);
      o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + d + .05);
    },
    bell(f, when = 0, v = .18, dest) { this.tone(f, 1.2, 'sine', v, when, dest); this.tone(f * 2.76, .5, 'sine', v * .35, when, dest); this.tone(f * 5.4, .25, 'sine', v * .15, when, dest); },
    noise(d = .2, v = .2, freq = 1200, when = 0) {
      if (!this.ctx) return; const t = this.ctx.currentTime + when, n = this.ctx.sampleRate * d;
      const b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = v; s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
    },
    play(k) {
      if (!this.ctx || !this.sfx) return;
      const T = {
        click: () => { this.tone(1400, .05, 'square', .05); this.noise(.04, .1, 3000); },
        open: () => { this.noise(.15, .35, 500); [784, 988, 1175, 1568].forEach((f, i) => this.bell(f, .12 + i * .1, .14)); },
        wrong: () => { this.tone(180, .35, 'sawtooth', .12); this.tone(140, .45, 'sawtooth', .1, .12); },
        item: () => { [1046, 1318, 1568, 2093].forEach((f, i) => this.bell(f, i * .07, .12)); },
        hint: () => { this.bell(880, 0, .12); this.bell(1320, .15, .1); },
        page: () => this.noise(.25, .25, 2500),
        door: () => { this.noise(.9, .25, 300); this.tone(90, .8, 'triangle', .15); },
        bells: () => { for (let i = 0; i < 8; i++) this.bell([1568, 1760, 2093][i % 3], i * .09, .1); },
        alarm: () => { for (let i = 0; i < 6; i++) this.tone(i % 2 ? 660 : 880, .18, 'square', .07, i * .2); },
        win: () => { const m = [523, 659, 784, 1046, 784, 1046, 1318]; m.forEach((f, i) => this.bell(f, i * .14, .16)); },
        munch: () => { for (let i = 0; i < 4; i++) this.noise(.06, .3, 900, i * .13); },
      };
      T[k]?.();
    },
    startMusic() {
      if (!this.ctx || this.timer) return;
      // „Звънчета“ (Jingle Bells, J. Pierpont, 1857 — свободно произведение), музикална кутия
      const E = 659.3, G5 = 784, C = 523.3, D = 587.3, F = 698.5, G4 = 392;
      const mel = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G5, 1], [C, 1.5], [D, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [E, 1], [D, 1], [D, 1], [E, 1], [D, 2], [G5, 2],
        [E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G5, 1], [C, 1.5], [D, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [G5, 1], [G5, 1], [F, 1], [D, 1], [C, 4], [0, 4]];
      const beat = .3; let len = 0; mel.forEach(n => len += n[1]);
      const sched = () => {
        if (this.music) {
          let t = 0;
          mel.forEach(([f, d]) => { if (f) this.bell(f, t * beat, .11, this.mus); t += d; });
          for (let b = 0; b < len; b += 2) this.tone([C / 2, G4 / 2][(b / 2) % 2], .5, 'triangle', .07, b * beat, this.mus);
        }
      };
      sched(); this.timer = setInterval(sched, len * beat * 1000);
    },
  };

  /* ---------- помощни ---------- */
  const has = id => S.items.includes(id);
  const give = id => { if (!has(id)) S.items.push(id); AU.play('item'); renderInv(); flashInv(id); };
  const take = id => { S.items = S.items.filter(x => x !== id); renderInv(); };
  const solve = id => { S.solved[id] = Date.now(); save(); renderTop(); };
  const toast = (msg, ms = 2600) => { const t = $('#toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms); };
  const ITEM_NAMES = { uv: 'UV фенерче', mirror: 'Огледалце', disk: 'Шифров диск', carrot: 'Морков', key: 'Ключ за запалване', cr_red: 'Червен кристал', cr_green: 'Зелен кристал', cr_blue: 'Син кристал' };
  const ITEM_DESC = {
    uv: 'Свети с лилава светлина. С него се виждат надписи с невидимо мастило.',
    mirror: 'Малко огледалце. Огледалният текст в него се чете правилно.',
    disk: 'Два кръга с азбуката. Вътрешният се върти. Използва се за разшифроване.',
    carrot: 'Хрупкав морков. Някой гладен би се зарадвал.',
    key: 'Златен ключ. Пише: „ШЕЙНА — ЗАПАЛВАНЕ“.',
    cr_red: 'Вълшебен кристал за шейната. Вътре блести цифра.', cr_green: 'Вълшебен кристал за шейната. Вътре блести цифра.', cr_blue: 'Вълшебен кристал за шейната. Вътре блести цифра.',
  };
  const icon = id => { const I = ART.ICONS[id]; return typeof I === 'function' ? I(G.final.digit[id.slice(3)]) : I; };

  /* ---------- катинари ---------- */
  function cooling(id) { const c = S.cool[id] || 0; return c > Date.now() ? Math.ceil((c - Date.now()) / 1000) : 0; }
  function attempt(id, val, ans, onOk) {
    const left = cooling(id);
    if (left) { toast(`Катинарът е замръзнал! Изчакайте още ${left} сек.`); return false; }
    if (String(val).toUpperCase() === String(ans).toUpperCase()) { AU.play('open'); onOk(); return true; }
    S.wrong[id] = (S.wrong[id] || 0) + 1;
    const n = S.wrong[id], wait = n < 3 ? 0 : Math.min(30, (n - 2) * 10);
    if (wait) S.cool[id] = Date.now() + wait * 1000;
    save(); AU.play('wrong');
    const lk = $('#mBody .lock'); if (lk) { lk.classList.remove('shake'); void lk.offsetWidth; lk.classList.add('shake'); }
    toast(wait ? `Грешно! Мразко замрази катинара за ${wait} сек.` : 'Грешно! Катинарът не поддава…');
    return false;
  }
  function digitLock(id, n, ans, onOk, label = 'Отвори') {
    const v = Array(n).fill(0);
    const html = `<div class="lock digits">${v.map((_, i) => `<div class="wheel" data-i="${i}"><button class="up" aria-label="нагоре">▲</button><div class="dg">0</div><button class="dn" aria-label="надолу">▼</button></div>`).join('')}</div><button class="go">${label}</button>`;
    return { html, bind(root) {
      const upd = () => root.querySelectorAll('.wheel').forEach((w, i) => w.querySelector('.dg').textContent = v[i]);
      root.querySelectorAll('.wheel').forEach((w, i) => {
        w.querySelector('.up').onclick = () => { v[i] = (v[i] + 1) % 10; AU.play('click'); upd(); };
        w.querySelector('.dn').onclick = () => { v[i] = (v[i] + 9) % 10; AU.play('click'); upd(); };
      });
      const keyH = e => { if (/^\d$/.test(e.key)) { v.shift(); v.push(+e.key); AU.play('click'); upd(); } else if (e.key === 'Enter') root.querySelector('.go').click(); };
      document.addEventListener('keydown', keyH); MODAL.cleanup.push(() => document.removeEventListener('keydown', keyH));
      root.querySelector('.go').onclick = () => attempt(id, v.join(''), ans, onOk);
    } };
  }
  function colorLock(id, n, ans, onOk) {
    const v = Array(n).fill(-1);
    const html = `<div class="lock colors">${v.map((_, i) => `<button class="cslot" data-i="${i}" aria-label="цвят ${i + 1}"></button>`).join('')}</div><p class="small">Натискайте кръгчетата, за да сменяте цвета.</p><button class="go">Отвори</button>`;
    return { html, bind(root) {
      root.querySelectorAll('.cslot').forEach((b, i) => b.onclick = () => { v[i] = (v[i] + 1) % COLORS.length; b.style.background = COLORS[v[i]].hex; b.title = COLORS[v[i]].n; AU.play('click'); });
      root.querySelector('.go').onclick = () => attempt(id, v.map(x => x < 0 ? '-' : COLORS[x].id).join(','), ans.join(','), onOk);
    } };
  }
  function letterLock(id, ans, onOk) {
    const n = ans.length;
    const html = `<div class="lock letters">${Array(n).fill(0).map((_, i) => `<input maxlength="1" data-i="${i}" autocomplete="off" autocapitalize="characters" aria-label="буква ${i + 1}">`).join('')}</div><p class="small">Думата има ${n} букви. Пишете на кирилица.</p><button class="go">Отвори</button>`;
    return { html, bind(root) {
      const ins = [...root.querySelectorAll('input')];
      ins.forEach((inp, i) => {
        inp.oninput = () => { inp.value = inp.value.toUpperCase().slice(-1); AU.play('click'); if (inp.value && ins[i + 1]) ins[i + 1].focus(); };
        inp.onkeydown = e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); if (e.key === 'Enter') root.querySelector('.go').click(); };
      });
      setTimeout(() => ins[0]?.focus({ preventScroll: true }), 50);
      root.querySelector('.go').onclick = () => attempt(id, ins.map(x => x.value || '-').join(''), ans, onOk);
    } };
  }
  function dirLock(id, ans, onOk) {
    let v = [];
    const A = { U: '↑', D: '↓', L: '←', R: '→' };
    const html = `<div class="lock dirs"><div class="seq">${Array(ans.length).fill('<span>·</span>').join('')}</div>
      <div class="pad"><button data-d="U">↑</button><button data-d="L">←</button><button data-d="R">→</button><button data-d="D">↓</button></div></div>
      <div class="row"><button class="ghost clr">Изчисти</button><button class="go">Отвори</button></div>`;
    return { html, bind(root) {
      const upd = () => root.querySelector('.seq').innerHTML = Array(ans.length).fill(0).map((_, i) => `<span class="${v[i] ? 'on' : ''}">${v[i] ? A[v[i]] : '·'}</span>`).join('');
      root.querySelectorAll('.pad button').forEach(b => b.onclick = () => { if (v.length < ans.length) { v.push(b.dataset.d); AU.play('click'); upd(); } });
      root.querySelector('.clr').onclick = () => { v = []; upd(); };
      const keyH = e => { const m = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R' }[e.key]; if (m && v.length < ans.length) { e.preventDefault(); v.push(m); AU.play('click'); upd(); } if (e.key === 'Backspace') { v.pop(); upd(); } };
      document.addEventListener('keydown', keyH); MODAL.cleanup.push(() => document.removeEventListener('keydown', keyH));
      root.querySelector('.go').onclick = () => { if (attempt(id, v.join(''), ans, onOk) === false) { v = []; upd(); } };
    } };
  }

  /* ---------- модален прозорец ---------- */
  const MODAL = {
    cleanup: [], cur: null,
    open(id, title, html, bind, opt = {}) {
      this.close(true);
      this.cur = id;
      const hints = HINTS[opt.hint || id];
      const used = S.hints[opt.hint || id] || 0;
      $('#mBody').innerHTML = `<h2>${title}</h2>${html}${hints && !S.solved[opt.hint || id] ? `<div class="hints">${hints.slice(0, used).map((h, i) => `<p class="hint"><b>Подсказка ${i + 1}:</b> ${h}</p>`).join('')}${used < hints.length ? `<button class="hintBtn ghost">Подсказка (${used + 1} от ${hints.length})</button>` : ''}</div>` : ''}`;
      $('#modal').hidden = false; $('#modal').classList.toggle('wide', !!opt.wide);
      const hb = $('#mBody .hintBtn');
      if (hb) hb.onclick = () => { S.hints[opt.hint || id] = used + 1; save(); AU.play('hint'); renderTop(); reopen(); };
      bind && bind($('#mBody'));
      AU.play('page');
    },
    close(silent) { this.cleanup.forEach(f => f()); this.cleanup = []; $('#modal').hidden = true; this.cur = null; if (!silent) render(); },
  };
  const reopen = () => { const id = MODAL.cur; if (id) OPEN[id](); };

  /* ---------- подсказки ---------- */
  const HINTS = {
    chest: ['Започнете от средата — за нея има точна подсказка. После вижте кои два цвята са до нея.', 'Останаха два цвята за двата края. Кой е вляво? А после проверете кой от съседите на средата не бива да е до последния цвят.'],
    door: ['Търсете число със 100-тици колкото може по-малки. Каква е най-малката цифра на стотиците, която става?', 'Сложете на десетиците и единиците най-големите възможни различни цифри (напр. 9 и 8) и вижте каква цифра остава за стотиците.'],
    clock: ['Колко часа са минали от сверяването до сега? Умножете ги по минутите, с които изостава на всеки час.', 'Извадете общото изоставане от истинския час. Часовникът е със стрелки — 13 ч. е 1 ч. на циферблата.'],
    desk: ['Прочетете бележката с огледалцето от бюрото… или от часовника!', 'Отговорът е нещо, свързано със зимата или Коледа.'],
    jar: ['Ако има още една меденка, всички редове щяха да са пълни. Значи броят + 1 се дели и на двете първи числа.', 'Изпишете числата, които се делят и на двете първи числа, извадете по 1 от тях и проверете кое се дели на третото число.'],
    feed: ['Представете си, че всички са на два крака (и Дядо Коледа, и елфите, и елените). Колко крака ще има тогава?', 'Разликата до истинския брой крака идва от елените — всеки елен има 2 крака повече.'],
    loft: ['Шифровият диск е в чекмеджето на бюрото в работилницата. Преброете захарните бастунчета в конюшнята — те са малки, червено-бели! Можете да ги натискате, за да ги отбележите.', 'Завъртете вътрешния кръг толкова пъти, колкото са бастунчетата. После всяка буква от надписа (външния кръг) се чете като буквата под нея. Разшифрованият текст е гатанка.'],
    gate: ['Първо нахранете Звездан, за да светне подът. После натиснете квадратчетата, за да маркирате пътя — сборът се смята сам.', 'Пътят винаги има 7 квадратчета и 6 стъпки. Опитайте да вървите по големите числа, ако сборът трябва да е голям.'],
    tree: ['Сборът на числата от 1 до 9 е 45. Редовете са три, значи сборът във всеки ред е 45 : 3 = 15.', 'В средата на вълшебния квадрат винаги стои 5. Четните числа са в ъглите.'],
    sack: ['От първата везна: 2 мечета тежат колкото 3 топки. Опитайте с различни тегла на топката: 2 кг, 4 кг, 6 кг…', 'От втората везна: мече + топка = дадения брой кг. Намерете теглото на мечето и на топката, после пресметнете чувала.'],
    panel: ['Трите кристала са: червен (буркан с меденки), зелен (сеновала), син (голямата елха). Цифрите им се виждат, като натиснете кристала в раницата.', 'Опитайте всички 3 възможни позиции за кристала, който „не е пръв“, и вижте къде може да застане кристалът след него.'],
  };

  /* ---------- съдържание на обектите ---------- */
  const OPEN = {
    letter() {
      MODAL.open('letter', 'Писмо с ледена печат', `<div class="paper letter">
        <p>Здравейте, малки елфи!</p>
        <p>Аз съм <b>Мразко</b> — най-студеният таласъм на Северния полюс. Тази нощ замразих работилницата на Дядо Коледа, заключих конюшнята и скрих <b>трите вълшебни кристала</b>, без които шейната не може да полети.</p>
        <p>Ако до полунощ не ги намерите, Коледа ще закъснее с цяла година! Ха-ха-ха!</p>
        <p>П.П. Ако сте толкова умни, започнете от мястото, където огънят пази топлото. Там пет чорапа пазят първата ми тайна.</p>
        <p class="sign">Мразко ❄</p></div>`);
    },
    socks() {
      MODAL.open('socks', 'Чорапите на камината', `<div class="socksRow">${G.socks.pile.map(c => `<svg viewBox="-40 -20 90 120" class="sockSvg">${ART.sock(0, 0, ART.colHex(c))}</svg>`).join('')}</div>
        <div class="paper"><p>Петте елфа винаги окачват чорапите си на камината в един и същ ред. Мразко ги разбърка! Ето какво помни най-старият елф (редът е <b>отляво надясно</b>):</p>
        <ol>${G.socks.clues.map(c => `<li>${c}</li>`).join('')}</ol>
        <p class="small">Подредете чорапите наум. Сандъкът с играчки има цветен катинар с пет кръгчета…</p></div>`, null, { hint: 'chest' });
    },
    chest() {
      if (S.solved.chest) return MODAL.open('chest', 'Сандъкът с играчки', `<p>Сандъкът е отворен. Вътре има само дървени играчки и… празно място, където стоеше UV фенерчето.</p>`);
      const L = colorLock('chest', 5, G.socks.answer, () => { solve('chest'); give('uv'); MODAL.open('chest', 'Сандъкът се отвори!', `<div class="reward">${icon('uv')}<p>Между играчките има <b>UV фенерче</b>! С него се виждат невидими надписи.</p></div>`); });
      MODAL.open('chest', 'Сандъкът с играчки', `<p>Капакът е заключен с <b>цветен катинар</b> с пет кръгчета — точно колкото чорапите на камината.</p>${L.html}`, L.bind);
    },
    window() {
      if (!has('uv') && !S.flags.uv) return MODAL.open('window', 'Заскреженият прозорец', `<p>Навън вали сняг. По стъклото има странни петна, сякаш някой е писал с <b>невидимо мастило</b>… Трябва ни специална светлина.</p>`, null, { hint: 'door' });
      if (!S.flags.uv) return MODAL.open('window', 'Заскреженият прозорец', `<p>По стъклото има странни петна… Може би UV фенерчето ще помогне?</p><button class="go useUv">Освети с UV фенерчето</button>`, r => r.querySelector('.useUv').onclick = () => { S.flags.uv = 1; save(); AU.play('item'); OPEN.window(); }, { hint: 'door' });
      MODAL.open('window', 'Невидимият надпис', `<div class="uvBox"><p>Кодът на вратата е <b>най-малкото трицифрено число</b>, на което всички цифри са <b>различни</b>, а сборът от цифрите му е <b>${G.window.S}</b>.</p><p class="sign">М.</p></div>`, null, { hint: 'door' });
    },
    door() {
      if (S.solved.door) { go(1); return; }
      const L = digitLock('door', 3, G.window.answer, () => { solve('door'); unlock(1); AU.play('door'); MODAL.open('door', 'Вратата се отвори!', `<p>Студен въздух нахлу в работилницата. Отвъд вратата е <b>конюшнята на елените</b>. Минете през нея, когато сте готови — стрелката е вдясно.</p><button class="go goR">Към конюшнята →</button>`, r => r.querySelector('.goR').onclick = () => { MODAL.close(true); go(1); }); });
      MODAL.open('door', 'Вратата към конюшнята', `<p>Вратата е заключена с <b>трицифрен код</b>. Над клавиатурата е надраскано: „Кодът е написан там, където гледаш навън.“</p>${L.html}`, L.bind);
    },
    clock() {
      const C = G.clock;
      if (S.solved.clock) return MODAL.open('clock', 'Часовникът', `<p>Вратичката зад циферблата е отворена. Часовникът тиктака отново.</p>`);
      let h = 12, m = 0;
      const face = () => `<svg viewBox="0 0 300 300" class="clockSvg">${ART.clockFace(150, 150, 120, h, m, false)}</svg>`;
      MODAL.open('clock', 'Замръзналият часовник', `<div class="paper"><p>Мразко развали часовника — сега той <b>изостава с ${C.L} минути всеки час</b>. Елфите го сверили точно в <b>${C.start}:00 ч.</b> сутринта. Сега истинският час е <b>${C.real}:00 ч.</b></p><p>Нагласете стрелките така, както ги показва развалeният часовник в този момент.</p></div>
        <div class="lock clockLock"><div class="clockWrap">${face()}</div><div class="clockBtns"><button data-a="h-">− час</button><button data-a="h+">+ час</button><button data-a="m-">− 5 мин</button><button data-a="m+">+ 5 мин</button></div></div><button class="go">Готово</button>`, r => {
        const upd = () => { r.querySelector('.clockWrap').innerHTML = face(); };
        r.querySelectorAll('.clockBtns button').forEach(b => b.onclick = () => {
          const a = b.dataset.a; if (a === 'h+') h = h % 12 + 1; if (a === 'h-') h = (h + 10) % 12 + 1;
          if (a === 'm+') { m += 5; if (m === 60) { m = 0; h = h % 12 + 1; } } if (a === 'm-') { m -= 5; if (m < 0) { m = 55; h = (h + 10) % 12 + 1; } }
          AU.play('click'); upd();
        });
        r.querySelector('.go').onclick = () => attempt('clock', `${h}:${String(m).padStart(2, '0')}`, C.answer, () => { solve('clock'); give('mirror'); MODAL.open('clock', 'Щрак!', `<div class="reward">${icon('mirror')}<p>Циферблатът се отвори като вратичка. Вътре има <b>огледалце</b>!</p></div>`); });
      });
    },
    note() {
      const read = S.flags.mirror;
      const body = `<div class="paper note ${read ? '' : 'mirrored'}"><p>${esc(G.desk.t)}</p><p class="small">Отговорът на гатанката отключва чекмеджето.</p></div>`;
      if (read) return MODAL.open('note', 'Бележката (в огледалцето)', body, null, { hint: 'desk' });
      MODAL.open('note', 'Странна бележка', body + (has('mirror') ? `<button class="go useM">Погледни в огледалцето</button>` : `<p class="small">Буквите са обърнати наобратно… Как ли се чете това?</p>`), r => { const b = r.querySelector('.useM'); if (b) b.onclick = () => { S.flags.mirror = 1; save(); AU.play('item'); OPEN.note(); }; }, { hint: 'desk' });
    },
    desk() {
      if (S.solved.desk) return MODAL.open('desk', 'Бюрото', `<p>Чекмеджето е отворено и празно. На бюрото има мастилница и перо.</p>`);
      const L = letterLock('desk', G.desk.answer, () => { solve('desk'); give('disk'); MODAL.open('desk', 'Чекмеджето се отвори!', `<div class="reward">${icon('disk')}<p>Вътре има стар <b>шифров диск</b> — два кръга с азбуката, които се въртят.</p></div>`); });
      MODAL.open('desk', 'Бюрото на Дядо Коледа', `<p>Чекмеджето е заключено с <b>катинар с букви</b>.</p>${L.html}`, L.bind);
    },
    jar() {
      const C = G.cookies;
      if (S.solved.jar) return MODAL.open('jar', 'Бурканът с меденки', `<p>Мммм, меденки! Кристалът вече е при вас.</p>`);
      const L = digitLock('jar', 2, C.answer, () => { solve('jar'); give('cr_red'); MODAL.open('jar', 'Първият кристал!', `<div class="reward">${icon('cr_red')}<p>Под меденките блести <b>червен кристал</b>. Вътре в него свети цифрата <b>${G.final.digit.red}</b>.</p></div>`); });
      MODAL.open('jar', 'Бурканът с меденки', `<div class="paper recipe"><p><b>Рецептата на Мама Коледа</b></p><p>Изпекох <b>по-малко от 100</b> меденки. Ако ги подредя по <b>${C.a}</b> в ред, накрая остават <b>${C.a - 1}</b>. Ако ги подредя по <b>${C.b}</b> в ред — остават <b>${C.b - 1}</b>. А ако ги подредя по <b>${C.c}</b> в ред — не остава нито една!</p><p>Колко меденки изпекох? Това е кодът на капака.</p></div>${L.html}`, L.bind);
    },
    tree1() { MODAL.open('tree1', 'Малката елха', `<p>Красива елха с топки и гирлянди. Звездата на върха свети слабо… Сякаш чака своите братя — кристалите.</p>`); },
    // стая 2
    board() { OPEN.feed(); },
    feed() {
      const F = G.feed;
      if (S.solved.feed) return MODAL.open('feed', 'Сандъкът с храна', `<p>Сандъкът е отворен. Моркови няма повече, но има сено.</p>`);
      const L = digitLock('feed', 2, F.answer, () => { solve('feed'); give('carrot'); MODAL.open('feed', 'Сандъкът се отвори!', `<div class="reward">${icon('carrot')}<p>Вътре има <b>морков</b>. Някой в конюшнята изглежда много гладен…</p></div>`); });
      MODAL.open('feed', 'Сандъкът с храна', `<div class="chalk"><p>Тази сутрин в конюшнята бяха <b>Дядо Коледа</b>, няколко <b>елфа</b> и няколко <b>елена</b>.</p><p>Преброих <b>${F.heads} глави</b> и <b>${F.legs} крака</b>.</p><p>Колко бяха <b>елените</b>?</p></div><p class="small">Катинарът на сандъка има две цифри.</p>${L.html}`, L.bind);
    },
    reindeer() {
      if (S.flags.fed) return MODAL.open('reindeer', 'Звездан', `<div class="reward">${'<svg viewBox="-110 -160 220 280" class="deerSvg">' + ART.deer(0, 0, 1, '', true) + '</svg>'}<p>Звездан е сит и щастлив. Рогата му светят като фенери и осветяват пода на конюшнята.</p></div>`);
      if (!has('carrot')) return MODAL.open('reindeer', 'Звездан', `<div class="reward">${'<svg viewBox="-110 -160 220 280" class="deerSvg">' + ART.deer(0, 0, 1, '', false) + '</svg>'}<p>Звездан е тъжен и гладен. Рогата му са вълшебни — когато е сит, те светят като фенери. Мразко е заключил храната му…</p></div>`, null, { hint: 'feed' });
      MODAL.open('reindeer', 'Звездан', `<div class="reward">${'<svg viewBox="-110 -160 220 280" class="deerSvg">' + ART.deer(0, 0, 1, '', false) + '</svg>'}<p>Звездан души въздуха… Усеща морков!</p></div><button class="go feedBtn">Дай му моркова</button>`, r => r.querySelector('.feedBtn').onclick = () => {
        take('carrot'); S.flags.fed = 1; solve('fed'); AU.play('munch'); setTimeout(() => AU.play('item'), 600);
        MODAL.open('reindeer', 'Хрус-хрус!', `<div class="reward">${'<svg viewBox="-110 -160 220 280" class="deerSvg">' + ART.deer(0, 0, 1, '', true) + '</svg>'}<p>Рогата на Звездан светнаха! На пода на конюшнята се показаха <b>следи и числа</b>.</p></div>`);
      });
    },
    tracks() {
      if (!S.flags.fed) return MODAL.open('tracks', 'Подът', `<p>Твърде тъмно е — нищо не се вижда. Тук само една светлина би помогнала… Може би рогата на някой елен?</p>`, null, { hint: 'gate' });
      const T = G.tracks; const sel = new Set(S.flags.path || []);
      const grid = () => `<div class="tgrid">${T.grid.map((v, i) => `<button class="${sel.has(i) ? 'on' : ''} ${i === 0 ? 'st' : ''} ${i === 15 ? 'fn' : ''}" data-i="${i}">${v}</button>`).join('')}</div><p class="sum">Сбор на отбелязаните: <b>${[...sel].reduce((a, i) => a + T.grid[i], 0)}</b></p>`;
      MODAL.open('tracks', 'Следите в снега', `<div class="paper"><p>Звездан тръгнал от <b>горното ляво</b> квадратче (СТАРТ) и стигнал до <b>долното дясно</b> (ФИНАЛ). Вървял <b>само надясно → и надолу ↓</b>.</p><p>Сборът на всички числа, по които е стъпил (заедно с първото и последното), е <b>${T.sum}</b>. Посоките на стъпките му отварят голямата порта.</p></div><div class="tWrap">${grid()}</div><p class="small">Натискайте квадратчетата, за да отбележите пътя.</p>`, r => {
        const bind = () => r.querySelectorAll('.tgrid button').forEach(b => b.onclick = () => { const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); S.flags.path = [...sel]; save(); AU.play('click'); r.querySelector('.tWrap').innerHTML = grid(); bind(); });
        bind();
      }, { hint: 'gate' });
    },
    gate() {
      if (S.solved.gate) { go(2); return; }
      const L = dirLock('gate', G.tracks.answer, () => { solve('gate'); unlock(2); AU.play('door'); MODAL.open('gate', 'Портата се отвори!', `<p>Голямата порта се отвори със скърцане. Навън е <b>площадката на шейната</b> — под звездите, точно до голямата елха.</p><button class="go goR">Към шейната →</button>`, r => r.querySelector('.goR').onclick = () => { MODAL.close(true); go(2); }); });
      MODAL.open('gate', 'Голямата порта', `<p>Портата е заключена с <b>катинар със стрелки</b>. Трябват ${G.tracks.answer.length} посоки. До него е издълбано: „Тръгни по стъпките на Звездан.“</p>${L.html}`, L.bind);
    },
    cipher() {
      const C = G.cipher;
      const txt = `<div class="carved">${esc(C.enc)}</div><p class="small">Под надписа е издълбано: „Завъртете диска с толкова деления, колкото <b>захарни бастунчета</b> съм скрил из конюшнята.“</p>`;
      if (!has('disk')) return MODAL.open('cipher', 'Надписът на стената', txt + `<p>Странни букви… Без някакъв уред за разшифроване нищо не се разбира.</p>`, null, { hint: 'loft' });
      const disk = () => {
        const r = S.disk, R1 = 150, R2 = 108;
        let s = `<svg viewBox="0 0 340 340" class="diskSvg"><circle cx="170" cy="170" r="165" fill="#c9a66b" stroke="#6b3d1f" stroke-width="4"/><circle cx="170" cy="170" r="128" fill="#e9d6a8" stroke="#6b3d1f" stroke-width="3"/>`;
        for (let i = 0; i < 30; i++) {
          const a = i * 12 * Math.PI / 180;
          s += `<text x="${170 + Math.sin(a) * R1}" y="${170 - Math.cos(a) * R1 + 7}" font-size="19" text-anchor="middle" font-weight="900" fill="#3b2410">${ALPH[i]}</text>`;
          s += `<text x="${170 + Math.sin(a) * R2}" y="${170 - Math.cos(a) * R2 + 7}" font-size="19" text-anchor="middle" font-weight="900" fill="#8e1520">${ALPH[(i - r + 30) % 30]}</text>`;
          s += `<line x1="${170 + Math.sin(a + .105) * 128}" y1="${170 - Math.cos(a + .105) * 128}" x2="${170 + Math.sin(a + .105) * 165}" y2="${170 - Math.cos(a + .105) * 165}" stroke="#6b3d1f" stroke-width="1"/>`;
        }
        s += `<circle cx="170" cy="170" r="80" fill="#c9a66b" stroke="#6b3d1f" stroke-width="3"/><text x="170" y="160" font-size="15" text-anchor="middle" fill="#3b2410" font-weight="800">външен: надпис</text><text x="170" y="182" font-size="15" text-anchor="middle" fill="#8e1520" font-weight="800">вътрешен: тайна</text><text x="170" y="206" font-size="15" text-anchor="middle" fill="#3b2410">завъртян: ${r}</text></svg>`;
        return s;
      };
      MODAL.open('cipher', 'Надписът и шифровият диск', txt + `<div class="diskWrap">${disk()}</div><div class="row"><button class="ghost rotL">⟲ Завърти назад</button><button class="ghost rotR">Завърти напред ⟳</button></div><p class="small">Намерени бастунчета (отбелязани): <b>${S.canes.length}</b>. Отговорът на разшифрованата гатанка отключва сеновала.</p>`, root => {
        const upd = () => root.querySelector('.diskWrap').innerHTML = disk();
        root.querySelector('.rotL').onclick = () => { S.disk = (S.disk + 29) % 30; save(); AU.play('click'); upd(); };
        root.querySelector('.rotR').onclick = () => { S.disk = (S.disk + 1) % 30; save(); AU.play('click'); upd(); };
      }, { hint: 'loft', wide: true });
    },
    loft() {
      if (S.solved.loft) return MODAL.open('loft', 'Сеновалът', `<p>Сеновалът е отворен. Мирише на сено и на приключения.</p>`);
      const L = letterLock('loft', G.cipher.answer, () => { solve('loft'); give('cr_green'); MODAL.open('loft', 'Вторият кристал!', `<div class="reward">${icon('cr_green')}<p>В сеното нещо зелено блести — <b>зелен кристал</b>! Вътре свети цифрата <b>${G.final.digit.green}</b>.</p></div>`); });
      MODAL.open('loft', 'Сеновалът', `<p>Капакът на сеновала е заключен с <b>катинар с букви</b>. На него пише: „Отговорът на гатанката от стената“.</p>${L.html}`, L.bind);
    },
    bells() { AU.play('bells'); MODAL.open('bells', 'Хамутът със звънчета', `<p>Динг-динг-динг! Звънчетата на хамута звънят весело. Без уста, а пеят — когато елените тичат.</p>`); },
    // стая 3
    tree() {
      const M = G.magic;
      if (S.solved.tree) return MODAL.open('tree', 'Голямата елха', `<p>Елхата сияе, а синята звезда на върха свети ярко!</p>`);
      const g = S.magic;
      M.given.forEach(i => g[i] = M.sol[i]);
      let picked = -1;
      const gridH = () => `<div class="mgrid">${g.map((v, i) => `<button class="${M.given.includes(i) ? 'giv' : ''} ${picked === i ? 'pk' : ''}" data-i="${i}">${v || ''}</button>`).join('')}</div>
        <div class="nums">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}" class="${g.includes(n) ? 'used' : ''}">${n}</button>`).join('')}<button data-n="0" class="ghost">изтрий</button></div>`;
      MODAL.open('tree', 'Вълшебният квадрат на елхата', `<div class="paper"><p>На елхата висят 9 топки в три реда по три. Златните топки са окачени от Дядо Коледа. Окачете <b>числата от 1 до 9</b> (всяко по веднъж) така, че сборът във <b>всеки ред</b>, <b>всеки стълб</b> и <b>двата диагонала</b> да е <b>еднакъв</b>.</p></div><div class="mWrap">${gridH()}</div><button class="go">Запали звездата</button>`, r => {
        const bind = () => {
          r.querySelectorAll('.mgrid button').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (M.given.includes(i)) return; picked = i; AU.play('click'); r.querySelector('.mWrap').innerHTML = gridH(); bind(); });
          r.querySelectorAll('.nums button').forEach(b => b.onclick = () => { if (picked < 0) { toast('Първо изберете топка (квадратче).'); return; } const n = +b.dataset.n; const j = g.indexOf(n); if (n && j >= 0 && !M.given.includes(j)) g[j] = 0; if (n && M.given.some(k => g[k] === n)) { toast('Това число вече е на златна топка.'); return; } g[picked] = n; S.magic = g; save(); AU.play('click'); r.querySelector('.mWrap').innerHTML = gridH(); bind(); });
        };
        bind();
        r.querySelector('.go').onclick = () => attempt('tree', isMagic(g) ? 'ok' : 'no', 'ok', () => { solve('tree'); give('cr_blue'); MODAL.open('tree', 'Звездата светна!', `<div class="reward">${icon('cr_blue')}<p>Звездата на върха светна в синьо и от нея падна <b>син кристал</b>. Вътре свети цифрата <b>${G.final.digit.blue}</b>.</p></div>`); });
      });
    },
    scale() { OPEN.sack(); },
    sack() {
      const W = G.weights;
      if (S.solved.sack) return MODAL.open('sack', 'Чувалът с подаръци', `<p>Чувалът е отворен. Подаръците са готови за път!</p>`);
      const bear = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="-11" cy="-26" r="7" fill="#8b5a2e"/><circle cx="11" cy="-26" r="7" fill="#8b5a2e"/><circle r="22" cy="-10" fill="#a06a36"/><ellipse cy="-4" rx="9" ry="7" fill="#d6a875"/><circle cx="-7" cy="-15" r="3"/><circle cx="7" cy="-15" r="3"/></g>`;
      const bl = (x, y, c) => `<g><circle cx="${x}" cy="${y - 16}" r="16" fill="${c}"/><circle cx="${x - 5}" cy="${y - 21}" r="5" fill="#fff" opacity=".6"/></g>`;
      const sc = (L, R, lbl) => `<svg viewBox="0 0 320 190" class="scaleSvg"><rect x="153" y="60" width="14" height="110" fill="#b89a5a"/><rect x="110" y="166" width="100" height="16" rx="5" fill="#8a7040"/><rect x="30" y="52" width="260" height="10" rx="4" fill="#d8b04a"/><path d="M60 62l-34 70h68zM260 62l-34 70h68z" fill="none" stroke="#999" stroke-width="2"/><ellipse cx="60" cy="134" rx="50" ry="9" fill="#d8b04a"/><ellipse cx="260" cy="134" rx="50" ry="9" fill="#d8b04a"/>${L}${R}${lbl || ''}</svg>`;
      const s1 = sc(bear(38, 128) + bear(82, 128), bl(228, 130, '#e0283a') + bl(260, 130, '#2f7be6') + bl(292, 130, '#ffd23f'));
      const s2 = sc(bear(42, 128) + bl(84, 130, '#e0283a'), `<g><path d="M238 130l6-36h32l6 36z" fill="#444"/><text x="260" y="124" font-size="17" text-anchor="middle" fill="#fff" font-weight="900">${W.sum} кг</text></g>`);
      const L = digitLock('sack', 2, W.answer, () => { solve('sack'); give('key'); MODAL.open('sack', 'Чувалът се отвори!', `<div class="reward">${icon('key')}<p>Най-отгоре в чувала лежи <b>златен ключ за запалване</b> на шейната!</p></div>`); });
      MODAL.open('sack', 'Везните и чувалът с подаръци', `<div class="scales"><figure>${s1}<figcaption>2 мечета = 3 топки</figcaption></figure><figure>${s2}<figcaption>1 мече + 1 топка = ${W.sum} кг</figcaption></figure></div>
        <div class="paper"><p>Всички мечета тежат еднакво, всички топки — също. В чувала има <b>${W.a} мечета</b> и <b>${W.b} топки</b>. Колко килограма тежат те общо? Това е кодът на катинара.</p></div>${L.html}`, L.bind, { wide: true });
    },
    panel() {
      const F = G.final;
      const miss = ['cr_red', 'cr_green', 'cr_blue', 'key'].filter(x => !has(x));
      if (miss.length) return MODAL.open('panel', 'Таблото на шейната', `<p>Таблото има <b>три гнезда за кристали</b>, ключалка за <b>ключ за запалване</b> и трицифрен код.</p><p>Все още липсват: <b>${miss.map(x => ITEM_NAMES[x]).join(', ')}</b>.</p>`, null, { hint: 'panel' });
      const L = digitLock('panel', 3, F.answer, () => { solve('panel'); finish(); }, 'ПОЛЕТИ!');
      MODAL.open('panel', 'Таблото на шейната', `<div class="crystals">${['red', 'green', 'blue'].map(c => `<div>${icon('cr_' + c)}</div>`).join('')}</div>
        <div class="paper"><p>Ключът е в ключалката, кристалите са в гнездата. Последната загадка на Мразко гласи: кодът се получава, като прочетете цифрите на кристалите <b>в правилния ред</b>:</p><ol>${F.clues.map(c => `<li>${c}</li>`).join('')}</ol></div>${L.html}`, L.bind);
    },
  };

  /* ---------- навигация и рисуване ---------- */
  function unlock(r) { if (!S.rooms.includes(r)) S.rooms.push(r); save(); }
  function go(r) { if (!S.rooms.includes(r)) return; S.room = r; save(); AU.play('door'); render(); }
  function render() {
    const svg = $('#scene');
    svg.innerHTML = [ART.room1, ART.room2, ART.room3][S.room](G, S);
    svg.querySelectorAll('.hot').forEach(h => {
      h.onclick = e => { e.stopPropagation(); $('#tip').classList.remove('on'); const id = h.dataset.id; if (OPEN[id]) OPEN[id](); };
      h.onmouseenter = () => { $('#tip').textContent = h.dataset.label; $('#tip').classList.add('on'); };
      h.onmouseleave = () => $('#tip').classList.remove('on');
    });
    svg.querySelectorAll('.cane').forEach(c => c.onclick = e => {
      e.stopPropagation(); const p = +c.dataset.cane;
      S.canes = S.canes.includes(p) ? S.canes.filter(x => x !== p) : [...S.canes, p]; save(); AU.play(S.canes.includes(p) ? 'hint' : 'click');
      toast(`Отбелязани захарни бастунчета: <b>${S.canes.length}</b>`); render();
    });
    $('#navL').hidden = S.room === 0; $('#navR').hidden = !S.rooms.includes(S.room + 1);
    $('#navL').textContent = S.room > 0 ? '← ' + ROOMS[S.room - 1] : ''; $('#navR').textContent = S.room < 2 ? ROOMS[S.room + 1] + ' →' : '';
    document.body.dataset.room = S.room;
    renderTop(); renderInv();
  }
  function renderTop() {
    $('#tabs').innerHTML = ROOMS.map((n, i) => `<button class="${i === S.room ? 'cur' : ''}" ${S.rooms.includes(i) ? '' : 'disabled'} data-r="${i}">${n}</button>`).join('');
    $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(+b.dataset.r));
    const done = STEPS.filter(k => S.solved[k]).length;
    $('#prog').style.width = (done / STEPS.length * 100) + '%';
    $('#progT').textContent = `${done} / ${STEPS.length}`;
    $('#teamName').textContent = S.team;
  }
  function renderInv() {
    $('#invItems').innerHTML = S.items.length ? S.items.map(id => `<button class="item" data-id="${id}" title="${ITEM_NAMES[id]}">${icon(id)}<span>${ITEM_NAMES[id]}</span></button>`).join('') : '<span class="empty">Раницата е празна. Разгледайте стаята — натискайте предметите!</span>';
    $('#invItems').querySelectorAll('.item').forEach(b => b.onclick = () => { const id = b.dataset.id; MODAL.open('item', ITEM_NAMES[id], `<div class="reward big">${icon(id)}<p>${ITEM_DESC[id]}${id.startsWith('cr_') ? ` Цифрата е <b>${G.final.digit[id.slice(3)]}</b>.` : ''}</p></div>`); });
  }
  function flashInv(id) { setTimeout(() => { const b = $(`#invItems .item[data-id="${id}"]`); if (b) b.classList.add('new'); }, 30); }

  /* ---------- таймер ---------- */
  const fmt = ms => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  function tick() {
    if (S && !S.end) {
      const left = S.start + DURATION + S.bonus * 60000 - Date.now();
      const el = $('#timer');
      if (left > 0) { el.textContent = fmt(left); el.classList.toggle('warn', left < 5 * 60000); }
      else { el.textContent = '+' + fmt(-left); el.classList.add('over'); }
      if (left < 5 * 60000 && left > 0 && !S.warned) { S.warned = true; save(); AU.play('alarm'); toast('Внимание! Остават само 5 минути до полунощ!', 4000); }
      if (left <= 0 && !S.over) { S.over = true; save(); AU.play('alarm'); overtime(); }
    }
    requestAnimationFrame(tick);
  }
  function overtime() {
    MODAL.open('over', 'Удари полунощ!', `<p>Камбаните бият дванайсет… Мразко се смее: „Закъсняхте!“</p><p>Но Дядо Коледа не се отказва толкова лесно. Можете да продължите — таймерът ще брои времето след полунощ.</p><button class="go cont">Продължаваме!</button>`, r => r.querySelector('.cont').onclick = () => MODAL.close());
  }

  /* ---------- финал ---------- */
  function finish() {
    S.end = Date.now(); save(); MODAL.close(true); AU.play('win');
    const used = S.end - S.start, hints = Object.values(S.hints).reduce((a, b) => a + b, 0), wrong = Object.values(S.wrong).reduce((a, b) => a + b, 0);
    const stars = 3 - (used > DURATION + S.bonus * 60000 ? 1 : 0) - (hints > 6 ? 1 : 0) - (hints > 12 ? 1 : 0);
    $('#win').hidden = false;
    $('#winBody').innerHTML = `<h1>Коледа е спасена!</h1><p class="lead">Шейната излетя точно навреме, а Мразко се скри от срам в най-далечния айсберг.</p>
      <div class="cert"><p class="small">ГРАМОТА</p><h2>${esc(S.team)}</h2><p>спасиха Коледа като истински елфи-детективи</p>
      <div class="stars">${[0, 1, 2].map(i => `<span class="${i < Math.max(1, stars) ? 'on' : ''}">★</span>`).join('')}</div>
      <div class="stats"><div><b>${fmt(used)}</b><span>време</span></div><div><b>${hints}</b><span>подсказки</span></div><div><b>${wrong}</b><span>грешни опита</span></div></div></div>
      <button class="go again">Нова игра</button>`;
    $('#winBody .again').onclick = () => { if ($('#winBody .again').dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } else { $('#winBody .again').dataset.sure = 1; $('#winBody .again').textContent = 'Сигурни ли сте? Натиснете пак'; } };
    snow.burst = 1;
  }

  /* ---------- учителски панел ---------- */
  function teacher() {
    MODAL.open('teacher', 'Учителски панел', `<p>Въведете ПИН кода:</p><div class="row"><input id="pin" inputmode="numeric" maxlength="4" class="pinIn" autocomplete="off"><button class="go pinGo">Вход</button></div>`, r => {
      const ok = () => { if (r.querySelector('#pin').value === PIN) teacherPanel(S.team); else { AU.play('wrong'); toast('Грешен ПИН.'); } };
      r.querySelector('.pinGo').onclick = ok; r.querySelector('#pin').onkeydown = e => { if (e.key === 'Enter') ok(); };
      setTimeout(() => r.querySelector('#pin').focus(), 50);
    });
  }
  function answersFor(team) {
    const Q = genAll(team), cn = id => COLORS.find(c => c.id === id).n;
    const A = { U: '↑', D: '↓', L: '←', R: '→' };
    return [
      ['chest', '1. Сандък (чорапи — цветове)', Q.socks.answer.map(cn).join(', ')],
      ['door', '2. Врата (UV надпис)', `${Q.window.answer} (сбор ${Q.window.S})`],
      ['clock', '3. Часовник', `${Q.clock.answer} (${Q.clock.real}:00 − ${Q.clock.lag} мин = ${Q.clock.h24}:${String(Q.clock.m).padStart(2, '0')})`],
      ['desk', '4. Чекмедже (огледална гатанка)', Q.desk.answer],
      ['jar', '5. Буркан с меденки', `${+Q.cookies.answer} (по ${Q.cookies.a}, ${Q.cookies.b}, ${Q.cookies.c})`],
      ['feed', '6. Сандък с храна (глави/крака)', `${+Q.feed.answer} елена`],
      ['fed', '7. Нахранване на Звездан', 'с моркова от сандъка'],
      ['loft', '8. Сеновал (шифър)', `${Q.cipher.answer} — ${Q.cipher.k} бастунчета, текст: „${Q.cipher.plain}“`],
      ['gate', '9. Порта (следи)', `${Q.tracks.answer.split('').map(x => A[x]).join(' ')} (сбор ${Q.tracks.sum})`],
      ['tree', '10. Вълшебен квадрат', `${Q.magic.sol.slice(0, 3).join(' ')} / ${Q.magic.sol.slice(3, 6).join(' ')} / ${Q.magic.sol.slice(6).join(' ')}`],
      ['sack', '11. Чувал (везни)', `${Q.weights.answer} кг (мече ${Q.weights.bear}, топка ${Q.weights.ball})`],
      ['panel', '12. Шейна (финал)', `${Q.final.answer} (червен ${Q.final.digit.red}, зелен ${Q.final.digit.green}, син ${Q.final.digit.blue})`],
    ];
  }
  function teacherPanel(team) {
    const cur = normTeam(team) === normTeam(S.team);
    const rows = answersFor(team);
    MODAL.open('teacher', 'Учителски панел', `<div class="row"><input id="tTeam" value="${esc(team)}" placeholder="Име на отбор" class="pinIn wideIn"><button class="ghost tLook">Покажи отговорите</button></div>
      <p class="small">Отговори за отбор <b>${esc(team)}</b>${cur ? ' (този компютър)' : ''}. Числата са различни за всеки отбор.</p>
      <table class="ans"><tr><th>Задача</th><th>Отговор</th>${cur ? '<th>Статус</th>' : ''}</tr>${rows.map(([k, n, a]) => `<tr><td>${n}</td><td>${esc(a)}</td>${cur ? `<td>${S.solved[k] ? '<b class="okc">решена</b>' : '—'}${S.hints[k] ? ` · подск. ${S.hints[k]}` : ''}${S.wrong[k] ? ` · грешки ${S.wrong[k]}` : ''}</td>` : ''}</tr>`).join('')}</table>
      ${cur ? `<div class="row"><button class="ghost bonus">+5 минути</button><button class="ghost skip">Отключи текущата стъпка</button><button class="danger reset">Нова игра</button></div>` : ''}`, r => {
      r.querySelector('.tLook').onclick = () => teacherPanel(r.querySelector('#tTeam').value || S.team);
      if (!cur) return;
      r.querySelector('.bonus').onclick = () => { S.bonus += 5; S.warned = false; S.over = false; $('#timer').classList.remove('over', 'warn'); save(); toast('Добавени 5 минути.'); };
      r.querySelector('.skip').onclick = () => { const k = STEPS.find(x => !S.solved[x]); if (k) { teacherSolve(k); toast('Стъпката е отключена.'); teacherPanel(team); } };
      const rs = r.querySelector('.reset'); rs.onclick = () => { if (rs.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } else { rs.dataset.sure = 1; rs.textContent = 'Сигурни ли сте? Натиснете пак'; } };
    }, { wide: true });
  }
  function teacherSolve(k) {
    const G2 = { chest: ['uv'], clock: ['mirror'], desk: ['disk'], jar: ['cr_red'], feed: ['carrot'], loft: ['cr_green'], tree: ['cr_blue'], sack: ['key'] };
    if (k === 'fed') { S.flags.fed = 1; take('carrot'); }
    if (k === 'door') unlock(1); if (k === 'gate') unlock(2);
    if (k === 'panel') { solve(k); finish(); return; }
    (G2[k] || []).forEach(i => { if (!has(i)) S.items.push(i); });
    solve(k); render();
  }

  /* ---------- сняг ---------- */
  const snow = { burst: 0 };
  (() => {
    const c = $('#snow'), x = c.getContext('2d'); let W, H; const P = [];
    const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; addEventListener('resize', rs); rs();
    for (let i = 0; i < 90; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, v: .4 + Math.random() * 1.1, w: Math.random() * 6 });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = t => {
      x.clearRect(0, 0, W, H);
      if (snow.burst && P.length < 400) for (let i = 0; i < 6; i++) P.push({ x: Math.random() * W, y: -10, r: 2 + Math.random() * 3, v: 1 + Math.random() * 2, w: Math.random() * 6, c: ['#ffd23f', '#ff4a5a', '#3dff9a', '#4ab8ff', '#fff'][i % 5] });
      for (const p of P) { p.y += p.v; p.x += Math.sin(t / 900 + p.w) * .4; if (p.y > H + 5) { p.y = -5; p.x = Math.random() * W; } x.fillStyle = p.c || 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
      if (!reduce) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  })();

  /* ---------- старт ---------- */
  function start(team, cont) {
    AU.init();
    if (!cont) { S = fresh(team); save(); }
    G = genAll(S.team);
    $('#intro').hidden = true; $('#app').hidden = false;
    render();
    if (!cont) setTimeout(() => OPEN.letter(), 400);
  }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('.x')) MODAL.close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) MODAL.close(); });
  $('#navL').onclick = () => go(S.room - 1); $('#navR').onclick = () => go(S.room + 1);
  $('#bTeacher').onclick = teacher;
  $('#bSound').onclick = () => { AU.init(); AU.music = !AU.music; try { localStorage.setItem(KEY + '-music', AU.music ? '1' : '0'); } catch (e) {} $('#bSound').classList.toggle('off', !AU.music); $('#bSound').textContent = AU.music ? '♪ Музика' : '♪ Без музика'; };
  $('#stage').addEventListener('mousemove', e => { const t = $('#tip'), r = $('#stage').getBoundingClientRect(); t.style.left = (e.clientX - r.left) + 'px'; t.style.top = (e.clientY - r.top) + 'px'; });
  const saved = load();
  if (saved && saved.team && !saved.end) { $('#contBox').hidden = false; $('#contTeam').textContent = saved.team; }
  $('#btnCont').onclick = () => { S = saved; start(S.team, true); };
  $('#startForm').onsubmit = e => {
    e.preventDefault(); const t = $('#teamIn').value.trim();
    if (t.length < 2) { $('#teamIn').focus(); $('#teamErr').hidden = false; return; }
    start(t, false);
  };
  window.KX = { get G() { return G; }, get S() { return S; }, OPEN, answersFor, teacherSolve };
  requestAnimationFrame(tick);
})();
