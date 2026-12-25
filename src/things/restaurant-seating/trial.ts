// Frozen QA only. Use the existing interaction adapter and the real actor
// rigs on a free lateral stance in the Williams aisle.
import {Vector3} from 'three'
import {Life} from '../../life.ts'
import {Walker} from '../../physics.ts'
import {chases} from '../../camera.ts'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'

export function pairTrial(ctx:Context,w:ReturnType<typeof setup>,refresh:()=>void,resident:boolean,cancel=false,touch=false){
  const r=ctx.rooms.active!
  const [x,z]=r.world(2.35,4.36),[sx,sz]=r.world(3,4.36)
  const q=r.activity.seat(x,r.y,z,r.yaw)
  const p=resident?new Walker():ctx.player,life=resident?new Life():ctx.city.life
  const cam=chases.get(ctx.camera)!,npc=resident?ctx.people.createBody(ctx.people.models[0],0).identify('dining-guest','restaurant'):undefined
  const actor=npc?w.actor('resident',p,life,npc,cam):w.player
  const remove=w.register(q,{centre:q,kind:'chair',target:'left'})
  const events:[number,string][]=[]
  let ms=200
  const off=w.subscribe(e=>events.push([ms,e.event]))
  function advance(end:number){
    while(ms<end){
      const dt=Math.min(10,end-ms)
      ms+=dt
      w.tick(dt/1000)
      actor.step(dt/1000,{forward:0,right:0,jump:false,run:false})
    }
  }
  try{
    p.teleport(sx,r.y,sz,r.yaw+Math.PI/2)
    const input=ctx.controls.arbitration!
    if(resident)actor.begin(q)
    else{
      cam.place(p.heading,.4)
      cam.tick(0,p,ctx.physics,true,false)
      ctx.controls.reconcile?.()
      refresh()
      // Keep the chase eye and centre the projected cushion, letting the
      // ordinary resolver rank it against all the other dining targets.
      ctx.camera.lookAt(q.x,q.y+.616,q.z)
      ctx.camera.updateMatrixWorld(true)
      const {present:refreshAim}=input
      refreshAim(cam.bearing,true)
      if(touch){
        const v=new Vector3(q.x,q.y+.616,q.z).project(ctx.camera)
        const release=input.service.tap(v.x,v.y,'touch','scene')
        release?.(v.x,v.y)
      }else input.edge('interact',true,'KeyE')
    }
    advance(300)
    if(!resident&&!touch)input.edge('interact',true,'KeyE')
    if(!cancel)advance(1100)
    if(!resident&&!touch)input.edge('interact',false,'KeyE')
    if(cancel){advance(749);actor.cancel()}
    else{advance(1200);actor.stand();advance(1550)}
    return {events,exit:Math.hypot(p.x-sx,p.z-sz),occupied:!!life.seat}
  }finally{
    off();actor.cancel();remove();npc?.group.removeFromParent();npc?.releaseRig()
    for(const list of r.activity.points.cells.values()){
      const i=list.indexOf(q)
      if(i>=0)list.splice(i,1)
    }
  }
}
