#!/usr/bin/env python3
"""A2 lesson generator. Source: tools/a2/tNN.txt (bilingual DSL, kk ~ ru).
Builds two JS chunks: Kazakh course (target kk, UI ru) and Russian course (target ru, UI kk),
plus audio manifests. Run: python3 tools/a2/gen.py  (then it patches v2/index.html; build_ru picks the RU chunk)."""
import re, os, json, glob, random, hashlib
A2 = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(A2))
VOW = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ'
def stress_of(t):  # '+' before stressed vowel
    return re.sub(r'\+([%s])' % VOW, lambda m: m.group(1) + '\u0301', t)
def plain(t): return re.sub(r'\+(?=[%s])' % VOW, '', t)
def sp(x):
    a, b = x.split('~', 1) if '~' in x else (x, x)
    return a.strip(), b.strip()

QS = {'kk': dict(tr='Что значит «{x}»?', rv='Как сказать по-казахски: «{x}»?', pic='Где <b>{x}</b>?', lis='Что ты услышал(а)?',
                 bld='Собери: «{x}»', typ='Напиши по-казахски: <b>{x}</b>', mat='Найди пары', spk='Скажи вслух', txt='Послушай и прочитай', rd='Прочитай'),
      'ru': dict(tr='«{x}» деген не?', rv='Орысша қалай айтады: «{x}»?', pic='<b>{x}</b> қайда?', lis='Не естідің?',
                 bld='Құрастыр: «{x}»', typ='Орысша жаз: <b>{x}</b>', mat='Жұбын тап', spk='Дауыстап айт', txt='Тыңда да оқы', rd='Оқы')}
SPK_UI = {'ru': dict(skip='Қазір сөйлей алмаймын', lis='Тыңдап тұрмын…', nomic='Бұл құрылғыда микрофон жоқ', again='Естімедім. 🎤 басып, қайта айт',
                     heardT='Естігенім: ', badT='Сәл қалды! Тағы айтып көр', wantT='Керегі: ')}
VOICE = {'kk': dict(default='Azhar - Calm & Friendly', dad='Yersultan - Casual', nb='Yersultan - Casual', mt='Yersultan - Casual', dr='Yersultan - Casual',
                    coach='Yersultan - Casual', gpa='Erkebulan - Conversational', ofc='Yersultan - Casual'),
         'ru': dict(default='Victoria - Warm Female Narrator', alma='Nastya', mom='Kari', dad='Alexander', nb='Omin', gma='Grandma Titina - Relaxed and Reassuring',
                    gpa='Ivan - New Year Storyteller', qz='Eugene', mt='Ivan - The Educator', dr='Maxim - Conversational & Natural', coach='Maxim - Conversational & Natural', ofc='Eugene')}
CHX = {'doc': ('Дәрігер', 'Врач', 'emo:👩‍⚕️'), 'coach': ('Жаттықтырушы', 'Тренер', 'emo:🧑‍🏫'), 'sel': ('Сатушы', 'Продавец', 'emo:🧑‍💼'),
       'kas': ('Кассир', 'Кассир', 'emo:🎫'), 'gid': ('Гид', 'Экскурсовод', 'emo:🧭'),
       'boss': ('Басшы', 'Руководитель', 'emo:👩‍💼'), 'ofc': ('Даяшы', 'Официант', 'emo:🤵'), 'cons': ('Кеңесші', 'Консультант', 'emo:🧑‍💻')}

def parse(path):
    lessons, cur = [], None
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.lstrip().startswith('#'):
            if re.search(r'\+[^\s\-%s]' % VOW, re.sub(r'^((kk|ru)>\s*)?\+', '', line)): raise ValueError('%s:%d bad stress mark: %s' % (path, ln, line[:80]))
            if re.search(r'[A-Za-z][А-Яа-яӘәҒғҚқҢңӨөҰұҮүІіЁё]|[А-Яа-яӘәҒғҚқҢңӨөҰұҮүІіЁё][A-Za-z]', line): raise ValueError('%s:%d mixed Latin/Cyrillic: %s' % (path, ln, line[:80]))
        if not line.strip() or line.lstrip().startswith('#'): continue
        if line.startswith('=='):
            p = [x.strip() for x in line[2:].split('|')]
            cur = dict(id=p[0], name=sp(p[1]), steps=[]); lessons.append(cur); continue
        only = None
        m = re.match(r'^(kk|ru)>\s*', line)
        if m: only = m.group(1); line = line[m.end():]
        cmd, _, rest = line.partition(' ')
        extra = cmd.startswith('+')
        if extra: cmd = cmd[1:]
        if extra and (cmd == 'lis' or (cmd == 'say' and '*' in rest.split('|')[0])): raise ValueError('%s:%d extra steps must be silent: %s' % (path, ln, line[:80]))
        cur['steps'].append(dict(cmd=cmd, rest=rest.strip(), only=only, extra=extra))
    return lessons

