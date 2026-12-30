// These functions run in the isolated document. Keep the chase, sky and seed
// identical across aspect, detail and disabled-service comparisons.
export async function position({pose,index,west=false,caroline=false}){
 const {p,terrain,groundQA:q,junctionQA:j}=walk
 walk.freeze();for(const q of j.all)q.freezeActors()
 if(!await walk.go(...pose))throw Error('Rejected pose')
 await terrain.loadStart(pose[0],pose[1],410)
 walk.update(0,true);await q.settled();await __take.drain()
 const {x,y,z,blocked,wet}=walk.info(),samples=(caroline?[[x,z],[1357.2,633.1],[1355.61556,636.519809],[1357.844163,630.958305]]:west?[[x,z],[46,640],[20.63,651.34],[53.65,666.89],[69.07,634.25]]:[[x,z],[464.15,-227.13],[471.516351,-238.060138]]).map(([x,z])=>{
  const {hit,height,code}=q.probe(x,z)
  if(!hit||!Number.isFinite(height))throw Error('No support')
  return [x,z,height,hit.part,code]
 })
 if(blocked||wet||Math.hypot(p.x-pose[0],p.z-pose[1])>.001)throw Error('Unsafe pose')
 const seed=__take.seed
 window.frame=({bench=false,detail=false}={})=>{
  const {gfx,renderer,chase}=walk,cam=chase.camera,save=cam.clone(),sky=gfx.sky.position.clone(),old=__take.seed
  const gl=renderer.getContext(),pixel=new Uint8Array(4),times=[]
  const tiles=[...terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
  try{
   if(index===2){
    const [x,y,z,rise]=caroline?[1357.2,-6.9195,633.1,54]:west?[46,.04,640,60]:[464.15,9.65845,-227.13,48]
    cam.position.set(x,y+rise,z+rise/2);cam.lookAt(x,y,z)
   }
   cam.fov=55;cam.updateProjectionMatrix();gfx.sky.position.copy(cam.position)
   if(detail)walk.streaming.fullDetail()
   for(let i=0;i<(bench?25:1);i++){
    __take.seed=seed
    const start=realNow()
    walk.render()
    gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
    if(i>=5)times.push(realNow()-start)
   }
   const {calls,triangles}=renderer.info.render
   times.sort((a,b)=>a-b)
   if(gl.getError())throw Error('WebGL error')
   const jpg=renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
   let max=0
   if(bench||detail){
    const rgba=new Uint8Array(960*540*4)
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    if(window.prior)for(let i=0;i<rgba.length;i++)max=Math.max(max,Math.abs(rgba[i]-prior[i]))
    else window.prior=rgba
   }
   return {jpg,calls,triangles,max,eye:cam.position.toArray(),ms:times.length?[times[9],times[18]]:null}
  }finally{
   cam.copy(save);gfx.sky.position.copy(sky);__take.seed=old
   for(const [mesh,v] of tiles)mesh.visible=v
  }
 }
 const {traffic:t,crowd,navigation:n}=walk
 const actor=crowd.selected.find(r=>r.route&&r.actor)?.id
 if(!west&&!caroline&&actor===undefined)throw Error('No resident available')
 if(actor!==undefined)n.setCase(actor)
 for(const r of crowd.selected)if(r.actor)r.actor.person.group.visible=false
 t.cars.length=0;t.cells.cells.clear();t.obstacles=new Set();t.rng=()=>0
 for(const l of t.lanes)l.entering=Infinity
 walk.motors.group.visible=walk.cabins.group.visible=false
 window.actor=actor
 return {x,y,z,actor,samples}
}
export function benchmark(west){
 const j=west==='caroline'?walk.junctionQA.caroline:west?walk.junctionQA.west:walk.junctionQA,c=j.service
 const controllers=west==='caroline'?walk.junctionQA.all.map(q=>q.service):[c]
 const step=()=>{for(const site of controllers)site.step(1/60)}
 j.reset(0,{mode:c.plan.mode})
 for(let i=0;i<60;i++)step()
 const times=[]
 for(let i=0;i<600;i++){
  const t=realNow();step();times.push(realNow()-t)
 }
 j.reset()
 const before=j.stats()
 for(let i=0;i<10;i++){j.request(c.plan.walks[0],'reset');j.reset()}
 return {p95:times.sort((a,b)=>a-b)[569],before,after:j.stats()}
}
export function compare(west){
 const j=walk.junctionQA
 j.reset(1);j.west.reset(0);j.west.advanceTo(38000)
 // At legacy elapsed zero offset 39 is red on A and green on B.
 j.caroline.reset(1)
 const slots=walk.gfx.junctionLens.value,restore=slots.slice()
 // Freeze unrelated approaches to the same aspects at elapsed zero.
 for(const q of j.all.slice(3)){
  const p=q.service.plan
  for(const h of p.heads){
   const phase=(p.offset/1000+33*h.group)%66
   slots[h.slot]=phase<27.5?0:phase<31?1:2
  }
 }
 const prior=slots.slice()
 window.prior=null
 const old=walk.gfx.time.value
 try{
  walk.gfx.time.value=0
  slots.fill(-1)
  const off=frame({bench:true})
  slots.set(prior)
  const on=frame({bench:true}),full=frame({detail:true})
  const aspects=(west==='caroline'?j.caroline:west?j.west:j).inspect().lens
  if(aspects.some(([,v],i)=>v!==(west==='caroline'?(i<3?2:0):west?(i<6?1:2):(i<6?2:0))))throw Error('Mismatched legacy lenses')
  return {off,on,full,aspects}
 }finally{slots.set(restore);walk.gfx.time.value=old;window.prior=null}
}
