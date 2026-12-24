import {random} from '../../geo.ts'
import type {Roll,Skid,TyreSounds} from '../../sound.ts'
import type {Feel} from './resolve.ts'
import type {Kind} from './kinds.ts'
import {clamp} from './feel.ts'
import {layer,type Sound} from './steps.ts'

// What a rolling or sliding tyre plays on each ground: how the tread noise of
// the game's own loop is filtered, how many grains it throws up per metre and
// what a skid sounds like. The numbers and their reasons are in
// design/specs/ground-material-behaviour.md. The grains and the squeal are
// made here, because the spec names no recording for them.
export type Name=Kind|'slush'
type Voice=readonly ['squeal'|'scrape'|'squelch'|'tear'|'hiss',number]
export type TyreRow=Readonly<{gain:number,low:number,perMetre:number,skid:Voice,share:number}>
const row=(gain:number,low:number,perMetre:number,skid:Voice,share=1):TyreRow=>Object.freeze({gain,low,perMetre,skid,share})
const gravel=row(1.4,520,12,['scrape',1800]),dirt=row(.9,420,2,['scrape',700])
const grass=row(.6,350,1,['tear',1200]),tile=row(.8,700,0,['squeal',1000])
export const rows:Readonly<Record<Name,TyreRow>>=Object.freeze({
  asphalt:row(1,731,0,['squeal',900]),concrete:row(1.15,900,0,['squeal',1050]),pavers:row(1.3,650,5,['squeal',800]),
  gravel,bed:gravel,stoneDust:row(1.1,600,6,['scrape',2200]),dirt,litter:dirt,mud:row(.8,300,3,['squelch',500]),
  grass,turf:grass,sand:row(.7,300,1,['hiss',2500]),wood:row(1.3,480,7,['squeal',600]),steel:row(1.4,1100,0,['squeal',1300]),
  tile,carpet:tile,snow:row(.7,380,4,['hiss',1400]),slush:row(1.1,1500,0,['hiss',2000]),ice:row(.5,600,0,['hiss',3200],.5)
})
// Width of the band of noise in each kind of slide that has no pitch.
const width={squeal:1,scrape:1.2,squelch:2,tear:.9,hiss:.7}

// One grain under a tyre. `even` grains come from joints at a fixed spacing,
// the others from loose stones that lie anywhere.
type Grain=Readonly<{hz:number,q?:number,decay:number,gain:number,even?:boolean}>
const stone:Grain={hz:2600,q:1.2,decay:.018,gain:.9},earth:Grain={hz:900,q:1.5,decay:.02,gain:.5}
const blade:Grain={hz:3600,q:.8,decay:.025,gain:.2}
const grains:Partial<Record<Name,Grain>>={
  pavers:{hz:1100,q:2,decay:.012,gain:.7,even:true},gravel:stone,bed:stone,stoneDust:{hz:3400,q:1.2,decay:.012,gain:.5},
  dirt:earth,litter:{hz:3600,q:1,decay:.016,gain:.5},mud:{hz:600,q:2,decay:.045,gain:.8},grass:blade,turf:blade,
  sand:{hz:5200,q:1.2,decay:.009,gain:.35},wood:{hz:118,decay:.05,gain:.5,even:true},snow:{hz:1500,q:2.5,decay:.022,gain:.6}
}
const takes=6
export function grain(name:string,take:number,rate:number){
  const g=grains[name as Name]
  if(!g)return
  const {hz,q,decay,gain}=g,rng=random(Math.imul(take+1,0x9e3779b1)),near=(n:number,by:number)=>n*(1-by+2*by*rng())
  const one:Sound={at:0,hz:near(hz,.2),q,decay,gain:near(gain,.15)}
  return layer(q===undefined?[one,{...one,hz:2*one.hz,gain:.4*one.gain}]:[one],take+1,rate)
}

// Two seconds of rubber letting go and catching again, pitched at 1000 Hz.
// Every part of it completes whole cycles, so the loop has no seam.
export const squealHz=1000
export function squeal(rate:number){
  const seconds=2,out=new Float32Array(rate*seconds),turn=2*Math.PI/seconds
  const wander:readonly (readonly [number,number])[]=[[3,14],[7,9],[19,6]],catches=[41,67]
  let sum=0
  for(let i=0;i<out.length;i++){
    const t=i/rate
    let phase=2*Math.PI*squealHz*t
    for(const [n,hz] of wander)phase-=hz*2*Math.PI/(turn*n)*Math.cos(turn*n*t)
    let v=0
    for(const [k,g] of [[1,1],[2,.42],[3,.2],[4,.09]])v+=g*Math.sin(k*phase)
    for(const n of catches)v*=1+.16*Math.sin(turn*n*t)
    out[i]=v;sum+=v*v
  }
  const even=.5/Math.sqrt(sum/out.length)
  return out.map(v=>v*even)
}

