import type {Throw} from './feel.ts'

// The one store of thrown material for the whole game. Small specks fly and
// fall, soft puffs spread and slow. Nothing here draws or picks a number, so
// the same launches at the same times always give the same positions.
export const capacity=Object.freeze({specks:512,puffs:128})
// The first entries belong to the player's feet, so no car can use them up.
export const reserved=Object.freeze({specks:48,puffs:8})
export type Lane='feet'|'tyres'
export type Vec=readonly [x:number,y:number,z:number]
// The support under a launch: a point on it, and its rise per metre east and
// south. A speck never goes below it.
export type Support=Readonly<{at:Vec,east:number,south:number}>
export type Launch=Readonly<{
  from:Throw,lane:Lane,puff:boolean,at:Vec,velocity:Vec,support:Support
  // Metres across at the start and at the end of its life.
  size:readonly [number,number],life:number
  // Linear colour, and the opacity it starts with. `sky` takes the colour of
  // the sky instead.
  colour:Vec,opacity:number,sky?:boolean
  shape:number,turn:number
  // Air speed east and south, already scaled for how well a puff follows it.
  wind?:readonly [number,number]
}>
type Entry=Launch&{born:number,hit:number}
export type Flying=Readonly<{from:Throw,lane:Lane,puff:boolean,born:number,age:number,x:number,y:number,z:number,size:number,opacity:number,floor:number}>
export const gravity=9.81
// How fast the air stops a puff, per second.
const drag=4,lift=.12

const level=({at,east,south}:Support,x:number,z:number)=>at[1]+east*(x-at[0])+south*(z-at[2])

// Seconds until a speck meets its support, found once at launch.
export function landing({at:[x,y,z],velocity:[u,v,w],support,size}:Pick<Launch,'at'|'velocity'|'support'|'size'>){
  const rise=v-support.east*u-support.south*w,over=Math.max(0,y-level(support,x,z)-size[0]/2)
  return (rise+Math.sqrt(rise*rise+2*gravity*over))/gravity
}

export type Drawn={x:number,y:number,z:number,size:number,opacity:number,floor:number}
// Where an entry is and how it looks at this age.
export function place(e:Launch&{hit:number},age:number,out:Drawn){
  const {at:[x,y,z],velocity:[u,v,w],support,size}=e,t=Math.min(1,age/e.life)
  if(e.puff){
    const slowed=(1-Math.exp(-drag*age))/drag,[east,south]=e.wind??[0,0]
    out.x=x+u*slowed+east*age;out.z=z+w*slowed+south*age
    out.floor=level(support,out.x,out.z)
    out.size=size[0]+(size[1]-size[0])*(1-(1-t)**2)
    out.y=out.floor+.35*out.size+(y-level(support,x,z))+lift*slowed
    out.opacity=e.opacity*(1-t)
    return out
  }
  // It lies where it fell for what is left of its life.
  const fly=Math.min(age,e.hit)
  out.x=x+u*fly;out.z=z+w*fly
  out.floor=level(support,out.x,out.z)
  out.size=size[0]
  out.y=Math.max(out.floor+size[0]/2,y+v*fly-gravity/2*fly*fly)
  out.opacity=e.opacity*Math.min(1,(1-t)/.3)
  return out
}

export function createPool(){
  const bank=(size:number,feet:number)=>({size,feet,list:Array<Entry|undefined>(size),next:{feet:0,tyres:feet}})
  const specks=bank(capacity.specks,reserved.specks),puffs=bank(capacity.puffs,reserved.puffs)
  let clock=0,end=-Infinity
  const over=(e:Entry|undefined,now:number)=>!e||now-e.born>=e.life
  // A free entry, or the oldest of the lane when none is free.
  function slot({size,feet,list,next}:typeof specks,lane:Lane,now:number){
    const from=lane==='feet'?0:feet,n=(lane==='feet'?feet:size)-from
    let oldest=next[lane]
    for(let k=0;k<n;k++){
      const i=from+(next[lane]-from+k)%n
      if(over(list[i],now)){oldest=i;break}
      if(list[i]!.born<list[oldest]!.born)oldest=i
    }
    next[lane]=from+(oldest-from+1)%n
    return oldest
  }
  function clear(){
    for(const b of [specks,puffs]){b.list.fill(undefined);b.next.feet=0;b.next.tyres=b.feet}
    end=-Infinity
  }
  return {
    launch(list:readonly Launch[],now:number){
      if(now<clock)clear()
      clock=now
      for(const l of list){
        const b=l.puff?puffs:specks
        b.list[slot(b,l.lane,now)]={...l,born:now,hit:l.puff?l.life:landing(l)}
        end=Math.max(end,now+l.life)
      }
    },
    // Moves the clock. A clock that runs back belongs to another scene.
    advance(now:number){if(now<clock)clear();clock=now},
    // False once the last entry is gone, so an idle frame costs nothing.
    get busy(){return clock<end},
    each(puff:boolean,fn:(e:Entry,age:number)=>void){
      if(clock>=end)return
      for(const e of (puff?puffs:specks).list)if(e&&!over(e,clock))fn(e,clock-e.born)
    },
    // Everything in the air or lying about now. For tests and the QA control.
    flying():Flying[]{
      const all:Flying[]=[],out:Drawn={x:0,y:0,z:0,size:0,opacity:0,floor:0}
      for(const puff of [false,true])this.each(puff,(e,age)=>all.push({from:e.from,lane:e.lane,puff,born:e.born,age,...place(e,age,out)}))
      return all
    },
    clear
  }
}
export type Pool=ReturnType<typeof createPool>
