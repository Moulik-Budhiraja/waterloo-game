import type {Barrier,Bounds} from '../../physics.ts'
import type {Room} from '../../room.ts'
import {distSq} from '../../geo.ts'
import type {Vec} from './body.ts'
import {matchesPart,type Part,type PartRegistration as Def,type Profile} from './parts.ts'
import type {Pane} from '../audio-system/panes.ts'

export const source='legacy/1'
export const faceId=(name:string,{a,b,base,top}:Pane,r:number)=>[name,a[0],a[1],b[0],b[1],r,base,top].join('/')
export function lines(bounds:Bounds){
  const set=new Set<Barrier>()
  for(const row of bounds.grid.cells.values())for(const w of row)set.add(w)
  return set
}
export function* shell(bounds:Bounds,name:'walls'|'headers'){
  for(const w of lines(bounds)){
    if(!w.owner)continue
    const key='shell:'+w.owner.b.id+'/0/'+name+'/'+w.segment
    yield {def:{key,kind:'wall',profile:'masonry',owner:'shell',source,removable:true} satisfies Def,w}
  }
}
export function furniture(key:string,owner:string):Def{
  return {key,kind:'furniture',profile:'wood',owner,source,removable:true}
}
export const pane=(prefix:string,i:number,owner:string):Def=>({
  key:prefix+'/pane/'+i,owner,kind:'glass',profile:'glass',removable:true,source
})
export const roomKey=(r:Room)=>'room:'+r.l.b.id+'/'+r.level
export function interior(r:Room){
  const prefix=roomKey(r),groups=new Map<object,{def:Def,walls:Barrier[]}>()
  for(const w of lines(r.barriers)){
    const group=w.partition??w,old=groups.get(group)
    if(old){old.walls.push(w);continue}
    const key=prefix+(w.owner?'/bay/':'/fixture/')+w.segment
    const def:Def=w.partition||w.top-r.y<1.55?furniture(key,'room'):
      {key,owner:'room',kind:'wall',profile:w.owner?'drywall':'masonry',removable:true,source}
    groups.set(group,{def,walls:[w]})
  }
  return [...groups.values()]
}
export const basement='room:43250627/0'
type Bay=ReturnType<typeof interior>[number]
export type BayMove={key:string,local?:(point:Vec)=>Vec}
function fits({walls}:Bay,[dx,,dz]:Vec){
  // wallBinding stores offsets from the first face, still in world axes.
  const [x,z]=walls[0].a
  return walls.some(w=>distSq(x+dx,z+dz,w.a,w.b)<=(w.r+.1)**2)
}
// Both layouts saved legacy/1. From Dec 26 the extra span took 27 and
// shifted all later ordinals by one, including all four faces of each box.
// A save can contain both layouts. Resolve definite hits first, then follow
// any chain of forced shifts before falling back to the original numbers.
export function basementMoves(rows:Bay[],parts:ReadonlyMap<string,Part>,exposures:{target:string}[]){
  const prefix=basement+'/bay/',original=new Map<string,Bay>(),recent=new Map<string,Bay>()
  for(const row of rows){
    if(!row.def.key.startsWith(prefix))continue
    original.set(row.def.key,row)
    const segment=row.walls[0].segment
    if(segment==='ring-landing')recent.set(prefix+27,row)
    else if(typeof segment==='number'&&segment>=27)recent.set(prefix+(segment+1),row)
  }
  // A fire can have partial progress before it has caused any damage.
  // Such targets have an ordinal but no material or contact to disambiguate it.
  const keys=new Set(parts.keys())
  for(const e of exposures)keys.add(e.target)
  // Resolve competing claims in damage order, then by newest contact and
  // source key. A timer without a part describes a pristine bay.
  const claims=[...keys].filter(k=>k.startsWith(prefix)).sort((a,b)=>{
    const x=parts.get(a),y=parts.get(b)
    return (x?.cp??100)-(y?.cp??100)||(y?.last?.time??-1)-(x?.last?.time??-1)||(a<b?-1:a>b?1:0)
  })
  const moves=new Map<string,BayMove|undefined>(),alternatives=new Map<string,BayMove>()
  const landing=original.get(prefix+'ring-landing')
  for(const key of claims){
    const p=parts.get(key),a=original.get(key),b=recent.get(key)
    const stable=a&&(!p||matchesPart(p,a.def)),shifted=b&&(!p||matchesPart(p,{...b.def,key}))
    // The original 26 started at the same point but continued across the
    // landing. Test that world hit against both spans, then rebase its offset.
    if(stable&&a.walls[0].segment===26&&landing&&p?.last&&!fits(a,p.last.point)){
      const from=a.walls[0],to=landing.walls[0]
      const local=([x,y,z]:Vec):Vec=>[from.a[0]+x-to.a[0],from.base+y-to.base,from.a[1]+z-to.a[1]]
      if(fits(landing,local(p.last.point)))moves.set(key,{key:landing.def.key,local})
    }
    if(!stable){
      moves.set(key,shifted?{key:b.def.key}:undefined)
    }else if(shifted){
      const here=p?.last&&fits(a,p.last.point),there=p?.last&&fits(b,p.last.point)
      if(there&&!here)moves.set(key,{key:b.def.key})
      else if(here===there)alternatives.set(key,{key:b.def.key})
    }
  }
  // An alternative always points one bay earlier (or to the landing).
  // Displace a whole run only if it ends in a vacancy. Otherwise the
  // incoming claim competes with the first occupant and nobody else moves.
  const forced=new Set<string>()
  for(const to of moves.values())if(to)forced.add(to.key)
  for(const start of forced){
    const run=[]
    let end=start
    while(alternatives.has(end)){
      const to=alternatives.get(end)!
      run.push({key:end,to})
      end=to.key
    }
    if(forced.has(end)||keys.has(end)&&!moves.has(end))continue
    for(const {key,to} of run)moves.set(key,to)
  }
  const taken=new Set<string>()
  for(const key of claims){
    const target=moves.has(key)?moves.get(key)?.key:key
    if(!target)continue
    if(taken.has(target))moves.set(key,undefined)
    else taken.add(target)
  }
  return moves
}
export const vehicleProfiles={
  panel:'metal',bumper:'metal',windscreen:'laminated',left:'tempered',right:'tempered',engine:'steel'
} satisfies Record<string,Profile>
export const carPart=(id:string,part:string)=>'cars:'+id+'/body/'+part
export function vehicle(id:string):Def[]{
  return Object.entries(vehicleProfiles).map(([part,profile])=>({
    key:carPart(id,part),profile,kind:'vehicle',owner:'cars',essential:part==='engine',source
  }))
}

// Action points exist even for chairs baked into one row mesh. The
// creation order belongs to this floor's generator, never a draw index.
export function* seats(r:Room){
  const points=new Set([...r.activity.points.cells.values()].flat())
  let i=0
  for(const q of points)if(q.seat!==undefined){
    const def=furniture(roomKey(r)+'/seat/'+i++,'room')
    def.removable=false
    yield {def,q}
  }
}

// These two placement lists replace surveyed rows. The cast frame remains
// solid when the timber goes, just as in the furnishing owner's take/set API.
export function* placedFurniture(site:import('../../site.ts').CampusProps){
  for(const name of ['furniture','southTables'] as const){
    const collection=site[name]
    for(const item of collection.items){
      const prefix='props:'+name+'/'+item.id+'/'+item.model
      const top=furniture(prefix+'/timber','props')
      top.removable=false
      const frame=furniture(prefix+'/frame','props')
      frame.profile='metal'
      yield {collection,item,top,frame}
    }
  }
}
