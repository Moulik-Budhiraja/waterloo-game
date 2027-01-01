// What the player gives up for speed. Full detail is the reference picture,
// so every owner must behave exactly as if this file did not exist there.
export const qualities=['full','balanced','performance'] as const
export type Quality=typeof qualities[number]
export type GraphicsDetail=Readonly<{
  // The first step of the frame budget's resolution ladder. The next three
  // replace what that ladder says when the player asks for something else.
  level:number
  samples?:number,scale?:number,shadow?:number
  // Drops drawn, as a share of the shower. Undefined also simulates those
  // too faint for the present rate, which is what the captures record.
  rain?:number
  snow:number
  // The most often a falling drop moves, in steps a second.
  drift:number
  // Shafts through openings, sunlight thrown back by glass and snow, and the
  // glow around the sun itself.
  shafts:boolean,bounce:boolean,glare:boolean
  // Shade where people, cars and furniture meet the ground.
  contacts:boolean
  // Walkers in the reflections on cars and bronze.
  mirrored:boolean
  // Passers-by drawn, and rooms kept ready behind glass. Undefined leaves the
  // device's own ranges.
  people?:Readonly<{range:number,most:number}>
  rooms?:'near'|'far'
  grass:'none'|'sparse'|'full'
  // Metres from the player at which a tree takes its second and third models.
  trees:readonly [number,number]
  // Metres from the player within which each tyre reads its own ground. Beyond
  // it, traffic shares a reading for this many solver steps, a few at a time.
  tyres:Readonly<{near:number,shared:number,turns:number}>
  // Frames between updates of small plants and moving lamps.
  every:number
  // Frames that share a sun shadow. `fresh` also stops the ladder reusing one.
  shadowEvery:number,fresh?:boolean
  // The longest time one frame may simulate. Below that rate the world slows
  // down, instead of doing more work each frame and falling further behind.
  longest:number
}>
const traffic={near:30,shared:120,turns:2}
const crowds={few:{range:45,most:12},some:{range:78,most:26},many:{range:107,most:43}}
const full:GraphicsDetail={level:0,snow:1,drift:60,tyres:traffic,shafts:true,bounce:true,glare:true,contacts:true,mirrored:true,
  grass:'full',trees:[32,86],every:1,shadowEvery:1,longest:.084}
const presets:Readonly<Record<Quality,GraphicsDetail>>={
  full,
  balanced:{...full,level:2,rain:1,drift:30,bounce:false,every:2,shadowEvery:2},
  performance:{...full,level:6,rain:.5,snow:.5,drift:20,tyres:{near:10,shared:360,turns:1},shafts:false,bounce:false,mirrored:false,
    people:crowds.some,rooms:'near',every:2,shadowEvery:2}
}
type Patch=Partial<GraphicsDetail>
const flag=(key:'shafts'|'bounce'|'glare'|'contacts')=>({on:{[key]:true} as Patch,off:{[key]:false} as Patch})
// One row of Settings each. A choice here replaces only what it names, so the
// rest still follows the chosen quality.
export const details={
  scene:{'50':{scale:.5},'67':{scale:.67},'75':{scale:.75},'85':{scale:.85},'100':{scale:1}},
  edges:{light:{samples:0},two:{samples:2},four:{samples:4}},
  shadows:{low:{shadow:1024},medium:{shadow:1536},high:{shadow:2048},highest:{shadow:3072}},
  'shadow-rate':{every:{shadowEvery:1,fresh:true},second:{shadowEvery:2,fresh:true},fourth:{shadowEvery:4,fresh:true}},
  contacts:flag('contacts'),
  reflections:{street:{mirrored:false},people:{mirrored:true}},
  sunbeams:flag('shafts'),
  bounce:flag('bounce'),
  glare:flag('glare'),
  rain:{'25':{rain:.25},'50':{rain:.5},'75':{rain:.75},'100':{rain:1}},
  snow:{'25':{snow:.25},'50':{snow:.5},'75':{snow:.75},'100':{snow:1}},
  people:{few:{people:crowds.few},some:{people:crowds.some},many:{people:crowds.many}},
  rooms:{near:{rooms:'near'},far:{rooms:'far'}},
  grass:{none:{grass:'none'},sparse:{grass:'sparse'},full:{grass:'full'}},
  trees:{low:{trees:[16,44]},normal:{trees:[32,86]}},
  pace:{real:{longest:.084},smooth:{longest:1/30}}
} as const satisfies Readonly<Record<string,Readonly<Record<string,Patch>>>>
export type DetailKey=keyof typeof details
export const detailKeys=Object.keys(details) as DetailKey[]

let chosen:Quality='full',current:GraphicsDetail=full
const own=new Map<DetailKey,Patch>()
function merge(){current=own.size?Object.assign({},presets[chosen],...own.values()):presets[chosen]}
export const quality=()=>chosen
export const graphicsDetail=()=>current
export const isQuality=(value:unknown):value is Quality=>qualities.includes(value as Quality)
export function setQuality(value:Quality){
  if(!isQuality(value))throw RangeError('Unknown graphics quality '+value)
  if(value!==chosen){chosen=value;merge()}
}
// 'auto' goes back to the chosen quality.
export function setDetail(key:DetailKey,value:string){
  const choices:Readonly<Record<string,Patch>>|undefined=Object.hasOwn(details,key)?details[key]:undefined
  if(!choices||value!=='auto'&&!Object.hasOwn(choices,value))throw RangeError('Unknown graphics detail '+key+' '+value)
  const next=choices[value]
  if(own.get(key)===next)return
  if(next)own.set(key,next)
  else own.delete(key)
  merge()
}
export function resetDetails(){own.clear();merge()}
