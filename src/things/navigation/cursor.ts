import {distance,point,type Pose} from './search.ts'

// Offscreen owners report cumulative progress. Transferring authority does not replay a stop.
export class Cursor {
 private owner:string
 private revision=1
 private time=0
 private metres=0
 private duration:number
 private length:number
 private pose:Pose
 constructor(owner:string,start:Pose,length:number,duration:number){
  if(!owner||![length,duration].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid cursor')
  this.owner=owner;this.pose={...start};this.duration=duration;this.length=length
 }
 current(){return {owner:this.owner,revision:this.revision,pose:{...this.pose},metres:this.metres,time:this.time,remaining:this.duration-this.time}}
 transfer(owner:string,revision:number,next:string){
  if(!next||owner!==this.owner||revision!==this.revision)return false
  this.owner=next;this.revision++;return true
 }
 advance(owner:string,revision:number,pose:Pose,metres:number,time:number){
  if(owner!==this.owner||revision!==this.revision||!(time>this.time&&time<=this.duration&&metres>=this.metres&&metres<=this.length)||
   !pose.support||!(distance(point(this.pose),point(pose))<=metres-this.metres+.001))return false
  this.pose={...pose};this.time=time;this.metres=metres;return true
 }
}
