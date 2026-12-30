import {createSkid} from '../ground-material-behaviour/skid.ts'
import {combine,dry} from '../ground-material-behaviour/feel.ts'
import type {Feel} from '../ground-material-behaviour/resolve.ts'

export type Patch='asphalt'|'paint'|'gravel'|'ice'|'wetIce'
export function fixture(name:Patch):Feel{
 const kind=name==='paint'?'asphalt':name==='wetIce'?'ice':name
 return {kind,...combine(kind,{...dry,wetness:+(name==='wetIce')}),source:'forced',part:name,ready:true,revision:0,code:null,normal:null}
}
export const approach=(x:number,y:number,d:number)=>x+Math.max(-d,Math.min(d,y-x))
export class Wheel {
 detector=createSkid()
 feel=fixture('asphalt')
 down=true
 grip=1
 fresh=true
 slip=0
 locked=false
 roll=0
 spin=0
 flat=false
 brake=true
 get skidding(){return this.detector.active}
 sample(feel:Feel){
  const target=Math.max(.05,feel.tyre*(this.flat?.5:1))
  this.grip=this.fresh||!this.down?target:approach(this.grip,target,4/120)
  this.fresh=false;this.down=true;this.feel=feel
 }
 get drag(){return Math.min(.2,this.feel.drag+(this.flat?.03:0))}
 force(long:number,side:number,speed:number,braking:boolean,rear:boolean,up:number){
  const cap=3.924*this.grip*up,n=Math.hypot(long,side),scale=n>cap?cap/n:1
  this.slip=n?Math.min(10,n/cap)*(braking?Math.min(1,Math.abs(speed)/.3):1):0
  const event=this.detector.step(this.slip)
  this.locked=rear&&braking&&this.skidding&&this.slip>=1
  return {long:long*scale,side:side*scale,event}
 }
 detach(){
  this.down=this.locked=false;this.slip=0
  return this.detector.step(undefined)
 }
 read(){
  return {down:this.down,kind:this.feel.kind,part:this.feel.part,grip:this.grip,slip:this.slip,
   skid:this.skidding,locked:this.locked,roll:this.roll,grit:this.down?this.feel.throws.grit:0}
 }
}
