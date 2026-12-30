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

/* ---------- Уровень 0 «С нуля»: сложение и вычитание ---------- */
const EMO = ['🍎', '⭐', '🐟', '🌸', '🎈', '🍪', '🚗'];
// арифметический навык: pair(d) → [a, b]; stmt — для «Найди ошибку»
function arSkill(id, op, name, pair, opt) {
  opt = opt || {};
  skill(id, Object.assign({ lv: 0, name, gen(d, L) {
    const [a, b] = pair(d);
    if (opt.pic && d <= 1 && Math.random() < .7) {   // картинки для самых первых шагов
      const e = pick(EMO), c = op === '+' ? a + b : a - b;
      const q = op === '+' ? `${e.repeat(a)} + ${e.repeat(b)} = ?` : `${e.repeat(a)} − ${e.repeat(b)} = ?`;
      return choice(q, c, shuffle(nearMiss(c, [1, -1, 2, -2])), T(L, op === '+' ? `${a} и ещё ${b} — это ${c}` : `Было ${a}, убрали ${b}, осталось ${c}`, op === '+' ? `${a} және тағы ${b} — бұл ${c}` : `${a} болды, ${b} алынды, ${c} қалды`), 'p' + a + op + b);
    }
    return arith(op, a, b, L, d);
  },
  stmt(d, L, truth) { const [a, b] = pair(Math.max(2, d)), c = op === '+' ? a + b : a - b, w = pick(nearMiss(c, c < 20 ? [1, -1, 2] : [1, -1, 10, -10]).filter(x => x >= 0)); const e = `${fmt(a)} ${op === '+' ? '+' : '−'} ${fmt(b)}`; return { t: `${e} = ${fmt(truth ? c : w)}`, c: `${e} = ${fmt(c)}` }; } }, opt.extra || {}));
}
// через десяток: 8 + 5 = 8 + 2 + 3
const tenWhy = (a, b, L) => T(L, `${a} + ${10 - a} = 10 и ещё ${b - (10 - a)}: ${a + b}`, `${a} + ${10 - a} = 10 және тағы ${b - (10 - a)}: ${a + b}`);
arSkill('a5', '+', { ru: 'Плюс до 5', kk: '5-ке дейін қосу' }, d => { const a = R(1, 4); return [a, R(1, 5 - a)]; }, { pic: true, extra: { intro: true } });
arSkill('a10', '+', { ru: 'Сложение до 10', kk: '10-ға дейін қосу' }, d => { const a = R(d <= 1 ? 2 : 3, 8); return [a, R(1, 10 - a)]; });
skill('aswap', { lv: 0, name: { ru: 'Перестановка слагаемых', kk: 'Қосылғыштардың орнын ауыстыру' }, gen(d, L) {
  const a = R(2, 9), b = R(2, 9); const f = pick(d <= 1 ? ['m', 't'] : ['m', 't', 'big']);
  const why = T(L, 'От перестановки слагаемых сумма не меняется', 'Қосылғыштардың орнын ауыстырғаннан қосынды өзгермейді');
  if (f === 'm') return input(`${a} + ${b} = ${b} + ?`, a, why, 'm' + a + b);
  if (f === 'big') { const x = R(20, 90), y = R(2, 9); return input(T(L, `Удобнее начать с большего: ${y} + ${x} = ?`, `Үлкенінен бастаған ыңғайлы: ${y} + ${x} = ?`), x + y, T(L, `${y} + ${x} = ${x} + ${y} = ${x + y}`, `${y} + ${x} = ${x} + ${y} = ${x + y}`), 'b' + x + y); }
  const tr = Math.random() < .5, c2 = tr ? a : a + 1; return tf(T(L, `Верно ли: ${a} + ${b} = ${b} + ${c2}?`, `Дұрыс па: ${a} + ${b} = ${b} + ${c2}?`), tr, why, 't' + a + b + c2);
},
  stmt(d, L, truth) { const a = R(2, 9), b = R(2, 9); return { t: `${a} + ${b} = ${b} + ${truth ? a : a + 1}`, c: `${a} + ${b} = ${b} + ${a}` }; } });
arSkill('aten', '+', { ru: 'Сложение через десяток', kk: 'Ондықтан аттап қосу' }, d => { const a = R(5, 9); return [a, R(11 - a, 9)]; });
SK.aten.gen0 = SK.aten.gen; SK.aten.gen = function (d, L) { const t = SK.aten.gen0(d, L); const m = t.q.match(/^(\d) \+ (\d) = \?$/); if (m && +m[1] + +m[2] > 10) t.why = tenWhy(+m[1], +m[2], L); return t; };
skill('a3', { lv: 0, name: { ru: 'Сложение трёх чисел', kk: 'Үш санды қосу' }, gen(d, L) {
  let a, b, c; if (Math.random() < .5) { a = R(1, 9); b = 10 - a; c = R(1, 9); } else { a = R(1, 8); b = R(1, 8); c = R(1, 8); }
  const s = shuffle([a, b, c]), sum = a + b + c;
  const pair = (s[0] + s[1] === 10) ? [0, 1] : (s[1] + s[2] === 10) ? [1, 2] : (s[0] + s[2] === 10) ? [0, 2] : null;
  const why = pair ? T(L, `Сначала ${s[pair[0]]} + ${s[pair[1]]} = 10, потом ещё ${s[3 - pair[0] - pair[1]]}`, `Алдымен ${s[pair[0]]} + ${s[pair[1]]} = 10, сосын тағы ${s[3 - pair[0] - pair[1]]}`) : T(L, `${s[0]} + ${s[1]} = ${s[0] + s[1]}, и ещё ${s[2]}`, `${s[0]} + ${s[1]} = ${s[0] + s[1]}, сосын тағы ${s[2]}`);
  return Math.random() < .6 ? input(`${s[0]} + ${s[1]} + ${s[2]} = ?`, sum, why, 'k' + s.join()) : choice(`${s[0]} + ${s[1]} + ${s[2]} = ?`, sum, shuffle(nearMiss(sum, [1, -1, 10, -2])), why, 'k' + s.join());
},
  stmt(d, L, truth) { const a = R(1, 8), b = R(1, 8), c = R(1, 8), s = a + b + c; return { t: `${a} + ${b} + ${c} = ${truth ? s : s + pick([1, -1])}`, c: `${a} + ${b} + ${c} = ${s}` }; } });
skill('amiss', { lv: 0, name: { ru: 'Пропущенное слагаемое', kk: 'Белгісіз қосылғыш' }, gen(d, L) {
  const a = R(2, 9), b = R(d <= 1 ? 1 : 2, d <= 1 ? 10 - a : 9), c = a + b;
  const why = T(L, `Из суммы вычитаем известное: ${c} − ${a} = ${b}`, `Қосындыдан белгілі қосылғышты азайтамыз: ${c} − ${a} = ${b}`);
  return Math.random() < .5 ? input(`${a} + ? = ${c}`, b, why, 'm' + a + c) : input(`? + ${a} = ${c}`, b, why, 'n' + a + c);
},
  stmt(d, L, truth) { const a = R(2, 9), b = R(2, 9), c = a + b; return { t: `${a} + ${truth ? b : b + 1} = ${c}`, c: `${a} + ${b} = ${c}` }; } });

