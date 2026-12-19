import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Faces} from './index.ts'
import type {simulation} from './faults.ts'
import {hash} from '../material-library/catalog.ts'

type Game={
  freeze():void,render():void,materialQA:{settled():Promise<void>},site:{stopFaces:T.Matrix4[]},
  info():{calls:number,triangles:number,blocked:boolean,wet:boolean},
  crowd:{selected:{id:number,x:number,y:number,z:number,a:number,action:string}[]},
  traffic:{visible:{id:number,x:number,z:number,segment:number,s:number,velocity:number}[]}
}
type View='C'|'W'|'B'|'detail'|'reverse'|'edge'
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
  return {batch,show,mount,centre,index,count,anchor}
}

export function comparison(ctx:Context,bridge:Bridge,faces:Faces,sim:ReturnType<typeof simulation>){
  let saved:ReturnType<typeof host>|undefined,handle:ReturnType<Faces['acquireFace']>|undefined
  let previous:T.PerspectiveCamera|undefined,chase=ctx.camera.clone(),camera=chase.clone()
  const notices:unknown[]=[]
  const stop=faces.observeFaces(event=>{
    if(event.key!=='qa-crossing/panel')return
    notices.push(event)
    saved?.show(event.event==='faceReleased'||event.event==='faceFailed'&&!handle?.stats().attached)
  })
  function restore(){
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
    saved=host(ctx)
    notices.length=0
    return stats()
  }
  async function select(id:string){
    if(!saved)throw Error('Missing comparison mount')
    const row=await faces.describeFace(id,1,ctx.signal)
    const request={instance:'qa-crossing',id,revision:1,part:'panel',contentKey:row.layoutDigest,
      comparisonClamp:true,transform:saved.mount,level:0,state:{seed:713,wear:'clean'}} as const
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
    saved?.show(!handle?.stats().attached)
    return event
  }
  function pose(view:View){
    if(!saved)throw Error('Missing comparison')
    camera=chase.clone()
    if(view==='C')return
    if(view==='W'||view==='B')camera.position.fromArray(view==='W'?[-172.7,7.669,-6.98]:[-182.7,2.369,-26.98])
    else {
      const d=Math.max(1,(handle?.stats().layout?.width??610)/680)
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
  function cancel(){handle?.release();handle?.release();handle=undefined}
  function dispose(){restore();stop();sim.close()}
  return {reset,pose,select,settled,restore,dispose,stats,capture,cancel,fault:sim.fault,started:sim.started,
    sample:(side:'front'|'reverse',point:[number,number])=>handle?.sample(side,point),
    adapter:{
      async prepare(params:unknown,seed:number){
        if(seed!==713)throw Error('Unexpected seed')
        reset()
        const {id}=params as {id:string}
        await select(id)
        return {id,seed}
      },
      async ready(name:string){if(name!=='settled'||(await settled())?.event!=='faceReady')throw Error('Unavailable comparison')},
      target(name:string):[number,number,number]{
        if(name!=='mount'||!saved)throw Error('Unknown mount')
        return saved.centre.toArray()
      },
      observe(){
        if(!saved)return null
        saved.show(!handle?.stats().attached)
        return stats()
      },dispose
    }}
}
