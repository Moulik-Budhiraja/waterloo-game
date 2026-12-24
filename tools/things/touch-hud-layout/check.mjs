// node tools/things/touch-hud-layout/check.mjs 1 ../proof [case filter]
import {game} from './game.mjs'
import {overlaps} from '../../../src/things/ui-framework/index.ts'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[3]??'.'),filter=new RegExp(process.argv[4]??'.')
assert(['1','2','3'].includes(process.argv[2]),'Pass milestone 1, 2 or 3')
const stage=Number(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
const sizes=[[320,480],[480,320],[768,1024]],log={}
const near=(a,b,d=1)=>assert(Math.abs(a-b)<=d,a+' is not within '+d+' of '+b)
const rect=([x,y,width,height])=>({x,y,width,height})
const play=['stick','map','jump','sprint','phone','audio','pause','primary']

function sound(r,[width,height],{aim=true}={}){
  const {safe,limit,bounds}=r.layout,nodes=Object.entries(r.nodes).filter(([id])=>id!=='credit')
  for(const [id,[x,y,w,h]] of nodes){
    if(['place','routeHint','boundary','status','balance','caption'].includes(id))continue
    assert(w>=44&&h>=44,id+' is '+w+' by '+h)
    assert(x>=safe.x&&y>=safe.y&&x+w<=safe.x+safe.width&&y+h<=limit,id+' leaves the safe rectangle')
  }
  const boxes=nodes.map(([id,b])=>[id,rect(b)]),spots=[...boxes]
  if(aim)spots.push(['aim',{x:width/2-22,y:height/2-22,width:44,height:44}])
  for(let i=0;i<boxes.length;i++)for(const [id,b] of spots.slice(i+1))
    assert(!overlaps(boxes[i][1],b,8),boxes[i][0]+' is within 8 px of '+id+' '+JSON.stringify([boxes[i][1],b]))
  if(r.layout.bounds.interact)assert(!overlaps(bounds.look,rect(r.nodes.act),0))
}
const tests=[]
const test=(name,options,fn)=>tests.push([name,options,fn])
const both=(name,options,fn)=>{for(const wide of [false,true])test(name+(wide?'-wide':''),{...options,wide},fn)}

// Expected left, top and size of each worked example.
const worked={
  320:{stick:[12,329,114],map:[12,221,100],jump:[240,375,68],sprint:[188,399,44],phone:[136,399,44],primary:[188,323,120],act:[188,271,120],look:[136,271,44]},
  480:{stick:[12,193,90],map:[12,105,80],jump:[410,225,58],primary:[348,173,120],act:[348,121,120]},
  768:{stick:[12,873,114],map:[12,765,100],phone:[584,943,44],act:[636,815,120]}
}
for(const [width,height] of sizes)both('1-'+width,{width,height},async p=>{
  for(const place of ['Q','L']){
    await p.reset(place);await p.frame()
    const r=await p.read()
    assert.equal(r.layout.mode,'play');assert.equal(r.layout.row,width===480?1:0)
    near(r.layout.limit,{320:443,480:283,768:987}[width],0)
    for(const [id,[x,y,w]] of Object.entries(worked[width])){
      const b=id==='look'?Object.values(r.layout.bounds.look):r.nodes[id]
      if(!b){assert(id==='act'&&place==='Q');continue}
      near(b[0],x);near(b[1],y);near(b[2],w)
    }
    sound(r,[width,height])
    const ids=[...play,...place==='L'?['act']:[]]
    assert.deepEqual(await p.page.evaluate(ids=>touchProbe.hits(ids),ids),[])
    const open=await p.page.evaluate(({x,y})=>[[x+1,y+1],[x+22,y+22],[x+43,y+43],[innerWidth/2,innerHeight/2]].map(q=>document.elementFromPoint(...q).id),r.layout.bounds.look)
    assert.deepEqual(open,Array(4).fill('scene'))
    await p.shot(out,'1-'+width+'-'+place)
    if(place==='Q')continue
    assert.equal(r.act,'E Elevator')
    const [x,y]=[r.yaw,r.pitch]
    await p.step(40);await p.down(5,await p.centre('act'));await p.seen('pointerdown')
    let s=await p.read()
    assert.equal(s.owner,'lift');assert.equal(s.focus,'2')
    assert.deepEqual(s.nodes.stick,undefined);assert.deepEqual(s.nodes.sprint,undefined)
    await p.up(5);await p.seen('pointerup')
    s=await p.read()
    assert.equal(s.owner,'lift')
    await p.shot(out,'1-'+width+'-lift')
    await p.press('closeLift');await p.frame()
    s=await p.read()
    assert.equal(s.owner,'play');assert.equal(s.level,2)
    near(s.yaw,x,1e-6);near(s.pitch,y,1e-6)
    assert(!s.events.some(e=>/fists/.test(e.key)))
    await p.page.evaluate(()=>walk.update(0,true));await p.frame()
    sound(await p.read(),[width,height])
  }
})
both('1-desktop',{width:960,height:540,touch:false},async p=>{
  await p.reset('Q');await p.frame()
  let r=await p.read()
  assert.equal(r.layout.mode,'off')
  for(const id of ['stick','jump','sprint','primary'])assert.equal(r.nodes[id],undefined)
  assert.equal(await p.page.locator('#map').count(),1)
  assert.deepEqual(await p.page.evaluate(()=>{const {owned,marked,reserved}=touchQa.counts();return [owned,marked,reserved]}),[1,0,0])
  await p.page.mouse.move(470,270);await p.page.mouse.move(480,270);await p.page.mouse.move(500,280);await p.frame()
  const moved=await p.read()
  assert.notEqual(moved.yaw,r.yaw)
  await p.shot(out,'1-desktop-Q')
  await p.reset('L');await p.frame()
  r=await p.read()
  assert.equal(r.act,'E Elevator')
  await p.shot(out,'1-desktop-L')
  await p.step(40);await p.page.keyboard.down('e')
  assert.equal((await p.read()).focus,'2')
  await p.page.keyboard.up('e');await p.page.keyboard.press('Escape')
  r=await p.read()
  assert.equal(r.owner,'play');assert.equal(r.level,2)
})

const Q={width:320,height:480}
both('2-film',Q,async p=>{
  await p.reset('Q');await p.frame()
  const [x,y]=await p.centre('stick'),jump=await p.centre('jump'),rows=[]
  const record=async t=>{await p.step(40);rows.push({t,...await p.read()});return rows.at(-1)}
  await p.down(1,[x,y]);let r=await record(40)
  assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.deepEqual(r.contacts,['stick'])
  await p.move({1:[x,y-18]});r=await record(80)
  near(r.input.forward,.49342,1e-4);assert.equal(r.input.run,false);assert.match(r.thumb,/, -16\.875px\)$/)
  await p.shot(out,'2-walk')
  await p.down(2,[170,240]);await record(120)
  await p.move({1:[x,y-40],2:[195,250]});r=await record(160)
  near(r.input.forward,1,1e-6);assert.equal(r.input.run,true);near(r.yaw,1.296,1e-4);near(r.pitch,.13512,1e-4)
  await p.down(3,jump);r=await record(200)
  const height=r.player[1]
  assert.equal(r.input.jumpHeld,true);assert(height>rows.at(-2).player[1])
  assert.deepEqual(r.contacts.sort(),['jump','stick'])
  await p.shot(out,'2-run-look-jump')
  await record(240)
  await p.cancel();await p.seen('pointercancel');r=await record(280)
  assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.equal(r.input.jumpHeld,false);assert.equal(r.input.run,false);assert.deepEqual(r.contacts,[])
  assert(r.player[1]>height,'The jump follows physics after its cancellation')
  assert.equal(await p.page.evaluate(()=>[...document.querySelectorAll('*')].some(n=>[1,2,3,4,5,6].some(i=>{try{return n.hasPointerCapture(i)}catch{return false}}))),false)
  assert.deepEqual(rows.flatMap(r=>r.events).filter(e=>e.event==='begin'),[])
  log.film=rows.map(({t,input,yaw,pitch,player,contacts})=>({t,input,yaw,pitch,y:player[1],contacts}))
})
both('2-sprint',Q,async p=>{
  await p.reset('Q');await p.frame()
  const [x,y]=await p.centre('stick'),sprint=await p.centre('sprint'),runs=[]
  const run=async()=>{await p.step(40);const r=await p.read();runs.push(r.input.run);return r}
  await p.down(1,[x,y]);await run()
  await p.move({1:[x,y-18]});await run();await run()
  assert.deepEqual(runs,[false,false,false])
  await p.down(2,sprint);let r=await run()
  assert.equal(r.input.run,true);near(r.input.forward,.49342,1e-4);assert.deepEqual(r.contacts.sort(),['sprint','stick'])
  await p.shot(out,'2-sprint')
  await run();await p.page.keyboard.down('Shift')
  await p.up(2);await p.seen('pointerup');r=await run()
  assert.equal(r.sprint,false);assert.equal(r.input.run,true,'Shift keeps the run');assert.deepEqual(r.contacts,['stick'])
  await p.page.keyboard.up('Shift');r=await run()
  assert.equal(r.input.run,false);near(r.input.forward,.49342,1e-4)
  await p.up(1);await p.frame();r=await run()
  assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.equal(r.input.forward+0,0);assert.equal(r.input.run,false)
  // Exact deflections are injected at the adapter because touch input rounds them.
  const edge=await p.page.evaluate(([x,y])=>{
    const s=document.getElementById('stick'),capture=s.setPointerCapture
    s.setPointerCapture=()=>{}
    const at=d=>{
      const fire=(type,cy)=>s.dispatchEvent(new PointerEvent(type,{pointerId:77,pointerType:'touch',clientX:x,clientY:cy,bubbles:true}))
      fire('pointerdown',y);fire('pointermove',y-d)
      const run=walk.controls.tick(0,walk.chase).run,forward=walk.controls.stickY
      fire('pointerup',y-d)
      return [run,forward]
    }
    const result=[.91*36.48-1e-6,33.2,36.48,40].map(at)
    s.setPointerCapture=capture
    return result
  },[x,y])
  assert.deepEqual(edge.map(e=>e[0]),[false,true,true,true])
  near(edge[0][1],.91,1e-6);near(edge[3][1],1,1e-9)
})

