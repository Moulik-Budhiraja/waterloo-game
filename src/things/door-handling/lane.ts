import {local} from '../../geo.ts'
import type {Site,Volume} from './hinge.ts'
import {overlaps,type Signal} from './operator.ts'

export const gap=1.169
export type Credential='valid'|'expired'|'revoked'|'unrecognised'|'missing'
export type Access=(actor:string,key:string)=>Credential
export const laneKey=(index:number)=>JSON.stringify(['waterloo-walk','Waterloo','SLC','PAC',1,'east','desk',index,'strap'])
export class Lane {
  readonly at:Site
  readonly key:string
  private signal:Signal
  private access:Access
  private approach=new Map<string,{side:number,v:number,leaving:boolean}>()
  private until=0
  private opening=false
  grants=new Map<string,number>()
  revision=1
  q=0
  lamp:'green'|'red'|'idle'|'dark'='idle'
  power=true
  motion='seated'
  constructor(at:Site,index:number,access:Access,signal:Signal){
    this.at=at;this.key=laneKey(index);this.access=access;this.signal=signal
  }
  get span(){return gap*(1-this.q)}
  read(){
    return {key:this.key,q:this.q,revision:this.revision,span:this.span,power:this.power,lamp:this.lamp,
      motion:this.motion,grants:[...this.grants],at:this.at}
  }
  supply(on:boolean){
    if(on===this.power)return
    this.power=on;this.grants.clear();this.opening=false;this.revision++
    this.lamp=on?'idle':'dark';this.motion='stopped'
  }
  answer(actor:string,time:number,credential:Credential){
    const reason=!this.power?'Offline':credential==='missing'?'No WatCard':credential!=='valid'?'Access denied':undefined
    if(this.power&&credential!=='missing'){
      this.lamp=reason?'red':'green';this.until=time+.5
      if(!reason){this.grants.set(actor,time+5);this.opening=true}
      this.revision++
      this.signal('sound',{actor,sound:reason?'denied':'admitted',hz:reason?220:880,pulses:reason?2:1})
    }
    return reason
  }
  step(time:number,dt:number,bodies:Volume[],obstacle=false){
    let protect=obstacle,exit=false
    for(const [id,until] of this.grants){
      const p=bodies.find(b=>b.id===id)
      if(!p||until<=time+1e-9||Math.abs(p.y-this.at.y)>.30||
        Math.hypot(p.x-this.at.x,p.z-this.at.z)>2||this.access(id,this.key)!=='valid'){
        this.grants.delete(id);this.revision++
        if(!this.grants.size)this.opening=false
        this.signal('expired',{actor:id})
      }
    }
    for(const id of this.approach.keys())if(!bodies.some(b=>b.id===id))this.approach.delete(id)
    for(const p of bodies){
      if(overlaps(this.at,p,gap,2.1,.42))protect=true
      const [u,v]=local(0,0,-this.at.yaw,p.x-this.at.x,p.z-this.at.z)
      if(Math.abs(p.y-this.at.y)>.30||Math.abs(u)>gap/2||Math.abs(v)>2||p.eligible===false){
        this.approach.delete(p.id);continue
      }
      const previous=this.approach.get(p.id)
      if(Math.abs(v)>=p.r-1e-9){
        const side=Math.sign(v)
        const crossed=previous&&previous.side!==side
        if(crossed){
          const admitted=previous.side<0||this.grants.delete(p.id)
          this.revision++
          this.signal('crossed',{actor:p.id,side:previous.side,admitted})
        }
        // Someone who just entered must not trigger the exit sensor
        // while walking away from it. Turning back is a new approach.
        const leaving=side<0&&!crossed&&(!previous||previous.leaving||v>previous.v+1e-6)
        this.approach.set(p.id,{side,v,leaving})
      }
      if(v<0&&v>=-1.2&&this.approach.get(p.id)?.leaving)exit=true
    }
    if(!this.power)return false
    if(this.lamp!=='idle'&&time>=this.until-1e-9){this.lamp='idle';this.revision++}
    if(exit||this.grants.size||(protect&&this.motion==='closing'))this.opening=true
    const prev=this.q
    if(this.opening){
      this.q+=dt/.35
      this.motion='opening'
      if(this.q>=1-1e-9){this.q=1;this.opening=false;this.motion='open'}
    }else if(!protect&&this.q>0){
      this.q-=dt/.70
      this.motion='closing'
      if(this.q<1e-9){this.q=0;this.motion='seated'}
    }
    if(this.q===prev)return false
    this.revision++
    if(this.q===1||!this.q)this.signal(this.q?'open':'seated')
    return true
  }
}
