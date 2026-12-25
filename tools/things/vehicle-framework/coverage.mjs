import assert from 'node:assert/strict'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {load} from '../../world/wishlist.mjs'
import {handling} from '../../../src/road-contact.ts'
import {ledger} from '../../../src/things/vehicle-framework/ledger.ts'
import {encode} from './ledger.mjs'

export function audit(root,out){
  const dir=resolve(root,'assets/things/world-streaming')
  const json=file=>JSON.parse(readFileSync(resolve(dir,file)))
  const rows=new Map(),pages=[]
  let memberships=0
  for(const name of readdirSync(dir).filter(s=>/^-?\d+_-?\d+\.json$/.test(s))){
    const p=json(name)
    if(!p.records)continue
    let count=0
    for(const {id,value} of json(p.records.url)){
      if(!id.startsWith('parked:'))continue
      if(rows.has(id))assert.deepEqual(rows.get(id),value)
      rows.set(id,value);memberships++;count++
    }
    if(count)pages.push(name)
  }
  assert.equal(encode(rows)===ledger,true,'Map changed, inspect placement migration')
  const totals=[0,0,0,0],keyless=[0,0,0,0],trim=[0,0,0,0],keys=new Set()
  for(const v of rows.values()){
    totals[v.body]++
    if(v.key)keys.add(v.key)
    else keyless[v.body]++
    const h=handling({...v,parking:v.key?{key:v.key}:undefined})
    trim[h.electric?0:h.rare?1:h.worn?2:3]++
  }
  const households=new Set(json('../../population.json').fleet.map(f=>f.id)).size
  const consumers=load().filter(i=>i.deps.includes('vehicle-framework')).map(i=>i.id).sort()
  const report={pages:pages.length,memberships,rows:rows.size,keys:keys.size,totals,keyless,trim,households,consumers}
  console.log('Inventory',JSON.stringify(report))
  writeFileSync(resolve(out,'inventory.json'),JSON.stringify(report,null,2))
  assert.deepEqual([memberships,rows.size,keys.size,households],[7068,6663,6553,1595])
  assert.deepEqual(totals,[1681,1673,1701,1608])
  assert.deepEqual(keyless,[31,25,29,25])
  assert.deepEqual(trim,[1226,176,766,4495])
}
export async function checks(page,shot,advance,out,phase){
  const save=(file,data)=>writeFileSync(resolve(out,file+'.json'),JSON.stringify(data))
  const visit=(pose,sky='Clear')=>page.evaluate(args=>walk.vehicleLab.reset(...args),[pose,sky])
  const census=()=>page.evaluate(()=>walk.vehicleLab.census())
  const snap=async(name)=>{await shot(name);console.log('Captured',name)}
  await visit('A')
  await snap(phase+'-start')
  const start=await census()
  save(phase+'-initial',start)
  console.log('Live',start.counts,start.total,Object.keys(start.leases).length)
  if(phase!=='legacy')assert.equal(Object.keys(start.leases).length,start.expected)
  assert.deepEqual(start.unbound,[])
  assert.deepEqual([start.seats,start.doors,start.chairs],[174,7,32])
  if(phase==='coverage'){
    await advance(.1)
    const models=await page.evaluate(()=>{
      const f=window.case10=walk.vehicleLab.exercise()
      return {ids:f.ids,models:f.models}
    })
    save('models',models)
    assert.equal(new Set(models.ids).size,5)
    assert.equal(models.models[1].wheels.length,6)
    assert.equal(models.models[4].sections.length,5)
    assert.equal(models.models[3].passages[0].leaves,0)
    await snap('families')
    await advance(.1)
    const results=await page.evaluate(()=>({accepted:case10.board(),before:case10.train()}))
    assert.deepEqual(results.accepted,[...Array(200).fill(true),false])
    await snap('riders')
    await advance(.1)
    const after=await page.evaluate(()=>{case10.translate();return case10.train()})
    assert.deepEqual(after.occupants,results.before.occupants)
    assert(after.sections.every((x,i)=>Math.abs(x-results.before.sections[i]-1)<1e-9))
    save('riders',{...results,after})
    await snap('translated')
    await visit('B')
    let at=0
    const trace=[]
    for(const t of [0,.5,2.5,2.6,2.7,2.8,2.9]){
      await advance(t-at);at=t
      const event=await page.evaluate(t=>{
        const f=window.case10
        return {result:f.event(t),state:f.car()}
      },t)
      trace.push(event);save('route',trace)
      await snap('route-'+t)
    }
    assert.equal(trace[2].state.x-trace[1].state.x,4)
    assert.deepEqual(trace[2].state,trace[3].state)
    assert.deepEqual(trace.slice(0,6).map(e=>e.result),[true,true,true,false,false,true])
    assert.deepEqual(trace[5].state.occupants.map(o=>o.actor),['S','T'])
    assert.notEqual(trace[6].result.owner,trace[5].state.owner)
  }else if(phase==='cycles'||phase==='legacy'){
    const perf=await page.evaluate(()=>{
      const begin=walk.p.elapsed,times=[]
      for(let i=0;i<21;i++){
        const start=Performance.prototype.now.call(performance)
        for(let j=0;j<30;j++)walk.update(1/60)
        if(i)times.push((Performance.prototype.now.call(performance)-start)/30)
      }
      times.sort((a,b)=>a-b)
      return {times,median:times[9],p95:times[18],seconds:walk.p.elapsed-begin}
    })
    save(phase+'-timing',perf);console.log(phase,perf.median,perf.p95,perf.seconds)
    assert(Math.abs(perf.seconds-10.5)<.001)
    await snap(phase+'-timed')
    if(phase==='legacy')return
    await visit('A')
    for(let i=1;i<=10;i++){
      for(const p of ['B','A']){
        await advance(.1)
        await visit(p)
        await snap('trip-'+i+p)
        const c=await census()
        if(p==='A'){
          assert.deepEqual(Object.keys(c.leases).length,Object.keys(start.leases).length)
          assert.deepEqual(c.leases,start.leases)
        }
      }
    }
  }else{
    const pairs=[]
    for(const sky of ['Clear','Snow']){
      if(sky==='Snow')await visit('A',sky)
      for(const state of ['intact','broken']){
        if(state==='broken'){
          await advance(.1)
          await page.evaluate(()=>{for(const cmd of ['break','remove'])walk.vehicleLab.at(.1,cmd);walk.update(0,true)})
        }
        await snap(sky+state)
        for(const view of ['normal','wide']){
          const pair=await page.evaluate(view=>{
      const w=walk,gl=w.renderer.getContext()
      const frame=()=>{
        w.vehicleLab.record(view)
        const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a)
        return a
      }
      // The four legacy shell manifests have no approved reduced bindings.
      // The eligible selector therefore keeps the same full batches.
      const a=frame(),b=frame()
      let max=0,changed=0,lit=0
      for(let i=0;i<a.length;i+=4){
        const d=Math.max(...[0,1,2].map(k=>Math.abs(a[i+k]-b[i+k])))
        max=Math.max(max,d)
        if(d)changed++
        if(a[i]+a[i+1]+a[i+2])lit++
      }
      if(a.length!==960*600*4||!lit)throw Error('Missing framebuffer')
      return {max,changed,lit,pixels:a.length/4}
    },view)
          console.log(sky,state,view,pair.max,pair.changed)
          if(sky==='Clear')for(let body=0;body<4;body++){
            const proof=await page.evaluate(args=>walk.vehicleLab.isolated(...args),[view,body,state==='broken'])
            writeFileSync(resolve(out,'shell-'+body+'-'+state+'-'+view+'.jpg'),Buffer.from(proof.frame.split(',')[1],'base64'))
            for(const sample of proof.pairs)pairs.push({body,sky,state,view,...sample})
          }
          pairs.push({sky,state,view,...pair});save('pixels',pairs)
        }
      }
      if(sky==='Clear'){
        await page.evaluate(()=>{walk.things.stop();localStorage.clear()})
        await page.reload()
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
        await page.evaluate(()=>walk.freeze())
      }
    }
    assert(pairs.every(p=>p.max<=1))
  }
}
