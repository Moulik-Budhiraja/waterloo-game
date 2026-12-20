"""Index the three MTO pattern archives. Only inspect PDF data in memory.
Run with PyMuPDF 1.26.7, Brotli 1.2.0 and external book5.zip ... book7.zip.
All coordinates stored are in a local, right/up 10000-unit drawing frame.
"""
import brotli
import fitz
import hashlib
import json
import re
import sys
from shape import shape
from pathlib import Path
from zipfile import ZipFile

# Six plates have outlined cut tables rather than selectable dimensions.
manual = {'Wa-6t:bi':[(450,600)],'Wa-31:bi':[(450,600),(600,750)],
          'Wa-54R:en':[(1200,1500)],**{'Wc-31:'+lang:[(900,900),(1200,1200)] for lang in ['en','fr','bi']}}
records = ['d5777174-8f0a-4720-8dd6-476b859b3682','01770351-8895-4f48-a8b5-62a03145ae1c','34657287-fb36-43a2-84d7-7dc2c5e0d3a6']
colours = dict(black='15191c',white='fffdf3',yellow='f6c628',red='b31c19',orange='f77916',
               chartreuse='d6e349',blue='173b80',green='176b42',brown='673d30')
def colour(rgb):
    rgb = list(rgb)
    if len(rgb)==1: rgb *= 3
    return min(colours,key=lambda k:sum((a*255-b)**2 for a,b in zip(rgb,bytes.fromhex(colours[k]))))

def paths(g,box):
    def pt(p):
        return [round(10000*((p.x-box.x0)/box.width-.5)), round(10000*(.5-(p.y-box.y0)/box.height))]
    rings=[]
    for op,*args in g['items']:
        if op in ['re','qu']:
            a=args[0]
            rings.append([pt(p) for p in ([a.tl,a.tr,a.br,a.bl] if op=='re' else [a.ul,a.ur,a.lr,a.ll])])
        elif op in ['l','c']:
            a=pt(args[0])
            if not rings or rings[-1][-1][-2:]!=a: rings.append([a])
            rings[-1].append([v for p in args[1:] for v in pt(p)])
    return [r for r in rings if len(r)>2 or any(len(s)>2 for s in r)]

def trace(page,code):
    # Exclude the title, cut table, dimension callouts and off-page examples.
    fills=[g for g in page.get_drawings() if g['fill'] is not None]
    def candidate(g):
        r=g['rect']
        return r.x0>=8 and r.y0>=45 and r.x1<page.rect.width-8 and r.y1<page.rect.height*.81 and r.width>40 and r.height>35
    choices=sorted(filter(candidate,fills),key=lambda g:-g['rect'].get_area())
    blanks=choices[:1]
    if code=='TC-10t':
        choices+= [g for g in page.get_drawings() if g['type']=='s' and candidate(g) and g['rect'].width>400 and g['rect'].height>70]
        blanks=sorted(choices,key=lambda g:-g['rect'].get_area())[:1]
    if code=='TC-22':
        # Front and reverse are separate elevations, not nested ink.
        blanks=[min(choices[:5],key=lambda g:g['rect'].y0),max(choices[:5],key=lambda g:g['rect'].y1)]
    # Keep adjacent plates in multi-part elevations. Keep the gap in the drawing frame.
    components=bool(re.fullmatch(r'TC-10[A-F][LR]?|Rb-(123|124|134)|Rb-6[ab]',code))
    for blank in blanks:
        box=fitz.Rect(blank['rect'])
        if components:
            for g in choices:
                r=g['rect']
                if abs(r.x0-box.x0)<4 and abs(r.width-box.width)<5:box.include_rect(r)
        def rectangle():
            return [[-5000,-5000],[5000,-5000],[5000,5000],[-5000,5000]]
        layers=[]
        for g in fills:
            if (box+(-.2,-.2,.2,.2)).contains(g['rect']):
                rings=paths(g,box)
                if rings: layers.append([colour(g['fill']),rings])
        if blank['type']=='s':
            layers.insert(0,['white',[rectangle()]])
        # Lettering that remains live PDF text needs an open outline. Match
        # cap and line centre to its ink rectangle, with uniform XY scaling.
        labels=[]
        for b in page.get_text('dict')['blocks']:
            for line in b.get('lines',[]):
                for s in line['spans']:
                    x,y=s['origin']
                    if not box.contains(fitz.Point(x,y)) or 'FHWA' not in s['font'] or not s['text'].strip():continue
                    a,_,b,_=s['bbox']
                    text=s['text'].strip()
                    item=shape(text,'barlow-condensed','fr')
                    l,low,r,top=item['bounds']
                    scale=min((b-a)/(r-l),s['size']*.65/item['cap'])
                    def project(seg):
                        return [round(10000*(((a+b)/2+(v-(l+r)/2)*scale-box.x0)/box.width-.5 if j%2==0 else
                                            .5-(y-v*scale-box.y0)/box.height)) for j,v in enumerate(seg)]
                    ink=colour([v/255 for v in fitz.sRGB_to_rgb(s['color'])])
                    layers.append([ink,[[project(seg) for seg in ring] for ring in item['rings']]])
                    labels.append(text)
        outline=[rectangle()] if components else paths(blank,box)
        if not outline:raise ValueError((code,box))
        yield dict(box=[round(v,3) for v in box],outline=outline[0],layers=layers,labels=labels,assembly=components)

