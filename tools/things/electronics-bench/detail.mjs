// Same frozen colour-buffer comparison as makerspace-equipment/detail.mjs.
// Use the owner's unqualified exports only as negative controls.
export async function compare(state){
  const s=sedraQA,{bench}=s,{renderer,render,info}=walk
  const {scene,manifest,variant}=bench,{cam,normal}=trial,restore=cam.clone()
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const rows=[],levels=[],stage=new s.Scene(),light=new s.HemisphereLight(0xffffff,0xaaaaaa,2)
  const clear=renderer.getClearColor(new s.Color()).clone(),alpha=renderer.getClearAlpha()
  function diff(a,b){
    let max=0,count=0,mask=0
    for(let i=0;i<a.length;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      max=Math.max(max,d)
      if(d)count++
      if(!!a[i+3]!==!!b[i+3])mask++
    }
    return {max,count,mask}
  }
  const eye=view=>{
    cam.copy(normal)
    if(view!=='C'){
      cam.position.set(...(view==='H'?[153.855208,102.045,-323.965468]:[147.248451,10.045,-327.347583]))
      cam.lookAt(153.855208,7.045,-324.965468);cam.fov=view==='H'?55:74
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  }
  function measure(view,models,px,glass=false){
    const draw=px?()=>{renderer.info.reset();renderer.render(stage,cam)}:render
    const frame=()=>{
      draw()
      const {calls,triangles,textures}=info(),data=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
      return {calls,triangles,textures,data}
    }
    const show=i=>models.forEach((m,k)=>m.visible=k===i)
    show(-1);draw()
    const empty=frame()
    show(0);draw()
    const full=frame(),auto=manifest.levels.findLastIndex((l,i)=>l.eligible&&(px??Infinity)<=[Infinity,64,16][i])
    show(auto)
    const pair=diff(full.data,frame().data)
    const reduced=[1,2].map(i=>{show(i);return diff(full.data,frame().data)})
    show(0)
    rows.push({view,px,glass,auto,pair,reduced,visible:diff(full.data,empty.data),
      calls:full.calls-empty.calls,triangles:full.triangles-empty.triangles,total:[full.calls,full.triangles,full.textures]})
  }
  try{
    for(const level of [1,2]){
      const model=await s.loadLevel(manifest,variant,level,new AbortController().signal)
      model.scene.position.copy(scene.position);model.scene.quaternion.copy(scene.quaternion)
      model.scene.visible=false;scene.parent.add(model.scene);levels.push(model)
    }
    const models=[scene,...levels.map(m=>m.scene)]
    for(const view of ['C','W','H']){eye(view);measure(view,models)}
    eye('W')
    const copies=models.map(m=>{const o=m.clone();o.applyMatrix4(scene.parent.matrixWorld);return o})
    stage.add(light,...copies);renderer.setClearColor(0,0)
    const target=cam.position.clone().set(153.855208,7.045,-324.965468)
    const distance=target.distanceTo(cam.position)
    const pane=electronicsQA.pane()
    pane.quaternion.copy(cam.quaternion);pane.position.copy(target).lerp(cam.position,.5);stage.add(pane)
    for(const glass of [false,true])for(const px of [64,63,16,15]){
      pane.visible=glass
      cam.fov=360/Math.PI*Math.atan(h*1.35/(2*px*distance));cam.updateProjectionMatrix()
      measure('W',copies,px,glass)
    }
    pane.geometry.dispose();pane.material.dispose()
    return {state,rows,bytes:s.allocation(),loader:manifest.files[Object.keys(manifest.files)[0]]?.textureBytes}
  }finally{
    for(const model of levels)model.release()
    renderer.setClearColor(clear,alpha);scene.visible=true;cam.copy(restore);cam.updateMatrixWorld(true)
  }
}

export async function stress(shadows){
  const s=sedraQA,{renderer,lens}=walk,{cam}=trial
  const camera=cam.clone(),stage=new s.Scene(),target=lens.screen.clone()
  target.setSize(320,180)
  camera.position.set(147.248451,10.045,-327.347583);camera.lookAt(153.855208,7.045,-324.965468)
  camera.fov=74;camera.updateProjectionMatrix()
  const lamp=electronicsQA.sun()
  lamp.position.set(154,13,-324);lamp.target.position.set(154,6,-324)
  lamp.castShadow=shadows;lamp.shadow.mapSize.set(256,256)
  stage.add(lamp,lamp.target)
  const rows=[],prior=renderer.shadowMap.enabled,reset=renderer.info.autoReset
  try{
    if(shadows){await walk.materialQA.mode({legacy:false});await walk.materialQA.settled()}
    renderer.shadowMap.enabled=shadows;renderer.info.autoReset=false
    const carried=electronicsQA.held.group.children.at(-1)
    for(const [kind,source] of [['station',s.bench.scene],['product',carried]]){
      const copies=[]
      for(let i=0;i<26;i++){
        const m=source.clone()
        m.visible=true;m.position.set(151+i%6,6.045+Number(kind==='product'),-327+Math.floor(i/6))
        m.traverse(p=>{p.frustumCulled=false;p.castShadow=true});stage.add(m);copies.push(m)
      }
      renderer.setRenderTarget(target);renderer.info.reset();renderer.render(stage,camera)
      const {calls,triangles}=renderer.info.render
      rows.push({kind,calls,triangles,shadows,bytes:s.allocation()})
      stage.remove(...copies)
    }
  }finally{
    lamp.shadow.dispose();target.dispose();renderer.setRenderTarget(null)
    renderer.shadowMap.enabled=prior;renderer.info.autoReset=reset
  }
  return rows
}