// What lies between this tyre and the ground, as shares that add up to one.
// Dry mud rolls as dirt does, and earth turns to mud as it softens.
export function shares({kind,soft,cover,slush,ice}:Pick<Feel,'kind'|'soft'|'cover'|'slush'|'ice'>):[Name,number][]{
  const bare=(1-cover)*(1-ice),earthy=kind==='dirt'||kind==='mud'
  const all:[Name,number][]=[['snow',(cover-slush)*(1-ice)],['slush',slush*(1-ice)],['ice',ice],
    ...(earthy?[['dirt',bare*(1-soft)],['mud',bare*soft]] as [Name,number][]:[[kind,bare]] as [Name,number][])]
  return all.filter(([,v])=>v>0)
}

export type Tyre=Readonly<{
  feel:Pick<Feel,'kind'|'soft'|'cover'|'slush'|'ice'|'wetness'>|null,down:boolean,slip:number,skidding:boolean
}>
const plain={kind:'asphalt',soft:0,cover:0,slush:0,ice:0,wetness:0} as const
const most=60
// A tyre that barely turns is silent. The spec's gains hold from here up.
const walking=2

// One sound for the four tyres of a car. A tyre in the air adds nothing, and
// one on ground we cannot name rolls as on dry road, as its grip does.
export function roll(tyres:readonly Tyre[],speed:number):Roll{
  const v=Math.abs(speed),parts=new Map<Name,number>(),slides=new Map<Name,number>()
  let low=0,gain=0,wet=0,down=0,slide=0
  const add=(to:Map<Name,number>,name:Name,n:number)=>to.set(name,(to.get(name)??0)+n)
  for(const t of tyres){
    if(!t.down)continue
    down++
    const feel=t.feel??plain,over=t.skidding?clamp((t.slip-1.2)/1.8):0
    let loud=0
    wet+=feel.wetness*(1-feel.cover)
    for(const [name,share] of shares(feel)){
      const r=rows[name]
      low+=share*r.low;gain+=share*r.gain
      loud+=share*r.share
      if(r.perMetre)add(parts,name,share*r.perMetre)
      if(t.skidding)add(slides,name,share*Math.max(over,1e-3))
    }
    slide=Math.max(slide,over*loud)
  }
  const n=tyres.length||1,rate=[...parts.values()].reduce((a,b)=>a+b,0)/n*v
  return {
    low:down?low/down:rows.asphalt.low,gain:gain/n*Math.min(1,v/walking),
    hiss:.8*wet/n*Math.min(1,(v/14)**2),
    grit:{rate:Math.min(most,rate),gain:rate>most?Math.min(2.5,Math.sqrt(rate/most)):1,
      kinds:[...parts].map(([name,share])=>({name,share:share*v/n/(rate||1),even:!!grains[name]?.even}))},
    skid:slides.size?skid(slides,slide):undefined
  }
}
function skid(slides:ReadonlyMap<Name,number>,gain:number):Skid{
  let tone=0,hz=0,noise=0,band=0,q=0
  for(const [name,n] of slides){
    const [voice,at]=rows[name].skid
    if(voice==='squeal'){tone+=n;hz+=n*at}
    else {noise+=n;band+=n*at;q+=n*width[voice]}
  }
  const all=tone+noise
  return {gain,tone:tone/all,hz:tone?hz/tone:squealHz,noise:noise/all,band:noise?band/noise:2000,q:noise?q/noise:1}
}

// What the game's sound asks for. A vehicle the solver does not roll keeps
// the loop it always had, and so does every vehicle while the layer is held.
export function createRolling({wheels,held}:{
  wheels(car:object):{tyres:readonly Tyre[]|undefined}|undefined,held():boolean
}){
  let test:{car:object,tyres:readonly Tyre[],speed:number}|undefined
  const sounds:TyreSounds=Object.freeze({
    read(car:object,speed:number){
      if(held())return
      if(test?.car===car)return roll(test.tyres,test.speed)
      const found=wheels(car)
      // A sleeping car has no wheels to report, and stands still.
      return found&&roll(found.tyres??[],found.tyres?speed:0)
    },
    grain,takes,squeal,squealHz
  })
  // The test control drives one car's tyres in place of the solver.
  return {sounds,drive(car?:object,tyres:readonly Tyre[]=[],speed=0){test=car&&{car,tyres,speed}}}
}
