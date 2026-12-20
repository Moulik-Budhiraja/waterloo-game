import {Color,Material,Mesh,MeshBasicMaterial,WebGLRenderTarget,Raycaster,Vector2} from 'three'
import {recordCosts,limits,inventory,type Charge} from '../performance-budget/index.ts'
import {population} from './population.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {local} from '../../geo.ts'
import {frames,hall,parent,surveyed} from './inventory.ts'
import type {Environment,Fixture} from './render.ts'
import type {Plates} from './index.ts'

type Walk={freeze():void,update(dt:number,force:boolean):void,render():void,
  chase:{place(yaw:number,pitch:number):void},waterloo:{set(input:{sky:string,minute:number},fixture:boolean,persist:boolean):void}}
export const probes=new WeakMap<object,ReturnType<typeof install>>()
export function install(env:Environment,owner:Plates){
  const {ctx,renderer}=env
  const game=()=>(window as unknown as {walk:Walk}).walk
  const room=()=>{
    const room=ctx.rooms.active
    if(!room||!surveyed(room))throw Error('Enter DC level 1')
    return room
  }
  const run=()=>owner.live.get(room())!
  const pose=(mode='player')=>{
    const r=room(),c=ctx.camera
    const lift=mode.startsWith('lift-')
    if(lift)mode=mode.slice(5)
    const bank=r.elevators.find(e=>e.name==='Concourse')!
    const angle=lift?bank.angle:r.yaw
    const yaw=angle+(lift?.82:-.38)
    const at=(u:number,v:number)=>lift?local(bank.x,bank.z,angle,u,v):r.world(44.776+u,-53.028+v)
    const [x,z]=lift?at(2,.4):at(-.56,1.48)
    ctx.player.teleport(x,r.y,z,yaw)
    game().chase.place(yaw,.08)
    game().update(0,true)
    if(mode==='overhead'){
      c.position.set(x,c.position.y+17,z)
      c.rotation.set(-Math.PI/2,yaw,0,'YXZ')
    }else if(mode!=='player'){
      const wide=mode==='wide'
      const [p,q]=lift?(wide?at(4.4,1.25):at(2.68,-2.53)):(wide?at(-1.64,3.32):at(.08,.46))
      const [u,v]=lift?(wide?at(0,-1.41):at(1.36,-2.53)):(wide?at(0,0):at(.978,.46))
      c.position.set(p,r.y+(wide?2.43:1.57),q)
      c.lookAt(u,r.y+(wide?1.5:1.53),v)
      c.fov=wide?78:55
      c.updateProjectionMatrix()
    }
    c.updateMatrixWorld()
  }
  // Resolve visibility against the game's opaque depth, including the roof.
  // The probe compares a sequence of frozen views. Reuse its flat shader,
  // depth target and readback array until the sweep finishes or is interrupted.
  let probe:{target:WebGLRenderTarget,white:MeshBasicMaterial,raw:Uint8Array}|undefined
  function endMasks(){
    probe?.target.dispose()
    probe?.white.dispose()
    probe=undefined
  }
  renderer.domElement.addEventListener('webglcontextlost',endMasks)
  ctx.onCleanup(()=>{
    renderer.domElement.removeEventListener('webglcontextlost',endMasks)
    endMasks()
  })
  function mask(){
    const {scene,camera}=ctx,subject=run().kit?.group
    if(!subject)return []
    const {width:w,height:h}=renderer.domElement
    if(probe&&(probe.target.width!==w||probe.target.height!==h))endMasks()
    const {target,white,raw}=probe??={
      target:new WebGLRenderTarget(w,h),raw:new Uint8Array(w*h*4),
      white:new MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false})}
    raw.fill(0)
    const saved=new Map<Material,boolean>(),originals=new Map<Mesh,Material|Material[]>()
    const clear=renderer.getClearColor(new Color()),alpha=renderer.getClearAlpha()
    const auto=renderer.autoClear,bg=scene.background,rt=renderer.getRenderTarget()
    try{
      scene.background=null
      renderer.setClearColor(0,1)
      renderer.setRenderTarget(target)
      scene.traverse(o=>{
        if('material' in o)for(const m of [o.material as Material|Material[]].flat()){
          if(m&&!saved.has(m)){saved.set(m,m.colorWrite);m.colorWrite=false}
        }
      })
      subject.traverse(o=>{if(o instanceof Mesh){originals.set(o,o.material);o.material=white}})
      white.colorWrite=false
      renderer.autoClear=true
      renderer.render(scene,camera)
      renderer.autoClear=false
      white.colorWrite=true
      renderer.render(subject,camera)
      renderer.readRenderTargetPixels(target,0,0,w,h,raw)
    }finally{
      scene.background=bg
      renderer.setClearColor(clear,alpha)
      renderer.setRenderTarget(rt)
      renderer.autoClear=auto
      for(const [o,m] of originals)o.material=m
      for(const [m,v] of saved)m.colorWrite=v
      white.colorWrite=true
    }
    const hits:number[]=[]
    for(let i=0;i<w*h;i++)if(raw[i*4]>127)hits.push(i)
    return hits
  }
  function trace(pixels:number[]){
    const ray=new Raycaster(),subject=run().kit!.group
    const {width:w,height:h}=renderer.domElement
    const objects:Mesh[]=[]
    ctx.scene.traverseVisible(o=>{
      if(o instanceof Mesh&&!("isInstancedMesh" in o)&&!("isSkinnedMesh" in o)&&o.geometry.getAttribute('position'))objects.push(o)
    })
    return pixels.map(i=>{
      ray.setFromCamera(new Vector2((i%w+.5)*2/w-1,(Math.floor(i/w)+.5)*2/h-1),ctx.camera)
      const plate=ray.intersectObject(subject)[0]
      if(!plate)return null
      const front=ray.intersectObjects(objects,false).filter(hit=>hit.distance<plate.distance-.0001)
      return {point:plate.point.toArray(),slot:(plate.object as Mesh<any,Material>).material.name,
        before:front.slice(0,6).map(hit=>({name:hit.object.name,point:hit.point.toArray(),
          depthWrite:(hit.object as Mesh<any,Material>).material.depthWrite}))}
    })
  }
  const api={
    endMasks,
    releaseAll(){
      endMasks()
      for(const layer of owner.live.values())layer.release()
      return {allocated:run().stats().allocation,handles:[...owner.live.values()].reduce((n,r)=>n+r.stats().handles,0)}
    },
    population:()=>population(env),
    async charge(device:string,allocation:Charge){
      const meter=recordCosts(()=>allocation)
      try{
        await run().start()
        const s=run().stats()
        const own=inventory().find(x=>x.owner==='room-plates')
        return {limits:limits(device,'dc-1350','room-plates'),scope:meter.closeFrame(),active:own?.active.length,
          stage:s.stage,handles:s.handles,peak:s.peak,bytes:s.bytes}
      }finally{meter.disconnect()}
    },
    buildings:()=>[...owner.live].map(([r,run])=>{
      const {ids,stage,reason,handles,bytes,sets}=run.stats()
      return {code:r.l.b.ref,level:r.level,ids,stage,reason,handles,bytes,sets}
    }),
    active:()=>owner.live.get(ctx.rooms.active!)?.stats(),
    async layer(){const live=owner.live.get(ctx.rooms.active!);await live?.ready;return live?.stats()},
    link:(id:string,side:string,open:boolean)=>{
      owner.service.setLinkOpen(id,open)
      return owner.service.directions(id,side)
    },
    async change(epoch:number,display:'2045'|'2045A'|null){
      await run().start({fixture:{change:{epoch,display}}})
      const rows=owner.service.directory(parent,1)
      return {first:owner.service.destination(parent,'private-first'),other:owner.service.destination('peer','private-first'),
        peer:owner.service.destination('peer','private-second'),state:run().stats().stage,gen:run().stats().published,
        directory:rows.flatMap(row=>'entries' in row?row.entries??[]:[]).map(c=>c[2]).filter(n=>n?.startsWith('2045'))}
    },
    async reset(){
      game().freeze()
      owner.auto()
      owner.damage.clear();owner.pending.clear();owner.history.length=0
      game().waterloo.set({sky:'Clear',minute:720},true,false)
      pose()
      await run().start({})
    },
    pose,directions:()=>owner.service.directions('DC','corridor'),freezeActors:()=>game().freeze(),
    fixture:(fixture?:Fixture)=>run().start({fixture}),
    hold:(enabled=true)=>owner.hold(enabled),
    advance:(ms:number)=>owner.clock.advance(ms),
    complete(id=run().stats().generation){owner.pending.get(id)?.pass();owner.pending.delete(id)},
    fail(id=run().stats().generation){owner.pending.get(id)?.reject(Error('Injected failure'));owner.pending.delete(id)},
    retry:()=>run().start(),release:()=>{endMasks();run().release()},
    revision:(revision?:string)=>run().start({revision}),
    damage:(removed=true,support=frames[0].support)=>run().update(support,removed),
    level:(level:0|1|2|'auto')=>run().start({level}),
    visible(value:boolean){
      for(const layer of owner.live.values())if(layer.kit)layer.kit.group.visible=value
    },
    mask,trace,sample:()=>run().kit?.sample?.(),stats:()=>run().stats(),catalogue:()=>owner.service.forRoom(hall),
    async settled(){await run().ready;game().render();return run().stats()}
  }
  const unregister='__take' in window?registerCapture('room-plates',{
    prepare(params,seed){
      if(seed!==12345)throw Error('Unexpected sign seed')
      game().freeze()
      return {params,seed}
    },
    async ready(){await api.settled()},
    target(){return run().stats().rows[0].mount.position as [number,number,number]},
    observe(){
      const active=ctx.rooms.active
      if(!active||!owner.live.has(active))return null
      const {stage,ids,generation}=api.stats()
      return {stage,ids,generation}
    }
  }):()=>{}
  ctx.onCleanup(()=>{unregister();probes.delete(ctx.rooms)})
  probes.set(ctx.rooms,api)
  return api
}