async function stroke(p,distance){
  const [x,y]=await p.centre('stick')
  await p.down(1,[x,y]);await p.move({1:[x,y-distance]})
}
for(const way of ['map','blur','rotate'])both('3-'+way,Q,async p=>{
  await p.reset('Q');await p.frame()
  await stroke(p,40);await p.step(40)
  let r=await p.read()
  assert.equal(r.owner,'play');assert.equal(r.input.run,true)
  const events=[...r.events]
  if(way==='map')await p.page.keyboard.down('m')
  if(way==='blur')await p.page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  if(way==='rotate')await p.viewport(480,320)
  await p.frame();r=await p.read();events.push(...r.events)
  assert.equal(r.owner,way==='map'?'map':'play')
  assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.deepEqual(r.contacts,[]);assert.equal(r.thumb,'')
  if(way==='rotate'){sound(r,[480,320]);assert.equal(r.layout.row,1)}
  await p.shot(out,'3-'+way)
  // The old finger keeps moving over the new layout without steering or looking.
  const {yaw,pitch}=r
  await p.move({1:[70,240]})
  r=await p.read();assert.deepEqual(r.stick.map(Math.abs),[0,0]);near(r.yaw,yaw,1e-9);near(r.pitch,pitch,1e-9)
  if(way==='map')await p.page.keyboard.up('m')
  await p.up(1);await p.frame()
  r=await p.read();events.push(...r.events)
  assert.equal(r.owner,way==='map'?'map':'play')
  if(way==='map')await p.press('resume')
  if(way==='blur')await p.page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  await p.frame();await p.step(40);r=await p.read();events.push(...r.events)
  assert.equal(r.owner,'play');assert.equal(r.input.forward+0,0);assert.equal(r.input.jump,false)
  await stroke(p,18);await p.step(40);r=await p.read();events.push(...r.events)
  near(r.input.forward,18/(.32*r.nodes.stick[2]),1e-4);assert.equal(r.input.run,false)
  await p.up(1)
  assert.deepEqual(events.filter(e=>['begin','commit'].includes(e.event)),[])
})
both('3-panels',Q,async p=>{
  await p.reset('Q');await p.frame()
  const owners=[]
  const see=async()=>{await p.frame();const r=await p.read();owners.push(r.owner);return r}
  await p.press('phone');let r=await see()
  for(const id of ['stick','jump','sprint','primary','audio','pause'])assert.equal(r.nodes[id],undefined,id)
  assert.deepEqual(Object.keys(await p.page.evaluate(()=>touchQa.ui.read().occupied)).filter(k=>k.includes('touch-hud-layout')),[])
  await p.shot(out,'3-phone')
  await p.press('phonePanel > button');await see()
  await p.press('map');await see()
  await p.press('resume');r=await see()
  assert.deepEqual(owners,['phone','play','map','play'])
  sound(r,[320,480])
  const phone=await p.centre('phone'),{yaw,pitch}=r
  await p.down(1,phone);await p.move({1:[170,240]});await p.up(1);r=await see()
  assert.equal(r.owner,'play');near(r.yaw,yaw,1e-9);near(r.pitch,pitch,1e-9)
})

both('4-320',Q,async p=>{
  await p.reset('Q');await p.step(40)
  await p.insets(24,36,24,34)
  let r=await p.read()
  assert.equal(r.layout.limit,421);assert.equal(r.layout.row,2);near(r.nodes.primary[0],200);near(r.nodes.credit[3],16.1875,.01)
  sound(r,[320,480]);await p.shot(out,'4-insets-320')
  for(const [left,right,row] of [[40,40,3],[60,60,4]]){
    await p.insets(left,12,right,12)
    r=await p.read()
    assert.equal(r.layout.safe.width,320-left-right);assert.equal(r.layout.row,row)
    sound(r,[320,480]);assert.deepEqual(await p.page.evaluate(ids=>touchProbe.hits(ids),play),[])
    await p.shot(out,'4-width-'+(320-left-right))
  }
  await p.insets(60,12,61,12);await p.step(40);await p.frame()
  r=await p.read()
  assert.equal(r.layout.mode,'recovery');assert.equal(r.nodes.stick,undefined);assert.equal(r.nodes.sprint,undefined)
  const scroller=await p.page.evaluate(()=>{
    const hud=document.getElementById('hud'),[x,y,w,h]=touchProbe.box(hud)
    return {x,y,w,h,name:hud.getAttribute('aria-label'),note:hud.querySelector('.touch-note').textContent,
      scroll:getComputedStyle(hud).overflowY,small:['phone','audio','pause','map','jump','primary'].filter(id=>{const [,,w,h]=touchProbe.box(document.getElementById(id));return w<44||h<44})}
  })
  assert.deepEqual(scroller.small,[]);assert.deepEqual([scroller.x,scroller.w],[60,199]);assert.equal(scroller.scroll,'auto')
  assert.equal(await p.page.locator('.touch-resume').isVisible(),false)
  await p.shot(out,'4-recovery')
  await p.insets(12,12,12,12)
  assert.equal((await p.read()).layout.mode,'recovery')
  await p.shot(out,'4-ready')
  await p.page.tap('.touch-resume');await p.frame();await p.step(40)
  r=await p.read()
  assert.equal(r.layout.mode,'play');assert.equal(r.layout.row,0);sound(r,[320,480])
  await stroke(p,18);await p.step(40);near((await p.read()).input.forward,.49342,1e-4);await p.up(1)
  // One extra step beyond the brief: too small for a single target, then back.
  await p.insets(140,12,140,12);assert.equal((await p.read()).layout.mode,'suspended')
  await p.insets(60,12,61,12);assert.equal((await p.read()).layout.mode,'recovery')
})
both('4-480',{width:480,height:320},async p=>{
  await p.reset('Q');await p.step(40)
  await p.insets(44,12,44,34)
  const r=await p.read()
  assert.equal(r.layout.safe.x+r.layout.safe.width,436);assert.equal(r.layout.limit,261);assert.equal(r.layout.row,2)
  sound(r,[480,320]);await p.shot(out,'4-insets-480')
})

