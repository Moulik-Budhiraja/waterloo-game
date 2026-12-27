// Executed inside a frozen capture page. Read the composited colour before
// the canvas is presented. Fixed exposure time makes repeat draws pure.
export function flight(options){
 const {reverse,first=0,last=80}=typeof options==='boolean'?{reverse:options}:options
 const {chase,renderer,lens,scene,gfx,woods,atmosphere}=walk
 const cam=chase.camera,start=cam.clone(),wide=cam.clone(),high=cam.clone()
 const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
 const old=renderer.getRenderTarget(),saved=lens.presentation
 const a=new Uint8Array(w*h*4),b=new Uint8Array(a.length)
 const records=[]
 wide.position.set(78.829,34.42316,-285)
 wide.rotation.set(-Math.atan(2),0,0,'YXZ')
 high.position.set(78.829,154.42316,-225)
 high.quaternion.copy(wide.quaternion)
 const poses=[start,wide,high,wide,start]
 const order=reverse?['constrained','auto','full']:['full','auto','constrained']
 try{
  lens.presentation={id:'wide',seconds:0,primary:false}
  for(let i=first;i<=last;i++){
   const leg=Math.min(3,Math.floor(i/20)),t=i/20-leg
   cam.position.lerpVectors(poses[leg].position,poses[leg+1].position,t)
   cam.quaternion.slerpQuaternions(poses[leg].quaternion,poses[leg+1].quaternion,t)
   cam.updateMatrixWorld()
   gfx.sky.position.copy(cam.position)
   woods.update(cam.position.x,cam.position.z,cam)
   atmosphere.view(renderer,cam,true)
   let delta=0
   const counts=[]
   for(const [j,mode] of order.entries()){
    volunteers.mode(mode)
    renderer.setRenderTarget(null)
    lens.draw(renderer,scene,cam)
    counts.push([renderer.info.render.calls,renderer.info.render.triangles])
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,j?b:a)
    if(j)for(let k=0;k<a.length;k++)if(a[k]!==b[k])delta=Math.max(delta,Math.abs(a[k]-b[k]))
   }
   records.push({i,delta,counts,position:cam.position.toArray()})
  }
  return records
 }finally{
  lens.presentation=saved
  cam.copy(start);cam.updateMatrixWorld()
  gfx.sky.position.copy(start.position)
  woods.update(start.position.x,start.position.z,cam)
  atmosphere.view(renderer,cam,true)
  renderer.setRenderTarget(old)
  volunteers.mode('auto')
 }
}

// Capture actual travel redraws under unchanged light and CSS mist.
export async function travel(reverse){
 const {renderer,skyQA,chase}=walk,gl=renderer.getContext()
 const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4),b=new Uint8Array(a.length)
 const frames=[],previous=skyQA.record.flight
 let tick=0
 const timer=setInterval(()=>__take.advance(tick+=4),65)
 skyQA.record.flight=(mix,redraw)=>{
  if(frames.some(r=>r.mix===mix))return
  let delta=0
  const counts=[]
  for(const [i,mode] of (reverse?['constrained','auto','full']:['full','auto','constrained']).entries()){
   volunteers.mode(mode);redraw()
   counts.push([renderer.info.render.calls,renderer.info.render.triangles])
   gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,i?b:a)
   if(i)for(let k=0;k<a.length;k++)delta=Math.max(delta,Math.abs(a[k]-b[k]))
  }
  frames.push({mix,delta,counts,y:chase.camera.position.y,mist:document.body.style.getPropertyValue('--mist')})
 }
 try{
  await walk.travel(0,{x:57.8,z:58.1,yaw:0,pitch:.48,label:'Walk'})
  return frames
 }finally{clearInterval(timer);skyQA.record.flight=previous;volunteers.mode('auto')}
}
