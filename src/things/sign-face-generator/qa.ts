import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import {Detail,partKey} from '../level-of-detail/index.ts'
import type {Faces,Spot,State,Adoption} from './index.ts'
import type {Coating} from './finish.ts'
import type {Point} from './condition.ts'
import type {Side} from './catalogue.ts'
import type {simulation} from './faults.ts'
import {hash} from '../material-library/catalog.ts'

type Game={
  freeze():void,render():void,materialQA:{settled():Promise<void>},site:{stopFaces:T.Matrix4[]},
  info():{calls:number,triangles:number,blocked:boolean,wet:boolean},
  crowd:{selected:{id:number,x:number,y:number,z:number,a:number,action:string}[]},
  traffic:{visible:{id:number,x:number,z:number,segment:number,s:number,velocity:number}[]}
}
type Beam={key?:string,revision?:number,world?:string,enabled?:boolean,range?:number,tint?:Spot['tint'],
  lux?:number,transmission?:number,closed?:boolean,miss?:boolean,fromEye?:boolean,split?:boolean,distance?:number}
type Sample={side?:Side,point:Point,a?:number,b?:number,eyeDistance?:number}
type View='C'|'W'|'B'|'F1'|'F2'|'F3'|'detail'|'reverse'|'edge'
type Bridge={renderer:T.WebGLRenderer,camera?:T.PerspectiveCamera}
const game=()=>(window as unknown as {walk:Game}).walk

// installTerminalModels owns a compacted copy of the matrices. Never hide the
// entire batch or change its source anchors. The updater may refill it on a tick.
function host(ctx:Context){
  const {x,z}=ctx.player
  const distance=(m:T.Matrix4)=>Math.hypot(x-m.elements[12],z-m.elements[14])
  const anchor=[...game().site.stopFaces].sort((a,b)=>distance(a)-distance(b))[0]
  const batch=ctx.scene.getObjectByName('Stop')
  if(!anchor||!(batch instanceof T.InstancedMesh)||!batch.visible)throw Error('Missing Stop batch')
  const original=batch.instanceMatrix.array.slice()
  const {count,castShadow,receiveShadow}=batch,sphere=batch.boundingSphere?.clone()
  const index=Array.from({length:count},(_,i)=>i).find(i=>
    anchor.elements.every((n,j)=>Math.abs(original[16*i+j]-n)<.0001))
  if(index===undefined)throw Error('Inactive anchor')
  const mount=anchor.clone().multiply(new T.Matrix4().makeTranslation(0,2.405,.041))
  const centre=new T.Vector3(0,2.405,0).applyMatrix4(anchor)
  const show=(visible:boolean)=>{
    if(batch.count===(visible?count:count-1))return
    batch.instanceMatrix.array.set(original)
    if(!visible)batch.instanceMatrix.array.copyWithin(16*index,16*(count-1),16*count)
    batch.instanceMatrix.needsUpdate=true
    batch.count=visible?count:count-1
    batch.castShadow=castShadow;batch.receiveShadow=receiveShadow
    if(visible)batch.boundingSphere=sphere?.clone()??null
    else batch.computeBoundingSphere()
  }
  const matrices=Array.from({length:count},(_,i)=>new T.Matrix4().fromArray(original,i*16)
    .multiply(new T.Matrix4().makeTranslation(0,2.405,.041)))
  return {batch,show,mount,centre,index,count,anchor,matrices,visible:batch.visible}
}

