import type {Barrier,Walker} from '../../physics.ts'

export type Roof=NonNullable<Walker['support']>
export const classes=['wall','planter','loading dock','retaining wall','bus shelter roof','low flat roof'] as const
export type Kind=typeof classes[number]
export const caps=new WeakMap<Barrier,{roof:Roof,kind:Kind,sides:number[],walls:Barrier[]}>()
// A collision enclosure alone does not establish a load-bearing surface.
export function cap(walls:Barrier[],roof:Roof,kind:Kind,sides=[0,1,2,3]){
  if(roof.w<.6||roof.d<.6)return
  const def={roof,kind,sides,walls}
  for(const b of walls)caps.set(b,def)
}

// Retain negative evidence with the collision owner too. Never promote
// an enclosing box after a surface has been found unsuitable.
export const rejected=new WeakMap<Barrier,{kind:Kind,reason:string}>()
export function rejectCap(b:Barrier,kind:Kind,reason:string){
  rejected.set(b,{kind,reason})
}
