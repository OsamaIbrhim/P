from pathlib import Path
from html.parser import HTMLParser
import re, sys
ROOT=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
    def __init__(self): super().__init__(); self.ids=[]; self.refs=[]
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if d.get('id'): self.ids.append(d['id'])
        for key in ('href','src'):
            value=d.get(key,'')
            if value.startswith('./') and not value.startswith('./work.html?'):
                self.refs.append(value[2:].split('#')[0].split('?')[0])
errors=[]
for name in ('index.html','work.html','404.html'):
    p=Parser(); p.feed((ROOT/name).read_text())
    dup={x for x in p.ids if p.ids.count(x)>1}
    if dup: errors.append(f'{name}: duplicate ids {sorted(dup)}')
    for ref in p.refs:
        if ref and not (ROOT/ref).exists(): errors.append(f'{name}: missing {ref}')
for name in ('app.js','work.js','styles.css','data/projects.js'):
    if not (ROOT/name).read_text().strip(): errors.append(f'{name}: empty')
if errors:
    print('\n'.join(errors)); sys.exit(1)
print('Static QA passed: HTML ids, local references, and core assets.')
