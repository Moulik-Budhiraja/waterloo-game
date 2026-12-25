import {Group,Mesh,MeshStandardMaterial,type Scene} from 'three'
import type {Furniture,Vec} from '../furniture-asset-contract/index.ts'
import type {NightLights,Fixture} from '../night-light-rendering/index.ts'
import {colour} from '../night-light-rendering/photometry.ts'
import {stationBatch} from '../furniture-interactions/batch.ts'
import {family,loadStock} from './stock.ts'

export type Ticket=Readonly<{id:string,room:string,branch:string,level:number,city:'Waterloo'|'Kitchener',
  plate:Vec,dome:Vec,owner:string,permitted:string[],power:boolean,scene:Scene,
  supported:()=>boolean,route:(actor:string)=>boolean}>
type Memory={id:string,branch:string,on:boolean,revision:number,serial:number}
type Notice={id:string,event:string,time:number,cause:string,revision:number,serial:number}
export function accepts(value:unknown):value is Memory[]{
  return Array.isArray(value)&&new Set(value.map(r=>r?.id)).size===value.length&&value.every(r=>
    typeof r?.id==='string'&&r.id&&typeof r.branch==='string'&&r.branch&&typeof r.on==='boolean'&&
    Number.isSafeInteger(r.revision)&&r.revision>0&&Number.isSafeInteger(r.serial)&&r.serial>0)
}
const identity={center:[0,0,0] as Vec,rotation:[0,0,0,1] as [number,number,number,number]}
export function homeLights(api:Furniture,lights:NightLights,signal:AbortSignal,checkpoint:()=>void,saved:unknown,clock:()=>number){
  const memory=new Map((accepts(saved)?saved:[]).map(r=>[r.id,{...r}]))
  const active=new Map<string,ReturnType<typeof install>>(),pending=new Map<string,AbortController>()
  const listeners=new Set<(e:Notice)=>void>()
  const branches=new Map<string,{power:boolean,revision:number}>()
  let serial=0
  for(const row of memory.values())serial=Math.max(serial,row.serial)
  function publish(id:string,event:string,cause:string,revision:number){
    const e=Object.freeze({id,event,cause,time:clock(),revision,serial})
    for(const fn of listeners)try{fn(e)}catch{/* isolate observers */}
  }
  function propose(t:Ticket){
    return !!(t.id&&t.branch&&t.room&&t.owner&&typeof t.power==='boolean'&&t.supported()&&
      [...t.plate,...t.dome].every(Number.isFinite)&&t.dome[1]-.121>=t.plate[1]-1.27+2.1)
  }
  type Stock=Awaited<ReturnType<typeof loadStock>>[number]
  type Model=Awaited<ReturnType<Stock['load']>>
  function install(t:Ticket,stocks:Stock[],models:Model[],cleanup:(()=>void)[]){
    const {id,branch,level}=t,old=memory.get(id)
    if(old&&old.branch!==branch)throw Error('Wiring mismatch')
    let on=old?.on??false,revision=old?.revision??1,power=branches.get(branch)?.power??t.power
    const handles=stocks.map(({definition},i)=>{
      const xyz=i?t.dome:t.plate,support=i?'ceiling':'wall',key=id+'/'+support
      const room=()=>({instance:key,support:{id:support,pose:identity,ancestors:[],gap:(p:Vec)=>p[i?1:2]-xyz[i?1:2]},
        connected:t.supported(),required:i?[]:['operate'],obstacles:[],route:()=>t.supported()})
      if(!api.fit(definition,{...identity,center:xyz},room()).ok)throw Error('Unsupported '+key)
      const h=api.bind(definition,{provider:family+'/'+key,key,revision:1,owner:t.owner,permitted:t.permitted,
        place:{city:t.city,room:t.room,level,anchor:support,support,xyz,q:identity.rotation}},
        {room,dismount:()=>{},perform:()=>true})
      cleanup.push(h.release)
      models[i].scene.position.fromArray(xyz)
      return h
    })
    const rocker=models[0].parts.get('rocker')!,lens=models[1].parts.get('lens') as Mesh
    const material=lens.material as MeshStandardMaterial
    // Preserve the authored hierarchy for fit and damage. Submit the
    // opaque hardware in one batch and keep real emission on the lens.
    const hardware=new Group(),parent=lens.parent!
    hardware.add(...models.map(m=>m.scene))
    parent.remove(lens)
    const batch=stationBatch(hardware)
    parent.add(lens)
    batch.mesh.material.roughness=.48
    cleanup.push(batch.dispose)
    const bowl=lens.clone()
    hardware.updateMatrixWorld(true)
    lens.matrixWorld.decompose(bowl.position,bowl.quaternion,bowl.scale)
    cleanup.push(()=>bowl.removeFromParent())
    const owner=family+':'+encodeURIComponent(id)
    const [x,y,z]=t.dome,position={x,y:y-.121,z}
    const head:Fixture={id:'lens',key:owner+'/lens',circuit:branch,world:'waterloo',level,position,
      kind:'point',rangeM:5,candela:105,kelvin:3000,dimmer:1,gate:'owner',halo:false,face:'lens',socket:'pole',
      visibility:'interior',evidence:{dimensions:'Canarm IFM21151T',output:'kit estimate'}}
    let binding=lights.register(owner)
    cleanup.push(()=>binding.dispose())
    let seq=0,lit=false,degraded=false
    function intact(i:number){
      const r=api.read(handles[i].id,t.owner)
      return 'condition' in r&&r.condition.every(p=>p.cp>0)
    }
    function paint(){
      rocker.rotation.x=on?.30:-.30
      batch.update()
      lit=on&&power&&t.supported()&&intact(0)&&intact(1)
      const record={...head,enabled:lit}
      try{
        if(degraded){binding=lights.register(owner);seq=0;degraded=false}
        if(!seq)binding.replace(++seq,[record])
        else binding.patch(++seq,[record],[])
      }catch(error){
        if(seq===1)throw error
        binding.dispose()
        lit=false;degraded=true
        publish(id,'failed',String(error),revision)
      }
      material.emissive.setRGB(...colour(3000)).multiplyScalar(lit?2:0)
    }
    paint()
    t.scene.add(batch.mesh,bowl)
    for(const h of handles)cleanup.push(api.subscribe({id:h.id},e=>{
      if(!e.parts.length)return
      revision++;paint();publish(id,'changed','condition',revision)
    }))
    return {t,control:handles[0].id,position,rocker,models,cost:stocks.map(s=>s.cost),
      read:()=>Object.freeze({id,branch,on,revision,power,cd:lit?105:0,degraded,angle:rocker.rotation.x}),
      permitted:(actor:string)=>t.permitted.includes(actor)&&t.route(actor)&&t.supported()&&intact(0),
      commit(){
        on=!on;revision++
        memory.set(id,{id,branch,on,revision,serial:++serial})
        paint();checkpoint();publish(id,'changed','contact',revision)
      },
      supply(value:boolean){
        if(power===value&&!degraded)return
        power=value;revision++;paint();publish(id,'changed','supply',revision)
      },
      dispose(){for(const fn of cleanup.splice(0).reverse())fn()}}
  }
  async function attach(t:Ticket,abort=signal,finish?:()=>Promise<void>){
    const {id}=t
    if(!propose(t))throw Error('Unsupported mount')
    t=Object.freeze({...t,plate:[...t.plate] as Vec,dome:[...t.dome] as Vec,permitted:[...t.permitted]})
    pending.get(id)?.abort()
    const local=new AbortController(),guard=AbortSignal.any([signal,abort,local.signal])
    pending.set(id,local)
    const cleanup:(()=>void)[]=[]
    try{
      const stocks=await loadStock(api,guard),models:Model[]=[]
      for(const s of stocks){
        guard.throwIfAborted()
        const m=await s.load(guard)
        cleanup.push(m.release);models.push(m)
      }
      guard.throwIfAborted()
      await finish?.()
      guard.throwIfAborted()
      if(!propose(t)||active.has(id))throw Error('Occupied or stale mount')
      const unit=install(t,stocks,models,cleanup)
      active.set(id,unit);publish(id,'ready','mounted',unit.read().revision)
      return unit
    }catch(error){
      for(const fn of cleanup.reverse())fn()
      if(!guard.aborted)publish(id,'failed',String(error),0)
      guard.throwIfAborted();throw error
    }finally{if(pending.get(id)===local)pending.delete(id)}
  }
  function release(id:string){
    pending.get(id)?.abort();pending.delete(id)
    const unit=active.get(id)
    if(!unit)return
    active.delete(id);unit.dispose();publish(id,'removed','release',unit.read().revision)
  }
  function setSupply(branch:string,power:boolean,revision:number){
    if(!Number.isSafeInteger(revision)||revision<1||typeof power!=='boolean'||(branches.get(branch)?.revision??0)>=revision)return 'stale'
    branches.set(branch,{power,revision})
    for(const u of active.values())if(u.t.branch===branch)u.supply(power)
    return 'accepted'
  }
  function stop(){for(const id of [...pending.keys(),...active.keys()])release(id);listeners.clear()}
  return {attach,release,setSupply,propose,stop,save:()=>Array.from(memory.values(),r=>({...r})),
    catalogue:()=>api.catalogue({family}),read:(id:string)=>active.get(id)?.read(),
    audit:(city:string)=>[...active.values()].filter(u=>u.t.city===city).map(u=>u.read()),
    opportunities:(room:string,actor:string)=>[...active.values()].filter(u=>u.t.room===room&&u.permitted(actor)).map(u=>u.read()),
    subscribe(fn:(e:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
export type HomeLights=ReturnType<typeof homeLights>
export type Unit=Awaited<ReturnType<HomeLights['attach']>>
