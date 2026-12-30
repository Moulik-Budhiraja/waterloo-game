import type {Crowd,Resident} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import {masks,playLayer,stopLayer} from '../character-animation/layers.ts'
import type {Context} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Motion} from './posture.ts'

const sitting=new Set(['seated','study','dining'])
/** Someone else moves this whole body now. */
export const taken=(crowd:Crowd,s:Resident)=>crowd.encounters.active.has(s.id)||!!s.evacuating||
  crowd.guidance.has(s.id)||!!s.actor?.person.body?.controlled

/** Hands the mood of everybody on screen to their body and their route. */
export function bodies(ctx:Context,r:Residents,motion:Motion){
  const {people:crowd,player}=ctx,homes=links.get(ctx.city)?.homes
  const names=new WeakMap<Resident,string>()
  let time=NaN,dt=0,total=0
  function name(s:Resident){
    // The selection makes new objects, so a changed role is found again.
    let id=names.get(s)
    if(id===undefined){
      id=r.resolve('city',s.id)
      if(id!==undefined)names.set(s,id)
    }
    return id
  }
  function step(elapsed:number){
    if(elapsed===time)return
    dt=elapsed-time
    // A new world or a long jump is not walking time.
    if(!(dt>0&&dt<1))dt=0
    time=elapsed
  }
  const self={
    measure:false,
    clock:()=>self.measure?performance.now():0,
    /** Milliseconds spent since the last reset. */
    cost:()=>total,
    reset(){total=0},
    update(start:number){
      for(const s of crowd.selected)if(s.actor?.person.body?.controlled){
        const id=name(s)
        if(id)motion.release(id,player.elapsed)
      }
      if(self.measure)total+=performance.now()-start
    },
    hold(person:string,side:'L'|'R'){
      const s=crowd.selected.find(s=>r.resolve('city',s.id)===person),body=s?.actor?.person.body
      if(!s||!body)throw Error('No body for '+person)
      const result=playLayer(body,{token:'moods-check/'+side,kind:'held',mask:masks[side],rate:1,loop:true,
        start:player.elapsed+s.id%71*1.9643,clip:{duration:1}})
      if(!result.accepted)throw Error(result.refusal)
      return ()=>stopLayer(result.layer,'released')
    },
    stop(){
      if(crowd.mood===hooks)crowd.mood=undefined
      if(homes?.guard.mood===neighbour)homes.guard.mood=undefined
    }
  }
  const hooks:NonNullable<Crowd['mood']>={
    pace(s,route,elapsed){
      const start=self.clock(),id=name(s)
      step(elapsed)
      let extra=0
      if(id&&!taken(crowd,s)&&crowd.hold!==s.id&&!((crowd.flee.get(s.id)??0)>elapsed))extra=motion.pace(id,route,dt,elapsed)
      if(self.measure)total+=performance.now()-start
      return extra
    },
    look(s){
      const id=name(s)
      return id?motion.look(id):1
    },
    pose(s,npc,moving,toward,elapsed){
      const start=self.clock(),id=name(s)
      if(id){
        if(taken(crowd,s))motion.release(id,elapsed)
        else{
          const seated=s.terrace!==undefined||sitting.has(s.action)
          motion.draw(id,npc,{seated,walking:moving>.05,strides:s.action==='walk'&&!seated,toward},elapsed)
        }
      }
      if(self.measure)total+=performance.now()-start
    }
  }
  function neighbour(actor:Person,moving:number){
    const start=self.clock(),id=r.forBody(actor),{position:q,rotation}=actor.group
    if(id){
      if(actor.body?.controlled)motion.release(id,player.elapsed)
      else{
        const dx=q.x-player.x,dz=q.z-player.z
        const angle=Math.hypot(dx,dz)<4.35&&Math.abs(player.y-q.y)<1.56?Math.atan2(dx,dz)-rotation.y:undefined
        motion.draw(id,actor,{seated:false,walking:moving>.05,strides:true,
          toward:angle===undefined?undefined:Math.atan2(Math.sin(angle),Math.cos(angle))},player.elapsed)
      }
    }
    if(self.measure)total+=performance.now()-start
  }
  crowd.mood=hooks
  if(homes)homes.guard.mood=neighbour
  return self
}
