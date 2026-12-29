export function compare(a,b,ma,mb,last){
  let max=0,change=0,coverage=0,errors=0,worst=0
  const residual=new Int16Array(a.length),diff=new Uint8ClampedArray(a.length)
  for(let i=0;i<a.length;i++){
    const r=residual[i]=b[i]-a[i],d=Math.abs(r)
    if(d>max){max=d;worst=i}
    if(i%4===3){
      coverage+=ma[i>>2]
      if(d||ma[i>>2]!==mb[i>>2])errors++
      diff[i]=255
    }else diff[i]=d
    if(last)change=Math.max(change,Math.abs(last[i]-r))
  }
  return {ok:!!coverage&&!errors&&max<=1&&change<=1,coverage,max,change,errors,worst,values:[a[worst],b[worst]],diff,residual}
}
export async function setup(phone){
  const {waterloo,p,terrain,site,renderer,scene,chase}=walk
  walk.freeze();p.elapsed=0
  waterloo.set({sky:'Clear',minute:780});waterloo.tick(true)
  if(!await walk.go(17.65,66.70,2.45,.38))throw Error('Court unavailable')
  await terrain.loadStart(17.65,66.70,410)
  walk.update(0,true);walk.render()
  const camera=chase.camera
  await renderer.compileAsync(scene,camera)
  while(terrain.pending.size)await Promise.all(terrain.pending.values())
  const {blocked,wet,y}=walk.info(),f=site.furniture
  if(blocked||wet||Math.abs(y-5.6905)>.001||!f.pools.has('BackedTimber')||!f.pools.has('BackedFrameyellow'))throw Error('Court setup')
  // Record the current shoulder camera separately. Recreate the original
  // centred calibration with the same collision tests and zoom preference.
  const normal=camera.position.toArray(),follow=chase.follow
  if(follow){walk.render();window.normalDetailShot=renderer.domElement.toDataURL().split(",")[1]}
  if(follow){
    if(!chase.ordinary||!chase.requested||camera.position.distanceTo(chase.requested.eye)>.001)
      throw Error('Unexpected chase obstruction '+normal)
    try{chase.follow=undefined;chase.tick(0,p,walk.phys,true)}
    finally{chase.follow=follow}
    walk.gfx.sky.position.copy(camera.position)
  }
  const position=camera.position.toArray()
  if(position.some((x,i)=>Math.abs(x-(phone?[21.085163,9.221839,62.551338]:[20.522507,8.869464,63.23086])[i])>.001))throw Error('Camera '+position)
  return {normal,position,y,count:f.items.length}
}
export function pair({id,n,i}){
  const {renderer,chase,gfx,site,p}=walk,c=chase.camera,service=window.courtDetail
  const saved=c.clone(),sky=gfx.sky.position.clone(),target=renderer.getRenderTarget()
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const f=site.furniture
  function draw(full){
    service.full=full
    const start=performance.now()
    walk.render()
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    const ms=performance.now()-start
    if(gl.getError())throw Error('GL read failed')
    const data=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    const {calls,triangles}=renderer.info.render
    return {ms,calls,triangles,data}
  }
  function url(data){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(w,h)
    for(let y=0;y<h;y++)img.data.set(data.subarray(y*w*4,(y+1)*w*4),(h-y-1)*w*4)
    ctx.putImageData(img,0,0)
    return canvas.toDataURL().split(',')[1]
  }
  function mask(data,base){
    const m=new Uint8Array(w*h)
    for(let i=0;i<data.length;i++)if(data[i]!==base[i])m[i>>2]=1
    return m
  }
  function binary(m){
    const data=new Uint8Array(w*h*4)
    for(let i=0;i<m.length;i++){if(m[i])data.fill(255,i*4,i*4+3);data[i*4+3]=255}
    return url(data)
  }
  try{
    const entrance=n===3&&i>=4,street=service.street
    if(n===4&&i>=9)street.force=i===9?'-1_0':'0_0'
    if(typeof id==='number'){
      c.position.set(165.261522494-id*.4762339613,7.72,-351.682830551-id*.8793186078)
      c.lookAt(165.261522494,7.72,-351.682830551)
    }
    if(id==='W'){c.position.set(28,20.6905,55);c.up.set(0,1,0);c.lookAt(19,6.1905,73)}
    if(id==='F'){c.position.set(17.65,202,66.70);c.rotation.set(-Math.PI/2,2.45,0,'YXZ')}
    gfx.sky.position.copy(c.position);c.updateMatrixWorld(true)
    for(let i=0;i<3;i++)walk.render()
    const state=()=>{
      const nodes=[]
      walk.scene.traverseVisible(o=>nodes.push(o.id,...o.matrixWorld.elements))
      return JSON.stringify([nodes,p.x,p.y,p.z,p.elapsed,walk.waterloo.value.minute,window.randomState(),f.items.map(i=>[i.id,i.present,i.timber,i.matrix.elements])])
    }
    const locked=state()
    // Hide the colour contribution only, after Three has rendered its
    // shadow maps. A second draw without the group isolates caster pixels.
    function shadows(full){
      const restore=[]
      try{
        for(const {mesh} of f.pools.values()){
          const before=mesh.onBeforeRender,after=mesh.onAfterRender,count=mesh.count
          mesh.onBeforeRender=function(...args){
            before.apply(this,args)
            if(args[2]===c)this.count=0
          }
          mesh.onAfterRender=function(...args){this.count=count;after.apply(this,args)}
          restore.push(()=>{mesh.onBeforeRender=before;mesh.onAfterRender=after;mesh.count=count})
        }
        return draw(full).data
      }finally{restore.forEach(fn=>fn())}
    }
    function without(nodes,full){
      const undo=[]
      try{
        for(const node of new Set(nodes))node.traverse(o=>{
          if(!o.isMesh)return
          const before=o.onBeforeRender,after=o.onAfterRender
          let saved
          o.onBeforeRender=function(...args){
            before.apply(this,args)
            if(args[2]===c){saved={...this.geometry.drawRange};this.geometry.setDrawRange(0,0)}
          }
          o.onAfterRender=function(...args){
            if(args[2]===c)this.geometry.setDrawRange(saved.start,saved.count)
            after.apply(this,args)
          }
          undo.push(()=>{o.onBeforeRender=before;o.onAfterRender=after})
        })
        return draw(full).data
      }finally{undo.forEach(fn=>fn())}
    }
    const room=[...walk.rooms.live.values()].find(r=>r.l.b.ref==='PSE')
    if(entrance&&(!room?.group.visible||room.level!==1||walk.rooms.active||Math.abs(p.y-6.002)>.001))throw Error('Lost lobby')
    f.group.visible=false
    const base=draw(true).data
    f.group.visible=true
    const sa=entrance?without([room.group],true):shadows(true),sb=entrance?without([room.group],false):shadows(false)
    const {data:a,...full}=draw(true),{data:b,...auto}=draw(false)
    if(state()!==locked)throw Error('World changed between draws')
    const ma=mask(a,sa),mb=mask(b,sb),sha=mask(sa,base),shb=mask(sb,base)
    if(sha.some((x,i)=>x!==shb[i])||sa.some((x,i)=>x!==sb[i]))throw Error('Shadow or reflection mismatch')
    const {diff,residual,...result}=window.compareDetail(a,b,ma,mb,window.lastResidual)
    window.lastResidual=residual
    const selection=service.snapshot(),reduced=selection.filter(([,s])=>s.level).length
    if(selection.filter(([k])=>JSON.parse(k)[1]==='arts').length!==f.items.filter(i=>i.present).reduce((s,i)=>s+2+Number(i.timber),0))throw Error('Inventory mismatch')
    const probes=[],subjects={},extra={}
    let edges,rejected
    if(entrance&&i===8){
      rejected=!window.compareDetail(a,sb,ma,mask(sb,sb)).ok
      extra.suppressed=url(sb)
    }
    if(n===4&&i<2){
      const inside=(x,z)=>(x-18)**2+(z-67)**2<=76**2||(x-165)**2+(z+352)**2<=76**2
      const expected=[]
      for(const [l,m] of walk.arch.live)if(inside(...l.origin)||l.b.ref==='PSE')expected.push(m.group)
      for(const r of walk.crowd.selected)if(inside(r.x,r.z))expected.push(r.actor.person.group)
      for(const {person} of street.extras.live.values())expected.push(person.group)
      for(const {mesh} of walk.terrain.tiles.values())expected.push(mesh)
      for(const cell of site.cells.values())if(inside(cell.x,cell.z)&&cell.obj)expected.push(cell.obj)
      const inventory=new Set([...street.records.values()].map(r=>r.node))
      if(expected.some(node=>!inventory.has(node)||!node.parent||!node.visible))throw Error('Missing owner draw')
      const ids=JSON.stringify([...street.records].filter(([,r])=>['tree','ground','person','building','prop'].includes(r.part.owner)).map(([k,r])=>[k,r.node.id,r.part.transform.elements]))
      if(i===0)window.ownerPose=ids
      else if(ids!==window.ownerPose)throw Error('Changed identity or pose')
      const groups={tree:walk.woods.layers[0].flatMap(t=>[t.crown,t.bark]).filter(m=>m.count),
        person:[...walk.crowd.selected.filter(r=>r.actor?.person.group.visible).map(r=>r.actor.person.group),...[...street.extras.live.values()].map(r=>r.person.group)],
        building:[...walk.arch.live.values()].filter(m=>m.near).map(m=>m.group),
        prop:[f.group],ground:[...walk.terrain.tiles.values()].map(t=>t.mesh)}
      for(const [owner,nodes] of Object.entries(groups)){
        const registered=new Set([...street.records.values()].filter(r=>r.part.owner===owner).map(r=>r.node))
        const live=owner==='prop'?nodes:nodes.filter(node=>registered.has(node))
        if(!live.length)throw Error('Missing '+owner)
        const m=mask(a,without(live,true)),other=mask(b,without(live,false))
        if(m.some((v,j)=>v!==other[j]))throw Error(owner+' mask changed')
        subjects[owner]=m.reduce((u,v)=>u+v,0)
        extra[owner]=binary(m)
      }
    }
    if(n===4&&i>=9){
      edges={...street.edges(),reject:!street.edges(true).valid,levels:['-1_0','0_0'].map(t=>selection.find(([k])=>JSON.parse(k)[1]==='ground'&&JSON.parse(k)[2]===t)[1].level)}
    }
    if(n===2&&id==='W'){
      const j=a.findIndex((x,i)=>ma[i>>2]&&i%4!==3&&x>0&&x<=252)
      if(j<0)throw Error('Missing covered channel')
      for(const delta of [1,2,0,-1]){
        const copy=a.slice(),m=ma.slice(),prev=new Int16Array(a.length)
        copy[j]+=delta
        if(!delta)m[j>>2]^=1
        if(delta<0)prev[j]=1
        probes.push(window.compareDetail(a,copy,ma,m,prev).ok)
      }
    }
    return {images:{...extra,full:url(a),auto:url(b),mask:binary(ma),shadow:binary(sha),autoMask:binary(mb),diff:url(diff)},
      trace:{id,w,h,subjects,rejected,edges,encoded:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('campus-bench.glb')).map(r=>r.encodedBodySize),projection:c.projectionMatrix.elements,view:c.matrixWorldInverse.elements,full,auto,reduced,selection,probes,
        ...result,x:(result.worst>>2)%w,y:h-1-Math.floor(result.worst/4/w),channel:result.worst%4}}
  }finally{
    service.street.force=undefined;service.full=false;f.group.visible=true;c.copy(saved);c.updateMatrixWorld(true)
    gfx.sky.position.copy(sky);renderer.setRenderTarget(target)
  }
}

