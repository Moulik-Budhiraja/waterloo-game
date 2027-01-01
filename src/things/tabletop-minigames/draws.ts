import {random} from '../../geo.ts'

// The same match, person, turn and question always get the same answer, so a
// redraw, a miss or a reload cannot fish for a better one.
export type Question=readonly [match:string,resident:string,turn:number,purpose:string]
export function seed(question:Question){
  let h=0x811c9dc5
  for(const byte of new TextEncoder().encode(JSON.stringify(question)))h=Math.imul(h^byte,0x01000193)>>>0
  return h
}
export const sample=(question:Question)=>random(seed(question))()
