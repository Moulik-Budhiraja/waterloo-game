import {Matrix4,Vector3 as V} from 'three'
import {subtract,type Bill,type Vec} from './plan.ts'
import {type Part} from './fit.ts'
import {doorSockets,frames,home,limit,posed,type Pose,type Socket} from './doors.ts'
import {occupied,intersects,type Obstacle} from './clearance.ts'

export type Condition={cp:number,point:Vec,char?:boolean,clean?:boolean}
export type Change={id:string,revision:number,receipt:string,cause:string,cp:number,point:Vec,char?:boolean,
 repair?:boolean,obstacles?:Obstacle[]}
export type Changes={
 version:1,owner:string,stock:string,source:string,finish:string[],stockGeneration:string,revision:number,wear:Bill['p']['wear'],
 conditions:Record<string,Condition>,doors:Record<string,Pose>,removed:string[],receipts:string[]
}
export function initialChanges(b:Bill):Changes{
 const p=b.p
 const finish=[p.substrate+p.cover,(p.back??p.substrate)+(p.backCover??p.cover),p.floor,p.ceiling,b.stock,
  ...b.openings.filter(o=>o.leaf).map(o=>o.leaf==='panelled'&&!o.painted?'oak':'painted')]
 const entries=(o:object|undefined)=>Object.entries(o??{}).sort(([a],[b])=>a<b?-1:a>b?1:0)
 const stockGeneration=JSON.stringify([2,b.stock,p.length,p.height,p.seed,p.crown,p.outline,p.holes,b.cuts,
  b.openings.map(o=>[o.id,o.type,o.hand,o.swing,o.leaf]),finish,
  ...(p.wearByRun||p.runIds?[entries(p.wearByRun),entries(p.runIds)]:[])])
 return {version:1,owner:b.owner,stock:b.stock,source:p.revision??'1',stockGeneration,finish,wear:p.wear,
  revision:0,conditions:{},doors:{},removed:[],receipts:[]}
}
const valid=(cp:number,point:Vec)=>Number.isInteger(cp)&&cp>=0&&cp<=100&&point.length===3&&point.every(Number.isFinite)
export function adopt(b:Bill,saved?:Changes){
 const next=initialChanges(b)
 if(!saved)return next
 const s=structuredClone(saved)
 if(s.version!==1||s.owner!==b.owner||s.source!==next.source||s.stock!==b.stock||s.wear!==b.p.wear||
  s.stockGeneration!==next.stockGeneration||JSON.stringify(s.finish)!==JSON.stringify(next.finish)||
  !Number.isSafeInteger(s.revision)||s.revision<s.receipts.length||s.removed.includes('support')||!s.receipts.every(x=>typeof x==='string'&&x)||
  new Set(s.receipts).size!==s.receipts.length||!s.removed.every(x=>typeof x==='string'))throw Error('invalid shell record')
 for(const [id,c] of Object.entries(s.conditions)){
  if(!valid(c.cp,c.point)||c.cp===0&&id!=='support'&&!s.removed.includes(id)||
     c.clean!==undefined&&typeof c.clean!=='boolean'||c.char!==undefined&&typeof c.char!=='boolean')throw Error('invalid condition '+id)
 }
 for(const [id,p] of Object.entries(s.doors)){
  const o=b.openings.find(o=>o.id===id)
  if(!Number.isFinite(p.angle)||p.angle<0||p.angle>(o?limit(o):90)||typeof p.latched!=='boolean'||
    p.latched&&(p.angle!==0||(s.conditions[id+'/latch']?.cp??100)<25))throw Error('invalid door '+id)
 }
 return s
}
export function profile(p:Part){
 const k=p.finish
 if(k==='metal'||k==='tee')return 'sheet metal'
 if(k.startsWith('drywall')||['gypsum','chalk','smooth','popcorn'].includes(k))return 'drywall'
 if(k.startsWith('plaster')||k==='ceramic'||k==='concrete')return 'masonry'
 if(k==='carpet')return 'upholstery'
 if(k==='vinyl'||k==='linoleum')return 'plastic'
 return 'wood'
}
export function attachments(b:Bill,p:Part){
 const cell=p.id.split('@')[1]
 if(cell)return [p.id.split('/')[0]+'/'+cell+'/face']
 const o=b.openings.find(o=>p.id.startsWith(o.id+'/'))
 if(!o)return []
 const key=p.id.slice(o.id.length+1)
 const hinge=o.hand==='left'?o.a:o.b-19
 if(/^hinge|^pivot$/.test(key))return ['jamb/'+hinge]
 if(key==='track')return ['head/'+o.a]
 const attach=(...ids:string[])=>ids.map(k=>o.id+'/'+k)
 if(key==='leaf')return o.type==='fold'?attach('pivot','track'):attach('hinge0','hinge1','hinge2')
 if(key==='guide')return attach('middle','roller')
 if(key==='roller')return attach('track','middle')
 if(key==='pull')return attach('guide')
 if(p.link)return attach('leaf')
 return []
}
function detach(b:Bill,parts:Part[],removed:Set<string>){
 // Hinges are redundant supports. A folding guide needs both the track and joint.
 let more=true
 while(more){
  more=false
  for(const p of parts){
   if(removed.has(p.id))continue
   const roots=attachments(b,p)
   if(roots.length&&(roots[0].includes('/hinge')?roots.every(k=>removed.has(k)):roots.some(k=>removed.has(k)))){
    removed.add(p.id);more=true
   }
  }
 }
}
// Project surviving frame members and backing through each missing near cell.
// A damage mask alone cannot make a passage through a post or strip of lath.
export function breaches(b:Bill,missing:Set<string>){
 return b.solids.filter(s=>s.id.startsWith('1/')&&s.id.endsWith('/face')&&missing.has(s.id)).flatMap(cell=>{
  const obstruction=b.solids.filter(s=>!s.horizontal&&!missing.has(s.id)&&(!s.id.startsWith('1/')||s.id.endsWith('/lath')))
  const fragments=obstruction.reduce((q,s)=>q.flatMap(p=>subtract(p,s.polygon)),[cell.polygon])
  return fragments.map(polygon=>({id:cell.id,polygon}))
 })
}
export function assembly(b:Bill,stock:Part[],state:Changes){
 const missing=new Set(state.removed)
 const dependent=new Set(missing)
 detach(b,stock,dependent)
 if(dependent.size!==missing.size)throw Error('unsupported saved shell parts')
 const matrices=new Map<string,Matrix4>(),sockets:Socket[]=[]
 for(const o of b.openings)if(o.leaf){
  const {angle}=state.doors[o.id]??home()
  for(const [k,m] of frames(o,b.depth,angle))matrices.set(k,m)
  sockets.push(...doorSockets(o,b.depth,angle,missing))
 }
 const existing=stock.filter(p=>!missing.has(p.id))
 const parts=existing.filter(p=>!p.link).concat(posed(existing.filter(p=>p.link),matrices))
 return {parts,matrices,sockets,missing}
}
export type Assembly=ReturnType<typeof assembly>
export function applyChange(b:Bill,stock:Part[],current:Assembly,state:Changes,change:Change){
 const {id,cp,point,revision,receipt,cause,repair}=change
 if(state.receipts.includes(receipt))return
 if(!Number.isSafeInteger(revision)||revision<=state.revision||!receipt||!cause||!valid(cp,point))throw Error('stale or invalid revision')
 const pieces=stock.filter(p=>p.id===id)
 if(!pieces.length)throw Error('unknown shell part '+id)
 const before=state.conditions[id]
 if(repair){
  if(cp!==100||(!before&&!current.missing.has(id))||before?.cp===100&&!current.missing.has(id))return
  const volumes=(change.obstacles??[]).map(occupied)
  const restored=pieces[0].link?posed(pieces,current.matrices):pieces
  if(restored.some(p=>volumes.some(o=>intersects(p.hull,o))))return
 }else if(current.missing.has(id)||cp>=(before?.cp??100))return
 const removed=new Set(state.removed)
 if(repair)removed.delete(id)
 else if(!cp&&id!=='support'){
  removed.add(id)
  if(id.endsWith('/leaf')){
   const prefix=id.slice(0,-4)
   for(const p of stock)if(p.id.startsWith(prefix+'hinge')||p.id===prefix+'pivot')removed.add(p.id)
  }
 }
 detach(b,stock,removed)
 if(repair&&removed.has(id))return
 const local=new V(...point)
 if(pieces[0].link)local.applyMatrix4(current.matrices.get(pieces[0].link)!.clone().invert())
 const condition:Condition={cp,point:local.toArray(),clean:repair||!!before?.clean,char:!repair&&!!(change.char||before?.char)}
 const next:Changes={...state,conditions:{...state.conditions,[id]:condition},removed:[...removed].sort(),
  receipts:[...state.receipts,receipt],revision,doors:{...state.doors}}
 for(const o of b.openings)if(o.leaf){
  const pose=state.doors[o.id]??home()
  if(pose.latched&&(removed.has(o.id+'/leaf')||removed.has(o.id+'/guide')||(next.conditions[o.id+'/latch']?.cp??100)<25))
   next.doors[o.id]={...pose,latched:false}
 }
 const released=[...removed].filter(k=>!current.missing.has(k)).map(key=>{
  const parts=current.parts.filter(p=>p.id===key)
  return {key:b.owner+'/'+key,id:key,parts,receipt,cause,revision,mass:parts.reduce((sum,p)=>sum+p.mass,0),
   anchors:attachments(b,parts[0]),sockets:current.sockets.filter(s=>s.part===key)}
 })
 return {next,released,condition,before}
}
