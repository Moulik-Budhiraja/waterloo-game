// What the player gives up for speed. Full detail is the reference picture,
// so every owner must behave exactly as if this file did not exist there.
export const qualities=['full','balanced','performance'] as const
export type Quality=typeof qualities[number]
export type GraphicsDetail=Readonly<{
  // The first step of the frame budget's resolution ladder.
  level:number
  // Drops drawn, as a share of the shower. Undefined also simulates those
  // too faint for the present rate, which is what the captures record.
  rain?:number
  snow:number
  // The most often a falling drop moves, in steps a second.
  drift:number
  // Shafts through openings, and sunlight thrown back by glass and snow.
  shafts:boolean,bounce:boolean
  // The shorter ranges for passers-by and rooms seen through glass that a
  // phone already uses, and no walkers in the reflections on cars and bronze.
  light:boolean
  // Metres from the player within which each tyre reads its own ground. Beyond
  // it, traffic shares a reading for this many solver steps, a few at a time.
  tyres:Readonly<{near:number,shared:number,turns:number}>
  // Frames between updates of small plants, moving lamps and sun shadows.
  every:number
}>
const traffic={near:30,shared:120,turns:2}
const details:Readonly<Record<Quality,GraphicsDetail>>={
  full:{level:0,snow:1,drift:60,tyres:traffic,shafts:true,bounce:true,light:false,every:1},
  balanced:{level:2,rain:1,snow:1,drift:30,tyres:traffic,shafts:true,bounce:false,light:false,every:2},
  performance:{level:6,rain:.5,snow:.5,drift:20,tyres:{near:10,shared:360,turns:1},shafts:false,bounce:false,light:true,every:2}
}
let chosen:Quality='full'
export const quality=()=>chosen
export const graphicsDetail=()=>details[chosen]
export const isQuality=(value:unknown):value is Quality=>qualities.includes(value as Quality)
export function setQuality(value:Quality){
  if(!isQuality(value))throw RangeError('Unknown graphics quality '+value)
  chosen=value
}
