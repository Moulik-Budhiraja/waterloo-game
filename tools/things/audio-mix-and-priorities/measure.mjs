import assert from 'node:assert/strict'
const close=(a,b,epsilon=.00001)=>assert(Math.abs(a-b)<epsilon,JSON.stringify({actual:a,expected:b}))
const cuts=[[1,1,1,1,1,1,.5],[1,.8,.4,1,1,1,1],[1,.8,.6,.5,.5,1,.6],
  [.5,.5,.4,.5,.25,1,.25],[1,.6,.5,.6,.6,1,.5],[0,0,0,0,0,0,0]]
export async function measure({page,pose,O,P,report,snap,second}){
  for(const [name,at] of [['O',O],['P',P]]){
    const info=await pose(at)
    close(info.ear,name==='O'?8.363:8.388,.001)
    await snap(name)
    const v=report.views[name]=await page.evaluate(name=>{
      const w=walk,q=w.mixQA
      window.restoreCamera=q.pair(name)
      const draw=()=>{
        w.render()
        const {calls,triangles}=w.info(),gl=w.renderer.getContext()
        const pixels=new Uint8Array(960*540*4)
        gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return {calls,triangles,pixels}
      }
      const f=w.audioQA.bench(),s=w.audioQA.spatialBench()
      const a=draw()
      q.configure({master:{percent:0,muted:false}})
      const b=draw()
      q.reset()
      return {mask:q.levels().mask,room:w.rooms.active?.l.b.ref,level:w.rooms.active?.level,
        fieldMs:f.median,sums:f.sums,spatialMs:s.median,active:s.active.length,remaining:s.remaining,
        calls:a.calls,triangles:a.triangles,deltas:[b.calls-a.calls,b.triangles-a.triangles,
          a.pixels.reduce((m,x,i)=>Math.max(m,Math.abs(x-b.pixels[i])),0)]}
    },name)
    if(second){
      v.policy=[]
      for(const limit of [32,48]){
        const r=await page.evaluate(n=>walk.mixQA.bench(n),limit)
        v.policy.push({limit,ms:r.median,active:r.active.length,remaining:r.remaining})
        console.log('Policy bench',name,limit,r.median,r.active.length)
        assert(r.median<1000&&r.active.length===limit&&!r.remaining)
      }
    }
    await snap(name+'-wide')
    await page.evaluate(()=>{restoreCamera();walk.render()})
    console.log(name,v)
    assert.equal(v.mask,name==='O'?0:1)
    assert(v.fieldMs<10&&v.spatialMs<1000&&v.active===48&&!v.remaining)
    for(const value of v.sums)close(value,name==='O'?1190:104.72)
    assert.deepEqual(v.deltas.slice(0,2),[0,0]);assert(v.deltas[2]<=1)
    v.samples=await page.evaluate(async()=>{
      const data=[],q=walk.mixQA
      for(let mask=0;mask<64;mask++){
        const state=q.facts(mask)
        data.push({mask:state.mask,t:Math.round(1000*q.clock()),row:Object.values(state.factors.buses).map(b=>b.policy)})
        await new Promise(done=>setTimeout(done,100))
      }
      q.facts()
      return data
    })
    v.samples.forEach(({mask,row},i)=>{
      assert.equal(mask,i)
      assert.equal(row.length,7)
      row.forEach((value,j)=>close(value,Math.min(1,...cuts.filter((_,k)=>i>>k&1).map(r=>r[j]))))
    })
    if(name==='P')continue
    const r=report.offline=await page.evaluate(async()=>{
      const q=walk.audioQA
      const [left,right]=await q.renderAudio()
      const stats=a=>({length:a.length,peak:a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)})
      const pool=await q.acousticRender('pool',q.zone())
      return {...await walk.mixQA.render(),priorLeft:stats(left).peak,
        prior:[0,7200,12000,16800,21600,26400,31200,36000,43200,48000].map(i=>right[i]),pool:pool.samples.map(stats)}
    })
    const {masks,...metrics}=r
    assert.equal(masks.length,64)
    masks.forEach((row,i)=>row.forEach((sample,j)=>close(sample,.1*v.samples[i].row[j],.0001)))
    console.log('Offline',metrics)
    assert.equal(r.left,0);assert.equal(r.priorLeft,0)
    r.right.forEach((n,i)=>close(n,i===0?.7:i<=7?.00625:0,.0001))
    r.prior.forEach((n,i)=>close(n,[.7,...Array(7).fill(.01),.952319,0][i],.0001))
    r.reversal.forEach((n,i)=>close(n,[1,.5,.75,1][i],.0001))
    assert(r.error<.0001)
    for(const channel of r.pool)assert(channel.length===96000&&channel.peak>0&&channel.peak<=1)
  }
}
