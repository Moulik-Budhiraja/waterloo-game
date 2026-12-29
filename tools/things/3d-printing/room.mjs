// Playwright serialises these functions into the loopback page.
export async function coverage(){
  const s=sedraQA,{service,c}=s,rows=[],seen=new Set()
  s.reset()
  if(c.near(walk.p).some(station=>station.family==='3d-printer'))throw Error('Phantom printer')
  const close=printingQA.service.bindVenue('rpc',{read:()=>({open:true,revision:1})})
  try{
    for(const site of s.sites){
      const floor=s.isolated(printCase.room),catalogue=service.catalogue(site),sockets=new Map()
      for(const [i,r] of catalogue.entries()){
        const [w,d]=s.footprints[r.kind]
        if(w>2.5||d>1.85||seen.has(r.id))throw Error('Layout '+r.id)
        seen.add(r.id)
        sockets.set(r.id,{x:-20.759+1.25+i%8*2.5,z:51+Math.floor(i/8)*3.5+1.85-d/2,yaw:0})
      }
      const mount=()=>service.mountGroup(floor,site,sockets,(a,r)=>({team:r.bay,staff:true,member:true,venture:true}))
      const first=await mount()
      let rejected=false
      try{await mount()}catch{rejected=true}
      if(!rejected||s.mounted.size!==catalogue.length)throw Error('Duplicate '+site)
      for(const r of catalogue){
        if(r.kind!=='printer')continue
        const station=s.mounted.get(r.id).station
        const variant=site==='eastside'?'printer':r.variant
        if(station.variant!==variant||!c.station(r.id))throw Error('Manifest '+r.id)
        const costs=[0,1,2].map(level=>s.costFor(station.manifest,variant,level,{instance:r.id},1))
        rows.push({id:r.id,variant,unit:station.unit,costs,bytes:s.allocation()})
      }
      first();first()
      if(s.mounted.size||floor.group.children.length)throw Error('Leaked '+site)
      const second=await mount()
      for(const row of rows.filter(r=>r.id.includes('/'+site+'/'))){
        if(s.mounted.get(row.id).station.unit!==row.unit)throw Error('Rekey '+row.id)
      }
      second()
    }
    if(seen.size!==80||rows.length!==44||service.catalogue('kpl').length)throw Error('Coverage')
    return {rows,remaining:s.allocation(),live:[...s.mounted.keys()]}
  }finally{close()}
}

export function pair({state,views}){
  const {renderer,render,chase,info}=walk,c=chase.camera,normal=c.clone(),gl=renderer.getContext()
  const bench=printCase.bench,scene=bench.scene,rows=[]
  const frame=()=>{
    render()
    const {calls,triangles}=info()
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return {calls,triangles,data}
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
  try{
    for(const view of views){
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
      rows.push({state,view,variant:bench.variant,calls:full.calls-base.calls,triangles:full.triangles-base.triangles,
        base:[base.calls,base.triangles],mask:diff(base.data,full.data),pair:diff(full.data,selected.data)})
    }
    return rows
  }finally{scene.visible=true;c.copy(normal);c.updateMatrixWorld(true)}
}

export async function projected(){
  const s=sedraQA,bench=printCase.bench,{manifest,variant,scene}=bench,{renderer}=walk
  const stage=new s.Scene(),camera=walk.chase.camera.clone(),gl=renderer.getContext()
  const h=gl.drawingBufferHeight,w=gl.drawingBufferWidth,rows=[]
  const clear=renderer.getClearColor(new s.Color()).clone(),alpha=renderer.getClearAlpha()
  const parent=scene.parent,pos=scene.position.clone(),rot=scene.quaternion.clone(),levels=[]
  stage.add(new s.HemisphereLight(0xffffff,0xaaaaaa,2))
  renderer.setClearColor(0,0)
  try{
    for(const level of [1,2])levels.push(await s.loadLevel(manifest,variant,level,new AbortController().signal))
    stage.add(scene);scene.position.set(0,0,0);scene.quaternion.identity()
    for(const m of levels)stage.add(m.scene)
    for(const px of [16,17,64,65]){
      camera.position.set(-6.892536,3.825,-2.227339)
      camera.lookAt(0,.825,0)
      camera.fov=360/Math.PI*Math.atan(h*1.65/(2*px*Math.hypot(6.892536,3,2.227339)))
      camera.updateProjectionMatrix()
      const all=[scene,...levels.map(m=>m.scene)]
      const frames=[0,px===16?2:px<=64?1:0].map(index=>{
        all.forEach((m,i)=>m.visible=i===index)
        renderer.render(stage,camera)
        const data=new Uint8Array(160*160*4)
        gl.readPixels(Math.floor(w/2)-80,Math.floor(h/2)-80,160,160,gl.RGBA,gl.UNSIGNED_BYTE,data)
        return data
      })
      let coverage=0,max=0,mask=0
      for(let i=0;i<frames[0].length;i++){
        const a=frames[0][i],b=frames[1][i]
        if(i%4===3){if(a)coverage++;if(!!a!==!!b)mask++}
        else max=Math.max(max,Math.abs(a-b))
      }
      rows.push({variant,px,coverage,mask,max,selected:manifest.levels.findLastIndex(l=>l.eligible)})
    }
  }finally{
    for(const m of levels)m.release()
    parent.add(scene);scene.position.copy(pos);scene.quaternion.copy(rot);scene.visible=true
    renderer.setClearColor(clear,alpha)
  }
  return rows
}