// Beyond the numbered cases. Passive notices, a foreign reservation and enlarged French text.
test('extra-320',Q,async p=>{
  await p.reset('L');await p.frame()
  await p.page.evaluate(()=>{
    document.getElementById('routeHint').hidden=false
    document.getElementById('routeHint').textContent='Your bag is full. Put something down before you pick this up.'
    document.getElementById('boundary').hidden=false
  })
  await p.frame();let r=await p.read()
  assert(r.nodes.routeHint&&r.nodes.boundary);sound(r,[320,480]);await p.shot(out,'extra-notices')
  await p.page.evaluate(()=>{window.releaseBox=touchQa.ui.reserve('probe','driving',{x:200,y:255,width:100,height:20})})
  await p.frame();r=await p.read()
  assert(r.layout.row>0);sound(r,[320,480])
  await p.page.evaluate(()=>releaseBox());await p.frame()
  assert.equal((await p.read()).layout.row,0)
  await p.page.evaluate(()=>{window.large=touchQa.text.preview({locale:'fr-CA',text:2})})
  await p.page.evaluate(()=>document.fonts.ready);await p.step(40);await p.frame()
  r=await p.read();sound(r,[320,480])
  const words=await p.page.evaluate(()=>[act,primary].map(n=>[n.getAttribute('aria-label'),n.scrollWidth<=n.clientWidth,n.scrollHeight<=n.clientHeight]))
  assert.match(words[0][0],/Ascenseur/);assert.match(words[1][0],/Frapper/);assert(words.every(w=>w[1]&&w[2]))
  assert.equal(await p.page.locator('#sprint').getAttribute('aria-label'),'Sprinter')
  await p.shot(out,'extra-fr')
  await p.page.evaluate(()=>large.cancel())
  // Activation without a pointer reaches Jump and Sprint once each.
  await p.reset('Q')
  await p.page.evaluate(()=>{document.getElementById('jump').click();document.getElementById('sprint').click()})
  await p.step(40);r=await p.read();assert(r.player[1]>5.3);assert.equal(r.sprint,true)
  await p.page.evaluate(()=>document.getElementById('sprint').click());assert.equal((await p.read()).sprint,false)
})
test('extra-fine',{width:600,height:700,touch:false,wide:false},async p=>{
  await p.reset('L');await p.frame()
  const r=await p.read()
  assert.equal(r.layout.mode,'play');sound(r,[600,700]);assert(r.nodes.primary&&r.nodes.act)
  await p.shot(out,'extra-fine')
  await p.press('act');assert.equal((await p.read()).owner,'lift')
  await p.press('closeLift');await p.viewport(960,540)
  assert.equal((await p.read()).layout.mode,'off')
  const left=await p.page.evaluate(()=>touchQa.counts());assert.deepEqual([left.owned,left.marked,left.reserved],[1,0,0])
})

async function difference(a,b){
  const pixels=async f=>{
    const img=await loadImage(f),g=createCanvas(img.width,img.height).getContext('2d')
    g.drawImage(img,0,0);return g.getImageData(0,0,img.width,img.height).data
  }
  const [p,q]=[await pixels(a),await pixels(b)]
  return p.reduce((max,v,i)=>Math.max(max,Math.abs(v-q[i])),0)
}
for(const [width,height,touch] of [...sizes.map(s=>[...s,true]),[960,540,false]])both('11-'+width,{width,height,touch},async p=>{
  await p.reset('Q')
  if(stage>1&&touch){await p.page.evaluate(()=>touchProbe.setReadings(true));await p.frame()}
  const settle=async()=>{
    await p.page.evaluate(()=>walk.streaming.drain())
    // Buttons fade to their new background when the layout changes hands.
    await p.frame();await p.page.evaluate(()=>Promise.allSettled(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished)))
    if(p.wide)await p.page.evaluate(()=>touchProbe.view())
    let last,same=0
    for(let i=0;i<60&&same<3;i++){
      await p.frame()
      const next=JSON.stringify(await p.page.evaluate(()=>touchProbe.draw()))
      same=next===last?same+1:0;last=next
    }
    assert.equal(same,3)
    const image=await p.page.screenshot()
    if(p.wide)await p.page.evaluate(()=>touchProbe.restore())
    return {counts:JSON.parse(last),image}
  }
  const counts=()=>p.page.evaluate(()=>touchQa.counts())
  // Two extra actions show the extra button and the chooser. A bound layout starts with no clients.
  const extras=()=>stage>2&&touch?p.page.evaluate(()=>{touchProbe.clients={};for(const id of ['b','a']){touchProbe.client(id,{role:'auxiliary'});touchProbe.clients[id].show()}}):undefined
  await settle()
  await p.page.evaluate(()=>touchQa.off());const bare=await counts(),off=await settle()
  await p.page.evaluate(()=>touchQa.on());const mounted=await counts();await extras();await p.frame()
  if(stage>2&&touch){const r=await p.read();assert(r.nodes.auxiliary&&r.nodes.review);sound(r,[width,height]);await p.shot(out,'11-'+width)}
  const on=await settle()
  await p.page.evaluate(()=>touchQa.off());const back=await settle()
  assert.deepEqual(await counts(),bare);assert.deepEqual([bare.owned,bare.marked,bare.reserved],[0,0,0])
  assert.deepEqual(on.counts,off.counts);assert.deepEqual(back.counts,off.counts)
  const delta=await difference(off.image,back.image)
  assert(delta<=1,'Restored image differs by '+delta)
  // A start that fails after its reservation leaves nothing behind.
  if(touch)assert.equal(await p.page.evaluate(()=>{try{touchQa.on(true)}catch(e){return e.message}return JSON.stringify([touchQa.read(),matchMedia('(pointer:coarse)').matches,document.body.className])}),'probe rollback')
  assert.deepEqual(await counts(),bare)
  await p.page.evaluate(()=>touchQa.on());assert.deepEqual(await counts(),mounted);await extras();await settle();await p.frame()
  assert.equal(mounted.owned,touch?12:1)
  const before=p.requests.length
  const idle=await p.page.evaluate(async()=>{
    let mutations=0,layouts=0
    const revision=touchQa.read().revision,seen=new MutationObserver(m=>{mutations+=m.length})
    seen.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style','class','data-on']})
    const stop=touchQa.ui.subscribe(()=>layouts++)
    for(let i=0;i<10;i++){walk.controls.arbitration.present(walk.chase.yaw,true);await new Promise(r=>setTimeout(r,40))}
    seen.disconnect();stop()
    return {mutations,layouts,moved:touchQa.read().revision-revision}
  })
  assert.deepEqual(idle,{mutations:0,layouts:0,moved:0});assert.equal(p.requests.length,before)
  log['11-'+width+(p.wide?'-wide':'')]={...on.counts,delta}
})

