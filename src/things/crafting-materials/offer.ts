import {check,freeze,integer,valid,volume,type Box,type Definition as Issue} from '../inventory-and-ownership/graph.ts'
import {barred} from './allocate.ts'
import {write,type State} from './condition.ts'
import type {Definition} from './rows.ts'

// The names the game gives a position in either city.
export const cities=['Waterloo','Kitchener'] as const
export type City=typeof cities[number]
// The real place. Stock counts its restocks, and nothing else about it ever changes a draw.
export type Source={id:string,city:City,class:string,stock:number}
// One physically possible piece, measured by the source owner before anything is drawn.
// Substance is the species, component or compound it is really made of.
export type Candidate={kind:string,substance:string,size:Box,grams:number,usable?:number,left:number,condition:State}
export type Confirmed={unit:string,kind:string,count:number,condition:State}
// The source owner saves this record and hands the same one back every time.
export type Opportunity={id:string,source:string,city:City,stock:number,kind:string,draw?:number,manifest?:readonly Confirmed[]}
export type Offer=Readonly<{status:'offered',kind:string,city:City,source:string,opportunity:string,unit?:string,threshold:number,draw?:number,
  // What the inventory should be asked to issue.
  def:Issue,condition:State}|{status:'none'|'refused'|'unavailable',reason:string,threshold?:number,draw?:number}>
export const thresholds={common:7500,uncommon:2000,rare:250} as const

const counted=(n:unknown,min=0)=>Number.isSafeInteger(n)&&(n as number)>=min
function identity(s:Source,o:Opportunity){
  if(!s||!o||!valid(s.id)||!valid(o.id)||!valid(s.class)||!cities.includes(s.city)||!counted(s.stock,1))return 'identity'
  if(o.city!==s.city)return 'municipality'
  if(o.source!==s.id)return 'source'
  if(o.stock!==s.stock)return 'stock'
}
// Whether this piece could come out of this source at all. Drawing comes later.
function physical(d:Definition,s:Source,c:Candidate,o:Opportunity){
  if(o.kind!==c.kind)return 'changed'
  if(!d.sources.includes(s.class))return 'class'
  if(c.substance!==d.family+'/'+d.variant)return 'substance'
  try{volume(c.size);integer(c.grams,1);integer(c.left)}catch{return 'facts'}
  // The first side runs along the grain or the length, so sides are never swapped.
  if(c.size.some((n,i)=>n<d.def.size[i]))return 'size'
  if(c.grams<d.def.mass)return 'mass'
  const usable=d.properties.usable_length_mm??d.properties.usable_mass_g
  if(usable!==undefined&&(!counted(c.usable)||c.usable!<(usable as number)))return 'yield'
}
function worn(d:Definition,condition:State){
  // Dirt stays on the record. The recipe decides whether it matters, and food never may.
  return barred({condition:{...condition,available:true,reserved:false,permitted:true}},d)
}
export function judge(d:Definition,s:Source,c:Candidate,o:Opportunity):Offer{
  const no=(status:'none'|'refused'|'unavailable',reason:string,extra={}):Offer=>freeze({status,reason,...extra})
  const wrong=identity(s,o)??physical(d,s,c,o)
  if(wrong)return no('refused',wrong)
  if(!c.left)return no('none','depleted')
  const threshold=thresholds[d.rarity]
  const yes=(condition:State,extra:{unit?:string,draw?:number}):Offer=>{
    const bad=worn(d,condition)
    if(bad)return no('refused',bad)
    return freeze({status:'offered' as const,kind:d.id,city:s.city,source:s.id,opportunity:o.id,threshold,...extra,
      def:{...d.def,condition:write(d.revision,condition)},condition:{...condition}})
  }
  if(o.manifest){
    const row=o.manifest.find(m=>m.kind===d.id)
    if(!row)return no('none','empty')
    if(!valid(row.unit)||!counted(row.count))return no('refused','manifest')
    return row.count?yes(row.condition,{unit:row.unit}):no('none','empty')
  }
  if(o.draw===undefined)return no('unavailable','draw')
  if(!counted(o.draw)||o.draw>9999)return no('refused','draw')
  return o.draw<threshold?yes(c.condition,{draw:o.draw}):no('none','absent',{threshold,draw:o.draw})
}
