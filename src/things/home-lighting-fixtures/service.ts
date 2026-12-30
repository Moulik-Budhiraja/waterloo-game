import {views} from './views.ts'
import {select,census} from './coverage.ts'
import {Group,type Object3D,Mesh,MeshStandardMaterial,type Scene} from 'three'
import type {Furniture,Vec} from '../furniture-asset-contract/index.ts'
import type {NightLights,Fixture} from '../night-light-rendering/index.ts'
import {colour} from '../night-light-rendering/photometry.ts'
import {emission} from './emission.ts'
import {stationBatch} from '../furniture-interactions/batch.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {visible,claimBay,type Opening} from './window.ts'
import {family,loadStock,type Style} from './stock.ts'

export type Ticket=Readonly<{id:string,room:string,branch:string,level:number,city:'Waterloo'|'Kitchener',
  additional?:readonly Vec[],style?:Style,kelvin?:number,lead?:number,tableHeight?:number,cut?:boolean,plate:Vec,dome:Vec,owner:string,permitted:string[],power:boolean,scene:Scene,
  outlet?:(at:Vec)=>boolean,supported:()=>boolean,route:(actor:string)=>boolean}>
type Memory={id:string,branch:string,on:boolean,revision:number,serial:number,by?:string,users?:string[],connected?:boolean,location?:Vec}
type Notice={id:string,event:string,time:number,cause:string,revision:number,serial:number}
export function accepts(value:unknown):value is Memory[]{
  return Array.isArray(value)&&new Set(value.map(r=>r?.id)).size===value.length&&value.every(r=>
    typeof r?.id==='string'&&r.id&&typeof r.branch==='string'&&r.branch&&typeof r.on==='boolean'&&
    (r.users===undefined||Array.isArray(r.users)&&r.users.every((a:unknown)=>typeof a==='string'&&a))&&
    (r.by===undefined||typeof r.by==='string')&&(r.connected===undefined||typeof r.connected==='boolean')&&
    (r.location===undefined||Array.isArray(r.location)&&r.location.length===3&&r.location.every(Number.isFinite))&&
    Number.isSafeInteger(r.revision)&&r.revision>0&&Number.isSafeInteger(r.serial)&&r.serial>0)
}
const identity={center:[0,0,0] as Vec,rotation:[0,0,0,1] as [number,number,number,number]}
export function homeLights(api:Furniture,lights:NightLights,signal:AbortSignal,checkpoint:()=>void,saved:unknown,clock:()=>number,inventory?:Inventory){
  const memory=new Map((accepts(saved)?saved:[]).map(r=>[r.id,{...r}]))
  const active=new Map<string,ReturnType<typeof install>>(),pending=new Map<string,AbortController>()
  const windows=new Set<ReturnType<typeof claimBay>>()
  const listeners=new Set<(e:Notice)=>void>()
  const branches=new Map<string,{power:boolean,revision:number}>()
  let serial=0
  for(const row of memory.values())serial=Math.max(serial,row.serial)
  function publish(id:string,event:string,cause:string,revision:number){
    const e=Object.freeze({id,event,cause,time:clock(),revision,serial})
    for(const fn of listeners)try{fn(e)}catch{/* isolate observers */}
  }
  function propose(t:Ticket){
    const style=t.style??'dome',drop={dome:.121,pendant:.7,chandelier:.6,track:.2,pot:.003,desk:0,clip:0,string:0,floor:0}[style]
    if(drop===undefined||style==='pot'&&!t.cut||![2700,3000,4000].includes(t.kelvin??3000))return false
    if(t.lead!==undefined&&!(t.lead>=0&&t.lead<=2000))return false
    if(t.additional?.length){
      if(style!=='pot'&&style!=='dome')return false
      const centres=[t.dome,...t.additional]
      if(centres.some((v,i)=>!v.every(Number.isFinite)||v[1]!==t.dome[1]||
        centres.slice(0,i).some(w=>Math.hypot(w[0]-v[0],w[2]-v[2])<(style==='pot'?.12:.279))))return false
    }
    const clearance=t.dome[1]-drop-(t.plate[1]-1.27)
    return !!(t.id&&t.branch&&t.room&&t.owner&&typeof t.power==='boolean'&&t.supported()&&
      [...t.plate,...t.dome].every(Number.isFinite)&&(!drop||clearance>=2.1||t.tableHeight!==undefined&&clearance-t.tableHeight>=.75))
  }
  type Stock=Awaited<ReturnType<typeof loadStock>>[number]
  type Model=Awaited<ReturnType<Stock['load']>>
  function install(t:Ticket,stocks:Stock[],models:Model[],cleanup:(()=>void)[]){
    const {id,branch,level}=t,old=memory.get(id)
    if(old&&old.branch!==branch)throw Error('Wiring mismatch')
    let on=old?.on??false,revision=old?.revision??1,power=branches.get(branch)?.power??t.power
    const floor=t.style==='floor',body=floor?0:1
    const origin=floor&&old?.location?[...old.location] as Vec:[...t.dome] as Vec
    if(floor&&t.outlet&&!t.outlet(origin))throw Error('Missing floor outlet')
    const users=new Set(old?.users?.filter(a=>t.permitted.includes(a)))
    let by=old?.by,connected=old?.connected??true
    const handles=stocks.map(({definition},i)=>{
      const xyz=i===body?origin:i>body?t.additional![i-body-1]:t.plate,support=definition.data.supports[0],key=i>body?id+'/member/'+(i-body):id+'/'+(i===body&&t.style&&t.style!=='dome'?t.style:support),axis=support==='wall'?2:1
      const room=()=>({instance:key,support:{id:support,pose:identity,ancestors:[],gap:(p:Vec)=>p[axis]-xyz[axis]},
        connected:t.supported(),required:i?[]:['operate'],obstacles:[],route:()=>t.supported()})
      if(!api.fit(definition,{...identity,center:xyz},room()).ok)throw Error('Unsupported '+key)
      const h=api.bind(definition,{provider:family+'/'+key,key,revision:1,owner:t.owner,permitted:t.permitted,
        place:{city:t.city,room:t.room,level,anchor:support,support,xyz,q:identity.rotation}},
        {room,clear:()=>t.supported()&&power,dismount:()=>{},perform:()=>true})
      cleanup.push(h.release)
      models[i].scene.position.fromArray(xyz)
      return h
    })
    const rocker=models[0].parts.get('rocker')!,hardware=new Group()
    hardware.add(...models.map(m=>m.scene))
    const owner=family+':'+encodeURIComponent(id),kelvin=t.kelvin??3000
    hardware.updateMatrixWorld(true)
    const heads=stocks.slice(body).flatMap((stock,j)=>stock.heads.map(({id:key,p,cd,range,axis,cone})=>{
      const member=body+j,at=j?t.additional![j-1]:origin
      const uid=j?'member'+j+'-'+key:key
      const lens=models[member].parts.get(key) as Mesh,parent=lens.parent!
      const face=lens.clone(),material=(lens.material as MeshStandardMaterial).clone()
      face.material=material
      lens.matrixWorld.decompose(face.position,face.quaternion,face.scale)
      parent.remove(lens)
      cleanup.push(()=>{face.removeFromParent();material.dispose();parent.add(lens)})
      const head:Fixture={id:uid,key:owner+'/'+uid,circuit:branch,world:'waterloo',level,
        position:{x:at[0]+p[0],y:at[1]+p[1],z:at[2]+p[2]},
        kind:axis?'spot':'point',...(axis&&cone?{axis:{x:axis[0],y:axis[1],z:axis[2]},inner:cone[0],outer:cone[1]}:{}),
        rangeM:range,candela:cd,kelvin,dimmer:1,gate:'owner',halo:t.style==='string'||t.style==='chandelier',
        face:key,socket:key==='lens'?'pole':'pole-'+key,visibility:'interior',evidence:{dimensions:t.style??'Canarm IFM21151T',output:'design estimate'}}
      return {face,material,head,lens,parent,member}
    }))
    const batch=stationBatch(hardware)
    for(const {parent,lens} of heads)parent.add(lens)
    batch.mesh.material.roughness=.48
    cleanup.push(batch.dispose)
    const lamps=heads.length>1?emission(heads.map(h=>h.face)):undefined
    if(lamps)cleanup.push(lamps.dispose)
    const surfaces=[batch.mesh,lamps?.mesh??heads[0].face]
    const presentation=views(t.scene,surfaces)
    cleanup.push(presentation.dispose)
    let binding=lights.register(owner)
    cleanup.push(()=>binding.dispose())
    let seq=0,cd=0,degraded=false
    function intact(i:number){
      const r=api.read(handles[i].id,t.owner)
      return 'condition' in r&&r.condition.every(p=>p.cp>0)
    }
    function paint(){
      rocker.rotation.x=on?.30:-.30
      batch.update()
      const state=api.read(handles[body].id,t.owner)
      const bad='condition' in state?state.condition.filter(p=>p.cp===0).map(p=>p.id):['mount']
      const common=on&&power&&connected&&t.supported()&&(floor||intact(0))&&!bad.some(k=>!/^(lens|arm)/.test(k))
      const records=heads.map(({head,member},i)=>({...head,enabled:member===body?
        common&&!bad.includes(head.id)&&!bad.includes('arm'+i):
        on&&power&&connected&&t.supported()&&intact(0)&&intact(member)}))
      cd=records.reduce((sum,r)=>sum+(r.enabled?r.candela:0),0)
      try{
        if(degraded){binding=lights.register(owner);seq=0;degraded=false}
        if(!seq)binding.replace(++seq,records)
        else binding.patch(++seq,records,[])
      }catch(error){
        if(seq===1)throw error
        binding.dispose()
        cd=0;degraded=true
        publish(id,'failed',String(error),revision)
      }
      heads.forEach(({material},i)=>material.emissive.setRGB(...colour(kelvin)).multiplyScalar(cd&&records[i].enabled?2:0))
      lamps?.paint();presentation.sync()
    }
    paint()
    t.scene.add(...surfaces)
    for(const h of handles)cleanup.push(api.subscribe({id:h.id},e=>{
      if(!e.parts.length)return
      revision++;paint();publish(id,'changed','condition',revision)
    }))
    function remember(repaint=true){
      memory.set(id,{id,branch,on,revision,serial:++serial,by,users:[...users],connected,...(floor?{location:[...origin] as Vec}:{})})
      if(repaint)paint()
      checkpoint()
    }
    let local=true
    return {local(value:boolean){
      if(active.get(id)?.origin!==origin||local===value)return false
      local=value
      if(value)t.scene.add(...surfaces)
      else t.scene.remove(...surfaces)
      return true
    },t,owner,surfaces:surfaces as readonly Object3D[],retain:presentation.retain,control:handles[0].id,body:handles[body],origin,get position(){return heads[0].head.position},
      use(actor:string,join:boolean){
        if(active.get(id)?.origin!==origin||!t.permitted.includes(actor)||users.has(actor)===join)return false
        if(join)users.add(actor)
        else users.delete(actor)
        remember(false)
        return users.size===0
      },
      connect(value:boolean,lead=0){
        if(active.get(id)?.origin!==origin||!(lead>=0&&lead<=2000)||value&&!t.supported())return false
        if(value!==connected){connected=value;revision++;remember();publish(id,'changed','connection',revision)}
        return true
      },
      relocate(xyz:Vec,receipt:{team:string[],grams:number,clear:boolean,minute:number}){
        if(active.get(id)?.origin!==origin||!floor||!inventory||connected||!receipt.clear||!t.supported()||
          !(receipt.grams>=6200)||new Set(receipt.team).size!==2||!receipt.team.every(a=>t.permitted.includes(a))||!xyz.every(Number.isFinite))return false
        const producer=family+'/'+id+'/floor',key=handles[body].id,v=inventory.get(key)
        if(!v||v.owner!==t.owner||!('xyz' in v.place)||!t.outlet?.(xyz))return false
        if(!v.place.xyz.every((n,i)=>n===origin[i]))return false
        const result=inventory.commit({producer,actor:receipt.team[0],minute:receipt.minute,serial:inventory.serial(producer),
          expected:{[key]:v.revision},changes:[{kind:'move',id:key,place:{...v.place,xyz}}]})
        if(result.status!=='committed')return false
        const [dx,dy,dz]=xyz.map((n,i)=>n-origin[i])
        for(const {face,head} of heads){
          face.position.x+=dx;face.position.y+=dy;face.position.z+=dz
          head.position={x:head.position.x+dx,y:head.position.y+dy,z:head.position.z+dz}
        }
        users.clear();by=undefined
        origin.splice(0,3,...xyz);models[body].scene.position.fromArray(origin)
        revision++;remember();publish(id,'changed','move',revision);return true
      },
      rocker,models,cost:stocks.map(s=>s.cost),
      read:()=>Object.freeze({id,branch,on,revision,power,cd,by,connected,location:Object.freeze([...origin]),degraded,angle:rocker.rotation.x}),
      permitted:(actor:string)=>local&&t.permitted.includes(actor)&&t.route(actor)&&t.supported()&&intact(0),
      commit(actor?:string){
        by=actor
        on=!on;revision++
        remember();publish(id,'changed','contact',revision)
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
    t=Object.freeze({...t,additional:t.additional?.map(v=>[...v] as Vec),plate:[...t.plate] as Vec,dome:[...t.dome] as Vec,permitted:[...t.permitted]})
    pending.get(id)?.abort()
    const local=new AbortController(),guard=AbortSignal.any([signal,abort,local.signal])
    pending.set(id,local)
    const cleanup:(()=>void)[]=[]
    try{
      const stocks=await loadStock(api,guard,t.style),models:Model[]=[]
      for(const _ of t.additional??[])stocks.push(stocks[1])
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
  function stop(){
    for(const id of [...pending.keys(),...active.keys()])release(id)
    for(const w of windows)w.dispose()
    windows.clear();listeners.clear()
  }
  return {attach,release,setSupply,propose,select,census,stop,
    window:(opening:Opening,eye:{x:number,y:number,z:number})=>visible(lights,opening,eye,
      new Set([...active.values()].filter(u=>u.t.room===opening.room).map(u=>u.owner))),
    claimBay(owner:string,pane:Fixture){
      const w=claimBay(lights,owner,pane)
      windows.add(w)
      return {...w,dispose(){if(windows.delete(w))w.dispose()}}
    },
    async retain(id:string,scene:Scene,ready:Promise<unknown>,abort:AbortSignal){
      const u=active.get(id)
      if(!u)throw Error('Unknown installation')
      await ready
      signal.throwIfAborted();abort.throwIfAborted()
      if(active.get(id)!==u)throw new DOMException('Retired installation','AbortError')
      const drop=u.retain(scene)
      abort.addEventListener('abort',drop,{once:true})
      return ()=>{abort.removeEventListener('abort',drop);drop()}
    },
    connect:(id:string,value:boolean,lead=0)=>active.get(id)?.connect(value,lead)??false,
    relocate:(id:string,...args:Parameters<ReturnType<typeof install>['relocate']>)=>active.get(id)?.relocate(...args)??false,
    save:()=>structuredClone([...memory.values()]),
    catalogue:()=>api.catalogue({family}),read:(id:string)=>active.get(id)?.read(),
    audit:(city:string)=>[...active.values()].filter(u=>u.t.city===city).map(u=>u.read()),
    opportunities:(room:string,actor:string)=>[...active.values()].filter(u=>u.t.room===room&&u.permitted(actor)).map(u=>u.read()),
    subscribe(fn:(e:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
}
export type HomeLights=ReturnType<typeof homeLights>
export type Unit=Awaited<ReturnType<HomeLights['attach']>>
