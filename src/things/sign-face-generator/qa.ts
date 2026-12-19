import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Faces,Spot,State} from './index.ts'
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
  let removed=false,transform=new T.Matrix4()
  const notices:unknown[]=[]
  const stop=faces.observeFaces(event=>{
    if(event.key!=='qa-crossing/panel')return
    notices.push(event)
    saved?.show(!removed&&(event.event==='faceReleased'||event.event==='faceFailed'&&!handle?.stats().attached))
  })
  function restore(){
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
  async function select(id:string,state:State={seed:713,wear:'clean'}){
    if(!saved)throw Error('Missing comparison mount')
    const row=await faces.describeFace(id,1,ctx.signal)
    transform.copy(saved.mount)
    removed=false
    const request={instance:'qa-crossing',id,revision:1,part:'panel',contentKey:row.layoutDigest,
      comparisonClamp:true,transform:saved.mount,level:0,state} as const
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
  function at({point:[x,y],side='front'}:Sample,angle:number,distance:number){
    const direction=side==='front'?1:-1,radians=angle*Math.PI/180
    const z=side==='reverse'?0:handle?.stats().id.startsWith('stop-')?.003:.002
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
  function dispose(){restore();stop();sim.close()}
  return {reset,pose,select,settled,restore,dispose,stats,capture,cancel,condition,beams,probe,detach,remove,fault:sim.fault,started:sim.started,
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
