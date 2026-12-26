import type {Barrier,Bounds} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {PartRegistration as Def,Profile} from './parts.ts'
import type {Pane} from '../audio-system/panes.ts'

export const source='legacy/1'
export const faceId=(name:string,{a,b,base,top}:Pane,r:number)=>name+'/'+[...a,...b,r,base,top].join('/')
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
    if(w.casing)def.profile="metal"
    groups.set(group,{def,walls:[w]})
  }
  return [...groups.values()]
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
