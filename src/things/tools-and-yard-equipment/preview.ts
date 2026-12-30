import {play} from './stage.ts'
import type {Faults} from './custody.ts'
import type {Edge} from './work.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {furniture,type Placement} from '../furniture-asset-contract/index.ts'
import {DamageModel} from '../damage-model/model.ts'
import {createInventory,itemId} from '../inventory-and-ownership/index.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import {HomeStorage} from '../storage-and-shelving-home/index.ts'
import {openMaterials} from '../material-library/index.ts'
import {owner,root,plan,prepare,roomFor,store,rackRoom,type Conditions} from './index.ts'

type Fixture=Conditions&Faults&{play?:boolean,model:string,storage?:boolean,bench?:boolean,accent?:number,wear?:number}
type View={renderer:T.WebGLRenderer,chase:{camera:T.PerspectiveCamera},scene:T.Scene}
export function preview(ctx:Context){
  const world=()=> (window as unknown as {walk:View}).walk
  let generation=0,controller=new AbortController(),time=0
  let active:ReturnType<typeof stage>|undefined,materials:ReturnType<typeof openMaterials>|undefined
  let props:T.Group|undefined,student:T.Group|undefined
  let fixtureRoot:T.Group|undefined,bench:T.Group|undefined
  const storageAssets=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
  let storage:ReturnType<typeof HomeStorage>|undefined
  const loader=new GLTFLoader()
  function reset(){generation++;controller.abort();active?.release();active=undefined;time=0}
  function dispose(){
    reset()
    for(const group of [fixtureRoot,bench,props,student])group?.traverse(o=>{
      if(o instanceof T.Mesh){o.geometry.dispose();for(const m of [o.material].flat())m.dispose()}
    })
    fixtureRoot=bench=props=student=undefined
    for(const entry of storageAssets.values())entry.release()
    storageAssets.clear();storage?.dispose();storage=undefined
    materials?.release();materials=undefined
  }
  function stage(ticket:Awaited<ReturnType<typeof prepare>>,options:Fixture,signal:AbortSignal){
    const inventory=createInventory(),damage=new DamageModel(),api=furniture(signal,{inventory,damage})
    const scene=new T.Scene(),group=fixtureRoot!.clone()
    const tubSurfaces:T.Material[]=[]
    if(options.storage){
      for(const [id,asset] of storageAssets){
        group.getObjectByName(id)?.removeFromParent()
        const object=asset.scene.clone()
        object.name=id
        if(id==='tub')object.traverse(o=>{
          if(o instanceof T.Mesh){
            const resin=new T.MeshStandardMaterial({color:0xbdd3d9,roughness:.38,opacity:.28,transparent:true,depthWrite:false})
            tubSurfaces.push(resin);o.material=resin
          }
        })
        group.add(object)
      }
    }
    scene.background=new T.Color(0xb7c7ce)
    scene.add(group,ticket.mesh)
    const {d,mesh}=ticket
    const c={...options}
    const placement:Placement={provider:owner,key:c.model,owner:'G',permitted:['P'],revision:1,
      place:{city:'Waterloo',room:'shed',anchor:'slab',support:'floor',level:0,xyz:[0,0,-2],q:[0,0,0,1]}}
    const definition=api.define(d.asset,d.data)
    if(!definition.ok)throw Error(JSON.stringify(definition.errors))
    inventory.register(owner,1,{units:[api.registration(d,placement)]})
    if(!inventory.get(itemId(owner,c.model)))throw Error('Missing preview original')
    const handle=api.bind(d,placement,{room:()=>roomFor(c),ready:()=>true,open:()=>true,clear:()=>true,dismount:()=>{}})
    const lights:T.Light[]=[]
    world().scene.traverse(o=>{if(o instanceof T.DirectionalLight||o instanceof T.HemisphereLight||o instanceof T.AmbientLight)lights.push(o.clone())})
    scene.add(...(lights.length?lights:[new T.HemisphereLight(0xffffff,0xd0d0d0,2)]))
    if(options.bench&&bench){const b=bench.clone();b.position.set(-1.7,0,-2);scene.add(b)}
    const pane=group.getObjectByName('pane') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
    pane.material=pane.material.clone();pane.material.transparent=true;pane.material.opacity=.24
    const trial=c.play?play(scene,group,props!,student!,ticket,damage,handle.keys,!!c.storage,c):undefined
    let measured=ticket.measured
    function storageFit(){
      const rack=c.slot??'deep'
      const parent=storage!.get(rack)!.data.stores[0],tub=storage!.get('tub')!.data.stores[0]
      const context={room:rackRoom(rack),pose:{center:[0,0,0] as T.Vector3Tuple,rotation:[0,0,0,1] as [number,number,number,number]},
        backing:'rated' as const,rating:100000,continuous:true,reach:()=>true}
      const rackFit=storage!.candidate(rack,{...context,load:{size:[560,280,390],grams:1400+d.data.dryGrams,bay:parent.id,margin:5}})
      const tubFit=storage!.candidate('tub',{...context,room:rackRoom('tub'),load:{size:d.data.size,grams:d.data.dryGrams,bay:tub.id,margin:5}})
      const result=store({...c,types:tub.types},d)
      const ok=result.ok&&rackFit.ok&&tubFit.ok&&parent.types.includes('tub')
      return {...result,ok,withdraw:ok&&result.withdraw,rack:rackFit.ok?'fit':rackFit.reason,tub:tubFit.ok?'fit':tubFit.reason}
    }
    function inspect(){
      const fit=plan(d,c)
      return {time,work:trial?.inspect(),model:c.model,fit,measured,stored:ticket.measured,cost:ticket.cost,
        mass:d.data.roles.reduce((s,r)=>s+r.grams,0),dry:d.data.dryGrams,hands:d.data.hands,
        storage:c.storage?storageFit():undefined,bindings:api.read(handle.id,'P').ok?1:0,
        collisions:new Set(Object.values(handle.keys)).size,parts:d.asset.parts.length}
    }
    function force(patch:Conditions){
      Object.assign(c,patch)
      mesh.position.set(0,0,0);mesh.rotation.set(0,0,0)
      measured=ticket.pose(c.working?1:0)
      const {fit}=inspect()
      const show=new Set(['floor'])
      mesh.position.z=-2
      if(c.storage){
        show.add(c.slot??'deep');show.add('tub')
        if(c.glass)show.add('pane')
        mesh.position.y=.095
      }else if(!c.working&&(fit.support==='cradle'||fit.support==='clips')){
        show.add(fit.support)
        if(fit.support==='cradle')mesh.position.y=.008
      }else if(!c.working&&fit.support==='tray'&&c.model!=='drill'){
        mesh.rotation.x=-Math.PI/2
        mesh.position.y=-new T.Box3().setFromObject(mesh,true).min.y
        mesh.position.z+=d.data.size[1]/2000
      }else if(c.working&&['hammer','driver','wrench','pliers','saw','drill','blower','trimmer','chainsaw'].includes(c.model)){
        mesh.position.y=.85
        if(['drill','saw'].includes(c.model))mesh.rotation.y=-Math.PI/2
        else if(d.data.hands===1)mesh.rotation.x=-Math.PI/2
      }
      for(const o of group.children){
        o.visible=show.has(o.name)
        o.position.set(0,o.name==='tub'?.08:0,o.name==='floor'?0:-2)
        if(o.name==='clips'&&o.visible)o.position.z+=d.asset.parts.find(p=>p.id==='body')!.shapes[0].center[2]
      }
      return inspect()
    }
    function capture(view:string){
      const w=world(),renderer=w.renderer,cam=w.chase.camera.clone()
      cam.position.sub(new T.Vector3(630.84,17.574801,-540.13))
      if(view==='W'){
        cam.position.set(6.16,6.425199,5.13);cam.lookAt(0,.425199,-3)
      }else if(view==='detail'){
        frameDetail(cam,mesh,c.model,c.storage)
      }
      cam.fov=55;cam.updateProjectionMatrix();cam.updateMatrixWorld()
      const old=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(null);renderer.render(scene,cam)
        return renderer.domElement.toDataURL()
      }finally{renderer.setRenderTarget(old)}
    }
    return {inspect,force,capture,trial,release(){
      trial?.release()
      for(const material of tubSurfaces)material.dispose()
      handle.release();api.clear();pane.material.dispose();ticket.release()
    }}
  }
  async function fixture(options:Fixture){
    const n=++generation
    controller.abort()
    controller=new AbortController()
    const signal=AbortSignal.any([ctx.signal,controller.signal,AbortSignal.timeout(45000)])
    materials??=openMaterials(world().renderer)
    await materials.ready;signal.throwIfAborted()
    fixtureRoot??=(await loader.loadAsync(root+'fixture.glb')).scene
    signal.throwIfAborted()
    if(options.play){
      props??=(await loader.loadAsync(root+'work.glb')).scene
      signal.throwIfAborted()
      student??=(await loader.loadAsync('/assets/student.glb')).scene
      signal.throwIfAborted()
    }
    if(options.bench)bench??=(await loader.loadAsync('/assets/campus-bench.glb')).scene
    signal.throwIfAborted()
    if(options.storage){
      if(!storage){
        const recipes=await (await fetch('/assets/things/storage-and-shelving-home/catalogue.json',{signal})).json()
        signal.throwIfAborted()
        storage=HomeStorage(furniture(ctx.signal),recipes)
      }
      for(const model of ['wire','deep','tub'])if(!storageAssets.has(model)){
        const asset=await loadLevel(storage.get(model)!.asset,'square',0,signal)
        if(signal.aborted){asset.release();signal.throwIfAborted()}
        storageAssets.set(model,asset)
      }
    }
    const ticket=await prepare(options.model,signal,materials,options.accent,options.wear)
    try{
      signal.throwIfAborted()
      if(n!==generation)throw new DOMException('Replaced','AbortError')
      const next=stage(ticket,options,ctx.signal)
      const result=next.force(options)
      active?.release();active=next;time=0
      return result
    }catch(e){ticket.release();throw e}
  }
  return {fixture,reset,dispose,ready:()=>!!active,advanceTo(ms:number){if(ms<time)throw Error('Clock reversed');time=ms;active!.trial?.advanceTo(ms);return active!.inspect()},
    input(ms:number,key:Edge,down=true){time=ms;return active!.trial!.input(ms,key,down)},
    checkpoint:()=>active!.trial!.checkpoint(),reload(){time=0;return active!.trial!.reload()},
    fault:(patch:Faults)=>active!.trial!.fault(patch),revoke:()=>active!.trial!.revoke(),
    replay:()=>active!.trial!.replay(),cancel:()=>active!.trial!.cancel(),
    force:(patch:Conditions)=>active!.force(patch),inspect:()=>active!.inspect(),capture:(view:string)=>active!.capture(view)}
}

export function frameDetail(cam:T.PerspectiveCamera,mesh:T.Mesh,model:string,storage=false){
  const b=new T.Box3().setFromObject(mesh,true),centre=b.getCenter(new T.Vector3())
  const size=b.getSize(new T.Vector3())
  if(storage)cam.position.copy(centre).add(new T.Vector3(.135,.145,.67))
  else {
    const forward=['snow','rider','push','barrow'].includes(model)
    const direction=forward?new T.Vector3(.94,.53,-.88):new T.Vector3(.65,.5,1)
    cam.position.copy(centre).addScaledVector(direction,Math.max(.16,size.length()*.81,size.y*1.16))
  }
  cam.near=.005;cam.lookAt(centre)
}
