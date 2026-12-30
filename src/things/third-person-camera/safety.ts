import {Vector3} from 'three'
import type {Physics} from '../../physics.ts'
import {Recovery} from './framing.ts'

export type Request={
  anchor:Vector3,head:Vector3,pivot:Vector3,eye:Vector3,direction:Vector3,
  side:number,distance:number,aspect:number,field:number,near:number,
  dt:number,snap:boolean,observer:string,target:string,mode:string
}
export type Result={eye:Vector3,distance:number,side:number,reason:string,visible:boolean}

export class Safety {
  recovery=new Recovery()
  previous?:Vector3
  private corners:Vector3[]=[]
  resolver?:(request:Request,max:number)=>Result
  resolve(q:Request,physics:Physics,max:number):Result{
    if(this.resolver){
      const result=this.resolver(q,max)
      this.previous=result.eye
      return result
    }
    const {direction:f,anchor,head,near,aspect}=q
    const right=new Vector3(-f.z,0,f.x).normalize(),up=right.clone().cross(f)
    const tan=Math.tan(q.field*Math.PI/360)
    const delta=new Vector3()
    function clearance(a:Vector3,b:Vector3,solid=true){
      delta.subVectors(b,a)
      const len=delta.length()
      if(len<1e-7)return 1
      const hit=physics.viewCast?.(a.x,a.y,a.z,b.x,b.y,b.z)??1
      const limit=solid?physics.cameraLimit(a.x,a.y,a.z,delta.x/len,delta.y/len,delta.z/len,len):len
      return Math.max(0,Math.min(limit/len,hit<1?hit-.025/len:1))
    }
    const pivot=q.pivot.clone().lerpVectors(anchor,q.pivot,clearance(anchor,q.pivot))
    const requested=pivot.clone().addScaledVector(f,-q.distance).addScaledVector(right,q.side)
    const cap=Math.min(max,q.distance*clearance(anchor,requested))
    let d=this.recovery.update(q.dt,q.distance,cap,q.snap)
    const previous=q.snap?undefined:this.previous
    const eye=new Vector3(),corner=new Vector3(),probe=new Vector3()
    const corners=Array.from({length:4},()=>new Vector3())
    const safe=()=>{
      if(clearance(anchor,eye)<.99999)return false
      if(previous&&clearance(previous,eye,false)<.99999)return false
      let index=0
      for(const x of [-1,1])for(const y of [-1,1]){
        corner.copy(eye).addScaledVector(f,near).addScaledVector(right,x*near*tan*aspect).addScaledVector(up,y*near*tan)
        if(clearance(anchor,corner,false)<.99999||clearance(eye,corner,false)<.99999)return false
        const old=this.corners[index]
        if(previous&&old&&clearance(old,corner,false)<.99999)return false
        corners[index++].copy(corner)
      }
      return true
    }
    function framed(){
      const v=delta.subVectors(head,eye),z=v.dot(f),x=Math.abs(v.dot(right)),y=Math.abs(v.dot(up))
      const w=.9*z*tan*aspect,h=.9*z*tan
      if(z<=near||x>w||y>h||Math.hypot(x,y)<Math.max(.14,.08*z*tan))return false
      if(clearance(head,eye,false)<.99999)return false
      let seen=0
      for(const axis of [right,up])for(const sign of [-1,1]){
        probe.copy(head).addScaledVector(axis,.075*sign)
        delta.subVectors(probe,eye)
        if(Math.abs(delta.dot(right))<=w&&Math.abs(delta.dot(up))<=h&&clearance(probe,eye,false)>=.99999)seen++
      }
      return seen>=3
    }
    const sign=Math.sign(q.side)||1
    const done=(side:number,reason:string,visible=true)=>{
      this.corners=corners
      this.previous=eye
      return {eye,side,distance:d,reason,visible}
    }
    for(let i=0;i<22&&d>.11;i++,d*=d<.32?.96:.8){
      eye.lerpVectors(anchor,pivot,d/q.distance).addScaledVector(f,-d).addScaledVector(right,q.side)
      if(framed()&&safe())return done(q.side,d<q.distance-1e-6?'restricted':'clear')
      for(const side of [.15*sign,-.15*sign,.141*sign,-.141*sign,.13*sign,-.13*sign,0])for(const lift of [0,.18*d*tan,.055,.073,.16]){
        eye.copy(head).addScaledVector(f,-d).addScaledVector(right,side).addScaledVector(up,lift)
        if(framed()&&safe())return done(side,'head')
      }
    }
    eye.copy(anchor)
    d=0
    return done(0,'eye',false)
  }
}
