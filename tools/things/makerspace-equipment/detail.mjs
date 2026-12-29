// Compare the same frozen projection without JPEG loss or canvas colour conversion.
export async function compare({state,kind}){
  const s=sedraQA,{bench,room}=s,{renderer,render,chase,info}=walk
  const c=chase.camera,normal=c.clone(),gl=renderer.getContext(),rows=[]
  const {scene,manifest,variant}=bench
  const levels=[]
  const pixels=()=>{
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  const diff=(a,b)=>{
    let max=0,count=0
    for(let i=0;i<a.length;i+=4){
      const delta=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
      if(delta)count++
      max=Math.max(max,delta)
    }
    return {count,max}
  }
  const frame=()=>{
    render()
    const {calls,triangles}=info()
    return {calls,triangles,data:pixels()}
  }
  try{
    for(const level of [1,2]){
      const model=await s.loadLevel(manifest,variant,level,new AbortController().signal)
      const other=model.scene
      other.position.copy(scene.position);other.quaternion.copy(scene.quaternion)
      other.visible=false;scene.parent.add(other)
      levels.push(model)
    }
    for(const view of ['C','W','H']){
      c.copy(normal)
      if(view!=='C'){
        c.position.set(...(view==='H'?[154.140987,102.045,-324.120244]:[147.248451,10.045,-327.347583]))
        c.lookAt(154.140987,7.045,-325.120244);c.fov=view==='H'?55:74;c.updateProjectionMatrix()
      }
      c.updateMatrixWorld(true)
      scene.visible=false;render()
      const base=frame()
      scene.visible=true
      const full=frame(),selected=frame()
      const mask=diff(base.data,full.data),pair=diff(full.data,selected.data)
      const calls=full.calls-base.calls,triangles=full.triangles-base.triangles
      const reduced=[]
      scene.visible=false
      for(const model of levels){
        model.scene.visible=true
        reduced.push(diff(full.data,frame().data))
        model.scene.visible=false
      }
      rows.push({state,view,kind,calls,triangles,mask,pair,reduced})
    }
  }finally{
    for(const model of levels)model.release()
    scene.visible=true;c.copy(normal);c.updateMatrixWorld(true)
  }
  return rows
}

export async function projected(){
  const s=sedraQA,{renderer}=walk,out=[]
  const stage=new s.Scene(),camera=walk.chase.camera.clone()
  const gl=renderer.getContext(),h=gl.drawingBufferHeight,w=gl.drawingBufferWidth
  const light=new s.HemisphereLight(0xffffff,0xaaaaaa,2)
  stage.add(light)
  const clear=renderer.getClearColor(new s.Color()).clone(),alpha=renderer.getClearAlpha()
  renderer.setClearColor(0,0)
  try{
    const seen=new Set()
    for(const site of s.sites)for(const row of s.service.catalogue(site)){
      const variant=row.variant
      if(seen.has(variant))continue
      seen.add(variant)
      const {manifest}=s.equipment(row.kind,variant==='sedra'?undefined:variant)
      const models=[]
      try{
        for(const level of [0,1,2]){
          const model=await s.loadLevel(manifest,variant,level,new AbortController().signal)
          models.push(model);stage.add(model.scene);model.scene.visible=false
        }
        const [width,height,depth]=manifest.levels[0].bounds
        const longest=Math.max(width,height,depth)
        for(const px of [16,17,64,65]){
          camera.position.set(-6.892536,3+height/2,-2.227339)
          camera.lookAt(0,height/2,0)
          camera.fov=360/Math.PI*Math.atan(h*longest/(2*px*Math.hypot(6.892536,3,2.227339)))
          camera.updateProjectionMatrix()
          const frames=[]
          for(const m of models){
            m.scene.visible=true
            renderer.render(stage,camera)
            const pixels=new Uint8Array(160*160*4)
            gl.readPixels(Math.floor(w/2)-80,Math.floor(h/2)-80,160,160,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            frames.push(pixels)
            m.scene.visible=false
          }
          const coverage=frames[0].filter((v,i)=>i%4===3&&v).length
          const delta=frames.slice(1).map(f=>{
            let max=0,mask=0
            for(let i=0;i<f.length;i++){
              if(i%4===3){if(!!frames[0][i]!==!!f[i])mask++}
              else max=Math.max(max,Math.abs(frames[0][i]-f[i]))
            }
            return {max,mask}
          })
          out.push({variant,px,coverage,delta,level:manifest.levels.findLastIndex((l,i)=>l.eligible&&px<=[Infinity,64,16][i])})
        }
      }finally{for(const m of models)m.release()}
    }
  }finally{renderer.setClearColor(clear,alpha);walk.render()}
  return out
}
