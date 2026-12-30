import * as T from 'three'
import type {LightingSample} from '../time-of-day-lighting/index.ts'
import {cloudGrid,receiver} from './filter.ts'

type Point={x:number,y:number,z:number}
type Source='sun'|'moon'
type Cloud=(point:Point,source:Source,instant:number)=>{transmission:number,revision:number}
type Notice={event:'prepared'|'published'|'released'|'failed',generation:number,light:Source,area:string,revision:number}
export function offset([x,y,z]:readonly number[],height:number,bound=5000){
  if(!(y>0)||![x,y,z,height].every(Number.isFinite)||height>y*bound)return null
  return [-height*x/y,-height*z/y]
}
export function clouds(){
  let current:Cloud|undefined
  return {
    get active(){return !!current},
    registerCloud(fn:Cloud){
      if(current)throw Error('Cloud provider already installed')
      current=fn
      let live=true
      return ()=>{if(live)current=undefined;live=false}
    },
    sample(p:Point,source:Source,t:number){
      try{const c=current?.(p,source,t)?.transmission;return c!==undefined&&Number.isFinite(c)?T.MathUtils.clamp(c,0,1):1}
      catch{return 1}
    }
  }
}
export function snap(c:T.OrthographicCamera,sun:T.DirectionalLight,p:Point,pitch:number,extent:number,shift=0){
  const basis=new T.Matrix4().lookAt(sun.position,sun.target.position,c.up)
  const axis=new T.Vector3()
  function centre(i:number){
    axis.setFromMatrixColumn(basis,i)
    return (Math.round(axis.dot(p)/pitch)+(i?0:Math.round(shift)))*pitch-axis.dot(sun.target.position)
  }
  const x=centre(0),y=centre(1)
  Object.assign(c,{left:x-extent,right:x+extent,bottom:y-extent,top:y+extent,near:-384,far:384})
  c.updateProjectionMatrix()
}
let generation=0
export function bind(scene:T.Scene,sun:T.DirectionalLight,renderer:T.WebGLRenderer){
  const id=++generation,cloud=clouds(),grid=cloudGrid(),listeners=new Set<(n:Notice)=>void>()
  const materials=new Map<T.Material,()=>void>(),disc={value:new T.Vector3(0,768,1)}
  const shadow=sun.shadow,c=shadow.camera,extent=(c.right-c.left)/2,pitch=2*extent/shadow.mapSize.x
  let latest:LightingSample|undefined,source:Source='sun',failures=0
  const qa={phase:{value:0},shift:0,skip:'',direction:null as number[]|null,avatar:new Set<T.Object3D>()}
  let record={revision:-1,light:source as Source,calls:0,triangles:0,updated:0,reused:0,bytes:0,cloud:1,matrix:[] as number[]}
  function emit(event:Notice['event']){
    for(const fn of listeners)try{fn({event,generation:id,light:source,area:'street',revision:latest?.revision??-1})}catch{failures++}
  }
  function install(m:T.Material){
    if(materials.has(m))return
    const restore=receiver(m,disc,qa.phase,grid)
    function release(){m.removeEventListener('dispose',release);materials.delete(m);restore()}
    materials.set(m,release);m.addEventListener('dispose',release)
  }
  function draw(s:LightingSample,run:()=>void){
    latest=s;source=s.D?'sun':'moon'
    const saved={near:c.near,far:c.far,left:c.left,right:c.right,top:c.top,bottom:c.bottom}
    const {bias,normalBias,autoUpdate}=shadow,pos=sun.position.clone(),power=sun.intensity
    const cloudFactor=cloud.sample(s.point,source,s.instant)
    const map=renderer.shadowMap,original=map.render
    let calls=0,triangles=0,updated=0
    try{
      if(qa.direction)sun.position.fromArray(qa.direction).normalize().multiplyScalar(116).add(sun.target.position)
      const active=!!s.incomingRay&&(qa.direction??s.activeDirection)[1]>0&&power>0
      if(!active)sun.intensity=0
      shadow.autoUpdate=active
      shadow.bias=-.004/768;shadow.normalBias=.005
      snap(c,sun,s.point,pitch,extent,qa.shift)
      disc.value.set(pitch,768,cloudFactor)
      // Independent of the depth pass: interpolate additional attenuation
      // across a world-aligned 96 m street patch at the observer's elevation.
      const east=Math.round(s.point.x/12)-4,south=Math.round(s.point.z/12)-4
      if(cloud.active){
        for(let i=0;i<81;i++){
          const p={x:12*(east+i%9),y:s.point.y,z:12*(south+Math.floor(i/9))}
          const value=cloud.sample(p,source,s.instant)
          grid.walkCloud.value[i]=value
          if(value!==cloudFactor)disc.value.z=-1
        }
      }
      // The wind owner normally only assigns its depth material to lod 0/1.
      // Reuse that same binding for physical-only tiers of the same stand.
      const windDepth=new Map<T.Material,T.Material>()
      scene.traverse(o=>{
        if(!(o instanceof T.Mesh))return
        if(o.customDepthMaterial&&o.geometry.hasAttribute('plantWind')&&!Array.isArray(o.material)){
          windDepth.set(o.material,o.customDepthMaterial);install(o.customDepthMaterial)
        }
        if(!o.receiveShadow||!o.visible)return
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          if(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhongMaterial)install(m)
        }
      })
      emit('prepared')
      map.render=function(lights,world,eye){
        if(world!==scene||!lights.includes(sun)||!active||!map.autoUpdate)return original.call(this,lights,world,eye)
        const changes=new Map<T.Mesh,boolean>(),sides=new Map<T.Material,T.Side|null>()
        const coverage=new Set<T.Material>(),borrowed=new Set<T.Mesh>()
        const info=renderer.info.render,before=info.calls,tris=info.triangles
        try{
          world.traverseVisible(o=>{
            if(!(o instanceof T.Mesh)||Array.isArray(o.material))return
            const m=o.material as T.Material
            const canopy=o instanceof T.InstancedMesh&&m.alphaTest===.43&&m.side===T.DoubleSide
            // Three substitutes .5 for every alpha-to-coverage material in
            // its depth pass. Keep the owner's inclusive .43 cutout instead.
            if(canopy&&m.alphaToCoverage){coverage.add(m);m.alphaToCoverage=false}
            const omit=qa.skip==='tree'&&canopy||qa.skip==='avatar'&&qa.avatar.has(o)||
              qa.skip==='bench'&&o.name.startsWith('Arts ')||qa.skip==='building'&&o.geometry.hasAttribute('surface')&&o.geometry.boundingSphere?.radius>8
            const cast=(o.castShadow||canopy)&&!omit
            if(cast&&canopy&&!o.customDepthMaterial&&o.geometry.hasAttribute('plantWind')&&windDepth.has(m)){
              borrowed.add(o);o.customDepthMaterial=windDepth.get(m)
            }
            if(cast!==o.castShadow){changes.set(o,o.castShadow);o.castShadow=cast}
            if(cast&&m.shadowSide===null&&!m.transparent){sides.set(m,null);m.shadowSide=T.DoubleSide}
          })
          original.call(this,lights,world,eye)
          if(disc.value.z<0){
            const inv=shadow.matrix.clone().invert().elements
            grid.walkEast.value.set(inv[0]/12,inv[4]/12,inv[8]/12,inv[12]/12-east)
            grid.walkSouth.value.set(inv[2]/12,inv[6]/12,inv[10]/12,inv[14]/12-south)
          }
          calls+=info.calls-before;triangles+=info.triangles-tris;updated+=shadow.mapSize.x**2
        }finally{
          for(const o of borrowed)o.customDepthMaterial=undefined
          for(const m of coverage)m.alphaToCoverage=true
          for(const [o,v] of changes)o.castShadow=v
          for(const [m,v] of sides)m.shadowSide=v
        }
      }
      run()
      record={revision:s.revision,light:source,calls,triangles,updated,reused:0,bytes:shadow.map?shadow.mapSize.x**2*8:0,cloud:cloudFactor,matrix:shadow.matrix.toArray()}
      emit('published')
    }catch(e){failures++;latest=undefined;emit('failed');throw e}
    finally{
      map.render=original;disc.value.x=0
      Object.assign(c,saved);c.updateProjectionMatrix();Object.assign(shadow,{bias,normalBias,autoUpdate})
      sun.position.copy(pos);sun.intensity=power
    }
  }
  const service={registerCloud:cloud.registerCloud,
    stats:()=>({...record,failures,generation:id}),
    observe(fn:(n:Notice)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    visibility(point:Point,normal:Point,light:Source,revision:number){
      const s=latest
      if(!s||revision!==record.revision||light!==source||!s.incomingRay)return {pending:true}
      const dir=new T.Vector3().fromArray(s.activeDirection),origin=new T.Vector3().copy(point)
      const uv=origin.clone().applyMatrix4(shadow.matrix)
      if(uv.toArray().some(x=>x<0||x>1))return {pending:true}
      const ray=new T.Raycaster(origin.addScaledVector(dir,.005),dir,0,384)
      const candidates:T.Mesh[]=[]
      scene.traverseVisible(o=>{if(o instanceof T.Mesh&&o.castShadow)candidates.push(o)})
      let geometric=dir.dot(normal)>0?1:0,owner:number|null=null
      const sheets=new Set<number>()
      for(const hit of ray.intersectObjects(candidates,false)){
        if(!geometric||sheets.has(hit.object.id))continue
        const m=(hit.object as T.Mesh).material
        const mat=Array.isArray(m)?m[hit.face?.materialIndex??0]:m
        if(!mat?.visible)continue
        sheets.add(hit.object.id);owner=hit.object.id
        geometric*=mat.userData.transmission??(mat.transparent?1-mat.opacity:0)
      }
      return {pending:false,geometric,transmission:geometric*cloud.sample(point,light,s.instant),owner,revision}
    }}
  return {draw,service,qa,stop(){emit('released');listeners.clear();latest=undefined;for(const release of materials.values())release()}}
}