export function comparison(ctx:Context,bridge:Bridge,faces:Faces,sim:ReturnType<typeof simulation>){
  let saved:ReturnType<typeof host>|undefined,handle:ReturnType<Faces['acquireFace']>|undefined
  let previous:T.PerspectiveCamera|undefined,chase=ctx.camera.clone(),camera=chase.clone()
  const stress:ReturnType<Faces['acquireFace']>[]=[]
  function releaseStress(){
    for(const item of stress.splice(0)){item.release();item.release()}
    if(saved)saved.batch.visible=saved.visible
  }
  let removed=false,transform=new T.Matrix4()
  const notices:unknown[]=[]
  const stop=faces.observeFaces(event=>{
    if(event.key!=='qa-crossing/panel')return
    notices.push(event)
    saved?.show(!removed&&(event.event==='faceReleased'||event.event==='faceFailed'&&!handle?.stats().attached))
  })
  function restore(){
    releaseStress()
    removed=false
    if(saved)beams([])
    handle?.release();handle=undefined
    saved?.show(true)
    if(saved)bridge.camera=previous
    saved=undefined
  }
  function reset(){
    restore()
    game().freeze()
    previous=bridge.camera
    chase=ctx.camera.clone();camera=chase.clone()
    saved=host(ctx);transform.copy(saved.mount)
    notices.length=0
    return stats()
  }
  async function select(id:string,state:State={seed:713,wear:'clean'},adoption?:Adoption){
    if(!saved)throw Error('Missing comparison mount')
    const row=await faces.describeFace(id,1,ctx.signal)
    transform.copy(saved.mount)
    removed=false
    const request={instance:'qa-crossing',id,revision:1,part:'panel',contentKey:row.layoutDigest,
      comparisonClamp:true,transform:saved.mount,level:0,state,adoption} as const
    if(handle){
      if(handle.stats().id!==id)saved.show(true)
      return handle.update(request)
    }
    handle=faces.acquireFace(request,ctx.signal)
    return handle.ready
  }
  async function settled(){
    const event=await handle?.ready
    await game().materialQA.settled()
    saved?.show(!removed&&!handle?.stats().attached)
    return event
  }
  function pose(view:View){
    if(!saved)throw Error('Missing comparison')
    camera=chase.clone()
    if(view==='C')return
    if(view==='F1'||view==='F2'||view==='F3'){
      camera.position.set(-180.8,{F1:18.352825,F2:73.352825,F3:202}[view],-19.2)
      camera.rotation.set(-Math.PI/2,.334,0,'YXZ')
      camera.updateMatrixWorld()
      return
    }
    if(view==='W'||view==='B')camera.position.fromArray(view==='W'?[-172.7,7.669,-6.98]:[-182.7,2.369,-26.98])
    else {
      const d=Math.max(.65,(handle?.stats().layout?.width??610)/1150,((handle?.stats().layout as {height?:number})?.height??650)/810)
      camera.position.set(...(view==='edge'?[d,.07,.11]:view==='reverse'?[-.24,.15,-d]:[.08,.07,d]) as [number,number,number])
        .applyMatrix4(saved.mount)
    }
    camera.lookAt(saved.centre);camera.updateMatrixWorld()
  }
  function stats(){
    const {x,y,z,elapsed}=ctx.player
    const {calls,triangles,blocked,wet}=game().info()
    const actors=[game().crowd.selected.map(p=>[p.id,p.x,p.y,p.z,p.a,p.action]),
      game().traffic.visible.map(t=>[t.id,t.x,t.z,t.segment,t.s,t.velocity]),elapsed]
    const base=saved?.centre.toArray()??null
    const barriers=base?[...(ctx.physics.outdoor.grid.at(base[0],base[2])??[])].map(w=>[...w.a,...w.b,w.r,w.base,w.top]):[]
    const around=Array.from({length:21},(_,i)=>{
      const a=x+(i%3-1)*1.5,b=z-Math.floor(i/3)*1.5,h=ctx.ground.at(a,b)
      return [a,b,h,ctx.physics.blocked(a,h+.2,b)]
    })
    const batch=saved?.batch
    const physical={x,y,z,blocked,wet,actorSnapshot:hash(JSON.stringify(actors)),barriers:hash(JSON.stringify(barriers)),
      routes:hash(JSON.stringify(around)),post:base?barriers.find(b=>Math.hypot(b[0]-base[0],b[1]-base[2])<.001)??null:null,
      signalTime:ctx.gfx.time.value,streets:hash(JSON.stringify(ctx.plan.data.streetPlan?.signals??[])),anchors:hash(JSON.stringify(game().site.stopFaces))}
    return {physical,base,transform:saved?.mount.toArray()??null,batch:batch?{count:batch.count,index:saved?.index,
      matrix:hash(JSON.stringify(batch.instanceMatrix.array)),sphere:batch.boundingSphere?[...batch.boundingSphere.center.toArray(),batch.boundingSphere.radius]:null,
      shadows:[batch.castShadow,batch.receiveShadow]}:null,
      view:camera.position.toArray(),fov:camera.fov,service:faces.stats(),current:handle?.stats()??null,
      panels:ctx.scene.children.filter(o=>o.name.startsWith('sign-face/')).length,notices: [...notices],
      scheduler:sim.stats(),calls,triangles}
  }
  function capture(view:View){
    pose(view)
    const before=bridge.camera
    try{
      bridge.camera=camera
      game().render()
      const png=bridge.renderer.domElement.toDataURL('image/png').split(',')[1]
      return {png,stats:stats()}
    }finally{bridge.camera=before}
  }
  function at({point:[x,y],side='front'}:Sample,angle:number,distance:number){
    const direction=side==='front'?1:-1,radians=angle*Math.PI/180
    const z=side==='reverse'?0:handle?.stats().owner==='street-name-signs'&&handle.stats().id!=='edwin'?.002:.003
    return new T.Vector3(direction*(x*.001+distance*Math.sin(radians)),y*.001,z+direction*distance*Math.cos(radians))
      .applyMatrix4(transform)
  }
  function beams(inputs:Beam[],sample:Sample={point:[0,0]}){
    const centre=at(sample,0,0),revision=faces.stats().beamRevision+1
    const inverse=transform.clone().invert()
    const spots=inputs.map((input):Spot=>{
      const p=input.fromEye?camera.position:at(sample,sample.b??0,input.distance??10)
      const axis=centre.clone().sub(p).normalize()
      if(!axis.lengthSq())axis.set(0,0,-1)
      if(input.miss)axis.negate()
      const incident=(input.lux??10)*(input.transmission??(input.closed?0:1))
      return {key:input.key??'qa-headlamp',revision:input.revision??revision,world:input.world??'outdoor',
        position:p.toArray(),axis:axis.toArray(),range:input.range??50,halfAngle:30,
        tint:input.tint??[1,1,1],enabled:input.enabled??true,
        incidentLux:input.split?point=>new T.Vector3(...point).applyMatrix4(inverse).x>0?incident:0:incident}
    })
    faces.setBeams({revision,spots})
  }
  function probe(sample:Sample){
    const {a=0,b=0,side='front',point,eyeDistance=10}=sample
    if(!handle)return null
    return handle.probe(side,point,at(sample,b-a,eyeDistance))
  }
  function condition(state:State,coat:Coating={}){
    if(!handle)throw Error('Missing comparison')
    const result=handle.condition(state)
    handle.coat(coat)
    return result
  }
  function detach(){
    if(!saved||!handle)throw Error('Missing comparison')
    transform.copy(saved.mount).multiply(new T.Matrix4().makeTranslation(.26,-.2,.1))
      .multiply(new T.Matrix4().makeRotationZ(.28))
    handle.move(transform)
  }
  function remove(){removed=true;cancel();saved?.show(false)}
  function cancel(){handle?.release();handle?.release();handle=undefined}
  function audit(){
    return {installedStops:game().site.stopFaces.length,activeStops:saved?.count,owners:faces.stats(),
      panel:handle?.stats(),postRadius:stats().physical.post?.[4]}
  }
  async function forceLevel(mode:0|1|'auto'|'qualify',view:View,scenario:string,extent?:number){
    if(!handle)throw Error('No panel')
    pose(view)
    camera.updateMatrixWorld()
    const {detail}=handle.comparison(),canvas=bridge.renderer.domElement
    const v={camera,width:canvas.width,height:canvas.height,profile:'fine',pass:'eye',signature:scenario}
    if(mode===1)await detail.prepare(1,ctx.signal)
    const measured=detail.inspect(v)
    if(mode==='qualify'){
      if(!measured.extent||!Number.isFinite(measured.extent)||detail.current!==1)throw Error('Invalid trial')
      detail.proofs.push({...measured,level:1})
      // Exercise the actual consumer interface and its extra-pass veto.
      const selector=new Detail(),part=handle.part('qa'),unregister=selector.registerPart(part)
      const lease=selector.prepareViews([v],ctx.signal)
      try{
        await lease.ready
        selector.select(v)
        if(selector.selection(partKey(part))?.level!==1)throw Error('Detail registration missed qualified level')
        selector.select(v,[{...v,pass:'reflection'}])
        if(selector.selection(partKey(part))?.level!==0)throw Error('Detail leaked to reflection')
      }finally{lease.release();unregister()}
      await detail.prepare(1,ctx.signal)
    }
    const choice=detail.inspect(v,extent)
    detail.apply(typeof mode==='number'?mode:choice.level)
    return {...choice,selected:detail.current,cost:detail.options[detail.current]}
  }
  // Draw the actual mesh (including cutouts and clamp) in a separate single-
  // sample silhouette pass. Pack the resolved mask as one bit per pixel.
  function mask(view:View){
    if(!handle)throw Error('No panel')
    pose(view)
    const {mesh}=handle.comparison(),{renderer}=bridge
    const canvas=renderer.domElement,{width,height}=canvas
    const target=new T.WebGLRenderTarget(width,height),previous=renderer.getRenderTarget()
    const material=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
    const subject=new T.Mesh(mesh.geometry,material)
    subject.matrixAutoUpdate=false;subject.matrix.copy(mesh.matrixWorld);subject.updateMatrixWorld(true)
    const scene=new T.Scene()
    scene.add(subject)
    const old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    try{
      renderer.setClearColor(0,0);renderer.setRenderTarget(target);renderer.clear()
      renderer.render(scene,camera)
      const rgba=new Uint8Array(4*width*height),bits=new Uint8Array(Math.ceil(width*height/8))
      renderer.readRenderTargetPixels(target,0,0,width,height,rgba)
      let pixels=0
      for(let i=0;i<width*height;i++)if(rgba[4*i]){
        const n=(height-1-Math.floor(i/width))*width+i%width
        bits[n>>3]|=1<<(n&7);pixels++
      }
      let raw=''
      for(let i=0;i<bits.length;i+=8192)raw+=String.fromCharCode(...bits.subarray(i,i+8192))
      return {pixels,mask:btoa(raw)}
    }finally{
      renderer.setClearColor(old,alpha);renderer.setRenderTarget(previous);target.dispose();material.dispose()
    }
  }
  async function peak(view:View,mode:'host'|'idle'|'empty'|'four'|'release'){
    if(!saved)throw Error('No batch')
    cancel();releaseStress();saved.show(true);pose(view)
    const {batch,matrices}=saved
    if(mode==='release')return stats()
    const {renderer}=bridge,gl=renderer.getContext(),prior=bridge.camera
    if(mode==='four'){
      const row=await faces.describeFace('stop-758',1,ctx.signal)
      try{
        for(const [i,mount] of matrices.entries())stress.push(faces.acquireFace({id:row.entry.id,instance:'qa-peak-'+i,
          part:'panel',revision:1,contentKey:row.layoutDigest,level:0,comparisonClamp:true,
          transform:mount,state:{seed:713,wear:'clean'}},ctx.signal))
        for(const h of stress)if((await h.ready).status!=='ready')throw Error('Stress replacement failed')
      }catch(e){releaseStress();throw e}
    }
    batch.visible=mode!=='four'&&mode!=='empty'
    try{
      bridge.camera=camera
      await game().materialQA.settled()
      const times:number[]=[],pixel=new Uint8Array(4)
      let calls=0,triangles=0
      for(let i=-5;i<20;i++){
        const start=performance.now()
        game().render()
        gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const ms=performance.now()-start
        const info=game().info()
        calls=info.calls;triangles=info.triangles
        if(i>=0)times.push(ms)
      }
      times.sort((a,b)=>a-b)
      return {...stats(),calls,triangles,median:times[9],p95:times[18],times,
        textures:renderer.info.memory.textures,glError:gl.getError(),costs:stress.map(h=>h.stats().cost)}
    }finally{bridge.camera=prior}
  }
  function dispose(){restore();stop();sim.close()}
  return {reset,pose,select,settled,restore,dispose,stats,capture,audit,forceLevel,mask,peak,cancel,condition,beams,probe,detach,remove,fault:sim.fault,started:sim.started,
    sample:(side:'front'|'reverse',point:[number,number])=>handle?.sample(side,point),
    adapter:{
      async prepare(params:unknown,seed:number){
        if(seed!==713)throw Error('Unexpected seed')
        reset()
        const {id,state,light}=params as {id:string,state?:State,light?:boolean}
        await select(id,state)
        if(light)beams([{fromEye:true}])
        return {id,seed}
      },
      async ready(name:string){if(name!=='settled'||(await settled())?.event!=='faceReady')throw Error('Unavailable comparison')},
      target(name:string):[number,number,number]{
        if(name!=='mount'||!saved)throw Error('Unknown mount')
        return saved.centre.toArray()
      },
      observe(){
        if(!saved)return null
        saved.show(!removed&&!handle?.stats().attached)
        return stats()
      },dispose
    }}
}
