import type {Tree} from './data.ts'

// The furthest vertex of any tree at any LOD, including the wind envelope,
// lies inside this cylinder when scaled from the 10 metre specimen.
export const spread=(type:number)=>type===2?3.81:8.15
export const factor=(h:number,type:number)=>h*.1*(type===2?1.098:h<=6.25?.669:.897)
export function canopy([,,h,type,narrow,wide,angle]:Tree){
  const width=factor(h,type)
  return {sx:narrow??width,sz:wide??width,angle}
}
