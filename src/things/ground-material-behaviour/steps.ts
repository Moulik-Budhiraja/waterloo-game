import {random} from '../../geo.ts'
import type {Footfall,Strike} from '../../sound.ts'
import type {Contact,Feel} from './resolve.ts'
import type {Kind} from './kinds.ts'

// What one footstep plays: a filter and gain for the recorded shoe, and a
// layer of short grains or tones made here for the ground under it. The
// values and their reasons are in design/specs/ground-material-behaviour.md.
type Shoe=readonly [low:number,gain:number]
type Grains=Readonly<{grains:number,hz:number,q:number,decay:number,spread:number,gain:number}>
type Tones=Readonly<{tones:readonly number[],decay:number,gain:number}>
type Layer=Grains|Tones
const grains=(grains:number,hz:number,q:number,decay:number,spread:number,gain:number):Grains=>
  ({grains,hz,q,decay:decay/1000,spread:spread/1000,gain})
const squelch=grains(6,600,2,45,160,.8)
const ground:Readonly<Record<Kind,readonly [Shoe,Layer?]>>={
  asphalt:[[3843,1]],
  concrete:[[4300,1]],
  pavers:[[4000,1],grains(1,2200,3,8,20,.2)],
  gravel:[[3200,.6],grains(14,2600,1.2,18,130,.9)],
  stoneDust:[[2600,.6],grains(9,3400,1.2,12,110,.45)],
  dirt:[[1500,.8],grains(4,900,1.5,20,70,.25)],
  mud:[[900,.5],squelch],
  grass:[[5570,1],grains(6,4200,.8,25,120,.2)],
  litter:[[4000,.8],grains(10,3600,1,16,150,.5)],
  sand:[[1100,.5],grains(10,5200,1.2,9,140,.35)],
  wood:[[2400,.7],{tones:[118,236],decay:.14,gain:.9}],
  steel:[[5000,.8],{tones:[410,905,1580],decay:.32,gain:.35}],
  turf:[[3000,.8],grains(4,3000,.8,20,90,.15)],
  tile:[[5678,1]],
  carpet:[[1212,.62]],
  bed:[[3000,.5],grains(8,1800,1.2,20,120,.5)],
  // Condition weights bring these two in, so neither has a layer of its own.
  snow:[[1400,.35]],
  ice:[[5200,.7]]
}
const snow=grains(18,1500,2.5,22,190,.75),slush=grains(8,1000,1.2,35,150,.7)
const ice=grains(3,3800,3,10,60,.3),splash=grains(5,2400,.8,30,120,.5)
const overtones=[1,.3,.15]

const mix=(a:number,b:number,t:number)=>a*(1-t)+b*t
const blend=(a:Shoe,b:Shoe,t:number):Shoe=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
// Cold snow squeaks: 1500 Hz at -2 °C and warmer, 2200 Hz at -10 °C and colder.
const squeak=(celsius:number)=>mix(1500,2200,Math.min(1,Math.max(0,(-2-celsius)/8)))

export type Sound=Readonly<{at:number,hz:number,decay:number,gain:number,q?:number}>
export type Plan=Readonly<{soft:boolean,pace:number,low:number,gain:number,sounds:readonly Sound[]}>

// Every layer draws its numbers whatever its weight, in one fixed order, so
// a change of weather fades layers in and out without moving any grain.
export function plan(feel:Feel,seed:number,landing=false):Plan{
  const {kind,soft,cover,slush:melt,ice:glaze,wetness,celsius}=feel,rng=random(seed^0x9e3779b9),sounds:Sound[]=[]
  const bare=(1-cover)*(1-glaze)
  const near=(spread:number)=>1-spread+2*spread*rng()
  const add=(layer:Layer|undefined,share:number,centre?:number)=>{
    if(!layer)return
    const put=(s:Sound)=>{if(share>0)sounds.push({...s,gain:s.gain*share})}
    if('tones' in layer){
      const shift=near(.2),gain=layer.gain*near(.15)
      layer.tones.forEach((hz,i)=>put({at:0,hz:hz*shift,decay:layer.decay,gain:gain*overtones[i]}))
      return
    }
    // One grain to each equal part of the spread, so the first is never late.
    const n=Math.ceil(layer.grains*(landing?1.5:1))
    for(let i=0;i<n;i++)put({at:(i+rng())/n*layer.spread,hz:(centre??layer.hz)*near(.2),q:layer.q,decay:layer.decay,gain:layer.gain*near(.15)})
  }
  add(splash,kind==='carpet'?0:wetness*bare)
  add(ice,glaze)
  add(snow,(cover-melt)*(1-glaze),squeak(celsius))
  add(slush,melt*(1-glaze))
  const earth=kind==='dirt'||kind==='mud'
  const [shoe,own]=earth?[blend(ground.dirt[0],ground.mud[0],soft),ground.dirt[1]]:ground[kind]
  add(own,bare*(earth?1-soft:1))
  if(earth)add(squelch,bare*soft)
  const [low,gain]=blend(blend(shoe,ground.snow[0],cover),ground.ice[0],glaze)
  const cushioned=feel.soundSet==='soft'
  return {soft:cushioned,pace:cushioned?.91:kind==='asphalt'?.869:kind==='tile'?1.014:.966,low,gain,sounds}
}

