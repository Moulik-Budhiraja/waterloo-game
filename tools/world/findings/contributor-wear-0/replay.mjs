import assert from 'node:assert/strict'

export const ring=[[55,53],[48.45,46.95],[43.75,39.3],[24,49.1],[26.1,63.5],[30,63.6],[49,64.15],[57.7,65.65],[64,65.65],[55,53]]
export const control=[[17.177,65.693],[20.8,88.14]]
// A QA start per run, then ordinary walking. Headings are reset at turns.
export async function replay(page,save){
  await page.waitForSelector('body.ready',{timeout:100000})
  await page.evaluate(()=>walk.freeze())
  const results=[]
  const advance=ticks=>page.evaluate(ticks=>{
    let wet=false,blocked=false,inside=false
    for(let i=0;i<ticks;i++){
      walk.update(1/60)
      const {x,y,z}=walk.p
      wet||=!!walk.phys.wet(x,z)
      blocked||=walk.phys.blocked(x,y+.2,z)
      inside||=!!walk.info().inside
    }
    return {x:walk.p.x,z:walk.p.z,wet,blocked,inside}
  },ticks)
  const start=async (p,sky,yaw=0,pitch=.27)=>page.evaluate(async({p,sky,yaw,pitch})=>{
    walk.waterloo.set({minute:780,sky})
    await walk.go(...p,yaw,pitch)
    walk.update(0,true)
    walk.render()
    return walk.waterloo.value.sky
  },{p,sky,yaw,pitch})
  for(const sky of ['Clear','Rain']){
    if(save)for(const [tag,p,yaw,pitch] of [
      ['lawn',[45,58.6],0,.54],['sign',[55,53],1.55,.26],
      ['terrace',[30,63.6],-.64,.33],['control',control[1],.16012,.34]
    ]){
      assert.equal(await start(p,sky,yaw,pitch),sky)
      await save(tag+'-'+sky)
    }
    for(const [name,path] of [['ring',ring],['control',control]])for(const reverse of [false,true]){
      const pts=reverse?path.toReversed():path
      assert.equal(await start(pts[0],sky),sky)
      for(const target of pts.slice(1)){
        const [dx,dz]=await page.evaluate(([x,z])=>[walk.p.x-x,walk.p.z-z],target)
        const yaw=Math.atan2(dx,dz),ticks=Math.round((Math.hypot(dx,dz)+.054)*60/1.93)
        await page.evaluate(a=>walk.chase.yaw=a,yaw)
        await page.keyboard.down('w')
        const hold=await advance(ticks)
        await page.keyboard.up('w')
        const stop=await advance(18),error=Math.hypot(stop.x-target[0],stop.z-target[1])
        const leg={sky,name,reverse,target,yaw,ticks,hold,stop,error}
        results.push(leg)
        assert.ok(error<.25&&[hold,stop].every(p=>!p.wet&&!p.blocked&&!p.inside),JSON.stringify(leg))
      }
    }
  }
  assert.deepEqual(results.filter(r=>r.sky==='Clear').map(({sky,...r})=>r),
    results.filter(r=>r.sky==='Rain').map(({sky,...r})=>r))
  return results
}
