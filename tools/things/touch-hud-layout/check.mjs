// node tools/things/touch-hud-layout/check.mjs 1 ../proof [case filter]
import {game} from './game.mjs'
import {overlaps} from '../../../src/things/ui-framework/index.ts'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const out=resolve(process.argv[3]??'.'),filter=new RegExp(process.argv[4]??'.')
assert.equal(process.argv[2],'1','Milestones 2 and 3 are not built')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
const sizes=[[320,480],[480,320],[768,1024]],log={}
const near=(a,b,d=1)=>assert(Math.abs(a-b)<=d,a+' is not within '+d+' of '+b)
const rect=([x,y,width,height])=>({x,y,width,height})
const play=['stick','map','jump','sprint','phone','audio','pause','primary']

function sound(r,[width,height],{aim=true}={}){
  const {safe,limit,bounds}=r.layout,nodes=Object.entries(r.nodes).filter(([id])=>id!=='credit')
  for(const [id,[x,y,w,h]] of nodes){
    if(['place','routeHint','boundary'].includes(id))continue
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
  const settle=async()=>{
    await p.page.evaluate(()=>walk.streaming.drain())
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
  await settle()
  await p.page.evaluate(()=>touchQa.off());const bare=await counts(),off=await settle()
  await p.page.evaluate(()=>touchQa.on());const on=await settle(),mounted=await counts()
  await p.page.evaluate(()=>touchQa.off());const back=await settle()
  assert.deepEqual(await counts(),bare);assert.deepEqual([bare.owned,bare.marked,bare.reserved],[0,0,0])
  assert.deepEqual(on.counts,off.counts);assert.deepEqual(back.counts,off.counts)
  const delta=await difference(off.image,back.image)
  assert(delta<=1,'Restored image differs by '+delta)
  // A start that fails after its reservation leaves nothing behind.
  if(touch)assert.equal(await p.page.evaluate(()=>{try{touchQa.on(true)}catch(e){return e.message}return JSON.stringify([touchQa.read(),matchMedia('(pointer:coarse)').matches,document.body.className])}),'probe rollback')
  assert.deepEqual(await counts(),bare)
  await p.page.evaluate(()=>touchQa.on());await settle();await p.frame()
  assert.deepEqual(await counts(),mounted);assert.equal(mounted.owned,touch?5:1)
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

const failed=[]
await game(out,async visit=>{
  // One empty context per view size and camera pass. Each case resets the place, insets and size.
  const passes=new Map()
  for(const row of tests)if(filter.test(row[0])){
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
