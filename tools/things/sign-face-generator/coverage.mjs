import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const read=p=>JSON.parse(readFileSync(p))
// Inventory inputs, not installation claims. A catalogue match by name does
// not establish a municipality, size, exact wording on site or adoption.
export function coverage(out,faces,milestone=1){
  const {posts,signals}=read('public/assets/campus.json').streetPlan
  const owners=['street-furniture','campus'].flatMap(list=>read('design/wishlist/'+list+'.json'))
    .filter(x=>x.deps.includes('sign-face-generator')).map(x=>x.id).sort()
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
  const unresolved=names.filter(name=>!generated.some(g=>g.legends.includes(name)))
  const report={version:1,milestone,completeBookScan:false,
    scope:'CW-611 examples and English Ra-1, including project calibration',
    input:{totalPosts:posts.length,counts,signals:signals.length,names,warnings},
    unmatchedLiteralNames:unresolved,pendingConsumers:owners,independentPlacements:0,generated}
  writeFileSync(join(out,'coverage.json'),JSON.stringify(report,null,2)+'\n')
}
