import {illustrations,supports} from '../food-and-drink-items/placements.ts'
import type {Room} from '../../room.ts'
import type {ActionPoint,Activity} from '../../actions.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {serviceBook} from './service.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

type Support={point:ActionPoint}|{x:number,y:number,z:number,angle:number,decor?:true}
type Group={key:string,kind:string,x:number,y:number,z:number,yaw:number,width?:number,depth?:number,height?:number,
  start?:number,end?:number,places:Support[],art?:{name:string,start:number,end:number}[],
  patches?:{x:number,y:number,z:number,yaw:number,width:number,depth:number}[]}
// The renderer keeps its measured batch and collision. Only publish completed
// groups. Weak keys let streamed rooms and their original points die together.
const built=new WeakMap<Room|Activity,Map<string,Group>>()
const building=new WeakMap<Room,Group>()
function publish(owner:Room|Activity,g:Group){
  let index=built.get(owner)
  if(!index)built.set(owner,index=new Map())
  index.set(g.key,g)
}
export function tableGroup(r:Room,kind:string,u:number,v:number,a:number,width?:number,depth?:number,height?:number){
  const [x,z]=r.world(u,v)
  const key=[r.l.b.id,r.level,kind,u,v,a].join('/')
  const g:Group={key,kind,x,y:r.y,z,yaw:r.yaw+a,width,depth,height,start:r.m.indices.length,places:[]}
  const firstArt=illustrations.get(r)?.length??0,firstPatch=supports.get(r)?.length??0
  building.set(r,g)
  return ()=>{
    building.delete(r)
    g.end=r.m.indices.length
    // These ranges remain owned by Food. An illustration is not stock.
    g.art=illustrations.get(r)?.slice(firstArt).filter(d=>d.kind==='table').map(d=>({name:d.key,start:d.start,end:d.end}))
    g.patches=supports.get(r)?.slice(firstPatch).map(({at:[u,y,v],yaw,width,depth})=>{
      const [x,z]=r.world(u,v)
      return {x,y:r.y+y,z,yaw:r.yaw+yaw,width,depth}
    })
    if(g.places.length)publish(r,g)
  }
}
export function support(r:Room,place:Support){building.get(r)?.places.push(place)}
export function patioSeat(site:Activity,kind:string,x:number,z:number,yaw:number,point:ActionPoint){
  const key=['patio',kind,x,z].join('/')
  const g=built.get(site)?.get(key)??{key,kind,x,y:point.y,z,yaw,places:[] as Support[]}
  g.places.push({point})
  publish(site,g)
}
export function groups(owner?:Room|Activity|null,interaction?:ReturnType<typeof setup>,book?:ReturnType<typeof serviceBook>['surface'],
  legacy?:(x:number,z:number)=>string|undefined){
  if(!owner)return []
  // Manicure and board-game rooms reuse dinerTable for non-food activities.
  if('l' in owner&&owner.l.b.shop&&![...owner.activity.points.cells.values()].some(cell=>cell.some(p=>p.product)))return []
  return freeze([...(built.get(owner)?.values()??[])].sort((a,b)=>a.key.localeCompare(b.key)).map(g=>({
    ...g,places:g.places.map((p,i)=>{
      const position='point' in p?p.point:p
      const key=legacy?.(position.x,position.z)??g.key+'/'+i
      const surface=book?.(key)
      if(!('point' in p))return {...p,key,occupied:!p.decor,available:false,surface}
      const q=p.point,state=interaction?.read(q)
      const occupied=!!(state&&'occupants' in state&&state.occupants.length)
      return {key,x:q.x,y:q.y,z:q.z,angle:q.seat!,radius:q.radius,occupied,available:!occupied&&(interaction?.offers(q)??true),surface}
    })
  })))
}
export type Table=ReturnType<typeof groups>[number]
