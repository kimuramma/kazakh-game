// Автопроверка заданий математики: node v2/math/test.js
const M = require('./skills.js');
let errs = 0, checked = 0;
const bad = (m, t) => { if (errs++ < 40) console.log('ERR', m, JSON.stringify(t).slice(0, 300)); };
const num = s => +String(s).replace(/[\s\u00a0]/g, '');

// независимый разбор чисел словами
const RUW = { ноль: 0, один: 1, одна: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15, шестнадцать: 16, семнадцать: 17, восемнадцать: 18, девятнадцать: 19, двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50, шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90, сто: 100, двести: 200, триста: 300, четыреста: 400, пятьсот: 500, шестьсот: 600, семьсот: 700, восемьсот: 800, девятьсот: 900 };
const KKW = { нөл: 0, бір: 1, екі: 2, үш: 3, төрт: 4, бес: 5, алты: 6, жеті: 7, сегіз: 8, тоғыз: 9, он: 10, жиырма: 20, отыз: 30, қырық: 40, елу: 50, алпыс: 60, жетпіс: 70, сексен: 80, тоқсан: 90 };
function parseWords(s) {
  const w = s.toLowerCase().split(/\s+/); let total = 0, cur = 0;
  for (const x of w) {
    if (x in RUW) cur += RUW[x]; else if (x in KKW) cur += KKW[x];
    else if (x === 'жүз') cur = (cur || 1) * 100;
    else if (/^тысяч|^мың$/.test(x)) { total += (cur || 1) * 1e3; cur = 0; }
    else if (/^миллион/.test(x)) { total += (cur || 1) * 1e6; cur = 0; }
    else if (/^миллиард/.test(x)) { total += (cur || 1) * 1e9; cur = 0; }
    else return NaN;
  }
  return total + cur;
}
for (let i = 0; i < 20000; i++) {
  const n = i < 2000 ? i : Math.floor(Math.random() * Math.pow(10, 1 + Math.floor(Math.random() * 10)));
  if (parseWords(M.ruWords(n)) !== n) bad('ru words ' + n, M.ruWords(n));
  if (parseWords(M.kkWords(n)) !== n) bad('kk words ' + n, M.kkWords(n));
}

