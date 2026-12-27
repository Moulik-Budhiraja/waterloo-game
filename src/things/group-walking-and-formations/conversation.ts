import {owns} from '../character-animation/layers.ts'
import type {Person} from '../../people.ts'
import type {Guidance} from '../../crowd.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {readSocket} from '../character-animation/rig.ts'
import type {Voices,Request,Token} from '../voice-pipeline/index.ts'

export const exchanges={
  class:['Did you finish the lab?','I still need one graph.'],
  friends:['How was practice?','We finally won a game.'],
  couple:['Dinner on the porch tonight?','Sure, I’ll bring the blankets.'],
  family:['Who packed the apples?','They’re in my bag.'],
  tour:['The library is straight ahead.','Is that our next stop?']
} as const
type Speaker={id:string,g:Guidance,body?:Person,talk:boolean,held?:boolean}
export class Conversation{
  token?:Token
  pair?:Speaker[]
  start=0
  due=Infinity
  next=0
  ordinal=0
  turn=0
  serial=0
  readonly voices:Voices
  readonly producer:string
  readonly topic:keyof typeof exchanges
  readonly clear:(a:Speaker,b:Speaker)=>boolean
  readonly emit:(event:string,who:string,reason?:string)=>void
  constructor(voices:Voices,producer:string,topic:keyof typeof exchanges,clear:(a:Speaker,b:Speaker)=>boolean,emit:(event:string,who:string,reason?:string)=>void){
    this.voices=voices;this.producer=producer;this.topic=topic;this.clear=clear;this.emit=emit
  }
  allowed(a:Speaker,b:Speaker){
    return !!a.body&&!!b.body&&a.talk&&b.talk&&!a.held&&!b.held&&
      Math.hypot(a.g.x-b.g.x,a.g.z-b.g.z)<=2&&this.clear(a,b)
  }
  request(a:Speaker,b:Speaker,index:number):Request{
    const original=exchanges[this.topic][index],exchange=this.producer+'/'+this.ordinal
    return {producer:this.producer,serial:this.serial+1,occurrence:exchange+'/'+index,exchange,
      speaker:a.id,body:a.body,language:'en',line:ref('subtitles-and-captions.speech.original',{line:literal(original,'en')}),
      original,route:'direct',priority:this.topic==='tour'?10:0,addressee:'other',valid:()=>this.allowed(a,b),
      point:()=>(a.body?.body&&readSocket(a.body.body,'mouth').position)??{x:a.g.x,y:a.g.y+1.5,z:a.g.z}}
  }
  prepare(a:Speaker,b:Speaker){
    return Promise.all([this.voices.prepare(this.request(a,b,0)),this.voices.prepare(this.request(b,a,1))])
  }
  speak(index:number,time:number){
    const p=this.pair!,a=p[index],b=p[1-index]
    this.due=Infinity;this.turn=index;this.start=time
    const request=this.request(a,b,index)
    this.serial++
    this.emit('speech-request',a.id)
    this.token=this.voices.speak(request)
  }
  started=false
  step(time:number,members:Speaker[],draw:()=>number){
    if(this.pair){
      const [a,b]=this.pair
      if(!this.allowed(a,b)){this.stop();return}
      if(this.token?.state==='started'&&!this.started){
        this.started=true;this.start=time;this.emit('speech-start',this.pair[this.turn].id)
      }
      if(this.token?.state==='ended'){
        const reason=this.token.reason,ok=this.started&&reason==='complete'
        this.emit('speech-end',this.pair[this.turn].id,reason)
        this.token=undefined;this.started=false
        if(ok&&this.turn===0)this.due=time+.334
        else this.stop()
      }
      if(time+1e-9>=this.due)this.speak(1,time)
    }
    if(time+1e-9<this.next)return
    this.next+=12
    if(this.pair||draw()>=.6)return
    const pairs=members.slice(1).map((b,i)=>[members[i],b]).filter(([a,b])=>this.allowed(a,b))
    if(!pairs.length)return
    this.pair=pairs[this.ordinal%pairs.length]
    if(this.ordinal++%2)this.pair.reverse()
    this.speak(0,time)
  }
  gesture(m:Speaker,npc:Person,time:number,look?:Speaker){
    const talking=this.started&&this.pair?.[this.turn]===m
    const target=talking?this.pair![1-this.turn]:look
    if(target)this.face(npc,m.g,target.g,talking?time-this.start:undefined)
  }
  face(npc:Person,actor:Guidance,target:Guidance,age?:number){
    if(npc.body?.controlled)return
    const angle=Math.atan2(actor.x-target.x,actor.z-target.z)-actor.a
    npc.bones.Head.rotation.y+=Math.min(.65,Math.max(-.65,Math.atan2(Math.sin(angle),Math.cos(angle))))
    if(age!==undefined){
      const k=Math.max(0,1-Math.abs(age/.4-1))
      const side=owns(npc.body,'ArmR')?'L':'R'
      if(owns(npc.body,'Arm'+side))return
      npc.bones['Arm'+side].rotation.x-=.38*k
      npc.bones['Hand'+side].rotation.z+=.27*k
    }
  }
  stop(){
    this.token?.interrupt('walk interrupted')
    this.token=undefined;this.pair=undefined;this.due=Infinity;this.started=false
  }
}