// Follow a continuous climb and reverse it. Draw automatic first so the
// original frame sees the live hysteresis history. Repeat after each reference.
export function sweep(){
  const {chase,gfx,renderer}=walk,c=chase.camera,saved=c.clone(),sky=gfx.sky.position.clone()
  const target=renderer.getRenderTarget(),gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const wide=c.clone(),high=c.clone()
  wide.position.set(28,20.6905,55);wide.lookAt(19,6.1905,73)
  high.position.set(17.65,202,66.70);high.rotation.set(-Math.PI/2,2.45,0,'YXZ')
  const frames=[],a=new Uint8Array(w*h*4),b=a.slice()
  const sheet=document.createElement('canvas')
  sheet.width=1200;sheet.height=phoneHeight()
  function phoneHeight(){return w<h?1680:750}
  const ctx=sheet.getContext('2d')
  function read(full,dest){
    courtDetail.full=full;walk.render()
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dest)
    if(gl.getError())throw Error('Readback failed')
    return renderer.info.render.triangles
  }
  try{
    for(const step of [0,1,2,3,4,5,6,7,8,8,7,6,5,4,3,4,3,2,1,0]){
      const start=step<=4?saved:wide,end=step<=4?wide:high,t=(step<=4?step:step-4)/4
      c.position.lerpVectors(start.position,end.position,t)
      c.quaternion.slerpQuaternions(start.quaternion,end.quaternion,t)
      gfx.sky.position.copy(c.position)
      const auto=read(false,a)
      const i=frames.length
      ctx.drawImage(renderer.domElement,(i%5)*240,Math.floor(i/5)*sheet.height/4,240,sheet.height/4)
      const full=read(true,b)
      for(let j=0;j<a.length;j++)if(a[j]!==b[j])throw Error('Motion mismatch '+step+' at '+j)
      frames.push({step,auto,full,view:c.matrixWorldInverse.toArray()})
      courtDetail.full=false;walk.render()
    }
    return {frames,image:sheet.toDataURL().split(',')[1]}
  }finally{
    courtDetail.full=false;c.copy(saved);c.updateMatrixWorld(true)
    gfx.sky.position.copy(sky);renderer.setRenderTarget(target)
  }
}