def build(course, lessons, topic):
    T = 0 if course == 'kk' else 1   # index of target in (kk, ru)
    N = 1 - T
    def tg(x): v = sp(x)[T]; return stress_of(v) if course == 'ru' else plain(v)
    def nt(x): v = sp(x)[N]; return plain(v)
    stress, dic, ph, audio, out, names = {}, {}, {}, [], [], []
    def note_stress(x):
        if course != 'ru': return
        for w in re.findall(r"[А-Яа-яЁё+\-]+", sp(x)[1]):
            if '+' in w: stress[plain(w).lower()] = stress_of(w).lower()
    rnd = random.Random(int(hashlib.md5(topic.encode()).hexdigest()[:8], 16))
    def addhint(t, n):
        k = re.sub(r'[.!?,«»"…:;—()]', '', plain(t)).strip().lower(); n = re.sub(r'\s*\([^)]*\)', '', n).strip()
        if not k or not n: return
        (dic if ' ' not in k else ph).setdefault(k, n[0].lower() + n[1:] if n[1:2].islower() or len(n) == 1 else n)
    for L in lessons:
        names.append(L['name'][N] if course == 'kk' else L['name'][0])  # UI language name
        steps = []; lid = L['id']
        oi = -1; xi = 0
        for st in L['steps']:
            # audio keys use the index among ORIGINAL steps only, so added (+) steps never shift recorded audio
            if st['extra']: i = 'x%d' % xi; xi += 1
            else: oi += 1; i = oi
            if st['only'] and st['only'] != course: continue
            c, r = st['cmd'], st['rest']; q = QS[course]
            key = (('a2' if int(lid.split('-')[0]) <= 20 else 'b1') + ('k_' if course == 'kk' else 'r_')) + lid.replace('-', '_') + '_' + str(i)
            if c == 'say':
                head, _, body = r.partition('|'); hp = head.split(); who = hp[0]; voiced = '*' in hp; face = None
                if ':' in who: who, face = who.split(':')
                note_stress(body); o = dict(t='say', who=who, kk=tg(body), ru=nt(body))
                if face: o['f'] = face
                if voiced: o['a'] = key; audio.append(dict(key=key, text=plain(sp(body)[T]), who=who))
                steps.append(o)
            elif c == 'card':
                parts = r.split('|'); ic = parts[0].strip(); pairs = []
                for pr in parts[1].split(';'):
                    if pr.strip(): note_stress(pr); pairs.append([tg(pr), nt(pr)]); addhint(sp(pr)[T], nt(pr))
                o = dict(t='card', ic=ic, pairs=pairs)
                if len(parts) > 2 and parts[2].strip(): o['note'] = sp(parts[2])[N]
                steps.append(o)
            elif c in ('tr', 'rv', 'lis'):
                voiced = r.startswith('*') or c == 'lis'; r2 = r.lstrip('* ')
                opts = [x.strip() for x in r2.split('|') if x.strip()]
                for x in opts: note_stress(x)
                order = list(range(len(opts))); rnd.shuffle(order); ok = order.index(0)
                if c == 'tr': o = dict(t='choice', q=q['tr'].format(x=tg(opts[0])), o=[nt(opts[k]) for k in order], ok=ok)
                elif c == 'rv': o = dict(t='choice', q=q['rv'].format(x=nt(opts[0])), o=[tg(opts[k]) for k in order], ok=ok)
                else:
                    o = dict(t='listen', q=q['lis'], a=key, o=[nt(opts[k]) for k in order], ok=ok)
                    audio.append(dict(key=key, text=plain(sp(opts[0])[T]), who='narr'))
                steps.append(o)
            elif c == 'pic':
                opts = []
                for x in r.split('|'):
                    x = x.strip(); e, _, w = x.partition(' '); note_stress(w); opts.append((e, w))
                order = list(range(len(opts))); rnd.shuffle(order)
                steps.append(dict(t='pic', q=q['pic'].format(x=tg(opts[0][1])), o=[[opts[k][0], tg(opts[k][1])] for k in order], ok=order.index(0)))
            elif c == 'bld':
                main, _, extra = r.partition('|'); note_stress(main)
                if extra.strip() and '~' not in extra and not st['only']: raise ValueError('bld extra needs kk ~ ru: '+lid)
                ans = tg(main).split(); ex = tg(extra).split() if extra.strip() else []
                tiles = ans + ex; rnd.shuffle(tiles)
                if tiles == ans and len(tiles) > 1: tiles = tiles[1:] + tiles[:1]
                steps.append(dict(t='build', q=q['bld'].format(x=nt(main)), tiles=tiles, ans=ans))
            elif c == 'typ':
                main, _, alt = r.partition('|'); note_stress(main)
                altv = (sp(alt)[T] if '~' in alt else (alt if course == 'ru' else '')) if alt.strip() else ''
                ans = [plain(sp(main)[T])] + [plain(a.strip()) for a in altv.split(';') if a.strip()]
                steps.append(dict(t='type', q=q['typ'].format(x=nt(main)), ans=ans))
            elif c == 'mat':
                pairs = []
                for pr in r.split(';'):
                    if pr.strip(): note_stress(pr); pairs.append([tg(pr), nt(pr)])
                steps.append(dict(t='match', q=q['mat'], pairs=pairs))
            elif c == 'spk':
                note_stress(r); o = dict(t='speak', q=q['spk'], x=tg(r), tr=nt(r)); o.update(SPK_UI.get(course, {}))
                steps.append(o)
            elif c == 'txt':
                title, _, body = r.partition('|'); note_stress(body)
                o = dict(t='read', q=q['txt'] if not st['extra'] else q['rd'], title=tg(title), kk=tg(body).replace('//', '<br>'), ru=nt(body).replace('//', '<br>'))
                if not st['extra']:
                    o['a'] = key; audio.append(dict(key=key, text=plain(sp(body)[T]).replace('//', ' '), who='narr'))
                steps.append(o)
            elif c == 'qa':   # reading comprehension, all in target language: question | right | wrong | wrong
                parts = [x.strip() for x in r.split('|') if x.strip()]
                for x in parts: note_stress(x)
                opts = parts[1:]; order = list(range(len(opts))); rnd.shuffle(order)
                steps.append(dict(t='choice', q=tg(parts[0]), o=[tg(opts[k]) for k in order], ok=order.index(0)))
            else: raise ValueError('unknown cmd %s in %s' % (c, lid))
        out.append((lid, steps))
    for a in audio:
        v = VOICE[course]; a['voice'] = v.get(a['who'], v['default'])
    return out, names, stress, dic, ph, audio

