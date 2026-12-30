import {Group,Mesh,Object3D,Vector3,Quaternion,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {motion,smooth,runningFoot,type Station,type Kind} from './station.ts'
import {fitContact} from '../character-animation/hands.ts'
import {reach} from '../character-animation/feet.ts'
import type {Person} from '../../people.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'
import {metres,stance} from './binding.ts'

const V=Vector3,Q=Quaternion
const origin=(o:Object3D)=>o.getWorldPosition(new V())
const unit=(a:number)=>a*Math.PI/180
const sides=['left','right'] as const
export async function load(k:Kind){
  const {scene:model}=await new GLTFLoader().loadAsync('/assets/things/gym-equipment/'+k+'.glb')
  if(k==='mat'){
    try{
      const {scene:roll}=await new GLTFLoader().loadAsync('/assets/things/gym-equipment/rolled-mat.glb')
      roll.name='roll';roll.visible=false
      roll.traverse(child=>{if(child!==roll)child.name='rolled-'+child.name})
      model.add(roll)
    }catch(error){dispose(model);throw error}
  }
  return model
}
export function dispose(model:Group){
  model.removeFromParent()
  model.traverse(o=>{if(o instanceof Mesh){
    o.geometry.dispose()
    for(const m of [o.material].flat())m.dispose()
  }})
}

export function mechanism(model:Group,s:Station){
  const k=s.kind,parts=new Map<string,Object3D>()
  model.traverse(p=>parts.set(p.name,p))
  const get=(name:string)=>parts.get(name)!
  const socket=(name:string)=>origin(get('socket__'+name))
  const world=(xyz:Vec)=>model.localToWorld(new V(...metres(xyz)))
  const rest=new Map(model.children.map(o=>[o,o.position.clone()]))
  const position=(name:string,x:number,y:number,z:number)=>get(name).position.set(x/1000,y/1000,z/1000)
  const slide=(name:string,y:number)=>{const o=get(name);o.position.y=rest.get(o)!.y+y/1000}
  const base=model.position.clone()
  const beltPhase={value:0}
  if(k==='treadmill')get('belt').traverse(o=>{
    if(!(o instanceof Mesh))return
    // Give the band its own scrolling tread, leaving rails and cover fixed.
    o.material=o.material.clone()
    o.material.onBeforeCompile=(shader:{vertexShader:string,fragmentShader:string,uniforms:Record<string,unknown>})=>{
      shader.uniforms.beltPhase=beltPhase
      shader.vertexShader='varying float beltZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n beltZ=position.z;')
      shader.fragmentShader='uniform float beltPhase; varying float beltZ;\n'+shader.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb*=1.0-0.25*smoothstep(.35,.49,abs(fract((beltZ-beltPhase)/.09)-.5));')
    }
  })
  function sample(slot:string){
    const t=s.elapsed,m=motion(k,t),{load,angle}=m
    const enter=s.phase==='entry',leaving=s.phase==='leaving',idle=s.phase==='idle'
    const lifted=idle?0:enter?smooth((s.now-s.S+700)/700):leaving?1-smooth((s.now-s.stopTime)/800):1
    if(k==='treadmill'){
      if(s.phase==='work')beltPhase.value=m.belt%90/1000
    }else if(k==='bike'){
      get('crank').rotation.x=-angle
      get('flywheel').rotation.x=-angle*3
      for(const [i,name] of sides.entries()){
        const sign=i?1:-1
        position(name+'-pedal',165*sign,320-sign*165*Math.cos(angle),50+sign*165*Math.sin(angle))
      }
    }else if(k==='elliptical'){
      get('crank').rotation.x=angle
      for(const [i,name] of sides.entries()){
        const sign=i?1:-1
        position(name+'-tray',160*sign,270+sign*90*Math.sin(angle),-sign*250*Math.cos(angle))
        get(name+'-arm').rotation.x=sign*unit(18)*(Math.cos(angle)-1)
      }
    }else if(k==='rower'){
      position('carriage',0,360,m.seat)
      position('handle',0,650,m.handle)
      get('chain').scale.z=(m.handle+684)/194
      get('flywheel').rotation.x=(m.handle+490)/145
    }else if(k==='power-rack'){
      position('bar',0,1400+40*lifted-208*load,100+200*lifted)
    }else if(k==='cable-machine'){
      for(const part of ['plate-01','plate-02','plate-03','selector-pin','equalizer'])slide(part,m.stack)
      for(const name of sides){
        get(name+'-grip').position.z=.256+.36*load
        get(name+'-press-cable').scale.z=1+360*load/107
        get(name+'-anchor-cable').scale.y=1-m.stack/725
        get(name+'-rise-cable').scale.y=1-m.stack/680
        slide(name+'-lift-pulley',m.stack)
        for(const pulley of ['return','nose','guide','lift'])get(name+'-'+pulley+'-pulley').rotation.x=m.stack*(pulley==='lift'?1:2)/66
      }
    }else if(k==='bench'){
      for(const [i,name] of sides.entries())position('dumbbell-'+name,(i?1:-1)*(290+65*load),365+838*lifted-263*load,-352)
    }else if(k==='dumbbell-rack'){
      const name='dumbbell-'+slot.slice(5),o=get(name),p=rest.get(o)!
      const flex=unit(15+100*load)
      o.position.copy(p).lerp(new V(.236,1.098-.33*Math.cos(flex),.77-.33*Math.sin(flex)),lifted)
      o.visible=!s.empty
    }else if(k==='kettlebell'){
      const a=load*Math.PI/2
      const frame=get('frame')
      frame.rotation.x=a
      frame.position.set(0,lifted*(.624+.78*load)-.284*lifted*Math.cos(a),lifted*(.29-.46*load)-.284*Math.sin(a))
    }else if(k==='mat'){
      const f=s.rolled?smooth((s.now-s.contact)/400):1
      get('frame').scale.z=Math.max(.002,f)
      get('frame').position.z=.9*(1-f)
      const roll=parts.get('roll')
      if(roll){
        const radius=.06*Math.sqrt(1-f)
        roll.visible=f<1
        roll.scale.set(1,radius/.06,radius/.06)
        roll.position.set(0,radius,.9-1.8*f-radius)
        roll.rotation.x=-16*Math.PI*f
        const offset=new V(0,radius,0).applyQuaternion(roll.quaternion)
        roll.position.sub(offset)
      }
    }else if(k==='punching-bag'){
      const a=-unit(s.angle)
      get('post').rotation.x=a
      get('sleeve').rotation.x=a
      position('sleeve',0,204+1026*Math.cos(a),1026*Math.sin(a)-s.sleeveOffset)
      get('sleeve').scale.z=1-.04*Math.max(0,1-(s.now-s.impact)/80)
    }
    model.updateMatrixWorld(true)
    return m
  }
  function draw(body:Person,slot:string,clear:(a:Vector3,b:Vector3)=>boolean){
    const m=sample(slot),b=body.bones
    if(!body.body||!s.actor||s.phase==='reset')return []
    const errors:{patch:string,mm:number,angle?:number}[]=[]
    const t=s.elapsed,entry=s.phase==='entry',exit=s.phase==='leaving'
    const walk=k==='power-rack'?1140:k==='mat'?977:k==='bench'?1590:k==='punching-bag'?0:k==='dumbbell-rack'||k==='kettlebell'?150:250
    const u=entry?smooth((s.now-s.A)/Math.max(1,walk)):exit?1-smooth((s.now-s.vacancy+350)/350):1
    const start=stance(k)
    if(s.actor==='resident')start[0]*=-1
    const saddle=k==='bike'||k==='rower'||k==='cable-machine'
    const bench=k==='bench',rack=k==='power-rack',bag=k==='punching-bag',bell=k==='kettlebell'
    const feet=[runningFoot(t,false),runningFoot(t,true)]
    const offset=k==='treadmill'?(feet[0].z+feet[1].z)*.5*(1-smooth((t-600)/300)):0
    const z=k==='bike'?200:k==='rower'?m.seat:k==='cable-machine'?350:rack?100+200*smooth((s.now-s.contact)/700):
      k==='dumbbell-rack'?770:bell?425:bag?828:bench?0:offset
    const floor=rack?103:k==='treadmill'?262:k==='elliptical'?270:k==='mat'?6:0
    const position=world([start[0]*(1-u),0,start[2]*(1-u)+z*u])
    body.group.position.copy(position)
    body.group.rotation.y=model.rotation.y+(k==='cable-machine'?Math.PI:0)
    const scale=body.group.scale.y
    const h=b.Hips
    const high=k==='bike'?900:k==='rower'?360:k==='cable-machine'?538:bench?492:0
    const reachIn=entry?1-smooth((s.now-s.contact)/700):0
    const lift=saddle||bench?high+98*scale:floor+905-(rack?208*m.load:k==='mat'?34*m.load:
      k==='elliptical'?80:k==='treadmill'?85:bell?164*(1-m.load)+328*reachIn:k==='dumbbell-rack'?102*reachIn:0)
    h.position.set(0,(.948*(1-u)+lift*u/(1000*scale)),0)
    h.rotation.set(bench?-Math.PI/2*u:0,0,0)
    b.Spine.rotation.set(u*(k==='rower'?unit(m.torso):k==='bike'?-.34:k==='elliptical'?-.23:k==='dumbbell-rack'?-.91*reachIn:bell?-unit(35)*(1-m.load)-.28*reachIn:0),0,0)
    b.Chest.rotation.set(0,0,0)
    if(saddle&&u===1){
      const local=new V(0,-.098,.03),target=socket(k==='bike'?'saddle':'seat')
      target.y+=s.gap/1000
      const patch=h.localToWorld(local.clone())
      h.position.add(h.parent!.worldToLocal(target.clone()).sub(h.parent!.worldToLocal(patch)))
      errors.push({patch:'seat',mm:h.localToWorld(local).distanceTo(socket(k==='bike'?'saddle':'seat'))*1000})
    }
    for(const [i,name] of sides.entries()){
      const sign=i?1:-1,side=i?'R':'L',arm=b['Arm'+side],fore=b['Fore'+side]
      const phase=feet[i]
      const run=k==='treadmill'
      const leg=k==='bike'?socket(name+'-pedal'):k==='elliptical'||k==='rower'?socket(name+'-foot'):
        world([sign*(bell?245:k==='mat'?150:bench?268:110),floor+(run?phase.y:0),run?phase.z:bench?570:k==='cable-machine'?680:z])
      if(!entry||u>0){
        const foot=b['Foot'+side],thigh=b['Thigh'+side],shin=b['Shin'+side]
        const q=body.group.getWorldQuaternion(new Q())
        const pad=new V(sign*.004,-.094,-.063)
        const current=foot.localToWorld(pad.clone())
        const target=current.lerp(leg,u).sub(pad.clone().multiplyScalar(scale).applyQuaternion(q))
        const axis=target.sub(origin(thigh)),a=shin.position.length()*scale,c=foot.position.length()*scale
        const {distance:d}=reach(a,c,axis.length())
        axis.normalize()
        const pole=new V(sign*.1,0,-1).applyQuaternion(q).projectOnPlane(axis).normalize()
        const along=(a*a+d*d-c*c)/(2*d)
        const knee=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
        const aim=(o:Object3D,dir:Vector3,rest:Vector3)=>o.quaternion.setFromUnitVectors(rest.clone().normalize(),dir.normalize().applyQuaternion(o.parent!.getWorldQuaternion(new Q()).invert()))
        aim(thigh,knee.clone(),shin.position)
        aim(shin,axis.multiplyScalar(d).sub(knee),foot.position)
        foot.quaternion.copy(shin.getWorldQuaternion(new Q()).invert().multiply(q))
        if(u===1)errors.push({patch:name+'-sole',mm:foot.localToWorld(pad).distanceTo(leg)*1000})
      }
      arm.rotation.set(run?sign*.7*Math.cos(t*Math.PI/450):k==='mat'?unit(120)*m.load:.12,0,sign*.12)
      fore.rotation.set(run?1.2:.2,0,0)
      let grip:Vector3|undefined
      if(saddle||bench||rack||bell||k==='elliptical')grip=socket((k==='cable-machine'?sides[1-i]:name)+'-grip')
      if(k==='dumbbell-rack'&&i)grip=socket('grip-'+slot.slice(5))
      if(bag){
        const dt=s.now-s.strike
        const extend=s.hand===sign?smooth(dt/140)-smooth((dt-140)/120):0
        grip=world([sign*(190-120*extend),1430,565-(565-Math.sqrt(180**2-70**2))*extend])
      }
      if(grip){
        const dir=grip.clone().sub(origin(arm))
        // A tightly folded arm needs a neutral wrist rather than a grip
        // pointing straight out from the shoulder.
        const distance=dir.length()
        dir.normalize()
        if(distance<.25){
          const normal=new V(0,1,0).cross(dir).normalize()
          if(normal.lengthSq()<.001)normal.set(1,0,0)
          dir.applyAxisAngle(normal,Math.PI*smooth((.25-distance)/.14))
        }
        const frame=new Matrix4().makeRotationFromQuaternion(new Q().setFromUnitVectors(new V(0,-1,0),dir)).setPosition(grip)
        const fit=fitContact(body.body,{side,socket:bag?'knuckle':'grip',level:'1',object:k,part:name,revision:s.revision,
          frame,sweep:(a,b)=>clear(a,b)?undefined:0},u)
        if(u===1)errors.push({patch:name+'-grip',mm:(fit.position??Infinity)*1000,angle:fit.angle})
      }
    }
    return errors
  }
  return {draw,sample,world,socket,base}
}
