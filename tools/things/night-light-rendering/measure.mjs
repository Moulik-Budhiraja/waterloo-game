// Local diagnostics on Ring Road. Use --population=grid or --population=peak
// to add the 4096 or 16384 stress emitters. The optional
// --paired runs the budget service's fresh full/control and memory passes.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {select} from '../capture-harness/schema.mjs'
import {game} from '../performance-budget/session.mjs'
import {frames,percentile} from '../performance-budget/passes.mjs'
import {paired} from '../performance-budget/pairs.mjs'
import {contribution,ownerLimits} from '../performance-budget/ledger.mjs'
import {grid} from './density.mjs'

const out=resolve(process.argv[2]),id='night-light-rendering'
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const option=name=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1]
const population=option('population')??'ordinary'
assert(['ordinary','grid','peak'].includes(population))
assert(!option('device')||['phone','desktop'].includes(option('device')))
const levels=population==='grid'?1:population==='peak'?4:0
await game(out,async fresh=>{
  const session=(c,mode,run)=>fresh(c,mode,async s=>{
    if(levels){
      await s.page.evaluate('window.gridNight=('+grid+')')
      await s.page.evaluate(async({id,levels,wait,seed})=>{
        const records=gridNight({levels})
        await capture.prepare({[id]:{records}},seed)
        walk.update(0,true)
        await capture.ready(wait)
        await __take.drain()
        const reading=capture.observe(0).observations[id]
        if(reading.count<2931+levels*4096||reading.costs.points<levels*4096)throw Error('Missing stress population')
      },{id,levels,wait:c.wait,seed:c.seed})
    }
    if(mode==='memory'){
      // The generic runner synthesizes its plaza turn during memory runs.
      // Keep the idle player's original aim throughout this workload.
      await s.page.evaluate(()=>{
        for(const name of ['keydown','keyup'])window.addEventListener(name,e=>{
          if(e.code==='ArrowLeft'&&!e.isTrusted)e.stopImmediatePropagation()
        },true)
      })
    }
    return run(s)
  })
  for(const phone of [false,true]){
    const c=Object.assign(select('design/specs/capture-harness.md','quad'),{
      id:'night-ring-road',device:phone?'phone':'desktop',viewport:phone?[844,390]:[1280,720],
      when:'2026-06-21T23:00:00-04:00',pose:[280.32,-101.35,.67,.16],level:'ground',
      ticks:120,inputs:[],stills:[0],cameras:[{id:'close',type:'player'}]})
    if(option('device')&&option('device')!==c.device)continue
    c.wait.push('environment-state/published',id+'/applied')
    const save=(name,data)=>writeFileSync(join(out,c.device+'-'+name+'.json'),JSON.stringify(data))
    const scene=phone?{percentileMs:35,maximumMs:70,calls:1200,triangles:4e6,bytes:1536*1048576}:
      {percentileMs:20,maximumMs:50,calls:1500,triangles:5e6,bytes:2048*1048576}
    const full=await session(c,'draw',async s=>{
      const start=await s.page.evaluate(id=>{
        const meter=budgetMeter.costs.recordCosts(()=>{throw Error('No calibration')},realNow)
        const samples=[],outputs=[]
        window.pair={before(){},after(){
          samples.push(meter.closeFrame()[id]??0)
          const {instant,twilight}=capture.observe(0).observations[id]
          outputs.push({instant,twilight})
        },done(){meter.disconnect();return {samples,outputs}}}
        return capture.observe(0).observations[id]
      },id)
      assert.equal(start.twilight,1)
      await trace(s.page)
      const stats=await frames(s,'draw')
      const {samples:spans,outputs}=await s.page.evaluate(()=>pair.done())
      const poses=await s.page.evaluate(()=>window.poses)
      const inventory=stats.inventory.find(item=>item.owner===id)
      const end=await s.page.evaluate(id=>capture.observe(120).observations[id],id)
      // The moving population and streamed rooms can change during the pass.
      assert.equal(inventory.active.length,end.count)
      assert.equal(new Set(inventory.active).size,end.count)
      const calls=Math.max(...stats.rows.map(r=>r.raw.calls))
      const triangles=Math.max(...stats.rows.map(r=>r.raw.triangles))
      const exclusive=spans.slice(1).sort((a,b)=>a-b)[113]
      console.log(c.device,'submissions',calls,triangles,'owner CPU p95',exclusive,'ms',start.costs)
      const intervals=stats.entries.slice(1).map((t,i)=>t-stats.entries[i])
      console.log(c.device,population,'full p95/max',percentile(intervals),Math.max(...intervals))
      save('draw',{start,end,stats,spans,exclusive,calls,triangles,intervals})
      assert(calls<=scene.calls&&triangles<=scene.triangles)
      save('replay',{poses,outputs})
      return {stats,poses,outputs}
    })
    async function trace(page){
      await page.evaluate(()=>{
        const after=pair.after
        window.poses=[]
        pair.after=tick=>{
          after(tick)
          const {p,chase,crowd,traffic}=walk
          poses.push([tick,p.x,p.y,p.z,chase.yaw,chase.pitch,__take.seed,
            crowd.selected.map(a=>[a.id,a.x,a.y,a.z,a.a,a.action,a.route?.tag,a.route?.phase,a.route?.time]),
            traffic.visible.map(a=>[a.id,a.x,a.z,a.segment,a.s,a.velocity])])
        }
      })
    }
    await session(c,'draw',async s=>{
      await s.page.evaluate(({id,outputs})=>{
        const costs=budgetMeter.costs,meter=costs.recordCosts(()=>{throw Error('No calibration')},realNow)
        const control=costs.control(id,outputs)
        window.pair={before:tick=>control.advance(tick),after(tick){
          meter.closeFrame()
          const sample=capture.observe(tick).observations[id]
          if(sample.twilight!==outputs[tick].twilight||sample.instant!==outputs[tick].instant)
            throw Error('Replay mismatch at '+tick)
        },done(){control.finish();meter.disconnect();return poses}}
      },{id,outputs:full.outputs})
      await trace(s.page)
      const stats=await frames(s,'draw')
      const poses=await s.page.evaluate(()=>pair.done())
      for(const [tick,row] of poses.entries())assert.deepEqual(row,full.poses[tick])
      const delta=stats.rows.map(({raw},i)=>[full.stats.rows[i].raw.calls-raw.calls,
        full.stats.rows[i].raw.triangles-raw.triangles])
      const intervals=stats.entries.slice(1).map((t,i)=>t-stats.entries[i])
      console.log(c.device,population,'control p95/max',percentile(intervals),Math.max(...intervals))
      save('control',{stats,delta,intervals})
      console.log(c.device,poses.length,'equal actor boundaries, extra calls/triangles',...new Set(delta.map(v=>v.join('/'))))
      assert(delta.every(([calls,triangles])=>calls>=0&&calls<=2&&triangles===0))
    })
    await session(c,'timing',async s=>{
      const timed=await frames(s,'timing')
      const intervals=timed.entries.slice(1).map((t,i)=>t-timed.entries[i])
      const p95=percentile(intervals),max=Math.max(...intervals)
      console.log(c.device,timed.renderer,'p95/max ms',p95,max)
      save('timing',{timed,intervals,p95,max})
    })
    if(process.argv.includes('--paired')){
      const rows=full.outputs.map((sample,tick)=>({tick,observations:{'performance-budget':{outputs:{[id]:sample}}}}))
      const pairs=await paired((mode,job)=>session(c,mode,job),c,rows,id,scene)
      save('pairs',pairs)
      const charge=contribution(id,pairs)
      const limits=ownerLimits(phone?'phone':'laptop',scene)
      const misses=Object.keys(limits).filter(k=>charge[k]>limits[k])
      const totals=pairs.map(({full})=>({p95:percentile(full.intervals),max:Math.max(...full.intervals),
        calls:Math.max(...full.draws.map(r=>r[0])),triangles:Math.max(...full.draws.map(r=>r[1])),
        bytes:full.heap+full.storage}))
      console.log(c.device,population,charge,limits,misses,totals)
      save('summary',{charge,limits,misses,totals,scene})
      if(misses.length||totals.some(t=>t.max>scene.maximumMs||t.bytes>scene.bytes||t.calls>scene.calls||
        t.triangles>scene.triangles)||totals.map(t=>t.p95).sort((a,b)=>a-b)[1]>scene.percentileMs)process.exitCode=1
    }
  }
})
