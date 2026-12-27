import {BufferAttribute,Mesh,MeshStandardMaterial,Vector3,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {deposition} from './deposit.ts'
import {sample} from './index.ts'

type Parts=ReadonlyMap<string,Object3D>
type Frame={s:number,tip:Vector3}
type View={id:string,active?:{product:string,total:number},result?:string,failed:boolean}
export async function models(signal:AbortSignal){
  const response=await fetch('/assets/things/3d-printing/filament.glb',{signal})
  if(!response.ok)throw Error('Missing filament model')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const mesh=(key:string)=>scene.getObjectByName(key) as Mesh
  const clip=mesh('clip'),curls=mesh('curls'),reel=mesh('reel'),bracket=mesh('bracket')
  const instances=new Map<Parts,ReturnType<typeof mount>>()
  function release(parts:Parts){
    instances.get(parts)?.dispose()
    instances.delete(parts)
  }
  function dispose(){
    for(const parts of instances.keys())release(parts)
    scene.traverse(obj=>{
      if(obj instanceof Mesh){obj.geometry.dispose();obj.material.dispose()}
    })
  }
  if(signal.aborted||![clip,curls,reel,bracket].every(m=>m?.geometry.index&&m.geometry.attributes.color)){
    dispose()
    throw Error('Invalid or stale filament model')
  }
  function mount(parts:Parts){
    const stock=parts.get('stock') as Mesh,product=parts.get('product') as Mesh
    const head=parts.get('head')!,bed=parts.get('bed')!
    const frame=parts.get('frame') as Mesh
    const fixed=bracket.geometry.clone()
    if(frame.geometry.hasAttribute('uv')){
      const uv=new Float32Array(fixed.attributes.position.count*2)
      uv.fill(.25)
      fixed.setAttribute('uv',new BufferAttribute(uv,2))
    }
    const previous=[stock,product,frame].map(m=>({geometry:m.geometry,material:m.material}))
    const joined=mergeGeometries([frame.geometry,fixed])
    frame.geometry=joined
    fixed.dispose()
    const spool=reel.geometry.clone(),initial=reel.geometry.attributes.position
    const winding=spool.attributes.position
    const {geometry,cut}=deposition(clip.geometry)
    const hub=new MeshStandardMaterial({vertexColors:true,roughness:.48})
    const plastic=new MeshStandardMaterial({color:0x929aa1,roughness:.48})
    plastic.onBeforeCompile=shader=>{
      shader.vertexShader='varying float ridge;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nridge = position.y * 31415.9265;')
      shader.fragmentShader='varying float ridge;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = normalize(normal + viewMatrix[1].xyz * sin(ridge) * .13 * (1.0 - smoothstep(.5,3.14,fwidth(ridge))));')
    }
    stock.geometry=spool
    stock.material=hub
    product.material=plastic
    let radius=-1
    function draw(frame:Frame,view:View){
      const active=view.active?.product==='cable-clip',shelf=view.result==='cable-clip'
      const failed=view.failed&&!active&&!shelf
      const state=sample(frame.s+.6,view.active?view.active.total-.6:30)
      const r=active&&state.p<1?state.radius:24.9
      if(radius!==r){
        radius=r
        for(let i=0;i<initial.count;i++){
          const x=initial.getX(i),y=initial.getY(i)
          if(Math.abs(initial.getZ(i))<.0071){
            const scale=Math.hypot(x,y)>.05?r/55:Math.min(1,r/25)
            winding.setXY(i,x*scale,y*scale)
          }
        }
        winding.needsUpdate=true
      }
      stock.visible=true
      stock.position.set(.271,1.357,.036)
      stock.rotation.z=state.turns*2*Math.PI
      head.position.set(state.x/1000,0,state.z/1000)
      head.localToWorld(frame.tip.set(0,1.429,0))
      bed.position.y=-state.drop/1000
      product.visible=failed||shelf||active&&state.p>0
      product.scale.setScalar(1)
      product.geometry=failed?curls.geometry:shelf?clip.geometry:geometry
      if(active)cut(state.complete,state.fraction)
      if(shelf)product.position.set(0,.385,.235)
      else product.position.set(0,1.429+bed.position.y,0)
      Object.assign(frame,state,{x:head.position.x,z:head.position.z})
    }
    function dispose(){
      Object.assign(stock,previous[0])
      Object.assign(product,previous[1])
      Object.assign(frame,previous[2])
      joined.dispose()
      hub.dispose();plastic.dispose();geometry.dispose();spool.dispose()
    }
    return {draw,dispose}
  }
  function motion(frame:Frame,parts:Parts,view:View){
    if(view.active&&view.active.product!=='cable-clip'){release(parts);return}
    let instance=instances.get(parts)
    if(!instance)instances.set(parts,instance=mount(parts))
    instance.draw(frame,view)
  }
  return {release,dispose,motion}
}
