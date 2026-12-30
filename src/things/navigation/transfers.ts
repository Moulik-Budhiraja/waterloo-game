import {point,distance,type Pose} from './search.ts'

// The transport owner alone confirms arrival. Each handoff retires its token.
export class Calls {
 private revision=1
 private index=0
 private tick=-1
 private boarded=false
 private failed=false
 private readonly stops:readonly Pose[]
 readonly vehicle:string
 private owner:string
 constructor(stops:readonly Pose[],vehicle:string,owner:string){
  this.vehicle=vehicle;this.owner=owner
  if(!vehicle||!owner||!stops.length||stops.some(p=>!p.support||!point(p).every(Number.isFinite)))throw Error('Invalid calls')
  this.stops=structuredClone(stops)
 }
 current(){
  const last=this.stops[this.index-1],next=this.stops[this.index]
  return {owner:this.owner,revision:this.revision,vehicle:this.vehicle,index:this.index,boarded:this.boarded,
   last:last&&{...last},next:next&&{...next},failed:this.failed,done:this.index===this.stops.length}
 }
 handoff(owner:string,revision:number){
  if(!owner||revision!==this.revision||this.failed)return false
  this.revision++;this.owner=owner;return true
 }
 confirm(owner:string,revision:number,tick:number,index:number,pose:Pose,grant:'board'|'arrive'|'missed'){
  const stop=this.stops[index]
  if(owner!==this.owner||revision!==this.revision||!Number.isFinite(tick)||tick<=this.tick||this.failed||!stop||index!==this.index)return false
  if(grant==='missed')this.failed=true
  else if(grant==='board'){
   if(this.boarded)return false
   this.boarded=true
  }else{
   if(!this.boarded||pose.support!==stop.support||!(distance(point(pose),point(stop))<=.001))return false
   this.index++
  }
  this.tick=tick;return true
 }
}
