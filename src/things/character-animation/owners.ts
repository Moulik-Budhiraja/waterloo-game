import {Group,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Person} from '../../people.ts'
import {Gestures,reach} from '../../gestures.ts'
import {posePartner,seats} from '../../practice.ts'
import {Rider} from '../../trail.ts'
import {Exchange} from '../../renison-exchange.ts'
import {Cycles} from '../../cycles.ts'
import {readSocket,sampleBody} from './rig.ts'

// Keep the owner parent frozen while replaying its local coordinates. These
// fixtures don't run a route planner, advance a job or change an inventory.
export async function ownerCases(crowd:import('../../crowd.ts').Crowd){
  const {models}=crowd
  const rows:Record<string,number[][][]>={}
  const parent=new Group()
  parent.position.set(17.65,5.6905,66.7);parent.rotation.y=2.45
  const loader=new GLTFLoader()
  const load=async(name:string)=>(await loader.loadAsync((name==='cycles'?'/':'/assets/')+name+'.glb')).scene
  const [trail,exchange,cycles]=await Promise.all(['trail','exchange','cycles'].map(load))
  const actors=new Set<Person>()
  const make=(role:string,i=0)=>{
    const actor=crowd.createBody(models[i],0).owner(role,'01')
    parent.add(actor.group);actors.add(actor)
    return actor
  }
  function record(name:string,actor:Person,t:number){
    const body=actor.body!
    actor.group.updateWorldMatrix(true,true)
    const before=actor.group.matrixWorld.clone()
    const pose=sampleBody(body,t)
    if(!before.equals(pose.Actor)||body!==actor.body||actor.bindings.active.size!==1)throw Error(name+' parent')
    for(const side of ['L','R']){
      const hand=actor.bones['Hand'+side]
      const p=new V(...body.description.sockets['palm'+side].slice(1) as [number,number,number])
      const socket=readSocket(body,'palm'+side).position!
      if(hand!==body.bones['Hand'+side]||!(hand.localToWorld(p).distanceTo(socket)<.001))throw Error(name+' hand')
    }
    const matrices=Object.values(pose).map(m=>m.toArray())
    if(!matrices.flat().every(Number.isFinite))throw Error(name+' nonfinite')
    ;(rows[name]??=[]).push(matrices)
  }
  const times=[0,.3,.66,1.38,1.5,1.7,1.8,2]
  try{
    const rider=new Rider(models[0],trail,5)
    rider.person.owner('trail','01');actors.add(rider.person)
    const drop=new Exchange(exchange,make('guest'),make('server',5),{item:'renison-empty',dirty:0})
    const pair=drop.root.children.slice(-2)
    if(!drop.start(15,780))throw Error('exchange')
    const cyclist=make('cycles')
    const helmet=cycles.getObjectByName('PlayerHelmet')!
    cyclist.bones.Head.add(helmet)
    const ride=Object.assign(Object.create(Cycles.prototype),{actor:cyclist,root:cycles,p:{elapsed:0},key:new Group(),
      resident:{title:true},mounted:true,active:1,near:()=>1,boughtAt:-1})
    let previous=0
    for(const t of times){
      rider.distance=t*4.5;rider.pose(t*4.5,.95,0,.1,0,0,1,()=>5.6905)
      record('trail',rider.person,t)
      drop.tick(t-previous);previous=t
      for(const [i,g] of pair.entries())record('renison-exchange/'+i,[...actors].find(a=>a.group===g)!,t)
      ride.p.elapsed=t;ride.player();record('cycles',cyclist,t)
    }
    rider.dispose();drop.unload()
    const roles=['main','crowd','life','cabins','device-services','eng-ping','fleet-world','home-life','neighbours','pet-walk',
      'picnic-view','porter-practice','practice','response-view','shift','west-lawn-game','yard-life','reading','typing']
    for(const name of roles){
      const actor=make(name,name==='reading'?1:0),hands=new Gestures()
      for(const t of times){
        const study=name==='reading'||name==='typing'
        const mode=study?name:['shift','cabins'].includes(name)?'seated':['fleet-world','picnic-view'].includes(name)?'talk':'walk'
        const moving=mode==='walk'&&['main','crowd','neighbours','pet-walk','eng-ping','response-view','west-lawn-game'].includes(name)
        const phase=t*(name==='eng-ping'?14:name==='neighbours'?5.6:2*Math.PI/1.1)
        actor.pose({x:0,y:0,z:0,heading:0,elapsed:t,phase,moving:+moving,running:0,land:0,vy:0,grounded:true},()=>0,true,mode,study)
        if(study&&!actor.desk?.visible)throw Error('desk')
        if(name==='practice'||name==='porter-practice')posePartner(actor,seats[0],t,.5)
        if(name==='life')hands.pose(actor,'wave',t)
        if(name==='eng-ping')hands.pose(actor,'swing',t)
        if(name==='west-lawn-game')hands.pose(actor,'shuffle',t)
        if(name==='device-services')hands.present(actor,parent.localToWorld(new V(0,1.21,-.405)),1)
        if(name==='cabins')for(const right of [true,false])reach(actor,right,right?.17:-.17,1.16,-.59,1)
        if(name==='response-view')reach(actor,true,.37,.84,-.12,1)
        if(name==='home-life'){actor.bones.Spine.rotation.x=.17;actor.bones.Head.rotation.x=-.46}
        if(name==='yard-life'){actor.bones.Spine.rotation.x-=.24;actor.bones.Head.rotation.x=-.19}
        record(name,actor,t)
      }
    }
    return rows
  }finally{
    for(const actor of actors){
      actor.releaseRig();actor.group.removeFromParent()
      if(actor.bindings.active.size||actor.desk?.visible)throw Error('release')
    }
  }
}
