// From source: node tools/things/sports-rules/check.mjs 2 ../proof   (ONLY=regex picks trials, CHANNEL picks the browser)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'

assert.equal(process.argv[2],'2','Milestone 2 is built, and its run repeats the trials of milestone 1')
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
const noon=Date.parse('2026-06-16T12:00:00-04:00'),results={},failed=[]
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
  }catch(e){failed.push(name);console.error('failed',name,e)}
  finally{await context.close()}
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
/** The sideline as the player sees it, and the wide view across the court. */
async function shoot(page,name,which){
  for(const wide of which===undefined?[false,true]:[which]){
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
/** A few paces from whoever has the ball, to look at hands and feet. */
async function closeup(page,name,turn=.9){
  await page.evaluate(turn=>{
    const all=sports.bodies(),b=sports.ball(),one=all.find(x=>x.id===(b.by??sports.marks().at(-1)?.actor))??all[0],c=walk.chase.camera
    const a=walk.crowd.selected.find(r=>r.id===one.number).a+turn
    window.savedCamera=c.clone()
    c.position.set(one.x-3.1*Math.sin(a),one.y+1.7,one.z-3.1*Math.cos(a));c.fov=50;c.updateProjectionMatrix()
    c.lookAt(one.x,one.y+1.25,one.z);c.updateMatrixWorld(true);walk.render()
  },turn)
  await page.screenshot({path:join(out,name+'.jpg'),quality:92})
  await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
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
  await visit('5-pace',async page=>{
    const set=await page.evaluate(()=>{
      sports.scene('race',12345);for(let i=0;i<8;i++)walk.step(.05)
      const [a,b]=sports.bodies()
      return {ids:[a.id,b.id],set:[sports.skill(a.id,'sport/pace',85),sports.skill(b.id,'sport/pace',30)],
        read:[a,b].map(r=>sports.service().skill(r.id,'sport/pace')),drawn:[a.drawn,b.drawn],known:[a.known,b.known]}
    })
    assert.deepEqual([set.set,set.read,set.drawn,set.known],[[85,30],[85,30],[true,true],[true,true]],JSON.stringify(set))
    await page.evaluate(()=>{for(let i=0;i<8;i++)walk.step(.05)})
    // Let the first one cover half the way, look, and let them finish.
    const half=await page.evaluate(()=>{
      sports.run()
      let t=0
      while(sports.bodies()[0].u<0&&t<9){walk.step(1/60);t+=1/60}
      return {t,rows:sports.bodies().map(b=>[b.u,b.v,b.speed,b.running])}
    })
    await shoot(page,'5-pace-half')
    const end=await page.evaluate(t=>{
      while(sports.bodies()[0].u<10&&t<9){walk.step(1/60);t+=1/60}
      return {t,rows:sports.bodies().map(b=>[b.u,b.v,b.speed,b.running])}
    },half.t)
    await shoot(page,'5-pace')
    assert(Math.abs(end.t-4.035)<=.05,JSON.stringify(end))
    assert(Math.abs(end.rows[0][0]-end.rows[1][0]-4.9)<=.15,JSON.stringify(end))
    assert(end.rows.every((r,i)=>Math.abs(r[1]-i)<.01))
    return {set,half,end}
  })
  for(const view of ['close','wide'])await visit('6-play-'+view,async page=>{
    const set=await page.evaluate(()=>{sports.scene('six-play',12345);for(let i=0;i<6;i++)walk.step(.05);return sports.bodies()})
    assert(set.length===6&&set.every(b=>b.drawn&&b.known&&b.number>=9.2e9&&b.action==='play'),JSON.stringify(set))
    assert(Math.max(...set.map(b=>b.top))-Math.min(...set.map(b=>b.top))>.75,'visibly different pace')
    const total={near:9,player:9,blocked:0,checks:0,bad:0,bags:0,hidden:0,t:0,fast:0,run:0}
    for(let part=0;part<60;part++){
      const r=await page.evaluate(()=>{
        const o={near:9,player:9,blocked:0,checks:0,bad:0,bags:0,hidden:0,t:0,fast:0,run:0},me=()=>walk.info()
        for(let i=0;i<300&&sports.state().phase!=='final';i++){
          walk.step(.05);o.t+=.05
          const all=sports.bodies(),s=sports.state(),ball=sports.ball(),p=me()
          for(const b of all){
            for(const c of all)if(c.id<b.id)o.near=Math.min(o.near,Math.hypot(b.x-c.x,b.z-c.z))
            o.player=Math.min(o.player,Math.hypot(b.x-p.x,b.z-p.z))
            if(walk.phys.blocked(b.x,b.y+.14,b.z,.29,1.5))o.blocked++
            if(b.bag)o.bags++
            if(!b.drawn)o.hidden++
            o.fast=Math.max(o.fast,b.speed);o.run=Math.max(o.run,b.running)
          }
          if(s.phase==='live'&&(ball.mode==='held'||ball.mode==='pass')){
            o.checks++
            if(all.filter(b=>b.side!==s.ball&&b.purpose==='mark').length!==1)o.bad++
          }
        }
        return {...o,phase:sports.state().phase,score:sports.state().score}
      })
      total.near=Math.min(total.near,r.near);total.player=Math.min(total.player,r.player)
      for(const k of ['blocked','checks','bad','bags','hidden','t'])total[k]+=r[k]
      for(const k of ['fast','run'])total[k]=Math.max(total[k],r[k])
      if(part===0||part===4||r.phase==='final')await shoot(page,`6-play-${view}-${r.phase==='final'?'final':part}`,view==='wide')
      if(r.phase==='final')break
    }
    const {state,marks,after,balls}=await page.evaluate(()=>{
      const state=sports.state(),marks=sports.marks(),shown=()=>walk.scene.getObjectsByProperty('name','basketball ball').filter(b=>b.visible&&Math.hypot(b.getWorldPosition(b.position.clone()).x-727.26,b.getWorldPosition(b.position.clone()).z-444.91)<12).length
      const before=shown();walk.step(.05)
      for(let i=0;i<400;i++)walk.step(.05)
      return {state,marks,after:sports.bodies(),balls:[before,shown()]}
    })
    await shoot(page,`6-play-${view}-after`,view==='wide')
    assert.equal(state.phase,'final',JSON.stringify(total))
    assert.equal(balls[1],6,'the practice balls are back: '+balls)
    assert(total.near>=.45-1e-6&&total.player>=.69-1e-6,JSON.stringify(total))
    assert.deepEqual([total.blocked,total.bad,total.bags,total.hidden],[0,0,0,0],JSON.stringify(total))
    const baskets=marks.filter(m=>m.kind==='score')
    for(const b of baskets){
      const over=marks.slice(0,marks.indexOf(b)).findLast(m=>m.kind==='rim')
      assert(over?.made&&Math.abs(over.h-3.05)<1e-6&&Math.abs(Math.abs(over.u)-12.451)<1e-6&&Math.abs(over.v)<1e-6)
    }
    assert(state.score.a+state.score.b>=baskets.length&&baskets.length>=6)
    assert(after.every(b=>b.v>7.4&&b.speed<.1),'they walked to the benches')
    const count=k=>marks.filter(m=>m.kind===k).length
    return {...total,score:state.score,winner:state.winner,baskets:baskets.length,shots:count('shot'),passes:count('caught'),people:set.map(b=>[b.id,b.top])}
  })
  await visit('6-hands',async page=>{
    const until=(what,n=4000)=>page.evaluate(([what,n])=>{
      const ok={dribble:()=>sports.state().phase==='live'&&sports.ball().mode==='held'&&sports.bodies().find(b=>b.id===sports.ball().by).speed>2.5&&sports.ball().h>.7,
        set:()=>sports.acting('shoot',.12),shot:()=>sports.ball().mode==='shot'&&sports.ball().t<.06,pass:()=>sports.ball().mode==='pass'&&sports.ball().t<.06,
        hold:()=>sports.state().phase==='dead'&&sports.ball().mode==='held'}[what]
      for(let i=0;i<n&&!ok();i++)walk.step(1/60)
      return {ok:ok(),ball:sports.ball()}
    },[what,n])
    await page.evaluate(()=>{sports.scene('six-play',12345);for(let i=0;i<8;i++)walk.step(.05)})
    const seen={}
    for(const what of ['hold','dribble','set','shot','pass']){const r=await until(what,20000);seen[what]=r.ok;assert(r.ok,what);await closeup(page,'6-hands-'+what)}
    return seen
  })
  await visit('7-chance',async page=>{
    const r=await page.evaluate(()=>{
      const c=sports.chance
      return [c(1,100),c(1,0,100,.8),c(7,85),c(7,85,30,.8),c(7,0,100,.8)].map(x=>Math.round(x*1e6)/1e6)
    })
    assert.deepEqual(r,[.75,.21,.405,.291,.03])
    const tired=await page.evaluate(()=>{
      sports.scene('race',1);for(let i=0;i<8;i++)walk.step(.05)
      const [a]=sports.bodies(),read=()=>sports.bodies()[0]
      sports.stamina(a.id,3)
      let t=0,left
      const rows=[]
      for(let i=0;i<900&&read().speed<=.8*a.top;i++)sports.lap(a.id,1/60)
      while((left=read()).energy>0&&t<60){sports.lap(a.id,1/60);t+=1/60;if(Math.round(t*60)%600===0)rows.push([t,left.energy,left.speed/left.top])}
      return {t,part:read().speed/read().top,rows}
    })
    assert(Math.abs(tired.t-36)<=.5&&Math.abs(tired.part-.8)<=.01,JSON.stringify(tired))
    return {r,tired}
  })
  // The game a player finds on the park court in the shipped city.
  await visit('8-park',async page=>{
    const out={}
    const go=(u,v,yaw=.526)=>page.evaluate(async([u,v,yaw])=>{
      const x=727.26+.8648*u+.5021*v,z=444.91-.5021*u+.8648*v
      if(!await walk.go(x,z,yaw,.1))throw Error('No way to '+[u,v])
      await walk.streaming.drain();walk.update(.05,true)
    },[u,v,yaw])
    const own=()=>page.evaluate(()=>({n:sports.owned().length,s:sports.parkState()}))
    const prompts=()=>page.evaluate(()=>{
      const at=(u,v)=>[727.26+.8648*u+.5021*v,444.91-.5021*u+.8648*v]
      return [[7.79,0],[-7.79,0],[5.42,2.738],[-5.42,-2.738]].map(([u,v])=>{const [x,z]=at(u,v);return walk.site.points.at(x,z)?.filter(q=>q.motion==='throw'&&q.radius>0&&Math.hypot(q.x-x,q.z-z)<.1).length})
    })
    assert.deepEqual(await prompts(),[1,1,1,1])
    // Nobody appears in front of a player who is already there.
    await page.evaluate(()=>{for(let i=0;i<320;i++)walk.step(.05);sports.park(true)});await step(page,1)
    assert.equal((await own()).n,0)
    await go(0,95)
    for(let i=0;i<80&&!(await own()).n;i++){await step(page,.1);await page.waitForTimeout(100)}
    await step(page,.5);out.start=await own()
    assert.equal(out.start.n,6,JSON.stringify(await page.evaluate(()=>[sports.air(),walk.info(),walk.waterloo.value.minute])));assert.equal(out.start.s.id.startsWith('park-court/'),true)
    assert.deepEqual(await prompts(),[0,0,0,0])
    await step(page,20);await go(0,8.5);await step(page,.4)
    await shoot(page,'8-park')
    const live=await page.evaluate(()=>({all:sports.bodies(),row:sports.rows().filter(r=>r.owner==='sports-rules').length,balls:sports.ball()}))
    assert(live.all.length===6&&live.all.every(b=>b.drawn&&b.known));assert.equal(live.row,1);assert(live.balls.shown)
    // Speak to one of them on the court. They stop and turn to the player, and the others play on.
    out.talk=await page.evaluate(()=>{
      const [b]=sports.bodies().filter(b=>b.purpose!=='handle').sort((a,b)=>a.speed-b.speed)
      const r=walk.crowd.selected.find(r=>r.id===b.number),yaw=.526
      walk.p.teleport(b.x+1.3*Math.sin(yaw),b.y,b.z+1.3*Math.cos(yaw),yaw);walk.update(.01,true)
      walk.city.talk(r)
      const held=walk.crowd.hold===b.number
      for(let i=0;i<24;i++)walk.step(.05)
      const one=sports.bodies().find(x=>x.id===b.id),x0=one.x,z0=one.z
      for(let i=0;i<20;i++)walk.step(.05)
      const now=sports.bodies().find(x=>x.id===b.id),p=walk.info(),sel=walk.crowd.selected.find(r=>r.id===b.number)
      return {held,still:walk.crowd.hold===b.number,moved:Math.hypot(now.x-x0,now.z-z0),turned:Math.cos(sel.a-Math.atan2(sel.x-p.x,sel.z-p.z)),gap:Math.hypot(now.x-p.x,now.z-p.z),
        others:Math.max(...sports.bodies().filter(x=>x.id!==b.id).map(x=>x.speed)),text:document.body.innerText.match(/Hey, I.m [A-Z][a-z]+/)?.[0]}
    })
    assert(out.talk.held&&out.talk.still&&out.talk.moved<.01&&out.talk.turned>.98&&out.talk.gap>=.69,JSON.stringify(out.talk))
    await shoot(page,'8-park-talk',false)
    await page.evaluate(()=>walk.city.close())
    // Stand in the middle of the game for a while.
    await go(0,0)
    out.inside=await page.evaluate(()=>{
      let least=9
      for(let i=0;i<800;i++){walk.step(.05);const p=walk.info();for(const b of sports.bodies())least=Math.min(least,Math.hypot(b.x-p.x,b.z-p.z))}
      const p=walk.info()
      return {least,drift:Math.hypot(p.x-727.26,p.z-444.91),phase:sports.parkState().phase}
    })
    assert(out.inside.least>=.69-1e-6&&out.inside.drift<.7,JSON.stringify(out.inside))
    out.cost=await page.evaluate(()=>sports.timing(1800))
    assert(out.cost.p95<1.5,JSON.stringify(out.cost))
    // Far away the court is put back as it was, and the same game waits.
    const before=await own()
    await go(0,175);await step(page,.3)
    const gone=await page.evaluate(()=>[sports.air().away,sports.owned().length,walk.city.open])
    assert(gone[0]>160,JSON.stringify(gone));assert.deepEqual([gone[1],await prompts()],[0,[1,1,1,1]],JSON.stringify(gone))
    await go(0,95);await step(page,.6)
    const back=await own()
    assert.deepEqual([back.n,back.s.id,back.s.score.a>=before.s.score.a],[6,before.s.id,true])
    const left=await page.evaluate(()=>{walk.things.stop();return {n:sports.owned().length,balls:walk.scene.getObjectsByProperty('name','basketball').length}})
    assert.deepEqual(left,{n:0,balls:0});assert.deepEqual(await prompts(),[1,1,1,1])
    return out
  })
  // Come back after a reload beside the court: the same people go on with the same score.
  await visit('8-reload',async(page,arrive)=>{
    const play=until=>page.evaluate(async until=>{
      sports.park(true)
      for(let i=0;i<2400;i++){
        walk.step(.05)
        const s=sports.parkState()
        if(s&&(until==='game'||s.score.a+s.score.b>=2&&s.phase==='live'))return {id:s.id,score:s.score,line:s.line,phase:s.phase,n:sports.owned().length}
        if(!s)await new Promise(r=>setTimeout(r,30))
      }
    },until)
    const before=await play('score')
    assert(before.n===6&&before.score.a+before.score.b>=2,JSON.stringify(before))
    await step(page,12)
    await arrive()
    const after=await play('game')
    assert.deepEqual([after.id,after.line,after.n],[before.id,before.line,6]);assert(after.score.a>=before.score.a&&after.score.b>=before.score.b)
    await step(page,25)
    const on=await page.evaluate(()=>({restarts:sports.marks().filter(m=>m.kind==='restart').length,known:sports.bodies().every(b=>b.known&&b.drawn)}))
    assert(on.restarts>=1&&on.known,JSON.stringify(on))
    return {before,after,on}
  })
  await visit('5-cost',async page=>{
    const r=await page.evaluate(()=>{const idle=sports.timing(1800);sports.scene('feed-league',1);sports.pass(2);sports.feed([{kind:'restart',actor:'b1'}]);
      return {idle,live:sports.timing(1800),bytes:localStorage.getItem('waterloo.thing.1.sports-rules').length}})
    assert(r.live.mean<=.4&&r.live.p95<=.8,JSON.stringify(r))
    return r
  })
}finally{await browser.close()}
assert.deepEqual(failed,[])
fs.writeFileSync(join(out,'results.json'),JSON.stringify(results,null,2))
