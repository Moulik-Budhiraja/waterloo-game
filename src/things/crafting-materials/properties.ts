import {check,integer,valid,volume} from '../inventory-and-ownership/graph.ts'
import {camel,materialMessages} from './messages.ts'
import type {Definition} from './rows.ts'

// Every property names its own unit. Mass and the three sides use crafting's names
// and come from the inventory definition, so they can never disagree with it.
const units={
  mass_g:'g',length_mm:'mm',width_mm:'mm',thickness_mm:'mm',usable_mass_g:'g',usable_length_mm:'mm',density_kg_m3:'kg/m³',area_mass_g_m2:'g/m²',
  section_mm2:'mm²',diameter_um:'µm',heat_class_c:'°C',voltage_mv:'mV',speed_rpm:'rpm',analog_inputs:'channels'
} as const
const words=['form','species','face_species','core','material','polymer','clarity','flexibility','weave','treatment','ingredient','food_group','socket','function','senses','interface'] as const
const flags=['wood','solid','sheet','sawable','magnetic','conductive','insulated','stretch','rechargeable','programmable'] as const
export type Measure=keyof typeof units
export type Property=Measure|typeof words[number]|typeof flags[number]
export type Value=string|number|boolean
// One value, any of several words, or a closed range that may name its unit.
export type Bound=Value|readonly string[]|{min?:number|string,max?:number|string,unit?:string}
export type Require=Readonly<Partial<Record<Property,Bound>>>
const levels=['low','medium','high']
const measures=new Set<string>(Object.keys(units)),sides=new Set(['mass_g','length_mm','width_mm','thickness_mm'])
const kind=(name:string)=>measures.has(name)?'number':(words as readonly string[]).includes(name)?'string':(flags as readonly string[]).includes(name)?'boolean':undefined
export const unitOf=(name:string):string|undefined=>Object.hasOwn(units,name)?units[name as Measure]:undefined
const plain=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)

export type Facts=Readonly<Partial<Record<Property,Value>>>
export function facts(d:Definition,turned=false):Facts{
  const [a,b,thickness_mm]=d.def.size
  return {...d.properties,mass_g:d.def.mass,length_mm:turned?b:a,width_mm:turned?a:b,thickness_mm}
}
const place=(v:Value)=>typeof v==='string'?levels.indexOf(v):v as number
export function holds(want:Bound,have:Value|undefined){
  if(have===undefined)return false
  if(Array.isArray(want))return want.includes(have as string)
  if(!plain(want))return want===have
  const {min,max}=want as {min?:Value,max?:Value},at=place(have)
  return (min===undefined||at>=place(min))&&(max===undefined||at<=place(max))
}
// The first thing wrong with this stock, in the order the recipe lists them.
export type Failure=Readonly<{alternative:number,property:Property,need:Bound,have:Value|null,unit?:string}>
export function failure(require:Require,have:Facts,alternative=0):Failure|undefined{
  for(const [name,need] of Object.entries(require) as [Property,Bound][])if(!holds(need,have[name]))
    return {alternative,property:name,need,have:have[name]??null,...(unitOf(name)?{unit:unitOf(name)}:{})}
}

export function checkRequire(r:Require){
  check(plain(r)&&Object.keys(r).length,'empty')
  for(const [name,want] of Object.entries(r)){
    const type=kind(name)
    check(type,'property '+name)
    if(Array.isArray(want))check(type==='string'&&want.length&&want.every(valid),'set '+name)
    else if(plain(want)){
      const {min,max,unit}=want
      check(Object.keys(want).every(k=>['min','max','unit'].includes(k))&&(min!==undefined||max!==undefined)&&(type==='number'||name==='flexibility'),'range '+name)
      check(unit===undefined||unit===unitOf(name),'unit '+name)
      for(const n of [min,max])if(n!==undefined){
        if(type==='number')integer(n as number)
        else check(levels.includes(n as string),'range '+name)
      }
      check(min===undefined||max===undefined||place(min as Value)<=place(max as Value),'reversed '+name)
    }else{
      check(typeof want===type&&(type!=='string'||valid(want as string)),'type '+name)
      if(type==='number')integer(want as number)
    }
  }
}

const branches=(id:string)=>{
  const row=materialMessages.find(m=>m.id==='crafting-materials.'+id)
  return new Set(row&&(row.params as {kind:readonly string[]}).kind)
}
const places=branches('source.name'),results=branches('use.name')
export function checkDefinition(d:Definition,revision:number){
  const {id,family,variant,scale}=d
  check(d.revision===revision,'revision '+id)
  check(/^[a-z]+$/.test(family)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(variant)&&id===[family,variant,integer(scale,1)].join('/')&&d.def.kind===id&&valid(d.name),'key '+id)
  check(['common','uncommon','rare'].includes(d.rarity),'tier '+id)
  try{integer(d.def.mass,1);integer(d.cents,1);volume(d.def.size)}catch{throw Error('measure '+id)}
  for(const [list,known,what] of [[d.sources,places,'source'],[d.uses,results,'use']] as const)
    check(Array.isArray(list)&&list.length&&new Set(list).size===list.length&&list.every(x=>valid(x)&&known.has(camel(x))),what+' '+id)
  check(d.properties.form===family,'form '+id)
  for(const [name,value] of Object.entries(d.properties)){
    check(!sides.has(name)&&kind(name)===typeof value&&(typeof value!=='string'||valid(value))&&(typeof value!=='number'||Number.isSafeInteger(value)&&(value>0||value===0&&name==='analog_inputs'))&&
      (name!=='flexibility'||levels.includes(value as string)),'property '+name+' '+id)
  }
}
