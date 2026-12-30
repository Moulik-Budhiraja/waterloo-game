import type {Kind} from './kinds.ts'

// Friction, rolling drag and loudness of every ground kind, and how
// wetness, snow, slush and ice change them. The numbers and their reasons
// are in design/specs/ground-material-behaviour.md.
export const throwNames=['dust','grit','sand','clods','blades','drops','mist','slush','powder'] as const
export type Throw=typeof throwNames[number]
type Loose='dust'|'grit'|'sand'|'clods'|'blades'
export type Row=Readonly<{
  // [dry, wet]. Tyre is a share of dry asphalt, foot is absolute friction.
  tyre:readonly [number,number],foot:readonly [number,number]
  // Added to the vehicle's own 0.012. `softDrag` comes on top as it softens.
  drag:number,softDrag:number
  loose:number,loudness:number
  // The recorded footstep set that plays under the ground's own layer.
  soundSet:'hard'|'soft'
  throws:readonly Loose[]
}>
const row=(tyre:Row['tyre'],foot:Row['foot'],drag:number,loose:number,soundSet:Row['soundSet'],loudness:number,
  throws:readonly Loose[]=[],softDrag=0):Row=>
  Object.freeze({tyre:Object.freeze(tyre),foot:Object.freeze(foot),drag,softDrag,loose,loudness,soundSet,throws:Object.freeze(throws)})

type Pair=readonly [number,number]
// Snow is [dry, slush] and ice is [dry, wet].
const packed:Record<'tyre'|'foot'|'loudness',Pair>&{drag:number}={tyre:[.3,.38],foot:[.35,.25],loudness:[1.1,1.2],drag:.028}
const frozen:Record<'tyre'|'foot',Pair>&{loudness:number}={tyre:[.12,.08],foot:[.1,.05],loudness:.9}
export const table:Readonly<Record<Kind,Row>>=Object.freeze({
  asphalt:row([1,.75],[.9,.75],0,0,'hard',1),
  concrete:row([.95,.7],[.85,.65],0,0,'hard',1),
  pavers:row([.95,.7],[.8,.6],0,0,'hard',1),
  gravel:row([.65,.58],[.6,.55],.018,1,'hard',1.5,['dust','grit']),
  stoneDust:row([.75,.62],[.65,.55],.008,.5,'hard',1.1,['dust','grit']),
  dirt:row([.8,.6],[.65,.4],.018,.4,'soft',.8,['dust','clods'],.05),
  mud:row([.8,.35],[.65,.3],.018,.6,'soft',1,['dust','clods'],.09),
  grass:row([.55,.38],[.6,.35],.038,.2,'soft',.7,['blades']),
  litter:row([.55,.38],[.55,.4],.038,.4,'soft',1.1,['blades']),
  sand:row([.45,.5],[.5,.55],.138,1,'soft',.5,['dust','sand']),
  wood:row([.8,.45],[.7,.35],.003,0,'hard',1.3),
  steel:row([.75,.4],[.6,.3],0,0,'hard',1.5),
  turf:row([.8,.6],[.85,.65],.008,0,'soft',.7,['blades']),
  tile:row([.8,.6],[.6,.3],0,0,'hard',1),
  carpet:row([.8,.6],[.9,.7],.008,0,'hard',.4),
  bed:row([.65,.58],[.5,.4],.018,1,'hard',1.2,['grit']),
  // A rink or a pile. The formulas below reach these values by themselves.
  snow:row(packed.tyre,packed.foot,packed.drag,0,'soft',packed.loudness[0]),
  ice:row(frozen.tyre,frozen.foot,0,0,'hard',frozen.loudness)
})

export const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n))
const mix=(a:number,b:number,t:number)=>a*(1-t)+b*t
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}

export type Condition=Readonly<{wetness:number,snowDepthM:number,ice:number,celsius?:number}>
export const dry:Condition=Object.freeze({wetness:0,snowDepthM:0,ice:0})
const full=.03

// `soft` and `drag` replace the kind's own values where another item
// knows the spot better. Snow still lies on top of a replaced drag.
export function combine(kind:Kind,at:Condition,own:{soft?:number,drag?:number}={}){
  const r=table[kind],w=clamp(at.wetness)
  const ice=kind==='ice'?1:clamp(at.ice)
  const snowDepthM=Math.max(0,at.snowDepthM,kind==='snow'?full:0)
  const cover=clamp(snowDepthM/full),slush=cover*w
  const soft=own.soft??(kind==='dirt'?.5*smooth(.5,.9,w):kind==='mud'?smooth(.2,.6,w):0)
  const dust=(1-smooth(.1,.4,w))*(1-cover)*(1-ice)
  const grip=(name:'tyre'|'foot')=>{
    const base=mix(...r[name],kind==='mud'?soft:w)
    return clamp(mix(mix(base,mix(...packed[name],slush),cover),mix(...frozen[name],w),ice),.05,1.2)
  }
  const tyre=grip('tyre'),foot=grip('foot')
  const earth=kind==='dirt'||kind==='mud'
  const bare=(1-cover)*(1-ice)
  const amounts:Record<Loose,number>={dust,grit:r.loose*bare,sand:bare,clods:soft*bare,blades:bare}
  const loose=(name:Loose)=>r.throws.includes(name)?amounts[name]:0
  const throws:Readonly<Record<Throw,number>>=Object.freeze({
    dust:loose('dust'),grit:loose('grit'),sand:loose('sand'),clods:loose('clods'),blades:loose('blades'),
    drops:w*bare,mist:w*bare,slush,powder:cover*(1-w)
  })
  return {
    wetness:w,snowDepthM,cover,slush,ice,soft,dust,tyre,foot,
    // Of the air. Snow squeaks underfoot when it is cold.
    celsius:Number.isFinite(at.celsius)?at.celsius!:0,
    drag:mix(own.drag??r.drag+r.softDrag*soft,packed.drag+.8*clamp(snowDepthM-.05,0,.1),cover),
    loose:r.loose,
    // Share of the player's normal acceleration that the shoe can pass on.
    response:clamp(foot/.5,.15,1),
    // Highest running pace in m/s, or null where the ground sets none.
    cap:kind==='sand'?4.8:earth?5.8-1.6*soft:null,
    // Dry earth is as quiet as a path whatever its name.
    loudness:mix(mix(earth?mix(table.dirt.loudness,table.mud.loudness,soft):r.loudness,
      mix(...packed.loudness,slush),cover),frozen.loudness,ice),
    soundSet:r.soundSet,throws
  }
}
export type Numbers=ReturnType<typeof combine>
