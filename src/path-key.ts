import type {Ring} from './geo.ts'

// Map coordinates are quantized to centimetres. A street keeps the same
// random stream when the importer reorders or adds neighbouring paths.
export function pathKey(p:Ring){
  let h=2166136261
  for(const [x,z] of p){
    h=Math.imul(h^Math.round(x*100),16777619)
    h=Math.imul(h^Math.round(z*100),16777619)
  }
  return h>>>0
}
