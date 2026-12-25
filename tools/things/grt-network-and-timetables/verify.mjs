import {execFileSync} from 'node:child_process'
import {sample} from './sample.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'

export async function verify(page,out){
  const data=sample()
  assert.equal(data.templates.flat().length,219)
  const weekly=JSON.parse(execFileSync('python3',['-B','tools/things/grt-network-and-timetables/weekly.py',out],{encoding:'utf8'}).trim().split('\n').at(-1))
  const results=await page.evaluate(async ({data,weekly})=>{
    const w=walk,q=w.grtQA,at=Date.parse('2026-12-17T13:16Z'),date='2026-12-17'
    const prod=(name,...args)=>q.query(name,args,true),query=(name,...args)=>q.query(name,args)
    q.reset()
    await q.inject('week',[weekly[0]])
    const exceptions=[date,'2026-12-18'].map(d=>query('calendar',d).total)
    await q.inject('empty',[weekly[1],weekly[0]])
    exceptions.push(query('calendar','2026-12-18').total)
    q.reset()
    await q.inject('sample',[data])
    const board=()=>query('departures','1262',at,at+1980000)
    const arrivals=board()
    const trip=id=>query('trip',id,date)
    const runs=['4235941','4236085','4224840','4224761','4224686'].map(trip)
    const midnight=Date.parse('2026-12-18T05:00Z')
    const night=[...query('arrivals','1223',at,midnight-1),...query('arrivals','1223',midnight,midnight+9240000)]
    const neighbour=query('departures','1260',at-29760000,at+56640000)
    const current=Date.parse('2026-12-24T05:00Z')
    const station=prod('station','UW',current)
    const starts=prod('departures','1262',current,current+86399999).filter(c=>c.route==='13')
    const days=[17,21,24,25,26].map(day=>prod('calendar','2026-12-'+day))
    const bad=structuredClone(data)
    bad.templates[0][1][0]=bad.templates[0][0][0]
    await q.inject('bad',[bad])
    const retained=board()
    q.advanceTo(1000);await q.gate('A')
    q.advanceTo(2000);await q.inject('B',[{...data,meta:{...data.meta,revision:'B'}}])
    q.advanceTo(3000);await q.release('A',[data]);await q.drain()
    const latest=board()
    await q.gate('stall');q.advanceTo(47999)
    const pending=q.stats()
    q.advanceTo(48000)
    const failed=q.stats(),trace=q.trace()
    await q.gate('old');q.stop();q.stop();q.restart()
    const fresh=q.stats()
    await q.release('old',[data]);await q.drain()
    const restarted=q.stats()
    await q.inject('sample',[data])
    return {exceptions,night,arrivals,runs,neighbour,starts,days,bays:station.bays,gaps:station.gaps.length,
      retained,latest,pending,failed,trace,fresh,restarted,next:w.transit.shift.service()[0]}
  },{data,weekly})
  writeFileSync(resolve(out,'events.json'),JSON.stringify(results,null,2))
  console.log(results.trace,results.days.map(d=>[d.date,d.total,d.routes['302']]),results.starts.length)
  await page.evaluate(()=>{window.originalCoachCamera=walk.chase.camera.clone()})
  for(const name of ['close','wide']){
    const counters=await page.evaluate(name=>{
      const w=walk,c=w.chase.camera,original=c.clone(),gl=w.renderer.getContext()
      const tiles=[...w.terrain.tiles.values()].map(t=>[t.mesh,t.mesh.visible])
      const draw=()=>{w.render();const {calls,triangles}=w.info();return {calls,triangles}}
      const pixels=()=>{
        const a=new Uint8Array(960*540*4)
        gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,a)
        return a
      }
      try{
        if(name==='wide'){
          c.position.set(78,16,-420);c.lookAt(90,7,-447);c.fov=55;c.updateProjectionMatrix();c.updateMatrixWorld()
        }
        for(let i=0;i<8;i++)draw()
        const off=draw()
        const at=Date.parse('2026-12-17T13:16Z')
        w.grtQA.query('departures',['1262',at,at+1980000])
        const on=draw(),a=pixels()
        w.streaming.fullDetail()
        w.grtLab.level(0)
        const full=draw(),b=pixels()
        let changed=0
        for(let i=0;i<a.length;i++)changed+=Number(a[i]!==b[i])
        w.grtLab.visible(false)
        const hidden=draw()
        w.grtLab.visible(true)
        return {off,on,full,hidden,changed,peak:Math.max(...a.subarray(0,50000))}
      }finally{
        c.copy(original)
        for(const [mesh,visible] of tiles)mesh.visible=visible
        if(name==='wide'){c.position.set(78,16,-420);c.lookAt(90,7,-447);c.updateMatrixWorld()}
        draw()
      }
    },name)
    console.log(name,counters)
    writeFileSync(resolve(out,name+'.json'),JSON.stringify(counters))
    await page.screenshot({path:resolve(out,name+'.jpg'),quality:94})
    await page.evaluate(()=>{walk.chase.camera.copy(window.originalCoachCamera);walk.render()})
    assert.deepEqual(counters.on,counters.off)
    assert.equal(counters.changed,0)
    assert(counters.peak>0)
    assert(counters.hidden.calls<counters.on.calls)
    assert(counters.hidden.triangles<counters.on.triangles)
  }
  await (await import('./assertions.mjs')).check(results)
}
