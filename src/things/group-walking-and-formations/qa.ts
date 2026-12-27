import {sampleBody} from '../character-animation/rig.ts'
import {SkinnedMesh,type Object3D} from 'three'
import type {Gate} from '../navigation/index.ts'
import type {Person} from '../../people.ts'
import type {Guidance} from '../../crowd.ts'
import {layout,type Strip,type Obstacle} from './formation.ts'
import type {Manifest,WalkGroups,Party} from './index.ts'

export function controls(service:WalkGroups){
  const {ctx,people,nav}=service
  const releases:(()=>void)[]=[],events:unknown[]=[],frames:unknown[]=[]
  const actors:{body:Person,id:string,city:number}[]=[]
  let party:Party|undefined,serial=0,draw=.999
  let grant:ReturnType<Gate>|undefined,gateOff:(()=>void)|undefined
  const off=service.on('*',e=>{if(e.id===party?.id)events.push(e)})
  function reset(){
    party?.end('reset',true);party=undefined
    gateOff?.();gateOff=grant=undefined
    for(const release of releases.reverse())release()
    actors.length=releases.length=events.length=frames.length=0
    draw=.999
  }
  function pin(){
    ctx.controls.clear()
    for(const r of ctx.people.selected)if(r.actor){
      const g=r.actor.person.group,visible=g.visible
      releases.push(()=>{g.visible=visible});g.visible=false
    }
    for(const bag of ctx.city.satchels.pool){
      const visible=bag.visible
      releases.push(()=>{bag.visible=visible});bag.visible=false
    }
    const cells=ctx.physics.vehicles.grid.cells
    for(const [key,walls] of cells){
      const kept=walls.filter(w=>!w.traffic)
      if(kept.length===walls.length)continue
      cells.set(key,kept)
      releases.push(()=>{if(cells.get(key)===kept)cells.set(key,walls)})
    }
  }
  function populate(count:number,child?:Object3D){
    for(let i=0;i<count;i++){
      const label='ABCDEFG'[i],id=child?people.resolve('town',i?'p0019':'p0017')!:people.role('groupQA',label),city=81000001+i
      const palette=Number(people.get(id)?.appearance.palette??i)
      const body=ctx.people.createBody(child&&i?child:0,child?palette:i).identify('groupQA',label)
      if(child&&i)ctx.people.group.add(body.group)
      if(!body.body)throw Error('Rig unavailable')
      releases.push(()=>{body.releaseRig();body.group.removeFromParent();body.material.dispose()
        body.model.traverse(o=>{if(o instanceof SkinnedMesh){o.skeleton.dispose();o.geometry.dispose()}})
        for(const mesh of [body.footShade,...body.shadow])mesh.geometry.dispose()})
      releases.push(people.bind(id,'groupQA',body))
      releases.push(service.register(id,{body:()=>body,pace:()=>1.25,free:()=>true,release:()=>{}}))
      actors.push({id,body,city})
    }
    return actors.map(a=>({id:a.id,cast:service.voices.cast(a.id)}))
  }
  function pose(body:Person,g:Guidance,elapsed=party!.time){
    body.group.visible=true
    body.pose({...g,heading:g.a,elapsed,grounded:true,running:0,land:0,vy:0},(x,z)=>ctx.plan.floor(x,z),true,'walk',false)
    g.gesture?.(body)
    body.group.updateMatrixWorld(true)
    if(body.body)sampleBody(body.body,elapsed)
  }
  function capture(){
    const p=party!
    for(const w of p.members){
      if(!w.body||people.forBody(w.body)!==w.id)throw Error('Lost actor')
      w.body.group.visible=true
      p.pose(w)
      w.body.group.updateMatrixWorld(true)
      if(w.body.body)sampleBody(w.body.body,p.time)
    }
    return p.read()
  }
  async function route(input:Omit<Manifest,'members'|'departure'|'topic'|'evidence'>,positions:number[][],mode?:'couple'|'family'|'tour',consent=true){
    const manifest:Manifest={...input,topic:mode??'class',departure:0,evidence:mode??'confirmed class departure',
      leader:actors[0].id,booking:mode==='tour'?'confirmed':undefined,
      members:positions.map(([s,r],i)=>({id:actors[i].id,city:actors[i].city,s,r,phase:i,available:true,walk:true,talk:true,
        hands:mode==='couple'&&(consent||!i),carry:mode==='family'&&(consent||!i),dependentOn:mode==='family'&&i?actors[0].id:undefined,
        profile:{mode:'walk',radius:mode==='family'&&i?.22:.3,height:mode==='family'&&i?1.04:1.74,pace:1.25}}))}
    const receipt=service.request('groupQA',++serial,manifest)
    const p=party=service.active.get(receipt.id)!
    p.pinned=true;p.draw=()=>draw
    if(!await receipt.ready)throw Error(p.reason)
    if(mode==='couple'){p.handDraw=()=>0;p.offer()}
    if(mode==='family'){p.carryDraw=()=>0;p.offer()}
    frames.push(capture())
    return p.track.parts
  }
  return {reset,pin,populate,route,layout,capture,
    async family(){
      const model=await service.childModel(ctx.signal)
      try{return populate(2,model)}
      finally{model.traverse(o=>{if(o instanceof SkinnedMesh){o.skeleton.dispose();o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}})}
    },
    fit(height:number){party!.pairs[0].height=height},
    support(allowed:boolean){party!.transfer!.denied=!allowed},
    transfer(action:'lower'|'cancel'|'carry'|'hands'){return service.contact(party!.id,action)},
    withdraw(){const p=party!;return service.amend(p.id,p.revision,{member:p.members[1].id,hands:false})},
    tour(blocked:boolean,leave?:number){
      const p=party!
      p.tour!.blocked=blocked
      if(leave!==undefined){
        const id=p.members[leave].id
        service.leave(p.id,id,'parted')
        return {id,roster:people.members(p.id),bound:!!service.forMember(id)}
      }
    },
    snapshot(at:number){
      const row=(frames as ReturnType<Party['read']>[]).find(f=>f.time>=at-1e-8)
      if(!row)throw Error('Missing motion sample')
      const other=row.members.find(m=>m.id===row.turn?.listener)
      for(const [i,m] of row.members.entries()){
        const gesture=other&&m.id===row.turn?.speaker?
          (npc:Person)=>party!.conversation.face(npc,m,other,row.turn?.age):undefined
        pose(actors[i].body,{...m,gesture},row.time)
      }
    },
    prepare:()=>party!.conversation.prepare(party!.members[0],party!.members[1]),
    draws(value:number){draw=value},
    setGate(name:string,value:ReturnType<Gate>){
      grant=value
      gateOff??=nav.registerGate('groupQA',name,()=>grant!)
    },
    obstacle(o?:Obstacle,strips:Strip[]=[]){
      const p=party!
      p.obstacle=o;p.strips=strips
      if(o){
        const pos=p.track.point(o.s,o.r)
        pose(actors[p.members.length].body,{...pos,y:ctx.plan.floor(pos.x,pos.z),a:0,phase:0,moving:0})
      }
    },
    hold(index:number,value:boolean){party!.members[index].held=value},
    interrupt(index?:number){
      const p=party!
      if(index===undefined)p.end('cancelled')
      else service.amend(p.id,p.revision,{member:p.members[index].id,talk:false})
    },
    advanceTo(time:number,before?:(seconds:number)=>void){
      const p=party!
      while(p.time<time-1e-9&&p.state!=='ended'){
        before?.(p.time);nav.elapsed=p.time
        p.step(Math.min(time-p.time,1/60),p.time)
        if(p.tour||p.transfer)capture()
        frames.push(p.read())
      }
      return capture()
    },
    trace(){
      const p=party!
      return {events,frames,profiles:actors.map(({id})=>{const row=people.get(id)!;return {id,age:row.age,household:row.household,languages:row.languages}}),minGap:p.minGap,maxSpeed:p.maxSpeed,maxSide:p.maxSide,checks:p.checks,
        reservations:nav.stats().reservations,roster:people.members(p.id),actors:actors.map(a=>[a.id,...a.body.group.position.toArray()])}
    },
    dispose(){reset();off()}
  }
}
