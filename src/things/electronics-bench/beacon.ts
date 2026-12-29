import {Vector3 as V} from 'three'
import {materials,type Product,type Route} from '../crafting-system/catalogue.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Physics} from '../../physics.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {ease} from './index.ts'

export const beacon='range-beacon'
export const robot='line-following-robot'
export const cord='extension-cord'
const common=['project-box','controller-board','battery-pack','distance-scanner','radio-module','led-strip']
function bill(id:string,drive:string):Route{
  return {id,name:'Program '+id+' range beacon',verb:'Program',discipline:'electronics',difficulty:4,
    families:['electronics-bench'],needs:['soldering','electrical-testing','programming'].map(capability=>({capability,level:2})),
    loss:'led-strip',slots:[...common,drive].map(id=>{
      const m=materials.find(m=>m.id===id)!
      const [length_mm,width_mm,thickness_mm]=m.def.size
      return {id,name:m.name,source:m.sources.join(' or '),require:{form:id,material:m.properties.material,sound:true,
        mass_g:m.def.mass,length_mm,width_mm,thickness_mm}}
    })}
}
export const rangeBeacon:Product={id:beacon,name:'Range beacon',def:{kind:beacon,mass:850,size:[200,150,140]},
  use:'signal',effect:{on:'gauge',field:'range',by:1},routes:[bill('geared','small-motor'),bill('servo','servo-set')]}

export type Reading=number|'OL'
export function readingAt(metres:number):Reading{
  return metres>=0&&metres<=2+1e-9?Math.floor(metres*1000+.50000001):'OL'
}
export function indicator(value:Reading,elapsed:number){
  const sweep=ease(elapsed/.3)-ease((elapsed-1.7)/.3)
  return {degrees:value==='OL'?0:90*value/2000*sweep,
    lens:value==='OL'||elapsed>=2?'dark':value<=500?'amber':'green'}
}
export const digits:Record<string,string>={'0':'1111110','1':'0110000','2':'1101101','3':'1111001','4':'0110011',
  '5':'1011011','6':'1011111','7':'1110000','8':'1111111','9':'1111011',O:'1111110',L:'0001110','-':'0000001'}
export type Pulse={until:number,value?:Reading,receiver?:string,serial:number}
export type Receiver={id:string,point:V,available:()=>boolean,display:(value?:Reading)=>void}
export function nearest(start:V,meters:Receiver[],visible:(p:V)=>boolean){
  return meters.map(m=>({m,d:start.distanceTo(m.point)})).filter(({m,d})=>d<=8+1e-9&&m.available()&&visible(m.point))
    .sort((a,b)=>a.d-b.d||(a.m.id<b.m.id?-1:1))[0]?.m
}

// The rigid-body space and the room's architectural barriers are complementary.
// Bisect a blocked segment so even a thin clear pane returns its near face.
export function distance(world:Physics,physics:PhysicsService,start:V,axis:V,id:string){
  if(!world.walls||world.current&&!world.viewCast||!physics||axis.lengthSq()<.99)return
  const point=(d:number)=>start.clone().addScaledVector(axis,d)
  const hit=physics.ray(start.toArray(),point(2.001).toArray(),{sensors:false,
    test:b=>!(b.owner.startsWith('rig/')&&b.id==='player')&&b.id!==id})[0]
  let lo=0,hi=hit?2.001*hit.fraction:2.001
  if(!clear(world,start,point(hi))){
    for(let i=0;i<34;i++){
      const mid=(lo+hi)/2
      if(clear(world,start,point(mid)))lo=mid
      else hi=mid
    }
  }
  return readingAt(hi)
}