// Milestone 2. Fixtures go through the real resolver, input and readouts.
const only=new RegExp(stage>2?'.':stage>1?'^(?!9|10)':'^(?![5-9]|10)')
const kinds=r=>r.events.filter(e=>['begin','refusal','contact','commit','miss','cancel','finish'].includes(e.event)).map(e=>e.event)
both('5-punch',Q,async p=>{
  await p.reset('Q');await p.step(600);await p.frame();await p.read()
  const at=await p.centre('primary'),seen=[]
  let t=0
  const next=async()=>{const r=await p.read();seen.push(...r.events.map(e=>({...e,at:t})));return r}
  const go=async ms=>{await p.step(ms);t+=ms;return next()}
  const start=await p.page.evaluate(()=>walk.p.elapsed)
  await p.down(1,at);await p.seen('pointerdown');let r=await next()
  assert.deepEqual(r.contacts,['primary']);await p.shot(out,'5-punch-down')
  await go(40);await p.up(1);await p.seen('pointerup');await next()
  await go(40);await p.down(1,at);await p.seen('pointerdown');await next()
  r=await p.page.evaluate(()=>[primary.getAttribute('aria-disabled'),primary.textContent,primary.hidden])
  assert.deepEqual(r,['true','Punch',false],'A busy hand keeps its caption');await p.shot(out,'5-punch-busy')
  await go(40);await p.up(1);await p.seen('pointerup');await next()
  while(t<600)await go(40)
  const list=kinds({events:seen})
  assert.deepEqual([...list].sort(),['begin','finish','miss','refusal'])
  const when=k=>seen.find(e=>e.event===k)
  assert(when('miss').at>=320&&when('miss').at<=360,'miss at '+when('miss').at)
  assert(when('finish').at>=480&&when('finish').at<=520,'finish at '+when('finish').at)
  assert.equal(await p.page.evaluate(()=>primary.getAttribute('aria-disabled')),'false')
  log['5-punch'+(p.wide?'-wide':'')]={start,events:seen.filter(e=>e.event!=='selection'&&e.event!=='reject')}
})
both('5-lift',Q,async p=>{
  await p.reset('L');await p.step(600);await p.frame();await p.read()
  await p.down(1,await p.centre('act'));await p.seen('pointerdown');await p.up(1);await p.seen('pointerup')
  const r=await p.read()
  assert.equal(r.owner,'lift');assert(!r.events.some(e=>/fists/.test(e.key)&&e.event!=='selection'&&e.event!=='reject'))
  await p.press('closeLift')
})
both('5-taps',Q,async p=>{
  await p.reset('Q')
  const rows=[['414',414,[],'touch',1],['415',415,[],'touch',0],['6+6',200,[6,0],'touch',0],['5.5+5.5',200,[5.5,0],'touch',1],['pen 5',200,[5],'pen',1],['pen 6',200,[6],'pen',0]]
  const found=[]
  for(const [name,ms,path,type,want] of rows){
    await p.page.evaluate(()=>{walk.controls.clear();touchProbe.step(1000)});const before=await p.read()
    assert.equal(before.act,'',name+' needs no direct action')
    await p.page.evaluate(a=>touchProbe.tap(...a),[ms,path,type])
    const r=await p.read(),n=r.events.filter(e=>e.event==='begin').length
    found.push([name,n]);assert.equal(n,want,name+' '+JSON.stringify([r.events,r.act,r.primary]))
  }
  log.taps=found
})
for(const [width,height] of sizes)both('6-'+width,{width,height},async p=>{
  await p.reset('L');await p.step(600);await p.frame()
  await p.page.evaluate(()=>{
    const say=label=>({label,text:touchQa.text.ref('interaction.action.original',{action:{literal:label,lang:'en-CA'}})})
    window.say=say;touchProbe.calls.length=0
    touchProbe.setWinners({interact:{verb:'enter',...say('Enter car')},primary:{verb:'swing',...touchProbe.words('interaction.action.punch')}})
    touchProbe.start()
  })
  await p.frame();let r=await p.read()
  assert.equal(r.act,'E Enter car');assert.equal(r.primary,'Punch');sound(r,[width,height]);await p.shot(out,'6-'+width+'-car')
  const act=await p.centre('act')
  await p.page.evaluate(()=>{touchProbe.setWinners({...touchProbe.offers,interact:{verb:'pickup',revision:1,...say('Pick up')}});touchProbe.at(40)})
  await p.frame();r=await p.read();assert.equal(r.act,'E Pick up');await p.shot(out,'6-'+width+'-pickup')
  await p.page.evaluate(()=>{touchProbe.offers.interact.revision=2})
  await p.down(1,act);await p.seen('pointerdown');await p.up(1);await p.seen('pointerup')
  r=await p.read();assert.deepEqual(kinds(r),['refusal']);assert.deepEqual(await p.page.evaluate(()=>touchProbe.calls),[])
  await p.page.evaluate(()=>touchProbe.at(140));await p.frame()
  await p.down(1,act);await p.seen('pointerdown');await p.page.evaluate(()=>touchProbe.at(200));await p.up(1);await p.seen('pointerup')
  assert.deepEqual(await p.page.evaluate(()=>touchProbe.calls.splice(0)),[{slot:'interact',phase:'begin',verb:'pickup',revision:2,generation:1}])
  // The upward swim is a separate owner's meaning for the same button.
  await p.page.evaluate(()=>touchProbe.setBody('rise'));await p.step(40);await p.frame()
  const y=(await p.read()).player[1],name=()=>p.page.evaluate(()=>[jump.getAttribute('aria-label'),jump.dataset.variant])
  assert.deepEqual(await name(),['Swim up','rise']);await p.shot(out,'6-'+width+'-swim')
  await p.down(2,await p.centre('jump'));await p.seen('pointerdown');await p.step(40);await p.cancel();await p.seen('pointercancel');await p.step(40)
  r=await p.read();near(r.player[1],y,.001);assert.equal(r.input.jump,false);assert.equal(r.input.jumpHeld,false)
  assert.equal(await p.page.evaluate(()=>walk.p.dive),0)
  assert.deepEqual(await p.page.evaluate(()=>touchProbe.calls.splice(0)),[{slot:'vertical',phase:'down'},{slot:'vertical',phase:'cancel'}])
  await p.page.evaluate(()=>touchProbe.setBody());await p.step(40);assert.deepEqual(await name(),['Jump','jump'])
  // The hand changes after the drawing and before the press.
  await p.page.evaluate(()=>{touchProbe.unbind();touchProbe.setHand('coffee')});await p.frame()
  r=await p.read();assert.equal(r.primary,'Take a sip');await p.shot(out,'6-'+width+'-drink')
  const before=await p.page.evaluate(()=>JSON.stringify([walk.life.portions,walk.city.state.data.item]))
  await p.page.evaluate(()=>{walk.life.product='meal'})
  await p.down(1,await p.centre('primary'));await p.seen('pointerdown');await p.up(1);await p.seen('pointerup')
  r=await p.read();assert.deepEqual(kinds(r),['refusal'])
  assert.equal(await p.page.evaluate(()=>JSON.stringify([walk.life.portions,walk.city.state.data.item])),before)
  await p.page.evaluate(()=>touchProbe.setHand())
})
both('7-hold',Q,async p=>{
  await p.reset('Q');await p.step(600)
  const timed={policy:{duration:.4,on:'crossing',tap:true}}
  const fresh=async()=>{
    await p.page.evaluate(timed=>{
      touchProbe.calls.length=0
      const o=touchProbe.words('interaction.action.sit'),q=touchProbe.words('interaction.action.punch')
      touchProbe.setWinners({interact:{verb:'sit',...o,...timed},primary:{verb:'swing',...q,...timed}});touchProbe.start()
    },timed);await p.frame();await p.read()
  }
  const at=ms=>p.page.evaluate(ms=>touchProbe.at(ms),ms),calls=()=>p.page.evaluate(()=>touchProbe.calls.map(c=>[c.slot,c.phase]))
  await fresh();const act=await p.centre('act'),hand=await p.centre('primary')
  const down=async(id,point)=>{await p.page.evaluate(()=>touchProbe.edges.splice(0));await p.down(id,point);await p.seen('pointerdown')}
  const up=async id=>{await p.page.evaluate(()=>touchProbe.edges.splice(0));await p.up(id);await p.seen('pointerup')}
  await down(1,act);await at(200)
  const ring=()=>p.page.evaluate(()=>parseFloat(touchProbe.ring('interact')))
  near(await ring(),.5,1e-9)
  // The stylesheet must not hide the drawn arc.
  near(await p.page.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('.touch-face .touch-ring path:last-child')).strokeDasharray)),.5,1e-9);await p.shot(out,'7-half')
  await at(399);near(await ring(),.9975,1e-9);assert.deepEqual(await calls(),[['interact','begin']])
  await at(400);await up(1)
  assert.deepEqual(await calls(),[['interact','begin'],['interact','held']]);assert.deepEqual(kinds(await p.read()),['begin','commit','finish'])
  await fresh();await down(1,act);await at(399);await up(1);await at(480)
  assert.deepEqual(await calls(),[['interact','begin'],['interact','tap']])
  // One finger is lost while the other keeps its own hold.
  await fresh();await down(1,act)
  const id=await p.page.evaluate(()=>touchProbe.edges.find(e=>e.type==='pointerdown').id)
  await at(40);await down(2,hand);await at(200)
  // Chrome applies a capture, and reports its loss, only with that finger's next event.
  await p.move({1:[act[0]-8,act[1]]});await p.seen('gotpointercapture')
  await p.page.evaluate(id=>document.getElementById('act').releasePointerCapture(id),id)
  await p.move({1:[act[0]-16,act[1]]});await p.seen('lostpointercapture');await p.frame()
  let r=await p.read();assert.deepEqual(r.contacts,['primary']);assert.deepEqual(await calls(),[['interact','begin'],['primary','begin'],['interact','cancel']])
  await p.shot(out,'7-one-lost')
  await at(440);await up(1);r=await p.read();assert.deepEqual(r.contacts,['primary'])
  await at(480);await up(2);r=await p.read();assert.deepEqual(r.contacts,[])
  assert.deepEqual(await calls(),[['interact','begin'],['primary','begin'],['interact','cancel'],['primary','held']])
  await fresh();await down(1,act);await at(160)
  await p.page.evaluate(()=>{touchProbe.offers.interact.generation=2});await at(200);await p.frame()
  r=await p.read();assert.equal(r.act,'E Sit down');assert.deepEqual(r.contacts,[]);assert.equal(kinds(r).filter(k=>k==='cancel').length,1)
  await at(440);await up(1);assert.deepEqual(await calls(),[['interact','begin'],['interact','cancel']])
  await fresh();await down(1,act);await at(400);await at(440);await p.page.keyboard.press('m');await p.frame()
  r=await p.read();assert.equal(r.owner,'map');assert.equal(kinds(r).filter(k=>k==='commit').length,1)
  await up(1);assert.equal((await calls()).filter(c=>c[1]==='held').length,1);await p.press('resume')
  await p.page.evaluate(()=>touchProbe.unbind())
})
for(const [width,height] of sizes)both('8-'+width,{width,height},async p=>{
  for(const place of ['Q','P','L']){
    await p.reset(place);await p.step(600)
    // An earlier case may have left a passing notice. It expires on the real clock.
    await p.page.waitForFunction(()=>!Object.keys(touchQa.readouts.read().deadlines).length)
    await p.page.evaluate(place=>{
      if(place!=='L')touchProbe.setWinners({interact:{verb:'enter',...touchProbe.words('interaction.car.enter')},primary:{verb:'swing',...touchProbe.words('interaction.action.punch')}})
      touchProbe.setReadings(true);touchProbe.present()
    },place)
    await p.frame();await p.frame();let r=await p.read()
    const tag='8-'+width+'-'+place
    await p.shot(out,tag+'-en')
    assert(r.nodes.status&&r.nodes.balance,'Both strips are placed')
    assert.deepEqual([r.nodes.status.slice(2),r.nodes.balance.slice(2)],[[100,46],[176,46]])
    assert(r.nodes.act&&r.nodes.primary);sound(r,[width,height])
    // The published bounds are the drawn ones.
    for(const [k,id] of [['status','status'],['balance','balance']]){
      const b=await p.page.evaluate(k=>Object.values(touchQa.readouts.read()[k]??{}),k);assert.deepEqual(b.map(Math.round),r.nodes[id].map(Math.round))
    }
    const key=await p.page.evaluate(()=>['interact','primary'].map(k=>walk.controls.arbitration.service.current()[k].key))
    await p.page.evaluate(()=>{window.large=touchQa.text.preview({locale:'fr-CA',text:2})})
    await p.page.evaluate(()=>document.fonts.ready);await p.page.evaluate(()=>touchProbe.present());await p.frame();await p.frame()
    r=await p.read();await p.shot(out,tag+'-fr2');sound(r,[width,height])
    assert.deepEqual(await p.page.evaluate(()=>['interact','primary'].map(k=>walk.controls.arbitration.service.current()[k].key)),key)
    const seen=await p.page.evaluate(()=>[act,primary].map((n,i)=>{
      const f=document.querySelectorAll('.touch-face')[i],s=f.querySelector('span'),b=n.getBoundingClientRect(),t=s.getBoundingClientRect()
      return {name:n.getAttribute('aria-label'),face:f.dataset.face,inside:f.dataset.face==='words'?n.scrollWidth<=n.clientWidth&&n.scrollHeight<=n.clientHeight:!t.width||t.width<=b.width-12+.5&&t.height<=b.height}
    }))
    assert(seen.every(s=>s.inside),JSON.stringify(seen))
    if(place==='L')assert.match(seen[0].name,/Ascenseur/)
    assert.match(seen[1].name,/Frapper/)
    if(seen.some(s=>s.face!=='words')){
      assert(r.nodes.review,'A shortened action offers its full terms')
      await p.press('review');await p.frame()
      const menu=await p.page.evaluate(()=>[...document.querySelectorAll('.ui-menu .ui-list button')].map(n=>[n.textContent,n.offsetHeight]))
      const full=await p.page.evaluate(()=>touchQa.ui.read().owner)
      assert.equal(full,'touch-hud-layout');assert.equal(menu.length,2);assert(menu.every(m=>m[1]>=44))
      if(place==='L')assert.deepEqual(menu.map(m=>m[0]),['Ascenseur','Frapper'])
      await p.shot(out,tag+'-review')
      const count=await p.page.evaluate(()=>touchProbe.calls.length)
      await p.page.tap('.ui-menu .ui-list button');await p.page.evaluate(()=>touchProbe.present());await p.frame();await p.step(40);await p.frame()
      const after=await p.read()
      assert.equal(after.owner,'play');assert.equal(after.focus,'act');assert.equal(await p.page.evaluate(()=>touchProbe.calls.length),count)
      assert(!after.events.some(e=>e.event==='begin'))
    }
    log[tag+(p.wide?'-wide':'')]={faces:seen,nodes:r.nodes}
    await p.press('phone');await p.frame();r=await p.read()
    assert.equal(r.owner,'phone');for(const id of ['act','primary','status','balance','review','caption','stick'])assert.equal(r.nodes[id],undefined,id)
    await p.shot(out,tag+'-phone')
    await p.press('phonePanel > button');await p.page.evaluate(()=>touchProbe.present());await p.frame()
    assert.equal((await p.read()).owner,'play')
    await p.page.evaluate(()=>{large.cancel();touchProbe.present()});await p.frame();await p.frame()
    r=await p.read();assert(r.nodes.status&&r.nodes.balance&&!r.nodes.review);sound(r,[width,height])
    await p.page.evaluate(()=>{touchProbe.setReadings(false);touchProbe.unbind?.()})
  }
})
for(const [width,height] of sizes)test('8-apps-'+width,{width,height},async p=>{
  await p.reset('Q');await p.step(40)
  const open=async()=>{await p.press('phone');await p.frame()}
  await open()
  const list=()=>p.page.evaluate(()=>{
    const all=[...document.querySelectorAll('#phonePanel .ui-pages button')].filter(n=>n.getClientRects().length),tops=[...new Set(all.map(n=>n.offsetTop))].sort((a,b)=>a-b)
    all.forEach(n=>n.toggleAttribute('data-second',n.offsetTop===tops[1]));return all.filter(n=>n.offsetTop===tops[1]).map(n=>n.textContent)
  })
  const apps=await list();assert(apps.length>1,JSON.stringify(apps));const got=[]
  for(let i=0;i<apps.length;i++){
    if(i){await open();await list()}
    await p.read()
    const n=p.page.locator('#phonePanel [data-second]').nth(i)
    await n.scrollIntoViewIfNeeded();await n.tap();await p.frame()
    const r=await p.read(),page=await p.page.evaluate(()=>touchQa.ui.read().page)
    got.push([apps[i],r.owner,page]);assert(['phone','map'].includes(r.owner));assert(!r.events.some(e=>e.event==='begin'))
    if(r.owner==='map')await p.press('resume');else await p.page.evaluate(()=>walk.city.close())
    await p.frame();assert.equal((await p.read()).owner,'play')
  }
  assert.equal(new Set(got.map(g=>g[1]+g[2])).size,got.length,JSON.stringify(got));log['apps-'+width]=got
})

