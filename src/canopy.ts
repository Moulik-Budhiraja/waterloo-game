import type {Tree} from './data.ts'

// The furthest vertex of any tree at any LOD, including the wind envelope,
// lies inside this cylinder when scaled from the 10 metre specimen.
export const spread=(type:number)=>type===2?3.81:8.15
export const factor=(h:number,type:number)=>h*.1*(type===2?1.098:h<=6.25?.669:.897)
export function canopy([,,h,type,narrow,wide,angle]:Tree){
  const width=factor(h,type)
  return {sx:narrow??width,sz:wide??width,angle}
}

// The main stem leans and tapers, and each species has two meshes.
// These radii bound all above-ground stem sections of a ten-metre tree.
// Low roots, lateral branches and leaves are outside the solid collider.
export const stemSpread=(type:number)=>type===2?.274:type===1?.346:.326
// A young tree has a stem about as wide as a wrist. The camera arm may pass
// it, as it would a person's eye, though the lens itself still keeps clear.
// Anything wider hides the player and stops the arm.
export const youngWidth=.3
export function young(tree:Tree){
  const {sx,sz}=canopy(tree)
  return Math.max(sx,sz)<=youngWidth
}
export function trunkRadius(tree:Tree){
  const {sx,sz}=canopy(tree)
  return Math.max(.085,stemSpread(tree[3])*Math.max(sx,sz))
}
