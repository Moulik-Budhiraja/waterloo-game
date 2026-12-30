export const kinds=['asphalt','concrete','pavers','gravel','stoneDust','dirt','mud','grass','sand','wood','steel','ice','snow',
  'turf','litter','tile','carpet','bed'] as const
export type Kind=typeof kinds[number]
const names=new Set<string>(kinds)
export const isKind=(s:unknown):s is Kind=>typeof s==='string'&&names.has(s)

// The mapped surface tag. `paved` only says "some hard surface", so it is
// listed in `vague` and the painted code settles it.
const tags:Readonly<Record<string,Kind>>={
  asphalt:'asphalt',parking:'asphalt',
  concrete:'concrete','concrete:plates':'concrete',
  paving_stones:'pavers',sett:'pavers',brick:'pavers',
  gravel:'gravel',pebblestone:'gravel',
  compacted:'stoneDust',fine_gravel:'stoneDust',
  dirt:'dirt',ground:'dirt',unpaved:'dirt',garden:'dirt',
  mud:'mud',grass:'grass',sand:'sand',wood:'wood',boardwalk:'wood',metal:'steel',artificial_turf:'turf'
}
const vague='paved'
export const tagged=(tag?:string)=>!!tag&&(tag===vague||Object.hasOwn(tags,tag))

const loose:ReadonlySet<Kind>=new Set(['mud','grass','sand','dirt'])
const onRoad:ReadonlySet<Kind>=new Set(['asphalt','gravel','stoneDust','steel','wood'])
const hard:ReadonlySet<Kind>=new Set(['asphalt','concrete','pavers','steel'])
// A tag counts only where it agrees with the painted ground. Undefined
// means the painted code decides. Without a code the tag stands alone.
export function fromTag(tag:string|undefined,code?:number):Kind|undefined{
  const kind=tag&&Object.hasOwn(tags,tag)?tags[tag]:undefined
  if(!kind)return
  if(code===5)return onRoad.has(kind)?kind:undefined
  if(code===4&&kind==='steel')return 'pavers'
  if(code===3||code===4)return loose.has(kind)?undefined:kind
  if(code===1||code===2)return hard.has(kind)?undefined:kind
  return kind
}
const codes:Readonly<Record<number,Kind>>={0:'concrete',1:'grass',2:'litter',3:'concrete',4:'pavers',5:'asphalt',6:'bed',7:'grass',8:'tile'}
export const fromCode=(code:number,garden=false):Kind=>code===2&&garden?'dirt':codes[code]??'concrete'
