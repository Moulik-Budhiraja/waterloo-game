export async function exercise({catalogue,n}){
  const q=window.survey,live=q.live
  const equal=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({a,b}))}
  const rect=[1360,420,1450,490],main='waterloo-public-library-main'
  const config={catalogue,clock:q.now(),storage:sessionStorage,batch:{people:[],households:[],fleet:[],edges:[]}}
  await capture.prepare({'site-probe':config},12345)
  const other=q.read()
  equal(other.coverage(),live.coverage())
  for(const p of catalogue.records)equal(other.get(p.id),live.get(p.id))
  equal(q.observe().requests,0)
  if(n===1){
    const h=await live.near(rect)
    equal(h.places.map(p=>p.id),[main])
    equal(h.rows[0].geometry.coordinates[0].length,21)
    equal(live.bySource('node',2966591787)[0].parts[0].entrances[0].point,[1418.26,429.28])
    q.release(h)
    const all=await live.near([0,-4000,5000,3000])
    equal(all.places.length,3)
    equal(all.rows.length,4)
    for(const [way,length,doors,floors] of [[43251385,21,4,2],[165512577,48,0,0],[165513426,171,8,1],[132240782,12,2,2]]){
      const [place]=live.bySource('way',way)
      const part=place.parts.find(p=>p.way===way)
      const row=all.rows.find(r=>r.id===part.id)
      equal([row.geometry.coordinates[0].length,part.entrances.length,part.storeys],[length,doors,floors])
      if(way===132240782)equal(part.roofLevels,1)
    }
    q.release(all)
  }else{
    const gate=q.hold()
    const old=other.near(rect).then(h=>{q.release(h);return true},()=>false)
    await gate.started
    q.dispose()
    q.prepare(config)
    const next=await q.read().near(rect)
    equal(next.places.map(p=>p.id),[main])
    q.release(next)
    await q.release(gate)
    equal(await old,false)
  }
  equal(q.observe().readers,0)
  q.dispose()
  const result=capture.observe(0).observations['site-probe']
  equal([result.readers,result.cells],[0,0])
  return result
}