arSkill('s5', '−', { ru: 'Минус до 5', kk: '5-ке дейін азайту' }, d => { const a = R(2, 5); return [a, R(1, a - 1)]; }, { pic: true, extra: { intro: true } });
arSkill('s10', '−', { ru: 'Вычитание до 10', kk: '10-ға дейін азайту' }, d => { const a = R(4, 10); return [a, R(1, a - 1)]; });
arSkill('sten', '−', { ru: 'Вычитание через десяток', kk: 'Ондықтан аттап азайту' }, d => { const a = R(11, 18); return [a, R(a - 9, 9)]; });
SK.sten.gen0 = SK.sten.gen; SK.sten.gen = function (d, L) { const t = SK.sten.gen0(d, L); const m = t.q.match(/^(\d+) − (\d) = \?$/); if (m) { const a = +m[1], b = +m[2], u = a - 10; t.why = T(L, `${a} − ${u} = 10, потом 10 − ${b - u} = ${a - b}`, `${a} − ${u} = 10, сосын 10 − ${b - u} = ${a - b}`); } return t; };
skill('slink', { lv: 0, name: { ru: 'Связь плюса и минуса', kk: 'Қосу мен азайтудың байланысы' }, gen(d, L) {
  const a = R(3, 9); let b; do { b = R(3, 9); } while (b === a); const c = a + b, f = pick(['s', 'a']);
  const why = T(L, `${a} + ${b} = ${c}, значит ${c} − ${b} = ${a} и ${c} − ${a} = ${b}`, `${a} + ${b} = ${c}, демек ${c} − ${b} = ${a} және ${c} − ${a} = ${b}`);
  if (f === 's') return input(T(L, `Известно: ${a} + ${b} = ${c}. Сколько будет ${c} − ${b}?`, `Белгілі: ${a} + ${b} = ${c}. ${c} − ${b} неше болады?`), a, why, 's' + a + b);
  return input(T(L, `Известно: ${c} − ${a} = ${b}. Сколько будет ${b} + ${a}?`, `Белгілі: ${c} − ${a} = ${b}. ${b} + ${a} неше болады?`), c, why, 'a' + a + b);
} });
skill('smiss', { lv: 0, name: { ru: 'Пропущенное число', kk: 'Белгісіз сан' }, gen(d, L) {
  const b = R(2, 9), c = R(1, 9), a = b + c;
  if (Math.random() < .5) return input(`${a} − ? = ${c}`, b, T(L, `${a} − ${c} = ${b}`, `${a} − ${c} = ${b}`), 'x' + a + c);
  return input(`? − ${b} = ${c}`, a, T(L, `Обратно: ${c} + ${b} = ${a}`, `Кері амалмен: ${c} + ${b} = ${a}`), 'y' + b + c);
},
  stmt(d, L, truth) { const b = R(2, 9), c = R(1, 9), a = b + c; return { t: `${a} − ${truth ? b : b + 1} = ${c}`, c: `${a} − ${b} = ${c}` }; } });
skill('sdiff', { lv: 0, name: { ru: 'На сколько больше', kk: 'Қаншаға артық' }, gen(d, L) {
  const b = R(2, 9), a = b + R(1, 9);
  const why = T(L, `Из большего вычитаем меньшее: ${a} − ${b} = ${a - b}`, `Үлкен саннан кіші санды азайтамыз: ${a} − ${b} = ${a - b}`);
  return Math.random() < .5 ? input(T(L, `На сколько ${a} больше, чем ${b}?`, `${a} саны ${b} санынан қаншаға артық?`), a - b, why, 'd' + a + b)
    : input(T(L, `На сколько ${b} меньше, чем ${a}?`, `${b} саны ${a} санынан қаншаға кем?`), a - b, why, 'e' + a + b);
} });

arSkill('atens', '+', { ru: 'Складываем десятки', kk: 'Ондықтарды қосамыз' }, d => { const a = R(1, 8); return [a * 10, R(1, 9 - a) * 10]; });
arSkill('a21', '+', { ru: 'Двузначное и однозначное', kk: 'Екі таңбалы және бір таңбалы сан' }, d => { let a, b; do { a = R(11, 89); b = R(2, 9); } while ((d >= 2) !== ((a % 10) + b >= 10)); return [a, b]; });
arSkill('a22', '+', { ru: 'Двузначное и двузначное', kk: 'Екі таңбалы сандарды қосу' }, d => { let a, b; do { a = R(11, 79); b = R(11, 99 - a); } while (b < 11 || (d >= 2) !== ((a % 10) + (b % 10) >= 10)); return [a, b]; });
arSkill('stens', '−', { ru: 'Вычитаем десятки', kk: 'Ондықтарды азайтамыз' }, d => { const a = R(3, 10); return [a * 10, R(1, a - 1) * 10]; });
arSkill('s22', '−', { ru: 'Вычитаем двузначные', kk: 'Екі таңбалы сандарды азайтамыз' }, d => { let a, b; if (Math.random() < .25) return [100, R(11, 89)]; do { a = R(31, 99); b = R(11, a - 10); } while ((d >= 2) !== ((a % 10) < (b % 10))); return [a, b]; });
skill('two', { lv: 0, name: { ru: 'Примеры в два действия', kk: 'Екі амалды мысалдар' }, gen(d, L) {
  let a, b, c, r1, res; const f = pick(['+-', '-+', '++', '--']);
  do { a = R(10, 60); b = R(2, 30); c = R(2, 30); r1 = f[0] === '+' ? a + b : a - b; res = f[1] === '+' ? r1 + c : r1 - c; } while (r1 < 0 || res < 0 || r1 > 100 || res > 100);
  const q = `${a} ${f[0] === '+' ? '+' : '−'} ${b} ${f[1] === '+' ? '+' : '−'} ${c} = ?`;
  return input(q, res, T(L, `По порядку слева направо: ${a} ${f[0] === '+' ? '+' : '−'} ${b} = ${r1}, потом ${r1} ${f[1] === '+' ? '+' : '−'} ${c} = ${res}`, `Солдан оңға ретімен: ${a} ${f[0] === '+' ? '+' : '−'} ${b} = ${r1}, сосын ${r1} ${f[1] === '+' ? '+' : '−'} ${c} = ${res}`), 'w' + a + f + b + c);
},
  stmt(d, L, truth) { const a = R(20, 60), b = R(2, 15), c = R(2, 15), r = a + b - c; return { t: `${a} + ${b} − ${c} = ${truth ? r : r + pick([1, 2, -1])}`, c: `${a} + ${b} − ${c} = ${r}` }; } });

/* логика уровня 0 */
const NAMES = [{ ru: ['Айгерим', 'Айгерим'], kk: ['Айгерім', 'Айгерімнің', 'Айгерімнен'] }, { ru: ['Болат', 'Болата'], kk: ['Болат', 'Болаттың', 'Болаттан'] }, { ru: ['Дана', 'Даны'], kk: ['Дана', 'Дананың', 'Данадан'] },
  { ru: ['Ерлан', 'Ерлана'], kk: ['Ерлан', 'Ерланның', 'Ерланнан'] }, { ru: ['Арман', 'Армана'], kk: ['Арман', 'Арманның', 'Арманнан'] }, { ru: ['Сауле', 'Сауле'], kk: ['Сәуле', 'Сәуленің', 'Сәуледен'] }];
