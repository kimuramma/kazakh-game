/* «Математика и логика» — генераторы заданий (RU + KK).
   Каждый навык создаёт задание с новыми числами. Ответ всегда вычисляется кодом.
   Файл работает и в браузере (window.MATH), и в node (require) — для автотестов. */
(function (root) {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 4 знака без пробела (3200), 5+ знаков группами по 3 (30 200)
function fmt(n) { const s = String(n); return Math.abs(n) < 10000 ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }
const T = (L, ru, kk) => L === 'kk' ? kk : ru;

/* ---------- числа словами ---------- */
const RU1 = ['ноль','один','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать'];
const RU10 = ['','','двадцать','тридцать','сорок','пятьдесят','шестьдесят','семьдесят','восемьдесят','девяносто'];
const RU100 = ['','сто','двести','триста','четыреста','пятьсот','шестьсот','семьсот','восемьсот','девятьсот'];
function ruPl(n, f) { const a = n % 100, b = n % 10; if (a >= 11 && a <= 14) return f[2]; if (b === 1) return f[0]; if (b >= 2 && b <= 4) return f[1]; return f[2]; }
function ru3(n, fem) {
  const w = [], h = Math.floor(n / 100), r = n % 100;
  if (h) w.push(RU100[h]);
  if (r >= 20) { w.push(RU10[Math.floor(r / 10)]); if (r % 10) w.push(fem && r % 10 <= 2 ? ['', 'одна', 'две'][r % 10] : RU1[r % 10]); }
  else if (r) w.push(fem && r <= 2 ? ['', 'одна', 'две'][r] : RU1[r]);
  return w.join(' ');
}
function ruWords(n) {
  if (n === 0) return 'ноль';
  const G = [[1e9, ['миллиард', 'миллиарда', 'миллиардов'], false], [1e6, ['миллион', 'миллиона', 'миллионов'], false], [1e3, ['тысяча', 'тысячи', 'тысяч'], true]];
  const w = [];
  for (const [v, f, fem] of G) { const g = Math.floor(n / v) % 1000; if (g) w.push(g === 1 ? f[0] : ru3(g, fem) + ' ' + ruPl(g, f)); }
  if (n % 1000) w.push(ru3(n % 1000, false));
  return w.join(' ');
}
const KK1 = ['','бір','екі','үш','төрт','бес','алты','жеті','сегіз','тоғыз'];
const KK10 = ['','он','жиырма','отыз','қырық','елу','алпыс','жетпіс','сексен','тоқсан'];
function kk3(n) {
  const w = [], h = Math.floor(n / 100), r = n % 100;
  if (h) w.push(h === 1 ? 'жүз' : KK1[h] + ' жүз');
  if (r >= 10) w.push(KK10[Math.floor(r / 10)]);
  if (r % 10) w.push(KK1[r % 10]);
  return w.join(' ');
}
function kkWords(n) {
  if (n === 0) return 'нөл';
  const w = [], b = Math.floor(n / 1e9) % 1000, m = Math.floor(n / 1e6) % 1000, t = Math.floor(n / 1e3) % 1000;
  if (b) w.push(kk3(b) + ' миллиард');
  if (m) w.push(kk3(m) + ' миллион');
  if (t) w.push(t === 1 ? 'мың' : kk3(t) + ' мың');
  if (n % 1000) w.push(kk3(n % 1000));
  return w.join(' ');
}
const words = (n, L) => L === 'kk' ? kkWords(n) : ruWords(n);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ---------- конструкторы заданий ---------- */
// choice: варианты уникальны, верный один
function choice(q, right, wrong, why, key) {
  const seen = new Set([String(right)]), w = [];
  for (const x of wrong) { const s = String(x); if (!seen.has(s)) { seen.add(s); w.push(x); } if (w.length === 3) break; }
  const opts = shuffle([right, ...w]);
  return { kind: 'choice', q, opts: opts.map(String), ok: opts.indexOf(right), why, key };
}
const input = (q, ans, why, key, extra) => Object.assign({ kind: 'input', q, ans: String(ans), why, key }, extra || {});
const tf = (q, truth, why, key) => ({ kind: 'tf', q, ans: !!truth, why, key });
// q и why — объекты {ru,kk}; задание собирается в нужном языке на месте
const nearMiss = (n, ds) => ds.map(d => n + d).filter(x => x >= 0 && x !== n);

/* ---------- арифметика уровня 0 (для повторения) ---------- */
function arith(op, a, b, L, d) {
  const c = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
  const sign = { '+': '+', '−': '−', '×': '×', ':': ':' }[op];
  const chk = op === '+' ? T(L, `Проверка: ${fmt(c)} − ${fmt(b)} = ${fmt(a)}`, `Тексеру: ${fmt(c)} − ${fmt(b)} = ${fmt(a)}`)
    : op === '−' ? T(L, `Проверка: ${fmt(c)} + ${fmt(b)} = ${fmt(a)}`, `Тексеру: ${fmt(c)} + ${fmt(b)} = ${fmt(a)}`)
    : op === '×' ? T(L, `${a} × ${b}: это ${b} раз по ${a}`, `${a} × ${b}: ${a} санын ${b} рет қосу`)
    : T(L, `Проверка: ${b} × ${c} = ${a}`, `Тексеру: ${b} × ${c} = ${a}`);
  const key = `${a}${op}${b}`;
  const form = d >= 3 ? pick(['input', 'missing', 'tf', 'choice']) : d === 2 ? pick(['input', 'missing', 'choice']) : pick(['input', 'choice']);
  const errs = op === '×' || op === ':' ? nearMiss(c, [1, -1, op === '×' ? a : 2, op === '×' ? -a : -2, op === '×' ? b : 1]) : nearMiss(c, [1, -1, 10, -10, 2]);
  if (form === 'input') return input(`${fmt(a)} ${sign} ${fmt(b)} = ?`, c, chk, key);
  if (form === 'choice') return choice(`${fmt(a)} ${sign} ${fmt(b)} = ?`, c, shuffle(errs), chk, key);
  if (form === 'missing') return input(`${fmt(a)} ${sign} ? = ${fmt(c)}`, b, chk, key + 'm');
  const wrongC = pick(errs), truth = Math.random() < 0.5;
  const shown = truth ? c : wrongC;
  return tf(T(L, `Верно ли: ${fmt(a)} ${sign} ${fmt(b)} = ${fmt(shown)}?`, `Дұрыс па: ${fmt(a)} ${sign} ${fmt(b)} = ${fmt(shown)}?`), truth,
    T(L, `${fmt(a)} ${sign} ${fmt(b)} = ${fmt(c)}`, `${fmt(a)} ${sign} ${fmt(b)} = ${fmt(c)}`), key + 't' + shown);
}

const SK = {};
function skill(id, def) { def.id = id; SK[id] = def; }

skill('add20', { lv: 0, name: { ru: 'Сложение до 20', kk: '20-ға дейін қосу' }, gen(d, L) {
  let a, b; if (d <= 1) { a = R(2, 8); b = R(1, 10 - a); } else { a = R(5, 9); b = R(11 - a, 9); }
  if (Math.random() < .5) [a, b] = [b, a]; return arith('+', a, b, L, d); } });
skill('sub20', { lv: 0, name: { ru: 'Вычитание до 20', kk: '20-ға дейін азайту' }, gen(d, L) {
  let a, b; if (d <= 1) { a = R(4, 10); b = R(1, a - 1); } else { a = R(11, 18); b = R(a - 9, 9); } return arith('−', a, b, L, d); } });
skill('add100', { lv: 0, name: { ru: 'Сложение до 100', kk: '100-ге дейін қосу' }, gen(d, L) {
  let a, b; do { a = R(12, 79); b = R(11, 99 - a); } while (b < 11 || (d >= 2) !== ((a % 10) + (b % 10) >= 10));
  return arith('+', a, b, L, d); } });
skill('sub100', { lv: 0, name: { ru: 'Вычитание до 100', kk: '100-ге дейін азайту' }, gen(d, L) {
  let a, b; if (Math.random() < .3) { a = 100; b = R(11, 89); } else { do { a = R(31, 99); b = R(11, a - 10); } while ((d >= 2) !== ((a % 10) < (b % 10))); }
  return arith('−', a, b, L, d); } });
skill('mul', { lv: 0, name: { ru: 'Таблица умножения', kk: 'Көбейту кестесі' }, gen(d, L) {
  const a = d <= 1 ? R(2, 5) : R(3, 9), b = R(2, 9); return arith('×', a, b, L, d); } });
skill('div', { lv: 0, name: { ru: 'Деление', kk: 'Бөлу' }, gen(d, L) {
  const b = d <= 1 ? R(2, 5) : R(3, 9), c = R(2, 9); return arith(':', b * c, b, L, d); } });
skill('cmp100', { lv: 0, name: { ru: 'Сравнение до 100', kk: '100-ге дейін салыстыру' }, gen(d, L) {
  let x = R(1, 9), y = R(1, 9); while (y === x) y = R(1, 9);
  const a = x * 10 + y, b = y * 10 + x;
  const s = a > b ? '>' : '<';
  return choice(`${a} ○ ${b}`, s, ['<', '>', '='].filter(z => z !== s),
    T(L, `Сначала сравниваем десятки: ${Math.floor(a / 10)} и ${Math.floor(b / 10)}`, `Алдымен ондықтарды салыстырамыз: ${Math.floor(a / 10)} және ${Math.floor(b / 10)}`), 'c' + a + b); } });

/* ---------- Тема 1.1 «Большие числа» ---------- */
// число с «дырками» (нулями) в разрядах, 4 знака
function num4(d) {
  const th = R(1, 9); let h = R(1, 9), t = R(1, 9), u = R(1, 9);
  if (d === 1) { t = 0; u = 0; }
  else if (d === 2) { if (Math.random() < .5) h = 0; else t = 0; }
  else { const z = pick([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1]]); if (z[0]) h = 0; if (z[1]) t = 0; if (z[2]) u = 0; }
  return { n: th * 1000 + h * 100 + t * 10 + u, th, h, t, u };
}
// типичные ошибки записи: потеряли/лишний ноль
function zeroErrors(n) {
  const s = String(n), out = new Set();
  const noZ = s.replace(/0+(?=[1-9])/, '');
  if (noZ !== s) out.add(+noZ);
  out.add(+(s.slice(0, 1) + '0' + s.slice(1)));
  const i = s.search(/0/); if (i > 0) out.add(+(s.slice(0, i) + s.slice(i + 1) + '0'));
  out.add(n * 10); out.add(Math.floor(n / 10));
  out.delete(n); return shuffle([...out]);
}
skill('thousand', { lv: 1, topic: '1.1', name: { ru: 'Тысячи', kk: 'Мыңдықтар' }, gen(d, L) {
  const f = d <= 1 ? pick(['w2n', 'n2w', 'fact']) : pick(['w2n', 'n2w', 'w2n_in']);
  const { n } = num4(d);
  const why = T(L, `${fmt(n)}: ${Math.floor(n / 1000)} тыс., ${Math.floor(n / 100) % 10} сот., ${Math.floor(n / 10) % 10} дес., ${n % 10} ед.`,
    `${fmt(n)}: ${Math.floor(n / 1000)} мыңдық, ${Math.floor(n / 100) % 10} жүздік, ${Math.floor(n / 10) % 10} ондық, ${n % 10} бірлік`);
  if (f === 'fact') {
    const F = pick([[T(L, 'Сколько сотен в одной тысяче?', 'Бір мыңда неше жүздік бар?'), 10, T(L, '10 × 100 = 1000', '10 × 100 = 1000')],
      [T(L, 'Сколько десятков в одной тысяче?', 'Бір мыңда неше ондық бар?'), 100, T(L, '100 × 10 = 1000', '100 × 10 = 1000')]]);
    return choice(F[0], F[1], [1000, F[1] === 10 ? 100 : 10, 1], F[2], 'f' + F[1]);
  }
  if (f === 'w2n') return choice(T(L, `Как записать цифрами: «${words(n, L)}»?`, `Цифрмен қалай жазылады: «${words(n, L)}»?`), fmt(n), zeroErrors(n).map(fmt), why, 'w' + n);
  if (f === 'w2n_in') return input(T(L, `Запишите цифрами: «${words(n, L)}»`, `Цифрмен жазыңыз: «${words(n, L)}»`), n, why, 'i' + n);
  return choice(T(L, `Как читается число ${fmt(n)}?`, `${fmt(n)} саны қалай оқылады?`), cap(words(n, L)), zeroErrors(n).map(x => cap(words(x, L))), why, 'r' + n);
},
  stmt(d, L, truth) { const { n } = num4(Math.max(2, d)); const m = truth ? n : pick(zeroErrors(n)), w = words(n, L); return { t: `${fmt(m)} — ${w}`, c: `${fmt(n)} — ${w}` }; } });

skill('compose', { lv: 1, topic: '1.1', name: { ru: 'Разрядные слагаемые', kk: 'Разрядтық қосылғыштар' }, gen(d, L) {
  const p = num4(d), parts = [p.th * 1000, p.h * 100, p.t * 10, p.u].filter(x => x);
  const why = T(L, 'Каждая цифра стоит на своём месте. Пустой разряд — ноль.', 'Әр цифрдың өз орны бар. Бос разрядқа нөл жазылады.');
  if (d >= 2 && Math.random() < .5 && parts.length >= 3) {
    const k = R(1, parts.length - 1), hid = parts[k];
    const shown = parts.map((x, i) => i === k ? '?' : fmt(x)).join(' + ');
    return input(`${fmt(p.n)} = ${shown}`, hid, why, 'h' + p.n + k);
  }
  return input(`${parts.map(fmt).join(' + ')} = ?`, p.n, why, 'c' + p.n);
},
  stmt(d, L, truth) { const p = num4(Math.max(2, d)), parts = [p.th * 1000, p.h * 100, p.t * 10, p.u].filter(x => x); const s = parts.reduce((a, b) => a + b, 0); const m = truth ? s : pick(zeroErrors(s)), e = parts.map(fmt).join(' + '); return { t: `${e} = ${fmt(m)}`, c: `${e} = ${fmt(s)}` }; } });

const PLACE = { ru: ['единиц', 'десятков', 'сотен', 'тысяч', 'десятков тысяч', 'сотен тысяч'], kk: ['бірліктер', 'ондықтар', 'жүздіктер', 'мыңдықтар', 'он мыңдықтар', 'жүз мыңдықтар'] };
skill('place', { lv: 1, topic: '1.1', name: { ru: 'Разряды числа', kk: 'Санның разрядтары' }, gen(d, L) {
  const len = d <= 1 ? 4 : d === 2 ? 5 : 6;
  let ds; do { ds = Array.from({ length: len }, (_, i) => i === 0 ? R(1, 9) : R(0, 9)); } while (new Set(ds).size < len - 1);
  const n = +ds.join(''), pos = R(0, len - 1), digit = ds[len - 1 - pos];
  if (Math.random() < .5 || digit === 0) {
    return choice(T(L, `Какая цифра в разряде ${PLACE.ru[pos]} в числе ${fmt(n)}?`, `${fmt(n)} санының ${PLACE.kk[pos]} разрядында қай цифр тұр?`),
      digit, shuffle([...new Set(ds)].filter(x => x !== digit)),
      T(L, `Считаем справа: единицы, десятки, сотни, тысячи…`, `Оңнан бастап санаймыз: бірліктер, ондықтар, жүздіктер, мыңдықтар…`), 'p' + n + pos);
  }
  const val = digit * Math.pow(10, pos), wrong = [0, 1, 2, 3, 4, 5].filter(k => k !== pos && k < len + 1).map(k => digit * Math.pow(10, k));
  return choice(T(L, `Что означает цифра ${digit} в числе ${fmt(n)}?`, `${fmt(n)} санындағы ${digit} цифры нені білдіреді?`), fmt(val), shuffle(wrong).map(fmt),
    T(L, `${digit} стоит в разряде ${PLACE.ru[pos]}: это ${fmt(val)}`, `${digit} цифры ${PLACE.kk[pos]} разрядында тұр: бұл ${fmt(val)}`), 'v' + n + pos);
} });

skill('million', { lv: 1, topic: '1.1', name: { ru: 'Миллионы и миллиарды', kk: 'Миллиондар мен миллиардтар' }, gen(d, L) {
  const f = d <= 1 ? pick(['zeros', 'fact', 'w2n']) : pick(['w2n', 'w2n', 'zeros', 'fact']);
  if (f === 'zeros') {
    const F = pick([['тысяча', 'мың', 3], ['миллион', 'миллион', 6], ['миллиард', 'миллиард', 9]]);
    return input(T(L, `Сколько нулей в записи числа «${F[0]}»?`, `«${F[1]}» санын цифрмен жазғанда неше нөл болады?`), F[2],
      T(L, 'Тысяча — 3 нуля, миллион — 6, миллиард — 9', 'Мың — 3 нөл, миллион — 6, миллиард — 9'), 'z' + F[2]);
  }
  if (f === 'fact') {
    const F = pick([[T(L, 'Сколько тысяч в одном миллионе?', 'Бір миллионда неше мың бар?'), 1000], [T(L, 'Сколько миллионов в одном миллиарде?', 'Бір миллиардта неше миллион бар?'), 1000],
      [T(L, 'Сколько раз по 1000 в числе 1 000 000?', '1 000 000 санында 1000 неше рет бар?'), 1000]]);
    return choice(F[0], fmt(F[1]), ['100', fmt(10000), '10'], T(L, '1000 × 1000 = 1 000 000', '1000 × 1000 = 1 000 000'), 'f' + F[0].length);
  }
  const big = pick([1e6, 1e6, 1e9]), a = R(1, 9);
  const b = big === 1e6 ? pick([R(1, 9) * 1e5, R(1, 9) * 1e5 + R(1, 9) * 1e3, R(10, 99) * 1e3]) : pick([R(1, 9) * 1e8, R(10, 99) * 1e6]);
  const n = a * big + b;
  const wr = [n * 10, n / 10, a * big + b * 10, a * big + b / 10, a * big / 1000 + b].filter(x => Number.isInteger(x) && x !== n && x > 0);
  return choice(T(L, `Как записать цифрами: «${words(n, L)}»?`, `Цифрмен қалай жазылады: «${words(n, L)}»?`), fmt(n), shuffle(wr).map(fmt),
    T(L, `Миллион — 6 нулей, миллиард — 9 нулей`, `Миллион — 6 нөл, миллиард — 9 нөл`), 'w' + n);
} });

function bigPair(d) {
  const len = d <= 1 ? 4 : d === 2 ? 5 : 6;
  const ds = Array.from({ length: len }, (_, i) => i === 0 ? R(1, 9) : R(0, 9));
  const a = +ds.join('');
  if (d <= 1 && Math.random() < .4) return [a, +ds.slice(0, len - 1).join('')]; // разное число цифр
  const e = ds.slice(), i = R(1, len - 1); let k; do { k = R(0, 9); } while (k === ds[i]); e[i] = k;
  if (Math.random() < .5 && i < len - 1) e[i + 1] = ds[i];   // «ловушка»: цифры похожи
  return [a, +e.join('')];
}
skill('compare', { lv: 1, topic: '1.1', name: { ru: 'Сравнение больших чисел', kk: 'Үлкен сандарды салыстыру' }, gen(d, L) {
  let a, b; do { [a, b] = bigPair(d); } while (a === b);
  const why = String(a).length !== String(b).length ? T(L, 'В каком числе больше цифр, то и больше', 'Қай санда цифр көп болса, сол сан үлкен')
    : T(L, 'Сравниваем слева направо до первой разной цифры', 'Солдан оңға қарай алғашқы сәйкес келмейтін цифрға дейін салыстырамыз');
  if (d >= 3 && Math.random() < .5) {
    const arr = [a, b]; while (arr.length < 4) { const [x] = bigPair(d); if (!arr.includes(x) && String(x).length === String(a).length) arr.push(x); }
    const mx = Math.max(...arr);
    return choice(T(L, 'Какое число самое большое?', 'Ең үлкен сан қайсы?'), fmt(mx), arr.filter(x => x !== mx).map(fmt), why, 'm' + arr.join());
  }
  if (d >= 2 && Math.random() < .4) {
    const arr = [a, b]; while (arr.length < 4) { const [x] = bigPair(d); if (!arr.includes(x)) arr.push(x); }
    return { kind: 'order', q: T(L, 'Расставьте от меньшего к большему', 'Сандарды кішіден үлкенге қарай орналастырыңыз'), items: shuffle(arr).map(fmt), ans: arr.slice().sort((x, y) => x - y).map(fmt), why, key: 'o' + arr.join() };
  }
  const s = a > b ? '>' : '<';
  return choice(`${fmt(a)} ○ ${fmt(b)}`, s, ['<', '>', '='].filter(z => z !== s), why, 'c' + a + '_' + b);
},
  stmt(d, L, truth) { let a, b; do { [a, b] = bigPair(Math.max(2, d)); } while (a === b); const r = a > b ? '>' : '<', s = truth ? r : (r === '>' ? '<' : '>'); return { t: `${fmt(a)} ${s} ${fmt(b)}`, c: `${fmt(a)} ${r} ${fmt(b)}` }; } });

function roundTo(n, p) { return Math.round(n / p) * p; } // .5 → вверх (для целых положительных верно)
const RP = { ru: { 10: 'десятков', 100: 'сотен', 1000: 'тысяч' }, kk: { 10: 'ондыққа', 100: 'жүздікке', 1000: 'мыңдыққа' } };
skill('round', { lv: 1, topic: '1.1', name: { ru: 'Округление', kk: 'Дөңгелектеу' }, gen(d, L) {
  const p = d <= 1 ? 10 : d === 2 ? 100 : pick([100, 1000]);
  let n; do { n = R(1000, 9999) + (d >= 3 ? R(1, 9) * 10000 : 0); } while (n % p === 0);
  const r = roundTo(n, p), down = Math.floor(n / p) * p, up = down + p;
  const other = [down, up].filter(x => x !== r)[0];
  const wrong = [other, roundTo(n, p === 10 ? 100 : 10), roundTo(n, p === 1000 ? 100 : 1000)].filter(x => x !== r);
  const nextDigit = Math.floor(n / (p / 10)) % 10;
  const why = T(L, `Смотрим на следующую цифру: ${nextDigit}. ${nextDigit >= 5 ? '5 и больше — вверх' : 'Меньше 5 — вниз'}`,
    `Келесі цифрға қараймыз: ${nextDigit}. ${nextDigit >= 5 ? '5 немесе одан көп — жоғары қарай' : '5-тен кіші — төмен қарай'}`);
  const q = T(L, `Округлите ${fmt(n)} до ${RP.ru[p]}`, `${fmt(n)} санын ${RP.kk[p]} дейін дөңгелектеңіз`);
  return Math.random() < .5 ? choice(q, fmt(r), wrong.map(fmt), why, 'r' + n + p) : input(q, r, why, 'ri' + n + p);
},
  stmt(d, L, truth) { const p = pick([10, 100]); let n; do { n = R(1000, 9999); } while (n % p === 0); const r = roundTo(n, p), w = r === Math.floor(n / p) * p ? r + p : r - p; const f = x => T(L, `${fmt(n)} ≈ ${fmt(x)} (до ${RP.ru[p]})`, `${fmt(n)} ≈ ${fmt(x)} (${RP.kk[p]} дейін)`); return { t: f(truth ? r : w), c: f(r) }; } });

skill('mul10', { lv: 1, topic: '1.1', name: { ru: 'Умножение и деление на 10, 100, 1000', kk: '10, 100, 1000-ға көбейту және бөлу' }, gen(d, L) {
  const p = d <= 1 ? pick([10, 100]) : pick([10, 100, 1000]);
  const a = d <= 1 ? R(2, 99) : R(12, 999);
  const zs = String(p).length - 1;
  const whyM = T(L, `× ${p}: дописываем ${zs} ${ruPl(zs, ['ноль', 'нуля', 'нулей'])} справа`, `× ${p}: санның оң жағына ${zs} нөл тіркеп жазамыз`);
  const whyD = T(L, `: ${p}: убираем ${zs} ${ruPl(zs, ['ноль', 'нуля', 'нулей'])} справа`, `: ${p}: оң жақтағы ${zs} нөлді алып тастаймыз`);
  const f = pick(d >= 2 ? ['m', 'd', 'mm', 'dc'] : ['m', 'd']);
  const wr = x => [x * 10, Math.floor(x / 10), x * 100].filter(y => y !== x && y > 0).map(fmt);
  if (f === 'm') { const c = a * p; return Math.random() < .5 ? input(`${fmt(a)} × ${fmt(p)} = ?`, c, whyM, 'm' + a + p) : choice(`${fmt(a)} × ${fmt(p)} = ?`, fmt(c), wr(c), whyM, 'm' + a + p); }
  if (f === 'd') { const c = a * p; return input(`${fmt(c)} : ${fmt(p)} = ?`, a, whyD, 'd' + a + p); }
  if (f === 'mm') { const c = a * p; return input(`${fmt(a)} × ? = ${fmt(c)}`, p, whyM, 'x' + a + p); }
  const c = a * p; return choice(`${fmt(c)} : ${fmt(p)} = ?`, fmt(a), wr(a), whyD, 'dc' + a + p);
},
  stmt(d, L, truth) { const p = pick([10, 100, 1000]), a = R(12, 99); const c = a * p; return Math.random() < .5 ? { t: `${fmt(a)} × ${fmt(p)} = ${fmt(truth ? c : c * 10)}`, c: `${fmt(a)} × ${fmt(p)} = ${fmt(c)}` } : { t: `${fmt(c)} : ${fmt(p)} = ${fmt(truth ? a : a * 10)}`, c: `${fmt(c)} : ${fmt(p)} = ${fmt(a)}` }; } });

skill('digits', { lv: 1, topic: '1.1', hard: true, name: { ru: 'Число из цифр', kk: 'Цифрлардан сан' }, gen(d, L) {
  let ds; do { ds = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4); } while (d <= 1 && ds.includes(0));
  const big = Math.random() < .55;
  const sorted = ds.slice().sort((a, b) => b - a), mx = +sorted.join('');
  let asc = ds.slice().sort((a, b) => a - b); if (asc[0] === 0) { const i = asc.findIndex(x => x > 0); asc = [asc[i], ...asc.filter((_, k) => k !== i)]; } const mn = +asc.join('');
  const list = ds.join(', ');
  if (big) return input(T(L, `Самое большое четырёхзначное число из цифр ${list} (каждая по разу)?`, `${list} цифрларынан (әрқайсысын бір рет қолданып) құрылатын ең үлкен төрт таңбалы сан қандай?`), mx,
    T(L, 'Ставим цифры по убыванию', 'Цифрларды кему ретімен қоямыз'), 'B' + ds.join(''));
  return input(T(L, `Самое маленькое четырёхзначное число из цифр ${list} (каждая по разу)?`, `${list} цифрларынан (әрқайсысын бір рет қолданып) құрылатын ең кіші төрт таңбалы сан қандай?`), mn,
    T(L, ds.includes(0) ? 'По возрастанию, но ноль не может стоять первым' : 'Ставим цифры по возрастанию', ds.includes(0) ? 'Өсу ретімен қоямыз, бірақ нөл бірінші орында тұра алмайды' : 'Цифрларды өсу ретімен қоямыз'), 'S' + ds.join(''));
} });