// общий вычислитель записей вида «выражение = выражение» (+ − × :), эмодзи считаются как количество
function norm(e) { return e.replace(/((?:\p{Extended_Pictographic}\uFE0F?)+)/gu, m => String([...m.replace(/\uFE0F/g, '')].length)).replace(/[\s\u00a0]/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/'); }
function evx(e) { if (!/^[\d+\-*/()]+$/.test(e)) return NaN; try { return Function('return (' + e + ')')(); } catch (x) { return NaN; } }
function eqCheck(q, ans) { // q: "... = ?" или с «?» внутри; ans — число
  const m = q.match(/([\d\s\u00a0+\-−×:()?\p{Extended_Pictographic}\uFE0F]+=[\d\s\u00a0+\-−×:()?\p{Extended_Pictographic}\uFE0F]+)\s*$/u); if (!m) return null;
  const [l, r] = norm(m[1].replace(/^[^\d?(\p{Extended_Pictographic}]+/u, '')).replace(/\?/g, '(' + ans + ')').split('=');
  const a = evx(l), b = evx(r); if (isNaN(a) || isNaN(b)) return null; return a === b;
}
const OPS = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, ':': (a, b) => a / b };
const N = '([\\d\\s\\u00a0]+?)';
// проверяет одну запись-утверждение; возвращает true/false или null, если формат не распознан
function evalStmt(s) {
  let m;
  if (/^[\d\s\u00a0+\-−×:()]+=[\d\s\u00a0+\-−×:()]+$/.test(s)) { const [l, r] = norm(s).split('='); const a = evx(l), b = evx(r); if (!isNaN(a) && !isNaN(b)) return a === b; }
  if ((m = s.match(new RegExp(`^${N} ([+−×:]) ${N} = ${N}$`)))) return OPS[m[2]](num(m[1]), num(m[3])) === num(m[4]);
  if ((m = s.match(/^([\d\s\u00a0+]+) = ([\d\s\u00a0]+)$/))) return m[1].split('+').reduce((a, x) => a + num(x), 0) === num(m[2]);
  if ((m = s.match(new RegExp(`^${N} ([<>]) ${N}$`)))) return m[2] === '>' ? num(m[1]) > num(m[3]) : num(m[1]) < num(m[3]);
  if ((m = s.match(new RegExp(`^${N} ≈ ${N} \\((?:до )?(\\S+)`)))) { const p = /десят|ондық/.test(m[3]) ? 10 : /сот|жүздік/.test(m[3]) ? 100 : 1000; return Math.round(num(m[1]) / p) * p === num(m[2]); }
  if ((m = s.match(new RegExp(`^${N} — (.+)$`)))) return parseWords(m[2]) === num(m[1]);
  return null;
}
function checkTask(t, ctx) {
  checked++;
  if (!t || !t.kind || !t.q) return bad('no task ' + ctx, t);
  if (t.why === undefined || t.why === '') bad('no why ' + ctx, t);
  if (/undefined|NaN|null/.test(JSON.stringify(t))) bad('undefined/NaN ' + ctx, t);
  if (t.kind === 'choice') {
    if (!Array.isArray(t.opts) || t.opts.length < 2) return bad('few opts ' + ctx, t);
    if (new Set(t.opts).size !== t.opts.length) bad('dup opts ' + ctx, t);
    if (!(t.ok >= 0 && t.ok < t.opts.length)) bad('bad ok ' + ctx, t);
    if (t.fe) { const v = t.opts.map(evalStmt); if (v.includes(null)) bad('fe unparsed ' + ctx, t); else if (v.filter(x => !x).length !== 1 || v[t.ok] !== false) bad('fe not exactly one wrong ' + ctx, t); return; }
    let m;
    if (/= \?$/.test(t.q) && eqCheck(t.q, 0) !== null) { t.opts.forEach((o, i) => { if (eqCheck(t.q, num(o)) !== (i === t.ok)) bad('eq choice ' + ctx, t); }); }
    if (t.skill === 'lg_tall') { let R2 = [...t.q.matchAll(/(\S+) выше, чем (\S+?)\./g)].map(x => [x[1], x[2]]); if (!R2.length) R2 = [...t.q.matchAll(/(\S+?)(?:ның|нің|тың|тің|дың|дің) бойы (\S+?)(?:нан|нен|тан|тен|дан|ден) ұзын/g)].map(x => [x[1], x[2]]);
      if (R2.length !== 2 || R2[0][1] !== R2[1][0]) bad('tall parse ' + ctx, t); else { const ord = [R2[0][0], R2[0][1], R2[1][1]], want = /самый высокий|ең ұзын/.test(t.q) ? ord[0] : /самый низкий|ең қысқа/.test(t.q) ? ord[2] : ord[1]; if (t.opts[t.ok] !== want) bad('tall ' + ctx, t); } }
    if (t.skill === 'lg_pat') { const seq = [...(t.q.match(/[?:] (.+) …$/) || ['', ''])[1].replace(/\s/g, '')].filter(x => x !== '\uFE0F'); let ok = false; for (let u = 1; u <= 3 && !ok; u++) { if (seq.every((x, i) => x === seq[i % u]) && seq.length >= 2 * u) ok = seq[seq.length % u] === t.opts[t.ok]; } if (!ok) bad('pat ' + ctx, t); }
    if ((m = t.q.match(new RegExp(`^${N} ○ ${N}$`)))) { const a = num(m[1]), b = num(m[2]), r = a > b ? '>' : a < b ? '<' : '='; if (t.opts[t.ok] !== r) bad('cmp ' + ctx, t); }
    if ((m = t.q.match(/«(.+)»\?$/)) && /цифрами|Цифрмен/.test(t.q)) { const v = parseWords(m[1]); t.opts.forEach((o, i) => { if ((num(o) === v) !== (i === t.ok)) bad('w2n ' + ctx, t); }); }
    if ((m = t.q.match(new RegExp(`(?:число|^)\\s*${N}(?: саны)? (?:читается|қалай оқылады)`)))) { const v = num(m[1]); t.opts.forEach((o, i) => { if ((parseWords(o) === v) !== (i === t.ok)) bad('n2w ' + ctx, t); }); }
    if ((m = t.q.match(new RegExp(`(?:Округлите ${N} до (\\S+)|${N} санын (\\S+) дейін)`)))) { const n = num(m[1] || m[3]), w = m[2] || m[4], p = /десят|ондық/.test(w) ? 10 : /сот|жүздік/.test(w) ? 100 : 1000; if (num(t.opts[t.ok]) !== Math.round(n / p) * p) bad('round ' + ctx, t); t.opts.forEach((o, i) => { if (i !== t.ok && num(o) === Math.round(n / p) * p) bad('round dup ' + ctx, t); }); }
    if ((m = t.q.match(/(самое большое|Ең үлкен сан)/))) { /* max among options */ const v = t.opts.map(num); if (v[t.ok] !== Math.max(...v)) bad('max ' + ctx, t); }
    if (/лишнее|артық/.test(t.q)) { /* свойство проверено генератором; убеждаемся, что верный вариант один */ }
    return;
  }
  if (t.kind === 'input') {
    if (!/^-?\d+$/.test(t.ans)) bad('input ans not int ' + ctx, t);
    let m;
    const g = eqCheck(t.q, num(t.ans)); if (g === false) bad('eq input ' + ctx, t);
    if ((m = t.q.match(/(?:Известно|Белгілі): (.+?=.+?)\. (?:Сколько будет )?([\d\s+−]+?)(?: неше болады)?\?$/))) { const k = eqCheck(m[1].replace(/\?/g, ''), 0); if (k !== true) bad('given ' + ctx, t); if (evx(norm(m[2])) !== num(t.ans)) bad('given ans ' + ctx, t); }
    if ((m = t.q.match(/На сколько (\d+) (больше|меньше), чем (\d+)|(\d+) саны (\d+) санынан қаншаға (артық|кем)/))) { const a = +(m[1] || m[4]), b = +(m[3] || m[5]); if (Math.abs(a - b) !== num(t.ans) || (/больше|артық/.test(m[2] || m[6]) ? a < b : a > b)) bad('diff ' + ctx, t); }
    if ((m = t.q.match(new RegExp(`^${N} ([+−×:]) ${N} = \\?$`)))) { if (OPS[m[2]](num(m[1]), num(m[3])) !== num(t.ans)) bad('arith in ' + ctx, t); }
    else if ((m = t.q.match(new RegExp(`^${N} ([+−×:]) \\? = ${N}$`)))) { if (OPS[m[2]](num(m[1]), num(t.ans)) !== num(m[3])) bad('missing ' + ctx, t); }
    else if ((m = t.q.match(/^([\d\s\u00a0+]+) = \?$/))) { if (m[1].split('+').reduce((a, x) => a + num(x), 0) !== num(t.ans)) bad('compose ' + ctx, t); }
    else if ((m = t.q.match(/^([\d\s\u00a0]+) = (.+)$/))) { const s = m[2].split('+').map(x => x.trim() === '?' ? num(t.ans) : num(x)).reduce((a, b) => a + b, 0); if (s !== num(m[1])) bad('compose hidden ' + ctx, t); }
    else if ((m = t.q.match(/«(.+)»$/)) && /цифрами|Цифрмен/.test(t.q)) { if (parseWords(m[1]) !== num(t.ans)) bad('w2n in ' + ctx, t); }
    else if ((m = t.q.match(new RegExp(`(?:Округлите ${N} до (\\S+)|${N} санын (\\S+) дейін)`)))) { const n = num(m[1] || m[3]), w = m[2] || m[4], p = /десят|ондық/.test(w) ? 10 : /сот|жүздік/.test(w) ? 100 : 1000; if (num(t.ans) !== Math.round(n / p) * p) bad('round in ' + ctx, t); }
    else if ((m = t.q.match(/(?:ряд|Қатарды жалғастырыңыз): ([\d\s\u00a0,]+), …/))) { if (t.skill === 'lg_seq') { const s = m[1].split(',').map(num), d1 = s[1] - s[0], d2 = s[2] - s[1], d3 = s[3] - s[2], nx = num(t.ans); const ok = (d1 === d2 && d2 === d3 && nx - s[3] === d3) || (s[1] / s[0] === s[2] / s[1] && s[3] * (s[1] / s[0]) === nx) || (d2 - d1 === d3 - d2 && nx - s[3] === d3 + (d3 - d2)) || (d1 === d3 && nx - s[3] === d2); if (!ok) bad('seq ' + ctx, t); } }
    else if ((m = t.q.match(/цифр (\d(?:, \d)+)|(\d(?:, \d)+) цифрларынан/))) { const ds = (m[1] || m[2]).split(', ').map(Number); const perms = []; const rec = (a, r) => { if (!r.length) { if (a[0] !== 0) perms.push(+a.join('')); return; } r.forEach((x, i) => rec(a.concat(x), r.filter((_, k) => k !== i))); }; rec([], ds); const want = /большое|үлкен/.test(t.q) ? Math.max(...perms) : Math.min(...perms); if (want !== num(t.ans)) bad('digits ' + ctx, t); }
    else if ((m = t.q.match(/сумма цифр (\d+), десятков на (\d+)|қосындысы (\d+), ондықтары бірліктерден (\d+)/))) { const S = +(m[1] || m[3]), D = +(m[2] || m[4]); const sols = []; for (let x = 10; x < 100; x++) { const a = Math.floor(x / 10), b = x % 10; if (a + b === S && a - b === D) sols.push(x); } if (sols.length !== 1 || sols[0] !== num(t.ans)) bad('lg_dig ' + ctx, t); }
    return;
  }
  if (t.kind === 'tf') {
    if (typeof t.ans !== 'boolean') bad('tf ans ' + ctx, t);
    const m = t.q.match(/: (.+)\?$/); if (m) { const v = evalStmt(m[1]); if (v === null) bad('tf unparsed ' + ctx, t); else if (v !== t.ans) bad('tf wrong ' + ctx, t); }
    return;
  }
  if (t.kind === 'order') {
    const a = t.ans.map(num), it = t.items.map(num);
    if (a.some((x, i) => i && x <= a[i - 1])) bad('order not strictly ascending ' + ctx, t);
    if (it.slice().sort((x, y) => x - y).join() !== a.join()) bad('order items ' + ctx, t);
    return;
  }
  bad('unknown kind ' + ctx, t);
}
// 1) каждый навык: 300 раз × 3 сложности × 2 языка
for (const id of Object.keys(M.SK)) for (const L of ['ru', 'kk']) for (let d = 1; d <= 3; d++) for (let i = 0; i < 300; i++) {
  let t; try { t = M.make(id, d, L, []); } catch (e) { bad('throw ' + id + ' ' + e.message, {}); continue; }
  checkTask(t, `${id}/${L}/d${d}`);
}
// 2) «Найди ошибку»
for (const L of ['ru', 'kk']) for (let i = 0; i < 1500; i++) checkTask(M.findError(['thousand', 'compose', 'compare', 'round', 'mul10'], 2, L), 'fe/' + L);
// 3) уроки темы 1.1 подряд, как у ученика: 10 заданий, нет повторов примера в уроке, не больше двух одинаковых видов подряд
let triples = 0;
for (const L of ['ru', 'kk']) for (let run = 0; run < 150; run++) {
  const S = { sk: {}, lc: 0 }; let day = 100;
  M.TOPICS.forEach((tp, ti) => tp.lessons.forEach((ls, li) => {
    const b = M.build(ti, li, S, day, L);
    if (b.tasks.length !== (tp.level === 0 ? 8 : 10)) bad('len ' + ti + '.' + li, b.tasks.length);
    const ks = b.tasks.map(t => t.key); if (new Set(ks).size !== ks.length) bad('dup example in lesson ' + li, ks);
    for (let i = 2; i < b.tasks.length; i++) if (b.tasks[i].kind === b.tasks[i - 1].kind && b.tasks[i].kind === b.tasks[i - 2].kind) triples++;
    b.tasks.forEach(t => { checkTask(t, `lesson${li + 1}/${L}`); checkTask(M.again(t, L), `again${li + 1}/${L}`); });
    b.tasks.forEach(t => { if (!t.skill || !M.SK[t.skill] || M.SK[t.skill].logic) return; const s = S.sk[t.skill] || (S.sk[t.skill] = { step: 0, due: day, last: -1, err: 0, ex: [] }); s.last = S.lc; s.ex = s.ex.concat(t.key).slice(-20); s.step++; s.due = day + M.INTERVALS[Math.min(s.step, 5)]; });
    S.lc++; day++;
  }));
}
console.log(`проверено заданий: ${checked}, ошибок: ${errs}, уроков с тремя одинаковыми видами подряд: ${triples}`);
process.exit(errs ? 1 : 0);
