'use strict';
/* Детективът и Златният жълъд — игра с загадки за 4. клас (без време) */
{
  const $ = s => document.querySelector(s);
  const KEY = 'zlaten-zhalad-v1', PIN = '6789';
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let S = null;
  const fresh = name => ({ name, step: 0, out: [], hints: {}, wrong: {}, clues: [], seenBook: true, sel: {}, done: false });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };

  /* ---------- звук ---------- */
  const AU = { ctx: null, on: true,
    init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} },
    t(f, d, type = 'sine', v = .15, w = 0) { if (!this.ctx || !this.on) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain(), s = c.currentTime + w; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + .05); },
    ok() { [660, 880, 1320].forEach((f, i) => this.t(f, .5, 'sine', .14, i * .1)); },
    bad() { this.t(220, .3, 'triangle', .14); this.t(180, .35, 'triangle', .12, .12); },
    tap() { this.t(900, .06, 'square', .04); },
    clue() { [523, 659, 784, 1046].forEach((f, i) => this.t(f, .6, 'sine', .12, i * .12)); },
    win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.t(f, .5, 'sine', .14, i * .14)); },
  };

  /* ---------- заподозрените ---------- */
  const SC = { red: ['червен', '#d8443a'], green: ['зелен', '#3f9a52'], blue: ['син', '#3a78c8'], yellow: ['жълт', '#f0c232'] };
  const SUS = [
    { id: 'liza', name: 'Лиза', kind: 'лисицата', t: 'fox', g: 1, sc: 'red', h: 92, f: 14 },
    { id: 'toshko', name: 'Тошко', kind: 'таралежът', t: 'hedgehog', g: 0, sc: 'green', h: 45, f: 6 },
    { id: 'miho', name: 'Михо', kind: 'мечокът', t: 'bear', g: 1, sc: 'blue', h: 180, f: 30 },
    { id: 'kati', name: 'Кати', kind: 'катерицата', t: 'squirrel', g: 1, sc: 'green', h: 38, f: 5 },
    { id: 'siya', name: 'Сия', kind: 'совата', t: 'owl', g: 1, sc: 'yellow', h: 55, f: 7 },
    { id: 'zarko', name: 'Зарко', kind: 'заекът', t: 'rabbit', g: 0, sc: 'blue', h: 68, f: 11 },
    { id: 'bobo', name: 'Бобо', kind: 'бобърът', t: 'beaver', g: 1, sc: 'red', h: 80, f: 9 },
    { id: 'yani', name: 'Яни', kind: 'язовецът', t: 'badger', g: 1, sc: 'yellow', h: 75, f: 10 },
  ];
  const THIEF = 'siya';
  function face(s) {
    const C = { fox: ['#e8772e', '#fff3e6'], hedgehog: ['#c9a27a', '#f3dfc6'], bear: ['#8a5a34', '#c9986a'], squirrel: ['#c2652d', '#f3d2a8'], owl: ['#9a7a5a', '#efe1c6'], rabbit: ['#b9b6c4', '#f4f2f8'], beaver: ['#7a4a26', '#b98a5e'], badger: ['#6b6b72', '#ffffff'] }[s.t];
    const [hc, mc] = C; let e = '';
    if (s.t === 'fox') e = `<path d="M18 40L26 6l18 22zM82 40L74 6 56 28z" fill="${hc}"/><path d="M24 30l3-16 9 12zM76 30l-3-16-9 12z" fill="#3a2214"/>`;
    if (s.t === 'hedgehog') e = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + i * .09); return `<path d="M${50 + Math.cos(a) * 30} ${58 + Math.sin(a) * 30}L${50 + Math.cos(a) * 46} ${58 + Math.sin(a) * 46}L${50 + Math.cos(a + .12) * 30} ${58 + Math.sin(a + .12) * 30}z" fill="#5a3a22"/>`; }).join('');
    if (s.t === 'bear') e = `<circle cx="24" cy="26" r="12" fill="${hc}"/><circle cx="76" cy="26" r="12" fill="${hc}"/><circle cx="24" cy="26" r="6" fill="${mc}"/><circle cx="76" cy="26" r="6" fill="${mc}"/>`;
    if (s.t === 'squirrel') e = `<path d="M86 92q22-30 4-62q-16-20-6 10q8 26-8 44z" fill="#a8521f"/><path d="M26 34L28 8l14 18zM74 34L72 8 58 26z" fill="${hc}"/><path d="M28 10l-4-8M72 10l4-8" stroke="${hc}" stroke-width="4"/>`;
    if (s.t === 'owl') e = `<path d="M20 34L24 10l16 16zM80 34L76 10 60 26z" fill="#6e5236"/>`;
    if (s.t === 'rabbit') e = `<ellipse cx="36" cy="16" rx="9" ry="24" fill="${hc}"/><ellipse cx="64" cy="16" rx="9" ry="24" fill="${hc}"/><ellipse cx="36" cy="16" rx="4" ry="16" fill="#f3c6d0"/><ellipse cx="64" cy="16" rx="4" ry="16" fill="#f3c6d0"/>`;
    if (s.t === 'beaver') e = `<circle cx="26" cy="32" r="8" fill="${hc}"/><circle cx="74" cy="32" r="8" fill="${hc}"/>`;
    if (s.t === 'badger') e = `<circle cx="26" cy="32" r="8" fill="#3a3a40"/><circle cx="74" cy="32" r="8" fill="#3a3a40"/>`;
    let f = `<circle cx="50" cy="58" r="30" fill="${hc}"/>`;
    if (s.t === 'badger') f += `<path d="M40 30q10-4 20 0l-2 40h-16z" fill="#fff"/><path d="M28 40q6 10 12 30M72 40q-6 10-12 30" stroke="#2a2a30" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    if (s.t === 'owl') f += `<circle cx="38" cy="52" r="13" fill="${mc}"/><circle cx="62" cy="52" r="13" fill="${mc}"/>`;
    else f += `<ellipse cx="50" cy="70" rx="17" ry="12" fill="${mc}"/>`;
    const eyeY = s.t === 'owl' ? 52 : 52, eyeR = s.t === 'owl' ? 6 : 4;
    f += `<circle cx="39" cy="${eyeY}" r="${eyeR}" fill="#1a120c"/><circle cx="61" cy="${eyeY}" r="${eyeR}" fill="#1a120c"/><circle cx="${40.5}" cy="${eyeY - 1.5}" r="1.6" fill="#fff"/><circle cx="62.5" cy="${eyeY - 1.5}" r="1.6" fill="#fff"/>`;
    if (s.t === 'owl') f += `<path d="M46 62l4 10 4-10z" fill="#e0a52a"/>`;
    else f += `<ellipse cx="50" cy="65" rx="5" ry="4" fill="#2a1a12"/><path d="M45 73q5 4 10 0" stroke="#2a1a12" stroke-width="2" fill="none"/>`;
    if (s.t === 'beaver') f += `<rect x="45" y="74" width="10" height="9" rx="2" fill="#fff" stroke="#bbb"/>`;
    if (s.g) f += `<g fill="none" stroke="#222" stroke-width="3"><circle cx="39" cy="${eyeY}" r="${s.t === 'owl' ? 13 : 10}"/><circle cx="61" cy="${eyeY}" r="${s.t === 'owl' ? 13 : 10}"/><path d="M${s.t === 'owl' ? 52 : 49} ${eyeY}h${s.t === 'owl' ? -4 : 2}"/></g>`;
    const scarf = `<path d="M22 84q28 12 56 0l2 12q-30 12-60 0z" fill="${SC[s.sc][1]}" stroke="rgba(0,0,0,.25)"/><path d="M64 90l6 18-10-2z" fill="${SC[s.sc][1]}" stroke="rgba(0,0,0,.25)"/>`;
    return `<svg viewBox="0 0 100 110" aria-hidden="true">${e}${f}${scarf}</svg>`;
  }
  const susInfo = s => `<b>${s.name}</b>${s.kind}<br>ръст ${s.h} см · стъпка ${s.f} см<br>${s.g ? 'с очила' : 'без очила'} · шал ${SC[s.sc][0]}`;

  /* ---------- местата и загадките ---------- */
  const LOC = [
    { id: 'museum', name: 'Музеят', x: 170, y: 150 },
    { id: 'bakery', name: 'Пекарната', x: 420, y: 110 },
    { id: 'tower', name: 'Часовниковата кула', x: 690, y: 140 },
    { id: 'square', name: 'Площадът', x: 860, y: 330 },
    { id: 'meadow', name: 'Ливадата', x: 600, y: 360 },
    { id: 'police', name: 'Участъкът', x: 330, y: 370 },
    { id: 'bridge', name: 'Мостът', x: 220, y: 560 },
    { id: 'forest', name: 'Старата гора', x: 640, y: 620 },
  ];
  const ABC = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ';
  const P = [
    { // 0 Музеят — шифър
      title: 'Музеят: записът от камерата',
      scene: `<svg class="scene" viewBox="0 0 600 200"><rect width="600" height="200" fill="#efe4c6"/><rect x="40" y="40" width="160" height="130" rx="8" fill="#d9c9a0"/><path d="M60 170V80h120v90" fill="#cdbb8c"/><rect x="95" y="70" width="50" height="60" fill="#fff8" stroke="#a89466" stroke-width="3"/><text x="120" y="110" text-anchor="middle" font-size="26">?</text><text x="120" y="190" text-anchor="middle" font-size="14" fill="#6b5d45">празната витрина</text>
        <rect x="300" y="30" width="250" height="150" rx="12" fill="#223"/><rect x="315" y="45" width="220" height="105" rx="6" fill="#0d1a14"/><text x="425" y="92" text-anchor="middle" fill="#9ff7c4" font-size="20" font-weight="700">ЗАПИСЪТ Е ЗАКЛЮЧЕН</text><text x="425" y="120" text-anchor="middle" fill="#9ff7c4" font-size="15">въведи паролата</text><circle cx="520" cy="165" r="6" fill="#e33"/></svg>`,
      body: `<p class="say"><b class="n">Пазачът Гошо:</b> Камерата е записала крадеца, но записът е със парола! Директорът ми я остави в тайна бележка — пет сметки. Всеки резултат е номерът на буква от азбуката.</p>
        <div class="codes"><span>3 + 4</span><span>30 − 3</span><span>2 · 6</span><span>9 · 3</span><span>15 : 3</span></div>
        <div class="abc">${[...ABC].map((l, i) => `<span><b>${l}</b>${i + 1}</span>`).join('')}</div>`,
      input: 'word', answer: 'ЖЪЛЪД',
      hints: ['Пресметни първо: 3 + 4 = 7. Коя буква е под номер 7 в таблицата?', 'Резултатите са 7, 27, 12, 27, 5. Намери буквите им една по една.'],
      clue: 'На записа се вижда как нещо проблясва на лицето на крадеца. Крадецът носи <b>ОЧИЛА</b>!',
    },
    { // 1 Пекарната — текстова задача
      title: 'Пекарната на леля Мара',
      scene: `<svg class="scene" viewBox="0 0 600 180"><rect width="600" height="180" fill="#f3e6c8"/><rect x="80" y="60" width="440" height="110" fill="#e8c98e"/><path d="M60 60h480l-20 40H80z" fill="#d8443a"/><path d="M110 60l-10 40M180 60l-6 40M250 60l-2 40M320 60l2 40M390 60l6 40M460 60l10 40" stroke="#fff" stroke-width="16" opacity=".8"/><text x="300" y="45" text-anchor="middle" font-family="Lobster" font-size="30" fill="#8a3a14">Пекарна</text>
        ${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${140 + i * 62} 140)"><path d="M-22 0q22-28 44 0q-22 10-44 0z" fill="#d99a4a" stroke="#a8682a" stroke-width="3"/></g>`).join('')}<path d="M520 100v70" stroke="#999" stroke-width="2" stroke-dasharray="5 4"/><text x="530" y="140" font-size="14" fill="#6b5d45">1 м</text></svg>`,
      body: `<p class="say"><b class="n">Леля Мара:</b> Видях го, видях го! Но първо ми помогни — от вълнение забравих сметките си. Днес продадох общо <b>45 кифлички</b>. Следобед продадох <b>2 пъти повече</b>, отколкото сутринта. Вечерта продадох <b>с 5 по-малко</b>, отколкото следобед.</p>
        <div class="task">Колко кифлички продаде леля Мара <b>сутринта</b>?</div>`,
      input: 'num', answer: '10',
      hints: ['Ако сутринта е „едно парче“, следобед е „две парчета“, а вечерта е „две парчета без 5“.', 'Пет парчета без 5 са 45. Значи пет парчета са 50. Колко е едно парче?'],
      clue: 'Леля Мара видяла крадеца да минава под сенника на пекарната, <b>без да се навежда</b>. Сенникът е висок точно 1 метър. Крадецът е <b>по-нисък от 1 м</b>!',
    },
    { // 2 Кулата — време
      title: 'Часовниковата кула',
      scene: `<svg class="scene" viewBox="0 0 600 220"><rect width="600" height="220" fill="#dfe8f0"/><rect x="250" y="30" width="100" height="190" fill="#b9a586"/><path d="M240 30l60-30 60 30z" fill="#8a4a2a"/><circle cx="300" cy="90" r="38" fill="#fffdf6" stroke="#5a3a1b" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${300 + Math.sin(a) * 30}" y1="${90 - Math.cos(a) * 30}" x2="${300 + Math.sin(a) * 35}" y2="${90 - Math.cos(a) * 35}" stroke="#333" stroke-width="3"/>`; }).join('')}<line x1="300" y1="90" x2="${300 + Math.sin(6.08 * Math.PI / 6) * 20}" y2="${90 - Math.cos(6.08 * Math.PI / 6) * 20}" stroke="#222" stroke-width="5" stroke-linecap="round"/><line x1="300" y1="90" x2="${300 + Math.sin(Math.PI / 6) * 30}" y2="${90 - Math.cos(Math.PI / 6) * 30}" stroke="#222" stroke-width="3"/>
        <rect x="380" y="120" width="170" height="70" rx="10" fill="#fff"/><text x="465" y="150" text-anchor="middle" font-size="15" fill="#555">часовникът показваше</text><text x="465" y="178" text-anchor="middle" font-size="26" font-weight="800" fill="#c8372d">18:05</text></svg>`,
      body: `<p class="say"><b class="n">Звънарят Пешо:</b> Чух шум от музея и веднага погледнах големия часовник — показваше <b>18:05</b>. Но този часовник е стар и <b>избързва с 20 минути</b>.</p>
        <div class="task">В колко часа <b>наистина</b> е станала кражбата?</div>`,
      input: 'time', answer: '17:45',
      hints: ['„Избързва“ значи, че показва повече от истинското време. Трябва да извадиш 20 минути.', '18:05 минус 5 минути е 18:00. Остават още 15 минути за изваждане.'],
      clue: 'Кражбата е станала в <b>17:45</b>. Касиерката на киното казва: от 17:30 до 19:00 <b>Лиза и Бобо</b> са гледали филм в залата. Те имат <b>алиби</b>!',
    },
    { // 3 Площадът — логика с лъжец
      title: 'Площадът: трите свраки',
      scene: `<svg class="scene" viewBox="0 0 600 200"><rect width="600" height="200" fill="#e6efd9"/><ellipse cx="300" cy="170" rx="120" ry="18" fill="#9fb8c9"/><rect x="285" y="90" width="30" height="80" fill="#b8b2a6"/><path d="M300 90q-30-40 0-60q30 20 0 60" fill="#bfe0f2" opacity=".8"/>
        ${[['Ема', 110], ['Ели', 300], ['Ива', 490]].map(([n, x]) => `<g transform="translate(${x} 120)"><ellipse cx="0" cy="0" rx="26" ry="20" fill="#1e2430"/><ellipse cx="6" cy="6" rx="14" ry="10" fill="#fff"/><circle cx="18" cy="-14" r="12" fill="#1e2430"/><circle cx="22" cy="-16" r="3" fill="#fff"/><path d="M30-14l12 3-12 3z" fill="#e0a52a"/><path d="M-26 0l-26-8 4 14z" fill="#2a3a5a"/><text x="0" y="46" text-anchor="middle" font-weight="800" font-size="18" fill="#2a2118">${n}</text></g>`).join('')}</svg>`,
      body: `<p class="say"><b class="n">Инспектор Кина:</b> Трите сестри свраки са видели шала на крадеца. Но внимавай — <b>точно една</b> от тях винаги лъже, а другите две казват истината.</p>
        <div class="task"><p><b>Ема:</b> „Шалът беше зелен.“</p><p><b>Ели:</b> „Шалът беше жълт.“</p><p><b>Ива:</b> „Ели казва истината.“</p>Какъв е бил шалът на крадеца?</div>`,
      input: 'color', answer: 'yellow',
      hints: ['Опитай: ако Ели лъже, тогава Ива (която казва, че Ели е права) също лъже. Но лъжецът е само един!', 'Значи Ели не лъже. Ако и Ива не лъже, кой остава лъжецът?'],
      clue: 'Шалът на крадеца е <b>ЖЪЛТ</b>!',
    },
    { // 4 Ливадата — мерене
      title: 'Ливадата: стъпката в калта',
      scene: `<svg class="scene" viewBox="0 0 600 180"><rect width="600" height="180" fill="#cfe3b0"/><ellipse cx="190" cy="100" rx="120" ry="60" fill="#8a6a44"/>
        <g fill="#5a4026"><ellipse cx="170" cy="100" rx="20" ry="32"/><circle cx="148" cy="64" r="7"/><circle cx="166" cy="56" r="7"/><circle cx="186" cy="58" r="7"/></g>
        ${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${360 + i * 44} 100)"><ellipse cx="0" cy="6" rx="18" ry="20" fill="#e5a823" stroke="#a87412" stroke-width="3"/><path d="M-20 -6q20-18 40 0q-20 6-40 0z" fill="#8a5a2b"/></g>`).join('')}
        <path d="M342 150h220" stroke="#2a2118" stroke-width="3"/><path d="M342 142v16M562 142v16" stroke="#2a2118" stroke-width="3"/><text x="452" y="174" text-anchor="middle" font-size="16" font-weight="800">10 см</text></svg>`,
      body: `<p class="say"><b class="n">Инспектор Кина:</b> В калта на ливадата има отпечатък! Нямаме линийка, но имаме жълъди. <b>5 жълъда</b>, наредени един до друг, са дълги точно <b>10 см</b>. А отпечатъкът е дълъг колкото <b>2 жълъда и още 3 см</b>.</p>
        <div class="task">Колко сантиметра е дълга стъпката на крадеца?</div>`,
      input: 'num', answer: '7',
      hints: ['Ако 5 жълъда са 10 см, колко е дълъг един жълъд?', 'Един жълъд е 2 см. Значи 2 жълъда са 4 см. Добави още 3 см.'],
      clue: 'Стъпката на крадеца е дълга <b>7 см</b>!',
    },
    { // 5 Участъкът — обвинение
      title: 'Участъкът: кой е крадецът?',
      accuse: true,
      clue: 'Крадецът е <b>Сия совата</b>. Тя призна: взела жълъда, за да го нарисува в книгата си, но после го скрила в <b>Старата гора</b> и забравила точно къде!',
    },
    { // 6 Мостът — триъгълници
      title: 'Мостът над реката',
      scene: `<svg class="scene" viewBox="0 0 600 230"><rect width="600" height="230" fill="#dbeaf5"/><path d="M0 200q150-20 300 0t300 0V230H0z" fill="#6fa8d6"/>
        <g stroke="#5a3a1b" stroke-width="5" fill="none" stroke-linejoin="round"><path d="M300 20L100 190H500Z"/><path d="M300 20L233 190M300 20L367 190"/><path d="M200 105H400"/></g>
