import {check,integer,valid,volume,type Definition} from '../inventory-and-ownership/graph.ts'
import {disciplines,strokes,validLevel,type Discipline,type Need,type Tool} from './rules.ts'

// Mass in grams and lengths in millimetres. Wood lengths run along the grain.
const kinds={mass_g:'number',length_mm:'number',width_mm:'number',thickness_mm:'number',
  form:'string',material:'string',foodSafe:'boolean',reclaimed:'boolean',sound:'boolean'} as const
export type Property=keyof typeof kinds
type Value=string|number|boolean
export type Bound=Value|{min?:number,max?:number}
export type Material={id:string,name:string,rarity:'common'|'uncommon'|'rare',sources:string[],def:Definition,
  properties:Partial<Record<Property,Value>>}
export type Slot={id:string,name:string,source:string,require:Partial<Record<Property,Bound>>,retain?:boolean}
export type Route={id:string,name:string,verb:string,discipline:Discipline,difficulty:number,families:string[],needs:Need[],slots:Slot[],loss:string}
export type Product={id:string,name:string,def:Definition,use:string,routes:Route[]}
export type Point=Readonly<{x:number,y:number,z:number}>
export type Sample={open:boolean,power:boolean,permitted:boolean,tip?:number}
export type Station={
  id:string,family:string,place:{anchor:string,city:string,room:string,level:number},base:Point,point:Point,
  slots:number,tools:Tool[],input:{unit:string,slot:string},output:{unit:string,slot:string},
  // Read before every stroke. The tip is the tool's distance from the work point in metres.
  sample?:(actor:string,stroke:number)=>Sample|undefined
}
export type Vessel={id:string,read:()=>{open:boolean,point:Point}|undefined,mix:(event:{actor:string,unit:string})=>void}

const actions=new Set(['stir'])
const hardwood={material:'hardwood',foodSafe:true,sound:true} as const
export const materials:Material[]=[
  {id:'hardwood-blank',name:'hardwood blank',rarity:'common',sources:['lumber retailer','workshop offcuts'],
    def:{kind:'hardwood-blank',mass:200,size:[310,50,20]},properties:{...hardwood,form:'blank',reclaimed:false}},
  {id:'hardwood-rail',name:'reclaimed hardwood rail',rarity:'common',sources:['broken chair','reuse store'],
    def:{kind:'hardwood-rail',mass:260,size:[400,50,20]},properties:{...hardwood,form:'rail',reclaimed:true}}
]
export const products:Product[]=[{
  id:'wooden-spoon',name:'wooden spoon',use:'stir',def:{kind:'wooden-spoon',mass:60,size:[300,45,16]},
  routes:[
    {id:'blank',name:'Carve a blank',verb:'Carve',discipline:'wood',difficulty:1,families:['wood-bench'],
      needs:[{capability:'carving',level:1}],loss:'wood',
      slots:[{id:'wood',name:'hardwood blank',source:'Lumber retailers and workshop offcuts',
        require:{...hardwood,form:'blank',mass_g:{min:200},length_mm:{min:310},width_mm:{min:50},thickness_mm:{min:20}}}]},
    {id:'rail',name:'Saw and carve a chair rail',verb:'Saw and carve',discipline:'wood',difficulty:1,families:['wood-bench'],
      needs:[{capability:'saw',level:1,covers:'wood'},{capability:'carving',level:1}],loss:'wood',
      slots:[{id:'wood',name:'reclaimed hardwood rail',source:'Broken chairs and reuse stores',
        require:{...hardwood,form:'rail',reclaimed:true,mass_g:{min:260},length_mm:{min:400},width_mm:{min:50},thickness_mm:{min:20}}}]}
  ]
}]

export function properties(m:Material,def:Definition):Partial<Record<Property,Value>>{
  const [length_mm,width_mm,thickness_mm]=def.size
  return {...m.properties,mass_g:def.mass,length_mm,width_mm,thickness_mm}
}
export function fits(slot:Slot,m:Material,def:Definition){
  const have=properties(m,def)
  return (Object.entries(slot.require) as [Property,Bound][]).every(([name,want])=>{
    const value=have[name]
    if(value===undefined)return false
    return typeof want==='object'?typeof value==='number'&&value>=(want.min??-Infinity)&&value<=(want.max??Infinity):value===want
  })
}
const finite=(p:Point)=>!!p&&[p.x,p.y,p.z].every(Number.isFinite)
export function checkMaterial(m:Material){
  check(valid(m.id)&&valid(m.name)&&m.def.kind===m.id&&['common','uncommon','rare'].includes(m.rarity)&&m.sources.length&&m.sources.every(valid),'material')
  integer(m.def.mass,1);volume(m.def.size)
  for(const [name,value] of Object.entries(m.properties))
    check(Object.hasOwn(kinds,name)&&!/_(g|mm)$/.test(name)&&typeof value===kinds[name as Property],'property')
}
export function checkProduct(p:Product){
  // An unknown use fails closed, so a renamed gun or an inert token cannot register.
  check(valid(p.id)&&valid(p.name)&&p.def.kind===p.id&&actions.has(p.use),'result')
  integer(p.def.mass,1);volume(p.def.size)
  check(p.routes.length>=2&&new Set(p.routes.map(r=>r.id)).size===p.routes.length,'routes')
  const methods=new Set<string>()
  for(const r of p.routes){
    check(valid(r.id)&&valid(r.name)&&valid(r.verb)&&disciplines.includes(r.discipline)&&Number.isInteger(r.difficulty)&&
      r.difficulty>=1&&r.difficulty<=strokes.length&&r.families.length&&r.needs.length,'route')
    check(r.slots.length>=1&&r.slots.length<=32&&new Set(r.slots.map(s=>s.id)).size===r.slots.length,'slots')
    const lost=r.slots.find(s=>s.id===r.loss)
    check(lost&&!lost.retain,'loss')
    for(const n of r.needs){
      validLevel(n.level,1)
      check(valid(n.capability)&&(n.covers===undefined||r.slots.some(s=>s.id===n.covers)),'capability')
    }
    for(const s of r.slots){
      check(valid(s.name)&&valid(s.source)&&Object.keys(s.require).length,'slot')
      for(const [name,want] of Object.entries(s.require)){
        check(Object.hasOwn(kinds,name),'unit')
        const type=kinds[name as Property]
        if(want&&typeof want==='object'){
          check(type==='number'&&(want.min!==undefined||want.max!==undefined),'unit')
          for(const n of [want.min,want.max])if(n!==undefined)integer(n)
          check((want.min??0)<=(want.max??Infinity),'range')
        }else check(typeof want===type&&(type!=='number'||Number.isSafeInteger(want)),'unit')
      }
    }
    const method=JSON.stringify([r.needs,r.slots.map(s=>s.require)])
    check(!methods.has(method),'duplicate route')
    methods.add(method)
  }
}
export function checkStation(s:Station){
  check(valid(s.id)&&valid(s.family)&&valid(s.place.anchor)&&valid(s.place.city)&&valid(s.place.room)&&
    Number.isSafeInteger(s.place.level)&&finite(s.base)&&finite(s.point),'station')
  integer(s.slots,1)
  check(new Set(s.tools.map(t=>t.id)).size===s.tools.length,'tools')
  for(const t of s.tools){
    check(valid(t.id)&&valid(t.capability));validLevel(t.level,0)
    if(t.maxLength!==undefined)integer(t.maxLength,1)
  }
  for(const store of [s.input,s.output])check(valid(store.unit)&&valid(store.slot),'store')
}
