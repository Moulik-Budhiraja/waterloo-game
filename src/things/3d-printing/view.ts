import {BufferAttribute,Mesh,MeshStandardMaterial,Vector3,type Object3D} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {shelfBatch} from './batch.ts'
import {deposition} from './deposit.ts'
import {products} from '../crafting-system/catalogue.ts'
import {sample,supported} from './index.ts'

type Parts=ReadonlyMap<string,Object3D>
type Frame={s:number,tip:Vector3}
const basic=products.filter(p=>p.routes.some(r=>r.needs.some(n=>n.capability==='printing'&&n.level===1)))
export type Demo={model:string,value:number,phase:number}
type View={variant?:string,colour?:number,attached?:boolean,inserts?:boolean,feed?:string,grams?:number,flex?:number,waste?:string,demo?:Demo,id:string,active?:{product:string,total:number},result?:string,failed:boolean}
export async function models(signal:AbortSignal){
  const response=await fetch('/assets/things/3d-printing/filament.glb',{signal})
  if(!response.ok)throw Error('Missing filament model')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const mesh=(key:string)=>scene.getObjectByName(key) as Mesh
  const shape=(id:string)=>mesh(id==='cable-clip'?'clip':id)
  const curls=mesh('curls'),reel=mesh('reel'),bracket=mesh('bracket')
  const instances=new Map<Parts,ReturnType<typeof mount>>()
  function release(parts:Parts){
    instances.get(parts)?.dispose()
    instances.delete(parts)
  }
  const held=new Mesh(shape('cable-clip').geometry,new MeshStandardMaterial({roughness:.48}))
  const scars=new Mesh(mesh('camera-mount-scars').geometry,new MeshStandardMaterial({vertexColors:true,roughness:.48}))
  held.add(scars)
  function carry(ctx:Context,inv:Inventory,feed?:string,colour?:number){
    const body=ctx.avatar.body,item=inv.get(inv.selection('player'))
    if(!body||body.released||!item?.grip||item.holder!=='player'||!basic.some(p=>p.id===item.def.kind)){
      held.removeFromParent()
      return
    }
    const side='actor' in item.place&&item.place.slot==='left'?'L':'R'
    const [bone,x,y,z]=body.description.sockets['grip'+side]
    const parent=body.bones[bone]
    if(held.parent!==parent)parent.add(held)
    held.name=item.id
    held.geometry=shape(item.def.kind).geometry
    held.position.set(x,y-item.def.size[2]/2000,z)
    held.material.color.setHex(colour??(feed==='pla-bundle'?0xe6e3d9:0x929aa1))
    scars.visible=supported.has(item.def.kind)
    if(scars.visible)scars.geometry=mesh(item.def.kind+'-scars').geometry
  }
  function dispose(){
    held.removeFromParent()
    held.material.dispose();scars.material.dispose()
    for(const parts of instances.keys())release(parts)
    scene.traverse(obj=>{
      if(obj instanceof Mesh){obj.geometry.dispose();obj.material.dispose()}
    })
  }
  const assets=[mesh('well'),mesh('wide-plate'),mesh('side-bracket'),...Array.from(supported,id=>mesh(id+'-scars')),curls,reel,bracket,...basic.map(p=>shape(p.id)),...Array.from(supported,id=>mesh(id+'-web')),mesh('inserts'),mesh('cradle'),mesh('wheel'),mesh('lid')]
  if(signal.aborted||!assets.every(m=>m?.geometry.index&&m.geometry.attributes.color)){
    dispose()
    throw Error('Invalid or stale filament model')
  }
  function mount(parts:Parts,twin:boolean){
    const stock=parts.get('stock') as Mesh,product=parts.get('product') as Mesh
    const head=parts.get('head')!,bed=parts.get('bed') as Mesh
    const frame=parts.get('frame') as Mesh
    const previous=[stock,product,frame,bed].map(m=>({geometry:m.geometry,material:m.material}))
    const shell=frame.geometry.clone(),positions=shell.attributes.position
    // Lower only the four upper corners of the original solid pedestal.
    for(let i=0;i<positions.count;i++){
      if(Math.abs(positions.getY(i)-1.192)<1e-5&&Math.abs(Math.abs(positions.getX(i))-.225)<1e-5)
        positions.setY(i,1.078)
    }
    function fixture(key:string){
      const fixed=mesh(key).geometry.clone()
      fixed.deleteAttribute('_base')
      if(shell.hasAttribute('uv')){
        const uv=new Float32Array(fixed.attributes.position.count*2)
        uv.fill(.25)
        fixed.setAttribute('uv',new BufferAttribute(uv,2))
      }
      return fixed
    }
    const additions=[shell,fixture('well'),fixture(twin?'side-bracket':'bracket')]
    const joined=mergeGeometries(additions)
    frame.geometry=joined
    for(const g of additions)g.dispose()
    if(twin)bed.geometry=fixture('wide-plate')
    const spool=reel.geometry.clone(),initial=reel.geometry.attributes.position
    const winding=spool.attributes.position
    const web=new Mesh(mesh('camera-mount-web').geometry,new MeshStandardMaterial({color:0xa4adb4,roughness:.48}))
    const demo=new Mesh(mesh('wheel').geometry,new MeshStandardMaterial({vertexColors:true,roughness:.48}))
    const inserts=new Mesh(mesh('inserts').geometry,demo.material)
    inserts.position.set(-.15,.625,.27)
    const batch=shelfBatch(parts.get('shelves') as Mesh,[web,demo,inserts])
    let current='',cut:ReturnType<typeof deposition>|undefined,support:ReturnType<typeof deposition>|undefined
    const tint=spool.attributes.color
    const hub=new MeshStandardMaterial({vertexColors:true,roughness:.48})
    const plastic=new MeshStandardMaterial({color:0x929aa1,roughness:.48})
    const reclaimed={value:0}
    plastic.onBeforeCompile=shader=>{
      shader.uniforms.reclaimed=reclaimed
      shader.vertexShader='varying vec3 localPart; varying float ridge;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nlocalPart = position; ridge = position.y * 31415.9265;')
      shader.fragmentShader='uniform float reclaimed; varying vec3 localPart; varying float ridge;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 cell = floor(localPart * 720.);
          float fleck = fract(sin(dot(cell,vec3(12.9898,78.233,32.17))) * 43758.5453);
          diffuseColor.rgb *= 1. - .38 * reclaimed * step(.917, fleck) * (1. - smoothstep(.0008,.003,length(fwidth(localPart))));`)
        .replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = normalize(normal + viewMatrix[1].xyz * sin(ridge) * .13 * (1.0 - smoothstep(.5,3.14,fwidth(ridge))));')
    }
    stock.geometry=spool
    stock.material=hub
    product.material=plastic
    let radius=-1,lastFeed=''
    function draw(frame:Frame,view:View){
      const id=view.active?.product??view.result??view.waste??'cable-clip'
      const def=basic.find(p=>p.id===id)??basic.find(p=>p.id==='cable-clip')!
      const active=!!view.active,shelf=view.result===id,failed=view.failed&&!active&&!shelf
      const size=def.def.size
      const state=sample(frame.s+.6,view.active?view.active.total-.6:30,view.grams??30,[...size])
      if(current!==id){
        cut?.geometry.dispose();support?.geometry.dispose()
        current=id
        cut=deposition(shape(id).geometry)
        support=supported.has(id)?deposition(mesh(id+'-web').geometry):undefined
      }
      const feed=view.feed??'print-filament'
      if(lastFeed!==feed+view.colour){
        lastFeed=feed+view.colour
        reclaimed.value=Number(feed==='print-scrap')
        plastic.color.setHex(view.colour??(feed==='pla-bundle'?0xe6e3d9:0x929aa1))
        for(let i=0;i<initial.count;i++)if(Math.abs(initial.getZ(i))<.0071){
          const c=plastic.color
          tint.setXYZ(i,c.r,c.g,c.b)
        }
        tint.needsUpdate=true
      }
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
      if(twin)stock.position.set(.315,1.357,0)
      else stock.position.set(.271,1.357,.036)
      stock.rotation.set(0,twin?Math.PI/2:0,state.turns*2*Math.PI)
      head.position.set(state.x/1000,0,state.z/1000)
      head.localToWorld(frame.tip.set(0,1.429,0))
      bed.position.y=-state.drop/1000
      product.visible=failed||shelf||active&&state.p>0
      product.scale.setScalar(1)
      product.geometry=failed?curls.geometry:shelf?shape(id).geometry:cut!.geometry
      if(active){
        cut!.cut(state.complete,state.fraction,size[0])
        support?.cut(state.complete,state.fraction,size[0])
      }
      if(shelf)product.position.set(0,.3852,.35-size[1]/2000)
      else product.position.set(0,1.429+bed.position.y,0)
      const flex=view.flex??0
      web.visible=!!support&&(shelf&&view.attached!==false||active&&state.p>0||!!view.waste)
      if(web.visible){
        web.geometry=active?support!.geometry:mesh(id+'-web').geometry
        web.position.copy(product.position)
        web.rotation.x=-flex*Math.PI/180
        if(flex){
          web.geometry.computeBoundingBox()
          const box=web.geometry.boundingBox!
          const pivot=new Vector3(0,box.max.y,(box.min.z+box.max.z)/2)
          web.position.add(pivot.clone().sub(pivot.applyQuaternion(web.quaternion)))
        }
        if(view.waste)web.position.set(.16,.3852,.22)
      }
      inserts.visible=active&&!!view.inserts
      demo.visible=!!view.demo
      if(view.demo){
        const {model,value,phase}=view.demo
        demo.geometry=mesh(model).geometry
        demo.rotation.set(0,0,0)
        demo.position.set(.19,model==='wheel'?.94:.921,.338)
        if(model==='wheel')demo.rotation.z=phase
        if(model==='cradle')demo.position.x+=Math.sin(phase)*value/1000
        if(model==='lid'){demo.position.set(.19,.90,.362);demo.rotation.x=-value*Math.PI/180}
      }
      batch.draw()
      Object.assign(frame,state,{product:active||shelf?id:undefined,flex,supports:Number(web.visible&&!view.waste),demo:view.demo,x:head.position.x,z:head.position.z})
    }
    function dispose(){
      Object.assign(stock,previous[0])
      Object.assign(product,previous[1])
      Object.assign(frame,previous[2])
      if(twin)bed.geometry.dispose()
      Object.assign(bed,previous[3])
      stock.rotation.set(0,0,0)
      joined.dispose();batch.dispose()
      web.removeFromParent();demo.removeFromParent();inserts.removeFromParent()
      web.material.dispose();demo.material.dispose()
      hub.dispose();plastic.dispose();cut?.geometry.dispose();support?.geometry.dispose();spool.dispose()
    }
    return {draw,dispose}
  }
  function motion(frame:Frame,parts:Parts,view:View){
    if(view.active&&!basic.some(p=>p.id===view.active!.product)){release(parts);return}
    if(view.result&&!basic.some(p=>p.id===view.result))view={...view,result:undefined}
    let instance=instances.get(parts)
    if(!instance)instances.set(parts,instance=mount(parts,view.variant==='twin'))
    instance.draw(frame,view)
  }
  return {release,dispose,motion,carry}
}
