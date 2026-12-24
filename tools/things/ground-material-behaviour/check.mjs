// Milestone 1 and 2 acceptance checks of design/specs/ground-material-behaviour.md.
// node tools/things/ground-material-behaviour/check.mjs OUTPUT [1] [2] [3] [extra] [4] [5] [6] [weather] [cost]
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
const JUNE=Date.parse('2026-06-16T16:00:00Z'),JANUARY=Date.parse('2027-01-15T14:00:00Z')
const pins=[['dry',null,1,.9],['wet',{wetness:1},.75,.75],['dusting',{snowDepthM:.015},.65,.625],['snow',{snowDepthM:.05},.3,.35],
  ['slush',{wetness:1,snowDepthM:.05},.38,.25],['ice',{ice:1},.12,.1],['wetice',{ice:1,wetness:1},.08,.05]]
const near=(a,b,e,note)=>assert(Math.abs(a-b)<=e,note+': '+a+' is not '+b)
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
        all[name]={frames,steps:t.steps.map(s=>[+s.time.toFixed(3),s.kind,s.source,s.part,s.side]),moved:t.position,speed:t.speed}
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
  },
  async 4(page,shot){
    await arrive(page,poses.LOT)
    const r={}
    for(const [name,global] of [...pins.map(p=>p.slice(0,2)),['mixed',{wetness:.5,snowDepthM:.015,ice:.5}]]){
      await pin(page,global)
      r[name]=await page.evaluate(()=>({feel:walk.groundFeel.at(),frozen:Object.isFrozen(walk.groundFeel.at())}))
      await shot('4-'+name)
      const {tyre,foot,drag,response,ready,kind,part}=r[name].feel
      console.log(name,JSON.stringify({tyre,foot,drag,response,ready,kind,part}))
    }
    await pin(page,null)
    for(const [name,,tyre,foot] of pins){near(r[name].feel.tyre,tyre,.001,name);near(r[name].feel.foot,foot,.001,name)}
    near(r.mixed.feel.tyre,.349,.001,'mixed')
    for(const v of Object.values(r))assert(v.frozen&&v.feel.ready&&v.feel.kind==='asphalt'&&v.feel.part==='area-301')
    return r
  },
  async 5(page,shot,open){
    await open(JANUARY,540)
    await arrive(page,poses.LOT)
    await pin(page,{ice:1})
    const {feels,...now}=await page.evaluate(()=>{
      const q=walk.groundFeel,feels=[]
      for(let i=0;i<10;i++)for(let j=0;j<10;j++)feels.push(q.at({x:-20+5*i,z:-965+5*j}))
      q.view([14,34,-900],[14,8,-945],55)
      walk.update(0,true);walk.render()
      const {year,month,day,minute}=walk.waterloo.value
      return {feels,date:[year,month,day,minute],celsius:walk.environmentQA.current().celsius}
    })
    await shot('5-wide-ice',false)
    await pin(page,null)
    await page.evaluate(()=>walk.render())
    await shot('5-wide-dry',false)
    await page.evaluate(()=>walk.groundFeel.clear())
    const count=k=>feels.reduce((o,f)=>({...o,[f[k]]:(o[f[k]]??0)+1}),{})
    const result={...now,points:feels.length,kinds:count('kind'),tyres:count('tyre'),parts:count('part')}
    console.log(JSON.stringify(result))
    await open(JUNE,720)
    assert.equal(feels.length,100)
    assert.deepEqual(result.kinds,{asphalt:100})
    for(const f of feels)near(f.tyre,.12,1e-9,'tyre')
    assert.equal(result.parts['area-301'],48)
    return result
  },
  async 6(page){
    await arrive(page,poses.LOT)
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel,env=walk.environmentQA,kinds=Object.keys(q.kinds),most={}
      const sweep=(name,values,fields)=>{
        const prior={},seen=most[name]={}
        for(const v of values){
          env.replacePins('ground-feel',{global:{[name]:v}})
          for(const kind of kinds){
            q.force({kind})
            const f=q.at()
            if(Math.abs(f[name]-v)>1e-9&&!(kind==='snow'&&name==='snowDepthM'||kind===name))throw Error(kind+' '+name+' '+f[name]+' for '+v)
            for(const k of fields)if(prior[kind]){
              const d=Math.abs(f[k]-prior[kind][k])
              if(d>(seen[k]?.[0]??-1))seen[k]=[d,kind]
            }
            prior[kind]=f
          }
        }
        q.force();env.clearPins('ground-feel')
      }
      const hundred=Array.from({length:101},(_,i)=>i/100)
      sweep('wetness',hundred,['tyre','foot','soft','dust'])
      sweep('snowDepthM',hundred.map(v=>v*.05),['tyre','foot'])
      sweep('ice',hundred,['tyre','foot'])
      // Which layer each running step would play.
      await q.reset(pose,138)
      q.script([{t:0,forward:1,run:1},{t:5,forward:0}])
      const mine=q.replace('foot-layer','check-a')
      q.advance(1.5)
      const second=q.replace('foot-layer','check-b'),n=q.trace().steps.length
      mine.release();q.advance(1.5)
      const third=q.replace('foot-layer','check-b'),m=q.trace().steps.length
      mine.release();q.advance(1.5)
      const steps=q.trace().steps.map(s=>s.layer)
      third.release()
      // A refined row reaches the player's own contact, and leaves with it.
      const off=q.refine('check-wetland',5,()=>({kind:'mud',soft:1,drag:.3})),mud=q.at()
      off();const back=q.at()
      q.clear()
      return {most,second,held:steps.slice(0,n),after:steps.slice(n,m),again:steps.slice(m),mud,back:[back.kind,back.source]}
    },poses.LOT)
    console.log(JSON.stringify(r))
    const {wetness:w,snowDepthM:s}=r.most
    for(const [v,limit] of [[w.tyre,.02],[w.foot,.02],[w.soft,.04],[w.dust,.055],[s.tyre,.012]])assert(v[0]>0&&v[0]<=limit,String(v))
    assert.equal(r.second.ok,false)
    for(const [list,owner] of [[r.held,'check-a'],[r.after,'ground-material-behaviour'],[r.again,'check-b']])
      assert(list.length>=2&&list.every(l=>l===owner),owner+' '+list)
    assert.deepEqual([r.mud.kind,r.mud.source,r.mud.tyre,r.mud.drag],['mud','refined',.35,.3])
    assert.deepEqual(r.back,['asphalt','row'])
    return r
  },
  // Beyond the spec: weather with no field pinned, shelter, water, all the
  // places of milestone 1 under pins, and the two services going away.
  async weather(page,shot){
    const r={}
    r.places={}
    for(const name of Object.keys(poses)){
      await arrive(page,poses[name])
      for(const [key,global] of [['dry',null],['wet',{wetness:1}],['snow',{snowDepthM:.05}]]){
        await pin(page,global)
        const f=await page.evaluate(()=>walk.groundFeel.at())
        ;(r.places[name]??=[]).push([key,f.kind,f.wetness,f.cover,+f.tyre.toFixed(4),+f.foot.toFixed(4),+f.drag.toFixed(4),f.ready])
      }
      if(['WOOD','STEEL'].includes(name)){await pin(page,{wetness:1});await shot('weather-wet-'+name)}
      await pin(page,null)
      console.log(name,JSON.stringify(r.places[name]))
    }
    r.water=await page.evaluate(()=>{
      const {surfaces}=walk.plan.terrain,q=walk.groundFeel,found=[]
      for(const f of [q.at({x:962,y:-5.2,z:470}),q.at({x:1000,y:-5.2,z:440}),q.at({x:1020,y:-5.2,z:500}),q.at({x:1006,y:-5.2,z:520})])
        found.push([f.kind,f.source,f.wetness,f.cover,f.foot,f.ready])
      return {codes:[[962,470],[1000,440],[1020,500],[1006,520]].map(([x,z])=>surfaces.surface(x,z)),found}
    })
    console.log('water',JSON.stringify(r.water))
    r.room=await page.evaluate(async()=>{
      const l=walk.plan.layouts.find(l=>l.b.ref==='DC'&&l.b.visit),d=l.doors[0],env=walk.environmentQA
      for(const s of [1,-1]){
        if(!await walk.go(d.x+s*4*Math.sin(d.yaw),d.z+s*4*Math.cos(d.yaw),0,.18).catch(()=>false))continue
        walk.update(0,true)
        if(!walk.rooms.active)continue
        const clock=walk.clockQA.live();walk.clockQA.unpin()
        env.replacePins('sky-check',{precipitation:'rain',rateMmH:8});clock.step(60);env.refresh()
        const inside=walk.groundFeel.at()
        const {x,z}=d,outside=walk.groundFeel.at({x:x-s*6*Math.sin(d.yaw),z:z-s*6*Math.cos(d.yaw)})
        env.clearPins('sky-check');clock.step(900);env.refresh()
        return [inside,outside].map(f=>[f.kind,f.source,f.wetness,f.foot,f.ready])
      }
    })
    console.log('room',JSON.stringify(r.room))
    // Last, because the deposits it leaves take game hours to thaw.
    await arrive(page,poses.LOT)
    r.natural=await page.evaluate(()=>{
      const q=walk.groundFeel,clock=walk.clockQA.live(),rows=[]
      // A pinned time never builds up any water or snow.
      walk.clockQA.unpin()
      const read=label=>{
        const {wetness,snowDepthM,ice,tyre,foot,ready}=q.at()
        rows.push([label,...[wetness,snowDepthM,ice,tyre,foot].map(v=>+v.toFixed(4)),ready])
      }
      const wait=s=>{clock.step(s);walk.environmentQA.refresh()}
      const sky=name=>{walk.environmentQA.replacePins('sky-check',name);walk.environmentQA.refresh()}
      read('clear')
      sky({precipitation:'rain',rateMmH:8});read('rain 0 s');wait(10);read('rain 10 s');wait(30);read('rain 40 s')
      sky({precipitation:'none'});wait(60);read('dry 60 s');wait(900);read('dry 960 s')
      sky({precipitation:'snow',rateMmH:8,celsius:-5});wait(120);read('snow 120 s');wait(1200);read('snow 1320 s')
      sky({precipitation:'freezingRain',rateMmH:4,celsius:-2});wait(60);read('freezing rain 60 s');wait(120);read('freezing rain 180 s')
      walk.environmentQA.clearPins('sky-check')
      return rows
    })
    for(const row of r.natural)console.log(JSON.stringify(row))
    r.restart=await page.evaluate(async pose=>{
      walk.environmentQA.replacePins('ground-feel',{global:{wetness:1}})
      walk.groundFeel.replace('foot-layer','check')
      walk.groundFeel.refine('check',1,()=>({kind:'mud'}))
      walk.things.stop();await walk.things.restart()
      walk.freeze();await walk.go(...pose);walk.update(0,true)
      const f=walk.groundFeel.at(),again=walk.groundFeel.replace('foot-layer','check')
      if(again.ok)again.release()
      return [f.kind,f.tyre,f.wetness,f.ready,again.ok]
    },poses.LOT)
    console.log('restart',JSON.stringify(r.restart))
    const wet=r.natural.map(v=>v[1])
    assert.equal(r.natural[0][4],1);assert(wet[2]>0&&wet[2]<wet[3]);assert(wet[4]<wet[3]&&wet[5]<wet[4])
    assert(r.natural[7][2]>r.natural[6][2]&&r.natural[7][4]<.4);assert(r.natural[9][3]>r.natural[8][3]-1e-9&&r.natural[9][4]<.2)
    for(const [name,rows] of Object.entries(r.places))for(const v of rows){
      assert(v[1]===expected[name][0]&&v[7],name)
      assert.deepEqual([v[2],v[3]],{dry:[0,0],wet:[1,0],snow:[0,1]}[v[0]],name+' '+v[0])
    }
    assert(r.water.found.some(f=>f[0]==='bed'&&f[2]===1&&f[5]))
    assert.deepEqual(r.room[0],['tile','room',0,.6,true]);assert(r.room[1][2]>0)
    assert.deepEqual(r.restart,['asphalt',1,0,true,true])
    return r
  },
  // The page timer is frozen, so time batches from here.
  async cost(page){
    const r={}
    for(const name of ['LOT','WOOD','GRAVEL','STEEL']){
      await arrive(page,poses[name])
      const run=(n,whole)=>page.evaluate(([n,whole])=>{
        const {x,y,z}=walk.p
        for(let i=0;i<n;i++)whole?walk.groundFeel.at({x,y,z}):walk.plan.terrain.surfaces.contactAt(x,z,y)
      },[n,whole])
      const clock=async(n,whole)=>{const t=performance.now();await run(n,whole);return performance.now()-t}
      await run(500,true)
      const times=[]
      for(let i=0;i<7;i++)times.push((await clock(2000,true)-await clock(0,true))/2000)
      times.sort((a,b)=>a-b)
      r[name]={medianMs:+times[3].toFixed(4),worstMs:+times[6].toFixed(4)}
      console.log(name,JSON.stringify(r[name]))
    }
    return r
  }
}
async function pin(page,global){
  await page.evaluate(async global=>{
    const env=walk.environmentQA
    if(global)env.replacePins('ground-feel',{global});else env.clearPins('ground-feel')
    walk.update(0,true)
    await walk.materialQA.settled()
    walk.update(0,true)
  },global)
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
    let clock,minute
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(()=>{
      let seed=138
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    })
    const open=async(when,at)=>{
      [clock,minute]=[when,at]
      await page.addInitScript(minute=>localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute})),minute)
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
      await page.evaluate(minute=>{walk.freeze();walk.waterloo.set({sky:'Clear',minute})},minute)
    }
    await open(JUNE,720)
    const shot=async(name,player=true)=>{
      if(player)await page.evaluate(()=>walk.render())
      await page.screenshot({path:join(out,name+'.png')})
    }
    for(const name of wanted.length?wanted:Object.keys(checks)){
      const from=errors.length
      await page.evaluate(()=>{walk.groundFeel.clear();walk.environmentQA.clearPins('ground-feel')})
      let result,failure
      try{result=await checks[name](page,shot,open)}catch(e){failure=e}
      writeFileSync(join(out,name+'.json'),JSON.stringify({check:name,passed:!failure,failure:failure&&String(failure),errors:errors.slice(from),result},null,1)+'\n')
      console.log('check',name,failure?'FAILED '+failure.message.slice(0,1500):'passed','console errors',errors.slice(from))
      if(failure)process.exitCode=1
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