// Milestone 3. Registered controls, travel, restarts and places.
const beat=async(p,ms=40)=>{await p.step(ms);await p.frame()}
const touches=p=>({
  async down(id,cell){await p.page.evaluate(()=>touchProbe.edges.splice(0));const at=await p.centre(cell);await p.down(id,at);await p.seen('pointerdown');return at},
  async up(id){await p.page.evaluate(()=>touchProbe.edges.splice(0));await p.up(id);await p.seen('pointerup')}
})
const heard=p=>p.page.evaluate(()=>touchProbe.heard.splice(0).map(e=>[e.id,e.phase,e.serial,+e.x.toFixed(3),e.pressed]))
const layout=p=>p.page.evaluate(()=>touchQa.read())
const key=(id,owner='probe')=>JSON.stringify([owner,id])
for(const [width,height] of sizes)both('9-extra-'+width,{width,height},async p=>{
  const t=touches(p),size=[width,height]
  for(const order of [['a','b'],['b','a']]){
    await p.reset('Q');await p.page.evaluate(()=>touchProbe.unregister());await beat(p)
    const bare=await p.read();assert.equal(bare.nodes.auxiliary,undefined);assert.equal(bare.nodes.review,undefined)
    await p.page.evaluate(order=>{for(const id of order)touchProbe.client(id,{role:'auxiliary',word:id==='a'?'talk':'order'});for(const id of order)touchProbe.clients[id].show()},order)
    await p.frame();const r=await p.read()
    assert.equal(r.layout.bindings.auxiliary,key('a'));assert.equal(r.layout.selected,key('a'))
    assert(r.nodes.auxiliary&&r.nodes.review);sound(r,size)
    // Finding a target never moves a thumb.
    for(const id of ['stick','jump','sprint','phone','map'])assert.deepEqual(r.nodes[id],bare.nodes[id],id)
    assert.deepEqual(await p.page.evaluate(()=>touchProbe.hits(['auxiliary','review'])),[])
  }
  await p.shot(out,'9-'+width+'-two')
  await p.step(40);await p.press('review');await p.frame()
  const rows=await p.page.evaluate(()=>[...document.querySelectorAll('.ui-menu .ui-list button')].map(n=>{const b=n.getBoundingClientRect();return [n.textContent,b.height,b.top,b.bottom]}))
  assert.deepEqual(rows.map(r=>r[0]),['Punch','✓ Talk','Order']);assert(rows.every(r=>r[1]>=44)&&rows.slice(1).every((r,i)=>r[2]-rows[i][3]>=8),JSON.stringify(rows))
  assert(await p.page.locator('.ui-menu > button').isVisible(),'Close stays available')
  await p.shot(out,'9-'+width+'-chooser')
  await p.page.tap('.ui-menu .ui-list button:nth-child(3)');await beat(p);await beat(p)
  let r=await p.read();assert.equal(r.owner,'play');assert.equal(r.layout.selected,key('b'));assert.equal(r.focus,'auxiliary')
  assert.deepEqual(await heard(p),[],'Choosing uses nothing');assert(!r.events.some(e=>e.event==='begin'))
  // The chosen control disappears under the finger, and its result comes late.
  await p.page.evaluate(()=>{touchProbe.answer=(id,e)=>e.phase==='down'?new Promise(done=>{window.late=done}):undefined})
  await t.down(1,'auxiliary');assert.deepEqual((await layout(p)).pressed,['auxiliary'])
  assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['b','down']]);await p.shot(out,'9-'+width+'-pressed')
  await beat(p);await p.page.evaluate(()=>touchProbe.clients.b.remove());await p.frame()
  r=await p.read();assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['b','cancel']]);assert.equal(r.layout.selected,key('a'));assert.deepEqual(r.contacts,[]);assert.equal(r.nodes.review,undefined)
  await p.page.evaluate(()=>late('done'));await beat(p);await t.up(1);await beat(p)
  assert.deepEqual(await heard(p),[],'The remaining action is not used');assert.equal((await layout(p)).disabled.includes('auxiliary'),false)
  await p.page.evaluate(()=>{touchProbe.answer=undefined})
  await t.down(1,'auxiliary');await t.up(1);assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['a','down'],['a','up']])
  // Unavailable, timed and enlarged.
  await p.page.evaluate(()=>touchProbe.clients.a.show({enabled:false,reason:touchQa.text.ref('touch-hud-layout.recovery.name')}));await p.frame()
  assert.deepEqual(await p.page.evaluate(()=>['aria-disabled','aria-description','aria-label'].map(k=>auxiliary.getAttribute(k))),['true','Compact controls','Talk'])
  await t.down(1,'auxiliary');await t.up(1);assert.deepEqual(await heard(p),[]);assert.match(await p.page.evaluate(()=>String(walk.city.message)),/Compact controls/)
  await p.page.evaluate(()=>touchProbe.clients.a.show({progress:.5}));await p.frame()
  near(await p.page.evaluate(()=>parseFloat(getComputedStyle(document.querySelector('.touch-extra .touch-ring path:last-child')).strokeDasharray)),.5,1e-9);await p.shot(out,'9-'+width+'-half')
  await p.page.evaluate(()=>{touchProbe.clients.a.show();window.large=touchQa.text.preview({locale:'fr-CA',text:2})})
  await p.page.evaluate(()=>document.fonts.ready);await beat(p);await p.frame()
  r=await p.read();sound(r,size);assert.equal(await p.page.locator('#auxiliary').getAttribute('aria-label'),'Parler');await p.shot(out,'9-'+width+'-fr2')
  await p.page.evaluate(()=>large.cancel());await beat(p)
})
for(const [width,height] of sizes)both('9-drive-'+width,{width,height},async p=>{
  const t=touches(p),size=[width,height]
  await p.reset('Q');await beat(p);const before=await p.read(),cars=await p.page.evaluate(()=>walk.traffic.length??walk.traffic.cars?.length)
  await p.page.evaluate(()=>{touchProbe.client('horn',{role:'auxiliary'});touchProbe.clients.horn.show();touchProbe.drive()});await p.frame()
  let r=await p.read();sound(r,size)
  assert.deepEqual(['stick','sprint','auxiliary','jump'].map(k=>r.layout.bindings[k]),['wheel','gas','brake','hand'].map(id=>key(id,'driver')));assert.equal(r.layout.driving,true)
  for(const id of ['stick','jump','sprint','phone','map'])assert.deepEqual(r.nodes[id],before.nodes[id],id)
  assert.deepEqual(await p.page.evaluate(()=>['stick','sprint','jump','auxiliary'].map(id=>document.querySelectorAll('#'+id).length)),[1,1,1,1])
  assert.deepEqual(await p.page.evaluate(()=>['sprint','auxiliary','jump'].map(id=>document.getElementById(id).getAttribute('aria-label'))),['Open','Brake','Exit'])
  await p.shot(out,'9-'+width+'-drive')
  const [x,y]=await t.down(1,'stick');await p.move({1:[x+18,y]});await t.down(2,'sprint');await beat(p)
  r=await p.read();const list=await heard(p),turn=18/(.32*r.nodes.stick[2])
  assert.deepEqual(list.filter(e=>e[0]==='gas').map(e=>e[1]),['down']);assert.deepEqual([list[0][0],list[0][1]],['wheel','down']);near(list.findLast(e=>e[0]==='wheel')[3],turn,.01)
  assert.equal(new Set(list.filter(e=>e[0]==='wheel').map(e=>e[2])).size,1,'One stream')
  assert.deepEqual([r.input.right+0,r.input.forward+0,r.input.run,r.sprint],[0,0,false,false]);assert.deepEqual(r.player,before.player)
  assert.deepEqual([...r.layout.pressed].sort(),['sprint','stick']);await p.shot(out,'9-'+width+'-steer')
  // The brake and handbrake work beside the wheel.
  await t.down(3,'auxiliary');await t.down(4,'jump');await beat(p);r=await p.read();assert.equal(r.input.jumpHeld,false);near(r.player[1],before.player[1],1e-6)
  for(const id of [4,3,2,1])await t.up(id)
  assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['brake','down'],['hand','down'],['hand','up'],['brake','up'],['gas','up'],['wheel','up']])
  // Back on foot with a finger still down: it is cancelled and does not start to walk.
  await t.down(1,'stick');await p.page.evaluate(()=>{for(const id of ['wheel','gas','brake','hand'])touchProbe.clients[id].remove()});await p.frame()
  await p.move({1:[x,y-30]});await beat(p);r=await p.read()
  assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['wheel','down'],['wheel','cancel']])
  assert.deepEqual([r.input.right+0,r.input.forward+0],[0,0]);assert.equal(r.layout.driving,false);assert.equal(r.layout.selected,key('horn'));assert.equal(await p.page.locator('#sprint').getAttribute('aria-label'),'Sprint')
  await t.up(1);await stroke(p,18);await beat(p);near((await p.read()).input.forward,18/(.32*r.nodes.stick[2]),1e-3);await p.up(1);await beat(p)
  assert.equal(await p.page.evaluate(()=>walk.traffic.length??walk.traffic.cars?.length),cars);assert.equal(await p.page.evaluate(()=>!!walk.drive?.car),false)
})
both('9-contract',Q,async p=>{
  const t=touches(p)
  await p.reset('Q');await beat(p)
  const found=await p.page.evaluate(()=>{
    const t=touchProbe,a=t.client('a',{role:'auxiliary'}),seen=[],fails=[]
    const bad=touchQa.subscribe(()=>{fails.push(1);throw Error('observer')}),good=touchQa.subscribe(e=>{
      seen.push([e.previous.revision,e.current.revision,e.reason])
      if(seen.length===1)t.clients.b.show()
    })
    t.client('b',{role:'auxiliary'})
    const thrown=[];for(const def of [{role:'auxiliary'},{role:'wing'},{role:'auxiliary',mark:'none'}])try{t.client('a',def)}catch(e){thrown.push(e.message.split(' ')[0])}
    const on={active:true,enabled:true},r=[a.publish(0,on),a.publish(0,on),a.publish(-1,on),a.publish(Number.MAX_SAFE_INTEGER,on),a.publish(Number.MAX_SAFE_INTEGER+1,on)]
    const s=touchQa.read();good();good();bad()
    return {seen,fails:fails.length,thrown,r,frozen:[s,s.bounds].every(Object.isFrozen),selected:s.selected}
  })
  assert.deepEqual(found.thrown,['Duplicate','Invalid','Invalid']);assert.deepEqual(found.r,[true,false,false,true,false]);assert.equal(found.fails,1,'A throwing observer is detached');assert(found.frozen)
  assert(found.seen.length>1&&found.seen.every((e,i)=>e[1]===e[0]+1&&(!i||e[0]===found.seen[i-1][1])),'Nested changes arrive in order '+JSON.stringify(found.seen))
  await p.frame();const r=await p.read();sound(r,[320,480]);for(const id of [...play,'auxiliary'])assert(r.nodes[id],id+' vanished')
  // A swimming owner through the same registration, and an annotation on a real winner.
  await p.page.evaluate(()=>{touchProbe.client('swim',{role:'vertical',mode:'body',mark:'rise',binding:'Space'});touchProbe.clients.swim.show()});await beat(p)
  const y=(await p.read()).player[1];await t.down(1,'jump');await beat(p);await p.cancel();await p.seen('pointercancel');await beat(p)
  assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['swim','down'],['swim','cancel']]);near((await p.read()).player[1],y,.001)
  assert.equal(await p.page.evaluate(()=>jump.dataset.variant),'rise');await p.shot(out,'9-swim')
  await p.page.evaluate(()=>{touchProbe.clients.swim.remove();touchProbe.client('note',{role:'annotation',verb:'swing',mark:'grab',word:'take',short:touchQa.text.ref('touch-hud-layout.verb.take')});touchProbe.clients.note.show()
    touchProbe.setWinners({primary:{verb:'swing',...touchProbe.words('interaction.car.enter')}});touchProbe.present()
    window.large=touchQa.text.preview({locale:'fr-CA',text:2})});await beat(p);await p.frame()
  const face=await p.page.evaluate(()=>{const n=document.querySelectorAll('.touch-face')[1];return [n.dataset.face,n.querySelector('span').textContent,primary.textContent===touchProbe.words('interaction.car.enter').label]})
  assert.deepEqual(face,['verb','Prendre',true]);await p.shot(out,'9-annotation');await p.page.evaluate(()=>{large.cancel();touchProbe.unbind()});await beat(p)
  // A thrown client loses only its own control.
  await p.page.evaluate(()=>{touchProbe.answer=(id,e)=>{if(id==='a'&&e.phase==='down')throw Error('client')}});await p.frame()
  await t.down(1,'auxiliary');await t.up(1);assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['a','down'],['a','cancel']]);assert.equal((await layout(p)).selected,key('b'))
})
both('10-travel',Q,async p=>{
  const gate=()=>p.page.evaluate(()=>{
    const t=walk.terrain,load=t.loadStart
    window.gate=new Promise(open=>{window.openGate=()=>{t.loadStart=load;open()}})
    t.loadStart=async(...a)=>{window.waiting=true;await window.gate;return load.apply(t,a)};window.waiting=false
  })
  for(const aborted of [false,true]){
    await p.reset('Q');await beat(p);await gate();await p.page.evaluate(()=>{touchProbe.client('a',{role:'auxiliary'});touchProbe.clients.a.show()})
    const home=(await p.read()).player
    await stroke(p,18);await beat(p);assert((await p.read()).input.forward>0)
    // The real journey, held while its ground loads.
    await p.page.evaluate(()=>{walk.waterloo.set({sky:'Rain',minute:1140});window.trip=walk.travel(1).then(()=>'done',String)})
    await p.page.waitForFunction(()=>window.waiting);await p.frame()
    let r=await p.read();assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.deepEqual(r.contacts,[]);await p.step(40)
    if(aborted)await p.page.evaluate(()=>{const a=walk.controls.activity;a.cancel(a.read().action.token,'probe')})
    await p.page.evaluate(()=>openGate());assert.equal(await p.page.evaluate(()=>trip),'done');await p.page.evaluate(()=>walk.streaming.drain());await beat(p)
    r=await p.read();const at=aborted?home:[268.4,,-239.2]
    near(r.player[0],at[0],.5);near(r.player[2],at[2],.5);assert.equal(r.owner,'play');assert.equal(r.layout.mode,'play')
    assert.deepEqual(r.stick.map(Math.abs),[0,0]);assert.equal(r.input.forward+0,0);sound(r,[320,480]);await p.shot(out,'10-'+(aborted?'aborted':'arrived'))
    await p.up(1);await beat(p);assert.equal((await p.read()).input.forward+0,0)
    await p.press('map');await p.frame();r=await p.read();assert.equal(r.owner,'map');await p.shot(out,'10-map-'+(aborted?'Q':'P'));await p.press('resume');await beat(p)
    await stroke(p,18);await beat(p);assert((await p.read()).input.forward>0);await p.up(1);await p.page.evaluate(()=>touchProbe.unregister())
  }
})
for(const place of ['Q','L'])both('10-restart-'+place,Q,async p=>{
  const t=touches(p),counts=()=>p.page.evaluate(()=>touchQa.counts())
  await p.reset(place);await beat(p)
  await p.page.evaluate(()=>touchQa.off());const bare=await counts();assert.deepEqual([bare.owned,bare.marked,bare.reserved],[0,0,0])
  for(const fail of [false,true]){
    if(fail)assert.equal(await p.page.evaluate(()=>{try{touchQa.on(true)}catch(e){return e.message}}),'probe rollback')
    else{
      await p.page.evaluate(()=>{touchQa.on();touchProbe.clients={};touchProbe.client('a',{role:'auxiliary'});touchProbe.clients.a.show()
        touchProbe.answer=(id,e)=>e.phase==='down'?new Promise(done=>{window.late=done}):undefined;window.told=0;touchQa.subscribe(()=>{told++})})
      await beat(p);await t.down(1,'auxiliary');await heard(p)
      const left=await p.page.evaluate(()=>{touchQa.off();const n=told;late();touchProbe.clients.a.show();return [n,touchProbe.clients.a.remove(),touchProbe.clients.a.publish(99,{active:true,enabled:true})]})
      await p.frame();assert.deepEqual(left.slice(1),[false,false]);assert.equal(await p.page.evaluate(()=>told),left[0],'No late notice')
      assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['a','cancel']]);await t.up(1)
      await p.page.evaluate(()=>{touchProbe.answer=undefined;touchProbe.clients={}})
    }
    assert.deepEqual(await counts(),bare);assert.equal(await p.page.evaluate(()=>!!walk.controls.vertical||[...document.querySelectorAll('*')].some(n=>[1,2,3,4,5,6,7,8].some(i=>{try{return n.hasPointerCapture(i)}catch{return false}}))),false)
  }
  await p.page.evaluate(()=>{touchQa.on();touchProbe.client('a',{role:'auxiliary'});touchProbe.clients.a.show()});await beat(p);await beat(p)
  let r=await p.read();sound(r,[320,480]);await p.shot(out,'10-restart-'+place)
  await t.down(1,'auxiliary');await t.up(1);assert.deepEqual((await heard(p)).map(e=>e.slice(0,2)),[['a','down'],['a','up']])
  await p.step(1000);await p.frame();await p.read()
  await t.down(1,'primary');await t.up(1);r=await p.read();assert.equal(r.events.filter(e=>e.event==='begin').length,1);await p.step(1000)
  // The whole feature host stops and starts with its own cleanup.
  await p.page.evaluate(async()=>{touchProbe.unregister();walk.things.stop();await walk.things.restart()});await p.page.waitForFunction(()=>walk.things.ready&&window.touchQa);await p.page.evaluate(()=>touchProbe.listen());await beat(p)
  r=await p.read();assert.equal(r.layout.mode,'play');sound(r,[320,480]);assert.equal(r.nodes.auxiliary,undefined)
  const saved=await p.page.evaluate(()=>Object.entries(localStorage).filter(([k,v])=>/touch-hud|auxiliary|"grip/.test(k+v)).map(e=>e[0]));assert.deepEqual(saved,[],'Nothing about touch is saved')
})
test('10-reload',{...Q,fresh:true},async p=>{
  await p.reset('Q');await beat(p);await p.page.evaluate(()=>{touchProbe.client('a',{role:'auxiliary'});touchProbe.clients.a.show()});await beat(p);await stroke(p,18)
  const keys=()=>p.page.evaluate(()=>Object.keys(localStorage).sort())
  const old=await keys();await p.page.reload({waitUntil:'commit'})
  await p.page.waitForFunction(()=>window.walk?.things.ready&&window.touchQa&&walk.ui&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
  const s=await p.page.evaluate(()=>[touchQa.read(),walk.controls.stickX,walk.controls.stickY,walk.controls.sprint])
  assert.deepEqual(s.slice(1),[0,0,false]);assert.equal(s[0].mode,'play');assert.equal(s[0].selected,undefined);assert.deepEqual(s[0].pressed,[]);assert(!(await keys()).some(k=>/touch-hud/.test(k)))
  log.storage=old
})
// One layout for every kind of place that the map offers, in both cities.
for(const [width,height] of sizes)test('10-places-'+width,{width,height},async p=>{
  await p.reset('Q');const rows=[]
  await p.page.evaluate(()=>{touchProbe.client('a',{role:'auxiliary'});touchProbe.clients.a.show()})
  for(let i=0;i<10;i++){
    await p.page.evaluate(async i=>{walk.waterloo.set(i%2?{sky:'Snow',minute:1320}:{sky:'Clear',minute:720});await walk.travel(i)},i)
    await beat(p);const r=await p.read();assert.equal(r.layout.mode,'play',r.title);sound(r,[width,height]);rows.push([r.title,r.layout.row,...r.player.map(Math.round)])
    assert.deepEqual(await p.page.evaluate(ids=>touchProbe.hits(ids),[...play,'auxiliary']),[],r.title);if(i===5||i===8)await p.shot(out,'10-'+width+'-place'+i)
  }
  // Downtown Kitchener uses the same layout as soon as its ground can be reached.
  rows.push(['Kitchener',await p.page.evaluate(()=>walk.go(3400,2600,0).catch(e=>String(e)))])
  log['places-'+width]=rows;console.log(JSON.stringify(rows));assert.equal(new Set(rows.slice(0,10).map(r=>r.slice(2).join())).size,10)
})

const failed=[]
await game(out,async visit=>{
  // One empty context per view size and camera pass. Each case resets the place, insets and size.
  const passes=new Map()
  for(const row of tests)if(filter.test(row[0])&&only.test(row[0])){
    const key=JSON.stringify(row[1])
    passes.set(key,[...passes.get(key)??[],row])
  }
  for(const list of [...passes.values()].sort((a,b)=>a[0][1].wide-b[0][1].wide)){
    const options=list[0][1]
    try{await visit(options,async p=>{
      for(const [name,,fn] of list){
        const start=Date.now()
        try{
          await p.clean(options)
          await fn(p);console.log('pass',name,Math.round((Date.now()-start)/1000)+'s')
        }catch(error){
          failed.push(name);console.log('FAIL',name,error.stack?.split('\n').slice(0,14).join('\n'))
          await p.page.screenshot({path:resolve(out,'fail-'+name+'.jpg'),quality:80}).catch(()=>{})
        }
      }
    })}catch(error){failed.push(list[0][0]+' pass');console.log('FAIL',error)}
  }
})
writeFileSync(resolve(out,'checks-'+(process.argv[4]??'all').replace(/\W/g,'')+'.json'),JSON.stringify({log,failed},null,2))
console.log(failed.length?'Failed '+failed.join(', '):'All passed')
process.exitCode=failed.length?1:0
