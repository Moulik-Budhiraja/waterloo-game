// Runs inside the recorder. Read both lens outputs before the next pass
// overwrites depth, then read the actual, graded backbuffer after blending.
export function installPairs(){
  const {lens,renderer,scene,terrain,skyQA,chase}=walk
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const service=window.courtDetail,ground=terrain.ground.surfaces
  const original={full:service.full,ground:ground.full,draw:lens.draw,render:walk.render}
  const mask=new lens.screen.constructor(w,h,{depthBuffer:false})
  const material=new lens.grade.constructor({
    vertexShader:lens.grade.vertexShader,depthTest:false,depthWrite:false,
    uniforms:{depth:{value:lens.screen.depthTexture}},
    fragmentShader:'varying vec2 st; uniform sampler2D depth; void main(){gl_FragColor=vec4(vec3(texture2D(depth,st).r<1.?1.:0.),1.);}'
  })
  const bytes=()=>new Uint8Array(w*h*4)
  function read(target){
    const data=bytes()
    if(target)renderer.readRenderTargetPixels(target,0,0,w,h,data)
    else gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  function coverage(){
    const target=renderer.getRenderTarget(),old=lens.pass.material
    try{
      lens.pass.material=material
      renderer.setRenderTarget(mask)
      renderer.render(lens.pass,lens.camera)
      return read(mask)
    }finally{lens.pass.material=old;renderer.setRenderTarget(target)}
  }
  function lights(world){
    const sun=world.children.find(o=>o.isDirectionalLight)
    const dome=world.children.find(o=>o.isHemisphereLight)
    const axis=sun.position.clone().sub(sun.target.position)
    return {distance:axis.length(),axis:axis.normalize().toArray(),power:sun.intensity,
      beam:sun.color.clone().multiplyScalar(sun.intensity).toArray(),gain:dome.intensity,
      sky:dome.color.clone().multiplyScalar(dome.intensity).toArray(),
      ground:dome.groundColor.clone().multiplyScalar(dome.intensity).toArray()}
  }
  let passes=[],control=false
  lens.draw=function(r,world,camera,target){
    const actual=lights(world)
    original.draw.call(this,r,world,camera,target)
    const {calls,triangles}=r.info.render
    const data=read(target),depth=coverage()
    passes.push({near:world===scene,actual,calls,triangles,data,depth,
      sheet:world===scene?[]:world.children.filter(o=>o.isMesh).map(o=>[o.geometry.id,o.count??1])})
  }
  function mode(full){
    control=full
    service.full=ground.full=full
    skyQA.mode(full?'full':'automatic')
    passes=[]
  }
  function finish(){
    const data=read(null)
    if(gl.getError())throw Error('Invalid lens readback')
    const selection=passes.some(p=>p.near)?service.snapshot():[]
    const reduced=selection.filter(([,s])=>s?.level).map(([key,s])=>[key,s.level])
    const record={full:control,parts:selection.length,reduced,bytes:skyQA.resources().bytes,
      passes:passes.map(({data,depth,...pass})=>pass)}
    const frame={data,passes,record}
    passes=[]
    return frame
  }
  function diff(a,b,depth=false){
    let max=0,pixels=0,covered=0
    for(let i=0;i<a.length;i+=4){
      const d=depth?Math.abs(a[i]-b[i]):Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),
        Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))
      if(d>(depth?0:1))pixels++
      if(depth&&a[i])covered++
      max=Math.max(d,max)
    }
    return {max,pixels,covered}
  }
  function compare(auto,full){
    if(auto.record.full||!full.record.full||full.record.reduced.length)throw Error('Missing L0 control')
    if(!auto.passes.length||auto.passes.length!==full.passes.length)throw Error('Unmatched lens draws')
    const layers=auto.passes.map((pass,i)=>{
      const other=full.passes[i]
      if(pass.near!==other.near)throw Error('Pass order changed')
      return {color:diff(pass.data,other.data),coverage:diff(pass.depth,other.depth,true)}
    })
    return {auto:auto.record,full:full.record,layers,composite:diff(auto.data,full.data)}
  }
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h)
  const copies=[]
  function save(name,data){
    for(let y=0;y<h;y++)image.data.set(data.subarray(y*w*4,(y+1)*w*4),(h-y-1)*w*4)
    ctx.putImageData(image,0,0)
    copies.push(saveLighting(name,canvas.toDataURL().split(',')[1]))
  }
  // Some legacy owners still choose their own tree/skyline meshes outside
  // Detail.select. Record that difference independently and keep their L0
  // geometry for a second comparison at the same transform.
  function legacy(name,auto,redraw){
    const seed=__take.seed
    try{
      const tiers=skyQA.geometry.select('full')
      mode(true)
      redraw()
      const highest=finish()
      mode(false)
      redraw()
      const kept=finish()
      const delta=diff(auto.data,kept.data)
      save(name+'-legacy-full',highest.data)
      return {tiers,...delta,kept:compare(kept,highest)}
    }finally{
      skyQA.geometry.restore()
      __take.seed=seed
    }
  }
  let fixed,reference,maximum
  window.lightingPairs={mode,finish,compare,save,legacy,async drain(){await Promise.all(copies.splice(0))},
    fixed(name,state){
      const highest=state==='legacy-full'||state==='retained'
      mode(state==='full'||state==='legacy-full')
      walk.render=()=>{
        try{
          const tiers=highest?skyQA.geometry.select('full'):undefined
          if(highest)mode(state==='legacy-full')
          original.render()
          const frame=finish()
          save(name+'-'+state,frame.data)
          if(state==='auto')reference=frame
          if(state==='full')fixed=compare(reference,frame)
          if(state==='legacy-full')maximum=frame
          if(state==='retained')fixed.legacy={tiers,...diff(reference.data,frame.data),kept:compare(frame,maximum)}
        }finally{
          if(highest)skyQA.geometry.restore()
          walk.render=original.render
        }
      }
    },
    result(){return fixed},
    dispose(){
      mode(false);service.full=original.full;ground.full=original.ground
      lens.draw=original.draw;walk.render=original.render
      mask.dispose();material.dispose()
      delete window.lightingPairs
    }}
}