/* ---------- «Найди ошибку» ---------- */
function findError(skills, d, L) {
  const ids = skills.filter(s => SK[s] && SK[s].stmt);
  const wrongId = pick(ids), bad = SK[wrongId].stmt(d, L, false), rows = [{ t: bad.t, bad: true }];
  let guard = 0; while (rows.length < 3 && guard++ < 30) { const s = SK[pick(ids)].stmt(d, L, true).t; if (!rows.some(r => r.t === s)) rows.push({ t: s, bad: false }); }
  const opts = shuffle(rows);
  return { kind: 'choice', fe: true, q: T(L, 'Найдите ошибку: какая запись неверна?', 'Қатені табыңыз: қай жазба дұрыс емес?'), opts: opts.map(r => r.t), ok: opts.findIndex(r => r.bad),
    why: T(L, 'Правильно: ', 'Дұрысы: ') + bad.c, key: 'fe' + bad.t };
}
/* ---------- Логика ---------- */
skill('lg_seq', { lv: 1, logic: true, name: { ru: 'Числовые ряды', kk: 'Сан қатарлары' }, gen(d, L) {
  let s, rule;
  const f = d <= 1 ? 'ar' : d === 2 ? pick(['ar', 'geo']) : pick(['geo', 'inc', 'alt']);
  if (f === 'ar') { const st = pick([10, 25, 50, 100, 200, 250, 500, 1000]), a0 = st * R(1, 8), dir = Math.random() < .5 && a0 > st * 5 ? -1 : 1; s = [0, 1, 2, 3].map(i => a0 + dir * st * i); rule = T(L, `Каждый раз ${dir > 0 ? '+' : '−'} ${fmt(st)}`, `Әр жолы ${dir > 0 ? '+' : '−'} ${fmt(st)}`); }
  else if (f === 'geo') { const q = pick([2, 3, 10]), a0 = q === 10 ? R(1, 9) : R(1, 5); s = [0, 1, 2, 3].map(i => a0 * Math.pow(q, i)); rule = T(L, `Каждый раз × ${q}`, `Әр жолы × ${q}`); }
  else if (f === 'inc') { const a0 = R(1, 20), st = R(1, 3); s = [a0]; for (let i = 1; i < 4; i++) s.push(s[i - 1] + st * i); rule = T(L, `Прибавляем ${st}, ${2 * st}, ${3 * st}… шаг растёт`, `${st}, ${2 * st}, ${3 * st}… қосамыз, қадам өседі`); }
  else { const a0 = R(10, 50), p = R(3, 9), m = R(1, p - 1); s = [a0, a0 + p, a0 + p - m, a0 + 2 * p - m]; rule = T(L, `По очереди + ${p} и − ${m}`, `Кезекпен + ${p} және − ${m}`); }
  const nx = f === 'ar' ? s[3] + (s[1] - s[0]) : f === 'geo' ? s[3] * (s[1] / s[0]) : f === 'inc' ? s[3] + (s[3] - s[2]) + (s[2] - s[1]) - (s[1] - s[0]) : s[3] + (s[2] - s[1]);
  return input(T(L, `Продолжите ряд: ${s.map(fmt).join(', ')}, …`, `Қатарды жалғастырыңыз: ${s.map(fmt).join(', ')}, …`), nx, rule, 's' + s.join());
} });
skill('lg_odd', { lv: 1, logic: true, name: { ru: 'Что лишнее', kk: 'Артығы қайсы' }, gen(d, L) {
  const f = pick(['pal', 'even', 'r100', 'sum']);
  let good = [], bad, why;
  if (f === 'pal') { while (good.length < 3) { const a = R(1, 9), b = R(0, 9), x = a * 1001 + b * 110; if (!good.includes(x)) good.push(x); } do { bad = R(1000, 9999); } while (String(bad) === String(bad).split('').reverse().join('')); why = T(L, 'Остальные читаются одинаково слева и справа', 'Қалғандары солдан да, оңнан да бірдей оқылады'); }
  else if (f === 'even') { while (good.length < 3) { const x = R(50, 499) * 2; if (!good.includes(x)) good.push(x); } bad = R(50, 499) * 2 + 1; why = T(L, 'Остальные чётные', 'Қалғандары жұп сандар'); }
  else if (f === 'r100') { while (good.length < 3) { const x = R(2, 99) * 100; if (!good.includes(x)) good.push(x); } do { bad = R(2, 99) * 100 + R(1, 9) * 10; } while (bad % 100 === 0); why = T(L, 'Остальные делятся на 100: оканчиваются на 00', 'Қалғандары 100-ге бөлінеді: соңы 00-мен аяқталады'); }
  else { const S = R(10, 20); const sum = x => String(x).split('').reduce((a, b) => a + +b, 0); while (good.length < 3) { const x = R(100, 999); if (sum(x) === S && !good.includes(x)) good.push(x); } do { bad = R(100, 999); } while (sum(bad) === S); why = T(L, `У остальных сумма цифр равна ${S}`, `Қалғандарының цифрлар қосындысы — ${S}`); }
  return choice(T(L, 'Какое число лишнее?', 'Қай сан артық?'), fmt(bad), good.map(fmt), why, 'o' + bad + good.join());
} });
skill('lg_dig', { lv: 1, logic: true, name: { ru: 'Загадки с цифрами', kk: 'Цифрлы жұмбақтар' }, gen(d, L) {
  const t = R(2, 9), u = R(0, t - 1), S = t + u, D = t - u;
  return input(T(L, `Двузначное число: сумма цифр ${S}, десятков на ${D} больше, чем единиц. Какое это число?`, `Екі таңбалы сан: цифрларының қосындысы ${S}, ондықтары бірліктерден ${D} артық. Бұл қай сан?`),
    t * 10 + u, T(L, `${t} + ${u} = ${S} и ${t} − ${u} = ${D}`, `${t} + ${u} = ${S} және ${t} − ${u} = ${D}`), 'g' + t + u);
} });
const RIDDLES = [
  { kind: 'input', ans: 8, ru: 'Улитка ползёт по столбу высотой 10 м: днём поднимается на 3 м, ночью сползает на 2 м. За сколько дней она доберётся до верха?', kk: 'Ұлу биіктігі 10 м бағанға өрмелеп шығып келеді: күндіз 3 м көтеріледі, түнде 2 м төмен сырғып түседі. Ол бағанның басына неше күнде жетеді?', wru: 'За 7 дней она поднимется на 7 м, а на 8-й день — сразу на 10 м', wkk: '7 күнде 7 м-ге көтеріледі, ал 8-күні бірден 10 м-ге жетеді' },
  { kind: 'input', ans: 5, ru: 'Палка и карандаш вместе 110 см. Палка на 100 см длиннее карандаша. Какой длины карандаш (в см)?', kk: 'Таяқ пен қарындаштың ұзындығы бірге 110 см. Таяқ қарындаштан 100 см ұзын. Қарындаштың ұзындығы қанша (см)?', wru: '5 + 105 = 110, и 105 − 5 = 100', wkk: '5 + 105 = 110, ал 105 − 5 = 100' },
  { kind: 'input', ans: 3, ru: '3 кошки ловят 3 мышей за 3 минуты. За сколько минут 100 кошек поймают 100 мышей?', kk: '3 мысық 3 тышқанды 3 минутта ұстайды. 100 мысық 100 тышқанды неше минутта ұстайды?', wru: 'Каждая кошка ловит одну мышь за 3 минуты', wkk: 'Әр мысық бір тышқанды 3 минутта ұстайды' },
  { kind: 'input', ans: 30, ru: 'Продолжите ряд: 2, 6, 12, 20, …', kk: 'Қатарды жалғастырыңыз: 2, 6, 12, 20, …', wru: 'Прибавляем 4, 6, 8, затем 10', wkk: '4, 6, 8, сосын 10 қосамыз' },
  { kind: 'input', ans: 20, ru: 'Сколько раз встречается цифра 9 в числах от 1 до 100?', kk: '1-ден 100-ге дейінгі сандарда 9 цифры неше рет кездеседі?', wru: '10 раз в единицах (9, 19…99) и 10 раз в десятках (90…99)', wkk: 'Бірліктерде 10 рет (9, 19…99), ондықтарда 10 рет (90…99)' },
  { kind: 'input', ans: 29, ru: 'Кувшинок на озере каждый день становится вдвое больше. Всё озеро заросло за 30 дней. В какой день заросла половина?', kk: 'Көлдегі тұңғиықтар күн сайын екі есе көбейеді. Бүкіл көлді тұңғиық 30 күнде басып кетті. Көлдің жартысын нешінші күні басты?', wru: 'На следующий день половина удвоилась и стала целым', wkk: 'Келесі күні жартысы екі есе көбейіп, бүкіл көлді басты' },
  { kind: 'input', ans: 3, ru: 'В ящике 10 чёрных и 10 белых носков. Сколько носков нужно достать не глядя, чтобы точно вышла пара одного цвета?', kk: 'Жәшікте 10 қара және 10 ақ шұлық бар. Бір түсті жұп міндетті түрде шығуы үшін қарамай неше шұлық алу керек?', wru: 'Цветов два: третий носок точно совпадёт с одним из первых', wkk: 'Түс екеу ғана: үшінші шұлық алғашқы екеуінің біреуімен міндетті түрде түстес болады' },
  { kind: 'input', ans: 13, ru: 'Продолжите ряд: 1, 1, 2, 3, 5, 8, …', kk: 'Қатарды жалғастырыңыз: 1, 1, 2, 3, 5, 8, …', wru: 'Каждое число — сумма двух предыдущих: 5 + 8', wkk: 'Әр сан алдыңғы екеуінің қосындысы: 5 + 8' },
  { kind: 'input', ans: 100, ru: '3 яблока весят столько же, сколько 2 груши. Груша весит 150 г. Сколько граммов весит яблоко?', kk: '3 алманың салмағы 2 алмұрттың салмағына тең. Бір алмұрт 150 г тартады. Бір алма неше грамм тартады?', wru: '2 груши = 300 г, 300 : 3 = 100', wkk: '2 алмұрт = 300 г, 300 : 3 = 100' },
  { kind: 'choice', ru: 'Позавчера был понедельник. Какой день будет послезавтра?', kk: 'Алдыңғы күні дүйсенбі болған. Бүрсігүні қай күн болады?', oru: ['Пятница', 'Четверг', 'Суббота', 'Среда'], okk: ['Жұма', 'Бейсенбі', 'Сенбі', 'Сәрсенбі'], wru: 'Сегодня среда, послезавтра — пятница', wkk: 'Бүгін — сәрсенбі, бүрсігүні — жұма' },
  { kind: 'choice', ru: 'Книга открыта. Сумма номеров двух видимых страниц равна 45. Какие это страницы?', kk: 'Кітап ашық тұр. Көрініп тұрған екі беттің нөмірлерінің қосындысы 45. Бұл қай беттер?', oru: ['22 и 23', '20 и 25', '21 и 24', '44 и 45'], okk: ['22 және 23', '20 және 25', '21 және 24', '44 және 45'], wru: 'Страницы идут подряд: 22 + 23 = 45', wkk: 'Беттердің нөмірлері қатар келеді: 22 + 23 = 45' },
  { kind: 'choice', ru: 'В забеге вы обогнали бегуна, который был вторым. Какое у вас место?', kk: 'Жарыста сіз екінші орында жүгіріп келе жатқан адамды басып оздыңыз. Сіз нешінші орындасыз?', oru: ['Второе', 'Первое', 'Третье'], okk: ['Екінші', 'Бірінші', 'Үшінші'], wru: 'Вы заняли его место — второе', wkk: 'Сіз оның орнын алдыңыз — екінші' },
  { kind: 'choice', ru: 'Два отца и два сына съели 3 яйца, каждый по целому яйцу. Сколько их было?', kk: 'Екі әке мен екі ұл 3 жұмыртқа жеді, әрқайсысы бір бүтін жұмыртқадан жеді. Олар неше адам болды?', oru: ['Трое', 'Четверо', 'Двое'], okk: ['Үшеу', 'Төртеу', 'Екеу'], wru: 'Дед, отец и сын: отец — и отец, и сын', wkk: 'Ата, әке және ұл: әке әрі әке, әрі ұл' },
  { kind: 'choice', ru: 'Айгерим выше Болата, Болат выше Даны. Кто самый низкий?', kk: 'Айгерімнің бойы Болаттан ұзын, Болаттың бойы Данадан ұзын. Кімнің бойы ең аласа?', oru: ['Дана', 'Болат', 'Айгерим'], okk: ['Дана', 'Болат', 'Айгерім'], wru: 'Айгерим > Болат > Дана', wkk: 'Айгерім > Болат > Дана' }
];
skill('lg_riddle', { lv: 1, logic: true, name: { ru: 'Загадки', kk: 'Жұмбақтар' }, gen(d, L, ex) {
  let k; let g = 0; do { k = R(0, RIDDLES.length - 1); } while (ex && ex.includes('q' + k) && g++ < 40);
  const r = RIDDLES[k], q = L === 'kk' ? r.kk : r.ru, why = L === 'kk' ? r.wkk : r.wru;
  if (r.kind === 'input') return input(q, r.ans, why, 'q' + k);
  const o = L === 'kk' ? r.okk : r.oru; return choice(q, o[0], o.slice(1), why, 'q' + k);
} });

