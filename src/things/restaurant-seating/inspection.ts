import * as T from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {setup} from '../furniture-interactions/thing.ts'
import type {ActionPoint} from '../../actions.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import {bind,openMaterials} from '../material-library/index.ts'
import {layout,wear,type Model,type Finish,type register} from './catalogue.ts'
import {preset,offsets} from './service.ts'
import {fitSurvey,stations} from './survey.ts'

// QA only. Never add a fixture to a live room, the site grid or a save.
export function inspection(ctx:Context,definitions:()=>ReturnType<typeof register>,interactions:ReturnType<typeof setup>){
  const events:unknown[]=[]
  const off=interactions.subscribe(e=>events.push(e))
  const cache=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
  let renderer:T.WebGLRenderer|undefined
  let materials:ReturnType<typeof openMaterials>|undefined
  const wall=new T.Mesh(new T.BoxGeometry(2.1,1.4,.1),new T.MeshStandardMaterial({color:0xbdb9ac}))
  wall.position.set(0,.7,-.31)
  const floor=new T.Mesh(new T.PlaneGeometry(6,6),new T.MeshStandardMaterial({color:0xaca69f}))
  floor.rotation.x=-Math.PI/2
  floor.receiveShadow=true
  function snapshot(outdoor:ActionPoint[]){
    const r=ctx.rooms.active??undefined
    const points=r?[...r.activity.points.cells.values()].flat():outdoor
    const groups=fitSurvey(r?.l.b.id??0,stations(points,r))
    const copy=r?.body&&new T.Mesh(r.body,new T.MeshBasicMaterial({side:T.DoubleSide}))
    const heights:number[]=[]
    if(copy&&r?.body){
      copy.position.set(r.origin[0],r.y,r.origin[1]);copy.rotation.y=r.yaw;copy.updateMatrixWorld(true)
      const mesh=copy
      if(!mesh)throw Error('No room triangles')
      for(const g of groups)for(const p of g.places){
        const [x,z]=r.world(p.x,p.z)
        const ray=new T.Raycaster(new T.Vector3(x,r.y+p.y+.56,z),new T.Vector3(0,-1,0),0,.25)
        const hit=ray.intersectObject(mesh,false)[0]
        if(!hit)throw Error('Seat surface absent '+p.key)
        heights.push(hit.point.y-r.y)
      }
      copy.material.dispose()
    }
    const {x,y,z,heading}=ctx.player
    return {groups,heights,player:{x,y,z,heading},clock:ctx.clock.current().minute,
      occupants:r?.patrons.map(({a,p,base,type})=>({a,p,base,type})),camera:ctx.camera.matrixWorld.toArray()}
  }
  async function render(model:Model,finish:Finish,near=false,stack=1,items?:{name:string,x:number,z:number}[]){
    const r=ctx.rooms.active
    if(!r||r.l.b.id!==39606059)throw Error('Use the Williams inspection floor')
    renderer??=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    materials??=openMaterials(renderer)
    await materials.ready
    ctx.signal.throwIfAborted()
    const releases:(()=>void)[]=[]
    const scene=new T.Scene(),stage=new T.Group(),camera=new T.PerspectiveCamera(near?49:72,1060/648,.02,40)
    const [x,z]=r.world(.491,4.36)
    stage.position.set(x,r.y,z);stage.rotation.y=r.yaw
    scene.background=new T.Color(0xddd9d1)
    scene.add(stage);stage.add(floor,camera,new T.HemisphereLight(0xfff7ec,0xadb3c2,1.8))
    if(model==='extension')stage.add(wall)
    const light=new T.DirectionalLight(0xfff1da,2.25)
    light.position.set(-2,5,3);light.castShadow=true
    light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.002
    stage.add(light,light.target)
    async function put(name:string,variant:string,u:number,y:number,v:number,yaw:number){
      const key=name+'/'+variant
      if(!cache.has(key)){
        const def=definitions().get(key)!
        const loaded=await loadLevel(def.asset,variant,0,ctx.signal)
        if(ctx.signal.aborted){loaded.release();ctx.signal.throwIfAborted()}
        cache.set(key,loaded)
      }
      const obj=cache.get(key)!.scene.clone()
      obj.position.set(u,y,v);obj.rotation.y=yaw
      obj.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        o.castShadow=o.receiveShadow=true
        const owner=key+'/'+stage.children.length,part=o.material.name
        const family=name==='tumbler'?'glass':name==='napkin'?'fabric':part==='trim'||part==='frame'?'metals':part==='wood'&&variant!=='quick'||name.startsWith('patio')?'wood':
          part==='pad'&&variant==='cafe'?'fabric':'plastics'
        const material=o.material=o.material.clone()
        const binding=bind(o as T.Mesh<T.BufferGeometry,T.Material>,{owner,part,family,wear:wear(owner),
          roughness:name==='plate'||name==='saucer'?.24:part==='pad'&&family==='plastics'?.32:part==='wood'&&variant==='quick'?.42:undefined},materials!)
        // A shell has several perpendicular faces. Its authored UVs carry
        // metres in each face plane, including the end cuts and returns.
        const compile=material.onBeforeCompile,cache=material.customProgramCacheKey
        const scale=part==='wood'||name==='tumbler'?.5:.25
        material.customProgramCacheKey=()=>cache.call(material)+'-restaurant-seating-metric-'+scale
        material.onBeforeCompile=(shader:T.WebGLProgramParametersWithUniforms,renderer:T.WebGLRenderer)=>{
          compile.call(material,shader,renderer)
          shader.vertexShader=shader.vertexShader.replace(/mlRest=vec3\(dot\(coord[^;]+;/,
            'mlRest=vec3(uv*'+scale+',0.);')
        }
        releases.push(()=>{binding.release();material.dispose()})
      })
      stage.add(obj)
    }
    try{
      for(let i=0;i<stack;i++)await put(model,finish,0,.085*i,.072*i,0)
      const places=layout(model)
      const h=definitions().get(model+'/'+finish)!.data.size[1]/1000
      for(const p of places){
        if(!p.roll)await put(p.chair,finish,p.at[0],0,p.at[1],p.yaw)
        const [a,b]=p.surface
        const dish=(name:string,right:number,inward:number)=>put(name,'stock',
          a+right*Math.cos(p.yaw)+inward*Math.sin(p.yaw),h,
          b-right*Math.sin(p.yaw)+inward*Math.cos(p.yaw),p.yaw)
        if(items&&p.id==='place-0'){
          for(const item of items)await dish(item.name,item.x,item.z)
          continue
        }
        const names=preset(finish,'dinner')
        const positions=offsets(names,model==='round')
        for(const [i,name] of names.entries()){
          const [right,inward]=positions[i]
          await dish(name,right/1000,inward/1000)
        }
      }
      const dist=places.length?model==='round'||model==='shared'?3.15:2.45:1.42
      camera.position.set(dist*.65,dist*.58+.52,dist*.78)
      stage.updateMatrixWorld(true)
      camera.lookAt(x,r.y+.48,z)
      renderer.setSize(1060,648);renderer.shadowMap.enabled=true
      renderer.render(scene,camera)
      return renderer.domElement.toDataURL('image/jpeg',.94)
    }finally{for(const release of releases)release();light.shadow.dispose();scene.clear();stage.clear()}
  }
  // Clone only the draw objects for the duration of a frozen frame. Keep
  // original transforms, culling, materials, camera, lightmaps and draw order.
  function drawCopy(group:T.Object3D,draw:()=>void){
    const restore:(()=>void)[]=[]
    try{
      group.traverseVisible(o=>{
        if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.SkinnedMesh||o.children.length||!o.parent)return
        const sphere=o.geometry.boundingSphere
        if(!ctx.rooms.active&&(!sphere||sphere.center.clone().applyMatrix4(o.matrixWorld).distanceTo(ctx.camera.position)>sphere.radius+24))return
        const parent=o.parent,i=parent.children.indexOf(o)
        const copy=o.clone(false)
        copy.onBeforeRender=o.onBeforeRender
        copy.onAfterRender=o.onAfterRender
        copy.parent=parent
        parent.children[i]=copy
        restore.push(()=>{parent.children[i]=o;copy.parent=null})
      })
      draw()
      return restore.length
    }finally{for(const fn of restore.reverse())fn()}
  }
  // Seated mesh depth above the cushion in the bank's coordinate frame.
  // Include the extreme loose-chair rotations, even for a centred actor.
  function backProfile(){
    const q=ctx.city.life.seat?.point
    if(q?.seat===undefined)throw Error('Sit first')
    const mesh=ctx.avatar.model.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh
    const v=new T.Vector3(),p=new T.Vector3(),origin=new T.Vector3(q.x,q.y+.461,q.z)
    const bins=Array(18).fill(0)
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld).sub(origin)
      const bin=Math.floor(v.y/.025)
      if(bin<0||bin>=bins.length)continue
      for(const turn of [-.112,0,.112]){
        p.copy(v).applyAxisAngle(T.Object3D.DEFAULT_UP,-q.seat-turn)
        if(Math.abs(p.x)<.21)bins[bin]=Math.max(bins[bin],Math.ceil(-p.z*1000))
      }
    }
    return bins
  }
  return {snapshot,render,drawCopy,backProfile,events,dispose(){
    off();for(const v of cache.values())v.release()
    cache.clear();materials?.release();wall.material.dispose();wall.geometry.dispose();renderer?.dispose();floor.geometry.dispose();floor.material.dispose()
  }}
}
