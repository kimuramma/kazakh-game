#!/usr/bin/env python3
"""Builds v2/ru.html (Russian course for Kazakh speakers) from v2/index.html (Kazakh course).
The engine is shared; only the course data, glossaries and UI strings are swapped.
Run after any change to index.html:  python3 tools/build_ru.py"""
import re, os, json, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'v2', 'index.html')
DST = os.path.join(ROOT, 'v2', 'ru.html')
RU = os.path.join(ROOT, 'tools', 'ru')

s = open(SRC, encoding='utf-8').read()

def js_block_end(text, start):
    """index just after the ';' that closes the JS literal starting at text[start] ('{' or '[')."""
    depth, i, q = 0, start, None
    while i < len(text):
        c = text[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"`': q = c
        elif c in '{[': depth += 1
        elif c in '}]':
            depth -= 1
            if depth == 0:
                j = i + 1
                while text[j] in ' \t': j += 1
                return j + 1 if text[j] == ';' else j
        i += 1
    raise ValueError('unclosed literal')

def replace_const(text, name, value):
    k = text.index('const %s=' % name)
    b = k + len('const %s=' % name)
    e = js_block_end(text, b)
    return text[:k] + 'const %s=%s;' % (name, value) + text[e:]

# 1) drop Kazakh lesson data and topic-name arrays
out, pos = [], 0
for m in re.finditer(r"L\['\d+-\d+'\]=\[", s):
    if m.start() < pos: continue
    out.append(s[pos:m.start()])
    pos = js_block_end(s, m.end() - 1)
    if s[pos:pos+1] == '\n': pos += 1
out.append(s[pos:]); s = ''.join(out)
for n in range(1, 11):
    if 'const T%d=' % n in s:
        k = s.index('const T%d=' % n); e = js_block_end(s, k + len('const T%d=' % n))
        s = s[:k] + s[e:].lstrip('\n')

# 2) course data + glossaries
data = ''.join(open(f, encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(RU, 't*.js')), key=lambda p: int(re.findall(r't(\d+)\.js', p)[0])))
g = json.load(open(os.path.join(RU, 'gloss.json'), encoding='utf-8'))
s = replace_const(s, 'KK2RU', json.dumps(g['words'], ensure_ascii=False))
s = replace_const(s, 'PH', json.dumps(g['phrases'], ensure_ascii=False))
s = replace_const(s, 'RUW', json.dumps(g['words'], ensure_ascii=False))
s = replace_const(s, 'NUMKK', json.dumps(g['numbers'], ensure_ascii=False))
s = replace_const(s, 'MAQAL', json.dumps(json.load(open(os.path.join(RU, 'maqal.json'), encoding='utf-8')), ensure_ascii=False))
s = replace_const(s, 'STRESS', json.dumps(g.get('stress',{}), ensure_ascii=False))

# Kazakh -> Russian hints for words shown in Kazakh in task questions
def _clean(x):
    x=re.sub(r'<[^>]+>','',x); x=re.sub(r'\s*\([^)]*\)','',x); return x.strip()
KZW={}
_pairs=''.join(re.findall(r"pairs:\[(.*?)\]\]", data))+']'
for ru_,kz_ in re.findall(r"\['([^'\]]+)','([^'\]]+)'\]", '['+_pairs if False else _pairs.replace("],[","]\n[") if _pairs.startswith('[') else '['+_pairs):
    r=_clean(ru_); 
    if '→' in r or not re.search('[А-Яа-яЁё]', r): continue
    for k in re.split(r'\s*[,;]\s*', _clean(kz_)):
        k=k.lower().strip(' .!?')
        if k and k not in KZW: KZW[k]=r
for ru_,kz_ in g['phrases'].items():
    for k in re.split(r'\s*[,;]\s*', _clean(kz_)):
        if k and '…' not in k: KZW.setdefault(k.lower(), ru_)
for w,(n,kk) in g['numbers'].items():
    KZW.setdefault(kk.lower(), w+' — '+str(n))
for ru_,kz_ in g['words'].items():
    for k in re.split(r'\s*[,;]\s*', _clean(kz_)):
        k=k.lower()
        if k and not k.startswith('-'): KZW.setdefault(k, ru_)
KZW.update({'алма':'яблоко','менің әжем':'моя бабушка','аға, іні':'брат','менің':'мой, моя','сенің':'твой, твоя','бұл':'это','мен':'я','сен':'ты','сіз':'Вы','ол':'он, она'})
KZW={k:(v[0].lower()+v[1:] if v[:1].isupper() and not v[1:2].isupper() else v) for k,v in KZW.items()}
s = replace_const(s, 'KZW', json.dumps(KZW, ensure_ascii=False))
k = s.index('const PIMG='); s = s[:k] + data + s[k:]
# names array for topics without data yet
for n in range(2, 11):
    if 'const T%d=' % n not in s:
        s = s.replace('const PIMG=', "const T%d=Array.from({length:10},(_,k)=>k===9?'Тест':'Сабақ '+(k+1));\nconst PIMG=" % n, 1)

# 3) topic names
topics = g['topics']
k = s.index('const TOPICS=')
e = js_block_end(s, k + len('const TOPICS='))
block = s[k:e]
names = re.findall(r"\['([^']+)','", block)
for old, new in zip(names, topics):
    block = block.replace("['%s','" % old, "['%s','" % new, 1)
s = s[:k] + block + s[e:]

# 4) UI strings -> Kazakh
ui = json.load(open(os.path.join(RU, 'ui.json'), encoding='utf-8'))
for a, b in sorted(ui.items(), key=lambda x: -len(x[0])):
    s = s.replace(a, b)
s = s.replace('<html lang="ru"', '<html lang="kk"')

open(DST, 'w', encoding='utf-8').write(s)
print('ru.html written', len(s))