skill('lg_tall', { lv: 0, logic: true, name: { ru: 'Выше, ниже, между', kk: 'Ұзын, қысқа, ортадағы' }, gen(d, L) {
  const p = shuffle(NAMES).slice(0, 3); // p[0] > p[1] > p[2] по росту
  const s1 = T(L, `${p[0].ru[0]} выше, чем ${p[1].ru[0]}. ${p[1].ru[0]} выше, чем ${p[2].ru[0]}.`, `${p[0].kk[1]} бойы ${p[1].kk[2]} ұзын. ${p[1].kk[1]} бойы ${p[2].kk[2]} ұзын.`);
  const f = pick(['top', 'low', 'mid']);
  const ask = { top: T(L, 'Кто самый высокий?', 'Кімнің бойы ең ұзын?'), low: T(L, 'Кто самый низкий?', 'Кімнің бойы ең қысқа?'), mid: T(L, 'Кто посередине по росту?', 'Бойы жағынан ортада кім?') }[f];
  const ans = { top: p[0], low: p[2], mid: p[1] }[f], nm = x => L === 'kk' ? x.kk[0] : x.ru[0];
  return choice(`${s1} ${ask}`, nm(ans), p.filter(x => x !== ans).map(nm), T(L, `По росту: ${nm(p[0])} > ${nm(p[1])} > ${nm(p[2])}`, `Бойы бойынша: ${nm(p[0])} > ${nm(p[1])} > ${nm(p[2])}`), 'h' + p.map(nm).join() + f);
} });
skill('lg_pat', { lv: 0, logic: true, name: { ru: 'Продолжите узор', kk: 'Өрнекті жалғастыру' }, gen(d, L) {
  const pool = shuffle(['🔴', '🔵', '🟢', '🟡', '⭐', '🌙', '🍎', '🐟']); const [A, B, C] = pool;
  const f = pick(d <= 1 ? ['ab', 'aab'] : ['ab', 'aab', 'abc', 'abb']);
  const unit = { ab: [A, B], aab: [A, A, B], abc: [A, B, C], abb: [A, B, B] }[f];
  const len = unit.length * 2 + R(0, unit.length - 1), seq = Array.from({ length: len }, (_, i) => unit[i % unit.length]), nx = unit[len % unit.length];
  return choice(T(L, `Что дальше? ${seq.join(' ')} …`, `Келесісі қандай? ${seq.join(' ')} …`), nx, [A, B, C, pool[3]].filter(x => x !== nx).slice(0, 3),
    T(L, `Узор повторяется: ${unit.join(' ')}`, `Өрнек қайталанады: ${unit.join(' ')}`), 'u' + seq.join(''));
} });
skill('lg_odd0', { lv: 0, logic: true, name: { ru: 'Что лишнее', kk: 'Артығы қайсы' }, gen(d, L) {
  const f = pick(['tens', 'small', 'tens']); let good = [], bad, why;
  if (f === 'even') { while (good.length < 3) { const x = R(1, 10) * 2; if (!good.includes(x)) good.push(x); } bad = R(0, 9) * 2 + 1; why = T(L, 'Остальные чётные: делятся на 2', 'Қалғандары жұп: 2-ге бөлінеді'); }
  else if (f === 'tens') { while (good.length < 3) { const x = R(1, 9) * 10; if (!good.includes(x)) good.push(x); } bad = R(1, 9) * 10 + R(1, 9); why = T(L, 'Остальные — круглые десятки', 'Қалғандары — тұтас ондықтар'); }
  else { while (good.length < 3) { const x = R(1, 9); if (!good.includes(x)) good.push(x); } bad = R(11, 99); why = T(L, 'Остальные однозначные', 'Қалғандары бір таңбалы'); }
  if (!oddOk(good.concat(bad), bad)) return SK.lg_odd0.gen(d, L);
  return choice(T(L, 'Какое число лишнее?', 'Қай сан артық?'), bad, good, why, 'o' + bad + good.join());
} });
skill('lg_seq0', { lv: 0, logic: true, name: { ru: 'Ряды чисел', kk: 'Сан қатарлары' }, gen(d, L) {
  const st = pick(d <= 1 ? [1, 2, 10] : [2, 3, 5, 10, -1, -2, -5]), a0 = st < 0 ? R(Math.max(15, -4 * st), 30) : R(0, 10), s = [0, 1, 2, 3].map(i => a0 + st * i);
  return input(T(L, `Продолжите ряд: ${s.join(', ')}, …`, `Қатарды жалғастырыңыз: ${s.join(', ')}, …`), s[3] + st, T(L, `Каждый раз ${st > 0 ? '+' : '−'} ${Math.abs(st)}`, `Әр жолы ${st > 0 ? '+' : '−'} ${Math.abs(st)}`), 's' + s.join());
} });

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
  const why = T(L, `${fmt(n)}: тысяч — ${Math.floor(n / 1000)}, в разряде сотен — ${Math.floor(n / 100) % 10}, десятков — ${Math.floor(n / 10) % 10}, единиц — ${n % 10}`,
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
  const zeroP = [[p.h, 'сотен', 'жүздіктер'], [p.t, 'десятков', 'ондықтар'], [p.u, 'единиц', 'бірліктер']].filter(z => !z[0]);
  const why0 = T(L, `${fmt(p.n)} = ${parts.map(fmt).join(' + ')}` + (zeroP.length ? `. В разряде ${zeroP.map(z => z[1]).join(' и ')} — 0` : ''), `${fmt(p.n)} = ${parts.map(fmt).join(' + ')}` + (zeroP.length ? `. ${cap(zeroP.map(z => z[2]).join(' және '))} ${zeroP.length > 1 ? 'разрядтарында' : 'разрядында'} — 0` : ''));
  const why = why0 || T(L, 'Каждая цифра стоит на своём месте. Пустой разряд — ноль.', 'Әр цифрдың өз орны бар. Бос разрядқа нөл жазылады.');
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
  if (Math.random() < .5 || digit === 0 || ds.filter(x => x === digit).length > 1) {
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
    const F = pick([[T(L, 'Сколько тысяч в одном миллионе?', 'Бір миллионда неше мың бар?'), 1000, '1000 × 1000 = 1 000 000'], [T(L, 'Сколько миллионов в одном миллиарде?', 'Бір миллиардта неше миллион бар?'), 1000, '1000 × 1 000 000 = 1 000 000 000'],
      [T(L, 'Сколько раз по 1000 в числе 1 000 000?', '1 000 000 санында 1000 неше рет бар?'), 1000, '1 000 000 : 1000 = 1000']]);
    return choice(F[0], fmt(F[1]), ['100', fmt(10000), '10'], F[2], 'f' + F[2].length);
  }
  const big = pick([1e6, 1e6, 1e9]), a = R(1, 9);
  const b = big === 1e6 ? pick([R(1, 9) * 1e5, R(1, 9) * 1e5 + R(1, 9) * 1e3, R(10, 99) * 1e3]) : pick([R(1, 9) * 1e8, R(10, 99) * 1e6]);
  const n = a * big + b;
  const wr = [n * 10, n / 10, a * big + b / 10, a * big + (b * 10 < big ? b * 10 : b / 100), a * big / 1000 + b / 1000].filter(x => Number.isInteger(x) && x !== n && x > 0);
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
  const wrong = [other, roundTo(n, p === 10 ? 100 : 10), roundTo(n, p === 1000 ? 100 : 1000), r + p, r - p].filter(x => x !== r && x > 0);
  const nextDigit = Math.floor(n / (p / 10)) % 10;
  const NX = { 10: ['единиц', 'бірліктер'], 100: ['десятков', 'ондықтар'], 1000: ['сотен', 'жүздіктер'] }[p];
  const why = T(L, `Смотрим на цифру справа, в разряде ${NX[0]}: ${nextDigit}. ${nextDigit >= 5 ? '5 и больше — вверх' : 'Меньше 5 — вниз'}`,
    `Оң жақтағы ${NX[1]} разрядындағы цифрға қараймыз: ${nextDigit}. ${nextDigit >= 5 ? '5 немесе одан көп — жоғары қарай' : '5-тен кіші — төмен қарай'}`);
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
// «Что лишнее»: никакое другое очевидное свойство не должно выделять другое число
function oddOk(all, bad) {
  const ds = x => String(x).split('').reduce((a, b) => a + +b, 0);
  const props = [x => x % 2, x => String(x) === String(x).split('').reverse().join(''), x => x % 100 === 0, x => x % 10 === 0, x => String(x).length, ds];
  // свойство «выделяет» число, если у трёх других значение одинаковое, а у него — другое
  for (const f of props) { const v = all.map(f); for (let i = 0; i < 4; i++) { if (all[i] === bad) continue; const rest = v.filter((_, j) => j !== i); if (rest.every(z => z === rest[0]) && v[i] !== rest[0]) return false; } }
  return true;
}
skill('lg_odd', { lv: 1, logic: true, name: { ru: 'Что лишнее', kk: 'Артығы қайсы' }, gen(d, L) {
  const f = pick(['pal', 'even', 'r100', 'sum']);
  let good = [], bad, why;
  if (f === 'pal') { while (good.length < 3) { const a = R(1, 9), b = R(0, 9), x = a * 1001 + b * 110; if (!good.includes(x)) good.push(x); } do { bad = R(1000, 9999); } while (String(bad) === String(bad).split('').reverse().join('')); why = T(L, 'Остальные читаются одинаково слева и справа', 'Қалғандары солдан да, оңнан да бірдей оқылады'); }
  else if (f === 'even') { while (good.length < 3) { const x = R(50, 499) * 2; if (!good.includes(x)) good.push(x); } bad = R(50, 499) * 2 + 1; why = T(L, 'Остальные чётные', 'Қалғандары жұп сандар'); }
  else if (f === 'r100') { while (good.length < 3) { const x = R(10, 99) * 100; if (!good.includes(x)) good.push(x); } bad = R(10, 99) * 100 + R(1, 9) * 10; why = T(L, 'Остальные делятся на 100: оканчиваются на 00', 'Қалғандары 100-ге бөлінеді: соңы 00-мен аяқталады'); }
  else { const S = R(10, 20); const sum = x => String(x).split('').reduce((a, b) => a + +b, 0); while (good.length < 3) { const x = R(100, 999); if (sum(x) === S && !good.includes(x)) good.push(x); } do { bad = R(100, 999); } while (sum(bad) === S); why = T(L, `У остальных сумма цифр равна ${S}`, `Қалғандарының цифрлар қосындысы — ${S}`); }
  if (!oddOk(good.concat(bad), bad)) return SK.lg_odd.gen(d, L);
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
  { id: '0.3', level: 0, logic: ['lg_tall', 'lg_pat'], title: { ru: 'Сложение', kk: 'Қосу' }, lessons: [
    { type: 'lesson', skills: ['a5'], title: { ru: 'Что значит плюс', kk: 'Қосу деген не' },
      hook: { kind: 'choice', ru: 'Посмотрите одну секунду: 🍎🍎🍎🍎. Сколько яблок?', kk: 'Бір секундқа қараңыз: 🍎🍎🍎🍎. Неше алма?', oru: ['4', '3', '5'], okk: ['4', '3', '5'], wru: 'Вы узнали это без счёта — мозг видит небольшие группы сразу', wkk: 'Сіз мұны санамай-ақ білдіңіз — ми шағын топтарды бірден көреді' },
      cards: [{ ru: 'Плюс (+) — это «положить вместе».<br>🍎🍎 + 🍎 = 🍎🍎🍎, то есть 2 + 1 = 3.', kk: 'Қосу (+) — бұл «біріктіру».<br>🍎🍎 + 🍎 = 🍎🍎🍎, яғни 2 + 1 = 3.' }],
      sum: { ru: 'Теперь вы знаете, что такое плюс', kk: 'Енді сіз қосудың не екенін білесіз' } },
    { type: 'lesson', skills: ['a10'], title: { ru: 'Складываем до 10', kk: '10-ға дейін қосамыз' },
      hook: { kind: 'choice', ru: 'Сколько пальцев на двух руках?', kk: 'Екі қолда неше саусақ бар?', oru: ['10', '8', '12'], okk: ['10', '8', '12'], wru: '5 + 5 = 10. Поэтому мы и считаем десятками', wkk: '5 + 5 = 10. Сондықтан біз ондап санаймыз' },
      cards: [{ ru: 'Пары, которые дают 10:<br>1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5.', kk: 'Қосындысы 10 болатын жұптар:<br>1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5.' }],
      sum: { ru: 'Теперь вы складываете числа до 10', kk: 'Енді сіз 10-ға дейінгі сандарды қосасыз' } },
    { type: 'lesson', skills: ['aswap', 'a10'], title: { ru: 'От перестановки сумма не меняется', kk: 'Орнын ауыстырғаннан қосынды өзгермейді' },
      hook: { kind: 'choice', ru: 'Что быстрее посчитать: 2 + 9 или 9 + 2?', kk: 'Қайсысын есептеу тезірек: 2 + 9 әлде 9 + 2?', oru: ['9 + 2, а ответ одинаковый', '2 + 9, и ответ больше'], okk: ['9 + 2, ал жауабы бірдей', '2 + 9, әрі жауабы үлкенірек'], wru: 'Ответ одинаковый — 11. Удобнее начинать с большего числа', wkk: 'Жауабы бірдей — 11. Үлкен саннан бастаған ыңғайлы' },
      cards: [{ ru: '3 + 5 = 5 + 3 = 8.<br>Слагаемые можно менять местами.', kk: '3 + 5 = 5 + 3 = 8.<br>Қосылғыштардың орнын ауыстыруға болады.' }],
      sum: { ru: 'Теперь вы умеете начинать с удобного числа', kk: 'Енді сіз ыңғайлы саннан бастай аласыз' } },
    { type: 'review', title: { ru: 'Повторение', kk: 'Қайталау' }, sum: { ru: 'Отлично! Уроки 1–3 повторены', kk: 'Керемет! 1–3-сабақтар қайталанды' } },
    { type: 'lesson', skills: ['aten'], title: { ru: 'Складываем через десяток', kk: 'Ондықтан аттап қосамыз' },
      hook: { kind: 'input', ans: 13, ru: 'Как легко сложить 8 + 5? Попробуйте!', kk: '8 + 5-ті қалай оңай қосуға болады? Байқап көріңіз!', wru: '8 + 2 = 10, и ещё 3 — получится 13', wkk: '8 + 2 = 10, тағы 3 — 13 болады' },
      cards: [{ ru: 'Сначала доходим до 10, потом прибавляем остаток.<br>8 + 5 = 8 + 2 + 3 = 13.', kk: 'Алдымен 10-ға жетеміз, сосын қалғанын қосамыз.<br>8 + 5 = 8 + 2 + 3 = 13.' }],
      sum: { ru: 'Теперь вы складываете через десяток', kk: 'Енді сіз ондықтан аттап қосасыз' } },
    { type: 'lesson', skills: ['a3'], title: { ru: 'Складываем три числа', kk: 'Үш санды қосамыз' },
      hook: { kind: 'input', ans: 15, ru: '7 + 5 + 3 = ? Найдите пару, которая даёт 10!', kk: '7 + 5 + 3 = ? Қосындысы 10 болатын жұпты табыңыз!', wru: '7 + 3 = 10, и ещё 5 — всего 15', wkk: '7 + 3 = 10, сосын тағы 5 — барлығы 15' },
      cards: [{ ru: 'Ищем пару, которая даёт 10.<br>6 + 7 + 4 = (6 + 4) + 7 = 17.', kk: 'Қосындысы 10 болатын жұпты іздейміз.<br>6 + 7 + 4 = (6 + 4) + 7 = 17.' }],
      sum: { ru: 'Теперь вы складываете три числа удобным способом', kk: 'Енді сіз үш санды ыңғайлы тәсілмен қосасыз' } },
    { type: 'lesson', skills: ['amiss'], title: { ru: 'Находим пропущенное слагаемое', kk: 'Белгісіз қосылғышты табамыз' },
      hook: { kind: 'input', ans: 4, ru: 'Было 5 монет, стало 9. Сколько добавили?', kk: 'Алдымен 5 тиын болды, кейін 9 болды. Неше тиын қосылды?', wru: '5 + 4 = 9', wkk: '5 + 4 = 9' },
      cards: [{ ru: '6 + ? = 10. Неизвестное = 10 − 6 = 4.', kk: '6 + ? = 10. Белгісіз сан = 10 − 6 = 4.' }],
      sum: { ru: 'Теперь вы находите пропущенное число', kk: 'Енді сіз белгісіз санды табасыз' } },
    { type: 'review', title: { ru: 'Повторение темы', kk: 'Тақырыпты қайталау' }, sum: { ru: 'Отлично! Вся тема повторена', kk: 'Керемет! Бүкіл тақырып қайталанды' } },
    { type: 'big', title: { ru: 'Большое повторение', kk: 'Үлкен қайталау' }, sum: { ru: 'Старое не забыто!', kk: 'Бұрынғылар ұмытылған жоқ!' } },
    { type: 'test', title: { ru: 'Проверка темы', kk: 'Тақырыпты тексеру' }, sum: { ru: 'Тема «Сложение» пройдена!', kk: '«Қосу» тақырыбы өтілді!' } }] },
  { id: '0.4', level: 0, logic: ['lg_pat', 'lg_odd0'], title: { ru: 'Вычитание', kk: 'Азайту' }, lessons: [
    { type: 'lesson', skills: ['s5'], title: { ru: 'Что значит минус', kk: 'Азайту деген не' },
      hook: { kind: 'choice', ru: 'На ветке 5 птиц, 2 улетели. Сколько осталось?', kk: 'Бұтақта 5 құс отыр, екеуі ұшып кетті. Нешеуі қалды?', oru: ['3', '7', '2'], okk: ['3', '7', '2'], wru: '5 − 2 = 3', wkk: '5 − 2 = 3' },
      cards: [{ ru: 'Минус (−) — это «убрать».<br>🍎🍎🍎 − 🍎 = 🍎🍎, то есть 3 − 1 = 2.', kk: 'Азайту (−) — «алып тастау».<br>🍎🍎🍎 − 🍎 = 🍎🍎, яғни 3 − 1 = 2.' }],
      sum: { ru: 'Теперь вы знаете, что такое минус', kk: 'Енді сіз азайтудың не екенін білесіз' } },
    { type: 'lesson', skills: ['s10'], title: { ru: 'Вычитаем до 10', kk: '10-ға дейін азайтамыз' },
      hook: { kind: 'input', ans: 0, ru: 'Сколько будет 7 − 7?', kk: '7 − 7 неше болады?', wru: 'Если убрать всё, остаётся ноль', wkk: 'Бәрін алып тастасақ, нөл қалады' },
      cards: [{ ru: 'Пары до 10 помогают и здесь:<br>10 − 3 = 7, потому что 3 + 7 = 10.', kk: 'Қосындысы 10 болатын жұптар мұнда да көмектеседі:<br>10 − 3 = 7, себебі 3 + 7 = 10.' }],
      sum: { ru: 'Теперь вы вычитаете до 10', kk: 'Енді сіз 10-ға дейін азайтасыз' } },
    { type: 'lesson', skills: ['sten'], title: { ru: 'Вычитаем через десяток', kk: 'Ондықтан аттап азайтамыз' },
      hook: { kind: 'input', ans: 7, ru: '15 − 8 = ? Сначала спуститесь до 10!', kk: '15 − 8 = ? Алдымен 10-ға дейін түсіңіз!', wru: '15 − 5 = 10, потом 10 − 3 = 7. Проверка: 7 + 8 = 15', wkk: '15 − 5 = 10, сосын 10 − 3 = 7. Тексеру: 7 + 8 = 15' },
      cards: [{ ru: 'Сначала спускаемся до 10, потом вычитаем остаток.<br>14 − 6 = 14 − 4 − 2 = 8.', kk: 'Алдымен 10-ға дейін түсеміз, сосын қалғанын азайтамыз.<br>14 − 6 = 14 − 4 − 2 = 8.' }],
      sum: { ru: 'Теперь вы вычитаете через десяток', kk: 'Енді сіз ондықтан аттап азайтасыз' } },
    { type: 'review', title: { ru: 'Повторение', kk: 'Қайталау' }, sum: { ru: 'Отлично! Уроки 1–3 повторены', kk: 'Керемет! 1–3-сабақтар қайталанды' } },
    { type: 'lesson', skills: ['slink'], title: { ru: 'Связь плюса и минуса', kk: 'Қосу мен азайтудың байланысы' },
      hook: { kind: 'choice', ru: 'Если 6 + 9 = 15, сколько будет 15 − 9?', kk: '6 + 9 = 15 болса, 15 − 9 неше болады?', oru: ['6', '9', '24'], okk: ['6', '9', '24'], wru: 'Минус «отменяет» плюс: 15 − 9 = 6', wkk: 'Азайту қосуды «жояды»: 15 − 9 = 6' },
      cards: [{ ru: 'Одна запись — три примера:<br>4 + 5 = 9, значит 9 − 5 = 4 и 9 − 4 = 5.', kk: 'Бір жазба — үш мысал:<br>4 + 5 = 9, демек 9 − 5 = 4 және 9 − 4 = 5.' }],
      sum: { ru: 'Теперь вы видите связь плюса и минуса', kk: 'Енді сіз қосу мен азайтудың байланысын көресіз' } },
    { type: 'lesson', skills: ['smiss'], title: { ru: 'Находим пропущенное число', kk: 'Белгісіз санды табамыз' },
      hook: { kind: 'input', ans: 6, ru: 'Задумали число, отняли 4, получили 2. Какое число задумали?', kk: 'Бір сан ойладық. Одан 4 алып тастағанда, 2 қалды. Қай санды ойладық?', wru: 'Идём обратно: 2 + 4 = 6', wkk: 'Кері жүреміз: 2 + 4 = 6' },
      cards: [{ ru: '? − 3 = 5: прибавляем обратно, 5 + 3 = 8.<br>12 − ? = 7: 12 − 7 = 5.', kk: '? − 3 = 5: кері қосамыз, 5 + 3 = 8.<br>12 − ? = 7: 12 − 7 = 5.' }],
      sum: { ru: 'Теперь вы находите неизвестное в вычитании', kk: 'Енді сіз азайтудағы белгісіз санды табасыз' } },
    { type: 'lesson', skills: ['sdiff'], title: { ru: 'На сколько больше', kk: 'Қаншаға артық' },
      hook: { kind: 'input', ans: 3, ru: 'Одному 12 лет, другому 9. На сколько лет первый старше?', kk: 'Біріне 12 жас, екіншісіне 9 жас. Біріншісі екіншісінен неше жас үлкен?', wru: '12 − 9 = 3', wkk: '12 − 9 = 3' },
      cards: [{ ru: '«На сколько больше» — вычитаем:<br>10 больше 6 на 10 − 6 = 4.', kk: '«Қаншаға артық» — азайтамыз:<br>10 саны 6 санынан 4-ке артық, себебі 10 − 6 = 4.' }],
      sum: { ru: 'Теперь вы сравниваете числа разностью', kk: 'Енді сіз сандарды айырма арқылы салыстырасыз' } },
    { type: 'review', title: { ru: 'Повторение темы', kk: 'Тақырыпты қайталау' }, sum: { ru: 'Отлично! Вся тема повторена', kk: 'Керемет! Бүкіл тақырып қайталанды' } },
    { type: 'big', title: { ru: 'Большое повторение', kk: 'Үлкен қайталау' }, sum: { ru: 'Старое не забыто!', kk: 'Бұрынғылар ұмытылған жоқ!' } },
    { type: 'test', title: { ru: 'Проверка темы', kk: 'Тақырыпты тексеру' }, sum: { ru: 'Тема «Вычитание» пройдена!', kk: '«Азайту» тақырыбы өтілді!' } }] },
  { id: '0.5', level: 0, logic: ['lg_seq0', 'lg_tall'], title: { ru: 'Сложение и вычитание до 100', kk: '100-ге дейін қосу және азайту' }, lessons: [
    { type: 'lesson', skills: ['atens'], title: { ru: 'Складываем десятки', kk: 'Ондықтарды қосамыз' },
      hook: { kind: 'input', ans: 70, ru: 'Если 3 + 4 = 7, сколько будет 30 + 40?', kk: '3 + 4 = 7 болса, 30 + 40 неше болады?', wru: '3 десятка + 4 десятка = 7 десятков = 70', wkk: '3 ондық + 4 ондық = 7 ондық = 70' },
      cards: [{ ru: 'Десятки складываем как обычные числа:<br>20 + 50 = 70, потому что 2 + 5 = 7.', kk: 'Ондықтарды кәдімгі сандардай қосамыз:<br>20 + 50 = 70, себебі 2 + 5 = 7.' }],
      sum: { ru: 'Теперь вы складываете десятки', kk: 'Енді сіз ондықтарды қосасыз' } },
    { type: 'lesson', skills: ['a21'], title: { ru: 'Двузначное и однозначное', kk: 'Екі таңбалы және бір таңбалы сан' },
      hook: { kind: 'input', ans: 52, ru: '47 + 5 = ? Сначала дойдите до 50!', kk: '47 + 5 = ? Алдымен 50-ге жетіңіз!', wru: '47 + 3 = 50 и ещё 2 — получится 52', wkk: '47 + 3 = 50 және тағы 2 — 52 болады' },
      cards: [{ ru: 'Единицы складываем с единицами.<br>34 + 5 = 39. Если единиц 10 или больше — переходим в новый десяток: 36 + 7 = 43.', kk: 'Бірліктерді бірліктермен қосамыз.<br>34 + 5 = 39. Бірліктер 10 немесе одан көп болса — келесі ондыққа өтеміз: 36 + 7 = 43.' }],
      sum: { ru: 'Теперь вы прибавляете однозначное число', kk: 'Енді сіз бір таңбалы санды қосасыз' } },
    { type: 'lesson', skills: ['a22'], title: { ru: 'Двузначное и двузначное', kk: 'Екі таңбалы сандарды қосамыз' },
      hook: { kind: 'input', ans: 85, ru: 'Как быстро найти 47 + 38?', kk: '47 + 38-ді қалай тез табуға болады?', wru: '47 + 40 = 87, потом − 2 = 85', wkk: '47 + 40 = 87, сосын − 2 = 85' },
      cards: [{ ru: 'Десятки с десятками, единицы с единицами.<br>35 + 42 = 70 + 7 = 77.', kk: 'Ондықтарды ондықтармен, бірліктерді бірліктермен қосамыз.<br>35 + 42 = 70 + 7 = 77.' }],
      sum: { ru: 'Теперь вы складываете двузначные числа', kk: 'Енді сіз екі таңбалы сандарды қосасыз' } },
    { type: 'review', title: { ru: 'Повторение', kk: 'Қайталау' }, sum: { ru: 'Отлично! Уроки 1–3 повторены', kk: 'Керемет! 1–3-сабақтар қайталанды' } },
    { type: 'lesson', skills: ['stens'], title: { ru: 'Вычитаем десятки', kk: 'Ондықтарды азайтамыз' },
      hook: { kind: 'input', ans: 40, ru: 'Если 9 − 5 = 4, сколько будет 90 − 50?', kk: '9 − 5 = 4 болса, 90 − 50 неше болады?', wru: '9 десятков − 5 десятков = 4 десятка = 40', wkk: '9 ондық − 5 ондық = 4 ондық = 40' },
      cards: [{ ru: 'Десятки вычитаем как обычные числа:<br>80 − 30 = 50, потому что 8 − 3 = 5.', kk: 'Ондықтарды кәдімгі сандардай азайтамыз:<br>80 − 30 = 50, себебі 8 − 3 = 5.' }],
      sum: { ru: 'Теперь вы вычитаете десятки', kk: 'Енді сіз ондықтарды азайтасыз' } },
    { type: 'lesson', skills: ['s22'], title: { ru: 'Вычитаем двузначные', kk: 'Екі таңбалы сандарды азайтамыз' },
      hook: { kind: 'input', ans: 64, ru: '100 − 36 = ? Отнимите сначала 30, потом 6', kk: '100 − 36 = ? Алдымен 30, сосын 6 азайтыңыз', wru: '100 − 30 = 70, 70 − 6 = 64', wkk: '100 − 30 = 70, 70 − 6 = 64' },
      cards: [{ ru: 'Сначала вычитаем десятки, потом единицы.<br>63 − 28 = 63 − 20 − 8 = 35.', kk: 'Алдымен ондықтарды, сосын бірліктерді азайтамыз.<br>63 − 28 = 63 − 20 − 8 = 35.' }],
      sum: { ru: 'Теперь вы вычитаете двузначные числа', kk: 'Енді сіз екі таңбалы сандарды азайтасыз' } },
    { type: 'lesson', skills: ['two'], title: { ru: 'Примеры в два действия', kk: 'Екі амалды мысалдар' },
      hook: { kind: 'input', ans: 50, ru: '50 + 17 − 17 = ? Можно не считать!', kk: '50 + 17 − 17 = ? Есептемей-ақ табуға болады!', wru: 'Прибавили 17 и отняли 17 — осталось 50', wkk: '17 қосып, 17 алдық — 50 қалды' },
      cards: [{ ru: 'Плюс и минус выполняем по порядку, слева направо.<br>20 + 15 − 7 = 35 − 7 = 28.', kk: 'Қосу мен азайтуды ретімен, солдан оңға орындаймыз.<br>20 + 15 − 7 = 35 − 7 = 28.' }],
      sum: { ru: 'Теперь вы решаете примеры в два действия', kk: 'Енді сіз екі амалды мысалдарды шығарасыз' } },
    { type: 'review', title: { ru: 'Повторение темы', kk: 'Тақырыпты қайталау' }, sum: { ru: 'Отлично! Вся тема повторена', kk: 'Керемет! Бүкіл тақырып қайталанды' } },
    { type: 'big', title: { ru: 'Большое повторение', kk: 'Үлкен қайталау' }, sum: { ru: 'Старое не забыто!', kk: 'Бұрынғылар ұмытылған жоқ!' } },
    { type: 'test', title: { ru: 'Проверка темы', kk: 'Тақырыпты тексеру' }, sum: { ru: 'Тема «До 100» пройдена!', kk: '«100-ге дейін» тақырыбы өтілді!' } }] },
  { id: '1.1', level: 1, logic: ['lg_seq', 'lg_odd'], title: { ru: 'Большие числа', kk: 'Үлкен сандар' }, lessons: [
    { type: 'lesson', skills: ['thousand', 'compose'], title: { ru: 'Тысячи', kk: 'Мыңдықтар' },
      hook: { kind: 'input', ans: 12, ru: 'Миллион секунд — это примерно сколько дней? Попробуйте угадать!', kk: 'Миллион секунд — шамамен неше күн? Болжап көріңіз!', wru: 'Около 11,6 дня: почти две недели', wkk: 'Шамамен 11,6 күн: екі аптаға жуық', tol: [5, 20] },
      cards: [{ ru: '10 сотен — это тысяча: 1000.<br>3200 — это 3 тысячи и 2 сотни.', kk: '10 жүздік — бұл мың: 1000.<br>3200 — бұл 3 мың және 2 жүздік.' },
        { ru: 'Ноль держит пустое место.<br>В числе 4056 в разряде сотен — 0.', kk: 'Нөл бос разрядтың орнын сақтайды.<br>4056 санының жүздіктер разрядында — 0.' }],
      sum: { ru: 'Теперь вы читаете и записываете тысячи', kk: 'Енді сіз мыңдықтарды оқып, жаза аласыз' } },
    { type: 'lesson', skills: ['million'], title: { ru: 'Миллионы и миллиарды', kk: 'Миллиондар мен миллиардтар' },
      hook: { kind: 'choice', ru: 'Что больше: тысяча тысяч или миллион?', kk: 'Қайсысы көп: мың рет мың ба, әлде миллион ба?', oru: ['Одинаково', 'Тысяча тысяч', 'Миллион'], okk: ['Бірдей', 'Мың рет мың', 'Миллион'], wru: '1000 × 1000 = 1 000 000', wkk: '1000 × 1000 = 1 000 000' },
      cards: [{ ru: 'Тысяча тысяч — это миллион: 1 000 000.<br>Шесть нулей.', kk: 'Мың рет мың — бұл миллион: 1 000 000.<br>Алты нөл.' },
        { ru: 'Тысяча миллионов — это миллиард: 1 000 000 000.<br>Девять нулей.', kk: 'Мың миллион — бұл миллиард: 1 000 000 000.<br>Тоғыз нөл.' }],
      sum: { ru: 'Теперь вы знаете миллионы и миллиарды', kk: 'Енді сіз миллиондар мен миллиардтарды білесіз' } },
    { type: 'lesson', skills: ['place', 'compose'], title: { ru: 'Разряды числа', kk: 'Санның разрядтары' },
      hook: { kind: 'choice', ru: 'В числах 333 и 3 цифра 3 значит одно и то же?', kk: '333 және 3 сандарындағы 3 цифры бірдей мәнді білдіре ме?', oru: ['Нет, зависит от места', 'Да, всегда'], okk: ['Жоқ, орнына байланысты', 'Иә, әрқашан'], wru: 'В 333: 300, 30 и 3 — смотря где стоит цифра', wkk: '333 санында: 300, 30 және 3 — цифрдың қай орында тұрғанына қарай' },
      cards: [{ ru: 'Справа налево: единицы, десятки, сотни, тысячи.<br>В 7485 в разряде сотен — цифра 4.', kk: 'Оңнан солға: бірліктер, ондықтар, жүздіктер, мыңдықтар.<br>7485 санының жүздіктер разрядында — 4 цифры.' },
        { ru: 'Дальше идут десятки тысяч и сотни тысяч.<br>46 205: 4 — это 40 000.', kk: 'Одан әрі он мыңдықтар мен жүз мыңдықтар келеді.<br>46 205: 4 — бұл 40 000.' }],
      sum: { ru: 'Теперь вы видите разряды в любом числе', kk: 'Енді сіз кез келген санның разрядтарын ажырата аласыз' } },
    { type: 'review', title: { ru: 'Повторение', kk: 'Қайталау' }, sum: { ru: 'Отлично! Уроки 1–3 повторены', kk: 'Керемет! 1–3-сабақтар қайталанды' } },
    { type: 'lesson', skills: ['compare'], title: { ru: 'Сравниваем большие числа', kk: 'Үлкен сандарды салыстырамыз' },
      hook: { kind: 'choice', ru: 'Что больше: 99 999 или 100 000?', kk: 'Қайсысы үлкен: 99 999 ба, әлде 100 000 ба?', oru: ['100 000', '99 999'], okk: ['100 000', '99 999'], wru: 'В 100 000 шесть цифр, а в 99 999 — пять', wkk: '100 000 санында алты цифр, ал 99 999 санында — бес' },
      cards: [{ ru: 'Больше цифр — больше число.<br>10 000 больше, чем 9999.', kk: 'Цифр көп болса — сан үлкен.<br>10 000 саны 9999-дан үлкен.' },
        { ru: 'Цифр поровну — сравниваем слева направо.<br>7098 > 7089: в разряде десятков 9, а не 8.', kk: 'Цифр саны тең — солдан оңға салыстырамыз.<br>7098 > 7089: ондықтар разрядында 8 емес, 9.' }],
      sum: { ru: 'Теперь вы сравниваете большие числа', kk: 'Енді сіз үлкен сандарды салыстырасыз' } },
    { type: 'lesson', skills: ['round'], title: { ru: 'Округляем', kk: 'Дөңгелектейміз' },
      hook: { kind: 'choice', ru: 'В городе 1 489 302 жителя. Как сказать короче?', kk: 'Қалада 1 489 302 тұрғын бар. Қалай қысқаша айтуға болады?', oru: ['Около полутора миллионов', 'Около 15 миллионов', 'Около 150 тысяч'], okk: ['Шамамен бір жарым миллион', 'Шамамен 15 миллион', 'Шамамен 150 мың'], wru: 'Округление делает число простым и почти точным', wkk: 'Дөңгелектеу санды қарапайым әрі дәлге жақын етеді' },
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
const L0 = []; // старые навыки берутся только из пройденных уроков

/* ---------- сроки повторения ---------- */
const INTERVALS = [1, 3, 7, 16, 35, 60];

/* Генерирует задание навыка, не повторяя недавние примеры (ex — массив ключей) */
function make(id, d, L, ex) {
  const s = SK[id]; let t, g = 0;
  do { t = s.gen(d, L, ex); } while (ex && ex.includes(t.key) && g++ < 80);
  t.skill = id; return t;
}


/* ---------- Сборка урока ----------
   S — прогресс: { sk: {id:{step,due,last,err,ex[]}}, lc } ; today — номер дня ; L — язык
   Урок ≤ 5 минут: уровень 0 — 8 заданий, дальше — 10. */
function learnedSkills(ti, li) {
  const out = L0.slice(), lvl = TOPICS[ti].level;
  TOPICS.forEach((t, a) => t.lessons.forEach((l, b) => { if ((a < ti || (a === ti && b < li)) && l.skills) l.skills.forEach(x => { if (!out.includes(x) && !(lvl > 0 && SK[x].intro)) out.push(x); }); }));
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
  const keys = [], L0v = tp.level === 0;
  const mk = (id, d, role) => { const t = make(id, d, L, exOf(id).concat(keys)); keys.push(t.key); t.role = role; return t; };
  const tpk = topicSkills(ti, li).filter(x => !SK[x].hard);
  const before = learnedSkills(ti, 0);                       // всё из прошлых тем
  const lgT = tp.logic, lgAny = L0v ? ['lg_pat', 'lg_odd0', 'lg_seq0', 'lg_tall'] : ['lg_dig', 'lg_riddle', 'lg_seq', 'lg_odd'];
  const oldD = () => L0v ? pick([1, 2]) : pick([2, 3]);
  const fe = (pool, sk) => Object.assign(findError(pool, 2, L), { role: 'fe', skill: sk });
  let seq = [];
  if (ls.type === 'lesson') {
    const nw = ls.skills.filter(x => !SK[x].hard), hard = ls.skills.find(x => SK[x].hard), A = nw[0], B = nw[1] || nw[0];
    let pool = learnedSkills(ti, li).filter(x => !ls.skills.includes(x));
    // в самом первом уроке повторять нечего: эти места занимают лёгкие задания урока
    const oldMk = (slotIdx, ids) => pool.length ? mk(ids[slotIdx], oldD(), 'old') : mk(A, 1, 'new');
    const old = pool.length ? chooseOld(['recent', 'due', 'recent', 'longest'], pool, S, today) : [];
    const feSk = tpk.filter(x => SK[x].stmt).length ? tpk : pool.filter(x => SK[x].stmt);
    if (L0v) seq = [oldMk(0, old), mk(A, 1, 'new'), mk(B, 1, 'new'), mk(pick(lgT), 1, 'logic'), oldMk(1, old), hard ? mk(hard, 2, 'hard') : mk(A, 2, 'hard'), feSk.length ? fe(feSk, A) : mk(A, 2, 'new'), oldMk(2, old)];
    else seq = [oldMk(0, old), mk(pick(lgT), 1, 'logic'), mk(A, 1, 'new'), mk(B, 1, 'new'), oldMk(1, old), fe(feSk, A), oldMk(2, old), hard ? mk(hard, 2, 'hard') : mk(A, 3, 'hard'), oldMk(3, old), mk(pick(lgAny), 2, 'logic3')];
  } else if (ls.type === 'review') {
    const pool = before.length ? before : tpk;
    const old = chooseOld(['recent', 'due', 'longest', 'longest'], pool, S, today);
    const t3 = [0, 1, 2].map(i => tpk[(i + R(0, tpk.length - 1)) % tpk.length]);
    if (L0v) seq = [mk(t3[0], 1, 'topic'), mk(pick(lgT), 1, 'logic'), mk(old[0], oldD(), 'old'), mk(t3[1], 2, 'topic'), fe(tpk.filter(x => SK[x].stmt).length ? tpk : pool, t3[0]), mk(old[1], oldD(), 'old'), mk(t3[2], 2, 'topic'), mk(old[2], oldD(), 'old')];
    else seq = [mk(t3[0], 2, 'topic'), mk(pick(lgT), 1, 'logic'), mk(old[0], oldD(), 'old'), mk(t3[1], 2, 'topic'), fe(tpk, t3[0]), mk(old[1], oldD(), 'old'), mk(t3[2], 3, 'topic'), mk(old[2], oldD(), 'old'), mk(old[3], oldD(), 'old'), mk(pick(lgAny), 2, 'logic3')];
  } else if (ls.type === 'big') {
    const pool = before.length ? before : tpk;
    const old = chooseOld(['longest', 'longest', 'due', 'longest', 'recent', 'longest', 'due', 'longest'], pool, S, today);
    if (L0v) seq = [mk(old[0], 1, 'old'), mk(old[1], 2, 'old'), mk(pick(lgT), 1, 'logic'), mk(old[2], 2, 'old'), mk(old[3], 2, 'old'), mk(old[4], 2, 'old'), mk(old[5], 2, 'old'), mk(pick(lgAny), 1, 'logic3')];
    else seq = [mk(old[0], 2, 'old'), mk(old[1], 2, 'old'), mk(pick(lgT), 2, 'logic'), mk(old[2], 3, 'old'), mk(old[3], 3, 'old'), mk(old[4], 2, 'old'), mk(old[5], 3, 'old'), mk(old[6], 3, 'old'), mk(old[7], 3, 'old'), mk(pick(lgAny), 2, 'logic3')];
  } else {
    const all = topicSkills(ti, li), t5 = shuffle(all).slice(0, 5); while (t5.length < 5) t5.push(pick(all));
    const pool = before.length ? before : tpk;
    const old = chooseOld(['due', 'longest', 'longest'], pool, S, today);
    if (L0v) seq = [mk(t5[0], 1, 'topic'), mk(old[0], 1, 'old'), mk(t5[1], 2, 'topic'), mk(lgT[0], 1, 'logic'), mk(t5[2], 2, 'topic'), mk(old[1], 2, 'old'), mk(t5[3], 2, 'topic'), mk(lgT[1] || lgT[0], 1, 'logic')];
    else seq = [mk(t5[0], 2, 'topic'), mk(old[0], 2, 'old'), mk(t5[1], 2, 'topic'), mk(lgT[0], 2, 'logic'), mk(t5[2], 3, 'topic'), mk(old[1], 3, 'old'), mk(t5[3], 3, 'topic'), mk(old[2], 3, 'old'), mk(t5[4], 3, 'topic'), mk(lgT[1] || lgT[0], 2, 'logic')];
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
  return { tp, ls, tasks: seq, test: ls.type === 'test', pass: Math.ceil(seq.length * 0.8) };
}
// Регенерация задания с тем же навыком (для повтора ошибки в конце урока)
function again(t, L) { if (t.fe) { const r = findError([t.skill].concat(Object.keys(SK).filter(k => SK[k].stmt && SK[k].topic)), 2, L); r.skill = t.skill; r.role = t.role; return r; } const n = make(t.skill, 2, L, [t.key]); n.role = t.role; return n; }

const API = { build, again, learnedSkills, topicSkills, chooseOld, SK, TOPICS, LEVELS, L0, INTERVALS, make, findError, fmt, ruWords, kkWords, words, RIDDLES, shuffle, pick, R };
if (typeof module !== 'undefined') module.exports = API; else root.MATH = API;
})(this);
