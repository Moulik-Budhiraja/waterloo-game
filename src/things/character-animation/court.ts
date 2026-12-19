import {coverage} from './coverage.ts'
import {fallCourt} from './fall-court.ts'
import {actions} from './actions-court.ts'
import type {Connections} from '../../connections.ts'
import {Bone,Matrix4,Object3D,SkinnedMesh,Vector3 as V} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Person,Pose} from '../../people.ts'
import type {Physics} from '../../physics.ts'
import {Gait,sampleBody,sides,sole,type Marker} from './rig.ts'
import type {Support} from './feet.ts'

const speed=1.62/1.10,heading=2.45,x=17.65,z=66.7,y=5.6905
const forward=new V(-Math.sin(heading),0,-Math.cos(heading))
export function court(actor:Person,phys:Physics,city:Connections){
  const floor=(x:number,z:number)=>phys.height(x,z)
  // The belt is a rigid plane tangent to the path. Its translation must
  // include the rise along the belt, even beyond the painted paving.
  let eastSlope=0,southSlope=0
  const cast=coverage(actor,city,floor)
  const fixture=actions(actor,city,floor)
  const treadmill=()=>scenario===1&&!variation||scenario===4||scenario===6&&variation.startsWith('seed')
  const gait=new Gait()
  let span=1.62
  const deck=new Matrix4(),trace:Marker[]=[]
  let tick=-1,scenario=1,variation='',phase=0,clock=0,aborted=0
  let abort:AbortController,deliver:()=>void,late:Promise<string>,generation=10
  const failures:string[]=[]
  const owner=actor.bindings
  const base:Pose={x,y,z,heading,grounded:true,moving:0,running:0,phase:0,elapsed:0,land:0,vy:0}
  const skin=actor.model.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh
  const fall=fallCourt(actor,skin,floor)
  const vertices=sides.map(s=>{
    const index=skin.skeleton.bones.indexOf(actor.bones['Foot'+s])
    const {position,skinIndex}=skin.geometry.attributes
    const indices:number[]=[]
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===index&&position.getY(i)<.007)indices.push(i)
    if(!indices.length)throw Error('missing sole '+s)
    return indices
  })
  function snapshot(){
    const body=actor.body!
    const pose=sampleBody(body,clock)
    skin.updateMatrixWorld(true)
    const shoes=sides.map((s,j)=>{
      const lock=actor.feet.locks[s]
      const points=sole.map(a=>new V(j?.004:-.004,-.094,a).applyMatrix4(pose['Foot'+s]))
      const outline=vertices[j].map(i=>skin.getVertexPosition(i,new V()).applyMatrix4(skin.matrixWorld))
      const height=(v:V)=>actor.feet.support!.probe(v.x,v.z,s)?.height??v.y
      const gaps=points.map(v=>v.y-height(v))
      return {locked:!!lock,revision:lock?.revision??-1,points:points.map(p=>p.toArray()),gaps,
        knee:actor.bones['Shin'+s].rotation.x,skinGap:Math.min(...outline.map(v=>v.y-height(v))),
        drift:lock?points[lock.pivot].applyMatrix4(deck.clone().invert()).distanceTo(lock.point):0}
    })
    return {action:scenario>=8?fall.read():scenario>=4?fixture.read():undefined,clock,span,shoes,trace:[...trace],root:actor.group.position.toArray(),weights:[base.moving,base.running],
      matrices:Object.values(pose).map(m=>m.toArray()),failures:[...failures],aborted,active:owner.active.size,
      subscriptions:body.listeners.size,handles:owner.pending.size,elbows:sides.map(s=>-new V().setFromMatrixPosition(pose['Fore'+s]).applyMatrix4(pose.Chest.clone().invert()).z)}
  }
  function send(p:Partial<Pose>,support:Support){
    Object.assign(base,p);actor.feet.support=support
    actor.pose(base,floor)
    actor.group.updateWorldMatrix(true,true)
    trace.push(...actor.feet.events)
    for(const event of actor.feet.events)actor.body!.listeners.forEach(listener=>listener(event))
  }
  function probe(t:number):Support{
    const ramp=scenario!==2||t>=1.6
    const left=t>=.2&&t<1.1
    const shift=scenario===2?.05*Math.min(1,Math.max(0,(t-.8)/.2)):0
    const belt=treadmill()?-Math.min(1.4,Math.max(0,t))*speed:0
    const dx=shift+forward.x*belt,dz=forward.z*belt
    deck.makeTranslation(dx,ramp?eastSlope*dx+southSlope*dz:0,dz)
    return {entry:treadmill()&&t>=0?Math.min(1,t/.3):1,direction:forward,swing:scenario===2&&left?{L:Math.min(1,(t-.2)/.3)}:undefined,
      probe:(a,b,s)=>{
        const h={level:'court',revision:0,frame:deck,part:s,height:treadmill()&&t>=0?y+eastSlope*(a-x)+southSlope*(b-z):ramp?floor(a,b):y}
        if(ramp)return h
        if(t>=1.3)return
        if(s==='R'||t<.2)return h
        const east=a-x-shift,south=b-z
        if(Math.abs(east*Math.cos(heading)-south*Math.sin(heading)+.109)>.09||
           Math.abs(east*forward.x+south*forward.z)>.5)return
        if(left)return {...h,height:y+.1}
        if(variation==='wall')return {...h,height:y+.1,blocked:true}
        if(variation==='missing')return
        if(variation==='revision')return {...h,height:y+.1,revision:1}
        return {...h,height:y-3,level:'lower'}
      }}
  }
  async function replace(t:number){
    const model=actor.model,id='student'
    const bind=(m:Object3D|Parameters<typeof owner.bindBody>[2],gen=++generation,signal=new AbortController().signal)=>owner.bindBody(id,gen,m,37,signal)
    if(t===0){
      const a=bind(model),b=bind(model,generation)
      if(a!==b)throw Error('duplicate load')
      actor.body=await a
    }
    if(t===.1){
      abort=new AbortController()
      const decoded=clone(model)
      late=bind(()=>new Promise(resolve=>{deliver=()=>resolve({model:decoded,release:()=>aborted++})}),++generation,abort.signal)
        .then(()=>{throw Error('late attachment')},e=>e.message)
    }
    if(t===.2)abort.abort()
    if(t===.3)actor.body=await bind(model)
    if(t===.4){deliver();if(await late!=='cancelled'||owner.active.get(id)!==actor.body)throw Error('stale result')}
    if(t===.5){
      for(const corrupt of [
        (m:Object3D)=>m.getObjectByName('HandR')!.name='missing',
        (m:Object3D)=>m.add(Object.assign(new Bone(),{name:'ShinL'})),
        (m:Object3D)=>m.getObjectByName('ForeR')!.position.setScalar(0),
        (m:Object3D)=>{const sk=(m.getObjectByProperty('isSkinnedMesh',true) as SkinnedMesh).skeleton
          sk.boneInverses=sk.boneInverses.slice();sk.boneInverses[0]=new Matrix4().makeScale(0,0,0)},
        (m:Object3D)=>m.getObjectByName('FootL')!.quaternion.set(0,0,0,0)
      ]){
        const copy=clone(model);corrupt(copy)
        try{await bind(copy)}catch(error){failures.push((error as Error).message)}
        if(owner.active.get(id)!==actor.body||!model.visible)throw Error('incumbent lost')
      }
    }
    if(t===.6){
      const old=actor.body!
      old.listeners.add(()=>{})
      owner.releaseBody(old);owner.releaseBody(old)
      if(old.listeners.size||old.history.length)throw Error('retained state')
      actor.feet.reset();actor.body=await bind(model)
    }
  }
  function resetCourt(n:number,variant=''){
    fall.reset(n,variant,{...base,x,y,z,heading,elapsed:0,phase:0,moving:0,running:0,grounded:true})
    fixture.reset(n>=8?0:n,variant)
    eastSlope=(floor(x+.106,z)-floor(x-.106,z))/.212
    southSlope=(floor(x,z+.106)-floor(x,z-.106))/.212
    gait.cycles=0;span=1.62;scenario=n;variation=variant;clock=0;tick=-1;phase=0;trace.length=failures.length=aborted=0
    actor.feet.reset();actor.poseTime=actor.airWeight=0;actor.stance=undefined
    actor.body!.history.length=0
    send({x,y,z,elapsed:0,grounded:true,moving:0,running:0,phase:0},probe(-1))
    return snapshot()
  }
  async function advanceTo(time:number){
    if(time<clock)throw Error('rewind requires reset')
    async function step(t:number){
      const dt=t-clock
      clock=t
      if(scenario>=8)return fall.step(t)
      if(scenario===3)await replace(t)
      const walking=treadmill()&&t<=1.4
      const rate=variation==='speed'?[.04,.66,1.28,2.3,3.85,5.4][Math.min(5,Math.floor(t*4))]:walking?speed:0
      if(walking&&t===0)gait.cycles=.5-.30/1.1
      const weights=gait.advance(dt*rate,rate,variation==='arms'?t/.34:undefined)
      const {moving,running}=weights
      phase=gait.cycles;span=weights.span
      const shift=scenario===2?.05*Math.min(1,Math.max(0,(t-.8)/.2)):0
      fixture.before(t,base)
      send({x:x+shift,elapsed:t,grounded:scenario!==2||t<1.3||t>=1.6,phase:2*Math.PI*phase,
        moving:variation==='arms'?1:moving,running:variation==='arms'?1:running},probe(t))
      fixture.after(t,dt)
    }
    while((tick+1)/60<=time+1e-12)await step(++tick/60)
    if(clock<time-1e-12)await step(time)
    return snapshot()
  }
  let unregister:()=>void,exposure:unknown
  const adapter={
    prepare:async(params:unknown,seed:number)=>{
      const n=Number((params as {case?:number})?.case??params)
      if(seed!==37||![1,2,3,4,5,6,7,8,9,10,11,12].includes(n))throw Error('invalid court fixture')
      cast.dispose();exposure=undefined
      if(n===10||n===11){
        const {body='student',time=0}=params as {body?:string,time?:number}
        if(!/^[a-zA-Z0-9-]+$/.test(body)||![0,.3,.66,1.38,1.5,1.7,1.8,2].includes(time))throw Error('invalid exposure')
        await cast.load('assets/'+body+'.glb')
        for(const t of [0,.3,.66,1.38,1.5,1.7,1.8,2])if(t<=time)exposure=cast.advance(t)
        return exposure
      }
      if(n===12){
        resetCourt(1,'speed')
        return exposure={owners:cast.owners().map(row=>row.id)}
      }
      return JSON.parse(JSON.stringify(resetCourt(n)))
    },
    ready:async()=>{await fixture.ready;if(!actor.body)throw Error('student unavailable')},
    target:():[number,number,number]=>[base.x,base.y+1,base.z],
    observe:()=>exposure??(actor.feet.support?JSON.parse(JSON.stringify(snapshot())):null),dispose:()=>{cast.dispose();fall.dispose();fixture.dispose();unregister();actor.feet.support=undefined;actor.feet.reset();trace.length=0}
  }
  unregister=registerCapture('character-animation',adapter)
  return {...adapter,cast,advanceTo,resetCourt,send,probe,snapshot}
}
