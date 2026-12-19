export async function engineering(){
  if(!await walk.go(153.918780562,-369.626498451,-2.645225839,-.22))throw Error('G unavailable')
  walk.update(0,true)
  await detailQA.ready('settled')
  const {blocked,wet,y}=walk.info()
  const r=[...walk.rooms.live.values()].find(r=>r.l.b.ref==='PSE')
  if(!r||r.level!==1||Math.abs(r.l.b.base-6.02)>.001||blocked||wet||Math.abs(y-6.002)>.001||walk.rooms.active)throw Error('G '+JSON.stringify([r?.level,r?.y,blocked,wet,y]))
  await r.ready
  await walk.renderer.compileAsync(walk.scene,walk.chase.camera)
  return [r.level,y,detailQA.thresholds()]
}
export async function damage(step){
  const {site,p}=walk,f=site.furniture,i=f.items[0],s=courtDetail,q=detailQA
  const seats=()=>i.seats.map(r=>[r.x,r.y,r.z])
  const pool=name=>f.pools.get(i.model+name).mesh
  const present=mesh=>{
    const m=i.matrix.clone()
    for(let n=0;n<mesh.count;n++){
      mesh.getMatrixAt(n,m)
      if(m.elements.every((x,k)=>x===Math.fround(i.matrix.elements[k])))return true
    }
    return false
  }
  if(step===4){
    window.originalSeats=JSON.stringify(seats())
    q.restart();q.gate('intact')
    window.pendingIntact=s.request().catch(e=>{if(e.name!=='AbortError')throw e})
    await Promise.resolve()
    f.set(0,{timber:false})
    f.update(p.x,p.z);walk.render()
  }
  if(step===5){
    q.release('intact');await window.pendingIntact
    await q.ready('settled')
  }
  if(step===6){
    f.set(0,{timber:true});f.update(p.x,p.z);await q.ready('settled')
  }
  if(seats().length!==3||!present(pool('Frame'+i.finish))||present(pool('Timber'))!==(step===6)||
    (step===6?JSON.stringify(seats())!==window.originalSeats:seats().some(r=>r[1]!==-10000)))throw Error('Bench state '+step)
  return seats()
}
