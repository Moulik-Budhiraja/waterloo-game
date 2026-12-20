// These functions run in the recorder's document. Keep the measurements
// outside the counted draw, including the extra depth and bloom reads.
export function install(){
  const {renderer,lens,terrain,skyQA}=walk
  const gl=renderer.getContext(),qa=exposureQA,service=courtDetail,ground=terrain.ground.surfaces
  const original=renderer.render,now=Performance.prototype.now.bind(performance)
  const calls=[]
  renderer.render=function(object,...args){
    if(object===lens.pass)calls.push(object.material.name||(
      object.material===lens.grade?'legacy':'contact'))
    return original.call(this,object,...args)
  }
  function pass(view,tick,full){
    const prior=service.full,g=ground.full
    try{
      service.full=ground.full=full
      skyQA.mode(full?'full':'automatic')
      calls.length=0
      const start=now()
      const {draws,calls:count,triangles}=drawTake({tick,view,control:true})
      const data=qa.display(),ms=now()-start
      const selection=service.snapshot(),reduced=selection.filter(([,s])=>s?.level).map(([key,s])=>[key,s.level])
      return {data,info:{draws,calls:count,triangles,ms,post:calls.slice(),parts:selection.length,
        reduced,full,skyBytes:skyQA.resources().bytes}}
    }finally{service.full=prior;ground.full=g;skyQA.mode('automatic')}
  }
  function diff(a,b,mask=false){
    let max=0,pixels=0,covered=0
    for(let k=0;k<a.length;k+=4){
      const delta=mask?Math.abs(a[k]-b[k]):Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),
        Math.abs(a[k+2]-b[k+2]),Math.abs(a[k+3]-b[k+3]))
      max=Math.max(max,delta)
      if(delta>(mask?0:1))pixels++
      if(mask&&a[k])covered++
    }
    return {max,pixels,covered}
  }
  function png(){return renderer.domElement.toDataURL().split(',')[1]}
  async function digest(data){
    return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('')
  }
  window.pair=async({view,tick,still,budget,lamp,crops})=>{
    const result={}
    if(budget){
      qa.legacy(true)
      try{
        const legacy=pass(view,tick,false)
        result.legacy=legacy.info
        if(crops)result.legacyCrops=crops.map(p=>window.readRegion(legacy.data,...p))
        if(still)result.baseline=png()
      }finally{qa.legacy(false)}
    }
    const auto=pass(view,tick,false)
    if(still)result.png=png()
    const state=qa.state(view.id),samples=qa.samples()
    const depth=qa.depth()
    const full=pass(view,tick,true)
    if(full.info.reduced.length)throw Error('Full draw selected reduced models')
    const again=qa.state(view.id)
    if(again.serial!==state.serial||again.values[2]!==state.values[2])throw Error('Duplicate adapted')
    result.coverage=diff(depth,qa.depth(),true)
    result.colour=diff(auto.data,full.data)
    if(result.coverage.pixels||result.colour.pixels)result.reference=png()
    if(crops)result.crops=crops.map(p=>window.readRegion(auto.data,...p))
    if(lamp){
      const image=qa.bloom()
      let maximum=0,near=0,where=[]
      for(let y=0;y<540;y++)for(let x=0;x<960;x++){
        const k=((539-y)*960+x)*4
        const m=Math.max(image[k],image[k+1],image[k+2])
        if(m>maximum){maximum=m;where=[x,y]}
        if(x>=662&&x<688&&y>=157&&y<172)near=Math.max(near,m)
      }
      qa.input(()=>({bloom:false}))
      try{
        const off=pass(view,tick,false)
        result.off=png()
        result.lamp={maximum,near,where,...diff(auto.data,off.data)}
      }finally{qa.input()}
    }
    if(budget)result.ledger=qa.ledger()
    const error=gl.getError()
    if(error)throw Error('Readback GL '+error)
    return {...result,auto:auto.info,full:full.info,state,samples,hash:await digest(auto.data)}
  }
}

// Read physical allocation arguments at the API boundary, including
// multisample storage. Only the real 960x540 and 1x1 colour layers count.
export function instrument(){
  const p=WebGL2RenderingContext.prototype
  window.colourStorage=[]
  for(const name of ['texStorage2D','texImage2D','renderbufferStorageMultisample']){
    const old=p[name]
    p[name]=function(target,n,format,w,h,...args){
      if((w===960&&h===540||w===1&&h===1)&&[this.RGBA16F,this.RGBA32F,this.SRGB8_ALPHA8].includes(format))
        colourStorage.push({name,n,format,w,h})
      return old.call(this,target,n,format,w,h,...args)
    }
  }
}

export function extra(){
  const {lens,renderer,chase,scene,atmosphere}=walk,q=exposureQA
  const before=q.state('close'),target=renderer.getRenderTarget(),old=renderer.render
  const view=lens.presentation,pass=lens.pass.material,visible=atmosphere.flares.visible
  let failed=false
  renderer.render=function(object,...args){
    if(object===lens.pass&&object.material.name==='Exposure/display')throw Error('Interrupt before swap')
    return old.call(this,object,...args)
  }
  try{
    lens.presentation={id:'close',seconds:1,primary:true}
    try{lens.draw(renderer,scene,chase.camera)}catch(e){
      if(e.message!=='Interrupt before swap')throw e
      failed=true
    }
    if(!failed||JSON.stringify(q.state('close'))!==JSON.stringify(before)||pass!==lens.pass.material||
      renderer.getRenderTarget()!==target||visible!==atmosphere.flares.visible)throw Error('Interrupted frame leaked')
    renderer.render=old
    lens.draw(renderer,scene,chase.camera)
    const after=q.state('close')
    if(after.serial!==before.serial+1)throw Error('Missing recovery frame')
    return {before,after}
  }finally{renderer.render=old;lens.presentation=view}
}