/* ---------- Уроки ---------- */
// type: lesson | review | big | test ; skills — новые навыки урока
const TOPICS = [
  { id: '1.1', level: 1, logic: ['lg_seq', 'lg_odd'], title: { ru: 'Большие числа', kk: 'Үлкен сандар' }, lessons: [
    { type: 'lesson', skills: ['thousand', 'compose'], title: { ru: 'Тысячи', kk: 'Мыңдықтар' },
      hook: { kind: 'input', ans: 12, ru: 'Миллион секунд — это примерно сколько дней? Попробуйте угадать!', kk: 'Миллион секунд — шамамен неше күн? Болжап көріңіз!', wru: 'Около 11,6 дня: почти две недели', wkk: 'Шамамен 11,6 күн: екі аптаға жуық', tol: [5, 20] },
      cards: [{ ru: '10 сотен — это тысяча: 1000.<br>3200 — это 3 тысячи и 2 сотни.', kk: '10 жүздік — бұл мың: 1000.<br>3200 — бұл 3 мың және 2 жүз.' },
        { ru: 'Ноль держит пустое место.<br>В числе 4056 сотен нет.', kk: 'Нөл бос разрядтың орнын сақтайды.<br>4056 санында жүздік жоқ.' }],
      sum: { ru: 'Теперь вы читаете и записываете тысячи', kk: 'Енді сіз мыңдықтарды оқып, жаза аласыз' } },
    { type: 'lesson', skills: ['million'], title: { ru: 'Миллионы и миллиарды', kk: 'Миллиондар мен миллиардтар' },
      hook: { kind: 'choice', ru: 'Что больше: тысяча тысяч или миллион?', kk: 'Қайсысы көп: мың рет мың ба, әлде миллион ба?', oru: ['Одинаково', 'Тысяча тысяч', 'Миллион'], okk: ['Бірдей', 'Мың рет мың', 'Миллион'], wru: '1000 × 1000 = 1 000 000', wkk: '1000 × 1000 = 1 000 000' },
      cards: [{ ru: 'Тысяча тысяч — это миллион: 1 000 000.<br>Шесть нулей.', kk: 'Мың рет мың — бұл миллион: 1 000 000.<br>Алты нөл.' },
        { ru: 'Тысяча миллионов — это миллиард: 1 000 000 000.<br>Девять нулей.', kk: 'Мың миллион — бұл миллиард: 1 000 000 000.<br>Тоғыз нөл.' }],
      sum: { ru: 'Теперь вы знаете миллионы и миллиарды', kk: 'Енді сіз миллиондар мен миллиардтарды білесіз' } },
    { type: 'lesson', skills: ['place', 'compose'], title: { ru: 'Разряды числа', kk: 'Санның разрядтары' },
      hook: { kind: 'choice', ru: 'В числах 333 и 3 цифра 3 значит одно и то же?', kk: '333 және 3 сандарындағы 3 цифры бірдей мәнді білдіре ме?', oru: ['Нет, зависит от места', 'Да, всегда'], okk: ['Жоқ, орнына байланысты', 'Иә, әрқашан'], wru: 'В 333: 300, 30 и 3 — смотря где стоит цифра', wkk: '333 санында: 300, 30 және 3 — цифрдың қай орында тұрғанына қарай' },
      cards: [{ ru: 'Справа налево: единицы, десятки, сотни, тысячи.<br>В 7485 сотен — 4.', kk: 'Оңнан солға: бірліктер, ондықтар, жүздіктер, мыңдықтар.<br>7485 санында жүздіктер саны — 4.' },
        { ru: 'Дальше идут десятки тысяч и сотни тысяч.<br>46 205: 4 — это 40 000.', kk: 'Одан әрі он мыңдықтар мен жүз мыңдықтар келеді.<br>46 205: 4 — бұл 40 000.' }],
      sum: { ru: 'Теперь вы видите разряды в любом числе', kk: 'Енді сіз кез келген санның разрядтарын ажырата аласыз' } },
    { type: 'review', title: { ru: 'Повторение', kk: 'Қайталау' }, sum: { ru: 'Отлично! Уроки 1–3 повторены', kk: 'Керемет! 1–3-сабақтар қайталанды' } },
    { type: 'lesson', skills: ['compare'], title: { ru: 'Сравниваем большие числа', kk: 'Үлкен сандарды салыстырамыз' },
      hook: { kind: 'choice', ru: 'Что больше: 99 999 или 100 000?', kk: 'Қайсысы үлкен: 99 999 ба, әлде 100 000 ба?', oru: ['100 000', '99 999'], okk: ['100 000', '99 999'], wru: 'В 100 000 шесть цифр, а в 99 999 — пять', wkk: '100 000-да алты цифр, ал 99 999-да — бес' },
      cards: [{ ru: 'Больше цифр — больше число.<br>10 000 больше, чем 9999.', kk: 'Цифр көп болса — сан үлкен.<br>10 000 саны 9999-дан үлкен.' },
        { ru: 'Цифр поровну — сравниваем слева направо.<br>7098 > 7089: десятков 9, а не 8.', kk: 'Цифр саны тең — солдан оңға салыстырамыз.<br>7098 > 7089: ондықтар 8 емес, 9.' }],
      sum: { ru: 'Теперь вы сравниваете большие числа', kk: 'Енді сіз үлкен сандарды салыстырасыз' } },
    { type: 'lesson', skills: ['round'], title: { ru: 'Округляем', kk: 'Дөңгелектейміз' },
      hook: { kind: 'choice', ru: 'В городе 1 489 302 жителя. Как сказать короче?', kk: 'Қалада 1 489 302 тұрғын бар. Қалай қысқаша айтуға болады?', oru: ['Около 1,5 миллиона', 'Около 1 миллиона', 'Около 2 миллионов'], okk: ['Шамамен 1,5 миллион', 'Шамамен 1 миллион', 'Шамамен 2 миллион'], wru: 'Округление делает число простым и почти точным', wkk: 'Дөңгелектеу санды қарапайым әрі дәлге жақын етеді' },
      cards: [{ ru: 'Округлить до сотен — оставить круглые сотни.<br>3467 ≈ 3500.', kk: 'Жүздікке дейін дөңгелектеу — тұтас жүздіктерді қалдыру.<br>3467 ≈ 3500.' },
        { ru: 'Смотрим на следующую цифру.<br>0–4 — вниз, 5–9 — вверх.', kk: 'Келесі цифрға қараймыз.<br>0–4 — төмен, 5–9 — жоғары.' }],
      sum: { ru: 'Теперь вы округляете числа', kk: 'Енді сіз сандарды дөңгелектей аласыз' } },
    { type: 'lesson', skills: ['mul10', 'digits'], title: { ru: 'Умножаем и делим на 10, 100, 1000', kk: '10, 100, 1000-ға көбейтеміз және бөлеміз' },
      hook: { kind: 'input', ans: 3700, ru: '37 × 100 = ? Попробуйте за 3 секунды!', kk: '37 × 100 = ? 3 секундта есептеп көріңіз!', wru: 'Просто дописываем два нуля', wkk: 'Соңына екі нөл тіркеп жаза саламыз' },
      cards: [{ ru: '× 10, × 100, × 1000 — дописываем 1, 2 или 3 нуля.<br>45 × 100 = 4500.', kk: '× 10, × 100, × 1000 — соңына 1, 2 немесе 3 нөл тіркеп жазамыз.<br>45 × 100 = 4500.' },
        { ru: 'Деление — наоборот: убираем нули.<br>56 000 : 1000 = 56.', kk: 'Бөлу — керісінше: нөлдерді алып тастаймыз.<br>56 000 : 1000 = 56.' }],
      sum: { ru: 'Теперь вы умножаете и делите на 10, 100, 1000 в уме', kk: 'Енді сіз 10, 100, 1000-ға ойша көбейтіп, бөле аласыз' } },
    { type: 'review', title: { ru: 'Повторение темы', kk: 'Тақырыпты қайталау' }, sum: { ru: 'Отлично! Вся тема повторена', kk: 'Керемет! Бүкіл тақырып қайталанды' } },
    { type: 'big', title: { ru: 'Большое повторение', kk: 'Үлкен қайталау' }, sum: { ru: 'Старое не забыто!', kk: 'Бұрынғылар ұмытылған жоқ!' } },
    { type: 'test', title: { ru: 'Проверка темы', kk: 'Тақырыпты тексеру' }, sum: { ru: 'Тема «Большие числа» пройдена!', kk: '«Үлкен сандар» тақырыбы өтілді!' } }
  ] }
];
const LEVELS = [{ ru: 'С нуля', kk: 'Нөлден' }, { ru: 'Арифметика', kk: 'Арифметика' }, { ru: 'Алгебра 1', kk: 'Алгебра 1' }, { ru: 'Геометрия', kk: 'Геометрия' },
  { ru: 'Алгебра 2', kk: 'Алгебра 2' }, { ru: 'Вероятность и анализ', kk: 'Ықтималдық және талдау' }, { ru: 'Высшая математика', kk: 'Жоғары математика' }];