// The layer as samples. Grains are noise through one band-pass filter and
// scaled to the level of a tone of the same gain. `decay` is the time a
// grain or a tone takes to fall by 60 dB.
export function layer(sounds:readonly Sound[],seed:number,rate:number){
  if(!sounds.length)return
  const out=new Float32Array(Math.ceil(rate*Math.max(...sounds.map(s=>s.at+s.decay)))+1),rng=random(seed)
  for(const {at,hz,decay,gain,q} of sounds){
    const w=2*Math.PI*Math.min(hz,.45*rate)/rate,n=Math.floor(decay*rate),from=Math.round(at*rate)
    const fall=10**(-3/n)
    if(q===undefined){
      // Two milliseconds of rise keep the knock from starting with a click.
      const rise=.002*rate
      for(let i=0,level=gain;i<n;i++,level*=fall)out[from+i]+=Math.min(1,i/rise)*level*Math.sin(w*i)
      continue
    }
    const alpha=Math.sin(w)/(2*q),a0=1+alpha,b=alpha/a0,a1=2*Math.cos(w)/a0,a2=(1-alpha)/a0
    // White noise of variance 1/3 leaves this filter with variance b/3.
    const even=Math.sqrt(1.5/b)
    let x1=0,x2=0,y1=0,y2=0
    // Start the filter before the grain, or its slow rise would eat the attack.
    for(let i=-Math.ceil(q*rate/hz),level=gain*even;i<n;i++){
      const x=2*rng()-1,y=b*(x-x2)+a1*y1-a2*y2
      x2=x1;x1=x;y2=y1;y1=y
      if(i<0)continue
      out[from+i]+=level*y
      level*=fall
    }
  }
  return out
}

export type Step=Readonly<{
  actor:'player',foot:'left'|'right',point:Readonly<{x:number,y:number,z:number}>,feel:Feel
  // `run` goes from 0 walking to 1 running. `weight` is 0 except on a landing.
  gait:'walk'|'run',run:number,landing:boolean,weight:number
  // Every random choice of this step starts from here, so it can be replayed.
  seed:number,time:number
}>
type World={at(contact:Contact):Feel,held():boolean,report(message:string,error:unknown):void}
const session=138

export function createSteps({at,held,report}:World){
  const listeners:{owner:string,fn:(step:Step)=>void}[]=[]
  let base=session,count=0
  return {
    onStep(owner:string,fn:(step:Step)=>void){
      if(typeof owner!=='string'||!owner.trim()||typeof fn!=='function')throw Error('Invalid step listener '+owner)
      const entry={owner,fn}
      listeners.push(entry)
      return ()=>{const i=listeners.indexOf(entry);if(i>=0)listeners.splice(i,1)}
    },
    // The game's own sound calls this once per footstep, whether it is on or
    // off. Undefined leaves the recorded shoe as it was without this item.
    strike({x,y,z,room,right,landing,weight,run,time}:Footfall):Strike|undefined{
      const feel=at({x,y,z,room}),seed=Math.imul(base,0x9e3779b1)+Math.imul(++count,0x85ebca6b)|0
      const step:Step=Object.freeze({actor:'player',foot:right?'right':'left',point:Object.freeze({x,y,z}),feel,
        gait:run>.5?'run':'walk',run,landing,weight,seed,time})
      for(const l of listeners.slice())try{l.fn(step)}catch(error){
        const i=listeners.indexOf(l)
        if(i>=0)listeners.splice(i,1)
        report('Removed step listener '+l.owner,error)
      }
      if(!held())return strike(step)
    },
    restart(seed=session){base=seed;count=0},
    stop(){listeners.length=0}
  }
}
export function strike({feel,seed,landing}:Pick<Step,'feel'|'seed'|'landing'>):Strike{
  const {sounds,...shoe}=plan(feel,seed,landing)
  return {...shoe,seed,layer:rate=>layer(sounds,seed,rate)}
}
export type Steps=ReturnType<typeof createSteps>