</svg>`,
      body: `<p class="say"><b class="n">Бобърът Бобо</b> (пазачът на моста): Мостът е вдигнат. Ще го пусна, ако ми кажеш колко <b>триъгълника</b> има в конструкцията му. Внимавай — броят се и малките, и големите!</p>
        <div class="task">Колко триъгълника има на рисунката?</div>`,
      input: 'num', answer: '12',
      hints: ['Започни с горната част (над хоризонталната греда). Там има 3 малки триъгълника. Колко триъгълника стават, ако слепиш 2 съседни? А всичките 3?', 'Горе са 3 + 2 + 1 = 6 триъгълника. Същото става и с големите триъгълници, които стигат до долу. Колко са общо?'],
      clue: 'Мостът се спусна! Пътят към <b>Старата гора</b> е свободен.',
    },
    { // 7 Старата гора — гатанка + редица
      title: 'Старата гора',
      final: true,
    },
  ];
  const N = P.length;

  /* ---------- карта ---------- */
  function mapSVG() {
    const st = S.step;
    let s = `<defs><pattern id="grass" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#cfe3b0"/><path d="M8 30l3-8 3 8M26 14l3-8 3 8" stroke="#9cc077" stroke-width="2" fill="none"/></pattern></defs>
      <rect width="1000" height="720" rx="14" fill="url(#grass)"/>
      <path d="M0 470q160-40 320 10t340-10t340 20v70q-170-30-340-10t-340-10t-320 10z" fill="#7fb6dd"/><path d="M0 492q160-30 320 10t340-10t340 16" stroke="#b9dcf2" stroke-width="4" fill="none"/>
      ${[[520, 640], [560, 600], [700, 590], [760, 650], [820, 610], [880, 660], [460, 670], [940, 600]].map(([x, y]) => `<g><rect x="${x - 5}" y="${y}" width="10" height="26" fill="#6b4520"/><path d="M${x} ${y - 60}l26 64h-52z" fill="#2f7a44"/><path d="M${x} ${y - 82}l20 46h-40z" fill="#3c8f52"/></g>`).join('')}
      ${[[60, 300], [520, 230], [940, 180], [100, 640]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="24" fill="#5fa05a"/><rect x="${x - 4}" y="${y + 18}" width="8" height="18" fill="#6b4520"/></g>`).join('')}`;
    // пътечка
    s += `<path d="M${LOC.map(l => `${l.x} ${l.y + 40}`).join(' L')}" fill="none" stroke="#a88a5a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
      <path d="M${LOC.slice(0, Math.min(st + 1, N)).map(l => `${l.x} ${l.y + 40}`).join(' L')}" fill="none" stroke="#c8372d" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round" stroke-linejoin="round"/>`;
    const art = {
      museum: `<rect x="-58" y="-20" width="116" height="60" fill="#efe4c6" stroke="#8a7a5a" stroke-width="3"/><path d="M-66-20L0-56 66-20z" fill="#d9c9a0" stroke="#8a7a5a" stroke-width="3"/>${[-40, -14, 14, 40].map(x => `<rect x="${x - 5}" y="-14" width="10" height="50" fill="#fffdf6"/>`).join('')}`,
      bakery: `<rect x="-50" y="-30" width="100" height="70" fill="#e8c98e" stroke="#a8682a" stroke-width="3"/><path d="M-58-30h116l-10 20H-48z" fill="#d8443a"/><rect x="-14" y="6" width="28" height="34" fill="#8a5a2b"/><path d="M-30-62h14v24h-14z" fill="#9a8a7a"/>`,
      tower: `<rect x="-24" y="-70" width="48" height="110" fill="#b9a586" stroke="#7a6446" stroke-width="3"/><path d="M-32-70L0-96 32-70z" fill="#8a4a2a"/><circle cx="0" cy="-44" r="15" fill="#fffdf6" stroke="#5a3a1b" stroke-width="3"/><path d="M0-44v-10M0-44h7" stroke="#222" stroke-width="2.5"/>`,
      square: `<ellipse cx="0" cy="26" rx="56" ry="16" fill="#b8c4cc" stroke="#7a8a94" stroke-width="3"/><rect x="-8" y="-20" width="16" height="44" fill="#b8b2a6"/><path d="M0-20q-26-26 0-42q26 16 0 42" fill="#bfe0f2"/><g fill="#1e2430"><ellipse cx="-40" cy="10" rx="9" ry="7"/><ellipse cx="40" cy="8" rx="9" ry="7"/></g>`,
      meadow: `<ellipse cx="0" cy="20" rx="60" ry="26" fill="#a3c97a"/><ellipse cx="-6" cy="20" rx="26" ry="14" fill="#8a6a44"/><g fill="#5a4026"><ellipse cx="-6" cy="22" rx="6" ry="9"/><circle cx="-12" cy="10" r="2.5"/><circle cx="-6" cy="8" r="2.5"/><circle cx="0" cy="10" r="2.5"/></g>${[[-44, 0], [40, -4], [30, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f0c232"/>`).join('')}`,
      police: `<rect x="-56" y="-30" width="112" height="70" fill="#d6e2f0" stroke="#3a5a8a" stroke-width="3"/><rect x="-60" y="-44" width="120" height="16" fill="#3a5a8a"/><text x="0" y="-32" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">УЧАСТЪК</text><rect x="-14" y="6" width="28" height="34" fill="#3a5a8a"/><circle cx="0" cy="-56" r="7" fill="#2d6fb5"/>`,
      bridge: `<path d="M-70 26q70-46 140 0" fill="none" stroke="#8a5a2b" stroke-width="10"/><path d="M-70 26h140" stroke="#6b4520" stroke-width="6"/>${[-46, -22, 0, 22, 46].map(x => `<path d="M${x} 26v${-Math.round(26 - Math.abs(x) * .3)}" stroke="#6b4520" stroke-width="4"/>`).join('')}`,
      forest: `<rect x="-14" y="-30" width="28" height="70" fill="#6b4520"/><ellipse cx="0" cy="-8" rx="7" ry="10" fill="#2a1a0c"/><circle cx="0" cy="-58" r="44" fill="#2f7a44"/><circle cx="-30" cy="-40" r="26" fill="#3c8f52"/><circle cx="30" cy="-40" r="26" fill="#3c8f52"/>`,
    };
    LOC.forEach((l, i) => {
      const locked = i > st, cur = i === st && !S.done, solved = i < st || S.done;
      s += `<g class="loc ${locked ? 'locked' : ''} ${cur ? 'cur' : ''}" data-i="${i}" tabindex="${locked ? -1 : 0}" role="button" aria-label="${l.name}${locked ? ' (заключено)' : ''}">
        <g transform="translate(${l.x} ${l.y})">${cur ? `<circle class="ring" cx="0" cy="0" r="34" fill="none" stroke="#c8372d" stroke-width="5"/>` : ''}
        <g class="pin"><g class="art">${art[l.id]}</g>
        <rect x="${-l.name.length * 5.4 - 12}" y="46" width="${l.name.length * 10.8 + 24}" height="30" rx="15" fill="${solved ? '#2f5d3a' : locked ? '#9a907c' : '#c8372d'}"/>
        <text x="0" y="67" text-anchor="middle" font-family="Rubik" font-weight="700" font-size="17" fill="#fff">${i + 1}. ${l.name}</text>
        ${solved ? `<g transform="translate(${l.name.length * 5.4 + 16} 50)"><circle r="13" fill="#e5a823" stroke="#fff" stroke-width="3"/><path d="M-6 0l4 5 8-9" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>` : ''}
        ${locked ? `<g transform="translate(0 -6)"><rect x="-14" y="-4" width="28" height="22" rx="4" fill="#6b5d45"/><path d="M-8-4v-6a8 8 0 0 1 16 0v6" stroke="#6b5d45" stroke-width="4" fill="none"/></g>` : ''}</g></g></g>`;
    });
    return s;
  }
  function renderMap() {
    const m = $('#map'); m.innerHTML = mapSVG();
    m.querySelectorAll('.loc').forEach(g => {
      const go = () => { const i = +g.dataset.i; if (i > S.step) { toast('Първо разреши загадката на предишното място.'); return; } AU.init(); AU.tap(); openLoc(i); };
      g.onclick = go; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
    });
    $('#mapTip').textContent = S.done ? 'Делото е разкрито! Браво, детективе!' : `Следващо място: ${S.step + 1}. ${LOC[S.step].name}`;
  }

  /* ---------- тефтер ---------- */
  function renderBook() {
    $('#suspects').innerHTML = SUS.map(s => `<button class="sus ${S.out.includes(s.id) ? 'out' : ''}" data-id="${s.id}" aria-pressed="${S.out.includes(s.id)}">${face(s)}<span>${susInfo(s)}</span></button>`).join('');
    $('#suspects').querySelectorAll('.sus').forEach(b => b.onclick = () => { const id = b.dataset.id; S.out = S.out.includes(id) ? S.out.filter(x => x !== id) : [...S.out, id]; AU.tap(); save(); renderBook(); });
    $('#clues').innerHTML = S.clues.length ? S.clues.map((c, i) => `<li class="${i === S.clues.length - 1 && !S.seenBook ? 'new' : ''}">${P[c].clue}</li>`).join('') : '<li class="none">Още няма улики. Тръгни към музея!</li>';
    $('#progT').textContent = `${Math.min(S.step, N)} от ${N} места`;
    $('#newDot').hidden = S.seenBook;
  }
  const render = () => { renderMap(); renderBook(); };

  /* ---------- модален прозорец ---------- */
  function modal(html, bind) { $('#mBody').innerHTML = html; $('#modal').hidden = false; $('.panel').scrollTop = 0; bind && bind($('#mBody')); }
  const close = () => { $('#modal').hidden = true; render(); };
  const toast = m => { const t = $('#toast'); t.innerHTML = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); };
  function hintsHTML(i) {
    const p = P[i], u = S.hints[i] || 0;
    if (!p.hints) return '';
    return `<div class="hints">${p.hints.slice(0, u).map((h, k) => `<p class="hint"><b>Подсказка ${k + 1}:</b> ${h}</p>`).join('')}${u < p.hints.length ? `<button class="btn ghost hintBtn">Подсказка (${u + 1} от ${p.hints.length})</button>` : ''}</div>`;
  }
  function bindHints(r, i) { const b = r.querySelector('.hintBtn'); if (b) b.onclick = () => { S.hints[i] = (S.hints[i] || 0) + 1; save(); AU.tap(); openLoc(i); }; }
  function wrong(r, i, msg) { S.wrong[i] = (S.wrong[i] || 0) + 1; save(); AU.bad(); const a = r.querySelector('.answer') || r; a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); toast(msg || 'Не е това. Опитай пак — можеш!'); }
  function solved(i) {
    if (!S.clues.includes(i)) S.clues.push(i);
    S.step = Math.max(S.step, i + 1); S.seenBook = false; save(); AU.clue();
    const next = LOC[i + 1];
    modal(`<h2>Нова улика!</h2><div class="clueCard"><small>УЛИКА № ${S.clues.length}</small>${P[i].clue}</div>
      ${i < 4 ? `<p class="center small">Отвори тефтера и зачеркни заподозрените, които <b>не пасват</b> на тази улика.</p>` : ''}
      <div class="row" style="justify-content:center"><button class="btn green toBook">Към тефтера</button>${next ? `<button class="btn ghost toMap">Към: ${next.name}</button>` : ''}</div>`, r => {
      r.querySelector('.toBook').onclick = () => { close(); view('book'); };
      const m = r.querySelector('.toMap'); if (m) m.onclick = () => { close(); view('map'); };
    });
  }
  function answerHTML(p) {
    if (p.input === 'num') return `<div class="answer"><input class="ans1" inputmode="numeric" maxlength="4" aria-label="отговор"><button class="btn check">Провери</button></div>`;
    if (p.input === 'word') return `<div class="answer"><input class="ans1 wide" maxlength="12" aria-label="паролата" autocapitalize="characters"><button class="btn check">Отключи</button></div>`;
    if (p.input === 'time') return `<div class="answer"><input class="hh" inputmode="numeric" maxlength="2" aria-label="часове"><span class="colon">:</span><input class="hh mm" inputmode="numeric" maxlength="2" aria-label="минути"><button class="btn check">Провери</button></div>`;
    if (p.input === 'color') return `<div class="choices answer">${Object.entries(SC).map(([k, [n, h]]) => `<button class="choice sw" data-c="${k}"><span class="dot" style="background:${h}"></span>${n}</button>`).join('')}</div>`;
    return '';
  }
  function openLoc(i) {
    const p = P[i];
    if (p.accuse) return accuse(i);
    if (p.final) return forest(i);
    const done = S.clues.includes(i);
    modal(`<h2>${p.title}</h2>${p.scene}${p.body}${done ? `<div class="clueCard"><small>ТВОЯТА УЛИКА</small>${p.clue}</div>` : answerHTML(p) + hintsHTML(i)}`, r => {
      if (done) return;
      bindHints(r, i);
      const norm = v => String(v).trim().toUpperCase().replace(/\s+/g, '');
      const check = val => { if (norm(val) === norm(p.answer)) { AU.ok(); setTimeout(() => solved(i), 350); } else wrong(r, i); };
      if (p.input === 'color') r.querySelectorAll('.choice').forEach(b => b.onclick = () => check(b.dataset.c));
      else {
        const go = () => { if (p.input === 'time') { const [h, m] = r.querySelectorAll('.hh'); check(`${+h.value}:${String(+m.value).padStart(2, '0')}`); } else check(r.querySelector('.ans1').value); };
        r.querySelector('.check').onclick = go;
        r.querySelectorAll('input').forEach((inp, k, all) => { inp.onkeydown = e => { if (e.key === 'Enter') go(); }; if (p.input === 'time') inp.oninput = () => { if (inp.value.length === 2 && all[k + 1]) all[k + 1].focus(); }; });
        setTimeout(() => r.querySelector('input')?.focus({ preventScroll: true }), 60);
      }
    });
  }
  function whyNot(s) {
    if (!s.g) return `${s.name} не носи очила, а крадецът носи (улика 1).`;
    if (s.h >= 100) return `${s.name} е висок ${s.h} см — нямаше да мине под сенника, без да се наведе (улика 2).`;
    if (s.id === 'liza' || s.id === 'bobo') return `${s.name} е бил на кино по време на кражбата (улика 3).`;
    if (s.sc !== 'yellow') return `Шалът на ${s.name} е ${SC[s.sc][0]}, а на крадеца — жълт (улика 4).`;
    if (s.f !== 7) return `Стъпката на ${s.name} е ${s.f} см, а на крадеца — 7 см (улика 5).`;
    return '';
  }
  function accuse(i) {
    if (S.clues.includes(i)) return modal(`<h2>${P[i].title}</h2><div class="clueCard"><small>РАЗКРИТО</small>${P[i].clue}</div><div class="center">${face(SUS.find(s => s.id === THIEF))}</div>`, r => { r.querySelector('.center svg').style.width = '160px'; });
    let pick = null;
    modal(`<h2>${P[i].title}</h2><p class="say"><b class="n">Инспектор Кина:</b> Имаш пет улики. Погледни тефтера и помисли кой отговаря на <b>всичките</b>. Когато си сигурен — посочи крадеца.</p>
      <ol class="small">${S.clues.filter(c => c < 5).map(c => `<li>${P[c].clue}</li>`).join('')}</ol>
      <div class="susPick">${SUS.map(s => `<button data-id="${s.id}" class="${S.out.includes(s.id) ? 'dim' : ''}">${face(s)}${s.name}</button>`).join('')}</div>
      <div class="answer"><button class="btn check" disabled>Обвинявам!</button></div>`, r => {
      r.querySelectorAll('.susPick button').forEach(b => b.onclick = () => { pick = b.dataset.id; r.querySelectorAll('.susPick button').forEach(x => x.classList.toggle('sel', x === b)); r.querySelector('.check').disabled = false; AU.tap(); });
      r.querySelector('.check').onclick = () => {
        if (pick === THIEF) { AU.ok(); setTimeout(() => solved(i), 350); return; }
        wrong(r, i, 'Не е той! ' + whyNot(SUS.find(s => s.id === pick)));
      };
    });
  }
  function forest(i) {
    const stage = S.sel.forest || 0;
    const trees = [['гъба', t => `<path d="M${t}-10q0-22 22-22t22 22z" fill="#d8443a"/><rect x="${t + 16}" y="-10" width="12" height="16" fill="#f3e6c8"/><circle cx="${t + 12}" cy="-20" r="3" fill="#fff"/><circle cx="${t + 30}" cy="-22" r="3" fill="#fff"/>`],
      ['звезда', t => `<path d="M${t + 22}-34l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#f0c232"/>`],
      ['листо', t => `<path d="M${t + 4} 0q6-34 40-36q-4 34-40 36z" fill="#3c8f52"/><path d="M${t + 4} 0l34-30" stroke="#24492d" stroke-width="2"/>`],
      ['перо', t => `<path d="M${t + 6} 4q10-40 36-40q-6 34-36 40z" fill="#c9b6e8"/><path d="M${t + 6} 4l30-34" stroke="#6b5a8a" stroke-width="2"/>`]];
    const order = [2, 0, 3, 1];
    const treeSVG = k => `<svg viewBox="0 0 120 170"><rect x="45" y="70" width="30" height="100" fill="#6b4520"/><circle cx="60" cy="56" r="48" fill="#2f7a44"/><circle cx="30" cy="72" r="26" fill="#3c8f52"/><circle cx="90" cy="72" r="26" fill="#3c8f52"/><g transform="translate(16 150)"><rect x="12" y="-46" width="60" height="50" rx="10" fill="#fffdf6" stroke="#8a7a5a" stroke-width="2"/>${trees[k][1](20)}</g></svg>`;
    if (stage === 0) {
      return modal(`<h2>Старата гора</h2><p class="say"><b class="n">Сия совата:</b> Ох, срамота ме е… Скрих жълъда в хралупата на едно от тези четири дървета. Помня само гатанката, която издълбах на табелката му:</p>
        <div class="task center" style="font-size:20px"><i>„Има шапка, а глава няма.<br>Има крак, а обувка няма.“</i></div>
        <p class="center small">Коя табелка отговаря на гатанката?</p>
        <div class="trees answer">${order.map(k => `<button data-k="${k}" aria-label="${trees[k][0]}">${treeSVG(k)}</button>`).join('')}</div>${hintsHTML(i)}`, r => {
        bindHints(r, i);
        r.querySelectorAll('.trees button').forEach(b => b.onclick = () => { if (+b.dataset.k === 0) { AU.ok(); S.sel.forest = 1; save(); setTimeout(() => forest(i), 350); } else wrong(r, i, 'В тази хралупа има само шишарки. Помисли пак над гатанката!'); });
      });
    }
    modal(`<h2>Хралупата с гъбата</h2>
      <svg class="scene" viewBox="0 0 600 200"><rect width="600" height="200" fill="#3a5a3a"/><rect x="200" y="0" width="200" height="200" fill="#6b4520"/><ellipse cx="300" cy="110" rx="60" ry="70" fill="#2a1a0c"/><rect x="250" y="90" width="100" height="70" rx="8" fill="#8a5a2b" stroke="#e5a823" stroke-width="4"/><rect x="285" y="112" width="30" height="26" rx="4" fill="#e5a823"/>
        <text x="300" y="40" text-anchor="middle" font-size="26" font-weight="800" fill="#f6efdc">2 · 5 · 11 · 23 · ?</text></svg>
      <p class="say"><b class="n">Сия:</b> Жълъдът е в това сандъче! Заключих го с катинар. Кодът е <b>следващото число</b> от редицата, която издълбах над хралупата.</p>
      <div class="task center" style="font-size:22px"><b>2, 5, 11, 23, ?</b></div>
      ${hintsHTML(i).replace(/Подсказка \(/, 'Подсказка (')}
      <div class="answer"><input class="ans1" inputmode="numeric" maxlength="3" aria-label="кодът"><button class="btn check">Отвори сандъчето</button></div>`, r => {
      const b = r.querySelector('.hintBtn'); if (b) b.onclick = () => { S.hints[i] = (S.hints[i] || 0) + 1; save(); AU.tap(); forest(i); };
      const go = () => { if (r.querySelector('.ans1').value.trim() === '47') { AU.win(); finish(); } else wrong(r, i); };
      r.querySelector('.check').onclick = go; r.querySelector('.ans1').onkeydown = e => { if (e.key === 'Enter') go(); };
      setTimeout(() => r.querySelector('.ans1').focus({ preventScroll: true }), 60);
    });
  }
  P[7].hints = ['Гатанката: какво в гората има „шапка“ и „крак“ (пънче)? А за редицата: виж с колко се увеличава всяко число.', 'За редицата: 2 · 2 + 1 = 5, 5 · 2 + 1 = 11… Продължи по същия начин.'];

  function finish() {
    S.done = true; S.step = N; save(); renderBook(); $('#toast').classList.remove('on');
    const hints = Object.values(S.hints).reduce((a, b) => a + b, 0), wr = Object.values(S.wrong).reduce((a, b) => a + b, 0);
    const stars = 3 - (hints > 4 ? 1 : 0) - (hints > 9 ? 1 : 0);
    modal(`<h2>Делото е разкрито!</h2>
      <svg class="scene" viewBox="0 0 600 170"><rect width="600" height="170" rx="12" fill="#2f5d3a"/>${[[80, 40], [520, 50], [150, 130], [470, 130], [300, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f0c232"/>`).join('')}
        <g transform="translate(300 95)"><path d="M-34-12C-34 20-16 46 0 56C16 46 34 20 34-12z" fill="#f0c232" stroke="#a87412" stroke-width="4"/><path d="M-14 0q-4 20 6 36" stroke="#fff6c8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><path d="M-42-10q0-30 42-30q42 0 42 30q-42 10-84 0z" fill="#8a5a2b" stroke="#5a3a1b" stroke-width="3"/><path d="M0-40q2-14 10-20" stroke="#5a3a1b" stroke-width="6" fill="none" stroke-linecap="round"/></g></svg>
      <p>Златният жълъд е обратно в музея, точно навреме за олимпиадата! Сия се извини на всички и обеща следващия път първо да пита. А в книгата си нарисува жълъда… и <b>теб</b> — най-умния детектив в гората.</p>
      <div class="cert"><p class="small">ГРАМОТА</p><h3>Детектив ${esc(S.name)}</h3><p>разкри загадката на Златния жълъд</p><div class="stars">${[0, 1, 2].map(k => `<span class="${k < stars ? 'on' : ''}">★</span>`).join('')}</div><p class="small">подсказки: ${hints} · грешни опити: ${wr}</p></div>
      <div class="row" style="justify-content:center"><button class="btn green closeW">Към картата</button><button class="btn ghost again">Нова игра</button></div>`, r => {
      r.querySelector('.closeW').onclick = close;
      const a = r.querySelector('.again'); a.onclick = () => { if (a.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } else { a.dataset.sure = 1; a.textContent = 'Сигурен ли си? Натисни пак'; } };
    });
  }

  /* ---------- учител ---------- */
  function teacher() {
    modal(`<h2>За учителя</h2><p>Въведете ПИН:</p><div class="answer"><input class="ans1" inputmode="numeric" maxlength="4" aria-label="ПИН"><button class="btn check">Вход</button></div>`, r => {
      const go = () => {
        if (r.querySelector('.ans1').value !== PIN) { wrong(r, 0, 'Грешен ПИН.'); return; }
        const rows = [['1. Музеят', 'ЖЪЛЪД (7, 27, 12, 27, 5)'], ['2. Пекарната', '10 кифлички (10 + 20 + 15 = 45)'], ['3. Кулата', '17:45'], ['4. Площадът', 'жълт (лъже Ема)'], ['5. Ливадата', '7 см (жълъд = 2 см)'], ['6. Участъкът', 'Сия совата'], ['7. Мостът', '12 триъгълника (6 горе + 6 големи)'], ['8. Старата гора', 'дървото с гъбата; код 47 (×2 + 1)']];
        modal(`<h2>За учителя</h2><p class="small">Детектив: <b>${esc(S.name)}</b>. Стигнал до място ${Math.min(S.step + 1, N)} от ${N}.</p><table class="ans">${rows.map(([a, b], k) => `<tr><td>${a}</td><td><b>${b}</b></td><td class="small">${k < S.step || S.done ? 'решено' : ''}${S.hints[k] ? ` · подск. ${S.hints[k]}` : ''}${S.wrong[k] ? ` · грешки ${S.wrong[k]}` : ''}</td></tr>`).join('')}</table>
          <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost skip">Отключи следващото място</button><button class="btn ghost reset">Нова игра</button></div>`, r2 => {
          r2.querySelector('.skip').onclick = () => { if (S.step < N - 1) { if (!S.clues.includes(S.step)) S.clues.push(S.step); S.step++; save(); toast('Отключено.'); close(); } };
          const rs = r2.querySelector('.reset'); rs.onclick = () => { if (rs.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); } else { rs.dataset.sure = 1; rs.textContent = 'Сигурни ли сте? Натиснете пак'; } };
        });
      };
      r.querySelector('.check').onclick = go; r.querySelector('.ans1').onkeydown = e => { if (e.key === 'Enter') go(); };
    });
  }

  /* ---------- изгледи и старт ---------- */
  function view(v) {
    document.querySelectorAll('#mTabs button').forEach(b => b.classList.toggle('cur', b.dataset.v === v));
    document.querySelectorAll('.view').forEach(s => s.classList.toggle('cur', s.dataset.v === v));
    if (v === 'book') { S.seenBook = true; save(); renderBook(); if (matchMedia('(min-width: 861px)').matches) $('#book').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  document.querySelectorAll('#mTabs button').forEach(b => b.onclick = () => view(b.dataset.v));
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('.x')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) close(); });
  $('#bTeacher').onclick = teacher;
  $('#bSound').onclick = () => { AU.init(); AU.on = !AU.on; $('#bSound').textContent = 'Звук: ' + (AU.on ? 'да' : 'не'); };
  function start(cont) {
    $('#intro').hidden = true; $('#app').hidden = false; $('#detName').textContent = S.name; render();
    if (!cont) modal(`<h2>Добре дошъл, детектив ${esc(S.name)}!</h2><p class="say"><b class="n">Инспектор Кина:</b> Ето картата на селцето. Червената пътечка води от място на място. Започни от <b>Музея</b> — там е станала кражбата. А в тефтера ще събираме уликите и ще зачеркваме заподозрените.</p><p>Имаме <b>8 заподозрени</b>. Само един от тях е крадецът!</p><div class="row" style="justify-content:center"><button class="btn go1">Към музея!</button></div>`, r => r.querySelector('.go1').onclick = () => openLoc(0));
  }
  const saved = load();
  if (saved && saved.name) { $('#contBox').hidden = false; $('#contName').textContent = saved.name; }
  $('#btnCont').onclick = () => { AU.init(); S = saved; start(true); };
  $('#startForm').onsubmit = e => { e.preventDefault(); const n = $('#nameIn').value.trim(); if (n.length < 2) { $('#nameErr').hidden = false; return; } AU.init(); S = fresh(n); save(); start(false); };
  window.ZJ = { get S() { return S; }, P, openLoc };
}
