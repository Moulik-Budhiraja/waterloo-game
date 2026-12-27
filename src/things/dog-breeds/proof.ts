import {Scene,WebGLRenderTarget,MeshBasicMaterial,MeshStandardMaterial,Mesh,
  PlaneGeometry,DirectionalLight,HemisphereLight,Color,type PerspectiveCamera,type WebGLRenderer} from 'three'
import {template,fit} from './skin.ts'
import type {Dog} from './profile.ts'
import type {detail} from './detail.ts'

type Skin=ReturnType<typeof fit>
type Levels=Map<string,ReturnType<typeof detail>>

// Draw each authored mesh with the live skeleton's exact pose. No extra
// physics owner or renderable clone enters the world.
export async function passes(renderer:WebGLRenderer,camera:PerspectiveCamera,skins:Map<string,Skin>,records:Map<string,Dog>){
  const previous=renderer.getRenderTarget(),target=new WebGLRenderTarget(960,600)
  const scene=new Scene(),sun=new DirectionalLight(),results=[]
  const first=skins.values().next().value!
  sun.target.position.copy(first.root.position)
  sun.position.copy(sun.target.position)
  sun.position.y+=10
  sun.position.z+=3
  sun.castShadow=true
  scene.add(sun,sun.target)
  const shadows=renderer.shadowMap,enabled=shadows.enabled,auto=shadows.autoUpdate
  shadows.enabled=shadows.autoUpdate=true
  const reset=renderer.info.autoReset
  renderer.info.autoReset=false
  const read=()=>{
    const {calls,triangles}=renderer.info.render
    return {calls,triangles}
  }
  try{
    renderer.setRenderTarget(target)
    for(const level of [0,1,2]){
      const source=await template(new AbortController().signal,level),group:Skin[]=[]
      try{
        for(const [id,s] of skins){
          const copy=fit(source,records.get(id)!,true)
          group.push(copy)
          copy.root.position.copy(s.root.position)
          copy.root.quaternion.copy(s.root.quaternion)
          for(const [key,b] of copy.bones){
            b.position.copy(s.bone(key).position)
            b.quaternion.copy(s.bone(key).quaternion)
          }
          scene.add(copy.root)
        }
        const shadow={calls:0,triangles:0}
        for(const {mesh} of group){
          let before=read()
          mesh.onBeforeShadow=()=>{before=read()}
          mesh.onAfterShadow=()=>{
            const after=read()
            shadow.calls+=after.calls-before.calls
            shadow.triangles+=after.triangles-before.triangles
          }
        }
        renderer.info.reset()
        shadows.needsUpdate=true
        renderer.render(scene,camera)
        const total=read()
        const colour={calls:total.calls-shadow.calls,triangles:total.triangles-shadow.triangles}
        const skeletons=new Set(group.map(g=>g.mesh.skeleton))
        const bones=[...skeletons].reduce((n,s)=>n+s.bones.length,0)
        const storage=[...skeletons].reduce((n,s)=>n+(s.boneTexture?.image.data?.byteLength??0),0)
        if(skeletons.size!==group.length||bones>group.length*40||!storage||storage>group.length*4096||
          [colour,shadow].some(p=>p.calls!==group.length||p.triangles!==group.length*source.cost.triangles))
          throw Error('Skin budget '+JSON.stringify({level,colour,shadow,bones,storage,cost:source.cost}))
        results.push({level,colour,shadow,bones,storage,skeletons:skeletons.size,cost:source.cost})
      }finally{group.forEach(s=>s.release());source.level.release()}
    }
    return results
  }finally{
    renderer.info.autoReset=reset
    renderer.setRenderTarget(previous)
    target.dispose()
    shadows.enabled=enabled;shadows.autoUpdate=auto
    sun.shadow.dispose()
  }
}

// Hold the live pose, renderer and camera fixed. A neutral receiver isolates
// cast shadows from stochastic vegetation, other actors and temporal effects.
export function freezeLight(renderer:WebGLRenderer,camera:PerspectiveCamera,skins:Map<string,Skin>,levels:Levels,
  [x,y,z]:number[]){
  const old=renderer.getRenderTarget(),shadows=renderer.shadowMap,enabled=shadows.enabled,auto=shadows.autoUpdate
  const scene=new Scene(),target=new WebGLRenderTarget(960,600),mask=new MeshBasicMaterial()
  const floor=new Mesh(new PlaneGeometry(12,7),new MeshStandardMaterial({color:0x848484}))
  floor.rotation.x=-Math.PI/2
  floor.position.set(x,y+.25,z-5.5)
  floor.receiveShadow=true
  scene.background=new Color(0)
  const sun=new DirectionalLight(0xfff5d9,2)
  sun.position.set(x+4,y+10,z-3)
  sun.target.position.copy(floor.position)
  Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.5,far:30})
  sun.shadow.camera.updateProjectionMatrix()
  sun.castShadow=true
  scene.add(sun,sun.target,new HemisphereLight(0xddeeff,0xffddca,1.4),floor)
  const parents=[...skins.values()].map(s=>({s,parent:s.root.parent!}))
  const a=new Uint8Array(960*600*4),b=new Uint8Array(a.length)
  function draw(buffer:Uint8Array,full:boolean){
    for(const level of levels.values())level.force(full?0:undefined)
    shadows.needsUpdate=true
    renderer.render(scene,camera)
    renderer.readRenderTargetPixels(target,0,0,960,600,buffer)
  }
  try{
    for(const {s} of parents)scene.add(s.root)
    shadows.enabled=shadows.autoUpdate=true
    renderer.setRenderTarget(target)
    draw(a,true);draw(b,false)
    const selection=[...levels.values()].map(l=>({...l.result}))
    let delta=0,mismatch=0,pixels=0
    for(let i=0;i<a.length;i++)delta=Math.max(delta,Math.abs(a[i]-b[i]))
    scene.overrideMaterial=mask
    floor.visible=false
    draw(a,true);draw(b,false)
    for(let i=0;i<a.length;i+=4){
      if(a[i])pixels++
      if(a[i]!==b[i])mismatch++
    }
    return {selection,delta,mismatch,pixels}
  }finally{
    for(const {s,parent} of parents)parent.add(s.root)
    for(const level of levels.values())level.force()
    shadows.enabled=enabled;shadows.autoUpdate=auto
    renderer.setRenderTarget(old)
    sun.shadow.dispose();floor.geometry.dispose();floor.material.dispose();mask.dispose();target.dispose()
  }
}
