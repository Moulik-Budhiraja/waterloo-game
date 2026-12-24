// From source: node tools/things/sports-rules/check.mjs 1 ../proof   (ONLY=regex picks trials, CHANNEL picks the browser)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'

assert.equal(process.argv[2],'1','Milestone 1 is built')
const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
pack(out)
const only=process.env.ONLY&&new RegExp(process.env.ONLY)
// The page's fixture and the game must share one copy of every module.
const overlay={name:'overlay',setup(b){
  b.onLoad({filter:/things\/feature-modules\/catalog\.ts$/},()=>({
    contents:catalogSource().replace('export function catalogue','function base')+
      "\nimport {overlay} from '../../../tools/things/sports-rules/fixture.mjs'; export function catalogue(){return overlay(base())}",
    loader:'ts',resolveDir:resolve('src/things/feature-modules')}))
  b.onResolve({filter:/.*/},({path,importer})=>{
    if(path.startsWith('/assets/'))return {path,external:true}
    const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))
    return {path:file,namespace:'game'}
  })
  b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path)==='.mjs'?'js':extname(path).slice(1)}))
}}
const {outputFiles}=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,write:false,outdir:out,
  format:'esm',target:['es2022','safari16'],external:['/assets/*'],plugins:[overlay]})
const code=Object.fromEntries(outputFiles.map(f=>[f.path.split('/').pop(),f.text]))
const noon=Date.parse('2026-06-16T12:00:00-04:00'),results={}
const browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})

async function visit(name,run){
  if(only&&!only.test(name))return
  const context=await browser.newContext({viewport:{width:960,height:600},deviceScaleFactor:1}),started=Date.now()
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(300000)
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    await page.clock.setFixedTime(noon)
    await page.addInitScript(()=>{
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){walk.freeze();o.disconnect()}
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    })
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),file=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!file)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(file.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,file)})
      if(file==='core.js')return route.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(file==='conditions')return route.fulfill({json:{clock:noon,report:null}})
      if(code[file])return route.fulfill({body:code[file],contentType:file.endsWith('css')?'text/css':'text/javascript'})
      const font=file.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+file})
    })
    async function arrive(reload=true){
      if(reload)await page.reload();else await page.goto('http://127.0.0.1/?qa')
      await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.body?.ready!==false&&window.sports&&document.body.matches('.ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0')
      const pose=await page.evaluate(async()=>{
        walk.freeze(true)
        const ok=await walk.go(731.528,452.261,.526,.10)
        await walk.streaming.drain()
        walk.update(0,true);walk.render()
        const i=walk.info()
        return {ok,x:i.x,y:i.y,z:i.z,blocked:!!i.blocked}
      })
      assert(pose.ok&&!pose.blocked&&Math.hypot(pose.x-731.528,pose.z-452.261)<.01,JSON.stringify(pose))
      return pose
    }
    await arrive(false)
    results[name]=await run(page,arrive)
    assert.deepEqual(errors,[])
    console.log('ok',name,Date.now()-started+' ms',JSON.stringify(results[name]))
  }finally{await context.close()}
}
/** Let the strip place itself, then read what a player reads. */
const read=page=>page.evaluate(async()=>{
  await new Promise(r=>setTimeout(r,120))
  const box=n=>{const {x,y,width,height}=n.getBoundingClientRect();return {x,y,width,height}}
  const apart=(a,b)=>Math.max(a.x-b.x-b.width,b.x-a.x-a.width,a.y-b.y-b.height,b.y-a.y-a.height)
  const rows=[...document.querySelectorAll('.readout-extra')].map(n=>({channel:n.dataset.channel,label:n.getAttribute('aria-label'),
    text:n.innerText.replace(/\s+/g,' ').trim(),box:box(n),overflow:n.scrollWidth>n.clientWidth}))
  const strip=document.querySelector('.money-strip'),accounts=[...document.querySelectorAll('.money-account')].map(box)
  const occupied={...walk.ui.read().occupied}
  delete occupied['["hud-core-readouts","b-balance"]']
  return {rows,map:occupied.map&&strip?apart(box(strip),occupied.map):null,
    others:strip?Math.min(...Object.values(occupied).map(o=>apart(box(strip),o))):null,
    money:accounts.length,gap:accounts.length&&rows.length?Math.min(...accounts.map(a=>apart(a,rows[0].box))):null,
    right:strip?box(strip).x+box(strip).width:null,top:strip?box(strip).y:null,review:sports.review().filter(r=>/–/.test(r))}
})
async function shoot(page,name){
  for(const wide of [false,true]){
    await page.evaluate(wide=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      if(wide){
        const yaw=.526,pitch=.3243,k=Math.cos(pitch)
        c.position.set(740.315,3.86,467.395);c.fov=56;c.updateProjectionMatrix()
        c.lookAt(740.315-k*Math.sin(yaw),3.86-Math.sin(pitch),467.395-k*Math.cos(yaw));c.updateMatrixWorld(true)
      }
      walk.render()
    },wide)
    const path=join(out,name+(wide?'-wide':'-close')+'.jpg')
    await page.screenshot({path,quality:92})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
  }
}
const step=(page,seconds)=>page.evaluate(s=>{for(let left=s;left>1e-9;left-=.05)walk.step(Math.min(.05,left))},seconds)

