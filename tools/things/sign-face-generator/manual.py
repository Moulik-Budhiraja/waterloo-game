"""Crosswalk manual mentions to the independently archived drawings.
PyMuPDF pages are one-based in the output, including front matter. A mention
may be a group, a non-sign device, or an oversize alias, not a new drawing.
"""
from collections import defaultdict
from pathlib import Path
import re, sys, fitz, json, hashlib, brotli
from patterns import paths, colour, shape

root = Path(__file__).parent
archive = json.loads((root/'patterns.json').read_text())
plates, sources, notes = [], [], []
sha = lambda data: hashlib.sha256(data).hexdigest()

def supplement(doc, book, page, code, size, indices):
    groups = doc[page-1].get_drawings()
    base = groups[indices[0]]
    rect = base['rect']
    outline = paths(base, rect)[0]
    layers = [[colour(groups[j]['fill']), paths(groups[j], rect)] for j in indices]
    labels = []
    if code in ['Ra-6S','Ra-6TAC']:
        layers.insert(0, ['white', [outline]])
    if code == 'TC-101t':
        for text,baseline in [('SHARE THE',374.7),('ROAD',396.3)]:
            item = shape(text, 'barlow-condensed', 'en')
            l, _, r, _ = item['bounds']
            scale = min(13/item['cap'],86/(r-l))
            def project(seg):
                return [round(10000*((v-(l+r)/2)*scale/rect.width if j%2==0 else
                        .5-(baseline-v*scale-rect.y0)/rect.height)) for j,v in enumerate(seg)]
            layers.append(['black',[[project(seg) for seg in ring] for ring in item['rings']]])
            labels.append(text)
    drawing = dict(box=list(rect),outline=outline,layers=layers,labels=labels,assembly=False)
    plates.append(dict(book=book,code=code,language='en',hand='-',tab=code.endswith('t') or code in ['M204','Ra-6S'],
        revision={5:'2021-12',7:'2022-04'}[book],page=page,sizes=[size],sides=['front'],duplicates=0,
        source=f'Book {book} manual, PDF page {page}, {code}',manual=True,
        sourceDigest=sources[-1]['sha256'],digest=sha(json.dumps(drawing).encode()),art=[drawing]))

def collect(book, path):
    data = Path(path).read_bytes()
    doc = fitz.open(stream=data,filetype='pdf')
    mentions = defaultdict(set)
    for page in doc:
        for code in re.findall(r'\b(?:(?:R[abc]|W[abc]|TC|HOV)-\d+[a-z]*|M204)\b',page.get_text(),re.I):
            mentions[code.lower()].add(page.number+1)
    sources.append(dict(book=book,pages=len(doc),sha256=sha(data)))
    if book==5:
        # This TAC railway crossbuck and the archived Ontario Ra-6 pedestrian
        # plate deliberately use different identifiers. 1200 by 200 is one arm.
        supplement(doc,book,114,'Ra-6TAC',[1200,200],[21])
        supplement(doc,book,114,'Ra-6S',[700,400],[24,22,25])
    if book==7:
        for code,indices in [('TC-101',range(52,58)),('TC-102',range(58,66)),
                             ('TC-101t',[78,79]),('TC-102t',range(66,78))]:
            supplement(doc,book,145,code,[300,600] if code.endswith('t') else [600,600],indices)
        supplement(doc,book,146,'M204',[300,600],range(71,79))
        # Layout callouts on PDF p292 give the required hands. The lone
        # TC-18 drawing points right. Reflect only the chevron for left.
        marker = next(p for p in archive['patterns'] if p['code']=='TC-18')
        art = json.loads(brotli.decompress((root/'patterns.br').read_bytes()))[marker['digest']][0]
        for hand in ['L','R']:
            copy=json.loads(json.dumps(art))
            if hand=='L':
                for path in copy['layers'][1][1]:
                    for segment in path: segment[::2]=[-x for x in segment[::2]]
            plates.append(dict(marker,code='TC-18'+hand,hand=hand,page=292,manual=True,
                               source='Book 7 manual, PDF page 292 + '+marker['source'],
                               sourceDigest=sources[-1]['sha256'],digest=sha(json.dumps(copy).encode()),art=[copy]))

    doc.close()
    return mentions

# Keep genuine edition conflicts visible rather than rewriting a selected ID.
aliases = {
 'ra-101':'ra-1','tc-7a':'tc-7ta', # oversize STOP and layout abbreviation
 'wa-32t':'wa-32at', 'wa-132t':'wa-32at', # Book 6 p73, km/h tab at both sizes
 'tc-23b':'tc-23a', # Book 7 p110, remote-control device, 600/750
 'tc-10brr':'tc-10br','tc-10alr':'tc-10al','tc-10cr':'tc-10c',

}
devices = set('tc-12 tc-12a tc-51 tc-51a tc-51b tc-51c tc-53 tc-53a tc-53b tc-54'.split())
def resolve(code,codes):
    if code=='ra-6':return 'authority required',['ra-6','ra-6tac']
    if code in codes:return 'drawing',[code]
    if code in devices:return 'traffic device',[]
    if code in {'tc-71','tc-73','tc-74'}:return 'owner contract identification, Book 7 pp135–136',[]
    if code in aliases:return 'edition cross-reference',[aliases[code]]
    stem = re.sub(r'^(w[abc]-)1{1,2}(\d\d)',lambda m:m[1]+str(int(m[2])),code)
    targets = [c for c in codes if c==stem] or [c for c in codes if c.startswith(stem) and not c[len(stem):len(stem)+1].isdigit()]
    if targets:return ('oversize' if stem!=code else 'family'),sorted(targets)
    return 'unmatched',[]

mentions = [collect(i,path) for i,path in enumerate(sys.argv[1:4],5)]
codes = {p['code'].lower() for p in archive['patterns']+plates}
for src,book in zip(sources,mentions):
    for name,pp in sorted(book.items()):
        kind,targets=resolve(name,codes)
        if kind=='unmatched' or not all(x in codes for x in targets):print(src['book'],name,sorted(pp)[:4])
        notes.append(dict(book=src['book'],code=name,pages=sorted(pp),kind=kind,targets=targets))
Path(sys.argv[4]).write_text(json.dumps(dict(sources=sources,patterns=plates,mentions=notes),separators=(',',':')).replace('},{','},\n{')+'\n')
