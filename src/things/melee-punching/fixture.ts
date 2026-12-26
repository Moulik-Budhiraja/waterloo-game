import {DamageModel} from '../damage-model/model.ts'
import type {Profile} from '../damage-model/parts.ts'
import {Box3,BoxGeometry,Mesh,MeshStandardMaterial,Ray,Vector3} from 'three'
import {Person} from '../../people.ts'
import type {Resident} from '../../crowd.ts'
import {Encounters,residentKey} from '../../encounters.ts'
import {Perception} from '../perception/index.ts'
import type {Point} from '../perception/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Notice} from './thing.ts'
import {target} from '../player-controller/drive.ts'
import {travel,floorAt} from '../player-controller/sweep.ts'
import {skin} from './skin.ts'

type Place={x:number,z:number,a:number}
type Game={render():void,freeze():void,update(dt:number,snap:boolean):void,go(...args:number[]):Promise<boolean>}
export function fixture(ctx:Context,subscribe:(fn:(e:Notice)=>void)=>()=>boolean,clear:()=>void,step:()=>void,stride:(x:number,z:number,h:number)=>void,
  shape:Awaited<ReturnType<typeof import('./skin.ts').hands>>){
  const {player:p,avatar,scene,camera,controls,physics}=ctx
  const game=()=>(window as unknown as {walk:Game}).walk
  const solids=new Map<string,{box:Box3,profile:string,remove:()=>void}>()
  const speeds=new Map<string,[number,number]>()
  const actors=new Map<string,Resident>(),events:Notice[]=[],sight=new Perception()
  let gloves=false,enabled=true
  const samples:{kind:string,roles:string[],heard:boolean}[]=[]
  const costs={ordinary:[] as number[],contacts:[] as number[]}
  function cast(a:Vector3,b:Vector3){
    const ray=new Ray(a,b.clone().sub(a).normalize())
    let nearest:{key:string,point:Vector3,normal:Vector3}|undefined
    for(const [key,{box}] of solids){
      if(!local.model.readPart(key)?.blocking)continue
      const point=ray.intersectBox(box,new Vector3())
      if(!point||point.distanceTo(a)>a.distanceTo(b)+1e-6||nearest&&nearest.point.distanceTo(a)<=point.distanceTo(a))continue
      const normal=new Vector3()
      for(const axis of ['x','y','z'] as const){
        if(Math.abs(point[axis]-box.min[axis])<1e-6)normal[axis]=-1
        if(Math.abs(point[axis]-box.max[axis])<1e-6)normal[axis]=1
      }
      nearest={key,point,normal:normal.normalize()}
    }
    return nearest
  }
  sight.registerScene(()=>({light:()=>1,hits:(a,b)=>{
    const h=cast(new Vector3().copy(a),new Vector3().copy(b))
    return h&&h.point.distanceTo(b)>.001?[{id:h.key,kind:solids.get(h.key)?.profile==='glass'?'clear':solids.get(h.key)?.profile==='metal'?'panel':'wall'}]:[]
  }}))
  let origin:Vector3|undefined,moving=false,outgoing=5.8
  function clearWalls(){for(const wall of solids.values())wall.remove();solids.clear()}
  let originalTime=0,isolated=false,ms=0,start=0,local=new Encounters(),owed=0,paused=false,generation=0
  const off=subscribe(n=>{if(isolated){
    const relative=(t:number)=>Math.round((t-start)*1e6)/1e6
    events.push({...n,time:relative(n.time),...typeof n.peak==='number'?{peak:relative(n.peak),ready:relative(Number(n.ready))}:{},
      ...typeof n.edge==='number'?{edge:relative(n.edge)}:{}})
  }})
  function remove(id:string){
    const m=actors.get(id)?.actor?.person
    if(m){m.releaseRig();m.group.removeFromParent();skin(m)?.geometry.dispose();m.material.dispose()}
    speeds.delete(id);actors.delete(id)
  }
  function present(){
    const binding=controls.arbitration!
    binding.service.advance(p.elapsed)
    const {present:showOffers}=binding;showOffers(p.heading,true)
  }
  function draw(){
    p.elapsed=(start+ms)/1000
    for(const r of actors.values()){
      r.actor!.person.pose({...p,...r,heading:r.a,moving:0,running:0,phase:0},(x,z)=>physics.height(x,z))
    }
    const land=p.land
    p.land=Math.max(land,ctx.city.melee?.plant()??0)
    try{ctx.city.life.pose(p,avatar,physics,ctx.city.cam)}finally{p.land=land}
    const i=events.length,t=performance.now()
    if(enabled)step()
    const cost=performance.now()-t
    ;(events.slice(i).some(e=>e.event==='contact')?costs.contacts:costs.ordinary).push(cost)
    present()
  }
  function actor(id:string,place:Place,maximum=100,mode='standing'){
    remove(id)
    if(mode==='removed')return
    const model=ctx.people.models[0]
    if(!model)throw Error('No loaded resident')
    const person=new Person(model,1).identify('melee',id)
    // R and W replay historic numeric IDs in their own Encounters only.
    // No town aliases, inventory, participant bindings or Damage keys leak.
    const residents=ctx.get<import('../resident-model/index.ts').Residents>('resident-model')
    if(person.body?.id!==JSON.stringify(['melee',id])||person.residentSource||residents.forBody(person)||
      local.model===ctx.people.encounters.model)throw Error('Melee fixture escaped isolation')
    person.group.scale.setScalar(1.74/1.86)
    scene.add(person.group)
    const n=id==='R'?100064:100063
    const r={...place,y:physics.height(place.x,place.z),rank:0,id:n,action:'walk',actor:{person,role:0,used:true,id:n}}
    actors.set(id,r)
    if(!local.model.hasBody(residentKey(n)))local.model.registerBody({key:residentKey(n),kind:'resident',owner:'resident',maximum})
    draw()
  }
  function witness(kind:string,point:Vector3){
    const w=actors.get('W')
    if(!w)return []
    const points:Point[]=[{role:'torso',x:p.x,y:p.y+1.38,z:p.z},{role:'face',detail:'face',x:p.x,y:p.y+1.58,z:p.z,
      normal:{x:-Math.sin(p.heading),y:0,z:-Math.cos(p.heading)}},{role:kind==='swing'?'hand':'contact',x:point.x,y:point.y,z:point.z}]
    if(kind==='surface')points.push({role:'other',x:point.x,y:point.y,z:point.z})
    if(kind==='swing'){
      const shoulder=avatar.bones.ArmR.getWorldPosition(new Vector3())
      points.push({role:'shoulder',x:shoulder.x,y:shoulder.y,z:shoulder.z,detail:'action'})
    }
    const other=actors.get('R')
    if(kind==='strike'&&other)points.push({role:'other',x:other.x,y:other.y+1.38,z:other.z})
    const pending=sight.prepare({world:'waterloo',revision:0,actor:'player',action:kind==='surface'?'strike':kind,sound:kind==='swing'?undefined:{...point,kind:'impact'},points,required:['torso',points[2].role]},
      new Map([['W',{world:'waterloo',x:w.x,y:w.y,z:w.z,yaw:w.a}]]),p.elapsed)
    pending.commit()
    const facts=pending.facts.get('W'),visible=facts?.visible
    const roles=visible?.points.map(p=>p.role)??[]
    samples.push({kind,roles,heard:!!facts?.heard})
    const seen=visible?.action||kind==='swing'&&roles.includes('torso')&&roles.includes('shoulder')
    return seen&&roles.includes('face')?[w.id]:[]
  }
  function hit(r:Resident,point:Vector3,cause:'fist'|'charged'|'runningPunch'){
    const seen=witness('strike',point)
    if(!local.strike(r,p.elapsed,false,p,false,undefined,{cause,bare:true,zone:'torso',point:point.toArray(),normal:[0,0,-1]}))return false
    if(seen.length)owed+=25
    return true
  }
  function until(event:string,deadline=ms+2500){
    const i=events.length
    while(ms<deadline){
      const dt=Math.min(5,deadline-ms)
      ms+=dt
      for(const [id,[vx,vz]] of speeds){
        const r=actors.get(id)!
        r.x+=vx*dt/1000;r.z+=vz*dt/1000;r.y=physics.height(r.x,r.z)
      }
      if(!paused&&moving){
        const {x,z}=p,h=dt/1000,service=physics.bodies!
        const {want,full}=target(p,controls.input,Math.PI,h)
        const q=travel(p,physics,service,want,full,outgoing,h,floorAt(physics,service,p))
        outgoing=q.outgoing
        stride(x,z,h)
        p.speed=Math.hypot(p.vx,p.vz)
      }
      if(!paused)draw()
      if(event&&events.slice(i).some(e=>e.event===event))return read()
    }
    if(event)throw Error('No '+event+' by '+deadline)
    return read()
  }
  function edge(time:number,control:string,value:boolean){
    until('',time)
    if(control==='blur'){
      window.dispatchEvent(new Event('blur'));present()
    }else if(control==='Shift')controls.input.run=value
    else if(control==='W'||control==='S')controls.input.forward=value?(control==='W'?1:-1):0
    else if(control==='M'){
      if(paused!==value)window.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM'}))
      paused=value
      if(!paused)draw()
    }else{
      const touch=control==='touch'
      controls.arbitration!.edge('primary',value,touch?'primary':'Mouse0',touch?'touch':'mouse')
      present()
    }
  }
  function read(){return {ms,generation,enabled,samples:samples.slice(),player:local.model.hp,parts:[...solids.keys()].map(k=>local.model.readPart(k)?.cp),z:p.z-(origin?.z??p.z),vz:p.vz,events:events.slice(),owed,hp:local.model.readBody(residentKey(100064))?.hp,
    action:controls.activity?.read().action,primary:controls.arbitration?.service.current().primary?.key}}
  function reset(){
    clear();for(const k of actors.keys())remove(k)
    clearWalls()
    if(!isolated)origin=new Vector3().copy(p)
    Object.assign(p,{x:origin!.x,y:origin!.y,z:origin!.z,vx:0,vy:0,vz:0,speed:0})
    controls.input.run=false;controls.input.forward=0;moving=false;outgoing=5.8
    gloves=false;enabled=true;local=new Encounters();ms=owed=0;events.length=samples.length=0;generation++
    if(!isolated)originalTime=p.elapsed
    p.elapsed=start=0
    p.heading=Math.PI
    isolated=true;draw()
  }
  return {cast,costs,get model(){return local.model},get bare(){return !gloves},glove(value:boolean){gloves=value},
    save:()=>local.model.save(),restore(data:ReturnType<DamageModel['save']>){clearWalls();local=new Encounters(new DamageModel(data))},
    get isolated(){return isolated},actor,hit,witness,clock:()=>local.model.now,body:(r:Resident)=>local.model.readBody(residentKey(r.id))!,
    surface(id:string,box:{min:[number,number,number],max:[number,number,number]}|null,profile:string){
      solids.get(id)?.remove()
      if(!box)return solids.delete(id)
      const {min:a,max:b}=box
      const registration=physics.bodies!.registerBody({id,owner:'meleeQA',mode:'static',
        position:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],
        parts:[{id,shape:{kind:'box',half:[(b[0]-a[0])/2,(b[1]-a[1])/2,(b[2]-a[2])/2]}}]})
      if(!registration.ok)throw Error(registration.reason)
      const pane=profile==='glass'
      const mesh=new Mesh(new BoxGeometry(b[0]-a[0],b[1]-a[1],b[2]-a[2]),new MeshStandardMaterial({
        color:pane?0xa3cce0:profile==='metal'?0x385062:0xa29688,roughness:profile==='metal'?.42:.85,
        transparent:pane,opacity:pane?.32:1}))
      mesh.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
      scene.add(mesh)
      const off=local.model.registerPart({key:id,owner:'meleeQA',kind:'fixture',profile:(profile==='stone'?'masonry':profile) as Profile,
        source:'fixture',removable:true},{project:part=>{if(part.broken){registration.remove();mesh.visible=false}}})
      solids.set(id,{remove(){off();registration.remove();mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()},box:new Box3(new Vector3(...box.min),new Vector3(...box.max)),profile})
    },
    get hasSurface(){return solids.size>0},

    forceDetail(level:string){
      if(!['auto','full'].includes(level))throw Error('No reduced student mesh')
      const geo=skin(avatar)!.geometry
      return {level:'full',vertices:geo.attributes.position.count,
        bytes:[...geo.morphAttributes.position!,...geo.morphAttributes.normal!].reduce((n,a)=>n+a.array.byteLength,0),
        receiver:actors.get('R')?.actor?.person&&skin(actors.get('R')!.actor!.person)?.geometry.attributes.position.count}
    },
    redeliver(receipt:string){
      // Receipts are notifications, never requests to repeat a committed hit.
      return events.find(e=>e.event==='contact'&&e.receipt===receipt)
    },
    setVelocity(id:string,vx:number,vz:number){if(id==="player"){moving=true;p.vx=vx;p.vz=vz}else if(actors.has(id))speeds.set(id,[vx,vz])},
    targets:()=>[...actors.values()],read,edge,until,remove,isolate:reset,get enabled(){return enabled},
    async restart(failed=false){
      clear();enabled=false
      const id=++generation
      const ok=await shape.restart(failed)
      if(generation===id){enabled=ok;present()}
      return id
    },
    resumeGeneration(id:number){return id===generation&&enabled},
    async reset(seed=421,date='2026-10-06',sky='Clear',pose=[37.20973231,42.02292283,Math.PI,.92]){
      if(seed!==421||date!=='2026-10-06'||sky!=='Clear')throw Error('Use seeded clear noon probe')
      game().freeze();if(!await game().go(...pose))throw Error('Unavailable ground')
      game().update(0,true);reset()
    },
    counters(wide:boolean,disabled:boolean){
      const mesh=skin(avatar)!,geo=mesh.geometry,weights=mesh.morphTargetInfluences
      const plain=disabled?shape.original:undefined
      if(plain){mesh.geometry=plain;mesh.morphTargetInfluences=undefined}
      try{
        let last=''
        for(let i=0;i<12;i++){
          const renderView=this.record;renderView(wide)
          const {calls,triangles,textures}=(game() as Game&{info():{calls:number,triangles:number,textures:number}}).info()
          const current=JSON.stringify([calls,triangles,textures])
          if(current===last)return [calls,triangles,textures]
          last=current
        }
        throw Error('Unstable renderer counters')
      }finally{mesh.geometry=geo;mesh.morphTargetInfluences=weights}
    },
    get fixtureReady(){return Promise.resolve(!!avatar.body&&!!read().primary&&p.grounded)},
    record(wide:boolean|'side'=false){
      const old=camera.clone()
      try{
        if(wide==='side'){camera.position.set(p.x+2.8,p.y+1.82,p.z-.06);camera.lookAt(p.x-.2,p.y+1.23,p.z+.48);camera.fov=44;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
        else if(wide){camera.position.set(33.8,7.7,44.4);camera.lookAt(37.21,6.85,42.42);camera.fov=55;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
        game().render()
      }finally{camera.copy(old);camera.updateMatrixWorld()}
    },
    audit:()=>({generation,actors:[...actors.keys()],surfaces:[...solids.keys()],vertices:skin(avatar)?.geometry.attributes.position.count}),
    leave(){generation++;enabled=true;clearWalls();clear();if(isolated)p.elapsed=originalTime;isolated=false;for(const k of actors.keys())remove(k)},
    dispose(){this.leave();off()}}
}
