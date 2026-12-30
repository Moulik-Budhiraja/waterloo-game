import * as T from 'three'
import {batch} from './batch.ts'
import type {programmes} from './media.ts'

type Pose={eye:number[],q:number[],fov:number}
export async function views(root:T.Group,scene:T.Scene,camera:T.PerspectiveCamera,feeds:ReturnType<typeof programmes>,signal:AbortSignal,cleanup:(()=>void)[]){
  const rows:Parameters<typeof batch>[0]=[]
  const roofs:T.Mesh[]=[]
  for(let i=0;i<56;i++){
    const x=8*(i%8),z=-8*Math.floor(i/8),level=i<8?0:i<24?1:2
    rows.push({model:'full',level,channel:i%2?2:1,at:[x+4,1.2,z+.04]},
      {model:'console',level,at:[x+3.7,.4,z+.2]},
      {model:'controller',level,at:[x+4.3,.4,z+.2]},
      {model:'bar',level,at:[x+4,.7,z+.23]})
  }
  const rack=root.children.at(-1)!
  const room=root.children.at(-2)!
  room.traverse(o=>{
    if(o instanceof T.Mesh){
      o.geometry.computeBoundingBox()
      if(o.geometry.boundingBox.min.y>2.99)roofs.push(o)
    }
  })
  // Carry the enclosing room along with each display. At shared boundaries
  // keep the east pane and north wall, never a second coplanar partition.
  for(const source of [room,rack])source.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    o.geometry.computeBoundingBox()
    const box=o.geometry.boundingBox
    const copies=[]
    for(let i=1;i<56;i++){
      if(source===room&&(i%8&&box.max.x<=.001||i>=8&&box.min.z>=7.999))continue
      copies.push(new T.Matrix4().makeTranslation(8*(i%8),0,-8*Math.floor(i/8)).multiply(o.matrix))
    }
    const mesh=new T.InstancedMesh(o.geometry,o.material,copies.length)
    copies.forEach((m,i)=>mesh.setMatrixAt(i,m))
    mesh.castShadow=o.castShadow;mesh.receiveShadow=o.receiveShadow
    root.add(mesh)
    if(roofs.includes(o))roofs.push(mesh)
    cleanup.push(()=>mesh.dispose())
  })
  const build=async(force:boolean,full=false)=>{
    const b=await batch(full?rows.map(r=>({...r,level:0})):rows,feeds,signal,force)
    cleanup.push(b.dispose);root.add(b.group);b.group.visible=false
    return b
  }
  const cost=await build(true),auto=await build(false),full=await build(true,true)
  const lens=camera.clone(),origin=root.position
  function aim(view:string,pose?:Pose){
    lens.copy(camera)
    if(pose){
      lens.position.fromArray(pose.eye).add(origin)
      lens.quaternion.fromArray(pose.q);lens.fov=pose.fov
    }else if(view!=='follow'){
      const wide=view==='wide'
      lens.fov=wide?70:55
      lens.position.set(wide?6.8:9,wide?2.65:1.65,wide?6.8:4).add(origin)
      lens.lookAt(new T.Vector3(4,wide?1:1.2,wide?2:.08).add(origin))
    }
    lens.far=Math.max(lens.far,800)
    lens.updateProjectionMatrix()
  }
  // Three caches shadow defines on the material, including when the lighting
  // count is unchanged. Invalidate on a pass change, before measuring it.
  function shadowsFor(group:T.Group,enabled:boolean){
    group.traverse(o=>{
      if(o instanceof T.Mesh&&o.material.userData.rackShadow!==enabled){
        o.material.userData.rackShadow=enabled
        o.material.needsUpdate=true
      }
    })
  }
  function measure(renderer:T.WebGLRenderer,view:string,retained=false,shadows=false){
    aim(view)
    const b=retained?auto:cost
    const old=renderer.shadowMap.enabled
    renderer.shadowMap.enabled=shadows
    shadowsFor(b.group,shadows)
    const draw=()=>{
      renderer.info.reset()
      const t=performance.now()
      renderer.render(scene,lens)
      return {...renderer.info.render,ms:performance.now()-t,textures:renderer.info.memory.textures}
    }
    try{
      b.group.children.forEach(m=>m.frustumCulled=false)
      draw()
      const hidden=[draw(),draw(),draw()]
      b.group.visible=true
      draw()
      return {hidden,shown:[draw(),draw(),draw()],costs:b.costs,roofs:roofs.length}
    }finally{
      b.group.children.forEach(m=>m.frustumCulled=true)
      b.group.visible=false;renderer.shadowMap.enabled=old
    }
  }
  function pair(renderer:T.WebGLRenderer,view:string,pose?:Pose,exposed=false){
    aim(view,pose)
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const old=renderer.shadowMap.enabled
    renderer.shadowMap.enabled=true
    for(const r of roofs)r.visible=!exposed
    function draw(b:typeof auto){
      b.group.visible=true
      renderer.render(scene,lens)
      b.group.visible=false
      const bytes=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      return {bytes,jpg:renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
    }
    try{
      // Compile both bindings with shadows and upload the shared canvases
      // before either side is sampled. Cost passes toggle the shadow shader.
      for(const b of [auto,full]){
        shadowsFor(b.group,true)
        b.group.visible=true
        renderer.render(scene,lens)
        b.group.visible=false
      }
      const a=draw(auto),f=draw(full)
      let max=0,changed=0
      for(let i=0;i<a.bytes.length;i++){
        const d=Math.abs(a.bytes[i]-f.bytes[i])
        if(d)changed++
        if(d>max)max=d
      }
      return {max,changed,auto:a.jpg,full:f.jpg,eye:lens.position.toArray(),q:lens.quaternion.toArray(),fov:lens.fov}
    }finally{
      renderer.shadowMap.enabled=old
      for(const r of roofs)r.visible=true
    }
  }
  return {measure,pair}
}
