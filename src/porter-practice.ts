import {ref,type Reference} from './things/localized-text-system/index.ts'
import {fixed,english} from './things/localized-text-system/screen.ts'
import {Group,Mesh,SkinnedMesh,type Object3D} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Person} from './people.ts'
import type {Room} from './room.ts'
import type {Walker} from './physics.ts'
import {seats,start,duration,pod,approaches,posePartner} from './practice.ts'

const steps=['points','rise','run','divide'] as const

export function practiceTable(models:Object3D[],p:Walker,minute:()=>number,
  visible:(x:number,y:number,z:number)=>boolean,say:(message:Reference)=>void,permitted=()=>true){
  let room:Room|undefined,kit:Object3D|undefined
  let session:ReturnType<typeof start>,asked=-1,reply:Reference|undefined
  const table=new Group()
  table.name='Porter 10B'
  table.position.set(pod[0],0,pod[1])
  table.rotation.y=pod[2]
  let pair:[Person,Person]|undefined
  function clear(r:Room){
    return approaches.every(a=>{
      const [x,z]=r.world(...a)
      return !r.barriers.blocked(x,r.y+.01,z,.29,1.74)
    })
  }
  function contacts(){
    const points:{i:number,x:number,y:number,z:number}[]=[]
    if(!permitted()||!room||!p.grounded||Math.abs(p.y-room.y)>.35||!clear(room))return points
    for(const [i,s] of seats.entries()){
      const [x,z]=room.world(pod[0]+s.z,pod[1]-s.x)
      if(Math.hypot(p.x-x,p.z-z)<1.24&&visible(x,room.y-.2,z))points.push({i,x,y:room.y,z})
    }
    return points
  }
  function contact(selected?:number){return contacts().find(q=>selected===undefined||selected===q.i)?.i??-1}
  function idle(){
    pair?.forEach((actor,i)=>posePartner(actor,seats[i],p.elapsed))
  }
  function disposeKit(scene:Object3D){
    scene.traverse(m=>{if(m instanceof Mesh){m.geometry.dispose();m.material.dispose()}})
  }
  function leave(){
    session?.unload()
    table.removeFromParent()
    if(room){
      const index=room.cleanup.indexOf(leave)
      if(index>=0)room.cleanup.splice(index,1)
    }
    for(const actor of pair??[]){
      actor.material.dispose()
      actor.model.traverse(m=>{
        if(m instanceof Mesh)m.geometry.dispose()
        if(m instanceof SkinnedMesh)m.skeleton.dispose()
      })
      actor.group.removeFromParent()
    }
    pair=undefined
    if(kit)disposeKit(kit)
    kit=undefined
    room=undefined
    asked=-1
  }
  function update(active?:Room){
    if(room!==active&&room)leave()
    if(!active||active.level!==10||active.l.b.ref!=='LIB')return
    if(!room){
      if(!clear(active))return
      room=active
      const actors:[Person,Person]=[new Person(models[1],0),new Person(models[3],3)]
      actors.forEach((a,i)=>a.resident(['porter',JSON.stringify([active.l.b.id,i]),undefined,'student']))
      pair=actors
      for(const actor of actors){
        actor.ambient.value=1
        table.add(actor.group)
      }
      room.group.add(table)
      room.cleanup.push(leave)
      idle()
      new GLTFLoader().load('/assets/practice.glb',g=>{
        if(pair===actors)kit=g.scene
        else disposeKit(g.scene)
      })
    }
    const [x,z]=room.world(pod[0],pod[1])
    const dist=Math.hypot(x-p.x,z-p.z)
    table.visible=dist<14
    if(dist>3)asked=-1
    if(dist>6)reply=undefined
    session?.tick(p.elapsed,table.visible)
  }
  function label(selected?:number){
    const field=promptText(selected)
    return field&&english(field)
  }
  function promptText(selected?:number){
    const i=contact(selected)
    if(i<0)return
    if(session)return i===0?fixed('interaction.practice.slope'):fixed('interaction.practice.hours')
    return asked===i?fixed('interaction.practice.question'):fixed('interaction.practice.talk')
  }
  function act(selected?:number){
    const i=contact(selected)
    if(i<0||!room||!pair)return false
    if(session){
      if(i===1)session.flag()
      else{
        const cue=session.tick(p.elapsed)
        if(cue)say(ref(cue.checking?'practice.slope.checking':'practice.slope.explaining',{step:steps[cue.step]}))
      }
    }else if(reply)say(reply)
    else if(asked!==i){
      asked=i
      say(fixed('practice.slope.request'))
    }else if(!kit||minute()<540||minute()+duration/60>1080){
      asked=-1
      say(fixed('practice.slope.unavailable'))
    }else{
      asked=-1
      const r=room
      session=start({room:table,people:pair,kit,claim:()=>({
        valid:()=>room===r&&clear(r)&&minute()>=540&&minute()<1080,
        release:(result,step)=>{
          session=undefined
          if(result==='complete')reply=fixed('practice.slope.complete')
          if(result==='flagged')reply=ref('practice.slope.referral',{step:steps[step]})
          idle()
          if(reply&&contact()>=0)say(reply)
        }
      })},p.elapsed,'Find the slope from (1, 2) to (3, 6)',i===0?0:1)
      if(session)say(fixed('practice.slope.start'))
    }
    return true
  }
  return {update,label,promptText,act,contacts}
}
