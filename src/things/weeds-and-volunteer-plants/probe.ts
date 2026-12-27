import * as T from 'three'

// A readback of the real instanced groups with the same clipping/deformation
// in both passes. Never attach the diagnostic target to the main renderer.
export function probe(renderer:T.WebGLRenderer,group:T.Group,player:T.PerspectiveCamera,
 mode:(v:string)=>void,mask:{value:boolean},reverse=false){
 const target=new T.WebGLRenderTarget(960,540)
 const scene=new T.Scene(),saved=renderer.getRenderTarget()
 const old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
 scene.add(new T.HemisphereLight(0xffffff,0x909090,2))
 const sun=new T.DirectionalLight(0xffffe0,1)
 sun.position.set(1,2,1);scene.add(sun)
 const eye=player.clone(),near=player.clone(),wide=player.clone(),high=player.clone()
 wide.position.set(78.829,34.42316,-285);wide.rotation.set(-Math.atan(2),0,0,'YXZ')
 high.position.set(78.829,154.42316,-225);high.quaternion.copy(wide.quaternion)
 const path=[near,wide,high,wide,near]
 const a=new Uint8Array(960*540*4),b=new Uint8Array(a.length)
 const results:number[][]=[]
 const parent=group.parent!
 try{
  scene.add(group)
  renderer.setClearColor(0,0)
  for(let frame=0;frame<=80;frame++){
   const leg=Math.min(3,Math.floor(frame/20)),t=frame/20-leg
   eye.position.lerpVectors(path[leg].position,path[leg+1].position,t)
   eye.quaternion.slerpQuaternions(path[leg].quaternion,path[leg+1].quaternion,t)
   const result=[frame]
   for(const id of [false,true]){
    mask.value=id
    let delta=0,pixels=0
    for(const [i,quality] of (reverse?['constrained','auto','full']:['full','auto','constrained']).entries()){
     mode(quality)
     renderer.setRenderTarget(target);renderer.clear()
     renderer.info.reset()
     renderer.render(scene,eye)
     const bytes=i?b:a
     renderer.readRenderTargetPixels(target,0,0,960,540,bytes)
     if(!id)result.push(renderer.info.render.triangles)
     if(!i){for(let j=3;j<a.length;j+=4)if(a[j])pixels++}
     else for(let j=0;j<a.length;j++)if(a[j]!==b[j])delta=Math.max(delta,Math.abs(a[j]-b[j]))
    }
    result.push(pixels,delta)
   }
   results.push(result)
  }
  return results
 }finally{
  parent.add(group);mask.value=false;mode('auto')
  renderer.setRenderTarget(saved);renderer.setClearColor(old,alpha);target.dispose()
 }
}
