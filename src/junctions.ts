import {Grid} from './geo.ts'
import type {Driver,Lane} from './traffic.ts'

type Sweep={x:number,z:number,u:number,v:number,lane:Lane,s:number}
type Arm={road:Lane,min:number,max:number}
type Crossing={a:Arm,b:Arm}
const step=1.226
function overlap(a:Sweep,b:Sweep){
  const x=b.x-a.x,z=b.z-a.z
  if(x*x+z*z>36)return false
  const dot=Math.abs(a.u*b.u+a.v*b.v),cross=Math.abs(a.u*b.v-b.u*a.v)
  // Include a small sweep allowance, especially while turning.
  const length=2.558*(1+dot)+cross*1.026,width=1.026*(1+dot)+cross*2.558
  return Math.abs(x*a.u+z*a.v)<length&&Math.abs(x*b.u+z*b.v)<length&&
    Math.abs(x*a.v-z*a.u)<width&&Math.abs(x*b.v-z*b.u)<width
}
export function junctions(lanes:Lane[]){
  const map=new Grid<Sweep>(7),zones:Crossing[]=[]
  for(const road of lanes){
    const added:Sweep[]=[]
    for(let s=0;s<road.length+step;s+=step){
      const at=Math.min(s,road.length)
      const [x,z]=road.at(at),a=road.headings[road.find(at)]
      const p={x,z,u:-Math.sin(a),v:-Math.cos(a),s:at,lane:road}
      for(const q of map.at(x,z)||[]){
        if(!overlap(p,q))continue
        const zone=zones.find(c=>c.a.road===road&&c.b.road===q.lane&&at<c.a.max+4&&q.s>=c.b.min-5&&q.s<=c.b.max+5)
        if(zone){
          zone.a.max=at;zone.b.min=Math.min(zone.b.min,q.s);zone.b.max=Math.max(zone.b.max,q.s)
        }else zones.push({a:{road,min:at,max:at},b:{road:q.lane,min:q.s,max:q.s}})
      }
      added.push(p)
    }
    for(const p of added)map.add(p,p.x,p.z,5.68)
  }
  for(const z of zones)for(const arm of [z.a,z.b]){
    arm.min=Math.max(0,arm.min-step)
    arm.max=Math.min(arm.road.length,arm.max+step)
  }
  // Reserve the complete box at once. A vehicle must never enter the
  // first lane of a junction and wait there for clearance across the next.
  const all=zones.flatMap(z=>[z.a,z.b])
  for(const road of lanes){
    const ranges=all.filter(a=>a.road===road).sort((a,b)=>a.min-b.min)
    for(let i=0;i<ranges.length;){
      let j=i+1,to=ranges[i].max
      while(j<ranges.length&&ranges[j].min<to+11.2)to=Math.max(to,ranges[j++].max)
      for(let k=i;k<j;k++){
        ranges[k].min=ranges[i].min
        ranges[k].max=to
      }
      i=j
    }
  }
  return zones
}
type Approach={d:Driver,entry:number,exit:number,lanes:Lane[],rank:number}
type Hub={arms:Arm[],granted:Set<number>,pairs:Map<Lane,Set<Lane>>}
function groups(zones:Crossing[]){
  const groups:Hub[]=[]
  const same=(a:Arm,b:Arm)=>a.road===b.road&&a.min===b.min
  for(const z of zones){
    const found=groups.filter(g=>g.arms.some(p=>same(p,z.a)||same(p,z.b)))
    const hub:Hub=found[0]||{arms:[],granted:new Set,pairs:new Map}
    if(!found.length)groups.push(hub)
    for(const other of found.slice(1)){
      for(const p of other.arms)if(!hub.arms.some(a=>same(a,p)))hub.arms.push(p)
      groups.splice(groups.indexOf(other),1)
    }
    for(const arm of [z.a,z.b])if(!hub.arms.some(p=>same(p,arm)))hub.arms.push(arm)
  }
  for(const hub of groups){
    for(const p of hub.arms)hub.pairs.set(p.road,new Set([p.road]))
    for(const {a,b} of zones)if(hub.arms.some(p=>same(p,a))){
      hub.pairs.get(a.road)!.add(b.road);hub.pairs.get(b.road)!.add(a.road)
    }
  }
  return groups
}

function queue(hub:Hub){
  const incoming:Approach[]=[]
  for(const arm of hub.arms){
    for(const d of arm.road.ordered){
      const turn=d.turn
      if(d.s<arm.min-42||d.s>arm.max+.59||turn&&turn.at<arm.min-.018)continue
      const lanes=[arm.road]
      let entry=arm.min-d.s,exit=arm.max-d.s
      if(turn&&turn.at<=arm.max+.24){
        const arm2=hub.arms.find(z=>z.road.index===turn.to&&z.min<=turn.enter+.3&&z.max>=turn.enter-.3)
        if(arm2){
          lanes.push(arm2.road)
          exit=turn.at-d.s+arm2.max-turn.enter
        }else exit=turn.at-d.s
      }
      const committed=entry<=.083||hub.granted.has(d.id)
      if(!committed&&d.limit<entry+.08)continue
      // Do not enter just to wait for a red signal farther across this
      // junction. Keep the yield line clear when the downstream lane is full.
      if(!committed&&d.limit<exit-.17&&d.limit<d.forward-.0001){
        d.limit=Math.min(d.limit,Math.max(0,entry-.49))
        continue
      }
      const eta=entry/Math.max(2.3,d.velocity)
      const rank=committed?entry-150:eta-.035*d.velocity+.157*d.priority
      incoming.push({d,entry,exit,lanes,rank})
    }
  }
  return incoming
}

export class Crossings {
  overlaps:Crossing[]
  hubs:Hub[]
  constructor(lanes:Lane[]){
    this.overlaps=junctions(lanes)
    this.hubs=groups(this.overlaps)
  }
  reserve(){
    for(const j of this.hubs){
      const incoming=queue(j).sort((a,b)=>a.rank-b.rank)
      const issued:Approach[]=[]
      j.granted.clear()
      for(const v of incoming){
        const {d,entry,lanes}=v
        const other=issued.find(u=>u.d.lane!==d.lane&&lanes.some(first=>
          u.lanes.some(second=>j.pairs.get(first)?.has(second))))
        if(other&&entry>0){
          d.limit=Math.min(d.limit,Math.max(0,entry-.92))
          continue
        }
        issued.push(v)
        if(entry<.103||d.velocity>.6&&entry<d.velocity*.54)j.granted.add(d.id)
      }
    }
  }
}
