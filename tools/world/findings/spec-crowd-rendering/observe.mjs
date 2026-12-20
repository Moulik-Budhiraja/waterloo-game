// From source with Node 24. Choose a new output directory outside the source.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {game} from '../../../things/performance-budget/session.mjs'
import {frames,percentile} from '../../../things/performance-budget/passes.mjs'
import {select} from '../../../things/capture-harness/schema.mjs'
import {load} from '../../wishlist.mjs'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const base=select('design/specs/capture-harness.md','quad')
const town=JSON.parse(readFileSync('public/assets/population.json'))
const roles=['pedestrian','reader','scholar','varsity','runner','server','barista']
const inventory={people:town.people.length,households:town.households.length,
  users:load().filter(t=>t.deps.includes('crowd-rendering')).map(t=>t.id),
  models:roles.map(role=>{
    const b=readFileSync('public/assets/'+role+'.glb')
    const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
    const tris=g.meshes.flatMap(m=>m.primitives.map(p=>g.accessors[p.indices].count/3))
    return [role,g.skins[0].joints.length,tris,b.length]
  })}
console.log(inventory)
const morning='2026-10-06T10:00:00-04:00',night='2026-08-23T03:00:00-04:00'
const views=[...base.cameras,{id:'high',type:'fixed',at:[46.24,125.4864,44.16],angles:[0,Math.PI/2]}]
const profiles=[['desktop',[960,540]],['desktop',[1280,720]],['phone',[844,390]]]
const selected=process.argv.slice(3).filter(a=>!a.startsWith('--'))
const only=process.argv.includes('--supplement')
async function observe({page,c}){
  const rows=[]
  await page.evaluate(()=>budgetMeter.begin())
  for(const [name,time,sky,pose=c.pose] of [
    ['quad',morning,'Clear'],['rain',morning,'Rain'],['return',morning,'Clear'],['night',night,'Clear'],
    ['cancel',morning,'Clear'],['tutte',morning,'Clear',[-18.775,-362.65,2.535,.16]],['back',morning,'Clear']
  ]){
    const start=await page.evaluate(async({time,sky,pose})=>{
      walk.controls.clear()
      walk.clockQA.pin(Date.parse(time),sky)
      if(!await walk.go(...pose))throw Error('Destination rejected')
      await __take.drain()
      walk.update(0,true)
      const {x,y,z,blocked,inside}=walk.info()
      const {instant,rateMmH}=walk.environmentQA.current()
      return {x,y,z,blocked,inside,instant,rateMmH,sky:walk.waterloo.value.sky}
    },{time,sky,pose})
    assert(!start.blocked&&!start.inside&&start.sky===sky&&start.instant===Date.parse(time))
    const cameras=name==='tutte'?[views[0],{id:'wide',type:'fixed',at:[-14.775,9.86425,-368.41],angles:[2.535,.55]}]:views
    for(const tick of [0,30,60]){
      if(tick===30)await page.keyboard.down('w')
      if(tick===60)await page.keyboard.up('w')
      const row=await page.evaluate(async({tick,cameras,cancel})=>{
        for(let i=tick-29;i<tick&&i>0;i++){
          __take.advance(i)
          if(i===15&&cancel)walk.controls.clear()
        }
        const state=await sampleBoundary({tick,views:cameras})
        const {crowd,renderer}=walk
        const owners=new Map()
        for(const r of crowd.selected)if(r.actor)owners.set(r.actor.person.group,'pool')
        const extra=courtDetail.street.extras.live
        for(const {person} of extra.values())owners.set(person.group,'extra')
        const samples=[]
        for(const view of cameras){
          const counts={pool:[0,0],extra:[0,0]}
          budgetMeter.finish() // exclude outstanding setup and advances from these per-view readings
          const original=renderer.renderBufferDirect
          renderer.renderBufferDirect=function(...args){
            let o=args[4]
            while(o&&!owners.has(o))o=o.parent
            const info=renderer.info.render,c=info.calls,t=info.triangles
            const result=original.apply(this,args)
            if(o){
              const pair=counts[owners.get(o)]
              pair[0]+=info.calls-c
              pair[1]+=info.triangles-t
            }
            return result
          }
          try{
            const {calls,triangles,png}=sampleView({view,tick,control:tick!==0})
            const raw=budgetMeter.finish()
            const other=[raw.calls,raw.triangles].map((v,i)=>v-counts.pool[i]-counts.extra[i])
            if(other.some(n=>n<0))throw Error('Invalid attribution')
            const image=tick?null:png??renderer.domElement.toDataURL().split(',')[1]
            samples.push({view:view.id,at:state.cameras[view.id].at,calls,triangles,raw,...counts,other,png:image})
          }finally{renderer.renderBufferDirect=original}
        }
        return {tick,player:state.player,selected:crowd.selected.length,
          enabled:crowd.selected.filter(r=>r.actor?.person.group.visible).length,extras:extra.size,samples}
      },{tick,cameras,cancel:name==='cancel'})
      for(const s of row.samples){
        const path=join(out,c.viewport[0]+'-'+name+'-'+s.view+'.png')
        if(s.png)writeFileSync(path,Buffer.from(s.png,'base64'))
        else assert(tick)
        delete s.png
      }
      console.log(c.viewport[0],name,tick,row.player.x,row.player.z,row.selected,row.enabled,row.extras,row.samples.map(s=>[s.calls,s.triangles,s.pool,s.extra]))
      rows.push({name,start,...row})
    }
  }
  return rows
}
await game(out,async session=>{
  for(const [device,viewport] of profiles){
    if(selected.length&&!selected.includes(String(viewport[0])))continue
    const c={...base,device,viewport,when:morning,level:'ground',inputs:base.inputs.slice(0,2),stills:[0,30,60]}
    const rows=only?[]:await session(c,'draw',observe)
    const save=(key,value)=>writeFileSync(join(out,viewport[0]+'-'+key+'.json'),JSON.stringify(value,null,2))
    if(rows.length)save('views',{inventory,c,rows})
    for(const r of rows.filter(r=>r.tick===60)){
      const expected=r.name==='tutte'?[-19.2947,-361.9011]:r.name==='cancel'?[45.9809,43.8148]:[45.7536,43.5123]
      assert.equal(r.player.activity,'idle')
      assert(Math.hypot(r.player.x-expected[0],r.player.z-expected[1])<.02,r.name)
    }
    if(viewport[0]===960){
      const flight=await session(c,'flight',async({page})=>{
        const landings=[]
        for(const reducedMotion of ['no-preference','reduce']){
          await page.emulateMedia({reducedMotion})
          for(const pose of [[-18.775,-362.65,2.535,.16],c.pose]){
            const result=await page.evaluate(async([x,z,yaw,pitch])=>{
              // Progress the harness timers during the real travel animation only.
              const advance=walk.advance
              let callback,peak=0,tick=Math.round(performance.now()*.06)
              walk.advance=()=>{}
              function step(){
                peak=Math.max(peak,walk.chase.camera.position.y)
                __take.advance(++tick)
                callback=requestAnimationFrame(step)
              }
              try{
                step()
                await walk.travel(0,{x,z,yaw,pitch,label:'QA'})
                await __take.drain()
                const p=walk.info()
                return {peak,x:p.x,y:p.y,z:p.z,blocked:p.blocked}
              }finally{cancelAnimationFrame(callback);walk.advance=advance}
            },pose)
            console.log(reducedMotion,result)
            assert(!result.blocked&&Math.hypot(result.x-pose[0],result.z-pose[1])<.01)
            assert.equal(result.peak>200,reducedMotion==='no-preference')
            landings.push({reducedMotion,...result})
          }
        }
        return landings
      })
      save('flight',flight)
      continue
    }
    for(const mode of ['time','draw']){
      const data=await session(c,mode,async job=>{
        await job.page.evaluate(async c=>{
          walk.controls.clear()
          walk.clockQA.pin(Date.parse(c.when),c.sky)
          if(!await walk.go(...c.pose))throw Error('Destination rejected')
          await __take.drain()
          walk.update(0,true)
        },c)
        return frames(job,mode)
      })
      assert.equal(data.entries.length,61)
      if(rows.length){
        assert.equal(data.rows[0].triangles,rows[0].samples[0].triangles)
        assert.equal(data.rows[0].calls,rows[0].samples[0].calls)
      }
      const intervals=data.entries.slice(1).map((x,i)=>x-data.entries[i])
      console.log(viewport[0],mode,data.renderer,mode==='time'?[percentile(intervals),Math.max(...intervals)]:
        ['calls','triangles'].map(k=>Math.max(...data.rows.map(r=>r.raw[k]))))
      save(mode,data)
    }
  }
})