def row(n,path,data,page):
    lang='bi' if 'Bilingual/' in path else 'fr' if 'French/' in path else 'en'
    code=re.match(r'([A-Za-z]+)-0*(\d+[a-zA-Z0-9]*(?:\(\d\))?)',Path(path).name)
    prefix,num=code.groups()
    code=({'RB':'Rb','TC':'TC'}.get(prefix,prefix))+'-'+num
    text=page.get_text()
    pairs=[tuple(map(int,p)) for p in re.findall(r'(\d{3,4})\s*[Xx×]\s*(\d{3,4})',text)]
    sizes=manual.get(code+':'+lang,list(dict.fromkeys(pairs)))
    if code=='Ra-2':sizes=[(750,),(900,)]
    assert sizes,(code,lang)
    hand=re.search(r'(TLR|TL|TR|LR|L|R)(?:t|\(\d\))?$',code)
    drawings=list(trace(page,code))
    return dict(book=n,code=code,language=lang,hand=hand[1] if hand else '-',tab='t' in num or num.endswith('T'),
                revision={5:'2023-11',6:'2001-07',7:'2022-04'}[n],source=path,page=1,
                digest=hashlib.sha256(data).hexdigest(),sizes=sizes,duplicates=len(pairs)-len(set(pairs)),
                sides=['front','reverse'][:len(drawings)]), drawings

def run(folder,dest):
    index=[]; contours={}; sources=[]
    for n,record in enumerate(records,5):
        url='https://www.library.mto.gov.on.ca/SydneyPLUS/Sydney/Portal/default.aspx?component=AAAAIY&record='+record
        with ZipFile(folder/f'book{n}.zip') as z:
            members=sorted(k for k in z.namelist() if k.lower().endswith('.pdf'))
            sources.append(dict(book=n,url=url,accessed='2026-12-19',count=len(members)))
            for path in members:
                data=z.read(path)
                with fitz.open(stream=data,filetype='pdf') as doc:
                    assert len(doc)==1
                    record,drawings=row(n,path,data,doc[0])
                index.append(record)
                contours[record['digest']]=drawings
                if len(index)%40==0:fitz.TOOLS.store_shrink(100)
    dest.mkdir(exist_ok=True,parents=True)
    pack=brotli.compress(json.dumps(contours,separators=(',',':')).encode(),quality=7)
    (dest/'patterns.br').write_bytes(pack)
    result=dict(version=1,sources=sources,sha256=hashlib.sha256(pack).hexdigest(),patterns=index)
    (dest/'patterns.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+'\n')
    print(len(index),len(contours),len(pack))

if __name__=='__main__':run(*map(Path,sys.argv[1:]))
