// node tools/things/moods-and-emotions/check.mjs --case 1,2 --out DIR
// Runs numbered acceptance checks of design/specs/moods-and-emotions.md. Each
// case opens fresh pages and leaves N.json beside its pictures. A folder can be
// filled over several commands, one case at a time. `--case base` runs the blows of
// case 4 without moods, from a source copy that has no thing.ts in this item, and
// `--baseline FILE` makes case 4 compare itself with that result.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {coverage} from './coverage.mjs'
import {lovely,novelty,revision,warmth} from '../../../src/things/moods-and-emotions/background.ts'
import {watch,cases} from './bodies.mjs'
import {talks} from './talk.mjs'
import {events} from '../../../src/things/moods-and-emotions/index.ts'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},baseline:{type:'string'}}})
const out=resolve(values.out),wanted=values.case.split(',')
mkdirSync(out,{recursive:true})
const epoch=Date.parse('2026-09-17T21:03:00Z'),H=3600000,at=Date.parse
const L=[461.62,-688.55,-.32,.17],G=[48.9,45.2,1.13989,.2],F=[46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI,.22]
const nora='p0003',wideQ=[[53.57,10.54,49.16],[46.57,6.54,42.16],72],stored='waterloo.thing.1.'
const near=(a,b,e=1e-6,what='')=>assert.ok(Math.abs(a-b)<=e,what+' '+a+' is not '+b)

async function difference(a,b){
  const [x,y]=await Promise.all([a,b].map(async file=>{
    const image=await loadImage(readFileSync(file)),c=createCanvas(image.width,image.height),pen=c.getContext('2d')
    pen.drawImage(image,0,0)
    return pen.getImageData(0,0,c.width,c.height).data
  }))
  assert.equal(x.length,y.length)
  let max=0,pixels=0
  for(let i=0;i<x.length;i+=4){
    const d=Math.max(...[0,1,2].map(k=>Math.abs(x[i+k]-y[i+k])))
    if(d)pixels++
    max=Math.max(max,d)
  }
  return {pixels,max}
}

