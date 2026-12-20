import type {Block} from '../../data.ts'
import type {Plan} from '../../layout.ts'
import type {CampusRegistry} from './index.ts'
import {display,type PlaceSummary} from './identity.ts'
import {fixed,tiles} from './fixed.ts'

type Key=keyof typeof fixed
const layouts:Readonly<Record<string,Key>>={E7:'PSE',HLTH:'EXP',SWH:'SH',LOU:'LH',JRF:'FR',RSH:'RC',UWP:'UCC',V1:'V1C'}
export function mounted(key:Key,room?:string){return display(fixed[key],room)}
export function layoutLabel(key?:string,room?:string){
 if(!key)return
 const name=Object.hasOwn(layouts,key)?layouts[key]:key
 if(Object.hasOwn(fixed,name))return mounted(name as Key,room)
}
export const layoutCode=(key:string)=>layoutLabel(key)?.code??key
export function tileKey(title:string,bg:number,fg:number,style:string,sub:string,place?:PlaceSummary,room?:string){
 const label=place&&display(place,room)
 const key=[label?.text??label?.code??label?.short??title,bg,fg,style,sub].join('|')
 return tiles[key]??key
}

// Plans can coexist in authoring tools and the QA harness. A registration
// lends its committed view only to its own live Plan.
const services=new WeakMap<Plan,CampusRegistry>()
export function attach(plan:Plan,service:CampusRegistry){
 services.set(plan,service)
 return ()=>{if(services.get(plan)===service)services.delete(plan)}
}
export function localLabel(plan:Plan,b:Block){
 if(b.shop)return
 const hit=services.get(plan)?.byFootprint('campus',b.id)
 if(hit&&'id' in hit){
  if(b.ref==='CIM')return {...display(hit),short:display(hit).short+' · CIM'}
  return display(hit)
 }
 return layoutLabel(b.ref)
}

// Room and device ownership uses the original string. Translate only a
// recognised leading identity in its own building at the display boundary.
export function roomCaption(b:Block,raw:string){
 const label=layoutLabel(b.ref)
 if(!label)return raw
 if(b.ref==='PSE'&&(raw==='Engineering 7'||raw.startsWith('Engineering 7 ')))
  return label.short+raw.slice('Engineering 7'.length)
 const space=raw.indexOf(' ')
 const key=space<0?raw:raw.slice(0,space)
 if(layoutLabel(key)?.id!==label.id)return raw
 return (label.code??label.short)+(space<0?'':raw.slice(space))
}
