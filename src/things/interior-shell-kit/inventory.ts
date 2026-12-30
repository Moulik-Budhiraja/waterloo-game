import type {Campus} from '../../data.ts'
import {area,convex,rect,subtract,planShell,type Bill,type Polygon,type Plan} from './plan.ts'
import {finishes,selectShell,type Request} from './selection.ts'

type MapData=Pick<Campus,'blocks'|'shops'>
const domestic=new Set(['house','apartments','residential','dormitory','terrace','detached','semidetached_house'])
const commercial=new Set(['retail','commercial'])
const roomKey=(p:Plan)=>JSON.stringify([p.city,p.building,p.level,p.room])
const order=(a:string,b:string)=>a<b?-1:a>b?1:0
export function inventory(data:MapData,bills:Iterable<Bill>,seed=37){
 const ids=new Set<number>()
 const candidates=data.blocks.filter(b=>b.shop||domestic.has(b.kind)||commercial.has(b.kind)).map(b=>{
  if(ids.has(b.id))throw Error('duplicate address '+b.id)
  ids.add(b.id)
  const shop=!!b.shop||commercial.has(b.kind)
  // No synthetic plan, world transform or occupancy for addresses awaiting a survey.
  const selection=finishes({building:String(b.id),room:'address',edge:'address',level:'address',seed,
   openings:[],use:shop?'shop':'home',plenum:0})
  return {id:b.id,kind:b.kind,visit:!!b.visit,selection}
 }).sort((a,b)=>a.id-b.id)
 const plans=new Map<string,Bill[]>()
 for(const bill of bills){
  const key=roomKey(bill.p)
  if(!plans.has(key))plans.set(key,[])
  plans.get(key)!.push(bill)
 }
 function assignment(b:Bill){
  const {substrate,cover,back,backCover,era,crown,floor,ceiling,wear,wearByRun,runIds,surfaces}=b.p
  const openings=b.openings.map(({id,type,hand,swing,leaf,painted})=>({id,type,hand,swing,leaf,painted}))
  const selection={substrate,cover,back,backCover,era,crown,floor,ceiling,wear,wearByRun,runIds,openings}
  return {owner:b.owner,surfaces,selection,areas:coverage(b)}
 }
 const rooms=[...plans].sort(([a],[b])=>order(a,b)).map(([key,group])=>({
  key,assignments:group.sort((a,b)=>order(a.owner,b.owner)||order(a.p.surfaces.join(),b.p.surfaces.join())).map(assignment)
 }))
 return {blocks:data.blocks.length,candidates,rooms,shops:data.shops.filter(s=>ids.has(s.id)).map(s=>s.id).sort((a,b)=>a-b),
  unmatched:data.shops.filter(s=>!ids.has(s.id)).map(s=>s.id).sort((a,b)=>a-b)}
}
const millimetres=(p:Polygon)=>{
 const q=p.map(([x,y]):[number,number]=>[x*1000,y*1000])
 return convex(area(q)<0?q.reverse():q)
}
const difference=(regions:Polygon[],cuts:Polygon[])=>cuts.reduce((r,c)=>r.flatMap(p=>subtract(p,c)),regions)
const size=(regions:Polygon[])=>regions.reduce((s,r)=>s+area(r),0)*1e-6
export function coverage(b:Bill):{name:string,target:number,covered:number,extra:number}[]{
 const {p,solids}=b,checks:{name:string,target:number,covered:number,extra:number}[]=[]
 const deck=difference(millimetres(p.outline),p.holes.flatMap(millimetres))
 function verify(name:string,regions:Polygon[],match:(s:Bill['solids'][number])=>boolean,overlap=false){
  const pieces=solids.filter(match),lights=(p.lights??[]).flatMap(millimetres)
  if(overlap){
   // No two panels (or two tee sections) may claim the same exposed plane.
   const planes=new Map<number,Polygon[]>()
   for(const s of pieces){
    const previous=planes.get(s.lo)??[]
    if(size([s.polygon])-size(difference([s.polygon],previous))>1e-10)throw Error('duplicate ceiling face '+s.id)
    previous.push(s.polygon);planes.set(s.lo,previous)
   }
  }
  const faces=pieces.flatMap(s=>overlap&&s.id.startsWith('tee/')?difference([s.polygon],lights):[s.polygon])
  const target=size(regions),missing=size(difference(regions,faces))
  const extra=overlap?size(difference(faces,regions)):size(faces)-target+missing
  if(missing>1e-4||Math.abs(extra)>1e-4)throw Error('coverage '+b.owner+'/'+name+' '+missing+' missing, '+extra+' excess')
  checks.push({name,target,covered:target-missing,extra})
 }
 if(p.surfaces.includes('wall')){
  const wall=difference([rect(-p.length*500,0,p.length*1000,p.height*1000)],b.cuts)
  for(const side of ['1/','-1/'])verify(side+'face',wall,s=>s.id.startsWith(side)&&s.id.endsWith('/face'))
  for(const o of b.openings){
   const clear=rect(o.a+19,0,o.w,o.h)
   for(const part of solids)if(!part.horizontal&&!part.id.startsWith('door/')&&
     area(part.polygon)-size(subtract(part.polygon,clear))*1e6>1e-4)throw Error('blocked opening '+o.id)
  }
 }
 if(p.surfaces.includes('floor'))verify('floor',deck,s=>s.horizontal&&s.hi===0)
 if(p.surfaces.includes('ceiling')){
  const suspended=p.ceiling==='rect'||p.ceiling==='square'
  const wells=(p.lights??[]).flatMap(millimetres)
  const target=difference(deck,wells)
  // Supporting flanges overlap the panel by design and border a lamp well.
  // Clip those returns to the assigned area before grading the union.
  verify('ceiling',target,s=>/^(ceiling|panel|tee)\//.test(s.id),suspended)
 }
 return checks
}

// Floor and ceiling belong to the room. A partition belongs to the first
// neighbour even if the requesting room happens to be the second one.
export function assignments(b:Bill){
 const p=b.p
 return ['owner/'+b.owner,...p.surfaces.filter(k=>k!=='wall').map(k=>k+'/'+roomKey(p))]
}
export function planRooms(requests:readonly Request[]){
 const taken=new Set<string>()
 const bills=requests.map(request=>{
  const b=planShell(selectShell(request))
  for(const key of assignments(b)){
   if(taken.has(key))throw Error('duplicate ownership '+key)
   taken.add(key)
  }
  coverage(b)
  return b
 })
 return bills.sort((a,b)=>order(a.owner,b.owner))
}
