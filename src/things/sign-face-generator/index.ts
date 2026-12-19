import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadLevel,partsFor,socketsFor,shapesFor,costFor,peakCost} from '../asset-pipeline/index.ts'
import {describeFace,readCatalogue,root,manifest,type Face,type Accessory,type Side} from './catalogue.ts'
import {finish,type LibraryService,type State} from './finish.ts'
export {describeFace,readCatalogue} from './catalogue.ts'
export type {Entry,Face} from './catalogue.ts'

export type Request={instance:string,part:'panel',id:string,revision:number,contentKey:string,level:0|1|2,
  transform:T.Matrix4,state:State,comparisonClamp?:boolean}
type Notice={key:string,id:string,generation:number,revision:number,event:'faceReady'|'faceReleased'|'faceFailed',
  status:'ready'|'failed'|'released'|'degraded',reason:string|null}
type Listener=(event:Notice)=>void
type Decoded=Awaited<ReturnType<typeof loadLevel>>
type Job={users:number,abort:AbortController,promise:Promise<Decoded>,decoded?:Decoded}
type Phase='requested'|'loading'|'binding'|'ready'|'failed'|'released'
type Panel={mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,face:Face,dispose:()=>void,
  cost:ReturnType<typeof costFor>,peak:ReturnType<typeof peakCost>}
export type Driver={
  load:typeof loadLevel
  alarm:(fn:()=>void)=>()=>void
}
const normal:Driver={load:loadLevel,alarm(fn){const id=setTimeout(fn,8000);return ()=>clearTimeout(id)}}

// Three's compileAsync polls via window timers, which are frozen at tick 0
// during harness preparation. Poll the same program on presentation frames.
// Cancellation must stop polling before Three disposes the material.
async function compile(renderer:T.WebGLRenderer,mesh:T.Mesh,camera:T.Camera,scene:T.Scene,signal:AbortSignal){
  renderer.compile(mesh,camera,scene)
  const {currentProgram}=renderer.properties.get(mesh.material) as {
    currentProgram:{program:WebGLProgram,isReady():boolean}
  }
  while(!currentProgram.isReady()){
    await new Promise<void>((resolve,reject)=>{
      const cancel=()=>{cancelAnimationFrame(frame);reject(signal.reason)}
      const frame=requestAnimationFrame(()=>{signal.removeEventListener('abort',cancel);resolve()})
      signal.addEventListener('abort',cancel,{once:true})
    })
    signal.throwIfAborted()
  }
  const gl=renderer.getContext()
  if(!gl.getProgramParameter(currentProgram.program,gl.LINK_STATUS))throw Error('Sign shader link failed')
}

function sample(panel:Panel,side:Side,[x,y]:[number,number]){
  const frame=panel.face.layout.sides.find(s=>s.side===side)
  if(!frame||![x,y].every(Number.isFinite))throw Error('Invalid sample')
  const {geometry}=panel.mesh
  const ray=new T.Ray(new T.Vector3(x*frame.right*.001,y*.001,frame.normal),new T.Vector3(0,0,-frame.normal))
  const {position,uv1}=geometry.attributes,indices=geometry.index!
  let nearest=Infinity,result=null
  for(let i=0;i<indices.count;i+=3){
    const v=indices.getX(i)
    if(uv1.getY(v)!==frame.normal)continue
    const point=(k:number)=>new T.Vector3().fromBufferAttribute(position,indices.getX(i+k))
    const hit=ray.intersectTriangle(point(0),point(1),point(2),true,new T.Vector3())
    if(hit&&hit.distanceTo(ray.origin)<nearest){
      nearest=hit.distanceTo(ray.origin)
      result=Object.values(panel.face.levels[0].regions).find(r=>r.region===uv1.getX(v)&&r.side===frame.normal)
    }
  }
  return result
}

