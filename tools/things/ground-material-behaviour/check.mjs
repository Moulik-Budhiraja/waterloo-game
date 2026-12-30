// Milestone 1 to 8 acceptance checks of design/specs/ground-material-behaviour.md.
// node tools/things/ground-material-behaviour/check.mjs OUTPUT [1] [2] [3] [extra] [4] [5] [6] [weather] [cost] [7] [8] [9] [steps] [10] [11] [12] [ends] [same] [13] [14] [15] [model] [load] [drive] [16] [17] [18] [tyres] [19] [20] [21] [thrown] [grounds] [22] [23] [24] [25] [26] [roads] [ride]
// `same` only records how the player moves on firm dry ground. Run it here and
// on a copy without the change, then compare the two same.json files. `drive`
// does the same for a car on dry asphalt.
// CHANNEL=chromium uses Playwright's own browser where Chrome is not installed.
// Each named check writes OUTPUT/NAME.json, so a run can be resumed in parts.
import {withViewBuild} from '../../build.mjs'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {share,wav,bands} from './spectrum.mjs'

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
  },
  // Walks with the sound running, and the recordings to listen to.
  async 7(page,shot){
    const r={}
    r.audio=await listen(page)
    for(const [name,kind] of [['WOOD','wood'],['GRAVEL','gravel'],['F','grass']]){
      const w=r[name]=await page.evaluate(walked,poses[name])
      const again=await page.evaluate(walked,poses[name])
      await shot('7-'+name)
      const samples=await page.evaluate(()=>walk.groundFeel.renderWalk())
      writeFileSync(join(out,'7-'+name+'.wav'),wav(samples))
      w.bands=bands(samples,48000)
      console.log(name,JSON.stringify({phases:w.phases,steps:w.steps.map(s=>[+s.time.toFixed(3),s.frame,s.kind,s.side,s.sound,s.grains.length]),bands:w.bands,speed:w.speed}))
      assert(w.steps.length>=5&&w.steps.every(s=>s.kind===kind),kind)
      assert.deepEqual(w.steps.map(s=>s.frame),w.phases,'one step per phase change, in its frame')
      assert(w.steps.every(s=>s.sound!==null),'a sound in the frame of each step')
      for(const [i,s] of w.steps.entries())assert.notEqual(s.side,w.steps[i+1]?.side)
      assert.deepEqual(again.steps.map(s=>[s.frame,s.seed,s.grains]),w.steps.map(s=>[s.frame,s.seed,s.grains]))
      if(kind!=='wood')for(let i=1;i<w.steps.length;i++)assert(w.steps[i].grains.every((t,k)=>t!==w.steps[i-1].grains[k]))
      assert(samples.every(v=>Math.abs(v)<1))
    }
    return r
  },
  async 8(page,shot){
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138)
      q.script([{t:0,forward:1}])
      const track=[]
      for(let i=0;i<180;i++){q.advance(1/60);track.push([walk.p.x,walk.p.z])}
      q.view([-690,23,-505],[-707,15,-528],55);walk.update(0,true);walk.render()
      return {steps:q.trace().steps,track}
    },poses.SAND)
    await shot('8-wide',false)
    r.off=r.steps.map(s=>Math.min(...r.track.map(([x,z])=>Math.hypot(x-s.x,z-s.z))))
    console.log(JSON.stringify({steps:r.steps.map(s=>[+s.time.toFixed(3),s.kind,s.source,s.part]),off:r.off,from:r.track[0],to:r.track.at(-1)}))
    assert(r.steps.length>=4&&r.steps.every(s=>s.kind==='sand'));assert(r.off.every(d=>d<=.2))
    await page.evaluate(()=>walk.groundFeel.clear())
    return r
  },
  async 9(page){
    const r={}
    for(const [name,kind,pins,from,to,least] of [['wood','wood',{},0,400,.9],['gravel','gravel',{},1300,5200,.65],
      ['snow','asphalt',{snowDepthM:.05,celsius:-2},750,3000,.75]]){
      const s=await page.evaluate(o=>walk.groundFeel.renderStep(o),{kind,pins,seed:138,recording:false})
      assert.equal(s.length,48000)
      r[name]=share(s,48000,from,to);console.log(name,r[name])
      assert(r[name]>=least,name)
    }
    const quiet=await page.evaluate(()=>walk.groundFeel.renderStep({kind:'asphalt',seed:138,recording:false}))
    assert(quiet.every(v=>v===0))
    // Every kind and condition with its recorded shoe, for the ear.
    const list=[...await page.evaluate(()=>Object.keys(walk.groundFeel.kinds)).then(k=>k.map(k=>[k,k,{}])),['wet asphalt','asphalt',{wetness:1}],
      ['wet mud','mud',{wetness:1}],['snowy asphalt','asphalt',{snowDepthM:.05}],['cold snow','asphalt',{snowDepthM:.05,celsius:-12}],
      ['slush','asphalt',{snowDepthM:.05,wetness:1}],['icy asphalt','asphalt',{ice:1}]]
    r.kinds={}
    const reel=[]
    for(const [name,kind,pins] of list){
      const s=await page.evaluate(o=>walk.groundFeel.renderStep(o),{kind,pins,seed:138})
      reel.push(...s);r.kinds[name]=bands(s,48000)
      assert(s.some(v=>v)&&s.every(v=>Math.abs(v)<1),name)
    }
    writeFileSync(join(out,'9-kinds.wav'),wav(reel))
    console.log(JSON.stringify(r.kinds))
    // The sound was on in check 7. Leave a fresh page as the harness starts.
    await page.evaluate(()=>walk.sound.enable(false))
    r.off=await page.evaluate(async pose=>{
      await walk.audioQA.reset();walk.freeze()
      const q=walk.groundFeel,run=async()=>{
        await q.reset(pose,138);q.script([{t:0,forward:1}]);q.advance(3)
        const {steps}=q.trace();return steps
      }
      return {engine:!!walk.sound.engine,steps:await run(),handles:walk.sound.service.stats().handles}
    },poses.WOOD)
    r.audio=await listen(page)
    r.on=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138);q.script([{t:0,forward:1}]);q.advance(3)
      return q.trace().steps
    },poses.WOOD)
    const plain=steps=>steps.map(({sound,...s})=>({...s,celsius:0,revision:0}))
    console.log('off',r.off.engine,r.off.handles,r.off.steps.length,'on',r.on.map(s=>s.sound))
    assert.equal(r.off.engine,false);assert.equal(r.off.handles,0)
    assert(r.off.steps.length>=4&&r.off.steps.every(s=>s.sound===null)&&r.on.every(s=>s.sound!==null))
    assert.deepEqual(plain(r.off.steps),plain(r.on))
    return r
  },
  // Beyond the spec: weather, landing, a held layer, rooms, edges, two real
  // seconds of play through the mixer, and stopping and starting the item.
  async steps(page){
    const r={}
    await listen(page)
    r.weather={}
    for(const [name,global] of [['wet',{wetness:1}],['snow',{snowDepthM:.05,celsius:-8}],['slush',{wetness:1,snowDepthM:.05}],['ice',{ice:1}]]){
      await pin(page,global)
      r.weather[name]=await page.evaluate(async pose=>{
        const q=walk.groundFeel
        await q.reset(pose,138);q.script([{t:0,forward:1,run:1}]);q.advance(1.5)
        return q.trace().steps.map(s=>[s.kind,s.cover,s.slush,s.ice,s.wetness,s.celsius,s.grains.length,s.sound!==null,s.gait])
      },poses.LOT)
      console.log(name,JSON.stringify(r.weather[name].at(-1)))
      await pin(page,null)
    }
    assert.deepEqual(Object.values(r.weather).map(w=>w.at(-1)[6]),[5,18,8,3])
    assert(Object.values(r.weather).flat().every(s=>s[7]))
    r.jump=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138)
      q.script([{t:0,forward:1,run:1},{t:1,forward:1,run:1,jump:1},{t:1.1,forward:1,run:1},{t:2.5,forward:0}])
      q.advance(3.5)
      return q.trace().steps.map(s=>[+s.time.toFixed(2),s.frame,s.landing,s.weight,s.grains.length,s.sound!==null])
    },poses.GRAVEL)
    console.log('jump',JSON.stringify(r.jump))
    const landing=r.jump.filter(s=>s[2])
    assert.equal(landing.length,1);assert.equal(landing[0][4],21);assert(landing[0][5])
    assert.equal(new Set(r.jump.map(s=>s[1])).size,r.jump.length)
    r.held=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138)
      const foot=walk.sound.engine.foot,seen=[]
      walk.sound.engine.foot=function(...a){seen.push(!!a[6]);return foot.apply(this,a)}
      try{
        q.script([{t:0,forward:1,run:1}])
        const hold=q.replace('foot-layer','check');q.advance(1);const n=seen.length
        hold.release();q.advance(1)
        return [seen.slice(0,n),seen.slice(n)]
      }finally{walk.sound.engine.foot=foot}
    },poses.GRAVEL)
    console.log('held',JSON.stringify(r.held))
    assert(r.held[0].length&&r.held[0].every(v=>!v)&&r.held[1].length&&r.held[1].every(Boolean))
    // From the East Campus asphalt into the gravel, feet apart at the edge.
    r.edge=await page.evaluate(async()=>{
      const q=walk.groundFeel,found=[]
      let last
      for(let x=200;x<290;x+=.3){const f=q.at({x,z:-482});if(last&&last!=='gravel'&&f.kind==='gravel'){found.push(x);break}last=f.kind}
      await q.reset([found[0]-4,-482,-Math.PI/2,.18],138)
      q.script([{t:0,forward:1}]);q.advance(4)
      return {edge:found[0],steps:q.trace().steps.map(s=>[+s.x.toFixed(2),+s.z.toFixed(2),s.kind,s.part])}
    })
    console.log('edge',JSON.stringify(r.edge))
    assert(new Set(r.edge.steps.map(s=>s[2])).size>1&&r.edge.steps.some(s=>s[2]==='gravel'))
    // Ordinary frames, so voices start and end on the real audio clock.
    r.live=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138);q.clear()
      const a=walk.sound.service,cues=[],steps=[]
      const off=a.observe(e=>{if(e.kind==='foot'&&e.phase!=='update')cues.push([e.phase,e.key,+e.time.toFixed(3),!!e.interrupted])})
      const deaf=q.onStep('check',s=>steps.push([s.feel.kind,s.gait]))
      walk.controls.keys.add('KeyW');walk.controls.keys.add('ShiftLeft')
      const start=walk.p.elapsed
      await new Promise(done=>setTimeout(done,4000))
      walk.controls.clear()
      await new Promise(done=>setTimeout(done,1000))
      off();deaf();walk.freeze()
      return {cues,steps,elapsed:walk.p.elapsed-start,stats:a.stats(),failure:walk.sound.failure??null}
    },poses.WOOD)
    const starts=r.live.cues.filter(c=>c[0]==='start'),ends=r.live.cues.filter(c=>c[0]==='end')
    console.log('live',JSON.stringify({...r.live,cues:r.live.cues.slice(0,8)}),starts.length,ends.length)
    assert(starts.length>=4&&starts.length===r.live.steps.length&&ends.length===starts.length)
    assert(ends.every(e=>!e[3]))
    // Main-thread cost of the heaviest strikes, as samples, in batches.
    r.cost={}
    for(const [name,pins] of [['snow',{snowDepthM:.05}],['gravel',{}],['mixed',{snowDepthM:.015,wetness:.5,ice:.5}]]){
      const run=n=>page.evaluate(async([n,kind,pins])=>{for(let i=0;i<n;i++)await walk.groundFeel.renderStep({kind,pins,seed:i,recording:false})},[n,name==='gravel'?'gravel':'dirt',pins])
      const bare=()=>page.evaluate(()=>{for(let i=0;i<200;i++)Array.from(new Float32Array(48000))})
      await run(50)
      let t=performance.now();await run(200);const whole=performance.now()-t
      t=performance.now();await bare();r.cost[name]=(whole-(performance.now()-t))/200
    }
    console.log('cost ms',JSON.stringify(r.cost))
    r.restart=await page.evaluate(async pose=>{
      const old=walk.groundFeel;let heard=0
      old.onStep('check',()=>heard++)
      walk.things.stop();const gone=walk.sound.ground===undefined
      await walk.things.restart();walk.freeze()
      const q=walk.groundFeel
      await q.reset(pose,138);q.script([{t:0,forward:1}]);q.advance(2)
      return [gone,heard,!!walk.sound.ground,q.trace().steps.map(s=>s.kind)]
    },poses.GRAVEL)
    console.log('restart',JSON.stringify(r.restart))
    assert.deepEqual(r.restart.slice(0,3),[true,0,true]);assert(r.restart[3].length>=2&&r.restart[3].every(k=>k==='gravel'))
    return r
  },
  async 10(page,shot,open){
    await open(JANUARY,540)
    await arrive(page,poses.LOT)
    const r={}
    for(const [name,global,up,down,far] of [['dry',null,.3,.2,.58],['ice',{ice:1},1.5,1,2.9],['wetice',{ice:1,wetness:1},2,1.33,3.87],['snow',{snowDepthM:.05},.43,.29,.83]]){
      await pin(page,global)
      const run=script=>page.evaluate(ran,[poses.LOT,[{t:0,forward:1,run:1},{t:3,forward:0}],script])
      r[name]={...await run(6),up,down,far}
      await shot('10-'+name+'-stopped')
      // The same run stopped at the moment the keys are let go.
      await run(3.1);await shot('10-'+name)
      await pin(page,null)
      const {track,...rest}=r[name]
      console.log(name,JSON.stringify(rest))
    }
    await open(JUNE,720)
    for(const [name,v] of Object.entries(r)){
      near(v.rise,v.up,.05,name+' rise');near(v.stop,v.down,.05,name+' stop');near(v.slide,v.far,.15,name+' distance')
      assert(!v.fell&&v.top>5.799,name)
    }
    return r
  },
  async 11(page,shot){
    const r=await page.evaluate(async([sand,view])=>{
      const q=walk.groundFeel,go=async(script,seconds,each)=>{
        await q.reset(sand,138);q.script(script)
        const track=[]
        for(let i=0;i<Math.round(seconds*60);i++){each?.(i);q.advance(1/60);track.push([walk.p.x,walk.p.z,walk.p.speed,q.at()?.kind])}
        return track
      }
      const paced=await go([{t:0,forward:1}],2)
      const freed=await go([{t:0,forward:1,run:1}],2,i=>{if(i===72)q.force({kind:'concrete'})})
      q.force()
      const run=await go([{t:0,forward:1,run:1}],2)
      q.view(...view,55);walk.update(0,true);walk.render()
      return {paced,freed,run,steps:q.trace().steps.map(s=>s.kind)}
    },[poses.SAND,[[-690,23,-505],[-707,15,-528]]])
    await shot('11-wide',false)
    await page.evaluate(()=>walk.groundFeel.clear())
    const speeds=v=>v.slice(30).map(t=>t[2])
    const freed=r.freed.findIndex((t,i)=>i>=72&&t[2]>=5.8-1e-3)
    const result={run:[Math.min(...speeds(r.run)),Math.max(...speeds(r.run))],walk:[Math.min(...speeds(r.paced)),Math.max(...speeds(r.paced))],
      kinds:[...new Set(r.run.map(t=>t[3]))],before:r.freed[71][2],freedAfter:(freed-71)/60,steps:r.steps}
    console.log(JSON.stringify(result))
    assert(result.run.every(v=>Math.abs(v-4.8)<=.05));assert(result.walk.every(v=>Math.abs(v-1.93)<=.01))
    near(result.before,4.8,.05,'before');assert(freed>0&&result.freedAfter<=.3);assert.deepEqual(result.kinds,['sand'])
    return {...result,track:r}
  },
  async 12(page,shot){
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel,{city,p}=walk,{service}=city.perception,out={reach:{}},probe=service.probe
      let heard
      const follow=()=>{
        service.probe=function(o,e,...rest){heard=e.sound;return probe.call(this,o,e,...rest)}
        try{city.perception.following({id:-1,x:p.x,y:p.y,z:p.z+4,a:0})}finally{service.probe=probe}
        return [heard.kind,heard.R??null]
      }
      for(const kind of ['gravel','sand','carpet','asphalt']){
        await q.reset(pose,138);q.force({kind})
        const none=follow()
        q.script([{t:0,forward:1,run:1}])
        while(!q.trace().steps.some(s=>s.gait==='run'))q.advance(1/60)
        out.reach[kind]=[none,follow()]
      }
      // Running on ice, one jump at 1 s.
      await q.reset(pose,138);q.force({kind:'ice'})
      q.script([{t:0,forward:1,run:1},{t:1,forward:1,run:1,jump:1},{t:1.02,forward:1,run:1}])
      out.jump=[]
      for(let i=0;i<150;i++){
        q.advance(1/60)
        const c=q.controller.coated
        out.jump.push([p.grounded,c?[c.owner,c.acceleration]:null,follow()[1]])
      }
      out.landings=q.trace().steps.filter(s=>s.landing).length
      // A second owner slips the player on ice, on every new contact.
      await q.reset(pose,138);q.force({kind:'ice'})
      const c=q.controller,send=c.coating,parts=new Set()
      let n=0,key='',mine=[]
      const slip=({part,revision})=>send.call(c,{owner:'ice-and-snow-footing',token:'check/'+n++,id:'check',session:c.session,generation:c.generation,
        step:c.readMotion().step,part,revision,acceleration:1,traction:.1,cap:9})
      const off=c.onMotion(e=>{
        const on=e.after.history,now=on.part+'/'+on.revision
        parts.add(now);if(now!==key){key=now;slip(on)}
      })
      q.advance(.1)
      c.coating=r=>{mine.push([r.part,r.acceleration]);return send.call(c,r)}
      out.owners=[]
      try{
        q.script([{t:0,forward:1,run:1}])
        for(let i=0;i<120;i++){q.advance(1/60);out.owners.push(c.coated?.owner??null)}
      }finally{off();delete c.coating}
      Object.assign(out,{parts:[...parts],mine,slow:p.speed})
      return out
    },poses.LOT)
    console.log(JSON.stringify({...r,jump:undefined,owners:[...new Set(r.owners)]}))
    const at=(k,i)=>r.reach[k][i]
    for(const [k,R] of [['gravel',18],['sand',6],['carpet',4.8],['asphalt',12]]){
      assert.equal(at(k,0)[1],null,k);assert.equal(at(k,1)[0],'run');near(at(k,1)[1],R,1e-9,k)
    }
    const air=r.jump.filter(v=>!v[0]),down=r.jump.slice(r.jump.findLastIndex(v=>!v[0])+1)
    console.log('air',air.length,JSON.stringify(air[0]),'down',JSON.stringify(down.slice(0,3)))
    assert(air.length>20&&air.every(v=>v[1]===null&&v[2]===null));assert.equal(r.landings,1)
    // On the frame of a new contact the coating is queued for the next solve.
    r.queued=down.filter(v=>!v[1]).length
    assert(down.length>10&&down.every((v,i)=>v[1]?v[1][0]==='ground-material-behaviour'&&v[1][1]===.2:i===down.length-1||down[i+1][1]))
    near(down[0][2],12*.9,1e-9,'landing reach')
    assert(r.owners.every(o=>o==='ice-and-snow-footing'));near(r.slow,5.8*2/3,.12,'their response alone')
    assert.deepEqual(r.mine,[])
    return r
  },
  // Beyond the spec: the ways off a surface in ordinary play.
  async ends(page,shot,open){
    const r={}
    const helpers=()=>{
      window.key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
      window.state=()=>{const c=walk.groundFeel.controller.coated;return {coated:c?[c.owner,+c.acceleration.toFixed(3),c.cap]:null,carry:walk.city.stepCarry?.()??null}}
    }
    await page.evaluate(helpers)
    // Over the edge of the sand court with the run key held.
    r.edge=await page.evaluate(async([x,z,yaw])=>{
      const q=walk.groundFeel,{p}=walk
      await q.reset([x,z,yaw,.18],138);q.script([{t:0,forward:1,run:1}])
      const rows=[]
      for(let i=0;i<600;i++){q.advance(1/60);rows.push([q.at()?.kind??null,+p.speed.toFixed(4),state().carry,p.x,p.z])}
      return rows
    },poses.SAND)
    const from=r.edge.findIndex((v,i)=>i>30&&v[0]&&v[0]!=='sand'),full=r.edge.findIndex((v,i)=>i>=from&&v[1]>=5.799)
    console.log('edge',from,full,JSON.stringify(r.edge.slice(from-2,from+8)))
    // Snow that the game's own weather laid, then a door opened with E.
    await arrive(page,poses.LOT)
    r.snow=await page.evaluate(()=>{
      const env=walk.environmentQA,clock=walk.clockQA.live()
      walk.clockQA.unpin()
      env.replacePins('sky-check',{precipitation:'snow',rateMmH:8,celsius:-5});env.refresh();clock.step(1320);env.refresh()
      const {snowDepthM,wetness,response}=walk.groundFeel.at()
      return {snowDepthM,wetness,response}
    })
    console.log('snow',JSON.stringify(r.snow))
    r.door=await page.evaluate(async()=>{
      const q=walk.groundFeel,{p}=walk,tried=[]
      for(const l of walk.plan.layouts.filter(l=>l.b.visit&&l.b.ref==='MC')){
        // Start beyond the canopy, where the snow really lies.
        for(const [i,d] of l.doors.slice(0,3).entries())for(const s of [1,-1])for(const far of [14,11,8,6]){
          const x=d.x+s*far*Math.sin(d.yaw),z=d.z+s*far*Math.cos(d.yaw)
          try{await q.reset([x,z,d.yaw+(s>0?0:Math.PI),.18],138)}catch{continue}
          q.advance(.1)
          if(walk.rooms.active||!state().coated)continue
          q.script([{t:0,forward:1}])
          const rows=[]
          for(let n=0;n<900&&!(rows.length>90&&rows.at(-60)[0]);n++){
            q.advance(1/60)
            if(n%40===30&&Math.hypot(p.x-d.x,p.z-d.z)<3.5){key('KeyE',true);key('KeyE',false)}
            const {coated,carry}=state()
            rows.push([walk.rooms.active?.l.b.ref??null,coated,carry,+p.speed.toFixed(3)])
          }
          tried.push([l.b.ref,i,s,far,!!walk.rooms.active])
          if(walk.rooms.active)return {tried,rows}
        }
      }
      return {tried}
    })
    await shot('ends-door')
    const inside=r.door.rows?.findIndex(v=>v[0])??-1
    console.log('door',JSON.stringify(r.door.tried),inside,JSON.stringify(r.door.rows?.slice(Math.max(0,inside-2),inside+4)))
    await open(JUNE,720)
    await page.evaluate(helpers)
    // Beside a parked car on pinned snow, in and out again.
    await pin(page,{snowDepthM:.05})
    r.car=await page.evaluate(async pose=>{
      const q=walk.groundFeel,{p,city}=walk,{drive}=city,rows=[]
      await q.reset(pose,138);q.script([{t:0,forward:1,run:1},{t:1,forward:0}]);q.advance(2)
      rows.push(['before',state()])
      const cars=[]
      for(let x=-80;x<80;x+=8)for(let z=-1010;z<-890;z+=8)for(const c of drive.map.at(x,z)??[])if(c.parking&&!cars.includes(c))cars.push(c)
      cars.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))
      for(const c of cars.slice(0,12)){
        const x=c.x-1.7*Math.cos(c.a),z=c.z+1.7*Math.sin(c.a)
        try{await q.reset([x,z,c.a-Math.PI/2,.18],138)}catch{continue}
        q.advance(.5)
        rows.push(['beside',state(),drive.nearby(p,c)===c])
        if(drive.nearby(p,c)!==c)continue
        // What E runs at a car door, then the answer that rents the car.
        city.vehicle(c)
        const answer=[...document.querySelectorAll('#phonePanel button')].find(b=>/keys/i.test(b.textContent))
        answer?.click();q.advance(.1)
        rows.push(['rented',!!drive.car,answer?.textContent??null])
        // The driving code's own call, where the shop side says no.
        if(!drive.car)rows.push(['entered',drive.enter(c,p,city.cam)])
        if(!drive.car)continue
        q.advance(1/60);rows.push(['inside',state()]);q.advance(1);rows.push(['inside 1 s',state(),!!drive.car])
        city.leave();if(drive.car)drive.park(p,city.cam);q.advance(.2);rows.push(['out',state(),!!drive.car])
        return rows
      }
      return rows
    },poses.LOT)
    for(const v of r.car)console.log('car',JSON.stringify(v))
    // The item stops under a player who stands on snow, and starts again.
    r.stop=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138);q.script([{t:0,forward:1}]);q.advance(1)
      const c=q.controller,on=state()
      walk.things.stop()
      const off=[c.coated??null,walk.city.stepCarry===undefined]
      await walk.things.restart()
      walk.environmentQA.replacePins('ground-feel',{global:{snowDepthM:.05}})
      const n=walk.groundFeel
      await n.reset(pose,138);n.script([{t:0,forward:1}]);n.advance(1)
      return {on,off,again:state()}
    },poses.LOT)
    console.log('stop',JSON.stringify(r.stop))
    await pin(page,null)
    assert(from>0&&full-from<=12,'edge '+from+' '+full)
    assert(inside>0,'no door opened')
    assert(r.door.rows.slice(0,inside-1).some(v=>v[1]?.[1]<.8))
    assert(r.door.rows.slice(inside+1).every(v=>v[1]===null))
    assert(r.door.rows.slice(inside).every(v=>v[2]===null||v[2]===1))
    const row=k=>r.car.find(v=>v[0]===k)
    assert.deepEqual(row('before')[1].coated?.slice(0,2),['ground-material-behaviour',.7]);near(row('before')[1].carry,1.1,1e-9,'carry')
    for(const k of ['inside','inside 1 s'])assert.deepEqual(row(k)[1],{coated:null,carry:null},k)
    assert(row('inside 1 s')[2]&&!row('out')[2]);assert.equal(row('out')[1].coated?.[1],.7)
    assert.equal(r.stop.on.coated[1],.7);assert.deepEqual(r.stop.off,[null,true]);assert.equal(r.stop.again.coated[1],.7)
    return r
  },
  async same(page){
    const r=await page.evaluate(async poses=>{
      const q=walk.groundFeel,{p}=walk,all={}
      const script=[{t:0,forward:1},{t:1,forward:1,run:1},{t:2,forward:1,run:1,jump:1},{t:2.05,forward:1,run:1},{t:3.2,forward:0},{t:3.7,forward:1,right:1,run:1},
        {t:4.2,forward:-1,run:1},{t:4.7,right:-1},{t:5.1,forward:0,jump:1},{t:6,forward:1,run:1},{t:6.4,forward:0}]
      for(const name of ['LOT','PAVERS','GRAVEL','WOOD','F']){
        await q.reset(poses[name],138);q.script(script)
        const x=p.x,z=p.z,rows=[]
        for(let i=0;i<450;i++){q.advance(1/60);rows.push([p.x,p.y,p.z,p.vx,p.vy,p.vz,p.speed,p.heading,p.phase,+p.grounded])}
        all[name]={from:[x,z],rows,steps:q.trace().steps.map(s=>[s.frame,s.kind,s.seed])}
      }
      return all
    },poses)
    for(const [k,v] of Object.entries(r))console.log(k,v.steps.length,JSON.stringify(v.rows.at(-1)))
    return r
  },
  async 13(page,shot,open){
    await open(JANUARY,540)
    const r={}
    for(const [name,global,far] of [['dry',null,11.6],['snow',{snowDepthM:.05},24.3],['ice',{ice:1},60.7]]){
      await lab(page,global)
      r[name]=await page.evaluate(brake,[0,0,1500])
      await shot('13-'+name+'-stopped')
      await lab(page,global);await page.evaluate(brake,[0,0,60]);await shot('13-'+name+'-sliding')
      r[name].far=far
      console.log(name,JSON.stringify({...r[name],track:undefined}))
    }
    await pin(page,null);await page.evaluate(()=>walk.bodyLab.clear())
    await open(JUNE,720)
    near(r.dry.distance,11.6,.3,'dry')
    for(const k of ['snow','ice']){
      near(r[k].distance,r[k].far,r[k].far*.06,k)
      assert.deepEqual(r[k].events.map(e=>e.phase+e.wheel).sort(),[0,1,2,3].flatMap(i=>['skid-end'+i,'skid-start'+i]).sort(),k)
    }
    return r
  },
  async 14(page,shot,open){
    await open(JANUARY,540)
    const r={}
    for(const [name,global] of [['ice',{ice:1}],['dry',null]]){
      await lab(page,global)
      r[name]=await page.evaluate(brake,[0,1,name==='ice'?240:96])
      if(name==='ice'){
        await page.evaluate(()=>{walk.groundFeel.view([14,34,-900],[14,8,-945],55);walk.update(0,true);walk.render()})
        await shot('14-wide',false)
        await page.evaluate(()=>{walk.groundFeel.clear();walk.freeze()})
        await shot('14-player')
      }
      console.log(name,JSON.stringify({...r[name],track:undefined}))
    }
    await pin(page,null);await page.evaluate(()=>walk.bodyLab.clear())
    await open(JUNE,720)
    assert(Math.abs(r.ice.turned)<15,'ice '+r.ice.turned);assert(Math.abs(r.dry.turned)>Math.abs(r.ice.turned))
    assert(r.ice.at[0]<60&&r.ice.at[2]>-970&&r.ice.at[2]<-900)
    return r
  },
  async 15(page,shot){
    await arrive(page,poses.LOT)
    const r={rolls:{}}
    for(const [kind,far,time] of [['asphalt',3.07,.88],['gravel',4.72,1.36],['ice',25.6,7.4]]){
      const s=r.rolls[kind]=await page.evaluate(kind=>walk.groundFeel.roller({kind,speed:6.94,locked:'rear',seed:138}),kind)
      console.log(kind,JSON.stringify(s))
      near(s.distance,far,far*.03,kind);near(s.time,time,time*.03,kind)
      assert.deepEqual(s.events.map(e=>e.phase),['skid-start','skid-end'])
    }
    await arrive(page,poses.GRAVEL)
    r.real=await page.evaluate(()=>walk.groundFeel.roller())
    console.log('gravel lot',JSON.stringify(r.real))
    near(r.real.distance,4.72,4.72*.03,'gravel lot');assert(r.real.events.every(e=>e.kind==='gravel'))
    await lab(page,null)
    r.split=await page.evaluate(()=>{
      const q=walk.groundFeel,l=walk.bodyLab,{origin}=l
      const release=q.refine('check',5,({z})=>({kind:z<origin[2]?'asphalt':'ice'}))
      const placed=l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:5})
      if(!placed.ok)throw Error(placed.reason)
      const seen=[]
      for(let i=0;i<30;i++){l.advance(1/120,120);seen.push(q.wheels(l.handle('sedan')).map(w=>[w.feel?.kind,w.grip]))}
      release()
      return seen
    })
    console.log('split',JSON.stringify(r.split[0]))
    // Facing east, the left wheels are the northern ones.
    assert(r.split.every(s=>JSON.stringify(s)===JSON.stringify([['asphalt',1],['ice',.12],['asphalt',1],['ice',.12]])))
    r.balls={}
    for(const kind of ['wood','sand','asphalt']){
      await lab(page,null)
      r.balls[kind]=await page.evaluate(kind=>{
        const q=walk.groundFeel,l=walk.bodyLab,[x,y,z]=l.origin
        q.force({kind})
        const floor=()=>[walk.plan.floor(x+2,z),walk.phys.height(x+2,z)],before=floor()
        const material=l.service.ray([x+2,y+.5,z],[x+2,y-.5,z],{owner:'world'})[0]?.material
        const placed=l.place({id:'ball',position:[2,1.11,0],mass:.43,material:'rubber',parts:[{id:'ball',shape:{kind:'sphere',radius:.11}}]})
        if(!placed.ok)throw Error(placed.reason)
        const track=[]
        for(let i=0;i<180;i++){l.advance(1/120,120);const s=l.service.read(l.handle('ball'));track.push([s.position[1],s.velocity[1]])}
        const hit=track.findIndex(t=>t[1]>0),low=Math.min(...track.map(t=>t[0]))
        q.force()
        return {material,hit,low:low-y,ground:before,moved:floor().some((v,i)=>v!==before[i]),
          rebound:hit<0?0:Math.max(...track.slice(hit).map(t=>t[0]))-low}
      },kind)
      await shot('15-ball-'+kind)
      console.log('ball',kind,JSON.stringify(r.balls[kind]))
    }
    await page.evaluate(()=>walk.bodyLab.clear())
    near(r.balls.wood.rebound,.09,.03,'wood');assert(r.balls.sand.rebound<.04)
    for(const [k,b] of Object.entries(r.balls))assert(b.material==='ground-'+k&&!b.moved,k)
    return r
  },
  // A stand-in for vehicle-handling-physics: it decides all four forces and
  // reads the ground here. Ours must not be multiplied in a second time.
  async model(page){
    await lab(page,{snowDepthM:.05})
    const r=await page.evaluate(()=>{
      const q=walk.groundFeel,l=walk.bodyLab,{cars}=l.service,events=[]
      const placed=l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89})
      if(!placed.ok)throw Error(placed.reason)
      const h=l.handle('sedan'),car=walk.city.drive.car
      l.cars.input(0,0,true);l.advance(1/120,120)
      let on=true,refused=0,supplied=0
      const release=q.handling('vehicle-handling-physics',{read:v=>v===h&&on?{wheels:[0,1,2,3].map(()=>({slip:2,locked:true}))}:null})
      const off=q.onTyre('check',e=>events.push([e.phase,e.wheel,+e.slip.toFixed(2),+e.slipSpeed.toFixed(2),e.feel.kind]))
      // Springs on a level lot. Without them the nose would dive to the ground.
      const spin=(q,v,s=1)=>{
        const [x,y,z,w]=[q[0]*s,q[1]*s,q[2]*s,q[3]],[a,b,c]=v,t=[2*(y*c-z*b),2*(z*a-x*c),2*(x*b-y*a)]
        return [a+w*t[0]+y*t[2]-z*t[1],b+w*t[1]+z*t[0]-x*t[2],c+w*t[2]+x*t[1]-y*t[0]]
      }
      const start=l.service.read(h)
      const legs=cars.wheels(car).map(w=>({...w,floor:w.point[1],squash:w.compression,
        arm:spin(start.orientation,w.point.map((p,i)=>p-start.position[i]),-1)}))
      if(legs.length!==4)throw Error('Expected four wheels on the ground')
      const stop=l.service.beforeStep(()=>{
        if(!on)return
        const s=l.service.read(h),v=s.velocity,speed=Math.hypot(v[0],v[2])
        const samples=[null,null,null,null],rate=s.mass*9.81/4/.2
        for(const w of legs){
          const point=spin(s.orientation,w.arm).map((p,i)=>p+s.position[i]),squash=Math.min(.4,w.compression+w.floor-point[1])
          const load=Math.max(0,rate*squash+1.4*Math.sqrt(rate*s.mass/4)*(squash-w.squash)*120)
          w.squash=squash;point[1]=w.floor
          if(squash<0)continue
          const mu=q.at({x:point[0],y:point[1],z:point[2]}).tyre,pull=speed>.05?-mu*load/speed:0
          samples[w.index]={body:w.body,part:w.part,point,normal:[0,1,0],compression:squash,force:[pull*v[0],load,pull*v[2]]}
        }
        const answer=cars.supplyWheels(h,samples)
        if(answer.ok)supplied++;else refused++
      })
      const from=l.service.read(h).position,track=[]
      let steps=0
      while(steps<900&&walk.city.drive.car&&Math.hypot(...l.service.read(h).velocity)>.1){l.advance(1/120,120);steps++;track.push(q.rolling(h).map(f=>f?.tyre??null))}
      const to=l.service.read(h).position
      on=false;stop();release();l.advance(.5,120);off()
      return {distance:Math.hypot(to[0]-from[0],to[2]-from[2]),steps,supplied,refused,events,rolling:track.at(-1),after:q.wheels(h).map(w=>w.grip)}
    })
    await pin(page,null);await page.evaluate(()=>walk.bodyLab.clear())
    console.log(JSON.stringify(r))
    // Once: 32.8 m at the stand-in's friction of 1. Twice would be 109 m.
    near(r.distance,13.89**2/(2*.3*9.81),2,'distance');assert.equal(r.refused,0)
    assert.equal(r.events.filter(e=>e[0]==='skid-start').length,4);assert.equal(r.events.filter(e=>e[0]==='skid-end').length,4)
    assert(r.events.filter(e=>e[0]==='skid-start').every(e=>e[2]===2&&e[3]>12))
    assert(r.after.every(g=>Math.abs(g-.3)<1e-6))
    return r
  },
  // What the wheels cost, with our part taken out of every other group.
  async load(page){
    const r={}
    const groups=async()=>{
      const run=on=>page.evaluate(on=>{
        const {phys}=walk
        window.link??=phys.ground
        phys.ground=on?window.link:undefined
        for(let i=0;i<30;i++)walk.update(1/60)
        phys.ground=window.link
      },on)
      const times={on:[],off:[]}
      for(let i=0;i<41;i++){const k=i%2?'on':'off',t=performance.now();await run(i%2===1);if(i)times[k].push((performance.now()-t)/30)}
      const pick=(v,s)=>+v.toSorted((a,b)=>a-b)[Math.floor(v.length*s)].toFixed(3)
      return Object.fromEntries(Object.entries(times).map(([k,v])=>[k,{median:pick(v,.5),p95:pick(v,.95)}]))
    }
    await lab(page,null)
    r.empty=await groups()
    await page.evaluate(()=>{
      const l=walk.bodyLab
      walk.groundFeel.force({kind:'gravel'});l.traceSteps(false)
      if(!l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:8}).ok)throw Error('placement')
      l.cars.input(.6,1)
    })
    r.circling=await groups()
    await page.evaluate(()=>{walk.groundFeel.force();walk.bodyLab.clear()})
    // The live city beside Columbia Street, dry and then under snow.
    for(const [name,global] of [['live',null],['snowy',{snowDepthM:.05}]]){
      await arrive(page,poses.LOT);await pin(page,global)
      r[name]=await page.evaluate(()=>{
        const {phys}=walk,ours=phys.ground,cars=new Set(),wheels=[],s=phys.bodies,hits=[]
        let calls=0
        const off=s.on('impact',e=>{if(e.a.owner==='cars'&&e.b?.owner==='cars')hits.push(+e.closing.toFixed(2))})
        const faults=s.on('fault',e=>hits.push(e.reason))
        let ms=0,step=0
        const slow=[]
        const timed=fn=>(...v)=>{const t=performance.now();try{return fn(...v)}finally{const d=performance.now()-t;ms+=d;step+=d}}
        const settle=timed(ours.settle),treads=timed(ours.treads)
        phys.ground={get version(){return ours.version},material:timed(ours.material),rolled:timed(ours.rolled),publish:timed(ours.publish),
          settle(){settle();slow.push([+step.toFixed(1),slow.length]);step=0},treads(h,w){calls++;cars.add(h.id);return treads(h,w)}}
        const start=s.tick
        for(let i=0;i<1800;i++)walk.update(1/60)
        phys.ground=ours;off();faults()
        const n=s.tick-start
        return {cars:cars.size,perStep:calls/n,msPerStep:ms/n,slowest:slow.toSorted((a,b)=>b[0]-a[0]).slice(0,6),hits,traffic:walk.traffic?.cars.length??null}
      })
      r[name].time=await groups()
      console.log(name,JSON.stringify(r[name]))
    }
    await pin(page,null)
    console.log(JSON.stringify(r))
    return r
  },
  async drive(page,shot,open){
    await open(JUNE,720)
    const r={}
    for(const [name,family,speed,script] of [
      ['sedan',0,0,[[0,1,0],[3,0,0,1],[5,1,.5],[7,1,-.6],[8.5,0,0,1],[10.5,-1,0],[12,0,0]]],
      ['wagon',1,8.33,[[0,.6,.4],[1.5,.3,-.4],[3,0,0,1]]],
      ['stop',0,13.89,[[0,0,0,1]]]]){
      await lab(page,null)
      r[name]=await page.evaluate(([family,speed,script])=>{
        const l=walk.bodyLab,rows=[]
        const placed=l.place({id:'car',car:'player',family,position:[4,0,0],yaw:-1.5708,speed})
        if(!placed.ok)throw Error(placed.reason)
        const end=script.at(-1)[0]+(script.length>2?2:3)
        for(let i=0;i<end*60;i++){
          const [,forward,right,stop=0]=script.findLast(c=>c[0]<=i/60+1e-9)
          l.cars.input(forward,right,!!stop);l.advance(1/60)
          const {position,velocity,orientation,spin}=l.service.read(l.handle('car'))
          rows.push([...position,...velocity,...orientation,...spin])
        }
        return rows
      },[family,speed,script])
      await shot('drive-'+name)
      const rows=r[name],top=Math.max(...rows.map(v=>Math.hypot(v[3],v[5])))
      console.log(name,rows.length,'top',top.toFixed(3),'last',JSON.stringify(rows.at(-1).slice(0,3)))
    }
    await page.evaluate(()=>walk.bodyLab.clear())
    return r
  },
  // The tread of the player's own car, live in the mixer and as a recording.
  async 16(page,shot){
    const r={audio:await listen(page),live:{}}
    const order=[['asphalt',731,0],['concrete',900,0],['pavers',650,50],['gravel',520,60],['bed',520,60],['stoneDust',600,60],['dirt',420,20],
      ['litter',420,20],['mud',300,30],['grass',350,10],['turf',350,10],['sand',300,10],['wood',480,60],['steel',1100,0],['tile',700,0],
      ['carpet',700,0],['snow',380,40],['slush',1500,0],['ice',600,0]]
    const ride=([kind])=>({...(kind==='slush'?{kind:'asphalt',pins:{wetness:1,snowDepthM:.05}}:{kind}),speed:10,slip:0,seconds:1})
    await lab(page,null)
    r.placed=await page.evaluate(()=>{
      const placed=walk.bodyLab.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:0})
      walk.bodyLab.cars.input(0,0,true)
      return placed.ok
    })
    for(const row of order){
      const v=r.live[row[0]]=await page.evaluate(async ride=>{
        const e=walk.sound.engine,wait=async until=>{while(e.ctx.currentTime<until)await new Promise(d=>setTimeout(d,4))}
        walk.groundFeel.driveTyres(ride)
        hear()
        const from=e.ctx.currentTime
        await wait(from+.085)
        const at=e.ctx.currentTime-from
        return {at,...e.own.voice.read(),motor:e.own.traction.gain.value}
      },ride(row))
      near(v.low,row[1],row[1]*1e-4,row[0]+' live');assert.equal(v.motor,0)
    }
    await shot('16-player')
    await page.evaluate(()=>{walk.groundFeel.driveTyres();walk.bodyLab.clear()})
    const {samples,...sheet}=await page.evaluate(list=>walk.groundFeel.tyreLayer(list),order.map(ride))
    // The recording comes before the level of the car, at most .198 at speed.
    // The mixer starts to press down at .8.
    r.peak=samples.reduce((a,v)=>Math.max(a,Math.abs(v)),0)
    writeFileSync(join(out,'16-tread.wav'),wav(samples.map(v=>v/r.peak)))
    console.log('peak',r.peak);assert(r.peak*.198<.8)
    r.kinds=Object.fromEntries(order.map(([name,low,grit],i)=>{
      // Stones already on their way still land just after a change of ground.
      const from=i?sheet.ends[i-1]:0,count=late=>sheet.grains.filter(([t])=>t>=from+late&&t<from+1).length
      const part=samples.slice(Math.round((from+.1)*48000),Math.round((from+1)*48000))
      return [name,{low:sheet.read[i].map(v=>v.low),grains:count(.1),second:count(0),...bands(part,48000)}]
    }))
    for(const [name,low,grit] of order){
      const k=r.kinds[name];console.log(name,JSON.stringify(k))
      for(const v of k.low)near(v,low,low*1e-4,name);near(k.grains,grit*.9,3,name+' grains')
      if(name==='pavers'||name==='gravel')near(k.second,grit,3,name+' second')
    }
    // Wet and sliding, for the record and for the pitch of each skid.
    const more=[['wet asphalt',{kind:'asphalt',pins:{wetness:1},speed:14}],...['asphalt','pavers','wood','gravel','grass','sand'].map(kind=>['skid '+kind,{kind,slip:3}]),
      ['skid snow',{kind:'asphalt',pins:{snowDepthM:.05},slip:3}],['skid ice',{kind:'asphalt',pins:{ice:1},slip:3}]]
    const second=await page.evaluate(list=>walk.groundFeel.tyreLayer(list),more.map(m=>m[1]))
    writeFileSync(join(out,'16-wet-and-skids.wav'),wav(second.samples.map(v=>v/2)))
    r.more=Object.fromEntries(more.map(([name],i)=>[name,bands(second.samples.slice(48000*i+4800,48000*(i+1)),48000)]))
    for(const [k,v] of Object.entries(r.more))console.log(k,JSON.stringify(v))
    near(second.read[0][1].hiss,.8,1e-4,'hiss')
    const db=k=>r.more[k].db,dry=r.kinds.asphalt.db
    assert(r.more['wet asphalt'].shares.slice(5).reduce((a,b)=>a+b)>.4)
    assert(db('skid asphalt')>dry+3&&db('skid ice')<db('skid asphalt')-3)
    return r
  },
  async 17(page,shot){
    const r={audio:await listen(page)}
    for(const [name,global] of [['dry',null],['wet',{wetness:1}]]){
      await lab(page,global)
      r[name]=await page.evaluate(async()=>{
        const l=walk.bodyLab,e=walk.sound.engine,rows=[]
        const placed=l.place({id:'t',car:'traffic',family:0,position:[25,0,20],yaw:0,speed:8})
        if(!placed.ok)throw Error(placed.reason)
        window.labTraffic=l.service.cars.traffic
        await paced(3,t=>{
          const u=e.cars.find(u=>u.driver>=0),d=labTraffic.visible[0]
          if(u)rows.push({t,...u.voice.read(),motor:u.motor.frequency.value,speed:d.velocity,x:d.x,z:d.z,kinds:walk.groundFeel.rolling(l.handle('t')).map(f=>f?.kind??null)})
        })
        const u=e.cars.find(u=>u.driver>=0)
        await new Promise(d=>setTimeout(d,900))
        const active=walk.sound.service.activeCues().filter(c=>c.bus==='vehicles').map(c=>[c.kind,c.key,c.gain])
        walk.groundFeel.view([14,34,-900],[14,8,-945],55);walk.update(0,true);walk.render()
        return {rows,motor:u.motor.frequency.value,end:u.voice.read(),active}
      })
      await shot('17-'+name,false)
      await page.evaluate(()=>{window.labTraffic=undefined;walk.groundFeel.clear();walk.freeze();walk.bodyLab.clear()})
      const {rows,...rest}=r[name]
      console.log(name,rows.length,JSON.stringify({first:rows[0],last:rows.at(-1),...rest}))
    }
    await pin(page,null)
    const {dry,wet}=r
    for(const run of [dry,wet])assert(run.rows.length>60&&run.active.length)
    for(const v of dry.rows)assert.equal(v.hiss,0)
    const settled=wet.rows.filter(v=>v.t>1)
    for(const v of settled)near(v.hiss,.8*(8/14)**2,.02,'wet hiss at '+v.t)
    near(wet.motor,dry.motor,.5,'motor')
    return r
  },
  async 18(page,shot){
    const r={audio:await listen(page)}
    const start=async global=>{
      await lab(page,global)
      await page.evaluate(()=>{
        const l=walk.bodyLab,e=walk.sound.engine,a=walk.sound.service,log=window.skidLog={tyre:[],cues:[],gains:[],captions:[]}
        const placed=l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89})
        if(!placed.ok)throw Error(placed.reason)
        const h=l.handle('sedan'),off=[
          walk.groundFeel.onTyre('check',v=>v.vehicle===h&&log.tyre.push([v.phase,v.wheel,e.ctx.currentTime,v.feel.kind])),
          a.observe(c=>c.phase!=='update'&&c.bus==='vehicles'&&log.cues.push([c.kind,c.phase,c.time,c.key,!!c.interrupted]))]
        log.stop=()=>off.forEach(f=>f())
        l.cars.input(0,0,true)
      })
    }
    const finish=()=>page.evaluate(()=>{const {stop,...log}=skidLog;stop();walk.bodyLab.clear();return log})
    // A whole stop on ice, paced by the audio clock.
    await start({ice:1})
    await page.evaluate(()=>paced(1.5,()=>skidLog.gains.push([walk.sound.engine.ctx.currentTime,walk.sound.engine.own?.skid?.read()?.gain??0])))
    await shot('18-ice-sliding')
    r.caption=await page.evaluate(()=>[...document.querySelectorAll('#cc-band')].map(n=>n.textContent))
    await page.evaluate(()=>paced(9,()=>skidLog.gains.push([walk.sound.engine.ctx.currentTime,walk.sound.engine.own?.skid?.read()?.gain??0])))
    r.stop=await finish()
    const cue=(log,phase)=>log.cues.filter(c=>c[0]==='skid'&&c[1]===phase)
    const {gains,...log}=r.stop
    console.log('stop',JSON.stringify(log),'gain',Math.max(...gains.map(g=>g[1])),'caption',r.caption)
    // The road loop leaves with its family and comes back with it.
    await start({ice:1})
    r.held=await page.evaluate(async()=>{
      const a=walk.sound.service,on=()=>a.activeCues().filter(c=>c.bus==='vehicles').map(c=>c.kind).sort(),seen=[]
      await paced(.7);seen.push(on())
      const release=a.replace('road');await paced(.2);seen.push(on())
      release();await paced(.2);seen.push(on())
      const layer=walk.groundFeel.replace('tyre-layer','check');await paced(.2);seen.push(on())
      layer.release();await paced(.2);seen.push(on())
      return seen
    })
    console.log('held',JSON.stringify(r.held));await finish()
    // Out of the car in the middle of a skid.
    await start({ice:1})
    r.leave=await page.evaluate(async()=>{
      await paced(.7)
      const e=walk.sound.engine,at=e.ctx.currentTime,before=skidLog.cues.length
      walk.city.leave(true);const left=!walk.city.drive.car
      await paced(.3)
      return {left,at,after:skidLog.cues.slice(before).map(c=>[c[0],c[1],c[2]-at]),active:walk.sound.service.activeCues().filter(c=>c.bus==='vehicles').length}
    })
    console.log('leave',JSON.stringify(r.leave));await finish()
    // Muted and back again during a skid: nothing is saved up.
    await start({ice:1})
    r.mute=await page.evaluate(async()=>{
      const on=()=>walk.sound.service.activeCues().filter(c=>c.bus==='vehicles').map(c=>c.kind).sort(),seen=[]
      await paced(.5);seen.push(on());walk.sound.enable(false);seen.push(on())
      for(let i=0;i<30;i++){hear();walk.bodyLab.advance(1/60)}
      seen.push(on(),walk.sound.service.stats().dropped)
      walk.sound.enable(true)
      while(walk.sound.engine.ctx.state!=='running')await new Promise(d=>setTimeout(d,4))
      await paced(.3);seen.push(on())
      return seen
    })
    console.log('mute',JSON.stringify(r.mute));await finish()
    await pin(page,null)
    const starts=log.tyre.filter(e=>e[0]==='skid-start'),ends=log.tyre.filter(e=>e[0]==='skid-end')
    assert.equal(starts.length,4);assert.equal(ends.length,4)
    assert.equal(cue(log,'start').length,1);assert.equal(cue(log,'end').length,1)
    r.delay={start:cue(log,'start')[0][2]-starts[0][2],end:cue(log,'end')[0][2]-ends.at(-1)[2]}
    console.log('delay',JSON.stringify(r.delay))
    assert(r.delay.start>=-.01&&r.delay.start<.1,'start');assert(r.delay.end<=.1,'end')
    near(Math.max(...gains.map(g=>g[1])),.5,.001,'half as loud on ice')
    assert.deepEqual(r.held,[['road','skid'],[],['road','skid'],[],['road','skid']])
    assert(r.leave.left&&r.leave.active===0&&r.leave.after.length===2&&r.leave.after.every(c=>c[1]==='end'&&c[2]<=.1))
    assert.deepEqual([r.mute[0],r.mute[1],r.mute[2],r.mute[4]],[['road','skid'],[],[],['road','skid']])
    return r
  },
  // Material thrown from the feet. `fresh` is what left in that very frame.
  async 19(page,shot){
    const r={}
    for(const [name,global] of [['dry',null],['wet',{wetness:1}]]){
      await pin(page,global)
      await page.evaluate(async pose=>{await walk.groundFeel.reset(pose,138);walk.groundFeel.script([{t:0,forward:1,run:1},{t:2,forward:0}])},poses.GRAVEL)
      const until=await page.evaluate(toStep,3)
      r[name]={third:until,later:{}}
      await shot('19-'+name+'-0.0')
      await closeUp(page,shot,'19-'+name+'-close-0.0')
      let at=0
      for(const t of [.1,.3,.8]){
        r[name].later[t]=await page.evaluate(([n,born])=>{walk.groundFeel.advance(n);return walk.groundFeel.flying().filter(f=>Math.abs(f.born-born)<1e-9)},[t-at,until.born])
        at=t
        await shot('19-'+name+'-'+t)
        await closeUp(page,shot,'19-'+name+'-close-'+t)
      }
      await page.evaluate(()=>walk.groundFeel.advance(2.5))
      r[name].end=await page.evaluate(()=>walk.groundFeel.flying().length)
      const count=l=>l.reduce((o,f)=>({...o,[f.from+(f.puff?'*':'')]:(o[f.from+(f.puff?'*':'')]??0)+1}),{})
      r[name].counts={contact:count(until.fresh),...Object.fromEntries(Object.entries(r[name].later).map(([t,l])=>[t,count(l)]))}
      console.log(name,JSON.stringify(r[name].counts),'left at the end',r[name].end,JSON.stringify(until.step))
    }
    await pin(page,null)
    assert.deepEqual(r.dry.counts.contact,{grit:4,'dust*':1});assert.deepEqual(r.dry.counts['0.8'],{'dust*':1})
    assert(r.dry.later['0.8'][0].opacity>0)
    assert.deepEqual(r.wet.counts.contact,{grit:4,drops:6});assert.deepEqual(r.wet.counts['0.3'],{grit:4});assert.deepEqual(r.wet.counts['0.8'],{})
    for(const n of ['dry','wet']){
      const {step,fresh,back}=r[n].third
      assert.equal(r[n].end,0)
      // The drawn ankle is 0.35 m ahead of the point the step is read at.
      for(const f of fresh){
        const behind=(f.x-step.x)*back[0]+(f.z-step.z)*back[1]+.35
        assert(behind>.05&&behind<.15&&Math.hypot(f.x-step.x,f.z-step.z)<.3,'behind the planted foot '+behind)
      }
    }
    return r
  },
  async 20(page,shot,open){
    await open(JANUARY,540)
    await pin(page,{snowDepthM:.05,celsius:-8})
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138);q.script([{t:0,forward:1,run:1},{t:2,forward:0}])
      const steps=[],frames=[]
      let top=0
      for(let i=0;i<180;i++){
        const n=q.trace().steps.length;q.advance(1/60)
        const fresh=q.flying().filter(f=>f.age<1e-9),hit=q.trace().steps.slice(n)[0]
        if(hit)steps.push({t:hit.time,at:[hit.x,hit.y,hit.z],kind:hit.kind,cover:hit.cover,celsius:hit.celsius,fresh})
        else if(fresh.length)frames.push([i,fresh.length])
        for(const f of q.flying())if(!f.puff)top=Math.max(top,f.y-f.floor)
      }
      return {steps,frames,top}
    },poses.F)
    // The same run once more, stopped just after the fourth lift.
    for(const [name,after] of [['0.00',0],['0.10',.1],['0.20',.1]]){
      if(!after)await page.evaluate(async pose=>{await walk.groundFeel.reset(pose,138);walk.groundFeel.script([{t:0,forward:1,run:1},{t:2,forward:0}])},poses.F).then(()=>page.evaluate(toStep,4))
      // Snow leaves the foot of the step before.
      if(!after)await page.evaluate(()=>{const {x,y,z}=walk.groundFeel.trace().steps[2];Object.assign(window.footfall,{x,y,z})})
      else await page.evaluate(t=>walk.groundFeel.advance(t),after)
      await page.evaluate(()=>{walk.groundFeel.view([600,8,185],[588,-2,170],55);walk.render()})
      await shot('20-wide-'+name,false)
      await closeUp(page,shot,'20-close-'+name)
      await shot('20-player-'+name,false)
    }
    await open(JUNE,720)
    r.lifts=r.steps.slice(1).map((s,i)=>({n:s.fresh.filter(f=>!f.puff).length,puffs:s.fresh.filter(f=>f.puff).length,
      from:[...new Set(s.fresh.map(f=>f.from))],off:Math.max(...s.fresh.map(f=>Math.hypot(f.x-r.steps[i].at[0],f.z-r.steps[i].at[2])))}))
    console.log(JSON.stringify({steps:r.steps.length,first:r.steps[0].fresh.length,lifts:r.lifts,frames:r.frames,top:r.top}))
    assert.equal(r.steps[0].fresh.length,0);assert.deepEqual(r.frames,[])
    assert(r.lifts.length>=5&&r.lifts.every(l=>l.n===5&&l.puffs===1&&l.from.join()==='powder'&&l.off<.3))
    assert(r.top<.35)
    return r
  },
  async 21(page,shot){
    const r={}
    const ran=async(pose,global,seconds=2)=>{
      await pin(page,global)
      return page.evaluate(async([pose,seconds])=>{
        const q=walk.groundFeel,steps=[]
        await q.reset(pose,138);q.script([{t:0,forward:1,run:1},{t:seconds,forward:0}])
        let low=Infinity,most=0,stray=0
        for(let i=0;i<60*seconds+90;i++){
          const n=q.trace().steps.length;q.advance(1/60)
          const all=q.flying(),fresh=all.filter(f=>f.age<1e-9),hit=q.trace().steps.length>n
          if(hit)steps.push(fresh.reduce((o,f)=>({...o,[f.from]:(o[f.from]??0)+1}),{kind:q.trace().steps[n].kind}))
          else stray+=fresh.length
          most=Math.max(most,all.length)
          for(const f of all)low=Math.min(low,f.y-(f.puff?0:f.size/2))
        }
        return {steps,low,most,stray,kinds:[...new Set(q.trace().steps.map(s=>s.kind))]}
      },[pose,seconds])
    }
    r.wood=await ran(poses.WOOD,null);r.woodWet=await ran(poses.WOOD,{wetness:1})
    r.dirtWet=await ran(poses.DIRT,{wetness:1})
    for(const [name,pose] of [['wood-wet',poses.WOOD],['dirt-wet',poses.DIRT]]){
      await page.evaluate(async pose=>{await walk.groundFeel.reset(pose,138);walk.groundFeel.script([{t:0,forward:1,run:1},{t:2,forward:0}])},pose)
      await page.evaluate(toStep,3);await page.evaluate(()=>walk.groundFeel.advance(.1))
      await shot('21-'+name);await closeUp(page,shot,'21-'+name+'-close')
    }
    await pin(page,null)
    r.restart=await page.evaluate(async pose=>{
      let q=walk.groundFeel
      await q.reset(pose,138);q.script([{t:0,forward:1,run:1}]);q.advance(1)
      const before=q.flying().length,old=q,drawn=()=>{const a=[];walk.scene.traverse(o=>{if(['Specks','Puffs'].includes(o.name))a.push(o.geometry.instanceCount)});return a}
      const during=drawn()
      walk.things.stop();const gone=[old.flying().length,drawn()]
      await walk.things.restart();q=walk.groundFeel
      const after=[q.flying().length,drawn()]
      await q.reset(pose,138);q.script([{t:0,forward:1,run:1},{t:1.5,forward:0}])
      const steps=[]
      for(let i=0;i<120;i++){const n=q.trace().steps.length;q.advance(1/60);if(q.trace().steps.length>n)steps.push(q.flying().filter(f=>f.age<1e-9).length)}
      return {before,during,gone,after,steps}
    },poses.GRAVEL)
    console.log(JSON.stringify(r))
    assert(r.wood.steps.length>=5&&r.wood.steps.every(s=>Object.keys(s).length===1)&&r.wood.most===0&&r.wood.kinds.join()==='wood')
    assert(r.woodWet.steps.length>=5&&r.woodWet.steps.every(s=>s.drops===6&&Object.keys(s).length===2))
    assert(r.woodWet.low>=-4.56,'below the deck '+r.woodWet.low)
    // The path bends, so a straight run may set one foot on the litter beside it.
    const onPath=r.dirtWet.steps.filter(s=>s.kind==='dirt')
    assert(onPath.length>=4&&onPath.every(s=>[2,3].includes(s.clods)&&s.drops===6))
    assert(r.wood.stray+r.woodWet.stray+r.dirtWet.stray===0)
    assert(r.restart.before>0);assert.deepEqual(r.restart.gone,[0,[]]);assert.deepEqual(r.restart.after,[0,[0,0]])
    assert(r.restart.steps.length>=4&&r.restart.steps.every(n=>n===5))
    return r
  },
  // Beyond the spec: walking pace, travel, a jump, a held layer, a refused
  // room, a held clock, night, and what the two draws cost.
  async thrown(page,shot){
    const r={}
    r.walk=await page.evaluate(async pose=>{
      const q=walk.groundFeel;await q.reset(pose,138);q.script([{t:0,forward:1}]);return 0
    },poses.GRAVEL)
    await page.evaluate(toStep,3);await page.evaluate(()=>walk.groundFeel.advance(.05))
    await shot('thrown-walk');await closeUp(page,shot,'thrown-walk-close')
    r.travel=await page.evaluate(async poses=>{
      const q=walk.groundFeel;await q.reset(poses.GRAVEL,138);q.script([{t:0,forward:1,run:1}]);q.advance(1)
      const before=q.flying().length;await walk.go(...poses.LOT);q.advance(1/60);return [before,q.flying().length]
    },poses)
    r.held=await page.evaluate(async pose=>{
      const q=walk.groundFeel;await q.reset(pose,138);q.script([{t:0,forward:1,run:1}])
      const hold=q.replace('foot-throws','check');q.advance(1);const a=q.flying().length
      hold.release();q.advance(1);const b=q.flying().length
      walk.update(0);walk.update(0);const c=q.flying();walk.update(0);return [a,b,JSON.stringify(c)===JSON.stringify(q.flying())]
    },poses.GRAVEL)
    await pin(page,{snowDepthM:.05})
    r.jump=await page.evaluate(async pose=>{
      const q=walk.groundFeel;await q.reset(pose,138)
      q.script([{t:0,forward:1,run:1},{t:1,forward:1,run:1,jump:1},{t:1.1,forward:1,run:1},{t:2,forward:0}])
      const seen=[]
      for(let i=0;i<150;i++){const n=q.trace().steps.length;q.advance(1/60);const f=q.flying().filter(f=>f.age<1e-9).length,s=q.trace().steps[n];if(f||s)seen.push([i,f,s?(s.landing?'landing':'step'):walk.p.grounded?'?':'air'])}
      return seen
    },poses.LOT)
    await pin(page,null)
    r.info=await page.evaluate(async pose=>{
      const q=walk.groundFeel,{info}=walk.renderer;await q.reset(pose,138);q.script([{t:0,forward:1,run:1}])
      const group=walk.scene.getObjectByName('Thrown from the ground'),read=on=>{
        group.visible=on;const auto=info.autoReset;info.autoReset=false;info.reset();walk.render();info.autoReset=auto
        return {calls:info.render.calls,triangles:info.render.triangles,textures:info.memory.textures,geometries:info.memory.geometries,programs:info.programs.length}
      }
      walk.render();const idle=[read(true),read(false),read(true)]
      q.advance(1.5);read(true)
      const live=[read(true),read(false),read(true)],n=q.flying().length
      return {idle,live,n}
    },poses.GRAVEL)
    for(const [k,v] of Object.entries(r))console.log(k,JSON.stringify(v))
    assert(r.travel[0]>0&&r.travel[1]===0);assert(r.held[0]===0&&r.held[1]>0&&r.held[2])
    assert(r.travel[0]>0);assert(r.jump.some(s=>s[2]==='air'&&s[1]===6)&&r.jump.filter(s=>s[2]==='landing').every(s=>s[1]===0)&&!r.jump.some(s=>s[2]==='?'))
    const [on,off]=r.info.live;assert(on.calls-off.calls<=2&&on.triangles-off.triangles<=1280);assert.equal(on.triangles-off.triangles,2*r.info.n)
    assert.equal(r.info.idle[0].calls,r.info.idle[1].calls)
    return r
  },
  // Where the drawn shoes are when a step is counted, along the way the player
  // faces, so material can leave from under them.
  async shoes(page){
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel,all={}
      for(const run of [0,1]){
        await q.reset(pose,138);q.script([{t:0,forward:1,run}])
        const rows=[]
        for(let i=0;i<180;i++){
          const n=q.trace().steps.length;q.advance(1/60)
          const s=q.trace().steps[n]
          if(!s)continue
          walk.avatar.group.updateWorldMatrix(true,true)
          const h=walk.p.heading,row={side:s.side,run:s.run,speed:walk.p.speed}
          for(const [k,b] of Object.entries(walk.avatar.bones))if(/foot|toe/i.test(k)){
            const e=b.matrixWorld.elements,x=e[12]-walk.p.x,z=e[14]-walk.p.z
            row[k]=[-(x*Math.sin(h)+z*Math.cos(h)),x*Math.cos(h)-z*Math.sin(h),e[13]-walk.p.y].map(v=>+v.toFixed(3))
          }
          rows.push(row)
        }
        all[run]=rows
      }
      return all
    },poses.LOT)
    for(const rows of Object.values(r))for(const row of rows)console.log(JSON.stringify(row))
    return r
  },
  // A close look at every ground in four conditions, beside its own surface.
  async grounds(page,shot){
    const r={}
    for(const [name,global,list] of [['dry',null,['SAND','DIRT','F','GRAVEL']],['wet',{wetness:1},['LOT','SAND','F']],
      ['slush',{wetness:1,snowDepthM:.05},['LOT']],['snow',{snowDepthM:.05,celsius:-8},['LOT']]]){
      for(const place of list){
        await pin(page,global)
        await page.evaluate(async pose=>{await walk.groundFeel.reset(pose,138);walk.groundFeel.script([{t:0,forward:1,run:1},{t:2,forward:0}])},poses[place])
        await page.evaluate(toStep,4);await page.evaluate(()=>walk.groundFeel.advance(.1))
        r[place+name]=await page.evaluate(()=>walk.groundFeel.flying().map(f=>[f.from,f.puff,+f.size.toFixed(3)]))
        await shot('grounds-'+place+'-'+name);await closeUp(page,shot,'grounds-'+place+'-'+name+'-close')
      }
    }
    await pin(page,null)
    return r
  },
  // Beyond the spec: live traffic through the mixer, its cost, and stopping
  // and starting the item while cars are heard.
  async tyres(page){
    const r={audio:await listen(page)}
    for(const [name,global] of [['dry',null],['snow',{snowDepthM:.05}]]){
      await arrive(page,poses.LOT)
      // Beside a road where at least two cars are passing now.
      const place=await page.evaluate(async()=>{
        const {traffic}=walk,moving=traffic.visible.filter(d=>d.velocity>5)
        const busy=d=>moving.filter(o=>Math.hypot(o.x-d.x,o.z-d.z)<30).length
        for(const d of moving.sort((a,b)=>busy(b)-busy(a)).slice(0,20))for(const side of [7,-7,10,-10]){
          const x=d.x+15*d.rx-side*d.rz,z=d.z+15*d.rz+side*d.rx
          if(await walk.go(x,z,Math.atan2(-(d.x-x),-(d.z-z)),.18).catch(()=>false))return [walk.p.x,walk.p.z,walk.chase.yaw,.18]
        }
      })
      assert(place,'no place beside traffic');console.log(name,'at',JSON.stringify(place))
      await arrive(page,place);await pin(page,global)
      r[name]=await page.evaluate(async()=>{
        const e=walk.sound.engine,a=walk.sound.service,seen={},most={cars:0,voices:0},skids=[]
        const off=a.observe(c=>c.kind==='skid'&&c.phase!=='update'&&skids.push([c.phase,+c.time.toFixed(2)]))
        const tyres=[],deaf=walk.groundFeel.onTyre('check',e=>{
          if(Math.hypot(e.point.x-walk.p.x,e.point.z-walk.p.z)<41)tyres.push([+walk.p.elapsed.toFixed(2),e.phase,e.wheel,+e.speed.toFixed(1),+e.slip.toFixed(1),+e.point.x.toFixed(),+e.point.z.toFixed()])
        })
        await paced(10,()=>{
          for(const u of e.cars)if(u.driver>=0){const k=Math.round(u.voice.read().low);seen[k]=(seen[k]??0)+1}
          most.cars=Math.max(most.cars,e.cars.filter(u=>u.driver>=0).length);most.voices=Math.max(most.voices,a.stats().sounding)
        },true)
        off();deaf()
        return {seen,most,skids,tyres,stats:a.stats(),grains:e.cars.map(u=>u.voice.read().grains)}
      })
      const cars=()=>page.evaluate(n=>{
        const {engine:e,tyres}=walk.sound,road=e.road
        // The same frame with the road part left out of every other group.
        const run=on=>{e.road=on?road:()=>{};for(let i=0;i<n;i++)walk.update(1/60)}
        window.runRoad=run;return !!tyres
      },30)
      await cars()
      const times={on:[],off:[]}
      for(let i=0;i<41;i++){const on=!!(i%2),t=performance.now();await page.evaluate(on=>runRoad(on),on);if(i)times[on?'on':'off'].push((performance.now()-t)/30)}
      await page.evaluate(()=>runRoad(true))
      const middle=v=>+v.toSorted((a,b)=>a-b)[v.length>>1].toFixed(3)
      r[name].cost={with:middle(times.on),without:middle(times.off)}
      console.log(name,JSON.stringify(r[name]))
      assert(r[name].most.cars>0&&r[name].most.cars<=4)
    }
    await pin(page,null)
    r.restart=await page.evaluate(async()=>{
      const e=walk.sound.engine
      walk.things.stop();const gone=walk.sound.tyres===undefined
      await walk.things.restart();walk.freeze()
      return [gone,!!walk.sound.tyres]
    })
    console.log('restart',JSON.stringify(r.restart));assert.deepEqual(r.restart,[true,true])
    return r
  },
  // The drawn part of check 25 is here. The sweep of the map is sweep.mjs.
  async 22(page,shot){
    await lab(page,null)
    const r=await page.evaluate(slideOn,['gravel','asphalt',.5,2.6])
    for(const at of [.2,.4,.6]){
      await lab(page,null)
      await page.evaluate(slideOn,['gravel','asphalt',.5,at])
      await shot('22-player-'+at)
      await page.evaluate(()=>{walk.groundFeel.view([4,11,-928],[-6,8,-952],55);walk.update(0);walk.render()})
      await shot('22-side-'+at,false)
    }
    await page.evaluate(()=>{walk.groundFeel.clear();walk.bodyLab.clear()})
    const by=(from,puff)=>r.launched.filter(l=>l.from===from&&l.puff===puff)
    const on=r.launched.filter(l=>l.t<=.5+1e-9),after=r.launched.filter(l=>l.t>.5+1e-9),last=Math.max(...after.map(l=>l.t))
    r.summary={wheels:[0,1,2,3].map(i=>({grit:by('grit',false).filter(l=>l.wheel===i).length,dust:by('dust',true).filter(l=>l.wheel===i).length})),
      before:on.length,tenths:[0,1,2,3].map(k=>after.filter(l=>l.t>.5+k*.05+1e-6&&l.t<=.55+k*.05+1e-6).length),lastThrow:last,gone:r.gone,most:r.most,kinds:[...new Set(r.launched.map(l=>l.from+(l.puff?'*':'')))]}
    console.log(JSON.stringify(r.summary))
    assert(r.summary.wheels.every(w=>w.grit>5)&&r.summary.wheels.slice(0,2).every(w=>!w.dust)&&r.summary.wheels.slice(2).every(w=>w.dust>=2))
    assert.deepEqual(r.summary.kinds.sort(),['dust*','grit'])
    assert(after.length>0&&last<=.5+.2+2/60&&r.summary.tenths[0]>=r.summary.tenths[3])
    const puff=Math.max(...by('dust',true).map(l=>l.t));near(r.gone,puff+1.2,.034,'last puff gone')
    return r
  },
  async 23(page,shot){
    const r={}
    for(const [name,global] of [['wet',{wetness:1}],['slush',{wetness:1,snowDepthM:.05}]]){
      await lab(page,global)
      r[name]=await page.evaluate(slideOn,[null,null,9,3])
      for(const at of [.4,.8]){
        await lab(page,global)
        await page.evaluate(slideOn,[null,null,9,at])
        await shot('23-'+name+'-player-'+at)
        await page.evaluate(()=>{walk.groundFeel.view([14,34,-900],[14,8,-945],55);walk.update(0);walk.render()})
        await shot('23-'+name+'-wide-'+at,false)
        await page.evaluate(()=>{walk.groundFeel.view([4,11,-928],[-6,8,-952],55);walk.update(0);walk.render()})
        await shot('23-'+name+'-side-'+at,false)
      }
      const {launched,most,top,ahead}=r[name]
      r[name].summary={thrown:launched.reduce((o,l)=>{const k=l.from+(l.puff?'*':'');o[k]=(o[k]??0)+1;return o},{}),most,top,ahead}
      console.log(name,JSON.stringify(r[name].summary))
    }
    await pin(page,null);await page.evaluate(()=>{walk.groundFeel.clear();walk.bodyLab.clear()})
    assert.deepEqual(Object.keys(r.wet.summary.thrown).sort(),['drops','mist*']);assert.deepEqual(Object.keys(r.slush.summary.thrown),['slush'])
    for(const k of ['wet','slush']){assert(r[k].top<1.3&&r[k].top>.2,k+' rises '+r[k].top);assert(r[k].ahead<.5,k+' ahead '+r[k].ahead)}
    return r
  },
  async 24(page,shot){
    await lab(page,null)
    await page.evaluate(slideOn,['gravel',null,9,.4])
    const r=await page.evaluate(()=>{
      const q=walk.groundFeel
      q.view([14,10,-860],[14,8,-945],55);walk.update(0)
      const read=pixels=>{
        q.detail(pixels);walk.render()
        const from=walk.renderer.domElement,c=document.createElement('canvas');c.width=from.width;c.height=from.height
        const g=c.getContext('2d');g.drawImage(from,0,0);return g.getImageData(0,0,c.width,c.height).data
      }
      read(.15)
      const group=walk.scene.getObjectByName('Thrown from the ground')
      const ruled=read(.15),again=read(.15),every=read(0)
      group.visible=false;const none=read(.15);group.visible=true
      const most=(a,b)=>{let m=0,n=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d)n++;m=Math.max(m,d)}return {most:m,channels:n}}
      const eye=[14,10,-860],all=q.flying(),wide=all.filter(f=>!f.puff).map(f=>f.size*600/(2*Math.tan(27.5*Math.PI/180)*Math.hypot(f.x-eye[0],f.y-eye[1],f.z-eye[2])))
      q.detail()
      return {size:[walk.renderer.domElement.width,walk.renderer.domElement.height],rule:most(ruled,every),repeat:most(ruled,again),dust:most(ruled,none),
        specks:wide.length,puffs:all.length-wide.length,widest:Math.max(...wide),drawn:wide.filter(w=>w>=.15).length}
    })
    for(const [name,p] of [['ruled',.15],['every',0]]){await page.evaluate(p=>{walk.groundFeel.detail(p);walk.render()},p);await shot('24-'+name,false)}
    await page.evaluate(()=>{walk.groundFeel.clear();walk.bodyLab.clear()})
    console.log(JSON.stringify(r))
    assert(r.specks>40&&r.puffs>3&&r.rule.most<=6)
    return r
  },
  async 25(page,shot){
    const r=await page.evaluate(async pose=>{
      const q=walk.groundFeel
      await q.reset(pose,138)
      const one=q.emit({vehicles:1,kind:'gravel',q:1,seconds:2})
      await q.reset(pose,138);q.script([{t:0,forward:-1,run:1},{t:2,forward:0}])
      const steps=[],off=q.onStep('check',s=>steps.push(walk.p.elapsed))
      const six=q.emit({vehicles:6,kind:'gravel',q:1,seconds:2});off()
      return {one,six,steps,feet:q.trace().steps.map(s=>s.kind)}
    },poses.LOT)
    r.stepGrit=await page.evaluate(async pose=>{
      const q=walk.groundFeel,own=[]
      await q.reset(pose,138);q.script([{t:0,forward:-1,run:1}])
      const off=q.onStep('check',()=>{const now=walk.p.elapsed;queueMicrotask(()=>own.push(q.flying().filter(f=>f.lane==='feet'&&f.born===now&&f.from==='grit').length))})
      // The same six, a tick at a time, so each step can be looked at.
      for(let i=0;i<8;i++){q.emit({vehicles:6,kind:'gravel',q:1,seconds:.25});await 0}
      off();return own
    },poses.LOT)
    await page.evaluate(()=>{walk.groundFeel.view([-8,17,-938],[-8,8,-956],55);walk.groundFeel.emit({vehicles:6,kind:'gravel',q:1,seconds:.5});walk.render()})
    await shot('25-six',false);await page.evaluate(()=>walk.groundFeel.clear())
    console.log(JSON.stringify(r))
    assert(r.six.most.specks<=512&&r.six.most.puffs<=128);assert.deepEqual(r.six.busy,[6])
    for(const t of r.six.thrown){near(t.grit,320*4/6,6,'grit');near(t.dust,48*4/6,3,'dust')}
    near(r.one.thrown[0].grit,320,6);assert(r.stepGrit.length>=4&&r.stepGrit.every(n=>n===4))
    return r
  },
  // Also runs on a copy without this milestone, for the difference.
  async 26(page){
    const r={}
    const groups=setup=>page.evaluate(async([setup,pose])=>{
      const l=walk.bodyLab,q=walk.groundFeel,all=[],means=[]
      for(let g=0;g<21;g++){
        if(setup!=='rest'||!g){
          q.clear();await l.reset(pose,138);walk.phys.vehicles.grid.cells.clear();l.traceSteps(false)
          if(setup!=='empty')l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:setup==='slide'?13.89:0})
          if(setup==='slide'){q.force({kind:'gravel'});l.cars.input(0,0,true)}
          for(let i=0;i<(setup==='rest'?120:3);i++)walk.update(1/60)
        }
        // This browser's timer steps by 0.1 ms, so each group is also timed whole.
        const from=realNow()
        for(let i=0;i<30;i++){const t=realNow();walk.update(1/60);const d=realNow()-t;if(g)all.push(d)}
        if(g)means.push((realNow()-from)/30)
      }
      all.sort((a,b)=>a-b);means.sort((a,b)=>a-b)
      return {n:all.length,group:+((means[9]+means[10])/2).toFixed(4),median:+all[all.length>>1].toFixed(4),p95:+all[Math.floor(all.length*.95)].toFixed(4)}
    },[setup,poses.LOT])
    for(let k=0;k<2;k++)for(const setup of ['empty','rest','slide']){(r[setup]??=[]).push(await groups(setup));console.log(setup,JSON.stringify(r[setup].at(-1)))}
    r.draw=await page.evaluate(async([pose,lot])=>{
      const l=walk.bodyLab,q=walk.groundFeel,{info}=walk.renderer
      l.clear();q.clear()
      const read=()=>{const auto=info.autoReset;info.autoReset=false;info.reset();walk.render();info.autoReset=auto
        return {calls:info.render.calls,triangles:info.render.triangles,textures:info.memory.textures,geometries:info.memory.geometries}}
      await q.reset(pose,138);read();const idle=read()
      q.script([{t:0,forward:1,run:1}]);q.advance(1.5);read();const run=read(),out={idle,run}
      const group=walk.scene.getObjectByName('Thrown from the ground')
      group.visible=false;out.runWithout=read();group.visible=true
      q.clear();await l.reset(lot,138);l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89});q.force({kind:'gravel'});l.cars.input(0,0,true)
      l.advance(.6);read();out.slide=read();out.flying=q.flying().length;group.visible=false;out.slideWithout=read();group.visible=true
      q.clear();l.clear()
      return out
    },[poses.GRAVEL,poses.LOT])
    console.log(JSON.stringify(r.draw))
    // Ten seconds at a time with collections before each reading, first with
    // nobody moving and then, where it exists, with six emitters at full rate.
    const heap=await page.context().newCDPSession(page)
    const used=async()=>{for(let i=0;i<3;i++)await heap.send('HeapProfiler.collectGarbage');return +((await heap.send('Runtime.getHeapUsage')).usedSize/1048576).toFixed(2)}
    r.memory={}
    for(const name of ['still',...await page.evaluate(()=>walk.groundFeel.emit?['spray']:[])]){
      await page.evaluate(pose=>walk.groundFeel.reset(pose,138),poses.LOT)
      r.memory[name]=[]
      for(let i=0;i<5;i++){
        await page.evaluate(name=>{const q=walk.groundFeel;if(name==='spray')q.emit({vehicles:6,kind:'gravel',q:1,seconds:10});else q.advance(10);walk.render()},name)
        r.memory[name].push([await used(),...await page.evaluate(()=>[walk.renderer.info.memory.geometries,walk.renderer.info.memory.textures])])
      }
      console.log('memory',name,JSON.stringify(r.memory[name]))
    }
    await page.evaluate(()=>walk.groundFeel.clear())
    return r
  },
  // Beyond the spec: what the driver sees at a cruise and under braking on
  // every kind of ground, from the ordinary camera.
  async roads(page,shot){
    const r={}
    for(const [name,kind,global] of [['gravel','gravel',null],['sand','sand',null],['dirt','dirt',null],['grass','grass',null],['wet',null,{wetness:1}],
      ['mud','mud',{wetness:1}],['snow',null,{snowDepthM:.05}],['slush',null,{wetness:1,snowDepthM:.05}],['dry',null,null]]){
      for(const drive of ['cruise','brake']){
        await lab(page,global)
        r[name+drive]=await page.evaluate(([kind,drive])=>{
          const l=walk.bodyLab,q=walk.groundFeel
          if(kind)q.force({kind})
          l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89})
          l.cars.input(drive==='brake'?0:.6,0,drive==='brake')
          l.advance(drive==='brake'?.55:1.3);walk.render()
          return q.flying().reduce((o,f)=>{const k=f.from+(f.puff?'*':'');o[k]=(o[k]??0)+1;return o},{})
        },[kind,drive])
        await shot('roads-'+name+'-'+drive)
        // The same camera, turned as the driver turns it with the mouse.
        await page.evaluate(()=>{const {chase,bodyLab:l}=walk;chase.yaw=.1;l.advance(1/60);walk.render()})
        await shot('roads-'+name+'-'+drive+'-turned')
      }
      console.log(name,JSON.stringify(r[name+'cruise']),JSON.stringify(r[name+'brake']))
    }
    await pin(page,null);await page.evaluate(()=>{walk.groundFeel.clear();walk.bodyLab.clear()})
    return r
  },
  // Beyond the spec: live traffic on a wet road, the travel rule, the holder,
  // a held clock and stopping the item with material in the air.
  async ride(page,shot){
    const r={}
    await arrive(page,poses.LOT)
    await page.evaluate(()=>walk.bodyLab.clear())
    const place=await page.evaluate(async()=>{
      const moving=walk.traffic.visible.filter(d=>d.velocity>7),busy=d=>moving.filter(o=>Math.hypot(o.x-d.x,o.z-d.z)<40).length
      for(const d of moving.sort((a,b)=>busy(b)-busy(a)).slice(0,20))for(const side of [7,-7,10,-10]){
        const x=d.x+15*d.rx-side*d.rz,z=d.z+15*d.rz+side*d.rx
        if(await walk.go(x,z,Math.atan2(-(d.x-x),-(d.z-z)),.18).catch(()=>false))return [walk.p.x,walk.p.z,walk.chase.yaw,.18]
      }
    })
    assert(place,'no place beside traffic')
    await arrive(page,place);await pin(page,{wetness:1})
    r.traffic=await page.evaluate(()=>{
      const q=walk.groundFeel,n=[],flying=[]
      for(let i=0;i<360;i++){walk.update(1/60);n.push(q.emitting());flying.push(q.flying().length)}
      const mid=v=>v.toSorted((a,b)=>a-b)
      return {emitting:[mid(n)[0],mid(n)[180],mid(n)[359]],flying:[mid(flying)[0],mid(flying)[180],mid(flying)[359]]}
    })
    for(let i=0;i<3;i++){await page.evaluate(()=>{for(let i=0;i<40;i++)walk.update(1/60);walk.render()});await shot('ride-traffic-'+i)}
    console.log(JSON.stringify(r.traffic))
    await lab(page,{wetness:1})
    r.rules=await page.evaluate(async poses=>{
      const l=walk.bodyLab,q=walk.groundFeel,out={}
      const hold=q.replace('tyre-throws','check')
      l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89});l.cars.input(.6,0,false)
      l.advance(.5);out.held=q.flying().length;hold.release();l.advance(.5);out.free=q.flying().length
      const a=JSON.stringify(q.flying());walk.update(0);out.still=a===JSON.stringify(q.flying())
      l.clear();await walk.go(...poses.GRAVEL);walk.update(1/60);out.travelled=q.flying().length
      return out
    },poses)
    await lab(page,{wetness:1})
    r.restart=await page.evaluate(async()=>{
      const l=walk.bodyLab,q=walk.groundFeel
      l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89});l.advance(.5)
      const before=q.flying().length;l.clear();walk.things.stop();const gone=q.flying().length
      await walk.things.restart();return [before,gone,walk.groundFeel.flying().length]
    })
    console.log(JSON.stringify([r.rules,r.restart]))
    await page.evaluate(()=>walk.freeze());await pin(page,null)
    // The rider's machine as the game reports it, then the same report driven
    // across the lot at its top speed, since its stand lets it only creep.
    r.cycle=await page.evaluate(async pose=>{
      const c=walk.cycles,{phys}=walk,q=walk.groundFeel,out={before:phys.cycle()??null}
      const at=c.vehicles[1].at;await walk.go(at.x+2,at.y,0,.18);walk.update(0,true)
      c.active=1;c.mounted=true;c.speed=1;out.mounted=phys.cycle();c.mounted=false;c.active=-1;c.speed=0
      const real=phys.cycle
      await q.reset(pose,138);walk.environmentQA.replacePins('ground-feel',{global:{wetness:1}});walk.update(0,true)
      let x=pose[0]+4
      phys.cycle=()=>({x,z:pose[1]-4,yaw:-Math.PI/2,speed:10,half:.745})
      const thrown={}
      for(let i=0;i<120;i++){x+=10/60;q.advance(1/60);for(const f of q.flying())if(f.age<1e-9)thrown[f.from+(f.puff?'*':'')]=(thrown[f.from+(f.puff?'*':'')]??0)+1}
      phys.cycle=real;q.clear();return {...out,thrown}
    },poses.LOT)
    console.log('cycle',JSON.stringify(r.cycle));await pin(page,null)
    // Two tyres at q 0.18 for 2 s: 29 drops, and 4 clouds from the rear one.
    near(r.cycle.thrown.drops,28.8,4,'cycle drops');near(r.cycle.thrown['mist*'],4.3,2,'cycle mist');assert(r.cycle.before===null&&r.cycle.mounted?.half===.745)
    assert(r.traffic.emitting[2]>0&&r.rules.held===0&&r.rules.free>5&&r.rules.still&&r.rules.travelled===0);assert(r.restart[0]>5&&r.restart[1]===0&&r.restart[2]===0)
    return r
  }
}
// The sedan of check 13 braking, with every launch and which wheel it is from.
// At `change` seconds the forced ground becomes `then`.
function slideOn([kind,then,change,seconds]){
  const l=walk.bodyLab,q=walk.groundFeel,launched=[],most={specks:0,puffs:0}
  if(kind)q.force({kind})
  const placed=l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89})
  if(!placed.ok)throw Error(placed.reason)
  l.cars.input(0,0,true)
  let top=0,ahead=-9,gone=null
  for(let i=1;i<=Math.round(seconds*60);i++){
    l.advance(1/60)
    const all=q.flying(),{position:[x,,z]}=l.service.read(l.handle('sedan'))
    for(const f of all){
      top=Math.max(top,f.y-f.floor+(f.puff?f.size/2:0));ahead=Math.max(ahead,f.x-x-1.36)
      if(f.age<1e-9){
        // The car drives east. Front tyres are ahead and left is north.
        const front=f.x>x-.3,right=f.z>z
        launched.push({t:i/60,from:f.from,puff:f.puff,wheel:(front?0:2)+ +right})
      }
    }
    most.specks=Math.max(most.specks,all.filter(f=>!f.puff).length);most.puffs=Math.max(most.puffs,all.filter(f=>f.puff).length)
    if(launched.length&&!all.length)gone??=i/60
    if(Math.abs(i/60-change)<1e-6&&then)q.force({kind:then})
  }
  return {launched,most,top,ahead,gone}
}
// Runs in the page. Laboratory steps skip the frame that asks for sound, so
// `hear` asks as that frame does, for the laboratory's own cars alone. `paced`
// steps the game by the audio clock, so times on the two can be compared.
function pacing(){
  window.hear=()=>{
    const {sound,city:{drive},p,chase}=walk
    sound.engine.road(p,chase.yaw,window.labTraffic??{visible:[]},false,false,drive.car&&{car:drive.car,speed:drive.speed})
    sound.pose(p,chase.camera)
  }
  window.paced=async(seconds,each,city=false)=>{
    const c=walk.sound.engine.ctx,from=c.currentTime
    for(let t=0;t<seconds-1e-9;){
      while(t<seconds-1e-9&&t<=c.currentTime-from){if(city)walk.update(1/60);else {hear();walk.bodyLab.advance(1/60)}t+=1/60}
      each?.(t)
      await new Promise(d=>setTimeout(d,4))
    }
  }
}
// The physics laboratory at LOT, without the walls live traffic left there.
async function lab(page,global){
  await page.evaluate(async pose=>{
    walk.groundFeel.clear()
    await walk.bodyLab.reset(pose,138)
    walk.phys.vehicles.grid.cells.clear()
  },poses.LOT)
  await pin(page,global)
}
// The sedan of check 13, braking and steering for this many solver steps.
function brake([forward,right,steps]){
  const l=walk.bodyLab,q=walk.groundFeel,events=[]
  // The car of the laboratory before this one may still have a skid to end.
  const off=q.onTyre('check',e=>e.vehicle===l.handle('sedan')&&events.push({phase:e.phase,wheel:e.wheel,kind:e.feel.kind,
    slip:+e.slip.toFixed(2),slipSpeed:+e.slipSpeed.toFixed(2),speed:+e.speed.toFixed(2),step:l.tick}))
  const placed=l.place({id:'sedan',car:'player',family:0,position:[4,0,0],yaw:-1.5708,speed:13.89})
  if(!placed.ok)throw Error(placed.reason)
  l.cars.input(forward,right,true)
  const h=l.handle('sedan'),from=l.service.read(h).position,track=[]
  let quiet=0,stopped=null
  for(let i=0;i<steps&&quiet<30;i++){
    l.advance(1/120,120)
    const {position:[x,,z],velocity:[u,,w]}=l.service.read(h),speed=Math.hypot(u,w)
    track.push([x,z,u,w])
    if(speed<.02){stopped??=(i+1)/120;quiet++}else quiet=0
  }
  off()
  const {position:at,velocity:v,orientation}=l.service.read(h)
  return {distance:Math.hypot(at[0]-from[0],at[2]-from[2]),from,at,stopped,turned:Math.atan2(v[2],v[0])*180/Math.PI,speed:Math.hypot(v[0],v[2]),orientation,
    grips:q.wheels(h)?.map(w=>w.grip)??null,events,impacts:l.trace().events.filter(e=>e.kind==='impact').length,track}
}
// Runs on to the frame of this step. What left in it is still where it began.
function toStep(n){
  const q=walk.groundFeel
  for(let i=0;i<600&&q.trace().steps.length<n;i++)q.advance(1/60)
  const {x,y,z,kind,seed,side,time}=q.trace().steps[n-1],h=walk.p.heading,fresh=q.flying().filter(f=>f.age<1e-9)
  window.footfall={x,y,z,b:[Math.sin(h),Math.cos(h)]}
  return {step:{x,y,z,kind,seed,side,time},back:[Math.sin(h),Math.cos(h)],born:walk.p.elapsed,fresh}
}
// Where that foot came down, from a fixed camera 1.6 m behind and to one side,
// for judging the material while the player runs on.
async function closeUp(page,shot,name){
  await page.evaluate(()=>{
    const {x,y,z,b}=window.footfall,f=.3
    walk.groundFeel.view([x+1.3*b[0]+1*b[1],y+.7,z+1.3*b[1]-1*b[0]],[x-f*b[0]*.4,y+.12,z-f*b[1]*.4],45);walk.render()
  })
  await shot(name,false)
  await page.evaluate(()=>{walk.groundFeel.view();walk.render()})
}
// A scripted run and the stop after it, timed on the test clock.
async function ran([pose,script,seconds]){
  const q=walk.groundFeel,{p}=walk
  await q.reset(pose,138);q.script(script)
  const track=[]
  let fell=false
  for(let i=0;i<Math.round(seconds*60);i++){
    q.advance(1/60);track.push([p.x,p.z,p.speed])
    fell||=!!walk.phys.bodies.falls?.player||!p.grounded
  }
  const rise=(track.findIndex(t=>t[2]>=5.8-1e-3)+1)/60,go=Math.round(script[1].t*60)
  const end=track.findIndex((t,i)=>i>=go&&t[2]<1e-3),a=track[go-1],b=track[end]
  return {rise,stop:(end+1-go)/60,slide:b&&Math.hypot(b[0]-a[0],b[1]-a[1]),top:Math.max(...track.map(t=>t[2])),fell,feel:q.at(),track}
}
// The sound button is the click a browser wants before it plays anything. A
// click on the scene would throw a punch, which holds off the next jump.
async function listen(page){
  if(!await page.evaluate(()=>walk.sound.enabled))await page.click('#audio')
  await page.evaluate(pacing)
  await page.waitForFunction(()=>walk.sound.engine?.active&&walk.sound.engine.ctx.state==='running')
  return page.evaluate(()=>[walk.sound.engine.ctx.state,walk.sound.engine.ctx.sampleRate,walk.sound.failure??null])
}
async function walked(pose){
  const q=walk.groundFeel
  await q.reset(pose,138)
  q.script([{t:0,forward:1},{t:3,forward:0}])
  const phases=[]
  for(let i=1;i<=240;i++){
    const before=Math.floor(walk.p.phase/Math.PI)
    q.advance(1/60)
    if(Math.floor(walk.p.phase/Math.PI)!==before&&walk.p.speed>.275)phases.push(i)
  }
  const {steps,speed}=q.trace()
  return {steps,speed,phases}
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
    browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
    page.setDefaultTimeout(180000)
    const errors=[]
    // This Mac's graphics driver sometimes drops the context. Say when.
    await page.addInitScript(()=>addEventListener('webglcontextlost',()=>console.error('webglcontextlost at '+new Date().toISOString()+' heap '+Math.round((performance.memory?.usedJSHeapSize??0)/1048576)+' MiB'),true))
    page.on('pageerror',e=>errors.push(String(e)))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
    let clock,minute
    await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
    await page.addInitScript(()=>{
      // The capture harness freezes the page's timer. Keep the real one.
      window.realNow=performance.now.bind(performance)
      let seed=138
      Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    })
    const open=async(when,at)=>{
      [clock,minute]=[when,at]
      await page.addInitScript(minute=>localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute})),minute)
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa&legacyRoad')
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
