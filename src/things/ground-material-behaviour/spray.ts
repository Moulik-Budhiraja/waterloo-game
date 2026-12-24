import {random} from '../../geo.ts'
import {clamp,throwNames,type Throw} from './feel.ts'
import type {Feel} from './resolve.ts'
import type {Launch} from './pool.ts'
import type {Spot} from './tyres.ts'
import {drift,looks,rows} from './throws.ts'

// What rolling and sliding tyres throw. The rates and speeds are in
// design/specs/ground-material-behaviour.md.
export type Tyre=Readonly<{feel:Feel|null,down:boolean,slipSpeed:number,spot:Readonly<Spot>}>
// `rear` is the number of the first rear tyre. Only rear tyres raise clouds.
export type Rolling=Readonly<{key:object,tyres:readonly Tyre[],rear:number}>
type World={
  launch(list:readonly Launch[]):void,held():boolean
  // Whether the camera could see what is thrown here.
  seen(x:number,y:number,z:number):boolean
  air(point:{x:number,y:number,z:number}):readonly [number,number]|undefined
}
const names=throwNames.length,trail=.2
// Cars at full rate that the pool has room for. A car that only cruises counts
// for the part of that rate it throws, or a street of distant traffic would
// leave nothing to the car beside the player.
const room=4
const speed=(v:number,slip:number)=>Math.min(.35*Math.max(v,slip),7)
const low=15*Math.PI/180,high=45*Math.PI/180
// Half the angle behind a tyre that it throws over, and half its width.
const fan=.6,width=.09
// Seconds of the tyre's track that a cloud may lift from.
const ragged=.07
// Below this pace the way a tyre points says more than the way it creeps.
const crawl=.5

// How hard a tyre works the ground, from 0 to 1.
export const effort=(v:number,slipSpeed:number)=>
  clamp(.3*clamp((v-4)/10)+.7*clamp((slipSpeed-1)/6))

type Wheel={
  // What still leaves the tyre, what it last picked up, and from where.
  level:Float64Array,peak:Float64Array,from:(Feel|undefined)[]
  // Parts of a speck not yet thrown.
  owed:Float64Array,q:number,v:number
}
type Rig={wheels:Wheel[],rng:()=>number,at:number}

export function createSpray({launch,held,seen,air}:World){
  const rigs=new Map<object,Rig>()
  let turn=0,count=0
  function rig(key:object,n:number){
    let r=rigs.get(key)
    if(!r){
      const rng=random(Math.imul(++count,0x9e3779b1))
      // Tyres start out of step, so they never throw in one beat.
      rigs.set(key,r={rng,at:0,wheels:Array.from({length:n},()=>({level:new Float64Array(names),peak:new Float64Array(names),
        from:Array(names),owed:Float64Array.from({length:2*names},rng),q:0,v:0}))})
    }
    return r
  }
  // A tyre that leaves loose ground sheds what it holds over 0.2 s. True while
  // anything leaves it.
  function wear(w:Wheel,{feel,down,slipSpeed,spot}:Tyre,dt:number,forced?:number){
    w.v=Math.hypot(spot.u,spot.w)
    w.q=down&&feel?forced??effort(w.v,slipSpeed):0
    if(!feel||!down){w.level.fill(0);return false}
    let any=false
    for(let i=0;i<names;i++){
      const now=feel.throws[throwNames[i]]
      const left=w.level[i]?w.level[i]-w.peak[i]*dt/trail:0
      if(now>=left){w.level[i]=w.peak[i]=now;w.from[i]=feel}else w.level[i]=left
      any||=w.level[i]>0
    }
    return any&&w.q>0
  }
  function toss({tyres,rear}:Rolling,r:Rig,share:number,dt:number,list:Launch[]){
    let wind:readonly [number,number]|undefined,asked=false
    for(const [n,w] of r.wheels.entries()){
      if(!w.q)continue
      const {spot,slipSpeed}=tyres[n],{rng}=r
      let back=[-spot.u,-spot.w],pace=w.v
      if(pace<crawl){
        const a=tyres[0].spot,b=tyres[rear].spot
        back=[b.x-a.x,b.z-a.z];pace=Math.hypot(...back)||1
      }
      const [e,s]=[back[0]/pace,back[1]/pace],fast=speed(w.v,slipSpeed)
      const support={at:[spot.x,spot.y,spot.z],east:spot.east,south:spot.south} as const
      const send=(from:Throw,feel:Feel,cloud:boolean,size:readonly [number,number])=>{
        const angle=(2*rng()-1)*fan,c=Math.cos(angle),d=Math.sin(angle),pitch=low+(high-low)*rng(),side=(2*rng()-1)*width
        const go=fast*(cloud?.5:1),flat=go*Math.cos(pitch),u=e*c-s*d,v=s*c+e*d
        // Spread along the way the tyre came since the last frame. Clouds are
        // few, and would otherwise hang behind a car like beads on a string.
        const late=rng()*(cloud?Math.max(dt,ragged):dt),dx=.12*e-side*s-spot.u*late,dz=.12*s+side*e-spot.w*late
        const seen=looks(from,cloud,feel,size,rng),rise=spot.east*dx+spot.south*dz
        if(cloud&&!asked){asked=true;wind=drift(air(spot))}
        list.push({from,lane:'tyres',puff:cloud,at:[spot.x+dx,spot.y+rise+(cloud?0:seen.size[0]/2+.005),spot.z+dz],
          support,velocity:[flat*u,cloud?0:go*Math.sin(pitch),flat*v],...seen,turn:2*Math.PI*rng(),wind:cloud?wind:undefined})
      }
      for(let i=0;i<names;i++){
        const from=throwNames[i],row=rows[from],amount=w.level[i]*w.q*share*dt
        if(!amount||row.puff&&n<rear)continue
        const feel=w.from[i]!
        for(w.owed[i]+=amount*row.rate;w.owed[i]>=1;w.owed[i]--)send(from,feel,!!row.puff,row.size)
        // Dry snow hangs as one cloud for every five flecks, as from a foot.
        if(from!=='powder'||n<rear)continue
        for(w.owed[names+i]+=amount*row.rate/rows.powder.step;w.owed[names+i]>=1;w.owed[names+i]--)send(from,feel,true,rows.dust.size)
      }
    }
  }
  return {
    // One frame. `first` is the player's own vehicle, which always counts.
    // `forced` sets the effort of every tyre, for a test.
    step(list:Iterable<Rolling>,dt:number,first?:object,forced?:number){
      if(!(dt>0))return
      turn++
      const busy:[Rolling,Rig][]=[]
      for(const one of list){
        const r=rig(one.key,one.tyres.length)
        r.at=turn
        let any=false
        for(const [i,w] of r.wheels.entries())any=wear(w,one.tyres[i],dt,forced)||any
        if(!any)continue
        const {x,y,z}=(one.tyres.find(t=>t.down)??one.tyres[0]).spot
        if(one.key===first||seen(x,y,z))busy.push([one,r])
      }
      for(const [key,r] of rigs)if(r.at!==turn)rigs.delete(key)
      if(!busy.length||held())return
      let load=0
      for(const [,{wheels}] of busy)for(const w of wheels)load+=w.q/room
      const out:Launch[]=[]
      for(const [one,r] of busy)toss(one,r,Math.min(1,room/load),dt,out)
      if(out.length)launch(out)
      return busy.length
    },
    forget(){rigs.clear()}
  }
}