const steps={
  async 1({page,go,alex}){
    await go(G)
    const id=await alex()
    const result=await page.evaluate(([id,events,H])=>{
      const m=walk.moods,T=walk.environmentQA.current().instant,read=t=>m.read(id,T+t)
      m.feel(id,'struck',{instant:T,cause:'player'})
      const once={before:read(-1),start:read(0),hour:read(H),six:read(6*H),day:read(24*H)}
      const twice=[m.feel(id,'struck',{instant:T,cause:'player'}),read(0).angry]
      m.reset()
      const cleared=Object.keys(m.entries(id)).length
      const nine=events.slice(0,9).map(e=>m.feel(id,e,{instant:T}))
      return {T,resolve:walk.residents.service.get(id).personality.resolve,once,twice,cleared,nine,held:Object.keys(m.entries(id))}
    },[id,events,H])
    const f=.973264,{once}=result
    near(result.resolve,.56684);near(once.start.angry,.8*f);near(once.start.angry,.778611)
    near(once.six.angry,.437969);assert.equal(once.day.angry,0)
    near(once.start.scared,.583958);assert.equal(once.hour.scared,0)
    for(const n of ['happy','sad','angry','scared','stressed','bored','embarrassed','excited'])assert.equal(once.before[n],0,n)
    assert.equal(result.twice[0],'merged');near(result.twice[1],.950987)
    assert.deepEqual([result.cleared,result.held.length],[0,8])
    return result
  },
  async 2({page}){
    const lines=coverage()
    assert.deepEqual(lines,['2493 people 168 students',
      'last exam by day from 10 December 0 0 0 17 11 20 11 11 15 13 16 18 11 25 still writing at 14:00 on 15 December 140',
      'on shift at 14:00 893 bored at 0.15 or more 256','Nora last exam 9'])
    const ramp=[14,9,7,1,0].map(revision),warm=[8,12,16,19,29,32].map(warmth)
    ;[0,.131195,.225,.44344,.45].forEach((n,i)=>near(ramp[i],n));[0,.5,1,1,.5,0].forEach((n,i)=>near(warm[i],n))
    // The same rules read through the page, with Nora's temperament removed.
    const live=await page.evaluate(([id,days])=>{
      const f=1.2-.4*walk.residents.service.get(id).personality.resolve
      return days.map(d=>walk.moods.read(id,Date.parse(d+'T14:00-05:00')).stressed/f)
    },[nora,['2026-11-26','2026-12-01','2026-12-03','2026-12-09','2026-12-10']])
    ;[0,.131195,.225,.44344,.7].forEach((n,i)=>near(live[i],n))
    return {lines,ramp,warm,live}
  },
  async 3({page,date,shot}){
    const result={}
    for(const season of ['december','april']){
      await date(season)
      result[season]=await page.evaluate(id=>({mood:walk.moods.read(id),expression:walk.moods.expression(id),
        weather:[walk.environmentQA.current().celsius,walk.environmentQA.current().sky]}),nora)
      // Milestone 2 draws the feeling, so the switch now has to take it away again.
      const added=async on=>{
        await page.evaluate(on=>{walk.moods.enable(on);probe.step(60)},on)
        await shot(season+(on?'-on':'-off'))
        return page.evaluate(id=>probe.delta(id),nora)
      }
      result[season].off=await added(false);result[season].on=await added(true)
    }
    const {december:d,april:a}=result
    near(d.mood.stressed,.812754);assert.equal(d.expression.leading,'stressed')
    near(a.mood.stressed,.152327);near(a.mood.happy,.65);assert.equal(a.expression.leading,'happy')
    for(const s of [d,a]){
      assert.ok(Object.values(s.off).every(v=>v===0));assert.ok(Object.values(s.on).some(v=>v))
    }
    return result
  },
  base:tools=>steps[4](tools,[false]),
  async 4({load,page,go,alex,shot},modes=[true,false]){
    const result={},baseline=values.baseline&&JSON.parse(readFileSync(values.baseline))
    for(const blows of [1,4]){
      const runs=[]
      for(const on of modes){
        await load()
        await page.evaluate(on=>{walk.moods?.enable(on);walk.clockQA.pin(Date.now(),'Clear')},on)
        await go(F)
        const id=await alex()
        // The blow's own records are found without the feature's rule: every
        // commit perception makes while a strike publishes its evidence.
        const log=[]
        await page.evaluate(id=>{
          const r=walk.residents.service,actions=walk.city.perception,prepare=actions.prepare.bind(actions),old=walk.city.hit.bind(walk.city)
          const t=window.blow={id,ids:new Set(),hits:[],modes:[],frame:0}
          let striking=false
          r.subscribe(undefined,e=>{if(striking&&e.producer==='perception')for(const n of e.ids)t.ids.add(n)})
          actions.prepare=(kind,...rest)=>{
            const commit=prepare(kind,...rest)
            return kind!=='strike'?commit:()=>{striking=true;try{return commit()}finally{striking=false}}
          }
          walk.city.hit=(...args)=>{const ok=old(...args);if(ok)t.hits.push([args[0].id,t.frame]);return ok}
        },id)
        const step=n=>page.evaluate(n=>{
          for(let i=0;i<n;i++){
            blow.frame++;walk.step(1/60)
            const f=walk.crowd.encounters.active.get(100064)
            blow.modes.push([f?.mode??null,f?.hits??0,walk.city.damage.readBody(f?.bodyKey??'none')?.hp??null,walk.city.damage.hp])
          }
          const f=walk.crowd.encounters.active.get(100064)
          return {mode:f?.mode,since:f?walk.p.elapsed-f.impact:null}
        },n)
        for(let b=0;b<blows;b++){
          await page.mouse.click(600,360)
          if(blows===1)for(let q=0;q<200;q+=15){
            await step(Math.min(15,200-q))
            if(on)log.push(await shot('blow-'+String(q/15).padStart(2,'0'),wideQ))
          }else await step(60)
        }
        if(blows===4)await step(60)
        if(modes.length===1){
          assert.equal(await page.evaluate(()=>walk.moods===undefined),true)
          result[blows]=await page.evaluate(()=>({hits:blow.hits,modes:blow.modes,health:walk.city.damage.hp}))
          continue
        }
        runs.push(await page.evaluate(()=>{
          const r=walk.residents.service,m=walk.moods
          const selected=walk.crowd.selected.map(s=>r.resolve('city',s.id))
          const people=[...new Set([...selected,...blow.ids,...walk.homes.town.people.map(p=>p.id)])].filter(id=>id)
          return {hits:blow.hits,modes:blow.modes,alex:m.entries(blow.id),health:walk.city.damage.hp,
            recorded:[...blow.ids].filter(id=>id!==blow.id).sort(),selected:selected.filter(id=>blow.ids.has(id)).length,
            witnesses:people.filter(id=>m.entries(id)['saw-violence']).sort(),trace:m.trace()}
        }))
      }
      if(modes.length===1)continue
      const [on,off]=runs
      if(baseline)assert.deepEqual({hits:on.hits,modes:on.modes,health:on.health},baseline[blows])
      assert.deepEqual(on.hits,off.hits);assert.deepEqual(on.modes,off.modes);assert.equal(on.health,off.health)
      assert.deepEqual([off.alex,off.witnesses],[{},[]])
      assert.deepEqual(on.witnesses,on.recorded);assert.ok(on.witnesses.length)
      const felt=on.trace.filter(n=>n.kind==='event'&&n.event==='fled').length
      if(blows===1){
        assert.deepEqual(on.hits.map(h=>h[0]),[100064])
        assert.deepEqual([Object.keys(on.alex),on.modes.at(-1)[0]],[['struck'],'fight'])
      }else{
        assert.ok(on.modes.some(([mode])=>mode==='run'),'Alex never ran')
        assert.equal(felt,1);assert.ok(on.alex.fled&&on.alex.struck)
        assert.equal(on.hits.length,on.trace.filter(n=>n.event==='struck').length)
      }
      const seen=[...new Set(on.modes.map(m=>m[0]))]
      result[blows]={...on,modes:seen,frames:on.modes.length,offEqual:true,baseEqual:!!baseline}
    }
    return result
  },
  async 5({load,page,date}){
    const result={},read=()=>page.evaluate(id=>walk.moods.read(id),nora)
    for(const t of ['2026-12-19T17:59','2026-12-19T18:00','2026-12-19T21:00','2026-12-20T00:00']){
      await date(t+'-05:00');result[t]=await read()
    }
    const [a,b,c,d]=Object.values(result)
    near(a.stressed,.812754);assert.equal(a.excited,0)
    assert.equal(b.stressed,0);near(b.excited,.7);near(c.excited,.175);assert.equal(d.excited,0)
    await page.evaluate(()=>walk.moods.reset())
    for(const [t,happy] of [['2027-04-06T14:00',.65],['2027-04-07T14:00',.53]]){
      await date(t+'-04:00','Clear');result[t]=await read();near(result[t].happy,happy,1e-6,t)
    }
    await load()
    await date('2027-04-06T14:00-04:00','Rain')
    result.rain={...await read(),precipitation:await page.evaluate(()=>walk.environmentQA.current().precipitation)}
    assert.equal(result.rain.happy,0)
    return result
  },
  async 6({page,load}){
    const key=stored+'resident-model',result={}
    const T=await page.evaluate(id=>{
      const T=walk.environmentQA.current().instant
      walk.moods.feel(id,'breakup',{instant:T});walk.step(1/60);walk.things.flush()
      return T
    },nora)
    await load(true)
    result.reloaded=await page.evaluate(id=>walk.moods.entries(id),nora)
    assert.equal(result.reloaded.breakup.at,T);assert.equal(result.reloaded.breakup.peaks.sad,1)
    result.sixty=(await page.evaluate(([id,t])=>walk.moods.read(id,t),[nora,T+60*H])).sad
    near(result.sixty,.25)
    result.reads=await page.evaluate(id=>{
      const r=walk.residents.service,before=r.serial('moods-and-emotions'),at=performance.now()
      for(let n=0;n<10000;n++)walk.moods.read(id)
      const ms=performance.now()-at
      walk.step(1/60)
      return {ms,writes:r.serial('moods-and-emotions')-before,before}
    },nora)
    assert.equal(result.reads.writes,0);assert.ok(result.reads.before)
    result.denied=await page.evaluate(id=>{
      walk.residents.injectFault()
      const before=walk.moods.read(id).happy,done=walk.moods.feel(id,'helped',{cause:'player'})
      walk.step(1/60)
      return {before,done,happy:walk.moods.read(id).happy,diagnostics:walk.moods.trace().filter(n=>n.kind==='diagnostic')}
    },nora)
    assert.equal(result.denied.done,'recorded');// The mild evening is a second source of the same feeling.
    near(result.denied.happy,1-(1-result.denied.before)*(1-.45),1e-4)
    assert.equal(result.denied.diagnostics.length,1)
    // injectFault refuses one write and leaving the page writes again, so keep
    // refusing until the page has gone.
    await page.evaluate(key=>{
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Denied');write.call(this,k,v)}
    },key)
    await load(true)
    result.after=await page.evaluate(id=>Object.keys(walk.moods.entries(id)),nora)
    assert.deepEqual(result.after,['breakup'])
    result.damaged=await page.evaluate(([key,id])=>{
      walk.things.stop()
      const all=JSON.parse(localStorage.getItem(key)),field=JSON.stringify(['fact','moods-and-emotions','breakup'])
      all.data.rows[id].values[field].value.peaks.sad=7
      localStorage.setItem(key,JSON.stringify(all))
      return JSON.parse(localStorage.getItem(key)).data.rows[id].values[field]
    },[key,nora])
    await load(true)
    result.ignored=await page.evaluate(([id,t])=>({entries:walk.moods.entries(id),sad:walk.moods.read(id,t).sad,ready:walk.things.ready}),[nora,T])
    assert.deepEqual(result.ignored,{entries:{},sad:0,ready:true})
    return result
  },
  async 7({page,load,go,alex,date}){
    await go(G)
    const id=await alex(),result={}
    result.restart=await page.evaluate(async id=>{
      const heard=[],off=walk.moods.watchMood(id,()=>heard.push(1))
      off()
      walk.moods.feel(id,'struck',{cause:'player'});walk.step(1/60)
      const before=walk.moods.entries(id)
      walk.things.stop()
      const stopped=walk.moods===undefined
      await walk.things.restart()
      return {before,stopped,after:walk.moods.entries(id),heard:heard.length,ready:walk.things.ready}
    },id)
    const {before,after,...rest}=result.restart
    assert.deepEqual(after,before);assert.ok(before.struck);assert.deepEqual(rest,{stopped:true,heard:0,ready:true})
    await load()
    await date('december')
    const read=()=>page.evaluate(id=>walk.moods.read(id),nora)
    const source=(name,on)=>page.evaluate(([name,on])=>walk.moods.source(name,on),[name,on])
    await source('calendar',false);result.calendar=(await read()).stressed;await source('calendar',true)
    near((await read()).stressed,.812754)
    await date('april')
    await source('weather',false);result.weather=(await read()).happy;await source('weather',true)
    near((await read()).happy,.65)
    assert.deepEqual([result.calendar,result.weather],[0,0])
    await load()
    await source('perception',false)
    await go(F)
    await page.mouse.click(600,360)
    result.perception=await page.evaluate(id=>{
      for(let n=0;n<60;n++)walk.step(1/60)
      const r=walk.residents.service,ids=[...walk.crowd.selected.map(s=>r.resolve('city',s.id)),...walk.homes.town.people.map(p=>p.id)]
      return {struck:!!walk.moods.entries(id).struck,saw:ids.filter(id=>walk.moods.entries(id)['saw-violence']),
        records:ids.filter(id=>r.recall(id,{kind:'perception'}).length).length}
    },id)
    assert.ok(result.perception.struck&&result.perception.records);assert.deepEqual(result.perception.saw,[])
    return result
  },
  ...cases({out,near,difference,nora,L,G,F,wideQ}),
  ...talks({out,near,nora,L,G,F,wideQ}),
  // One additional case outside the numbered list: the other live producers.
  async live({page,go,alex}){
    await go(G)
    const id=await alex()
    const result=await page.evaluate(id=>{
      const m=walk.moods,crowd=walk.crowd,r=walk.residents.service
      const s=crowd.selected.find(s=>s.id===100064)
      crowd.encounters.vehicleHit(s,walk.p.elapsed,6,0)
      walk.step(1/60)
      const hit=Object.keys(m.entries(id)).sort()
      let frame=1,up
      for(;frame<700&&!up;frame++){walk.step(1/60);if(m.entries(id)['fell-in-public'])up=frame}
      // An apology for a blow that left one hit is accepted.
      const nearby=crowd.selected.find(s=>s.id===100063),other=r.resolve('city',100063)
      m.feel(other,'struck',{cause:'player'})
      const row=walk.city.state.remember(100063);row.trust=-1;row.hits=1
      const before=m.entries(other).struck.peaks,accepted=walk.city.state.apologize(100063)
      const after=m.entries(other).struck.peaks
      walk.city.state.data.work={serial:1,customer:{id:100063,x:nearby.x,z:nearby.z,place:'Arts Quad'},from:{id:100064,x:0,z:0,place:'Arts Quad'},fee:5,kind:'message',collected:true}
      const paid=walk.city.state.handoff(100063)
      walk.step(1/60)
      return {hit,up,before,accepted,after,paid,helped:m.entries(other).helped,bond:[m.bond(other),m.bond(other,'friend',1)],
        eleven:Object.fromEntries([0,100057,100055,100058,573,585,580,616,395,869,407].map(n=>[n,m.read(r.resolve('city',n),Date.parse('2026-12-14T14:00-05:00')).stressed>0]))}
    },id)
    assert.deepEqual(result.hit,['hit-by-vehicle'],JSON.stringify(result.hit))
    assert.ok(result.up,'Nobody saw the fall');assert.ok(result.accepted&&result.paid&&result.helped)
    near(result.after.angry,result.before.angry/2);near(result.after.scared,result.before.scared/2)
    for(const [n,stressed] of Object.entries(result.eleven))assert.equal(stressed,n!=='395',n)
    return result
  }
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  const failed=[]
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const name of wanted){
      const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
      const page=await context.newPage(),errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>errors.push(String(e)))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        Date.now=()=>t
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
      },epoch)
      async function go(place){
        await page.evaluate(async([x,z,yaw,pitch])=>{
          await walk.go(x,z,yaw,pitch)
          await walk.streaming.drain()
          walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true);walk.render()
        },place)
        await page.waitForLoadState('networkidle')
      }
      // `again` keeps the save. Otherwise the page starts from nothing.
      async function load(again=false){
        if(again)await page.reload()
        else{
          if(page.url().startsWith(url)){
            await page.goto(url+'assets/population.json')
            await page.evaluate(()=>localStorage.clear())
          }
          await page.goto(url+'?qa')
        }
        await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
        await page.evaluate(async([again,nora])=>{
          await document.fonts.ready
          walk.residents.pin()
          if(!again)walk.moods?.reset()
          const r=walk.residents.service
          for(const id of [nora,...[100064,100063,0,100057,100055,100058,573,585,580,616,395,869,407].map(n=>r.resolve('city',n))])if(id)walk.traits?.force(id,[])
        },[again,nora])
        await go(L)
        await page.evaluate(watch)
      }
      /** Alex, with no traits, so composure is 0. */
      const alex=()=>page.evaluate(()=>{
        const r=walk.residents.service
        for(const n of [100063,100064])walk.traits?.force(r.resolve('city',n),[])
        return r.resolve('city',100064)
      })
      async function date(name,sky){
        const pin=name==='december'?['2026-12-15T14:00-05:00']:name==='monday'?['2026-12-14T14:00-05:00']:name==='april'?['2027-04-06T14:00-04:00','Clear']:[name,sky]
        await page.evaluate(([t,sky,winter])=>{
          walk.environmentQA.clearPins('moods-check')
          walk.clockQA.pin(t,sky)
          if(winter)walk.environmentQA.replacePins('moods-check',{sky:'Overcast',precipitation:'none',rateMmH:0,cloud:1,storm:false})
          for(let n=0;n<10;n++)walk.step(1/60)
        },[at(pin[0]),pin[1],name==='december'||name==='monday'])
      }
      async function shot(label,wide){
        const png=await page.evaluate(wide=>{
          if(Array.isArray(wide))walk.moods.view(...wide)
          else walk.residents.renderPair(!!wide)
          return walk.renderer.domElement.toDataURL('image/png')
        },wide)
        const file=join(out,name+'-'+label+'.png')
        writeFileSync(file,Buffer.from(png.split(',')[1],'base64'))
        return file
      }
      try{
        await load()
        const result=await steps[name]({page,load,go,shot,alex,date})
        const faults=errors.filter(e=>!/Injected|Denied resident write/.test(e))
        writeFileSync(join(out,name+'.json'),JSON.stringify({...result,errors},null,2))
        assert.deepEqual(faults,[])
        console.log('Passed',name)
      }catch(error){failed.push(name);console.error('Failed',name,error.message.slice(0,3000),error.stack?.split('\n').filter(l=>l.includes('check.mjs')).join('\n'),errors.slice(0,5))}
      await context.close()
    }
  }finally{await browser?.close();server.kill()}
  if(failed.length)process.exitCode=1
})
