import {Matrix4,Vector3} from 'three'
import {masks,owns,pairBodies,setTargets,smoothWeight,stopLayer,type Layer,type Request} from '../character-animation/layers.ts'
import type {Target} from '../character-animation/hands.ts'
import type {Party,Walker} from './index.ts'

export function armSweep(p:Party):Target['sweep']{
  return (from,to,radius)=>{
    const n=Math.ceil(from.distanceTo(to)/.05)||1,v=new Vector3()
    for(let i=0;i<=n;i++){
      v.lerpVectors(from,to,i/n)
      if(p.system.ctx.physics.blocked(v.x,v.y-radius,v.z,radius,2*radius))return i/n
    }
  }
}

export class Hands{
  phase:'free'|'closing'|'reach'|'linked'|'fade'='free'
  layers?:readonly [Layer,Layer]
  began=0
  releaseAt=0
  pauseUntil=0
  retry=false
  tested=false
  departing=false
  height=0
  readonly p:Party
  readonly a:Walker
  readonly b:Walker
  constructor(p:Party,a:Walker,b:Walker){this.p=p;this.a=a;this.b=b}
  get near(){return this.phase==='closing'||this.phase==='reach'||this.phase==='linked'}
  compatible(){
    const {p,a,b}=this,front=Math.max(a.s,b.s)
    return !p.gate&&p.join===undefined&&front+3<=p.track.end&&a.slot.row===b.slot.row&&
      p.track.width(Math.min(a.s,b.s),front+6,p.strips)>=a.radius+b.radius+1-1e-9&&
      !p.obstruction(front,front+6)&&Math.abs(a.g.y-b.g.y)<.15
  }
  target(side:'L'|'R'):Target{
    const {a,b,p}=this,{fx,fz,edge}=p.track.at(a.s)
    // Both palm sockets have opposite local X normals. Roll the wrists
    // into the same frame, meeting a little ahead of the hip swing.
    const frame=new Matrix4().makeRotationY(Math.atan2(-fx,-fz)+Math.PI).multiply(new Matrix4().makeRotationX(-.28))
    const small=(b.body?.bones.ShinL.position.length()??1)<.3
    const t=small?.62:.5
    frame.setPosition(a.g.x+(b.g.x-a.g.x)*t+.11*fx,(a.g.y+b.g.y)/2+(small?.94:.93)+this.height,
      a.g.z+(b.g.z-a.g.z)*t+.11*fz)
    // Feet.fit has already evaluated the legacy adult pelvis here. Use
    // the same child bind frame that the fitted garment pose will retain.
    const current=small&&side==='L'?()=>{
      const hips=b.body!.bones.Hips
      hips.position.set(0,.46,0);hips.rotation.set(0,0,0)
      return frame
    }:undefined
    return {side,frame,current,socket:'palm',level:edge.support,object:p.id,part:'hands',revision:1,pole:new Vector3(0,-.22,1),sweep:armSweep(p)}
  }
  begin(){
    const {p,a,b}=this,one=a.body?.body,two=b.body?.body
    this.began=p.time
    const request=(side:'L'|'R'):Request=>({token:p.id+'/hands/'+side,kind:'paired',start:0,rate:1,loop:true,
      targets:[this.target(side)],mask:masks[side],clip:{duration:1},envelope:()=>smoothWeight((p.time-this.began+1e-10)/.3)})
    if(one&&two&&!owns(one,'ArmR')&&!owns(two,'ArmL'))
      this.layers=pairBodies(one,two,[request('R'),request('L')])
    if(!this.layers){this.phase='free';p.emit('refused',a.id,'busy');return}
    this.phase='reach';p.emit('begin',a.id,'hands')
  }
  offer(explicit=false){
    const {a,b,p}=this
    if(this.phase!=='free'||!explicit&&this.tested)return
    if(!this.compatible()){this.retry=true;return}
    this.tested=true;this.retry=false
    const child=(p.system.people.get(b.id)?.age??99)<8&&b.dependentOn===a.id
    const cutoff=child?.8:p.manifest.topic==='couple'||p.system.people.edge(a.id,b.id)?.label==='partner'?.5:0
    if(!explicit&&(!cutoff||p.handDraw()>=cutoff))return
    if(!a.hands||!b.hands||a.held||b.held||!a.owner.free()||!b.owner.free()){
      p.emit('refused',a.id,'hands');return
    }
    this.departing=p.time===0
    this.phase='closing'
    if(this.aligned())this.begin()
  }
  aligned(){
    const {a,b}=this
    return Math.abs(a.s-b.s)<.015&&Math.abs(b.r-a.r-Math.max(.7,a.radius+b.radius+.1))<.001
  }
  drop(reason:string){
    if(!this.near)return
    if(this.phase==='closing'){this.phase='free';return}
    const event=this.phase==='linked'?'released':reason==='fit'?'miss':'cancel'
    if(this.layers)stopLayer(this.layers[0],reason)
    this.layers=undefined;this.phase='fade';this.releaseAt=this.p.time
    this.p.emit(event,this.a.id,reason)
  }
  before(){
    const {a,b,p}=this
    if(p.time<this.pauseUntil-1e-9)return true
    if(this.phase==='free'&&(!this.tested||this.retry)){
      if(this.retry&&this.compatible())this.tested=false
      this.offer()
    }
    if(this.near){
      const clear=this.compatible()
      if(!clear||!a.hands||!b.hands||!p.speed(a)||!p.speed(b)){
        this.retry=!clear
        if(!clear)this.pauseUntil=p.time+16/30
        this.drop(clear?'withdrawn':'ground')
      }else if(this.phase==='closing'&&this.aligned())this.begin()
    }
    return p.time<this.pauseUntil-1e-9||
      this.departing&&this.near&&this.phase!=='closing'&&p.time-this.began<1-1e-9||
      !!(b.escort&&this.phase!=='linked'&&this.phase!=='closing')
  }
  after(){
    const {p,layers}=this
    if(this.phase==='fade'&&p.time-this.releaseAt>=.1-1e-9){this.phase='free';p.emit('finish',this.a.id,'hands')}
    if(!layers)return
    for(const [i,l] of layers.entries())setTargets(l,[this.target(i?'L':'R')])
    // Sample both owners at one simulation instant even if only one is visible.
    for(const w of [this.a,this.b])p.pose(w)
    if(p.time-this.began<.3-1e-9)return
    if(!layers.every(l=>!l.ended&&l.confirmed&&l.results[0]?.status==='fit'))this.drop('fit')
    else if(this.phase==='reach'){
      this.phase='linked';p.emit('contact',this.a.id,this.b.id);p.emit('linked',this.a.id,this.b.id)
    }
  }
}
