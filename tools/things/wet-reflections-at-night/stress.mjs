import assert from 'node:assert/strict'

// Feed the two real travel draws independent fields without replacing the
// city's lights, advancing the simulation or retaining a GPU allocation.
export async function stressFlight(page,fields,save){
  const descriptors=[]
  for(const [i,{data,grid,cell,headers,height}] of fields.entries()){
    const url='/wet-stress-'+i
    await page.route('**'+url,r=>r.fulfill({body:Buffer.from(data.buffer,data.byteOffset,data.byteLength)}))
    descriptors.push({url,grid,cell,headers,height})
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  const report=await page.evaluate(async rows=>{
    const {renderer,scene,skyQA,chase}=walk
    const values=scene.children.find(o=>o.name==='Night light lenses').material.uniforms
    const {nightData,nightGrid,nightCell,nightHeaders,motionGrid}=values
    const timers=[setTimeout,clearTimeout],old=skyQA.record.flight
    const baseline=renderer.info.memory.textures,draws=[],textures=[]
    let failure,after
    try{
      for(const {url,height} of rows){
        const data=new Float32Array(await (await fetch(url)).arrayBuffer())
        const texture=new nightData.value.constructor(data,256,height,nightData.value.format,nightData.value.type)
        textures.push(texture)
        texture.needsUpdate=true
        renderer.initTexture(texture)
      }
      wetReflectionQA.flight(true)
      ;[window.setTimeout,window.clearTimeout]=window.realTimers
      skyQA.record.flight=(mix,redraw)=>{
        if(draws.length||failure||chase.camera.position.y<201.999)return
        const cam=chase.camera,position=cam.position.clone(),rotation=cam.quaternion.clone()
        const prior=[nightData.value,nightGrid.value.clone(),nightCell.value,nightHeaders.value,motionGrid.value.clone()]
        try{
          cam.position.set(280.32,202,-101.35)
          cam.rotation.set(-Math.PI/2,0,0,'YXZ')
          motionGrid.value.set(0,0,0,0)
          for(const [weight,row] of rows.entries()){
            nightData.value=textures[weight]
            nightGrid.value.fromArray(row.grid)
            nightCell.value=row.cell
            nightHeaders.value=row.headers
            for(const mode of ['warm','control','active']){
              wetReflectionQA.prepare({mode,isolate:true})
              redraw(weight)
              const {calls,triangles}=renderer.info.render
              const gl=renderer.getContext().getError()
              draws.push({weight,mode,calls,triangles,gl})
            }
          }
        }catch(e){failure=String(e)}
        finally{
          ;[nightData.value,nightGrid.value,nightCell.value,nightHeaders.value,motionGrid.value]=prior
          cam.position.copy(position);cam.quaternion.copy(rotation)
          wetReflectionQA.prepare({})
          redraw(mix)
        }
      }
      await walk.travel(0,{x:276.58,z:-106.05,yaw:.67,pitch:.16,label:'Ring Road'})
      await __take.drain()
      if(failure)throw Error(failure)
    }finally{
      skyQA.record.flight=old
      ;[window.setTimeout,window.clearTimeout]=timers
      wetReflectionQA.flight(false)
      const before=renderer.info.memory.textures
      for(const t of textures)t.dispose()
      after={baseline,before,remaining:renderer.info.memory.textures}
    }
    return {draws,after}
  },descriptors)
  save('gpu-stress',report)
  assert.equal(report.draws.length,6)
  assert.equal(report.after.before-report.after.remaining,2)
  for(const i of [1,4]){
    const a=report.draws[i],b=report.draws[i+1]
    assert(a.calls>0&&a.triangles>0&&!a.gl&&!b.gl)
    assert.equal(b.calls,a.calls)
    assert.equal(b.triangles,a.triangles)
  }
}
