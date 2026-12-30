import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {index,key,reconcile,drawing,manual} from './patterns.mjs'
import {compileFace} from './compile.mjs'
import {ontario} from './panels.mjs'
import {fixtures} from '../../../src/things/sign-face-generator/fixtures.ts'

// Re-enter through the public compiler so a missing profile, bad dimension,
// wrong lookup, missing side, or an unsupported ink cannot pass an index join.
export function specimens(){
  const rendered=[]
  for(const p of index.patterns)for(const size of p.sizes){
    const f=compileFace(ontario(p.code,size,p.language))
    if(f.sourceDigest!==(p.sourceDigest??p.digest)||f.entry.source.page!==p.page||
       !f.recipe.bounds.every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid source '+p.source)
    for(const s of f.layout.sides){
      const {code,hand,language,cut,side}=s.report
      const id=key({book:p.book,code,hand,language,revision:f.entry.source.date},cut,side)
      if(s.side!==side||s.regions.length<2||!s.parts[0].layers.length)throw Error('Invalid separations '+id)
      rendered.push({id,source:p.source,page:p.page,layout:f.layoutDigest,mm:f.recipe.bounds.slice(0,2).map(n=>n*1000),
        colours:s.regions.map(r=>r.key),labels:s.report.labels,outline:f.entry.evidence.outline})
    }
  }
  return rendered.sort((a,b)=>a.id.localeCompare(b.id))
}
const read=p=>JSON.parse(readFileSync(p))
// Inventory inputs, not installation claims. Matching a label alone establishes
// neither its municipality nor the size, controller state or installation.
export function coverage(out,faces,milestone=3){
  const {posts,signals}=read('public/assets/campus.json').streetPlan
  const owners=readdirSync('design/wishlist').filter(n=>n.endsWith('.json')).flatMap(n=>read('design/wishlist/'+n))
    .filter(x=>x.deps?.includes('sign-face-generator')).map(x=>x.id).sort()
  const contracts=fixtures().map(f=>f.record.owner)
  const pendingConsumers=owners.filter(owner=>{
    const file='src/things/'+owner+'/thing.ts'
    return !existsSync(file)||!readFileSync(file,'utf8').includes('sign-face-generator')
  })
  const kinds=['bus','keep','speed','stop','street']
  const counts=Object.fromEntries(kinds.map(k=>[k,posts.filter(p=>p[3]===k).length]))
  const names=[...new Set(posts.filter(p=>p[3]==='street').map(p=>p[4]))].sort()
  const generated=faces.map(f=>({
    id:f.entry.id,family:f.entry.family,variant:f.entry.variant,width:f.layout.width,source:f.entry.source.url,
    page:f.entry.source.page,revision:f.entry.source.date,layoutDigest:f.layoutDigest,
    inferred:Object.keys(f.entry.evidence).filter(k=>f.entry.evidence[k]==='inferred').sort(),
    legends:f.layout.sides.map(s=>s.runs.map(r=>r.literal).join(' ')),fit:f.fit
  })).sort((a,b)=>a.id.localeCompare(b.id))
  const warnings=signals.flatMap(({name,p},index)=>name==='Pedestrian crossing'?[{index,p,reason:'missing street name'}]:[])
  const literal=name=>generated.find(g=>g.family==='cw-611'&&g.legends.includes(name))?.id
  const unresolved=names.filter(name=>!literal(name))
  const input=posts.flatMap(([x,z,,kind,text],i)=>{
    if(!kinds.includes(kind))return []
    const match=kind==='street'?literal(text)??(text==='Pommel Gate Crescent'?'pommel':null):
      kind==='stop'?'stop-758':kind==='keep'?'rb-25r-en-600-900':kind==='speed'?'rb-1-en-600-750-'+text:null
    return [{key:'post/'+i,p:[x,z],kind,text,fixture:generated.some(g=>g.id===match)?match:null}]
  })
  const candidates=input.concat(signals.map(({p,name},i)=>({key:'signal/'+i,p,kind:'signal',text:name,fixture:null})))
    .sort((a,b)=>a.key.localeCompare(b.key))
  const atlas=Object.keys(read('public/assets/signs.json'))
  const layouts=specimens()
  const books=index.sources.map(source=>{
    const records=index.patterns.filter(x=>x.book===source.book)
    const controls=records.flatMap(p=>p.sizes.flatMap(size=>p.sides.map(side=>key(p,size,side)))).sort()
    return {...source,drawings:records.filter(p=>!p.manual).length,illustrations:records.filter(p=>p.manual).length,variants:controls.length,tabs:records.filter(p=>p.tab).length,
      handed:records.filter(p=>p.hand!=='-').length,reverse:records.filter(p=>p.sides.length>1).length,
      repeatedDimensionCalls:records.filter(p=>p.duplicates).map(p=>[p.source,p.duplicates]),controls}
  })
  const bookAudit=reconcile()
  const required=new Set(books.flatMap(b=>b.controls)),actual=new Set(layouts.map(l=>l.id))
  const missing=[...required.difference(actual)].sort(),extra=[...actual.difference(required)].sort()
  const unresolvedReferences=manual.mentions.filter(r=>r.kind==='unmatched'||r.targets.some(t=>
    !index.patterns.some(p=>p.code.toLowerCase()===t)))
  const completeBookScan=books.every(b=>b.drawings===b.count)&&manual.sources.length===books.length&&
    !unresolvedReferences.length&&!missing.length&&!extra.length&&actual.size===layouts.length&&
    !['missing','extra','duplicates','incomplete'].some(k=>bookAudit[k].length)
  const report={version:1,milestone,completeBookScan,manual:{sources:manual.sources,mentions:manual.mentions,
    unresolvedReferences},compiled:{total:layouts.length,missing,extra,layouts},
    scope:'Drawing archive and manual code coverage. A compiled vector layout is independent of mesh qualification and installation.',
    books,bookAudit,assemblies:index.patterns.filter(r=>drawing(r)[0].assembly).map(p=>p.source).sort(),
    input:{totalPosts:posts.length,counts,signals:signals.length,signalNames:new Set(signals.map(s=>s.name)).size,
      names,warnings,speeds:Object.fromEntries(Object.entries(Object.groupBy(input.filter(x=>x.kind==='speed'),x=>x.text)).map(([v,a])=>[v,a.length])),
      atlas:atlas.length,art:atlas.filter(k=>k.split('|').at(-2)==='art').length,candidates},
    unmatchedLiteralNames:unresolved,missingContent:candidates.filter(r=>!r.fixture).map(r=>r.key),
    contracts,owners,pendingConsumers,independentPlacements:0,generated}
  writeFileSync(join(out,'coverage.json'),JSON.stringify(report,null,2)+'\n')
  return report
}