def main():
    res = {}
    files = sorted(glob.glob(os.path.join(A2, 't*.txt')), key=lambda p: int(re.findall(r't(\d+)\.txt', p)[0]))
    for course in ('kk', 'ru'):
        chunks, TN, ST, DI, PHR, AU = [], {}, {}, {}, {}, []
        for f in files:
            n = int(re.findall(r't(\d+)\.txt', f)[0]); les = parse(f)
            out, names, stress, dic, ph, audio = build(course, les, str(n))
            chunks += out; TN[n - 1] = names; ST.update(stress); AU += audio
            for k, v in dic.items(): DI.setdefault(k, v)
            for k, v in ph.items(): PHR.setdefault(k, v)
        # «Скажи вслух»: give a 🔊 sample when the same phrase is already recorded somewhere
        def nk(t): return re.sub(r'[^\w\s]', '', plain(t).replace('\u0301', '')).strip().lower()
        rec = {}
        for a in AU: rec.setdefault(nk(a['text']), a['key'])
        for lid, steps in chunks:
            for o in steps:
                if o['t'] == 'speak' and 'a' not in o and nk(o['x']) in rec: o['a'] = rec[nk(o['x'])]
        chunks = ["L['%s']=%s;" % (lid, json.dumps(steps, ensure_ascii=False)) for lid, steps in chunks]
        ch = {k: [v[0] if course == 'kk' else v[1], v[2]] for k, v in CHX.items()}
        js = ['const TN=%s;' % json.dumps({str(k): v for k, v in TN.items()}, ensure_ascii=False),
              'Object.assign(CH,%s);' % json.dumps(ch, ensure_ascii=False),
              'Object.assign(KK2RU,%s);' % json.dumps(DI, ensure_ascii=False),
              'Object.assign(PH,%s);' % json.dumps(PHR, ensure_ascii=False)]
        if course == 'ru': js.append('Object.assign(STRESS,%s);' % json.dumps(ST, ensure_ascii=False))
        js.append('window.AUTXT=Object.assign(window.AUTXT||{},%s);' % json.dumps({x['key']: x['text'] for x in AU if x['key'].startswith('b1')}, ensure_ascii=False))
        res[course] = '\n'.join(js + chunks)
        json.dump(AU, open(os.path.join(A2, 'audio_%s.json' % course), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print(course, len(chunks), 'lessons,', len(AU), 'audio,', sum(len(a['text']) for a in AU), 'chars')
    open(os.path.join(A2, 'chunk_ru.js'), 'w', encoding='utf-8').write(res['ru'])
    idx = os.path.join(ROOT, 'v2', 'index.html'); s = open(idx, encoding='utf-8').read()
    region = '/*A2-BEGIN*/\n' + res['kk'] + '\n/*A2-END*/'
    if '/*A2-BEGIN*/' in s: s = re.sub(r'/\*A2-BEGIN\*/.*?/\*A2-END\*/', lambda m: region, s, flags=re.S)
    else:
        k = s.index('const KZW='); e = s.index('\n', k); s = s[:e + 1] + region + '\n' + s[e + 1:]
    open(idx, 'w', encoding='utf-8').write(s)
main()