export function createFaces(scene:T.Scene,camera:T.Camera,renderer:T.WebGLRenderer,library:LibraryService,driver=normal){
  const jobs=new Map<string,Job>(),active=new Map<string,()=>void>(),listeners=new Set<Listener>()
  let catalogue:ReturnType<typeof readCatalogue>|undefined
  let generation=0,closed=false,unregister:(()=>void)|undefined
  async function catalogueFor(signal:AbortSignal){
    if(closed)throw Error('Service released')
    signal.throwIfAborted()
    if(catalogue)return catalogue
    const response=await fetch(root+'catalogue.json',{signal})
    if(!response.ok)throw Error('Missing sign catalogue')
    const value=readCatalogue(await response.json())
    signal.throwIfAborted()
    if(closed)throw Error('Service released')
    return catalogue??=value
  }
  // Pool only outstanding decodes. A refresh must revalidate its bytes even if
  // the old generation still has a visible mesh.
  async function lease(row:Face|Accessory,signal:AbortSignal,cleanup:(()=>void)[]){
    const asset=await manifest(row,signal),key=row.levels[0].digest
    signal.throwIfAborted()
    let job=jobs.get(key)
    if(!job){
      const abort=new AbortController()
      const j:Job={users:0,abort,promise:driver.load(asset,row.entry.id,0,abort.signal)}
      jobs.set(key,j)
      const remove=()=>{if(jobs.get(key)===j)jobs.delete(key)}
      j.promise.then(value=>{remove();j.decoded=value;if(!j.users)value.release()},remove)
      job=j
    }
    job.users++
    cleanup.push(()=>{
      if(!--job.users){
        if(jobs.get(key)===job)jobs.delete(key)
        job.abort.abort();job.decoded?.release()
      }
    })
    const decoded=await job.promise
    signal.throwIfAborted()
    const mesh=decoded.parts.get('panel')
    if(!(mesh instanceof T.Mesh)||!mesh.geometry.attributes.uv1||!mesh.material.vertexColors)throw Error('Missing panel attributes')
    return {asset,mesh:mesh as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>}
  }
  function acquireFace(initial:Request,signal:AbortSignal){
    signal.throwIfAborted()
    const key=initial.instance+'/'+initial.part
    if(closed||!initial.instance||initial.part!=='panel'||active.has(key))throw Error('Invalid or duplicate instance '+key)
    let request=initial,current:Panel|undefined,phase:Phase='requested',sequence=0,reason:string|null=null
    let pending:AbortController|undefined,ready:Promise<Notice>
    function emit(event:Notice['event'],status:Notice['status'],message:string|null):Notice{
      reason=message
      const notice=Object.freeze({key,id:request.id,revision:request.revision,generation:sequence,event,status,reason})
      for(const listener of listeners){
        try{listener(notice)}catch(e){console.error('Face observer failed',e)}
      }
      return notice
    }
    function start(next:Request){
      if(phase==='released'||closed)throw Error('Face released')
      if(next.instance!==initial.instance||next.part!==initial.part||
        next.id===request.id&&next.revision<request.revision)throw Error('Stale face revision')
      pending?.abort()
      if(current&&(next.contentKey!==request.contentKey||next.id!==request.id||next.revision!==request.revision)){
        current.dispose();current=undefined
      }
      request={...next,transform:next.transform.clone(),state:{...next.state}}
      const req=request,token=sequence=++generation,controller=pending=new AbortController()
      phase='loading'
      const abort=controller.signal,cleanup:(()=>void)[]=[]
      const dispose=()=>{while(cleanup.length)cleanup.pop()!()}
      const timer=driver.alarm(()=>controller.abort(Error('face-timeout')))
      async function stage(){
        if(!req.transform.elements.every(Number.isFinite)||!req.transform.determinant())throw Error('Invalid mount')
        const catalogue=await catalogueFor(abort)
        const face=describeFace(catalogue,req.id,req.revision)
        if(req.contentKey!==face.layoutDigest)throw Error('Unknown side content')
        if(![0,1,2].includes(req.level))throw Error('Invalid level')
        // No reduced level is qualified yet. Every demand retains full detail.
        const {mesh:source,asset}=await lease(face,abort,cleanup)
        abort.throwIfAborted()
        const state={instance:req.instance}
        if(partsFor(asset,state).length!==1||socketsFor(asset,state)[0]?.id!=='mount'||shapesFor(asset,state).length)
          throw Error('Unexpected panel ownership')
        const cost=costFor(asset,req.id,0,state,1)
        let geometry=source.geometry.clone()
        if(req.comparisonClamp){
          cleanup.push(()=>geometry.dispose())
          const bracket=await lease(catalogue.clamp,abort,cleanup)
          abort.throwIfAborted()
          const merged=mergeGeometries([geometry,bracket.mesh.geometry])
          geometry.dispose()
          if(!merged)throw Error('Incompatible comparison clamp')
          geometry=merged
          const extra=costFor(bracket.asset,'clamp',0,state,1)
          cost.triangles+=extra.triangles;cost.downloadBytes+=extra.downloadBytes
        }else cleanup.push(()=>geometry.dispose())
        if(cost.triangles>8000||cost.colourDraws!==1)throw Error('Panel budget')
        const channel=geometry.getAttribute('uv1')
        geometry.setAttribute('panelRegion',new T.Float32BufferAttribute(Array.from({length:channel.count},(_,i)=>channel.getX(i)),1))
        const material=source.material.clone()
        const mesh=new T.Mesh(geometry,material)
        mesh.name='sign-face/'+key
        mesh.castShadow=mesh.receiveShadow=true
        mesh.matrixAutoUpdate=false;mesh.matrix.copy(req.transform);mesh.updateMatrixWorld(true)
        cleanup.push(()=>{mesh.removeFromParent();material.dispose()})
        phase='binding'
        unregister??=library.registerFinish('sign-sheet','plastics',{roughness:.33})
        timer()
        const ref=library.open()
        cleanup.push(ref.release)
        const status=await ref.ready
        abort.throwIfAborted()
        // The shared material library owns its independent two-attempt timeout.
        const stopAlarm=driver.alarm(()=>controller.abort(Error('binding-timeout')))
        cleanup.push(stopAlarm)
        if(ref.pack)cleanup.push(finish(mesh,req.instance,req.state,library,ref,!!scene.environment))
        await compile(renderer,mesh,camera,scene,abort)
        stopAlarm()
        abort.throwIfAborted()
        return {mesh,face,dispose,cost,peak:peakCost(asset,req.id),degraded:status.reason}
      }
      const cancelled=new Promise<never>((_,reject)=>abort.addEventListener('abort',()=>reject(abort.reason),{once:true}))
      return Promise.race([stage(),cancelled]).then(panel=>{
        abort.throwIfAborted()
        if(token!==sequence)throw Error('Obsolete generation')
        current?.dispose()
        current=panel;scene.add(panel.mesh);phase='ready'
        return emit('faceReady',panel.degraded?'degraded':'ready',panel.degraded)
      }).catch(error=>{
        dispose()
        if(sequence!==token){
          // A caller may release before awaiting ready. Settle the old promise
          // without publishing a second event for the obsolete generation.
          return {event:'faceReleased',status:'released',key,id:req.id,revision:req.revision,
            generation:token,reason:'superseded'} satisfies Notice
        }
        phase='failed'
        return emit('faceFailed','failed',String(error))
      }).finally(()=>{timer();if(pending===controller)pending=undefined})
    }
    function release(){
      if(phase==='released')return
      sequence=++generation;phase='released';pending?.abort()
      signal.removeEventListener('abort',release)
      renderer.domElement.removeEventListener('webglcontextrestored',retry)
      active.delete(key);current?.dispose();current=undefined
      emit('faceReleased','released',null)
    }
    function retry(){if(phase!=='released')ready=start(request)}
    signal.addEventListener('abort',release,{once:true})
    renderer.domElement.addEventListener('webglcontextrestored',retry)
    active.set(key,release)
    ready=start(initial)
    return {
      get ready(){return ready},
      update(patch:Partial<Request>){return ready=start({...request,...patch})},
      sample(side:Side,point:[number,number]){return current?sample(current,side,point):null},
      stats:()=>({key,id:request.id,revision:request.revision,phase,reason,generation:sequence,attached:!!current?.mesh.parent,
        cost:current?.cost??null,peak:current?.peak??null,layout:current?.face.layout??null}),
      release
    }
  }
  return {
    async describeFace(id:string,revision:number,signal=new AbortController().signal){
      return describeFace(await catalogueFor(signal),id,revision)
    },
    acquireFace,
    observeFaces(listener:Listener){listeners.add(listener);return ()=>listeners.delete(listener)},
    stats:()=>({generation,owners:active.size,pending:jobs.size,listeners:listeners.size}),
    dispose(){
      closed=true
      for(const release of active.values())release()
      unregister?.();listeners.clear();catalogue=undefined
    }
  }
}
export type Faces=ReturnType<typeof createFaces>
