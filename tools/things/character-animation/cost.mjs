import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function cost(page,out,frame){
  await page.evaluate(()=>walk.characterCourt.resetCourt(1,'speed'))
  await frame('start','C');await frame('half','W');await frame('return','C')
  const results=[]
  writeFileSync(out+'/owners.json',JSON.stringify(await page.evaluate(()=>walk.characterCourt.cast.owners())))
  for(const view of ['C','W']){
    await page.evaluate(()=>walk.characterCourt.resetCourt(1,'speed'))
    const start=results.length
    for(const visible of [true,false,true]){
      await page.evaluate(v=>walk.avatar.group.visible=v,visible)
      await frame('student-'+results.length,view)
      const counts=await page.evaluate(()=>{
        walk.render()
        const {calls,triangles}=walk.info()
        return {calls,triangles,textures:walk.renderer.info.memory.textures}
      })
      const legacy=await page.evaluate(()=>{
        const a=walk.avatar,h=a.body
        try{
          a.body=undefined
          walk.render()
          const {calls,triangles}=walk.info()
          return {calls,triangles,textures:walk.renderer.info.memory.textures}
        }finally{a.body=h}
      })
      assert.deepEqual(counts,legacy)
      results.push({view,visible,...counts})
    }
    assert.deepEqual(results[start],results[start+2])
    assert(results[start].triangles>results[start+1].triangles)
    await page.evaluate(()=>{
      const {avatar:a,phys}=walk
      a.feet.support=undefined;a.feet.reset()
      const input={x:17.65,y:5.6905,z:66.7,heading:2.45,grounded:true,moving:1,running:0,land:0,vy:0,phase:0,elapsed:0}
      const floor=(x,z)=>phys.height(x,z)
      const actors=[a]
      window.batch=(count,i)=>{
        while(actors.length<count)actors.push(new a.constructor(a.model).owner('benchmark',actors.length))
        const start=performance.now()
        for(let k=0;k<1000;k++){
          input.elapsed=(i*1000+k)/60;input.phase=2*Math.PI*(k%60)/60
          for(let j=0;j<count;j++){
            const actor=actors[j]
            actor.pose(input,floor,true)
            actor.group.updateWorldMatrix(true,true)
          }
        }
        return performance.now()-start
      }
      window.disposeBatch=()=>{
        for(const actor of actors.slice(1)){
          actor.releaseRig()
          if(actor.bindings.active.size||actor.bindings.pending.size||actor.feet.last)throw Error('retained actor')
          actor.material.dispose()
          for(const m of [...actor.shadow,actor.footShade])m.geometry.dispose()
        }
        actors.length=0
        delete window.batch;delete window.disposeBatch
      }
    })
    for(const count of [1,44,27]){
      const times=await page.evaluate(count=>Array.from({length:35},(_,i)=>window.batch(count,i)),count)
      const sorted=times.slice(5).sort((a,b)=>a-b)
      console.log(view,count,sorted[14],sorted[28])
      results.push({view,count,times,median:sorted[14],p95:sorted[28]})
      writeFileSync(out+'/cost.json',JSON.stringify(results,null,2))

    }
    await page.evaluate(()=>window.disposeBatch())
  }
  for(const r of results)if(r.count)assert(r.p95<=15*r.count)
}
