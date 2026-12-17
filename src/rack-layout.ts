import {local} from './geo.ts'
import {earthWorld} from './eng-east-plan.ts'
import {dcYaw} from './davis-plan.ts'

// Module size in metres. Photos give the proportions. The scale comes from the
// 2026 and 2023 city aerials, where hoops stand .82 to .85 m apart, and from a
// camera fit of inventory 65 against the Physics piers. All three put the first
// estimate, taken from photos alone, about a tenth too large.
export const rackU={hoops:4,spacing:.8145,width:.5994,height:.9207,length:2.5353,tube:.019,rail:[.0686,.0324]} as const
// Four end-to-end modules outside Physics vestibule 101, on the paved edge
// where the spring 2026 aerial shows the hoop shadows. The line is set 1.2 m
// nearer the lawn than measured, clear of the mapped tree at 38, -46.
export const physicsRow:[number,number,number][]=[0,1,2,3].map(i=>[...local(42.2,-41.96,2.15,i*2.93,0),2.15])
// The two racks under the Physics overhang, inventory 65 and 70, stand end to
// end in the window bays right of the doors. Photos 529 and 544 of 18 and 19
// November 2026 give the bays, a .5 m gap and .75 m from glass to rack centre.
// On the 19th the rack by the doors held the bicycles and the other was empty.
export const physicsGlass:[number,number,number,number[]][]=[[-46.1,[1,2,3]],[-42.73,[]]]
  .map(([u,taken])=>[...earthWorld(u as number,203.96),dcYaw,taken as number[]])

// Inventory pins are good to a metre or two. These three put part of the rack
// inside the wall it stands beside, so it moves the least distance that leaves
// 20 cm clear: Village 1 (217), the Icefield (280) and Douglas Wright (112).
const moved:Record<string,[number,number]>={'-739.33,-75.13':[.78,-.45],'-510.40,-617.42':[.85,-.85],'210.17,-17.99':[.49,.49]}
export function rackPlace(x:number,z:number):[number,number]{
  const [a,b]=moved[x.toFixed(2)+','+z.toFixed(2)]||[0,0]
  return [x+a,z+b]
}
