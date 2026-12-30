#!/usr/bin/env python3
"""Собирает v2/math.html: шаблон tools/math/page.html + стили из v2/index.html (единый вид приложения)."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
idx = open(os.path.join(ROOT, 'v2', 'index.html'), encoding='utf-8').read()
style = re.search(r'<style>.*?</style>', idx, re.S).group(0)
page = open(os.path.join(ROOT, 'tools', 'math', 'page.html'), encoding='utf-8').read().replace('<!--STYLE-->', style)
open(os.path.join(ROOT, 'v2', 'math.html'), 'w', encoding='utf-8').write(page)
print('math.html', len(page))
