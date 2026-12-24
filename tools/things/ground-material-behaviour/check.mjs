// Milestone 1 acceptance checks of design/specs/ground-material-behaviour.md.
// node tools/things/ground-material-behaviour/check.mjs OUTPUT [1] [2] [3] [extra]
// Each named check writes OUTPUT/NAME.json, so a run can be resumed in parts.
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const poses={
  LOT:[-20,-952,-1.5708,.18],GRAVEL:[244,-482,0,.18],SAND:[-706,-525.5,.4426,.18],WOOD:[1006.8,473.7,-1.163,.18],
  DIRT:[391,355.9,-1.4,.18],PAVERS:[21,-21,0,.18],STEEL:[375.8,379.5,-2.5,.18],F:[588.2,172.3,0,.18]
}
const expected={LOT:['asphalt','row','area-301',8],GRAVEL:['gravel','row','area-176',5.98],SAND:['sand','area','survey-10719',15.24],
  WOOD:['wood','face','deck-0',-4.54],DIRT:['dirt','row','line-2433',-2.89],PAVERS:['pavers','row','line-1154',3.59],
  STEEL:['steel','bridge',null,-2.55],F:['grass','code','survey-10502',-2.14]}
const JUNE=Date.parse('2026-06-16T16:00:00Z')
const out=resolve(process.argv[2]),wanted=process.argv.slice(3)
assert(!out.startsWith(process.cwd()+sep),'Output must be outside source')
mkdirSync(out,{recursive:true})

