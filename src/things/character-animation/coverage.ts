import {ownerCases} from './owners.ts'
import {Group,Matrix4,Quaternion,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {type Person,type Pose,humans} from '../../people.ts'
import type {Connections} from '../../connections.ts'
import {masks,playLayer,smoothWeight} from './layers.ts'
import {readSocket,sampleBody,subscribeBody,type Marker} from './rig.ts'

function check(ok:unknown,why:string){if(!ok)throw Error('coverage: '+why)}
export function coverage(student:Person,city:Connections,floor:(x:number,z:number)=>number){
  const x=17.65,z=66.7,y=floor(x,z),heading=2.45
  const orientation=new Quaternion().setFromAxisAngle(new V(0,1,0),heading)
  const forward=new V(0,0,-1).applyQuaternion(orientation)
  const east=(floor(x+.106,z)-floor(x-.106,z))/.212,south=(floor(x,z+.106)-floor(x,z-.106))/.212
  const seat=new Group(),deck=new Matrix4()
  let a:Person|undefined,seed=0,last=-1
  const events:string[]=[]
  const listen=(e:Marker)=>events.push(e.type+'/'+(e.token??e.side)+'/'+e.time)
  function dispose(){
    if(!a)return
    a.releaseRig();a.group.removeFromParent();seat.removeFromParent()
    a.model.traverse(o=>{if('isSkinnedMesh' in o){
      const skin=o as import('three').SkinnedMesh
      skin.geometry.dispose();skin.skeleton.dispose()
    }})
    a.material.dispose()
    for(const s of [...a.shadow,a.footShade])s.geometry.dispose()
    student.group.visible=true;a=undefined
  }
  async function load(path:string){
    dispose()
    const model=(await new GLTFLoader().loadAsync('/'+path)).scene
    a=city.crowd.createBody(model,-1).owner('court','original')
    student.group.visible=false
    city.scene.add(a.group,seat)
    seed=a.body!.seed
    reset()
  }
  function reset(){
    const actor=a!
    actor.releaseRig();actor.owner('court','original')
    city.scene.add(actor.group)
    actor.group.visible=true
    seat.position.setScalar(0);events.length=0;last=-1
    subscribeBody(actor.body!,listen)
  }
  function sample(t:number){
    const actor=a!
    if(t===1.7){
      const old=actor.body!
      actor.releaseRig();actor.group.removeFromParent()
      check(old.released&&!old.listeners.size&&!old.history.length&&!actor.feet.last&&!actor.bindings.active.size,'pool')
    }
    if(t>=1.7&&t<1.8)return {t,active:0}
    if(t===1.8||t===2){
      actor.owner('court',t===2?'original':'other')
      city.scene.add(actor.group)
      check((actor.body!.seed===seed)===(t===2),'seed')
    }
    const h=actor.body!
    const walking=t>0&&t<1.5,seated=t>=1.5&&t<1.7
    const p:Pose={x,y,z,heading,grounded:true,moving:+walking,running:0,land:0,vy:0,
      phase:walking?2*Math.PI*(.5+(t-.3)/1.1):0,elapsed:t}
    if(t===.3){
      const layer=playLayer(h,{kind:'gesture',token:'stroke',start:t,rate:1,mask:{...masks.R,Chest:.5},
        clip:{duration:1.08,markers:[{name:'extension',time:.36}],sample:()=>({Chest:new Quaternion().setFromAxisAngle(new V(0,1,0),.32)})},
        targets:[{side:'R',socket:'wrist',level:'court',object:'fixture',part:'handle',revision:1,sweep:()=>undefined,frame:new Matrix4(),
          current:()=>new Matrix4().makeRotationFromQuaternion(orientation.clone().multiply(new Quaternion().setFromAxisAngle(new V(1,0,0),1.4))).setPosition(actor.bones.ArmR.getWorldPosition(new V()).addScaledVector(forward,.4))}],
        envelope:u=>smoothWeight(u/.36)*smoothWeight((1.08-u)/.72)})
      check(layer.accepted,'stroke')
    }
    const d=walking?-t*1.62/1.1:0
    deck.makeTranslation(d*forward.x,d*(east*forward.x+south*forward.z),d*forward.z)
    actor.feet.support={entry:Math.min(1,t/.3),direction:forward,probe:(u,v,side)=>({height:y+east*(u-x)+south*(v-z),level:'court',part:side,revision:1,frame:deck})}
    if(seated){
      if(t===1.5)seat.add(actor.group)
      seat.position.x=(t-1.5)*.5
    }
    actor.pose(p,floor,true,seated?'seated':'walk')
    for(const event of actor.feet.events)listen(event)
    const pose=sampleBody(h,t)
    const sockets=Object.keys(h.description.sockets)
    check(Object.keys(h.bones).length===17&&sockets.length===18&&sockets.every(n=>readSocket(h,n).position?.toArray().every(Number.isFinite)),'rig')
    check(actor.bindings.active.size===1&&h.listeners.size===(t<1.7?1:0),'listeners')
    if(t===.3)check(actor.feet.events.some(e=>e.side==='R'&&e.type==='plant'),'plant')
    if(t===1.38)check(events.some(e=>e.startsWith('finished/stroke/')),'stroke end')
    if(t===.66)check(Math.abs(new V().setFromMatrixPosition(pose.HandR).distanceTo(new V().setFromMatrixPosition(pose.ArmR))-.4)<.001,'reach')
    if(seated)check(Math.abs(pose.Actor.elements[12]-x-seat.position.x)<1e-6,'seat')
    if(t>=1.8)check(actor.group.parent===city.scene&&actor.bones.Hips.position.y>.8,'residual seat')
    if(t===2){
      actor.visibility(.5);check(!actor.model.visible&&!actor.footShade.visible,'first person')
      actor.visibility(2);check(actor.model.visible,'restore')
    }
    return {t,active:1,events:[...events],seed:h.seed,matrices:Object.values(pose).map(m=>m.toArray())}
  }
  function advance(t:number){
    if(t<=last)throw Error('time')
    for(let i=Math.floor(last*60)+1;i/60<t-1e-10;i++)if(i>=0)sample(i/60)
    last=t
    return sample(t)
  }
  async function stream(){
    const actor=a!,old=actor.body!,pool=actor.bindings
    let deliver!:()=>void,releases=0
    const pending=pool.bindBody(old.id,old.generation+1,()=>new Promise(resolve=>{
      deliver=()=>resolve({model:actor.model,release:()=>releases++})
    }),old.seed,new AbortController().signal).then(()=>false,()=>true)
    await Promise.resolve()
    actor.owner('court','streamed')
    actor.pose({x,y,z,heading,phase:0,elapsed:3,land:0,grounded:true,moving:0,running:0,vy:0},floor)
    const current=actor.body!,locks=actor.feet.locks
    const pose=sampleBody(current,3)
    deliver()
    check(await pending&&releases===1&&current===actor.body&&old.released&&pool.active.size===1&&
      locks.L&&locks.R&&actor.feet.locks===locks&&current.history[0].pose===pose,'late level')
  }
  function owners(){
    const rows=[]
    for(const ref of humans){
      const person=ref.deref()
      if(!person)continue
      let node:import('three').Object3D|null=person.group
      while(node&&node!==city.scene&&node.visible)node=node.parent
      if(node!==city.scene)continue
      check(person.body&&person.bindings.active.size===1,'missing '+person.role)
      const skin=person.model.getObjectByProperty('isSkinnedMesh',true) as import('three').SkinnedMesh
      rows.push({id:person.body!.id,role:person.role,triangles:(skin.geometry.index?.count??skin.geometry.attributes.position.count)/3,shadow:skin.castShadow})
    }
    return rows
  }
  return {ownerCases:()=>ownerCases(city.crowd),load,reset,advance,dispose,stream,owners,visible:(v:boolean)=>{a!.group.visible=v}}
}
