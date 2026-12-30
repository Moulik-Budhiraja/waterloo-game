import {authored} from '../traversal-markup/authored.ts'

export const rungs=Array.from({length:9},(_,j)=>(j+1)*.3)
export type Intent={forward:number,run:boolean,jump:boolean,interact?:boolean}
type Event={name:string,time:number,height:number,revision:number,part:number|null}
const epsilon=1e-8
export class Run {
  time=0
  h=0
  v=.4
  speed=0
  phase:'free'|'mount'|'attached'|'exit'|'fall'='free'
  age=0
  revision=1
  missing=new Set<number>()
  locked=false
  hatch=false
  fraction=0
  target=1
  operation:'idle'|'grip'|'sweep'|'recover'='idle'
  remaining=0
  obstruction:number|null=null
  blocked=false
  landingBlocked=false
  armed=true
  tapped=false
  rattled=false
  sliding=false
  catchTime=0
  events:Event[]=[]
  notify?:(event:Event)=>void
  get input(){return {kind:'ladder' as const,width:.5,rungs,top:3,missing:[...this.missing]}}
  get graph(){return authored(this.input)}
  get occupied(){return this.phase!=='free'&&this.phase!=='fall'}
  get bearing(){return this.fraction===0&&this.operation!=='sweep'}
  emit(name:string,part:number|null=null){
    const event={name,time:this.time,height:this.h,revision:this.revision,part}
    this.events.push(event)
    this.notify?.(event)
  }
  above(){this.h=3;this.v=-.5}
  damage(i:number,removed=true){
    if(!Number.isInteger(i)||i<0||i>=rungs.length||this.missing.has(i)===removed)return
    if(removed)this.missing.add(i)
    else this.missing.delete(i)
    this.revision++
    this.emit('changed',i)
    if(removed&&this.occupied&&Math.abs(this.h-rungs[i])<epsilon){
      const next=this.graph.rung!.filter(r=>Math.abs(r.y-this.h)<=.3+epsilon)
      if(!next.length)this.detach()
      else this.h=next[0].y
    }
  }
  scrape(value:boolean){
    if(value!==this.sliding){this.sliding=value;this.emit(value?'scrape':'stop')}
  }
  detach(){
    if(!this.occupied)return
    this.scrape(false)
    this.operation='idle'
    this.phase='fall'
    this.catchTime=0
    this.emit('detached')
  }
  operate(open:boolean){
    if(!this.hatch||this.operation!=='idle'||this.fraction===+open)return false
    if(!open&&(this.occupied||this.h>=3&&this.v>-.031)){this.emit('refused');return false}
    if(this.locked){if(!this.rattled)this.emit('rattle');this.rattled=true;return false}
    this.target=+open
    this.operation='grip'
    this.remaining=.15
    this.emit('lever')
    return true
  }
  private hardware(dt:number){
    this.remaining-=dt
    if(this.operation==='sweep'){
      const d=Math.sign(this.target-this.fraction)
      const next=this.fraction+d*Math.min(dt/.4,Math.abs(this.target-this.fraction))
      const stop=this.obstruction
      if(stop!==null&&(next-stop)*d>=0&&(stop-this.fraction)*d>=0){
        this.fraction=stop
        this.operation='recover';this.remaining=.15
        this.emit('cancel')
        return
      }
      this.fraction=next
    }
    if(this.remaining>epsilon)return
    if(this.operation==='grip'){
      this.operation='sweep'
      this.remaining=Math.ceil(Math.abs(this.target-this.fraction)*400-epsilon)/1000
      this.emit('latch')
    }else if(this.operation==='sweep'){
      this.fraction=this.target
      this.operation='recover';this.remaining=.30;this.revision++
      this.emit(this.target?'open':'closed')
    }else{
      this.operation='idle'
      this.emit('recovered')
    }
  }
  step(dt:number,input:Intent,clear=true){
    // Split at contact and hardware boundaries even on a long simulation update.
    if(!(dt>0&&Number.isFinite(dt)))return
    const axis=Math.abs(input.forward)>=.2?Math.sign(input.forward):0
    if(!axis){this.armed=true;this.rattled=false}
    if(input.jump&&this.occupied){this.detach();return}
    if(this.phase==='free'&&(input.interact||this.armed&&input.forward>=.5&&this.h===0)){
      this.armed=false
      if(!clear||this.blocked){this.emit('miss');return}
      this.phase='mount';this.age=0;this.tapped=!!input.interact;this.emit('reserve')
    }
    while(dt>epsilon){
      let slice=Math.min(dt,1/120)
      if(this.operation!=='idle'){
        slice=Math.min(slice,this.remaining)
        this.time+=slice;dt-=slice;this.hardware(slice)
        continue
      }
      if(this.phase==='free'||this.phase==='fall'){this.time+=dt;break}
      if(this.phase==='mount'){
        if(this.age<.15-epsilon&&!this.tapped&&input.forward<.5){
          this.phase='free';this.emit('cancel');continue
        }
        const grip=this.age<.15-epsilon
        slice=Math.min(slice,(grip?.15:.30)-this.age)
        this.age+=slice;this.time+=slice;dt-=slice
        this.v=this.h===3?-.50+.85*this.age/.30:.40-.05*this.age/.30
        if(grip&&this.age>=.15-epsilon){
          if(!clear||this.blocked){this.phase='free';this.emit('miss');continue}
          this.emit('grip')
        }
        if(this.age>=.30-epsilon){this.phase='attached';this.emit('mounted')}
        continue
      }
      if(this.phase==='exit'){
        const top=this.h===3
        if(axis===(top?-1:1)){this.phase='attached';this.v=.35;continue}
        slice=Math.min(slice,.30-this.age)
        this.age+=slice;this.time+=slice;dt-=slice
        this.v=.35+(top?-.85:.05)*this.age/.30
        if(this.age>=.30-epsilon){this.phase='free';this.armed=false;this.emit('exit')}
        continue
      }
      const slide=axis<0&&input.run
      if(this.sliding&&!slide){this.scrape(false);this.catchTime=.15}
      if(this.catchTime>epsilon){
        slice=Math.min(slice,this.catchTime)
        const catchY=Math.ceil((this.h-epsilon)/.30)*.30
        this.h+=(catchY-this.h)*slice/this.catchTime
        this.catchTime-=slice;this.time+=slice;dt-=slice;this.speed=0;continue
      }
      this.scrape(slide)
      this.speed=axis*(input.run?(slide?1.5:1):.50)
      if(!axis){this.time+=dt;break}
      let limit=axis>0?3:0
      for(const i of this.missing){
        if((rungs[i]-this.h)*axis>epsilon){
          const safe=rungs[i]-.3*axis
          limit=axis>0?Math.min(limit,safe):Math.max(limit,safe)
        }
      }
      const lid=axis>0&&this.hatch&&this.fraction<1&&this.h<=1.21+epsilon&&limit>=1.21
      if(lid)limit=1.21
      slice=Math.min(slice,Math.max(0,(limit-this.h)/this.speed))
      const old=this.h
      this.h+=slice*this.speed;this.time+=slice;dt-=slice
      if(!slide)for(const [i,y] of rungs.entries())
        if((y-old)*axis>epsilon&&(y-this.h)*axis<=epsilon)this.emit('boot',i)
      if(Math.abs(this.h-limit)>epsilon)continue
      this.h=limit;this.speed=0;this.scrape(false)
      if(lid&&!this.rattled&&this.obstruction===null&&this.operate(true))continue
      if((limit===0&&axis<0||limit===3&&axis>0)&&!this.landingBlocked){
        this.phase='exit';this.age=0;this.emit('rim');continue
      }
      this.time+=dt;break
    }
  }
}