try{
  // Check 1 in the running game as well as in the unit tests.
  await visit('1-pickup',async page=>{
    const r=await page.evaluate(()=>{
      const even=n=>Array.from({length:n*2},(_,i)=>[i%2?'b':'a',1]),rows=[]
      const note=()=>{const s=sports.state();rows.push([s.score.a+'-'+s.score.b,s.phase])}
      sports.scene('feed-pickup',1);sports.play([...even(10),['a',1]]);note()
      sports.feed([{kind:'restart',actor:'b1'}]);note();sports.feed([{kind:'score',actor:'a1',data:{points:1}}]);note()
      sports.scene('feed-pickup',2);sports.play(even(14));note()
      sports.feed([{kind:'restart',actor:'a1'},{kind:'score',actor:'a1',data:{points:1}}]);note()
      return rows
    })
    assert.deepEqual(r,[['11-10','dead'],['11-10','live'],['12-10','final'],['14-14','dead'],['15-14','final']])
    return r
  })
  await visit('2-line',async page=>{
    const start=await page.evaluate(async()=>{const s=sports.scene('feed-league',12345);await sports.until('score');return s})
    assert.deepEqual([start.score,start.clock,start.period],[{a:24,b:19},221000,2])
    await step(page,.1)
    const out={}
    for(const [lang,want] of [['en-CA','2nd half'],['fr-CA','MT2']]){
      await page.evaluate(l=>{sports.locale(l);walk.step(.05)},lang)
      const r=await read(page),row=r.rows[0]
      assert.equal(r.rows.length,1,JSON.stringify(r))
      assert.equal(row.text,want+' · 3:41 24–19');assert.equal(row.label,row.text);assert(!row.overflow)
      assert.deepEqual(r.review,[row.label],'Wallet has it too')
      assert(r.map>=7.99&&r.others>=7.99&&r.right>700&&r.top<300,JSON.stringify(r))
      await shoot(page,'2-line-'+lang)
      out[lang]=[row.text,r.map]
    }
    // With the money showing, the score is a row below it.
    await page.evaluate(()=>{sports.locale('en-CA');if(!walk.city.state.purchase('tea'))throw Error('No purchase');walk.step(.05)})
    const paid=await read(page)
    assert.deepEqual([paid.rows.length,paid.money,paid.rows[0].text],[1,2,'2nd half · 3:41 24–19'],JSON.stringify(paid))
    assert(paid.gap>=0&&paid.map>=7.99,JSON.stringify(paid))
    await shoot(page,'2-line-money')
    // The clock counts in real frames, one row changing once a second.
    const live=await page.evaluate(async()=>{
      const seen=[],note=()=>{const r=sports.rows().find(r=>r.owner==='sports-rules');const k=r&&r.name.args.clock.literal;if(k!==seen.at(-1))seen.push(k)}
      walk.freeze(false)
      const t=performance.now(),before=sports.state().clock
      while(performance.now()-t<4000){note();await new Promise(r=>requestAnimationFrame(r))}
      walk.freeze(true);note()
      return {seen,ran:(before-sports.state().clock)/1000}
    })
    assert(live.ran>1.5&&live.ran<5,JSON.stringify(live));assert(live.seen.length>=2&&live.seen.length<=6)
    return {...out,live}
  })
  await visit('2-reach',async page=>{
    const say=()=>page.evaluate(()=>sports.rows().filter(r=>r.owner==='sports-rules').length)
    await page.evaluate(()=>sports.scene('feed-league',12345));await step(page,.1)
    assert.equal(await say(),1)
    // (0,v) on the court is 727.26+.5021v, 444.91+.8648v. The boundary is at v=7.455.
    const at=async v=>{
      await page.evaluate(v=>{const x=727.26+.5021*v,z=444.91+.8648*v;walk.p.teleport(x,walk.plan.floor(x,z),z,.526);walk.update(.05,true)},v)
      await step(page,.2);return say()
    }
    const near=await at(31.9),far=await at(33),back=await at(8.5)
    assert.deepEqual([near,far,back],[1,0,1],'25 m from the boundary')
    // A final shows for 3.2 seconds, then clears.
    await page.evaluate(()=>{
      sports.pass(2);sports.feed([{kind:'restart',actor:'b1'}]);sports.pass(219)
    })
    await step(page,.1)
    const s=await page.evaluate(()=>({...sports.state(),text:sports.review().filter(r=>/–/.test(r))}))
    assert.deepEqual([s.phase,s.winner,s.text],['final','a',['Final 24–19']])
    await page.waitForTimeout(3600);await step(page,.1)
    assert.equal(await say(),0)
    // Stopping every feature takes the row away.
    await page.evaluate(()=>{sports.scene('feed-league',2);walk.step(.1)})
    assert.equal(await say(),1)
    const left=await page.evaluate(()=>{walk.things.stop();return document.querySelectorAll('.readout-extra').length})
    assert.equal(left,0)
    return {near,far,back,final:s.text}
  })
  // A wall along the sideline hides a game that is a metre away, unless the player is in it.
  await visit('2-wall',async page=>{
    const say=()=>page.evaluate(()=>sports.rows().filter(r=>r.owner==='sports-rules').length)
    await page.evaluate(()=>sports.scene('feed-league',1));await step(page,.1)
    const open=await say()
    await page.evaluate(()=>{
      const at=(u,v)=>[727.26+.8648*u+.5021*v,444.91-.5021*u+.8648*v],{y}=walk.info()
      walk.phys.walls.line(at(-40,8),at(40,8),.05,y-2,y+6)
    })
    await step(page,.4)
    const hidden=await say()
    await page.evaluate(()=>{if(sports.service().match('feed-league/1').join('player')!=='committed')throw Error('No join')})
    await step(page,.2)
    const mine=await say()
    assert.deepEqual([open,hidden,mine],[1,0,1])
    return {open,hidden,mine}
  })
  await visit('3-order',async page=>{
    const r=await page.evaluate(()=>{
      const rows={}
      for(const name of ['last-ten','last-eleven']){
        const s=sports.scene(name,1),whistle=sports.feed([{kind:'out',actor:'a1'}])
        sports.pass(2)
        rows[name]={lead:Math.abs(s.score.a-s.score.b),period:s.period,from:s.clock,phase:sports.state().phase,after:sports.state().clock,whistle}
      }
      const both=[['contact','score'],['score','contact']].map((order,i)=>{
        sports.scene('feed-league',10+i);sports.pass(2);sports.feed([{kind:'restart',actor:'b1'}]);sports.pass(1)
        const before=sports.state()
        const status=sports.feed(order.map(kind=>kind==='score'?{kind,actor:'b1',data:{points:2}}:
          {kind,actor:'a1',target:'b1',data:{foul:'common',shooting:true,points:2}}))
        const s=sports.state()
        return {status,gain:s.score.b-before.score.b,throws:s.throws,phase:s.phase,fouls:s.fouls}
      })
      // Take the throw, play out the clock and send one more basket.
      sports.feed([{kind:'score',actor:'b1',data:{free:true}}]);sports.pass(2);sports.feed([{kind:'restart',actor:'a1'}]);sports.pass(220)
      const final=sports.state(),late=sports.feed([{kind:'score',actor:'a1',data:{points:2}}]),after=sports.state()
      return {rows,both,final:[final.phase,final.score],late,revisions:[final.revision,after.revision],same:JSON.stringify(final)===JSON.stringify(after)}
    })
    assert.deepEqual(r.rows,{'last-ten':{lead:10,period:2,from:120000,phase:'dead',after:120000,whistle:['committed']},
      'last-eleven':{lead:11,period:2,from:120000,phase:'dead',after:118000,whistle:['committed']}})
    for(const b of r.both)assert.deepEqual(b,{status:['committed','committed'],gain:2,throws:{side:'b',left:1},phase:'dead',fouls:{a1:1}})
    assert.deepEqual([r.final,r.late,r.same],[['final',{a:24,b:22}],['late'],true]);assert.equal(...r.revisions)
    return r
  })
  await visit('4-reload',async(page,arrive)=>{
    const before=await page.evaluate(()=>{
      sports.scene('feed-league',12345);sports.pass(2);sports.feed([{kind:'restart',actor:'b1'}])
      // Ten seconds after the basket the live match is marked, and the page goes seven seconds later.
      sports.pass(8);sports.pass(7)
      const saved=JSON.parse(localStorage.getItem('waterloo.thing.1.sports-rules'))
      return {...sports.state(),mark:saved.data.matches[0].state.clock}
    })
    assert.equal(before.phase,'live')
    assert(Math.abs(before.mark-before.clock-7000)<=150,JSON.stringify(before))
    await arrive()
    const after=await page.evaluate(()=>{const ok=sports.adopt('feed-league/12345');walk.step(.1);return {ok,...sports.state()}})
    assert(after.ok)
    assert.deepEqual([after.phase,after.score,after.period,after.line],['dead',before.score,before.period,before.line])
    const lost=(after.clock-before.clock)/1000
    assert(Math.abs(lost-7)<=.15,String(lost))
    await step(page,.1)
    const row=await read(page)
    assert.equal(row.rows[0].text.replace(/\d:\d\d/,'T'),'2nd half · T 24–19')
    const on=await page.evaluate(()=>{const r=sports.feed([{kind:'restart',actor:'b1'}]);sports.pass(1);sports.feed([{kind:'score',actor:'b1',data:{points:3}}]);return [r,sports.state().score]})
    assert.deepEqual(on,[['committed'],{a:24,b:22}],'play goes on')
    return {lost,row:row.rows[0].text}
  })
  await visit('5-cost',async page=>{
    const r=await page.evaluate(()=>{const idle=sports.timing(1800);sports.scene('feed-league',1);sports.pass(2);sports.feed([{kind:'restart',actor:'b1'}]);
      return {idle,live:sports.timing(1800),bytes:localStorage.getItem('waterloo.thing.1.sports-rules').length}})
    assert(r.live.mean<=.4&&r.live.p95<=.8,JSON.stringify(r))
    return r
  })
}finally{await browser.close()}
fs.writeFileSync(join(out,'results.json'),JSON.stringify(results,null,2))
