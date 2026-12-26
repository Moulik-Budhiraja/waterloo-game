import {BoxGeometry,Color,Group,HemisphereLight,Mesh,MeshStandardMaterial,PerspectiveCamera,Scene,type WebGLRenderer} from 'three'
import {stationBatch} from '../furniture-interactions/batch.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {registry,type Fixture} from '../night-light-rendering/index.ts'
import {colour} from '../night-light-rendering/photometry.ts'
import {registerCost,recordCosts,scope,control} from '../performance-budget/index.ts'
import {family,loadStock} from './stock.ts'
import {instances,portalBatch} from './views.ts'
import {radianceFor} from './emission.ts'

export function measure(renderer:WebGLRenderer,draw:()=>void){
  const gl=renderer.getContext(),times=[]
  renderer.info.reset();draw();gl.finish()
  for(let i=0;i<5;i++){
    renderer.info.reset()
    const start=performance.now()
    draw();times.push(performance.now()-start);gl.finish()
  }
  const {calls,triangles}=renderer.info.render
  return {calls,triangles,textures:renderer.info.memory.textures,median:times.sort((a,b)=>a-b)[2]}
}

// Only used by the loopback laboratory. The rack has no walking surface.
export async function stress(renderer:WebGLRenderer,api:Furniture,signal:AbortSignal,style:'string'|'dome',forced:boolean,reference=false){
  const scene=new Scene(),camera=new PerspectiveCamera(55,16/9,.1,100)
  camera.position.z=40
  scene.background=new Color(0x1b2331)
  scene.add(new HemisphereLight(0xfff7eb,0xbeb3aa,1.1))
  const fittings=new Group(),shell=new Group(),host=registry(),binding=host.service.register('rack')
  scene.add(fittings,shell)
  const cleanup:(()=>void)[]=[host.stop]
  const records:Fixture[]=[],products:number[]=[]
  const offsets=Array.from({length:56},(_,i)=>[(i%8-3.5)*7,(3-Math.floor(i/8))*4-1.375,0])
  const stock=await loadStock(api,signal,style)
  const remove=registerCost(family,{cases:['rack'],peak:4480,resources:['placements','geometry'],batches:['surface','lens'],
    active:()=>[style],control(){fittings.visible=false;return ()=>{fittings.visible=true}},
    sampleOutput:()=>host.service.current().sources.length,
    replay(_,output){if(output!==host.service.current().sources.length)throw Error('Lost sources')}})
  cleanup.push(remove)
  try{
    const costs=recordCosts(()=>{throw Error('No device calibration')})
    cleanup.push(costs.disconnect)
    const wall=new MeshStandardMaterial({color:0xafa599})
    cleanup.push(()=>wall.dispose())
    for(const [x,y,z,w,h,d] of [[0,1.375,-2.05,6,2.75,.1],[0,2.80,.5,6,.1,5],[0,-.05,.5,6,.1,5],[-3.05,1.375,.5,.1,2.75,5],[3.05,1.375,.5,.1,2.75,5]]){
      const geo=new BoxGeometry(w,h,d),batch=instances(new Mesh(geo,wall),offsets)
      batch.position.set(x,y,z);shell.add(batch)
      cleanup.push(()=>{batch.dispose();geo.dispose()})
    }
    const paint:((on:boolean)=>void)[]=[]
    for(const level of forced?[0,1,2]:[0]){
      const rooms=forced?offsets.slice([0,8,24][level],[8,24,56][level]):offsets
      const hardware=new Group(),parts:Mesh[]=[]
      for(const [index,s] of stock.entries()){
        const m=await s.load(signal,level)
        cleanup.push(m.release);signal.throwIfAborted()
        if(!index){
          m.scene.position.set(0,1.27,-2)
          hardware.add(m.scene)
          paint.push(on=>{m.parts.get('rocker')!.rotation.x=on?.3:-.3})
          continue
        }
        for(let i=0;i<8;i++){
          const x=style==='dome'?(i%4-1.5)*1.5:i%2?1.25:-1.25
          const y=style==='dome'?2.75:.6*(1+Math.floor(i/2)),z=style==='dome'?i<4?-1:1:-1.9
          const copy=m.scene.clone()
          copy.position.set(x,y,z);copy.updateMatrixWorld(true);hardware.add(copy)
          for(const h of s.heads){
            for(const [a,b,c] of rooms){
              const id='h'+records.length
              records.push({id,key:id,world:'waterloo',level:1,position:{x:a+x+h.p[0],y:b+y+h.p[1],z:c+z+h.p[2]},
                kind:'point',candela:h.cd,rangeM:h.range,kelvin:3000,gate:'owner',evidence:{all:'test rack'}})
            }
          }
        }
      }
      hardware.traverse(o=>{if(o instanceof Mesh)parts.push(o)})
      const body=stationBatch(hardware)
      // The far dome GLB joins its opal bowl and collar into one mesh.
      // The 3 mm reveal separates their local vertex ranges.
      const stockPlate=hardware.children[0]
      const bowl=(m:Mesh)=>style==='dome'&&level===2&&m.parent!==stockPlate&&m.name.startsWith('part__mount')
      const glow=radianceFor(body,parts,(m,i)=>m.name.startsWith('part__lens')||
        bowl(m)&&m.geometry.attributes.position.getY(i)<-.021)
      const mesh=instances(body.mesh,rooms)
      const compact=!forced&&!reference
      if(!compact){
        fittings.add(mesh)
        products.push(mesh.geometry.index!.count/3*rooms.length)
      }
      let visible:Mesh|undefined
      cleanup.push(()=>visible?.geometry.dispose())
      cleanup.push(()=>{mesh.dispose();body.dispose()})
      paint.push(on=>{
        body.update()
        for(const m of parts)(m.material as import('three').MeshStandardMaterial).emissive.setRGB(...colour(3000)).multiplyScalar(on?2:0)
        glow()
        if(compact){
          visible?.removeFromParent();visible?.geometry.dispose()
          visible=portalBatch(body.mesh,rooms,camera.position,{left:-3,right:3,bottom:0,top:2.75,z:3})
          fittings.add(visible)
          products[0]=visible.geometry.index!.count/3
        }
        for(const m of parts)(m.material as import('three').MeshStandardMaterial).emissive.setScalar(0)
      })
    }
    const draw=()=>scope(family,'colour',()=>renderer.render(scene,camera))
    const frames=[]
    for(const on of [false,true]){
      scope(family,'publish',()=>{
        binding.replace(on?2:1,records.map(r=>({...r,enabled:on})))
        for(const fn of paint)fn(on)
      })
      const live=host.service.current().sources.filter(s=>s.effectiveCandela).length
      const full=measure(renderer,draw),png=renderer.domElement.toDataURL().split(',')[1]
      const replay=control(family,[records.length])
      let base
      try{replay.advance(0);base=measure(renderer,draw)}finally{replay.finish()}
      frames.push({live,full,base,png,products:[...products],spans:costs.closeFrame()})
    }
    return {frames,products}
  }finally{for(const fn of cleanup.reverse())fn()}
}
