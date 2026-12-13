// Fit each sheet both to the entrance plan and to the floors next to it.
// Keep a maximum-weight tree with the georeferenced entrance as root. The
// omitted edges then provide independent checks on rotation and scale.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {basis} from './register.mjs'
import {draft} from './draft.mjs'
import {coherentFit,marks,compareCores} from './core-fit.mjs'
import {sheets} from './placements.mjs'
const round=n=>+n.toFixed(5)
const positive=k=>(k%4+4)%4
const turn=k=>[0,1,2,-1][positive(k)]
export function propagate(a,b,target){
  const change=basis(a)(target[1],target[2])
  const v=basis([1/b[0],0,0,-b[3]])(...change)
  return [b[0]*target[0]/a[0],b[1]+v[0],b[2]+v[1],turn(b[3]+target[3]-a[3])].map(round)
}
export function spread(a,b,r=26){
  const offset=Math.hypot(a[1]-b[1],a[2]-b[2])/b[0]
  const scale=b[0]/a[0]
  const angle=(a[3]-b[3])*Math.PI/2
  const far=offset+r*Math.hypot(1-scale*Math.cos(angle),scale*Math.sin(angle))
  return {offset:round(offset),scale:round(scale),rotation:turn(b[3]-a[3]),far:round(far)}
}
export function spanning(base,anchor,edges){
  const params={[base]:anchor},use=[]
  const ordered=edges.slice().sort((a,b)=>b.weight-a.weight)
  for(;;){
    const e=ordered.find(({i,j})=>!!params[i]!==!!params[j])
    if(!e)break
    const {i,j,a,b}=e
    if(params[i])params[j]=propagate(a,b,params[i])
    else params[i]=propagate(b,a,params[j])
    use.push(e)
  }
  const missing=ordered.flatMap(e=>[e.i,e.j]).filter(k=>!params[k])
  if(missing.length)throw Error('No tie to '+base+' for '+[...new Set(missing)].join(', '))
  return {params,use,check:edges.filter(e=>!use.includes(e)).map(e=>({i:e.i,j:e.j,weight:e.weight,...spread(propagate(e.a,e.b,params[e.i]),params[e.j])}))}
}
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const floorOrder=id=>id.includes('-B')?-1:parseInt(id.split('-')[1])||0
export function improve(dir,source,output,ref,base,override){
  const initial=read(join(source,ref+'.json')),known=Object.fromEntries((sheets[ref]||[]).map(([,key,...b])=>[key,b]))
  const keys=Object.keys(initial).sort((a,b)=>floorOrder(a)-floorOrder(b))
  base=base||keys.find(k=>k===(ref==='LIB'?'LIB-02':ref+'-01'))||keys[0]
  const anchor=override||known[base]||initial[base]
  const pages=Object.fromEntries(keys.map(k=>[k,draft(join(dir,k+'.pdf'))]))
  const edges=[],seen=new Set
  const fits={[base]:anchor}
  function add(i,j){
    const key=[i,j].sort().join()
    if(i===j||seen.has(key))return
    seen.add(key)
    const a=fits[i]||initial[i],fixed=pages[i]
    const proposals=fits[j]?[fits[j]]:[]
    const t=coherentFit(fixed,a,pages[j],{proposals})
    const weight=round(t.score+Math.min(2,t.margin*.312))
    edges.push({i,j,a,weight,...t})
    if(!fits[j])fits[j]=t.b
  }
  for(const j of keys)add(base,j)
  for(let k=1;k<keys.length;k++)add(keys[k-1],keys[k])
  // A second neighbour is useful when the intervening plate is a
  // mezzanine or a small penthouse rather than a full-width level.
  for(let k=2;k<keys.length;k++){
    const z=edges.find(e=>e.j===keys[k]&&e.i===base)
    if(!z||z.margin<1.36||z.quality<364||z.cores<1)add(keys[k-2],keys[k])
  }
  const {params,use,check}=spanning(base,anchor,edges)
  const stats={},features={}
  for(const k of keys){
    const b=params[k]
    if(!b)throw Error('unregistered level '+k)
    const m=features[k]=marks(pages[k],b)
    const ed=use.find(e=>e.i===k||e.j===k)
    const vs=known[k]&&spread(b,known[k])
    const change=spread(b,propagate(initial[base],initial[k],anchor))
    const flags=[]
    if(vs?.far>.576)flags.push('manual disagreement')
    if(k!==base&&ed?.margin<.784)flags.push('ambiguous')
    if(m.width&&(m.width>1.079||m.width<.782))flags.push('door scale')
    if(check.some(e=>(e.i===k||e.j===k)&&e.far>.78&&e.weight>14))flags.push('cycle')
    stats[k]={b,vs,change,width:m.width,flights:m.stairs.length,lifts:m.lifts.length,flags}
    console.log(k,b.join(','),change.far.toFixed(1),vs?.far?.toFixed(2)??'-',flags.join('/'))
  }
  for(let k=1;k<keys.length;k++)stats[keys[k]].previous=compareCores(features[keys[k-1]],features[keys[k]])
  writeFileSync(join(output,ref+'.json'),JSON.stringify(params,null,1))
  writeFileSync(join(output,ref+'-stats.json'),JSON.stringify({stats,use,check,edges},null,1))
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,dir,source,output,...ids]=process.argv
  mkdirSync(output,{recursive:true})
  const refs=ids.length?ids:readdirSync(source).filter(f=>/^[A-Z0-9]+\.json$/.test(f)).map(f=>f.slice(0,-5))
  for(const id of refs){
    const [seed,explicit]=id.split('='),[ref,base]=seed.split(':')
    improve(dir,source,output,ref,base,explicit?.split(',').map(Number))
  }
}
