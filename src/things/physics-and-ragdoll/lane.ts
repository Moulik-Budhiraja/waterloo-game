import {clamp,smooth,wrap} from '../../geo.ts'
import type {Driver,Traffic} from '../../traffic.ts'

// Look ahead along the authored path, but steer from the *actual* axle.
// The lane cursor is a projection of travel, never an assignment to x/z.
export function steer(d:Driver,traffic:Traffic){
  if(d.stunned||d.velocity<.05)return 0
  const look=clamp(2+d.velocity*.62,3,12)
  const t=d.turn,s=d.s+look
  const transfer=t&&s>t.at
  const lane=transfer?traffic.lanes[t.to]:d.lane
  let [x,z]=lane.at(transfer?t.enter+s-t.at:s)
  const offset=shift(d,look),angle=lane.headings[lane.find(transfer?t.enter+s-t.at:s)]
  x+=Math.cos(angle)*offset;z-=Math.sin(angle)*offset
  const error=wrap(Math.atan2(d.x-x,d.z-z)-d.a)
  return clamp(2*error*d.velocity/look,-1.3,1.3)
}
function shift(d:Driver,travel:number){
  if(!d.change)return d.offset??0
  const {from,to,length}=d.change
  return from+(to-from)*smooth(0,length,d.change.travel+travel)
}
export function progress(d:Driver,traffic:Traffic,dx:number,dz:number){
  const l=d.lane,t=d.turn,angle=l.headings[d.segment]
  const advance=-Math.sin(angle)*dx-Math.cos(angle)*dz
  d.s=Math.max(0,d.s+advance)
  const goal=d.pass?.side??0
  if((d.change?.to??d.offset??0)!==goal)d.change={from:d.offset??0,to:goal,travel:0,length:11}
  if(d.change){
    d.change.travel=clamp(d.change.travel+advance,0,d.change.length)
    d.offset=shift(d,0)
    if(d.change.travel>=d.change.length)d.change=undefined
  }
  if(t&&d.s>=t.at){
    d.lane=traffic.lanes[t.to];d.s=d.s-t.at+t.enter
    d.turn=traffic.guidance.has(d)?undefined:traffic.choose(d.lane,d.s)
    d.lastStop=-1;d.wait=0;traffic.transfers++
  }else if(d.s>=l.length)return false
  d.segment=d.lane.find(d.s)
  return true
}
