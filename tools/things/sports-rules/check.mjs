// From source: node tools/things/sports-rules/check.mjs 10 ../proof   (ONLY=regex picks trials, CHANNEL picks the browser)
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,sep,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {pack} from '../world-streaming/pack.mjs'

assert.equal(process.argv[2],'10','Milestone 10 is built, and its run repeats the trials of milestones 1 to 9')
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
const noon=Date.parse('2026-06-16T12:00:00-04:00'),results={},failed=[],elsewhere={}
const browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})

async function visit(name,run,when=noon){
  if(only&&!only.test(name))return
  const context=await browser.newContext({viewport:{width:960,height:600},deviceScaleFactor:1}),started=Date.now()
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(300000)
    page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
    // Traffic at the edge of the loaded ground asks the weather layer for a height that is not there yet. That is
    // ground-material-behaviour's own report, which it survives, so it is counted here and does not fail a trial.
    page.on('console',m=>{if(m.type()==='error'){
      if(m.text().startsWith('No weather at the ground Error: Missing height query')){elsewhere[name]=(elsewhere[name]??0)+1;return}
      errors.push(m.text());console.error(m.text())}})
    await page.clock.setFixedTime(when)
    const minute=Math.floor((when-Date.parse(new Date(when-5*3600000).toISOString().slice(0,10)+'T00:00:00-05:00'))/60000)
    await page.addInitScript(minute=>{
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute}))
      let s=12345
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      new MutationObserver((_,o)=>{
        if(document.body?.matches('.ready')&&window.walk){walk.freeze();o.disconnect()}
      }).observe(document,{subtree:true,attributes:true,attributeFilter:['class'],childList:true})
    },when===noon?720:minute)
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),file=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      if(!file)return route.fulfill({path:'index.html',contentType:'text/html'})
      if(file.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,file)})
      if(file==='core.js')return route.fulfill({path:'node_modules/three/build/three.core.js',contentType:'text/javascript'})
      if(file==='conditions')return route.fulfill({json:{clock:when,report:null}})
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
    if(elsewhere[name])console.log('elsewhere',name,elsewhere[name])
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
async function shoot(page,name,which,view=[740.315,3.86,467.395,.526,.3243]){
  for(const wide of which===undefined?[false,true]:[which]){
    await page.evaluate(([wide,[x,y,z,yaw,pitch]])=>{
      const c=walk.chase.camera
      window.savedCamera=c.clone()
      if(wide){
        const k=Math.cos(pitch)
        c.position.set(x,y,z);c.fov=56;c.updateProjectionMatrix()
        c.lookAt(x-k*Math.sin(yaw),y-Math.sin(pitch),z-k*Math.cos(yaw));c.updateMatrixWorld(true)
      }
      walk.render()
    },[wide,view])
    const path=join(out,name+(wide?'-wide':'-close')+'.jpg')
    await page.screenshot({path,quality:92})
    assert(fs.statSync(path).size>10000)
    await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()})
  }
}
/** A few paces from whoever has the ball, to look at hands and feet. */
async function closeup(page,name,turn=.9,who){
  await page.evaluate(([turn,who])=>{
    const all=sports.bodies(),b=sports.ball(),one=all.find(x=>x.id===(who??b.by??sports.marks().at(-1)?.actor))??all[0],c=walk.chase.camera
    const a=walk.crowd.selected.find(r=>r.id===one.number).a+turn
    window.savedCamera=c.clone()
    c.position.set(one.x-3.1*Math.sin(a),one.y+1.7,one.z-3.1*Math.cos(a));c.fov=50;c.updateProjectionMatrix()
    c.lookAt(one.x,one.y+1.25,one.z);c.updateMatrixWorld(true);walk.render()
  },[turn,who])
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
    assert.equal(out.start.n,8,JSON.stringify(await page.evaluate(()=>[sports.air(),walk.info(),walk.waterloo.value.minute])));assert.equal(out.start.s.id.startsWith('park-court/'),true)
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
    assert.deepEqual([back.n,back.s.id,back.s.score.a>=before.s.score.a],[8,before.s.id,true])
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
    assert(before.n===8&&before.score.a+before.score.b>=2,JSON.stringify(before))
    await step(page,12)
    await arrive()
    const after=await play('game')
    assert.deepEqual([after.id,after.line,after.n],[before.id,before.line,8]);assert(after.score.a>=before.score.a&&after.score.b>=before.score.b)
    await step(page,25)
    const on=await page.evaluate(()=>({restarts:sports.marks().filter(m=>m.kind==='restart').length,known:sports.bodies().every(b=>b.known&&b.drawn)}))
    assert(on.restarts>=1&&on.known,JSON.stringify(on))
    return {before,after,on}
  })
  // Milestone 3: the player in the park game. Keys are real key presses.
  const at=(u,v)=>[727.26+.8648*u+.5021*v,444.91-.5021*u+.8648*v]
  const stand=(page,u,v,yaw=.526)=>page.evaluate(async([x,z,yaw])=>{
    if(!await walk.go(x,z,yaw,.1))throw Error('No way')
    await walk.streaming.drain();walk.update(.05,true)
  },[...at(u,v),yaw])
  const where=page=>page.evaluate(()=>{const {x,z}=walk.info(),dx=x-727.26,dz=z-444.91;return {u:dx*.8648-dz*.5021,v:dx*.5021+dz*.8648}})
  const queue=page=>page.evaluate(()=>({...sports.queue(),said:sports.said(),prompt:sports.prompt(),phase:sports.parkState()?.phase,line:sports.parkState()?.line}))
  /** The shipped game, found on the way in, with the player at the sideline view. */
  async function park(page){
    await page.evaluate(()=>{for(let i=0;i<320;i++)walk.step(.05);sports.park(true)});await step(page,1)
    await stand(page,0,95)
    for(let i=0;i<80&&!(await page.evaluate(()=>sports.owned().length));i++){await step(page,.1);await page.waitForTimeout(100)}
    await step(page,20);await stand(page,0,8.5);await step(page,.3)
  }
  async function press(page){await page.keyboard.down('e');await step(page,.05);await page.keyboard.up('e')}
  /** Turn towards a court point and hold W until there. */
  async function walkTo(page,u,v,near=.45,most=400){
    const [x,z]=at(u,v)
    await page.keyboard.down('w')
    const r=await page.evaluate(([x,z,near,most])=>{
      let i=0
      for(;i<most;i++){
        const p=walk.info()
        if(Math.hypot(x-p.x,z-p.z)<near)break
        walk.chase.yaw=Math.atan2(p.x-x,p.z-z);walk.step(.05)
      }
      return i*.05
    },[x,z,near,most])
    await page.keyboard.up('w');await step(page,.05)
    return r
  }
  const face=(page,u,v)=>page.evaluate(([x,z])=>{const p=walk.info();walk.chase.yaw=Math.atan2(p.x-x,p.z-z);walk.p.heading=walk.chase.yaw;walk.step(.05);walk.step(.05)},at(u,v))
  await visit('8-join',async page=>{
    const out={}
    await park(page)
    out.start=await queue(page)
    assert.deepEqual([out.start.phase==='live'||out.start.phase==='dead',out.start.groups.map(g=>g.length),out.start.prompt],[true,[2],'Call next'],JSON.stringify(out.start))
    await shoot(page,'8-join-prompt')
    await press(page);await step(page,.5)
    const early=await queue(page);await step(page,.1);const now=await queue(page)
    assert.deepEqual([early.said,early.groups.at(-1),now.said.length,now.said[0].id,now.prompt],[[],['player'],1,'sports-rules.court.next','Leave the queue'],JSON.stringify([early,now]))
    await shoot(page,'8-join-reply',false)
    out.reply=now.said[0]
    for(let i=0;i<120&&(await queue(page)).phase!=='final';i++)await page.evaluate(()=>{for(let i=0;i<200&&sports.parkState().phase!=='final';i++)walk.step(.05)})
    const final=await page.evaluate(()=>sports.parkState())
    assert.equal(final.phase,'final')
    await step(page,3.2)
    const picked=await queue(page),won=final.line[final.winner].active,lost=final.line[final.winner==='a'?'b':'a'].active
    const [mine,rest]=picked.sides.a.includes('player')?[picked.sides.a,picked.sides.b]:[picked.sides.b,picked.sides.a]
    assert(mine.includes('player'),JSON.stringify(picked));assert.deepEqual([...rest].sort(),[...won].sort());assert(!lost.some(p=>[...mine,...rest].includes(p)))
    assert.equal(picked.said.at(-1).id,'sports-rules.court.picked');assert(picked.call>59)
    out.final={score:final.score,winner:final.winner,sides:picked.sides,said:picked.said.at(-1)}
    await step(page,8);await shoot(page,'8-join-picked')
    out.walk=await walkTo(page,2.5,0,.6)
    const on=await queue(page)
    assert(on.playing&&on.own,JSON.stringify(on))
    // Teammates come on, and the ball goes to a defender and to the player.
    out.check=await page.evaluate(()=>{
      let from,t=0,shown=false
      for(;t<40&&sports.parkState().phase!=='live';t+=.05){walk.step(.05);if(from===undefined&&sports.queue().check.stage)from=t}
      return {total:t,took:t-from,by:sports.ball().by}
    })
    assert(out.check.by==='player'&&out.check.took>=.95&&out.check.took<=5.1,JSON.stringify(out.check))
    await step(page,.3);await face(page,12.4,0);await shoot(page,'8-join-ball')
    const mate=(await page.evaluate(()=>sports.bodies().filter(b=>b.side===sports.queue().own.side)))[0]
    await face(page,mate.u,mate.v)
    out.prompt=(await queue(page)).prompt
    assert(/^Pass to [A-Z]/.test(out.prompt),out.prompt)
    await press(page);await page.evaluate(()=>{for(let i=0;i<60&&sports.ball().mode!=='pass';i++)walk.step(1/60)})
    assert.equal((await page.evaluate(()=>sports.ball().mode)),'pass')
    await shoot(page,'8-join-pass',false)
    // Run to an open place that a teammate has, and time from the moment it is the nearest until it is free.
    // Only an attack that lasts until then counts, so this waits for one.
    const tries=[]
    for(let i=0;i<40&&!tries.some(t=>t.free!==undefined);i++){
      const ready=await page.evaluate(()=>{
        const q=()=>sports.queue(),mine=()=>sports.bodies().filter(b=>b.side===q().own.side)
        for(let i=0;i<400;i++){
          const holder=mine().find(b=>b.id===sports.ball().by),other=mine().find(b=>b.id!==holder?.id)
          // Early in an attack there is time to get there.
          if(holder&&sports.parkState().phase==='live'&&!q().own.held&&Math.abs(holder.u)<8)return {n:other.spot,side:q().own.side}
          walk.step(.05)
        }
      })
      if(!ready)continue
      const spots=[[5.251,0],[6.717,4.015],[6.717,-4.015]].map(p=>p.map(x=>ready.side==='a'?x:-x))
      await page.keyboard.down('Shift');await page.keyboard.down('w')
      tries.push(await page.evaluate(([spots,n])=>{
        const q=()=>sports.queue(),mine=()=>sports.bodies().filter(b=>b.side===q().own.side),to=spots[n],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
        const world=([u,v])=>[727.26+.8648*u+.5021*v,444.91-.5021*u+.8648*v]
        let near,t=0
        for(;t<9;t+=.05){
          const s=sports.parkState(),ball=sports.ball(),own=q().own,me=[own.u,own.v]
          const attack=s.phase==='live'&&(ball.by==='player'||mine().some(b=>b.id===ball.by||b.id===ball.to)||ball.to==='player')
          if(!attack)return {n,lost:t}
          if(near===undefined&&spots.every((p,i)=>i===n||gap(p,me)>=gap(to,me)))near=t
          if(near!==undefined&&!mine().some(b=>b.spot===n||gap([b.u,b.v],to)<1))return {n,near,free:t-near,own:own.spot,gap:gap(me,to)}
          const p=walk.info(),[x,z]=world(to)
          if(gap(me,to)>.5)walk.chase.yaw=Math.atan2(p.x-x,p.z-z)
          walk.step(.05)
        }
        return {n,late:t}
      },[spots,ready.n]))
      await page.keyboard.up('w');await page.keyboard.up('Shift')
    }
    out.share=tries
    await shoot(page,'8-join-share')
    const shared=tries.at(-1)
    assert(shared?.free<=1.5&&shared.own===shared.n&&!tries.some(t=>t.late),JSON.stringify(tries))
    // Play until somebody scores. With the ball the player goes for the rim.
    const before=await page.evaluate(()=>sports.parkState().score)
    let shots=0
    for(let i=0;i<400;i++){
      const q=await page.evaluate(before=>{
        const s=()=>sports.parkState().score,same=()=>s().a===before.a&&s().b===before.b
        for(let i=0;i<20&&same()&&!sports.queue().own.held;i++)walk.step(.05)
        return {same:same(),score:s(),held:sports.queue().own.held,live:sports.parkState().phase==='live',side:sports.queue().own.side}
      },before)
      if(!q.same){out.score=q.score;break}
      if(q.held&&q.live){
        const u=q.side==='a'?12.45:-12.45
        await walkTo(page,u*.72,0,.5,60);await face(page,u,0)
        const p=(await queue(page)).prompt
        if(p==='Shoot'){
          await press(page);shots++
          if(shots===1){await step(page,.15);await shoot(page,'8-join-shoot',false)}
        }
        await step(page,1)
      }else await step(page,.2)
    }
    assert(out.score,'no score');out.shots=shots
    await shoot(page,'8-join-score')
    return out
  })
  await visit('9-away',async page=>{
    const out={}
    await park(page);await press(page);await step(page,1)
    assert.deepEqual((await queue(page)).groups.at(-1),['player'])
    await stand(page,0,48.5)
    // The next game must not call the player in the meantime, so the people already waiting come first.
    const long=await page.evaluate(()=>{
      const has=()=>sports.queue().groups.flat().includes('player')||!!sports.queue().sides&&[...sports.queue().sides.a,...sports.queue().sides.b].includes('player')
      let t=0
      while(t<310&&has()){walk.step(.05);t+=.05}
      return {t,said:sports.said().at(-1).id,away:sports.queue().away,games:sports.parkState().id}
    })
    out.long=long
    assert(Math.abs(long.t-300)<.6&&long.said==='sports-rules.court.dropped',JSON.stringify(long))
    await stand(page,0,8.5);await step(page,.3)
    const back=await queue(page)
    assert.deepEqual([back.groups.flat().includes('player'),back.prompt],[false,'Call next'],JSON.stringify(back))
    await press(page);await step(page,1)
    // The present game is given its last baskets, so that the player's own begins.
    const game=await page.evaluate(()=>sports.win('a',dt=>walk.step(dt))?.phase)
    assert.equal(game,'final')
    await step(page,3.3);await walkTo(page,2.5,0,.6)
    await page.evaluate(()=>{for(let i=0;i<800&&sports.parkState().phase!=='live';i++)walk.step(.05)})
    const on=await queue(page)
    assert(on.playing&&on.phase==='live',JSON.stringify(on))
    await stand(page,0,23.5);await step(page,9.8)
    const still=await queue(page);await shoot(page,'9-away-before',true);await step(page,.4)
    const gone=await queue(page),side=on.own.side,i=on.line[side].active.indexOf('player')
    assert.deepEqual([still.playing,gone.playing,gone.line[side].active.length,gone.line[side].active.includes('player'),gone.respect],[true,false,3,false,on.respect-1],JSON.stringify([on,still,gone]))
    out.replaced={by:gone.line[side].active[i],said:gone.said.at(-1),respect:[on.respect,gone.respect],phase:gone.phase}
    assert.equal(gone.said.at(-1).id,'sports-rules.court.left')
    await step(page,6);await shoot(page,'9-away-after',true)
    // The player walks on as before.
    const a=await where(page);await walkTo(page,6,23.5,.5);const b=await where(page)
    out.moved=b.u-a.u;assert(out.moved>5,JSON.stringify([a,b]))
    await face(page,0,0);await step(page,.2)
    out.six=await page.evaluate(()=>sports.bodies().map(b=>[b.id,b.drawn,b.u,b.v]))
    assert(out.six.length===6&&out.six.every(b=>b[1]),JSON.stringify(out.six))
    return out
  })
  // The same side wins three in a row on the shipped court. Two people are waiting, and in one of the trials the player calls next as well.
  for(const groups of [2,1])await visit('10-stay-'+groups,async page=>{
    await park(page)
    let side='a',names
    const rows=[]
    for(let game=0;game<3;game++){
      if(game===2&&groups===2){await stand(page,0,8.5);await step(page,.3);await press(page);await step(page,1)}
      const r=await page.evaluate(side=>{
        const waiting=sports.queue().groups,s=sports.win(side,dt=>walk.step(dt)),q=sports.queue()
        return {id:s.id,waiting,won:s.line[side].active,lost:s.line[side==='a'?'b':'a'].active,winner:s.winner,score:s.score,wins:q.streak?.wins??0,groups:q.groups}
      },side)
      assert.equal(r.winner,side);names??=r.won
      assert.deepEqual([...r.won].sort(),[...names].sort(),'the same three')
      rows.push(r)
      if(game===2&&groups===2){await step(page,3.2);await walkTo(page,2.5,0,.6)}
      const next=await page.evaluate(old=>{for(let i=0;i<4000&&sports.parkState().id===old;i++)walk.step(.05);return sports.parkState()},r.id)
      assert.notEqual(next.id,r.id)
      r.next=next.line
      side=['a','b'].find(k=>next.line[k].active.filter(p=>names.includes(p)).length===3)
      if(game<2)assert(side,'the winners stay')
    }
    await step(page,10);await shoot(page,'10-stay-'+groups,true)
    const last=rows[2],on=Object.values(last.next).flatMap(l=>l.active),after=await queue(page)
    if(groups===2){
      assert.deepEqual([last.wins,last.groups.at(-1)],[0,names],JSON.stringify(rows))
      assert(!on.some(p=>names.includes(p))&&on.includes('player')&&last.waiting.flat().every(p=>on.includes(p)),'all three sit down')
      assert.deepEqual(after.groups,[names])
    }else{assert.equal(last.wins,3);assert(names.every(p=>on.includes(p)))}
    // Before the last basket: the people who were waiting besides the game's own six.
    return {names,rows:rows.map(({id,won,...r})=>r),waiting:after.groups}
  })
  // Milestone 4: contacts, officials and arguments.
  const official=(page,name,turn=.6)=>page.evaluate(turn=>{
    const o=sports.officials().sort((a,b)=>b.signal-a.signal||a.away-b.away)[0],c=walk.chase.camera,a=o.a+turn
    window.savedCamera=c.clone()
    c.position.set(o.x-3.2*Math.sin(a),o.y+1.6,o.z-3.2*Math.cos(a));c.fov=50;c.updateProjectionMatrix()
    c.lookAt(o.x,o.y+1.15,o.z);c.updateMatrixWorld(true);walk.render()
  },turn).then(()=>page.screenshot({path:join(out,name+'.jpg'),quality:92})).then(()=>page.evaluate(()=>{
    walk.chase.camera.copy(savedCamera);walk.chase.camera.updateMatrixWorld(true);walk.render()}))
  await visit('11-contact',async page=>{
    const out={}
    await page.evaluate(()=>sports.scene('league-play',3))
    out.grades=await page.evaluate(()=>{
      for(let i=0;i<2000&&sports.state().phase!=='live';i++)walk.step(.05)
      const {line}=sports.state(),rows=[]
      for(const speed of [1.49,1.5,6,6.01]){sports.contact(line.b.active[0],line.a.active[0],{speed,shooting:true,set:false});rows.push(sports.desk().contacts.at(-1).real)}
      return rows
    })
    assert.deepEqual(out.grades,[null,'common','common','hard'])
    await stand(page,-9,0)
    await page.evaluate(()=>{sports.scene('bump',1);for(let i=0;i<10;i++)walk.step(.05)})
    await face(page,0,0)
    const before=await where(page)
    await page.keyboard.down('Shift');await page.keyboard.down('w')
    out.run=await page.evaluate(()=>{
      const spot=()=>{const {x,z}=walk.info(),dx=x-727.26,dz=z-444.91;return {u:dx*.8648-dz*.5021,v:dx*.5021+dz*.8648}}
      let t=0
      for(;t<6&&!sports.marks().some(m=>m.kind==='contact');t+=1/60)walk.step(1/60)
      return {t,at:spot(),stagger:sports.stagger(),marks:sports.marks().filter(m=>m.kind==='contact'),desk:sports.desk().contacts}
    })
    await page.evaluate(()=>{for(let i=0;i<9;i++)walk.step(1/60)});await closeup(page,'11-contact-stagger',1.6,out.run.marks[0].target);await shoot(page,'11-contact')
    out.after=await page.evaluate(()=>{
      const spot=()=>{const {x,z}=walk.info(),dx=x-727.26,dz=z-444.91;return [dx*.8648-dz*.5021,dx*.5021+dz*.8648]}
      // Straight ahead somebody is standing, so go past them.
      const from=spot();walk.chase.yaw+=.9;for(let i=0;i<60;i++)walk.step(1/60);const to=spot()
      return {from,to,moved:Math.hypot(to[0]-from[0],to[1]-from[1]),marks:sports.marks().filter(m=>m.kind==='contact').length}
    })
    await page.keyboard.up('w');await page.keyboard.up('Shift')
    const [c]=out.run.desk,[m]=out.run.marks
    assert.deepEqual([out.run.marks.length,out.run.desk.length,c.by,c.real,c.set,c.shooting],[1,1,'player','common',true,false],JSON.stringify(out))
    assert(Math.abs(c.speed-5.8)<.15&&m.gap<=.75&&m.gap>.65&&out.run.stagger>0&&out.run.stagger<=.6,JSON.stringify(out))
    assert(out.after.moved>1.5&&out.after.marks===1,JSON.stringify([before,out.after]))
    return out
  })
  await visit('12-official',async page=>{
    const out=await page.evaluate(()=>({clear:sports.share(true),blocked:sports.share(false)}))
    assert(Math.abs(out.clear-.83)<=.015&&Math.abs(out.blocked-.498)<=.02,JSON.stringify(out))
    await page.evaluate(()=>{sports.scene('league-play',12345);for(let i=0;i<20;i++)walk.step(.05)})
    // Play goes on by itself until an official calls something that happened in it.
    const until=await page.evaluate(()=>{
      const near=[]
      for(let i=0;i<60*400;i++){
        walk.step(1/60)
        const s=sports.state()
        if(s.phase==='live'&&i%15===0)near.push(Math.min(...sports.officials().map(o=>o.away)))
        const c=sports.desk().contacts.at(-1)
        if(c?.real&&!c.judged&&s.phase==='live'){
          // Look from the contact to the whistle, one frame at a time.
          const at=c.at
          while(!sports.desk().contacts.find(x=>x.at===at).judged)walk.step(1/120)
          const now=sports.state()
          if(now.foul?.at===at)return {i,at,contact:c,near,whistle:now.stopped-at,ready:now.ready-at,seen:now.instant-at,phase:now.phase,officials:sports.officials(),foul:now.foul,row:sports.review().filter(r=>/–/.test(r))}
        }
      }
    })
    assert(until,'no foul was called');out.foul=until
    assert.deepEqual([until.whistle,until.ready,until.phase],[250,3000,'dead'],JSON.stringify(until))
    assert(until.seen<275&&until.officials.length===2&&until.officials.every(o=>o.drawn))
    const best=Math.min(...until.officials.map(o=>o.away));out.away=best
    assert(best>=6&&best<=10,JSON.stringify(until.officials))
    await page.evaluate(()=>{for(let i=0;i<18;i++)walk.step(1/60)})
    const signal=await page.evaluate(()=>({row:sports.review().filter(r=>/–/.test(r)),instant:sports.state().instant,up:sports.officials().map(o=>o.signal)}))
    out.line=signal.row;assert(/[Ff]oul/.test(signal.row.join()),JSON.stringify(signal));assert(signal.up.some(x=>x>0))
    await shoot(page,'12-official');await official(page,'12-official-near');await official(page,'12-official-back',3.4)
    const rest=await page.evaluate(at=>{
      const rows={}
      while(sports.state().instant-at<1215)walk.step(1/120);rows.up=sports.officials().some(o=>o.signal>0)
      while(sports.state().instant-at<1290)walk.step(1/120);rows.down=!sports.officials().some(o=>o.signal>0)
      while(sports.state().instant-at<2980)walk.step(1/120);const s=sports.state();rows.early=s.phase
      for(let i=0;i<1200&&sports.state().phase!=='live';i++)walk.step(1/60)
      rows.live=sports.state().phase;rows.restarted=sports.state().instant-at;rows.throws=s.throws
      return rows
    },until.at)
    out.rest=rest;assert.deepEqual([rest.up,rest.down,rest.early,rest.live],[true,true,'dead','live'],JSON.stringify(rest));assert(rest.restarted>=3000)
    until.near.sort((a,b)=>a-b);out.near=[.05,.5,.95].map(k=>until.near[Math.floor(until.near.length*k)]);delete until.near
    // A free throw, whenever the next one comes.
    out.throw=await page.evaluate(()=>{for(let i=0;i<9000&&!(sports.ball().free&&sports.ball().mode==='shot'&&sports.ball().t>.2);i++)walk.step(.05);const b=sports.ball();return {mode:b.mode,free:b.free,from:b.from}})
    if(out.throw.free)await shoot(page,'12-official-throw')
    out.cost=await page.evaluate(()=>{const t=[];for(let i=0;i<600;i++){const a=performance.now();sports.pass(1/60);t.push(performance.now()-a)}t.sort((a,b)=>a-b);return {median:t[300],p95:t[570]}})
    const left=await page.evaluate(()=>{walk.things.stop();return {bodies:sports.owned().length,uniforms:walk.crowd.uniforms.size}})
    assert.deepEqual(left,{bodies:0,uniforms:0})
    return out
  })
  await visit('13-argue',async page=>{
    const out={answers:[]}
    await stand(page,0,8.5)
    await page.evaluate(()=>{sports.scene('league-captain',1);for(let i=0;i<20;i++)walk.step(.05)})
    for(let n=0;n<3;n++){
      const whistle=await page.evaluate(()=>{
        for(let i=0;i<4000;i++){
          if(sports.state().phase==='live'){
            const {line}=sports.state(),before=sports.desk().whistle?.at
            sports.contact(line.b.active[0],line.a.active.at(-1),{speed:3,shooting:false,set:true})
            for(let k=0;k<6;k++)walk.step(.05)
            const w=sports.desk().whistle
            if(w&&w.at!==before)return {at:w.at,officials:sports.officials()}
          }
          walk.step(.05)
        }
      })
      const one=whistle.officials.sort((a,b)=>b.signal-a.signal)[0]
      await stand(page,one.u-Math.sign(one.u||1)*1.7,one.v);await step(page,.1)
      const o=await page.evaluate(id=>sports.officials().find(o=>o.id===id),one.id)
      await face(page,o.u,o.v);await step(page,.1)
      const prompt=(await queue(page)).prompt
      assert.equal(prompt,'Argue',JSON.stringify([n,o,await where(page)]))
      if(n===0)await shoot(page,'13-argue-prompt')
      await press(page);await step(page,.3)
      const s=await page.evaluate(()=>({said:sports.said().at(-1),out:sports.state().out,fouls:sports.state().fouls,prompt:sports.prompt(),phase:sports.state().phase,heard:sports.desk().temper.heard}))
      out.answers.push(s);await shoot(page,'13-argue-'+(n+1),false)
      if(n<2)await official(page,'13-argue-face-'+(n+1))
      assert.notEqual(s.prompt,'Argue')
    }
    assert.deepEqual(out.answers.map(a=>a.said.id.split('.').at(-1)),['heard','technical','ejected'],JSON.stringify(out.answers))
    assert.deepEqual([out.answers[2].out,out.answers[1].fouls.player,out.answers[2].phase],[['player'],1,'dead'])
    // Stay, a little inside the lines so that nobody is walked into.
    await stand(page,0,3)
    out.stay=await page.evaluate(()=>{
      const at=()=>{const {x,z}=walk.info();return [x,z]},from=at(),start=sports.state().instant,until=sports.desk().temper.leaving.until
      let moved=0
      const go=()=>{walk.step(.05);const p=at();moved=Math.max(moved,Math.hypot(p[0]-from[0],p[1]-from[1]))}
      for(let i=0;i<1400&&sports.state().instant<until-60&&sports.state().phase==='dead';i++)go()
      const waits=sports.state().phase
      for(let i=0;i<4;i++)go()
      const s=sports.state()
      return {seconds:(until-start)/1000,waits,phase:s.phase,winner:s.winner,score:s.score,moved}
    })
    assert.deepEqual([out.stay.waits,out.stay.phase,out.stay.winner,out.stay.score],['dead','defaulted','b',{a:0,b:1}],JSON.stringify(out.stay))
    assert(out.stay.seconds>55&&out.stay.moved<.35,JSON.stringify(out.stay))
    const a=await where(page);await walkTo(page,4,3,.6);const b=await where(page)
    assert(b.u-a.u>2,'the player walks on');await shoot(page,'13-argue-after')
    return out
  })
  await visit('13-pickup',async page=>{
    const out={}
    await park(page);await press(page);await step(page,1)
    assert.equal(await page.evaluate(()=>sports.win('a',dt=>walk.step(dt))?.phase),'final')
    await step(page,3.3);await walkTo(page,2.5,0,.6)
    // One contact on the player, and then a wait of so many seconds without another.
    const wait=async seconds=>{await stand(page,-2,-6.2);return page.evaluate(seconds=>{
      const why=[]
      for(let n=0;n<60;n++){
        for(let i=0;i<800&&sports.parkState().phase!=='live';i++)walk.step(.05)
        for(let i=0;i<64;i++)walk.step(.05)
        const s=sports.parkState()
        if(s.phase!=='live'||!sports.queue().playing||sports.desk().contacts.some(c=>c.against==='player')){why.push([s.phase,sports.queue().playing,sports.desk().contacts.length]);continue}
        const by=s.line[sports.queue().own.side==='a'?'b':'a'].active[0]
        if(sports.contact(by,'player',{speed:4,shooting:false,set:true})!=='committed'){why.push('refused');continue}
        const at=s.instant
        const id=s.id
        while(sports.parkState().phase==='live'&&sports.parkState().instant-at<seconds*1000-170)walk.step(.05)
        if(sports.parkState().id!==id||sports.parkState().phase!=='live'){why.push(sports.parkState().phase);continue}
        if(sports.desk().contacts.filter(c=>c.against==='player').length===1&&sports.parkState().phase==='live')return {by,at,b:sports.bodies().find(b=>b.id===by)}
        why.push([sports.desk().contacts.filter(c=>c.against==='player').length,sports.queue().own.held])
      }
      return {why}
    },seconds)}
    for(const [seconds,shown] of [[2.9,true],[3.1,false]]){
      const c=await wait(seconds);assert(c.by,'no quiet moment '+JSON.stringify(c))
      await face(page,c.b.u,c.b.v)
      const now=await page.evaluate(([at,seconds])=>{for(let i=0;i<60&&sports.parkState().instant-at<seconds*1000-1;i++)walk.step(Math.min(.02,(seconds*1000-sports.parkState().instant+at)/1000));return {since:sports.parkState().instant-at,prompt:sports.prompt()}},[c.at,seconds])
      out[seconds]=now;assert(Math.abs(now.since-seconds*1000)<=25,JSON.stringify(now))
      if(!shown){assert.notEqual(now.prompt,'Call foul');await shoot(page,'13-pickup-late',false);continue}
      assert.equal(now.prompt,'Call foul',JSON.stringify(now));await shoot(page,'13-pickup-prompt')
      await page.keyboard.down('e');await step(page,.01);await page.keyboard.up('e');await step(page,.3)
      const s=await queue(page);now.said=s.said.at(-1);now.phase=s.phase
      assert.equal(s.phase,'dead',JSON.stringify(now));assert(/called|refused/.test(now.said.id));await shoot(page,'13-pickup-called')
    }
    // A blow ends the game for the player and costs respect.
    const before=await queue(page)
    out.blow=await page.evaluate(()=>{
      const one=sports.bodies()[0],r=walk.crowd.selected.find(r=>r.id===one.number)
      walk.crowd.encounters.strike(r,walk.p.elapsed,false);for(let i=0;i<6;i++)walk.step(.05)
      return {out:sports.parkState().out,playing:sports.queue().playing,respect:sports.queue().respect,said:sports.said().map(s=>s.id).slice(-2)}
    })
    assert.deepEqual([out.blow.out,out.blow.playing,out.blow.respect],[['player'],false,before.respect-2],JSON.stringify(out.blow))
    return out
  })
  // Milestone 5: benches, a skip, defaults, a whole game and its rating.
  const league=page=>page.evaluate(()=>({...sports.league(),prompt:sports.prompt(),said:sports.said()}))
  const kind=s=>s.said.at(-1)?.id.split('.').at(-1)
  const startClock=page=>page.evaluate(()=>{walk.clockQA.live();walk.clockQA.unpin();const a=sports.now();walk.step(.05);return sports.now()-a})
  /** At the bench of the visitors, once play is on and the player has no ball. */
  async function sitDown(page){
    await stand(page,6,8.5);await face(page,0,0)
    const ready=await page.evaluate(()=>{for(let i=0;i<4000;i++){if(sports.state().phase==='live'&&sports.prompt()==='Come off')return true;if(/^Pass|^Shoot|^Check/.test(sports.prompt()??''))return 'ball';walk.step(.05)}return sports.prompt()})
    if(ready==='ball'){await press(page);await step(page,1);return sitDown(page)}
    assert.equal(ready,true)
  }
  const sub=page=>page.evaluate(()=>{const n=sports.told('substitution');for(let i=0;i<6000&&sports.league().part?.active;i++)walk.step(.05);walk.step(.05);return sports.told('substitution')-n})
  await visit('14-bench',async page=>{
    const out={ticks:await startClock(page)}
    assert.equal(out.ticks,50,'the clock runs')
    await page.evaluate(()=>{sports.scene('league-bench',3);for(let i=0;i<20;i++)walk.step(.05)})
    await sitDown(page);await shoot(page,'14-bench-off')
    await press(page);await step(page,.2);const asked=await league(page)
    assert.deepEqual([kind(asked),asked.asks,asked.prompt,asked.part.active],['waiting',['player'],'Stay on',true],JSON.stringify(asked))
    await press(page);await step(page,.2);const back=await league(page)
    assert.deepEqual([kind(back),back.asks,back.prompt],['staying',[],'Come off'],JSON.stringify(back))
    await press(page);out.changes=await sub(page)
    const seated=await league(page);out.benched={said:seated.said.at(-1),line:seated.line.b,prompt:seated.prompt}
    assert.deepEqual([out.changes>=1,seated.part,kind(seated),seated.prompt],[true,{side:'b',active:false},'benched','Next shift'],JSON.stringify(seated))
    await step(page,4);await shoot(page,'14-bench-seated')
    // In custody the world refuses, and nothing moves.
    const a=await league(page);out.took=await page.evaluate(()=>sports.refused());const b=await league(page)
    assert.deepEqual([kind(b),b.world-a.world,b.instant-a.instant,b.score],['unskipped',0,0,a.score],JSON.stringify([a,b]))
    out.refused={world:b.world-a.world,said:b.said.at(-1).text}
    const from=await league(page);await press(page);const to=await league(page)
    out.skip={world:(to.world-from.world)/1000,match:(to.instant-from.instant)/1000,left:(150000-to.since.b)/1000,from:from.score,to:to.score,said:to.said.at(-1).text,bench:to.line.b.bench,clock:[from.clock,to.clock]}
    assert.equal(kind(to),'skipped',JSON.stringify(to));assert.equal(to.world-from.world,to.instant-from.instant)
    assert(Math.abs(out.skip.left-60)<=.06&&out.skip.world>2&&to.line.b.bench[0]==='player',JSON.stringify(out.skip))
    assert(to.score.a>=from.score.a&&to.score.b>=from.score.b,JSON.stringify(out.skip))
    const people=await page.evaluate(()=>{walk.step(.05);return sports.bodies(true).map(b=>[b.id,b.drawn,b.waits])})
    assert(people.length===13&&people.every(p=>p[1]),JSON.stringify(people));await shoot(page,'14-bench-later')
    out.on=await page.evaluate(()=>{const a=sports.league().instant;for(let i=0;i<4000&&!sports.league().part.active;i++)walk.step(.05);walk.step(.05);return {after:(sports.league().instant-a)/1000,said:sports.said().at(-1)}})
    assert(out.on.after>=59&&out.on.after<110&&out.on.said.id.endsWith('.on'),JSON.stringify(out.on))
    // The player was never moved, and walks on to play.
    const p=await where(page);assert(Math.hypot(p.u-6,p.v-8.5)<.4,JSON.stringify(p))
    await walkTo(page,3,3,.6);await step(page,1);out.walked=await where(page);await shoot(page,'14-bench-on',true)
    const other=await page.evaluate(()=>{sports.scene('league-play',5);return sports.league().line.a.bench.length});assert.equal(other,0)
    return out
  })
  await visit('15-default',async page=>{
    const out={}
    out.cut=await page.evaluate(()=>{
      const go=k=>{for(let i=0;i<k*20;i++)walk.step(.05)},m=()=>sports.service().match('league-play/2')
      sports.scene('league-play',2);go(6);const {line}=sports.state(),rows=[]
      for(const p of line.b.active.slice(0,2)){m().leave(p,'hurt');rows.push({n:sports.state().line.b.active.length,phase:sports.state().phase,score:sports.state().score,winner:sports.state().winner});go(3)}
      return rows
    })
    assert.deepEqual(out.cut,[{n:4,phase:out.cut[0].phase,score:out.cut[0].score,winner:null},{n:3,phase:'defaulted',score:{a:1,b:0},winner:'a'}],JSON.stringify(out.cut))
    assert(['live','dead'].includes(out.cut[0].phase));await shoot(page,'15-default',true)
    await startClock(page)
    out.wait=await page.evaluate(()=>{
      const side=(k,n)=>({name:k,players:Array.from({length:n},(_,i)=>k+(i+1))}),start=sports.now()-598000
      sports.opened('wait',{start,sides:{a:side('a',5),b:side('b',3)}});sports.pass(.05)
      const at=()=>({since:sports.now()-start,phase:sports.state().phase,score:sports.state().score})
      while(sports.now()-start<599000)walk.step(.05);const early=at()
      while(sports.now()-start<600000)walk.step(.05);walk.step(.05);return [early,at()]
    })
    assert.deepEqual(out.wait.map(w=>[w.phase,w.score]),[['gathering',{a:0,b:0}],['defaulted',{a:1,b:0}]],JSON.stringify(out.wait));assert.equal(out.wait[0].since,599000)
    out.spirit=await page.evaluate(()=>{
      sports.scene('league-bench',7);for(let i=0;i<80;i++)walk.step(.05)
      const {line}=sports.state()
      sports.contact(line.b.active[1],undefined,{foul:'technical'});const one={...sports.league().spirit}
      sports.contact(line.a.active[0],line.b.active[1],{foul:'flagrant'});return [one,{...sports.league().spirit},sports.state().out,line.a.active[0]]
    })
    assert.deepEqual([out.spirit[0],out.spirit[1],out.spirit[2]],[{a:8,b:6},{a:1,b:6},[out.spirit[3]]],JSON.stringify(out.spirit))
    return out
  })
  await visit('15-stopped',async page=>{
    const out={}
    await startClock(page)
    out.first=await page.evaluate(()=>{
      sports.scene('league-full',4);sports.late(1,30)
      while(sports.league().clock>1000)walk.step(.05)
      const before=sports.league(),m=sports.service().match('league-full/4');m.suspend('storm');for(let i=0;i<20;i++)walk.step(.05)
      const during=sports.league();sports.storm(true);sports.pass(896);const last=sports.league();sports.pass(4)
      return {before:{clock:before.clock,score:before.score},during:{phase:during.phase,clock:during.clock},last:last.phase,after:sports.state().phase,again:sports.week('league-full/4/replay'),start:sports.state().start}
    })
    const {first}=out
    assert.deepEqual([first.during.phase,first.last,first.after,first.again.phase,first.again.score,first.again.start-first.start],['suspended','suspended','abandoned','planned',{a:0,b:0},604800000],JSON.stringify(first))
    assert(first.before.clock<=1000&&first.before.clock>900&&first.during.clock===first.before.clock&&first.before.score.a>0)
    out.half=await page.evaluate(()=>{
      sports.scene('league-full',5);sports.late(1,20)
      while(sports.state().phase!=='break')walk.step(.05)
      const score=sports.league().score;sports.storm(true);walk.step(.5);for(let i=0;i<12;i++)walk.step(.05)
      const phase=sports.state().phase;sports.pass(901);return {score,phase,after:sports.state().phase,end:sports.state().score,again:sports.week('league-full/5/replay')??null}
    })
    assert.deepEqual([out.half.phase,out.half.after,out.half.end,out.half.again],['suspended','final',out.half.score,null],JSON.stringify(out.half))
    // A storm over the shipped park game, and a clear minute after it.
    // The replay planned for next week does not keep it away.
    await park(page)
    out.park=await page.evaluate(()=>{
      const until=(f,n)=>{let i=0;for(;i<n&&!f();i++)walk.step(.05);return i*.05}
      until(()=>sports.parkState().phase==='live',3000);sports.weather(true);const stop=until(()=>sports.parkState().phase==='suspended',60)
      for(let i=0;i<200;i++)walk.step(.05)
      return {stop,away:sports.bodies().map(b=>[b.u,b.v]),row:sports.review().filter(r=>/–/.test(r))}
    })
    await shoot(page,'15-stopped-park')
    out.back=await page.evaluate(()=>{sports.weather(false);let i=0;for(;i<2000&&sports.parkState().phase==='suspended';i++)walk.step(.05);const wait=i*.05;for(i=0;i<1200&&sports.parkState().phase!=='live';i++)walk.step(.05);return {wait,live:sports.parkState().phase}})
    assert(out.park.stop<=.6&&out.park.away.every(b=>Math.abs(b[1])>5.5),JSON.stringify(out.park));assert(/[Ss]topped/.test(out.park.row.join()),JSON.stringify(out.park.row))
    assert(out.back.wait>=59&&out.back.wait<61.5&&out.back.live==='live',JSON.stringify(out.back))
    return out
  })
  await visit('15-full',async page=>{
    const out={}
    await page.evaluate(()=>{sports.scene('league-full',11);for(let i=0;i<20;i++)walk.step(.05)})
    // Every part of a league game is played by the drawn bodies, at ten steps a second for most of it.
    out.first=await page.evaluate(()=>{
      const n=()=>sports.told('substitution')
      let i=0;for(;i<6000&&!n();i++)walk.step(.05)
      return {at:sports.state().instant/1000,line:sports.state().line}
    })
    await step(page,1.4);await shoot(page,'15-full-change')
    out.game=await page.evaluate(()=>{
      const on={},rows=[];let last='',t=0,least=9
      for(;t<4200;t+=.5){
        sports.pass(.5);const s=sports.league(),key=s.phase==='break'?'break':s.period+(s.overtime?'+':'')
        if(s.phase==='live')for(const k of ['a','b'])for(const p of s.line[k].active)on[p]=(on[p]??0)+.5
        const all=sports.bodies().filter(b=>b.speed>0);if(s.phase==='live')for(const a of all)for(const b of all)if(a!==b)least=Math.min(least,Math.hypot(a.u-b.u,a.v-b.v))
        if(key!==last){rows.push([key,Math.round(t),s.score.a,s.score.b]);last=key}
        if(['final','defaulted'].includes(s.phase))break
      }
      const s=sports.state();return {t,rows,least,phase:s.phase,score:s.score,played:Object.values(on).sort((a,b)=>a-b),changes:sports.told('substitution'),fouls:s.team,spirit:s.spirit,finals:sports.finals().at(-1)}
    })
    assert.equal(out.game.phase,'final',JSON.stringify(out.game));assert.equal(out.game.played.length,14);assert(out.game.played[0]>300&&out.game.changes>=20,JSON.stringify(out.game))
    assert(out.game.least>.449,String(out.game.least));assert.deepEqual(out.game.rows.map(r=>r[0]).slice(0,3),['1','break','2'],JSON.stringify(out.game.rows))
    assert.deepEqual(out.game.finals.spirit,[out.game.spirit.a,out.game.spirit.b])
    await step(page,8);await shoot(page,'15-full-final',true)
    out.cost=await page.evaluate(()=>{sports.scene('league-full',12);for(let i=0;i<40;i++)walk.step(.05);const a=performance.now();for(let i=0;i<1800;i++)sports.pass(1/60);return {mean:(performance.now()-a)/1800}})
    assert(out.cost.mean<1.5,JSON.stringify(out.cost))
    return out
  })
  await visit('15-overtime',async page=>{
    const out={}
    await page.evaluate(()=>{sports.scene('league-bench',9);sports.late(2,45)})
    // The side behind is given baskets until the scores are level at the end.
    out.level=await page.evaluate(()=>{
      const m=sports.service().match(sports.state().id),trace=[];let given=0
      for(let i=0;i<6000&&sports.league().period===2&&sports.league().phase!=='final';i++){
        const s=sports.state(),d=s.score.a-s.score.b
        if(s.phase==='live'&&d&&(s.clock<40000)){
          const [side,points]=Math.abs(d)===1?[d>0?'b':'a',3]:[d>0?'b':'a',Math.abs(d)===3?3:2]
          given+=m.event({source:'level',serial:(s.serials.level??0)+1,instant:s.instant,kind:'score',actor:s.line[side].active[1],data:{points}})==='committed'
        }
        walk.step(.05)
        const b=sports.ball(),row=[s.phase,b.mode,b.by,b.to].join();if(trace.at(-1)?.[1]!==row)trace.push([s.instant,row,+b.u.toFixed(2),+b.v.toFixed(2),+b.h.toFixed(2),s.clock,s.ball,s.ready,s.throws])
      }
      window.trail={trace:trace.slice(-14),ball:sports.ball(),bodies:sports.bodies(true).map(b=>[b.id,b.side,b.waits,b.u,b.v,b.speed,b.purpose,b.action])}
      return {given,score:sports.league().score}
    })
    out.over=await page.evaluate(()=>{for(let i=0;i<3000&&!sports.league().overtime&&sports.league().phase!=='final';i++)walk.step(.05);walk.step(.2);return {...sports.league(),row:sports.review().filter(r=>/–/.test(r))}})
    if(out.over.overtime){await step(page,2);await shoot(page,'15-overtime')}
    out.end=await page.evaluate(()=>{const seen=[];for(let i=0;i<20000&&sports.league().phase!=='final';i++){walk.step(.05);const s=sports.league();if(seen.at(-1)?.[0]!==s.period)seen.push([s.period,s.clock])}return {seen,score:sports.league().score,phase:sports.league().phase}})
    assert(out.over.overtime&&/OT/.test(out.over.row.join()),JSON.stringify([out.over,await page.evaluate(()=>window.trail)]));assert(out.end.phase==='final'&&out.end.score.a!==out.end.score.b,JSON.stringify(out.end))
    assert.equal(out.end.seen[0][0],3)
    // The player is the visitors' captain, and has a minute to rate the other side.
    const o=await page.evaluate(()=>{for(let i=0;i<60;i++)walk.step(.05);return sports.officials()[0]})
    await stand(page,o.u-Math.sign(o.u||1)*1.8,o.v);await step(page,.1)
    const now=await page.evaluate(id=>sports.officials().find(x=>x.id===id),o.id);await face(page,now.u,now.v)
    const start=await league(page);out.rate=[{prompt:start.prompt,spirit:start.spirit}];assert.match(start.prompt??'',/^Rate opponents/,JSON.stringify([start,now,await where(page)]))
    assert.equal(start.captains.b,'player');await shoot(page,'15-rate-prompt',false)
    for(let i=0;i<3;i++){await press(page);await step(page,.2);const s=await league(page);out.rate.push({prompt:s.prompt,spirit:s.spirit,said:s.said.at(-1)?.text})}
    const part=out.rate.slice(1).map(r=>r.spirit.a);assert.deepEqual([part[0]-part[1],part[1]-part[2]],[1,1],JSON.stringify(out.rate));await shoot(page,'15-rate-given',false)
    await stand(page,0,13);await step(page,.3);await stand(page,now.u-Math.sign(now.u||1)*1.8,now.v);await face(page,now.u,now.v);const late=await league(page)
    assert(!/^Rate/.test(late.prompt??''),'walking away settles it');assert.deepEqual(await page.evaluate(()=>sports.finals().at(-1).spirit),[part[2],late.spirit.b])
    return out
  })
  // Milestone 6: games that go on by themselves, seen from their start, half way and with the player in them.
  const hall=[-330.928,8.985,-267.635,2.6896,.3807],tip=Date.parse('2027-01-22T20:00:00-05:00'),arrivals={}
  /** Go to level 1 of the PAC, at the side of the varsity court. */
  const enterGym=page=>page.evaluate(async()=>{
    const w=walk,x=-329.534,z=-247.904
    await w.go(x,z,1.2796,0)
    const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='PAC'),1)
    await r.ready
    w.rooms.enter(r);w.p.teleport(x,r.y,z,1.2796);w.chase.place(1.2796,0)
    await w.streaming.drain();w.update(0,true);w.render()
    const i=w.info()
    return {x:i.x,y:i.y,z:i.z,blocked:!!i.blocked,room:r.at(x,z),floor:r.y,yaw:r.yaw}
  })
  const told=s=>({score:s.score,fouls:s.fouls,team:s.team,period:s.period,phase:s.phase,clock:s.clock,line:s.line})
  /** Watch the drawn game for some seconds, and measure its bodies and its ball. */
  const watch=(page,seconds)=>page.evaluate(async seconds=>{
    let least=9,unseen=0,checks=0,fast=0,sunk=0,apart=9
    // The baskets from before the player came have been told already.
    const last=new Map(),told=()=>sports.told('score'),before=sports.rims().length?0:told()
    for(let i=0;i<seconds*20;i++){
      walk.step(.05)
      if(i%4)continue
      const w=sports.watched(),p=walk.p
      checks++
      for(const [k,a] of w.bodies.entries()){
        if(!a.drawn)unseen++
        for(const b of w.bodies.slice(k+1))least=Math.min(least,Math.hypot(a.u-b.u,a.v-b.v))
        const was=last.get(a.id);if(was)fast=Math.max(fast,Math.hypot(a.u-was.u,a.v-was.v)/.2)
        last.set(a.id,a);sunk=Math.max(sunk,Math.abs(a.y-w.state.place.y));apart=Math.min(apart,Math.hypot(a.x-p.x,a.z-p.z))
      }
    }
    const w=sports.watched(),rims=sports.rims()
    return {checks,bodies:w.bodies.length,least,unseen,fast,sunk,apart,rims:rims.length,worst:Math.max(0,...rims.map(m=>Math.abs(m.off))),
      cast:rims.filter(m=>m.cast===m.actor).length,made:rims.filter(m=>m.made).length,scores:told()-before,elsewhere:sports.notices().filter(e=>e.type==='score').length-told()}
  },seconds)
  function sound(m){
    assert(m.unseen===0&&m.least>=.449&&m.fast<8.5&&m.sunk<.01&&m.apart>=.65,JSON.stringify(m))
    assert(m.rims>0&&m.worst<=250&&m.cast>=m.rims*.8,JSON.stringify(m))
  }
  await visit('16-start',async page=>{
    const out={pose:await enterGym(page)}
    assert(!out.pose.blocked,JSON.stringify(out.pose))
    out.ticks=await startClock(page);out.spares=[await page.evaluate(()=>sports.spares())]
    out.fixture=await page.evaluate(async()=>{const f=await sports.fixture();for(let i=0;i<10;i++)walk.step(.05);return {...f,world:new Date(sports.now()).toISOString(),row:f.row.slice(1)}})
    const first=await page.evaluate(()=>sports.watched()),{sheet}=out.fixture
    // Milestone 7: the calendar itself opened this game, with both rosters under the right names.
    assert.deepEqual(first.state.names,{a:'Waterloo Warriors',b:'Ontario Tech Ridgebacks'});assert(out.fixture.off<.01,String(out.fixture.off))
    assert.deepEqual([sheet.a.length,sheet.b.length,out.fixture.residents.length],[10,10,2]);assert(out.fixture.residents.every(([,name])=>name))
    assert(sheet.a.slice(2).every(p=>p.startsWith('guest/waterloo-warriors/mens-basketball/'))&&sheet.b.every(p=>p.startsWith('guest/ontario-tech-ridgebacks/mens-basketball/')))
    assert.deepEqual(first.bodies.filter(b=>!b.judge).map(b=>b.side+' '+b.id).sort(),[...sheet.a.map(p=>'a '+p),...sheet.b.map(p=>'b '+p)].sort())
    assert(first.drawn&&first.listed&&first.state.instant<2000,JSON.stringify([out,first.state]))
    out.spares.push(await page.evaluate(()=>sports.spares()));assert.deepEqual(out.spares,[2,0],'practice balls are put away')
    await shoot(page,'16-start',undefined,hall)
    out.watched=await watch(page,75);sound(out.watched);assert.equal(out.watched.made,out.watched.scores,'every basket is seen')
    out.line=(await read(page)).rows.map(r=>r.text);await shoot(page,'16-first',undefined,hall)
    // Most of the hour passes while the player waits, and the last minute of it is watched again.
    out.skipped=await page.evaluate(to=>walk.city.elapse((to-sports.now())/60000,'sports'),tip+3582000)
    await page.evaluate(()=>{for(let i=0;i<4;i++)walk.step(.05)});await shoot(page,'16-after-skip',undefined,hall)
    const end=await page.evaluate(to=>{while(sports.now()<to)walk.step(.05);return sports.watched()},tip+3642050)
    arrivals.start=[end.state.instant,told(end.state)];out.at=[end.state.instant,end.state.clock,end.state.period,end.state.score]
    assert(end.drawn&&end.listed);await shoot(page,'16-start-at-21-00-42',undefined,hall)
    return out
  },tip)
  await visit('16-late',async page=>{
    const out={pose:await enterGym(page)};out.ticks=await startClock(page)
    const s=await page.evaluate(async to=>{await walk.city.elapse((to-sports.now())/60000,'sports');await sports.fixture();walk.step(.05);return sports.watched()},tip+3642000)
    out.world=new Date(s.world).toISOString();arrivals.late=[s.state.instant,told(s.state)]
    out.at=[s.state.instant,s.state.clock,s.state.period,s.state.score,s.state.fouls]
    assert(s.listed&&Math.abs(s.state.clock-420000)<14000,JSON.stringify(s.state))
    // They are on their places in the first picture.
    // The watch looks for games four times a second, so and the crowd picks whom to draw as often, so everybody is there within a second.
    out.steps=await page.evaluate(()=>{let n=1;const all=()=>{const w=sports.watched();return w.drawn&&w.bodies.every(b=>b.drawn)};while(!all()&&n<40){walk.step(.05);n++}return n});assert(out.steps<=20,'drawn after '+out.steps+' steps')
    const placed=(await page.evaluate(()=>sports.watched())).bodies;assert(placed.every(b=>b.drawn)&&placed.length===23,JSON.stringify(placed.map(b=>b.drawn)))
    await shoot(page,'16-late',undefined,hall)
    out.watched=await watch(page,100);sound(out.watched);assert.equal(out.watched.made,out.watched.scores)
    out.line=(await read(page)).rows.map(r=>r.text);await shoot(page,'16-late-play',undefined,hall)
    if(arrivals.start){assert.deepEqual(arrivals.late,arrivals.start);out.same=true}
    return out
  },tip+3642000)
  await visit('18-join',async page=>{
    const out={ticks:await startClock(page)};await stand(page,0,40)
    const begun=await page.evaluate(()=>{sports.halfway(1500000);for(let i=0;i<20;i++)walk.step(.05);return sports.watched()})
    assert(begun.drawn&&begun.listed&&!begun.part&&begun.state.score.a+begun.state.score.b>20,JSON.stringify(begun.state))
    out.before=begun.state.score;await stand(page,6,8.5);await face(page,0,0);await step(page,.6)
    const seated=await page.evaluate(()=>sports.watched());out.seated={part:seated.part,listed:seated.listed,score:seated.state.score,said:await page.evaluate(()=>sports.said().at(-1))}
    assert.deepEqual([seated.part,seated.listed,seated.state.score],[{side:'b',active:false},false,begun.state.score],JSON.stringify(out.seated));await shoot(page,'18-join-bench')
    // The wait for a turn is skipped as in milestone 5.
    const next=await page.evaluate(()=>{for(let i=0;i<4000&&sports.prompt()!=='Next shift';i++)walk.step(.05);return sports.prompt()});assert.equal(next,'Next shift');await press(page);await step(page,.2)
    out.on=await page.evaluate(()=>{const a=sports.watched().state.instant;for(let i=0;i<8000&&!sports.watched().part.active;i++)walk.step(.05);const w=sports.watched();return {part:w.part,after:(w.state.instant-a)/1000,score:w.state.score,said:sports.said().at(-1)}})
    assert(out.on.part.active,JSON.stringify(out.on))
    // Near the rim the player waits for a pass, and shoots until one drops.
    out.tries=[]
    for(let n=0;n<14;n++){
      const w=await page.evaluate(()=>sports.watched()),k=1
      await stand(page,-9.6*k,.8);await face(page,-12.45*k,0)
      const got=await page.evaluate(()=>{for(let i=0;i<5000;i++){const p=sports.prompt();if(p==='Shoot')return p;if(sports.watched().state.phase==='final')return 'final';walk.step(.05)}return sports.prompt()})
      if(got!=='Shoot'){out.tries.push(got);break}
      const a=await page.evaluate(()=>sports.watched().state.score);await shoot(page,'18-join-shot',false);await press(page)
      const b=await page.evaluate(()=>{const m=sports.marked().length;for(let i=0;i<80;i++){walk.step(.05);const r=sports.marked().slice(m).find(m=>m.kind==='rim'&&m.actor==='player');if(r){walk.step(.05);return {made:r.made,score:sports.watched().state.score}}}return null})
      out.tries.push(b&&{made:b.made,from:a.b,to:b.score.b})
      if(b?.made){assert.equal(b.score.b,a.b+2);break}
    }
    assert(out.tries.at(-1)?.made,JSON.stringify(out.tries))
    const kept=await page.evaluate(()=>sports.watched().state);await shoot(page,'18-join-scored')
    // More than fifteen metres off for ten seconds is leaving.
    await stand(page,0,26);const left=await page.evaluate(()=>{for(let i=0;i<260&&!sports.watched().listed;i++)walk.step(.05);return {...sports.watched(),said:sports.said().at(-1)}})
    out.left={listed:left.listed,part:left.part,score:left.state.score,said:left.said,drawn:left.drawn,instant:left.state.instant}
    assert(left.listed&&!left.part&&left.drawn&&left.state.score.a>=kept.score.a&&left.state.score.b>=kept.score.b,JSON.stringify(out.left));await shoot(page,'18-join-left')
    const n=await page.evaluate(()=>sports.notices().length),m=await page.evaluate(()=>{const n=sports.rims().length;for(let i=0;i<1600;i++)walk.step(.05);return sports.rims().slice(n).map(r=>Math.abs(r.off??999))})
    out.goesOn={rims:m.length,worst:Math.max(0,...m)};assert(m.length>1&&m.every(x=>x<=250),JSON.stringify(m))
    out.end=await page.evaluate(async()=>{await walk.city.elapse(60,'sports');for(let i=0;i<4;i++)walk.step(.05);const w=sports.watched();return {phase:w.state.phase,score:w.state.score,finals:w.finals}})
    assert.equal(out.end.phase,'final');assert.equal(out.end.finals.length,1);assert(out.end.score.a>=left.state.score.a&&out.end.score.b>=left.state.score.b)
    assert.deepEqual(out.end.finals[0].score,[out.end.score.a,out.end.score.b]);await shoot(page,'18-join-final')
    return out
  })
  // Milestone 7: leagues, tables and the calendar.
  const autumn=Date.parse('2026-09-17T12:00:00-04:00')
  await visit('19-league',async(page,arrive)=>{
    const out={}
    out.signed=await page.evaluate(()=>[sports.signUp({id:'autumn',rules:'basketball-league',first:'2026-09-17'}).status,sports.signUp({id:'autumn',rules:'basketball-league',first:'2026-09-17'}).status])
    assert.deepEqual(out.signed,['committed','duplicate'])
    const games=await page.evaluate(()=>sports.schedule('autumn')),teams=[...new Set(games.flatMap(g=>[g.a,g.b]))],dates=[...new Set(games.map(g=>g.date))]
    out.games=[games.length,teams.length,dates[0],dates.at(-1),teams.map(t=>games.filter(g=>g.a===t||g.b===t).length)]
    assert.deepEqual(out.games,[21,7,'2026-09-17','2026-10-29',[6,6,6,6,6,6,6]])
    for(const d of dates)assert.equal(new Set(games.filter(g=>g.date===d).flatMap(g=>[g.a,g.b])).size,6)
    out.ticks=await startClock(page);assert.equal(out.ticks,50)
    out.wait=await page.evaluate(()=>sports.waitFor('2026-11-13'));assert(out.wait.now>='2026-11-13T05:00',out.wait.now)
    const end=await page.evaluate(()=>({games:sports.schedule('autumn'),table:sports.table('autumn'),finals:sports.finals().filter(f=>f.id.startsWith('autumn/')),told:sports.notices().filter(e=>e.type==='table'&&e.match==='autumn').length,
      varsity:sports.finals().filter(f=>/^(warriors|laurier)-/.test(f.id)).map(f=>f.id),due:sports.audit().matches.filter(m=>m.start>Date.parse('2026-09-17T12:00:00-04:00')&&m.start<Date.parse('2026-11-13T00:00:00-05:00')).map(m=>m.id)}))
    const semi=end.games.filter(g=>g.stage==='semi'),last=end.games.filter(g=>g.stage==='final'),champion=end.table.filter(r=>r.champion)
    out.playoffs=[semi.map(g=>g.date),last.map(g=>g.date),champion.map(r=>r.name),end.finals.filter(f=>f.title).length];out.table=end.table.map(r=>[r.rank,r.name,r.played,r.won,r.lost,r.points,r.for,r.against,r.spirit])
    assert.deepEqual([semi.map(g=>g.date),last.map(g=>g.date),champion.length,end.finals.length,end.told,end.finals.filter(f=>f.title).length],[['2026-11-05','2026-11-05'],['2026-11-12'],1,24,24,1])
    // The schools' own games of those weeks were played as well, each of them once.
    out.varsity=end.varsity.length;assert.deepEqual([...end.varsity].sort(),[...end.due].sort())
    await arrive();const back=await page.evaluate(()=>({table:sports.table('autumn'),finals:sports.finals().filter(f=>f.id.startsWith('autumn/')).length,again:sports.report('autumn',{game:'autumn/final',score:[1,0]})}))
    assert.deepEqual(back,{table:end.table,finals:24,again:'duplicate'});out.reload='same table'
    return out
  },autumn)
  await visit('19-rosters',async page=>{
    const out=await page.evaluate(()=>{
      const own=n=>Array.from({length:n},(_,i)=>`guest/waterloo-warriors/mens-basketball/${i+1}`),teams=n=>['A','B','C'].map((id,i)=>({id,name:id,players:i?[]:own(n)}))
      const ask=(id,first,n)=>sports.signUp({id,rules:'basketball-league',first,division:'highest',teams:teams(n)}).status
      return {season:[ask('in-one','2026-10-15',1),ask('in-two','2026-10-15',2)],outside:[ask('out-two','2027-05-06',2),ask('out-three','2027-05-06',3)]}
    })
    assert.deepEqual(out,{season:['committed','invalid'],outside:['committed','invalid']});return out
  },autumn)
  await visit('20-ties',async page=>{
    const out=await page.evaluate(()=>{
      const run=(id,spirit)=>{
        sports.signUp({id,rules:'basketball-league',first:'2026-10-01',teams:['A','B','C'].map(t=>({id:t,name:'Team '+t,players:[]}))})
        const enter=([a,b,x,y])=>{const g=sports.schedule(id).find(g=>[g.a,g.b].sort().join()===[a,b].sort().join()),same=g.a===a;return sports.report(id,{game:g.id,score:same?[x,y]:[y,x],spirit:[spirit[g.a],spirit[g.b]]})}
        const status=[['A','B',66,54],['B','C',66,54],['C','A',66,60]].map(enter),rows=sports.table(id),again=enter(['A','B',66,54])
        return {status,again,same:JSON.stringify(rows)===JSON.stringify(sports.table(id)),rows:rows.map(r=>[r.team,r.points,r.for,r.against,+(r.for/r.against).toFixed(3),r.spirit])}
      }
      return {level:run('level',{A:7,B:7,C:7}),kinder:run('kinder',{A:7,B:7,C:8})}
    })
    assert.deepEqual(out.level,{status:Array(3).fill('committed'),again:'duplicate',same:true,rows:[['A',2,126,120,1.05,7],['B',2,120,120,1,7],['C',2,120,126,.952,7]]})
    assert.deepEqual([out.kinder.again,out.kinder.same,out.kinder.rows.map(r=>r[0])],['duplicate',true,['C','A','B']]);return out
  },autumn)
  await visit('21-audit',async page=>{
    const {all,derby}=await page.evaluate(()=>({all:sports.audit(),derby:sports.audit([['athletics.uwaterloo.ca','mens-soccer','1','2026-10-02T18:00:00','Warrior Field','Laurier Golden Hawks'],['laurierathletics.com','mens-soccer','2','2026-10-02T18:00:00','Warrior Field','Waterloo']])}))
    const out={rows:all.rows,schools:all.schools,matches:all.matches.length,waiting:all.waiting,rejected:all.rejected,football:all.matches.filter(m=>['warriors-9407','laurier-10589'].includes(m.row)).map(m=>m.id),derby:derby.matches.map(m=>[m.id,m.aliases,m.home])}
    assert.deepEqual([out.rows,out.schools,out.matches,out.waiting,out.rejected.length,out.football.length],[249,{warriors:132,laurier:117},246,0,3,2])
    assert.deepEqual(out.derby,[['warriors-1/2026-10-02',['laurier-2/2026-10-02'],'waterloo-warriors']])
    out.table=await page.evaluate(()=>{const t=performance.now(),rows=sports.table('oua/mens-basketball/2026');return {ms:performance.now()-t,rows:rows.map(r=>[r.rank,r.name,r.played,r.won,r.lost,r.points])}})
    assert(out.table.rows.some(r=>r[1]==='Waterloo Warriors'));return out
  },Date.parse('2027-01-22T12:00:00-05:00'))
  // Milestone 8: what people remember, feel and say.
  const mind=(page,ids)=>page.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,sports.mind(id)])),ids)
  /** Frames and the time that a town needs to answer, until no result is waiting for its people. */
  async function remembered(page,most=80){
    for(let i=0;i<most;i++){if(!(await page.evaluate(()=>sports.owed().length)))return i;await step(page,.5);await page.waitForTimeout(60)}
    throw Error('still owed '+JSON.stringify(await page.evaluate(()=>sports.owed())))
  }
  /** The shipped park game from its first restart. Somebody ends it with baskets for one side. */
  async function fromStart(page){
    await park(page)
    const {phase}=await page.evaluate(()=>sports.parkState())
    assert(phase!=='final',phase)
  }
  const end=(page,side)=>page.evaluate(side=>{const s=sports.win(side,dt=>walk.step(dt));return s&&{id:s.id,score:s.score,winner:s.winner,line:s.line}},side)
  await visit('22-park',async page=>{
    const out={};await fromStart(page)
    const [one,two]=await page.evaluate(()=>sports.onlook([[-3,-9],[3,-9]]))
    out.spots=[one,two].map(o=>o.blocked);assert.deepEqual(out.spots,[false,false])
    await step(page,75)
    const [three]=await page.evaluate(()=>sports.onlook([[0,-9]]));assert(!three.blocked)
    out.five=await page.evaluate(ids=>{for(let i=0;i<8000&&sports.parkState().phase!=='final';i++){walk.step(.05);const l=sports.looks();if(ids.every(id=>l[id]?.[0]>=300))break}return sports.looks()},[one.id,two.id])
    assert([one,two].every(o=>out.five[o.id]?.[0]>=300),JSON.stringify(out.five));await shoot(page,'22-watchers')
    const line=await page.evaluate(()=>sports.parkState().line),six=[...line.a.active,...line.b.active];assert.equal(six.length,6)
    const before=await mind(page,six)
    const last=await end(page,'a');out.score=last.score;out.winner=last.winner
    assert(out.five[three.id][0]<=250,JSON.stringify(out.five))
    const frame=await mind(page,six);assert(six.every(id=>!frame[id].memories.length),'nobody has it before the commit')
    out.owed=await page.evaluate(()=>sports.owed());assert.equal(out.owed.length,1,JSON.stringify([last,out.five]));assert.deepEqual([...out.owed[0].a,...out.owed[0].b].sort(),[...six].sort(),JSON.stringify(out.owed))
    out.waited=await remembered(page)
    const after=await mind(page,[...six,one.id,two.id,three.id]);assert(Object.values(after).some(m=>m.memories.length),JSON.stringify([out.waited,out.owed,after]))
    for(const id of [...six,one.id,two.id])assert.equal(after[id].memories.length,1,id+JSON.stringify(after[id].memories))
    assert.equal(after[three.id].memories.length,0);assert.deepEqual(after[three.id].talk.filter(t=>t.kind!=='heard'&&t.kind!=='table'),[])
    out.memories=[six[0],one.id].map(id=>{const {event,outcome,channel,subject,place}=after[id].memories[0];return {event,outcome,channel,own:subject===id,place}})
    const wins=last.line[last.winner].active,loses=last.line[last.winner==='a'?'b':'a'].active
    out.feelings=[...wins.map(id=>[id,'happy',frame[id].mood.happy,after[id].mood.happy,1-(1-frame[id].mood.happy)*.65]),
      ...loses.map(id=>{const P=.25*(1.2-.4*after[id].resolve-after[id].composure/100);return [id,'sad',frame[id].mood.sad,after[id].mood.sad,1-(1-frame[id].mood.sad)*(1-P)]})]
    assert(out.feelings.every(([,,was,is,want])=>is>was&&Math.abs(is-want)<.02),JSON.stringify(out.feelings))
    out.skills=six.map(id=>[before[id].skill,after[id].skill]);assert(out.skills.every(([a,b])=>a>=65&&a===b||b>a&&b-a<=.2001),JSON.stringify(out.skills))
    // The losers go. The player asks one of them on the way.
    await shoot(page,'22-walking-off')
    const near=await page.evaluate(async losers=>{
      const all=sports.bodies(true).filter(b=>losers.includes(b.id)&&b.drawn),b=all.sort((p,q)=>q.speed-p.speed)[0]
      if(!await walk.go(b.x+1.1*.5021,b.z+1.1*.8648,.526,.1))throw Error('No way')
      walk.update(.05,true)
      const r=walk.crowd.selected.find(r=>r.id===b.number);walk.city.talk(r)
      return {id:b.id,speed:b.speed,count:all.length,open:walk.city.open,choices:[...document.querySelector('#phone-heading').parentElement.querySelectorAll('button')].map(n=>n.textContent)}
    },loses)
    out.asked=near;assert(near.open&&near.choices.includes('Ask about the game'),JSON.stringify(near))
    const press1=page=>page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Ask about the game');b.click();walk.step(.05);return document.querySelector('#phone-heading').parentElement.querySelector('p').textContent})
    out.said=await press1(page)
    const [them,us]=last.winner==='a'?[last.score.a,last.score.b]:[last.score.b,last.score.a];assert.equal(out.said,`We lost ${us}–${them}.`)
    await page.waitForTimeout(400);await shoot(page,'22-talk',false)
    await page.evaluate(()=>sports.locale('fr-CA'));out.fr=await page.evaluate(()=>document.querySelector('#phone-heading').parentElement.querySelector('p').textContent)
    assert.equal(out.fr,`On a perdu ${us} à ${them}.`);await page.evaluate(()=>{sports.locale('en-CA');walk.city.close()})
    // The two who watched know it, and the third has nothing to say about it.
    out.others=await page.evaluate(async list=>{
      const said=[]
      for(const o of list){
        walk.city.close();if(!await walk.go(o.x+1.1*.5021,o.z+1.1*.8648,.526,.1))throw Error('No way')
        walk.update(.05,true);walk.city.talk(walk.crowd.selected.find(r=>r.id===o.number))
        const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Ask about the game');if(b){b.click();walk.step(.05)}
        said.push([walk.city.open,b?document.querySelector('#phone-heading').parentElement.querySelector('p').textContent:null])
      }
      walk.city.close();return said
    },[one,two,three])
    const told=`I watched them play. It ended ${last.score.a}–${last.score.b}.`
    assert.deepEqual(out.others.map(o=>o[0]),[true,true,true]);assert.deepEqual(out.others.slice(0,2).map(o=>o[1]),[told,told],JSON.stringify(out.others))
    if(!after[three.id].talk.length)assert.equal(out.others[2][1],null)
    // Everybody who is drawn, or was met: nobody has a game that they did not play, see or follow.
    out.town=await page.evaluate(ids=>{
      const all=walk.crowd.selected.length;let topics=0
      for(const w of walk.city.workers){const m=sports.mind(w.id);for(const t of m.talk){topics++;if(['played','watched','left'].includes(t.kind)&&!m.facts.some(([k])=>k==='knows/match/'+t.game))throw Error(w.id+JSON.stringify(t))}}
      return {all,topics}
    })
    out.cost=await page.evaluate(()=>({look:sports.looking(40),one:sports.commitTime(1),twelve:sports.commitTime(12),all:sports.commitTime(26)}))
    assert(out.cost.twelve<=3&&out.cost.one<=3,JSON.stringify(out.cost))
    out.teams=await page.evaluate(async()=>{for(let i=0;i<400&&!sports.teams();i++){walk.step(.5);await new Promise(r=>setTimeout(r,30))}return sports.teams()})
    assert(out.teams?.revision===1&&out.teams.rows.length>=20&&out.teams.rows.every(g=>g.kind==='team'&&g.members.every(m=>!m.id.startsWith('guest/'))),JSON.stringify(out.teams));out.teams=out.teams.rows.length
    return out
  })
  await visit('22-gym',async page=>{
    const out={pose:await enterGym(page)};assert(!out.pose.blocked);await startClock(page)
    await page.evaluate(async()=>{await sports.fixture();for(let i=0;i<10;i++)walk.step(.05)})
    const own=(await page.evaluate(()=>sports.fixture())).residents.map(r=>r[0])
    // At the end line, so that the middle of the court is 15 m away, and on the side.
    const spots=await page.evaluate(()=>sports.onlook([[-13.4,-6.6],[2,-8.2]]));out.spots=spots.map(s=>s.blocked)
    await step(page,20);out.early=await page.evaluate(()=>sports.looks());out.sees=await page.evaluate(id=>[5,15,28,40].map(m=>[m,sports.sees(id,m)]),spots[0].id)
    assert(out.sees[1][1].seen&&out.sees[1][1].ground>1,JSON.stringify([out.sees,out.early]));assert(!out.sees[3][1].seen)
    await step(page,300);out.looks=await page.evaluate(()=>sports.looks())
    assert(spots.some(s=>out.looks[s.id]?.[0]>=200),JSON.stringify(out.looks))
    await shoot(page,'22-gym',undefined,hall)
    // The rest of the hour passes, up to the last minutes, which they see.
    await page.evaluate(to=>walk.city.elapse((to-sports.now())/60000,'sports'),tip+5400000)
    out.phase=await page.evaluate(()=>{for(let i=0;i<20000&&sports.watched().state.phase!=='final';i++)walk.step(.05);return [sports.watched().state.phase,sports.watched().state.score]})
    assert.equal(out.phase[0],'final');out.waited=await remembered(page)
    const all=await mind(page,[...own,...spots.map(s=>s.id)]);out.people=Object.entries(all).map(([id,m])=>[id,m.memories.map(x=>[x.channel,x.outcome,x.event]),m.talk.map(t=>[t.kind,t.score??t.rank])])
    for(const id of own)assert.equal(all[id].memories.length,1)
    for(const s of spots)assert.deepEqual(all[s.id].memories.map(m=>m.channel),['sight'],JSON.stringify(out.people))
    const {a,b}=out.phase[1];assert(all[spots[0].id].memories[0].outcome.endsWith(`${a}-${b}`));await shoot(page,'22-gym-final',undefined,hall)
    return out
  },tip)
  for(const lost of ['stale','receipt'])await visit('23-'+lost,async(page,arrive)=>{
    const out={};await fromStart(page)
    const line=await page.evaluate(()=>sports.parkState().line),six=[...line.a.active,...line.b.active],[,good]=six
    // The first of the six is on a varsity team, and goes on past 65.
    await page.evaluate(id=>sports.skill(id,'sport/basketball',64.9),good)
    await page.evaluate(lost=>lost==='stale'?sports.refuse(1):sports.noReceipt(),lost)
    const last=await end(page,'b');out.score=last.score
    if(lost==='stale'){
      for(let i=0;i<60&&!(await page.evaluate(()=>sports.refused8()));i++){await step(page,.1);await page.waitForTimeout(40)}
      assert.equal(await page.evaluate(()=>sports.refused8()),1)
      const m=await mind(page,six);assert(six.every(id=>!m[id].memories.length));assert.equal(await page.evaluate(()=>sports.owed().length),1)
    }else{
      out.first=await remembered(page)
      const m=await mind(page,six);assert(six.every(id=>m[id].memories.length===1));assert.equal(m[good].skill,65)
    }
    await arrive();out.owed=await page.evaluate(()=>sports.owed().map(d=>d.id));assert.deepEqual(out.owed,[last.id],'the result is still owed after the reload')
    await page.evaluate(()=>sports.park(false));out.waited=await remembered(page)
    const m=await mind(page,six);out.people=six.map(id=>[id,m[id].memories.length,m[id].skill])
    assert(six.every(id=>m[id].memories.length===1),JSON.stringify(out.people));assert.equal(m[good].skill,65)
    await arrive();const again=await mind(page,six);assert.deepEqual(six.map(id=>again[id].memories.length),[1,1,1,1,1,1]);assert.equal(again[good].skill,65)
    assert.deepEqual(await page.evaluate(()=>sports.owed()),[])
    return out
  })
  await visit('23-dead',async page=>{
    const out={};await fromStart(page)
    const line=await page.evaluate(()=>sports.parkState().line),six=[...line.a.active,...line.b.active]
    await end(page,'a');assert.equal(await page.evaluate(id=>sports.die(id),six[4]),'committed');out.waited=await remembered(page)
    const m=await mind(page,six);out.people=six.map(id=>[id,m[id].dead,m[id].memories.length])
    assert.deepEqual(out.people.map(p=>p[2]),[1,1,1,1,0,1],JSON.stringify(out.people));return out
  })
  // Milestone 9: the other seven families, drivers, the whistle and offside.
  await visit('24-gym',async page=>{
    const start=Date.parse('2027-01-08T19:00:00-05:00'),id='warriors-9509/2027-01-08',out={pose:await enterGym(page)}
    assert(!out.pose.blocked);await page.evaluate(()=>sports.driver('volleyball'));await startClock(page)
    // Into the first set.
    await page.evaluate(to=>walk.city.elapse((to-sports.now())/60000,'sports'),start+600000);await step(page,20)
    const look=()=>page.evaluate(id=>{sports.adopt(id);return {state:sports.state(),pins:sports.pins(),told:sports.driver(),finals:sports.finals().filter(f=>f.id===id)}},id)
    const a=await look(),s=a.state;out.first={phase:s.phase,period:s.period,score:s.score,extra:s.extra,line:s.line.a.active.length,names:s.names}
    assert.deepEqual([s.sport,s.rules,a.pins.length>=12,a.told[0].slice(0,2)],['volleyball','volleyball-varsity',true,['start',id]],JSON.stringify([out.first,a.told.slice(0,4)]))
    assert(s.extra.points.a+s.extra.points.b>0&&a.told.some(t=>t[2]==='serve')&&a.told.some(t=>t[2]==='receive'),JSON.stringify(a.told.slice(-6)))
    // Six a side on the court, each on its own half, and the floor of the room under them.
    const {x,y,z,yaw}=s.place,active=[...s.line.a.active.map(p=>'a/'+p),...s.line.b.active.map(p=>'b/'+p)],u=p=>(p.x-x)*Math.cos(yaw)-(p.z-z)*Math.sin(yaw)
    const on=a.pins.filter(p=>active.includes(p.id));assert.equal(on.length,12);out.sides=['a','b'].map(k=>on.filter(p=>p.id[0]===k).map(p=>+u(p).toFixed(2)))
    assert(out.sides.every(l=>new Set(l.map(Math.sign)).size===1)&&Math.sign(out.sides[0][0])!==Math.sign(out.sides[1][0])&&on.every(p=>Math.abs(p.y-y)<.001),JSON.stringify(out.sides))
    out.text=(await read(page)).rows;await shoot(page,'24-gym',undefined,hall)
    await page.evaluate(()=>{sports.locale('fr-CA');walk.step(.3)});out.french=(await read(page)).rows;await shoot(page,'24-gym-french',false,hall);await page.evaluate(()=>sports.locale('en-CA'))
    const of=rows=>rows.find(r=>/Warriors/.test(r.text)&&/S\d/.test(r.text)||/\d+–\d+/.test(r.text));assert(of(out.text)&&of(out.french)&&!of(out.text).overflow&&!of(out.french).overflow,JSON.stringify([out.text,out.french]))
    // It goes on by itself, set by set, to its end.
    await step(page,30);const b=await look();assert(b.state.instant>s.instant&&b.told.length>a.told.length);out.later=b.state.extra.points
    await page.evaluate(to=>walk.city.elapse((to-sports.now())/60000,'sports'),start+4*3600000);await step(page,2)
    const c=await look();out.final=c.finals[0];assert(c.finals.length===1&&Math.max(...out.final.score)===3&&Math.min(...out.final.score)<3,JSON.stringify(c.finals))
    out.table=await page.evaluate(()=>sports.table('oua/mens-volleyball/2026').map(r=>[r.rank,r.name,r.won,r.lost,r.points]));assert(out.table.length>5)
    // Out of sight the driver is told to stop, and its cleanup leaves nothing.
    await page.evaluate(()=>walk.go(731.528,452.261,.526,.10));await step(page,2)
    out.end=await page.evaluate(()=>{const had=sports.driver().filter(t=>t[0]==='stop').length;sports.undrive();return {had,left:sports.pins().length,last:sports.driver().at(-1)}})
    assert.deepEqual(out.end,{had:1,left:0,last:['clear']});return out
  },Date.parse('2027-01-08T19:00:00-05:00'))
  await visit('24-families',async(page,arrive)=>{
    const out={};await startClock(page)
    const {all,rows}=await page.evaluate(()=>sports.everything());out.all=all;assert(rows.every(r=>r[2]==='committed'),JSON.stringify(rows));assert(new Set(rows.map(r=>r[1])).size>=6)
    const ended=()=>page.evaluate(()=>sports.finals().filter(f=>f.id.startsWith('all/')).map(f=>[f.rules,f.phase,f.score.join('-'),f.winner]).sort())
    // Half an hour in, some have ended and the others are kept as they stand.
    out.ms=await page.evaluate(()=>{const t=performance.now();walk.city.elapse(30,'sports');return Math.round(performance.now()-t)});await step(page,1);out.early=(await ended()).length
    assert(out.early<rows.length);await arrive();await startClock(page)
    for(let i=0;i<4&&(await ended()).length<rows.length;i++){await page.evaluate(()=>walk.city.elapse(120,'sports'));await step(page,1)}
    out.finals=await ended();assert.deepEqual(out.finals.map(f=>f[0]),rows.map(r=>r[0]).sort());assert(out.finals.every(f=>f[1]==='final'),JSON.stringify(out.finals))
    await arrive();assert.deepEqual(await ended(),out.finals);return out
  })
  await visit('25-offside',async page=>{
    const out={pose:await page.evaluate(async()=>{
      const ok=await walk.go(570.68,194.78,-.662,.18);await walk.streaming.drain();walk.update(0,true);walk.render();const i=walk.info();return {ok,x:i.x,y:i.y,z:i.z,blocked:!!i.blocked}})}
    assert(out.pose.ok&&!out.pose.blocked&&Math.hypot(out.pose.x-570.68,out.pose.z-194.78)<.01,JSON.stringify(out.pose))
    // The second-last opponent is b2, and a2 is the attacker.
    const at=gap=>({o:[1,2.4],a1:[.4,2],a2:[14+gap,-3],a3:[-3,-12],a4:[-4,13],a5:[-12,-5],a6:[-13,7],a7:[-22,-10],a8:[-24,10],a9:[-43,0],
      b1:[43,0],b2:[14,4],b3:[13,-9],b4:[12.5,12],b5:[6,-4],b6:[5,8],b7:[1.5,-14],b8:[2,15],b9:[-1.5,-2]})
    const wide=[629.216,10.821,204.264,.9088,.2442];out.calls=[]
    for(const gap of [0,.04,.06]){
      const r=await page.evaluate(spots=>{
        sports.youth(spots);sports.play([]);const go=(kind,actor,data)=>sports.feed([{kind,actor,...(data?{data}:{})}])[0],says=[]
        says.push(go('restart','a1'));sports.pass(1);const spots2=sports.along();says.push(go('pass','a1',{spots:spots2}));sports.pass(.8);const flagged=sports.state().flagged??null
        says.push(go('touch','a2'));const s=sports.state();sports.pass(.2);walk.step(.3)
        return {says,flagged,ahead:spots2.people.a2-spots2.people.b2,phase:s.phase,ball:s.ball,score:s.score}
      },at(gap));out.calls.push({gap,...r});await shoot(page,'25-offside-'+gap*100,undefined,wide)
      assert(r.says.every(x=>x==='committed')&&Math.abs(r.ahead-gap)<1e-6,JSON.stringify(r))
      assert.deepEqual([r.flagged,r.phase,r.ball],gap>.05?[['a2'],'dead','b']:[null,'live','a'],JSON.stringify(r))
      if(gap>.05)out.strip=(await read(page)).rows
    }
    // The referee of the same match: a foul that is right, a card and the end of the job.
    out.referee=await page.evaluate(spots=>{
      sports.youth(spots);sports.feed([{kind:'restart',actor:'a1'}]);sports.pass(2);const seen=[sports.contact('b2','a2',{force:.9,offset:1,speed:4})]
      sports.pass(.5);seen.push(sports.referee('call','b2','foul').status);const s=sports.state();seen.push(s.phase,s.ball,s.foul?.person??null);seen.push(sports.referee('caution','b2'),sports.referee('release'));return seen
    },at(0))
    assert.deepEqual([out.referee[1],out.referee[2],out.referee[3],out.referee[5]],['committed','dead','a','committed'],JSON.stringify(out.referee))
    return out
  })
  // Milestone 10: every surface where the game has its ground, matches on five of them, the costs, and the module taken down.
  await visit('26-heights',async page=>{
    const r=await page.evaluate(async()=>{
      const w=walk,{rows,audit}=sports.surfaces(),out=[]
      for(const {id,room,place:{x,y,z}} of rows)if(!room){
        // Some lie behind a fence, where nobody can be put down, and are looked at from beside them.
        let from=null
        const rings=[[0,0]];for(const d of [15,30,50,80,120,170,230])for(let k=0;k<8;k++)rings.push([d*Math.cos(k*Math.PI/4),d*Math.sin(k*Math.PI/4)])
        for(const [a,b] of rings)try{if(await w.go(x+a,z+b,0,0)){from=Math.hypot(a,b);break}}catch{}
        await w.streaming.drain();let at=null;try{at=sports.height(x,z)}catch{}
        out.push({id,from,off:at===null?null:at-y})
      }
      return {out,audit}
    })
    const bad=r.out.filter(o=>o.off===null||Math.abs(o.off)>.15);assert.deepEqual(bad,[]);assert.equal(r.audit.surfaces,108);assert(r.out.length>=60)
    return {outdoors:r.out.length,beside:r.out.filter(o=>o.from).map(o=>o.id),worst:Math.max(...r.out.map(o=>Math.abs(o.off))),audit:r.audit.sports,left:r.audit.left.length,venues:r.audit.venues}
  })
  await visit('26-rooms',async page=>{
    const r=await page.evaluate(async()=>{
      const w=walk,{rows}=sports.surfaces(),out=[],inside=(p,[x,y])=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k}
      const rooms=new Map()
      for(const g of rows)if(g.room){
        const key=g.room.join(),{x,z,yaw,length,width}=g.place
        if(!rooms.has(key)){
          const l=w.plan.layouts.find(l=>l.b.ref===g.room[0]||String(l.b.id)===g.room[0])
          for(const d of [25,45,70,110])try{if(await w.go(l.origin?.[0]??x+d,(l.origin?.[1]??z)+d,0,0))break}catch{}
          await w.streaming.drain();const q=w.rooms.load(l,g.room[1]);await Promise.race([q.ready,new Promise((_,no)=>setTimeout(()=>no(Error('slow '+key)),20000))]);rooms.set(key,{q,l})
        }
        const {q}=rooms.get(key),c=Math.cos(yaw),s=Math.sin(yaw)
        const ends=[[0,0],[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*length*.49*c+j*width*.49*s,z-i*length*.49*s+j*width*.49*c]).map(([x,z])=>{const dx=x-q.origin[0],dz=z-q.origin[1],k=Math.cos(q.yaw),n=Math.sin(q.yaw);return [dx*k-dz*n,dx*n+dz*k]})
        out.push({id:g.id,off:q.y-g.place.y,ends:q.outer?ends.filter(p=>inside(q.outer,p)).length:null,at:ends[0].map(v=>Math.round(v*100)/100)})
      }
      return out
    })
    assert.deepEqual(r.filter(o=>Math.abs(o.off)>.06||o.ends!==5),[]);return {indoors:r.length,worst:Math.max(...r.map(o=>Math.abs(o.off)))}
  })
  /** Stand somewhere, outdoors or on a level of a building. */
  const put=(page,x,z,yaw,pitch,room)=>page.evaluate(async([x,z,yaw,pitch,room])=>{
    const w=walk;await w.go(x,z,yaw,pitch);let r
    if(room){r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref===room[0]),room[1]);await r.ready;w.rooms.enter(r);w.p.teleport(x,r.y,z,yaw);w.chase.place(yaw,pitch)}
    await w.streaming.drain();w.update(0,true);w.render();const i=w.info();return {x:i.x,y:i.y,z:i.z,blocked:!!i.blocked,floor:r?.y??null}
  },[x,z,yaw,pitch,room])
  const visits=[
    ['pac',[-329.534,-247.904,1.2796,0,['PAC',1]],hall,'pac-main','volleyball-league',1100000],['court',[731.528,452.261,.526,.10],undefined,'park-basketball','basketball-league'],
    ['soccer',[570.68,194.78,-.662,.18],[629.216,10.821,204.264,.9088,.2442],'park-soccer-1','soccer-league'],['ballpark',[768.83,190,0,.10],[768.83,15.887,212,0,.2940],'park-diamond-3','slo-pitch'],
    ['icefield',[-558.095,-612.274,.4546,.10,['CIF',1]],[-536.537,23.505,-629.652,1.7036,.2245],'icefield','hockey-league']]
  for(const [name,from,wide,surface,rules,ago=900000] of visits)await visit('26-'+name,async page=>{
    const out={pose:await put(page,...from)};assert(!out.pose.blocked&&Math.hypot(out.pose.x-from[0],out.pose.z-from[1])<.3,JSON.stringify(out.pose))
    const {status,row}=await page.evaluate(x=>sports.playing(...x),[surface,rules,ago]);assert.equal(status,'committed')
    await page.evaluate(()=>{for(let i=0;i<30;i++)walk.step(.05)})
    const r=await page.evaluate(()=>({s:sports.state(),pins:sports.pins(),bodies:sports.watched().bodies.filter(b=>!b.waits&&!b.judge).map(b=>({...b,id:b.id}))})),all=rules==='basketball-league'?r.bodies:r.pins
    const {x,y,z,yaw,length,width}=row.place,c=Math.cos(yaw),s=Math.sin(yaw),off=all.map(p=>[Math.abs((p.x-x)*c-(p.z-z)*s)-length/2,Math.abs((p.x-x)*s+(p.z-z)*c)-width/2])
    out.people=all.length;out.outside=Math.max(...off.flat());out.floor=Math.max(...all.map(p=>Math.abs(p.y-y)));out.strip=(await read(page)).rows.map(r=>r.text);out.score=r.s.score;out.names=r.s.names
    await shoot(page,'26-'+name,undefined,wide)
    assert(all.length>=r.s.line.a.active.length+r.s.line.b.active.length,String(all.length));assert(out.outside<4&&out.floor<.3,JSON.stringify(out));assert(out.strip.some(t=>t.includes(`${r.s.score.a}–${r.s.score.b}`)),JSON.stringify(out.strip))
    return out
  })
  await visit('27-cost',async page=>{
    const unseen=await page.evaluate(()=>sports.unseen()),out=await page.evaluate(()=>{
      sports.halfway(900000);for(let i=0;i<40;i++)walk.step(.05);const w=sports.watched();if(!w.drawn)throw Error('nobody is drawn')
      const people=w.bodies.filter(b=>!b.waits&&!b.judge).length,visible=[0,1,2].map(()=>sports.timing(1800)),after=sports.watched();
      return {people,visible,moved:after.state.instant-w.state.instant,phase:after.state.phase}
    })
    Object.assign(out,{unseen},await page.evaluate(()=>({twelve:sports.commitTime(12)})))
    const mid=[...out.visible].sort((a,b)=>a.p95-b.p95)[1];assert(out.people===10&&out.moved===90000&&['live','dead'].includes(out.phase),JSON.stringify(out))
    assert(mid.median<=.4&&mid.p95<=.8,JSON.stringify(out.visible));assert(Object.values(out.unseen.one).every(n=>n<=2)&&out.unseen.days[2]<=100,JSON.stringify(out.unseen));assert(out.twelve<=3,String(out.twelve))
    const slow=Object.entries(out.unseen.one).sort((a,b)=>b[1]-a[1])[0];return {...out,unseen:{rows:Object.keys(out.unseen.one).length,slow,days:out.unseen.days,finals:out.unseen.finals,saves:out.unseen.saves}}
  })
  await visit('28-drivers',async page=>{
    const out=await page.evaluate(async()=>{
      const step=(n=12)=>{for(let i=0;i<n;i++)walk.step(.05)},runs=[]
      const settle=()=>new Promise(r=>setTimeout(r,150))
      sports.halfway(900000);step(30);sports.driver('basketball');step();sports.undriven();step(30);await settle();const first=sports.leftovers(),start=sports.watched()
      for(let i=0;i<10;i++){
        // Its bodies make way for the driver's markers, the driver changes twice, and the module goes with the second one still in place.
        const bodies=sports.watched().bodies.length;sports.driver('basketball');step();const pinned=sports.pins().length,drawn=sports.watched().drawn;sports.undriven()
        const between=sports.pins().length;sports.driver('basketball');step();const again=sports.pins().length,before=sports.state().score
        const r=await sports.restart();const told=sports.driver().slice(-2).map(t=>t[0]);step(30);await settle();const back=sports.watched()
        runs.push({bodies,pinned,drawn,between,again,before,told,...r,back:back.bodies.length,drawnBack:back.drawn,after:sports.leftovers()})
      }
      return {first,start:{drawn:start.drawn,score:start.state.score,phase:start.state.phase},runs}
    })
    assert(out.start.drawn&&out.start.phase!=='final',JSON.stringify(out.start))
    for(const r of out.runs){
      assert(r.bodies>=10&&r.pinned>=10&&!r.drawn&&r.between===0&&r.again>=10&&r.drawnBack&&r.back===r.bodies,JSON.stringify(r));assert.deepEqual(r.told,["stop","clear"])
      assert.deepEqual(r.gone.held,[]);assert.deepEqual([r.gone.bodies,r.gone.pins,r.gone.rows,r.gone.review,r.gone.prompt,r.gone.games],[0,0,0,0,null,false],JSON.stringify(r.gone));assert.deepEqual(r.dead,['disposed','disposed',true])
      assert.deepEqual(r.is.score,r.was.score);assert.deepEqual(r.was.score,r.before);
      // The world's clock stands still here, and the picture was a little ahead of it. Ten seconds are the most that may be lost.
      assert(r.is.instant>=r.was.instant-10000&&r.is.instant-r.was.instant<=200,JSON.stringify([r.was,r.is]))
      assert.deepEqual(r.after,out.first,'the same as before the first')
    }
    return {runs:out.runs.length,first:out.first,gone:out.runs.at(-1).gone,score:[out.start.score,out.runs.at(-1).is.score]}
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