const L0 = ['add20', 'sub20', 'add100', 'sub100', 'mul', 'div', 'cmp100'];

/* ---------- сроки повторения ---------- */
const INTERVALS = [1, 3, 7, 16, 35, 60];

/* Генерирует задание навыка, не повторяя недавние примеры (ex — массив ключей) */
function make(id, d, L, ex) {
  const s = SK[id]; let t, g = 0;
  do { t = s.gen(d, L, ex); } while (ex && ex.includes(t.key) && g++ < 30);
  t.skill = id; return t;
}


/* ---------- Сборка урока ----------
   S — прогресс: { sk: {id:{step,due,last,err,ex[]}}, lc } ; today — номер дня ; L — язык
   Урок ≤ 5 минут: уровень 0 — 8 заданий, дальше — 10. */
function learnedSkills(ti, li) {
  const out = L0.slice();
  TOPICS.forEach((t, a) => t.lessons.forEach((l, b) => { if ((a < ti || (a === ti && b < li)) && l.skills) l.skills.forEach(x => { if (!out.includes(x)) out.push(x); }); }));
  return out;
}
function topicSkills(ti, li) { const out = []; TOPICS[ti].lessons.forEach((l, b) => { if (b <= li && l.skills) l.skills.forEach(x => { if (!out.includes(x)) out.push(x); }); }); return out; }
function chooseOld(slots, pool, S, today, avoid) {
  const st = id => S.sk[id] || { step: 0, due: today, last: -1, err: 0 };
  const used = [], res = [];
  const free = arr => arr.filter(x => !used.includes(x) && !(avoid || []).includes(x));
  for (const slot of slots) {
    let cand = [];
    if (slot === 'recent') cand = free(pool).filter(x => st(x).last >= S.lc - 5).sort((a, b) => st(b).last - st(a).last);
    if (slot === 'due' || !cand.length) cand = free(pool).filter(x => st(x).due <= today).sort((a, b) => (st(b).err - st(a).err) || (st(a).due - st(b).due));
    if (slot === 'longest' || !cand.length) cand = free(pool).sort((a, b) => st(a).last - st(b).last);
    if (!cand.length) cand = pool.slice();
    const id = slot === 'recent' && cand.length > 1 ? cand[R(0, Math.min(2, cand.length - 1))] : cand[0];
    used.push(id); res.push(id);
  }
  return res;
}
function build(ti, li, S, today, L) {
  const tp = TOPICS[ti], ls = tp.lessons[li], exOf = id => (S.sk[id] && S.sk[id].ex) || [];
  const keys = [];
  const mk = (id, d, role) => { const t = make(id, d, L, exOf(id).concat(keys)); keys.push(t.key); t.role = role; return t; };
  const topicPool = topicSkills(ti, li).filter(x => !SK[x].hard);
  const oldPool = learnedSkills(ti, ls.type === 'lesson' ? li : 0).filter(x => !(ls.skills || []).includes(x) && !SK[x].hard && !topicPool.includes(x) || L0.includes(x));
  const lgT = tp.logic, lgAny = ['lg_dig', 'lg_riddle', 'lg_seq', 'lg_odd'];
  const oldD = () => pick([2, 3]);
  let seq = [];
  if (ls.type === 'lesson') {
    const nw = ls.skills.filter(x => !SK[x].hard), hard = ls.skills.find(x => SK[x].hard);
    const A = nw[0], B = nw[1] || nw[0];
    const old = chooseOld(['recent', 'due', 'recent', 'longest'], learnedSkills(ti, li).filter(x => !ls.skills.includes(x)), S, today);
    seq = [mk(old[0], 2, 'old'), mk(pick(lgT), 1, 'logic'), mk(A, 1, 'new'), mk(B, 1, 'new'), mk(old[1], oldD(), 'old'),
      Object.assign(findError(topicSkills(ti, li), 2, L), { role: 'fe', skill: A }), mk(old[2], oldD(), 'old'),
      hard ? mk(hard, 2, 'hard') : mk(A, 3, 'hard'), mk(old[3], oldD(), 'old'), mk(pick(lgAny), 2, 'logic3')];
  } else if (ls.type === 'review') {
    const tpk = topicSkills(ti, li).filter(x => !SK[x].hard);
    const old = chooseOld(['recent', 'due', 'longest', 'longest'], oldPool.filter(x => !tpk.includes(x)), S, today);
    const t4 = [0, 1, 2].map(i => tpk[(i + R(0, tpk.length - 1)) % tpk.length]);
    seq = [mk(t4[0], 2, 'topic'), mk(pick(lgT), 1, 'logic'), mk(old[0], oldD(), 'old'), mk(t4[1], 2, 'topic'),
      Object.assign(findError(tpk, 2, L), { role: 'fe', skill: t4[0] }), mk(old[1], oldD(), 'old'), mk(t4[2], 3, 'topic'), mk(old[2], oldD(), 'old'), mk(old[3], oldD(), 'old'), mk(pick(lgAny), 2, 'logic3')];
  } else if (ls.type === 'big') {
    const pool = learnedSkills(ti, 0);
    const old = chooseOld(['longest', 'longest', 'due', 'longest', 'recent', 'longest', 'due', 'longest'], pool, S, today);
    seq = [mk(old[0], 2, 'old'), mk(old[1], 2, 'old'), mk(pick(lgT), 2, 'logic'), mk(old[2], 3, 'old'), mk(old[3], 3, 'old'), mk(old[4], 2, 'old'), mk(old[5], 3, 'old'), mk(old[6], 3, 'old'), mk(old[7], 3, 'old'), mk(pick(lgAny), 2, 'logic3')];
  } else {
    const tpk = topicSkills(ti, li).filter(x => !SK[x].hard).concat(topicSkills(ti, li).filter(x => SK[x].hard));
    const t5 = shuffle(tpk).slice(0, 5); while (t5.length < 5) t5.push(pick(tpk));
    const old = chooseOld(['due', 'longest', 'longest'], learnedSkills(ti, 0), S, today);
    seq = [mk(t5[0], 2, 'topic'), mk(old[0], 2, 'old'), mk(t5[1], 2, 'topic'), mk(lgT[0], 2, 'logic'), mk(t5[2], 3, 'topic'), mk(old[1], 3, 'old'), mk(t5[3], 3, 'topic'), mk(old[2], 3, 'old'), mk(t5[4], 3, 'topic'), mk(lgT[1] || lgT[0], 2, 'logic')];
  }
  // не больше двух одинаковых видов подряд
  for (let i = 2; i < seq.length; i++) {
    let g = 0;
    while (seq[i].kind === seq[i - 1].kind && seq[i].kind === seq[i - 2].kind && g++ < 15 && seq[i].role !== 'fe' && seq[i].skill) {
      const r = seq[i].role, t = make(seq[i].skill, seq[i].role === 'hard' ? 3 : 2, L, exOf(seq[i].skill).concat(keys)); t.role = r; keys.push(t.key); seq[i] = t;
    }
  }
  // если всё ещё 3 подряд — меняем местами с более поздним заданием другого вида (последнее «изюминка» остаётся на месте)
  for (let i = 2; i < seq.length - 1; i++) {
    if (seq[i].kind === seq[i - 1].kind && seq[i].kind === seq[i - 2].kind) {
      for (let j = i + 1; j < seq.length - 1; j++) if (seq[j].kind !== seq[i].kind && !(seq[j + 1] && seq[j - 1].kind === seq[i].kind && seq[j + 1].kind === seq[i].kind)) { [seq[i], seq[j]] = [seq[j], seq[i]]; break; }
    }
  }
  return { tp, ls, tasks: seq, test: ls.type === 'test' };
}
// Регенерация задания с тем же навыком (для повтора ошибки в конце урока)
function again(t, L) { if (t.fe) { const r = findError([t.skill].concat(Object.keys(SK).filter(k => SK[k].stmt && SK[k].topic)), 2, L); r.skill = t.skill; r.role = t.role; return r; } const n = make(t.skill, 2, L, [t.key]); n.role = t.role; return n; }

const API = { build, again, learnedSkills, topicSkills, chooseOld, SK, TOPICS, LEVELS, L0, INTERVALS, make, findError, fmt, ruWords, kkWords, words, RIDDLES, shuffle, pick, R };
if (typeof module !== 'undefined') module.exports = API; else root.MATH = API;
})(this);
