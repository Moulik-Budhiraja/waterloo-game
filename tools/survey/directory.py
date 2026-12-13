"""Collect entrance and storey descriptions for field checks.
The two University accessibility indexes use opposite slug conventions.
"""
import html
from pathlib import Path
import re
import json
import subprocess
import sys
from urllib.parse import urljoin

ROOT='https://uwaterloo.ca/accessibility/'
target=Path(sys.argv[1])
target.mkdir(exist_ok=True,parents=True)


def fetch(url):
    entry=target/(url[len(ROOT):].replace('/','_')+'.html')
    if not entry.exists():
        b=subprocess.check_output(['curl','--retry','2','-fsSL','--max-time','28',url])
        entry.write_bytes(b)
    return entry.read_text()


def text(s):
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split())


index={}
for path in ['catalogs/building-accessibility','getting-around/building-accessibility']:
    pattern='href="(/accessibility/'+path+'/[^/"?# ]+)"'
    for url in re.findall(pattern,fetch(ROOT+path)):
        key=url.split('/')[-1]
        if key.startswith('conrad-grebel'):
            ref='CONRAD'
        elif key.startswith('renison'):
            ref='REN'
        elif key.startswith('st-jeromes-university'):
            ref='SJU'
        else:
            ref=key.split('-')[0 if path.startswith('catalogs') else -1].upper()
        if ref in ('CATEGORY','INDEX'):
            continue
        index.setdefault(ref,[]).insert(0,urljoin(ROOT,url))

result={}
for ref,candidates in index.items():
    for url in candidates:
        try:
            raw=fetch(url)
        except subprocess.CalledProcessError:
            continue
        sections={}
        for head,body in re.findall(r'<details[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>',raw,re.S):
            items=re.findall(r'<li[^>]*>(.*?)</li>',body,re.S)
            label=text(head)
            if not label or label in ('Comments','Contact'):
                continue
            sections[label]=[text(v) for v in items] if items else [text(body)]
        if sections:
            result[ref]={'source':url,'parts':sections}
            break
    print(ref, len(result.get(ref,{}).get('parts',{})),flush=True)
    (target/'access.json').write_text(json.dumps(result,indent=1))