const checks={
  async 1(page,shot){
    const rows={}
    for(const [name,pose] of Object.entries(poses)){
      await arrive(page,pose)
      rows[name]=await page.evaluate(()=>({feel:walk.groundFeel.at(),y:walk.p.y,at:[walk.p.x,walk.p.z],
        inside:walk.info().inside??null,contact:walk.plan.terrain.surfaces.contactAt(walk.p.x,walk.p.z,walk.p.y)?.part??null}))
      await shot('1-'+name)
      const {feel:f,y}=rows[name]
      console.log(name,JSON.stringify(rows[name]))
      rows[name].ok=[f.kind,f.source,f.part].every((v,i)=>v===expected[name][i])&&Math.abs(y-expected[name][3])<.011&&f.ready
    }
    assert(Object.values(rows).every(r=>r.ok),JSON.stringify(rows))
    return rows
  },
  async 2(page,shot){
    await arrive(page,poses.GRAVEL)
    const feels=await page.evaluate(async()=>{
      const q=walk.groundFeel,points=[]
      for(let i=0;i<17;i++)for(let j=0;j<17;j++)points.push({x:236+i,z:-490+j})
      const feels=q.dots(points)
      q.view([232,15,-462],[244,6,-484],55)
      walk.update(0,true);walk.render()
      return feels
    })
    await shot('2-wide',false)
    const count=k=>feels.reduce((o,f)=>({...o,[f[k]]:(o[f[k]]??0)+1}),{})
    const result={points:feels.length,kinds:count('kind'),parts:count('part'),sources:count('source')}
    console.log(JSON.stringify(result))
    assert.deepEqual(result,{points:289,kinds:{gravel:289},parts:{'area-176':146,'line-1049':143},sources:{row:289}})
    await page.evaluate(()=>{walk.groundFeel.dots([]);walk.update(0,true);walk.render()})
    await shot('2-wide-plain',false)
    await page.evaluate(()=>walk.groundFeel.clear())
    return result
  },
  async 3(page,shot){
    const places={TUTTE:[-100,-344,0,.18],PLAZA:[165.0124,-371.311,1.4,.16],WARRIOR:[-625,-479,0,.18]},r={}
    for(const [name,pose] of Object.entries(places)){
      await arrive(page,pose)
      r[name]=await page.evaluate(()=>{
        const {x,y,z}=walk.p,s=walk.plan.terrain.surfaces
        return {feel:walk.groundFeel.at(),contact:s.contactAt(x,z,y)?.part??null,tag:walk.plan.data.streets[3854].surface}
      })
      await shot('3-'+name)
      console.log(name,JSON.stringify(r[name]))
    }
    r.far=await page.evaluate(()=>[{x:99999,y:0,z:0},{x:99999},{x:99999,z:-500}].map(c=>walk.groundFeel.at(c)))
    console.log(JSON.stringify(r.far))
    const brief=n=>[r[n].feel.kind,r[n].feel.source,r[n].feel.part]
    assert.equal(r.TUTTE.tag,'mud')
    assert.deepEqual(brief('TUTTE'),['asphalt','code','line-3854'])
    assert.deepEqual(brief('PLAZA'),['pavers','row','line-2296'])
    assert.deepEqual([r.PLAZA.contact,r.WARRIOR.contact],[null,null])
    assert.deepEqual(brief('WARRIOR'),['turf','row','area-159'])
    assert(r.far.every(f=>f.kind==='concrete'))
    return r
  },
  // Beyond the spec: motion, rooms, forcing, disposal and restart.
  async extra(page,shot){
    const r={}
    // Per-frame player contact while setting off along the boardwalk, then
    // steps from the paths and lots through ordinary movement keys.
    r.walks=await page.evaluate(async poses=>{
      const q=walk.groundFeel,all={}
      for(const name of ['WOOD','GRAVEL','F','SAND','STEEL','DIRT']){
        await q.reset(poses[name],138)
        q.script([{t:0,forward:1,run:name!=='WOOD'},{t:3,forward:0}])
        const frames={}
        for(let i=0;i<210;i++){
          q.advance(1/60)
          const f=q.at(),k=f?[f.kind,f.source].join():'air'
          frames[k]=(frames[k]??0)+1
        }
        const t=q.trace()
        all[name]={frames,steps:t.steps.map(s=>[+s.time.toFixed(3),s.kind,s.source,s.part,s.foot]),moved:t.position,speed:t.speed}
      }
      return all
    },poses)
    for(const [k,v] of Object.entries(r.walks))console.log(k,JSON.stringify(v))
    r.jump=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138)
      q.script([{t:0,forward:1,run:1},{t:1,forward:1,run:1,jump:1},{t:1.1,forward:1,run:1},{t:3,forward:0}])
      let air=0
      for(let i=0;i<210;i++){q.advance(1/60);if(!q.at())air++}
      const {steps}=q.trace()
      return {air,landings:steps.filter(s=>s.landing).length,steps:steps.length}
    },poses.LOT)
    console.log('jump',JSON.stringify(r.jump))
    r.forced=await page.evaluate(()=>{
      const q=walk.groundFeel,read=()=>{const {kind,source}=q.at();return [kind,source]}
      q.force({kind:'mud'});const a=read()
      let refused=false
      try{q.force({kind:'lava'})}catch{refused=true}
      q.force();return [a,read(),refused]
    })
    r.cleared=await page.evaluate(()=>{
      const q=walk.groundFeel
      q.dots([{x:-20,z:-952}]);q.clear()
      return [!!walk.scene.getObjectByName('Ground kind marks'),walk.crowd.group.visible,walk.motors.group.visible]
    })
    r.edge=await page.evaluate(async()=>{
      // Both sides of the East Campus lot edge, 0.3 m apart where it changes.
      walk.freeze();await walk.go(244,-482,0,.18)
      const q=walk.groundFeel,seen=[]
      let last
      for(let x=200;x<290;x+=.3){const f=q.at({x,z:-482}),k=[f.kind,f.source,f.part].join();if(k!==last)seen.push([+x.toFixed(1),k]);last=k}
      return seen
    })
    r.room=await page.evaluate(async()=>{
      const out={}
      for(const [ref,l] of ['LIB','DC'].map(ref=>[ref,walk.plan.layouts.find(l=>l.b.ref===ref&&l.b.visit)])){
        if(!l)continue
        const d=l.doors[0]
        for(const s of [1,-1]){
          const x=d.x+s*4*Math.sin(d.yaw),z=d.z+s*4*Math.cos(d.yaw)
          if(!await walk.go(x,z,0,.18).catch(()=>false))continue
          walk.update(0,true)
          if(!walk.rooms.active)continue
          const {kind,source}=walk.groundFeel.at()
          out[ref]=[kind,source,walk.rooms.active.l.b.ref]
          break
        }
      }
      return out
    })
    r.restart=await page.evaluate(async pose=>{
      const before=walk.groundFeel
      walk.things.stop()
      const gone=walk.groundFeel===undefined
      await walk.things.restart()
      walk.freeze();await walk.go(...pose);walk.update(0,true)
      const {kind,source}=walk.groundFeel.at()
      return [gone,walk.groundFeel!==before,kind,source]
    },poses.GRAVEL)
    for(const k of ['forced','cleared','edge','room','restart'])console.log(k,JSON.stringify(r[k]))
    const only={WOOD:'wood,face',GRAVEL:'gravel,row',F:'grass,code',LOT:'asphalt,row'}
    for(const k of ['WOOD','GRAVEL','F'])assert.deepEqual(Object.keys(r.walks[k].frames),[only[k]],k)
    for(const w of Object.values(r.walks))assert(w.steps.length>=4&&w.speed<.3)
    assert.equal(r.jump.landings,1);assert(r.jump.air>5)
    assert.deepEqual(r.forced,[['mud','forced'],['asphalt','row'],true])
    assert.deepEqual(r.cleared,[false,true,true])
    assert(r.edge.length>1)
    assert.deepEqual(r.room.LIB?.slice(0,2),['carpet','room'])
    assert.deepEqual(r.restart,[true,true,'gravel','row'])
    return r
  }
}
async function arrive(page,pose){
  await page.evaluate(async pose=>{
    walk.freeze()
    if(!await walk.go(...pose))throw Error('Destination rejected')
    await walk.terrain.loadStart(pose[0],pose[1],200)
    if(!walk.things.ready)throw Error('Features not ready')
    walk.update(0,true)
    await walk.materialQA.settled()
    walk.update(0,true);walk.render()
  },pose)
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(180000)
    const errors=[]
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
    await page.route('**/conditions',r=>r.fulfill({json:{clock:JUNE,report:null}}))
    await page.addInitScript(()=>{
      let seed=138
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    })
    await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute:720})})
    const shot=async(name,player=true)=>{
      if(player)await page.evaluate(()=>walk.render())
      await page.screenshot({path:join(out,name+'.png')})
    }
    for(const name of wanted.length?wanted:Object.keys(checks)){
      const from=errors.length
      let result,failure
      try{result=await checks[name](page,shot)}catch(e){failure=e}
      writeFileSync(join(out,name+'.json'),JSON.stringify({check:name,passed:!failure,failure:failure&&String(failure),errors:errors.slice(from),result},null,1)+'\n')
      console.log('check',name,failure?'FAILED '+failure.message.slice(0,1500):'passed','console errors',errors.slice(from))
      if(failure)process.exitCode=1
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
