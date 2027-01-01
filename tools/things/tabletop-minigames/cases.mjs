import assert from 'node:assert/strict'

const close=(a,b,e=1e-4,what='')=>assert(Math.abs(a-b)<=e,`${what} ${a} is not ${b}`)
const event=(s,name,more={})=>s.events.filter(e=>e.event===name&&Object.entries(more).every(([k,v])=>e[k]===v))
const first=[-302.531389,4.462,365.277785]
async function sit(g,options){
  const ready=await g.call('prepare',options)
  assert(ready.partner,'nobody is at the counter');assert(ready.match,'no invitation')
  const s=await g.see()
  assert(['Sit down','S’asseoir'].includes(s.interact),s.interact)
  await g.call('mark');await g.tapAct(0)
}
async function play(g,options){await sit(g,options);await g.to(1.25);const s=await g.see();assert.equal(s.phase,'ready');return s}

// Acceptance check 1.
async function knock(g){
  await sit(g,{})
  await g.to(.3);await g.shot('1-approach')
  await g.to(.55);let s=await g.see()
  close(event(s,'contact',{source:'seat'})[0].at,.55)
  assert.equal(s.seat,0);for(const [i,k] of ['x','y','z'].entries())close(s.player[k],first[i],.001,k)
  assert.equal(event(s,'occupied',{source:'game'}).length,0)
  await g.to(.75);s=await g.see()
  close(event(s,'finish',{source:'seat'})[0].at,.75);close(event(s,'occupied',{source:'game'})[0].at,.75)
  await g.to(1);await g.shot('2-entry')
  await g.to(1.249);assert.equal((await g.see()).phase,'framing')
  await g.to(1.25);s=await g.see()
  const ready=event(s,'ready')[0].at
  close(ready,1.25);assert.equal(s.turn,'player');assert.equal(s.mode,'seated')
  await g.shot('3-ready');await g.wide('3-ready-wide')
  await g.aim(.5,.75);await g.reads('Knock twice 0 of 7')
  await g.aim(.5,.25);await g.call('forceDraw');assert.equal((await g.see()).primary,'Knock once');await g.reads('Knock once 0 of 7')
  // The bar for walking keys is wrong here, so it waits.
  assert.equal(await g.seen('#help'),false)
  await g.primary(true);assert.equal((await g.see()).phase,'acting')
  await g.to(ready+.1);await g.shot('4-held');await g.primary(false)
  await g.to(ready+.4);await g.shot('5-reach')
  await g.to(ready+.1+16/30);s=await g.see()
  assert.equal(event(s,'contact',{source:'game'}).length,1)
  close(event(s,'contact',{source:'game'})[0].at,ready+.1+16/30);assert.equal(s.shown.count,1)
  await g.shot('6-contact');await g.wide('6-contact-wide')
  assert.equal(s.subtype,'last-knock')
  await g.to(ready+.9);s=await g.see()
  close(event(s,'finish',{source:'game'})[0].at,ready+.9);assert.equal(s.turn,'partner');await g.reads('Their turn 1 of 7')
  await g.to(ready+1.1);await g.tapAct(ready+1.1);const left=await g.see()
  assert.equal(left.phase,null);assert.equal(left.seat,0)
  await g.shot('7-returning')
  await g.to(ready+1.3);s=await g.see()
  assert.equal(s.mode,null);assert.equal(s.action,null);assert.equal(s.desk,false);assert.equal(s.seat,0)
  assert.equal(s.receipt.cause,'quit');assert.equal(s.receipt.shown.count,1)
  const view=s.camera
  await g.to(ready+1.5);await g.shot('8-returned');await g.wide('8-returned-wide')
  const still=(await g.see()).camera
  for(const k of ['x','y','z'])close(view[k],still[k],.02,'camera '+k)
  assert.equal(s.interact,'Stand up')
  // Nobody can stand into a wall. The seat stays until the way back is clear.
  await g.call('setSurface','exit');await g.to(ready+1.6);await g.tapAct(ready+1.6)
  await g.to(ready+2.4);s=await g.see()
  assert.equal(s.seat,0);assert.equal(event(s,'vacated').length,0)
  await g.call('setSurface','clear');await g.to(ready+2.5);await g.tapAct(ready+2.5)
  await g.to(ready+2.849);assert.equal((await g.see()).seat,0)
  await g.to(ready+2.85);s=await g.see()
  assert.equal(s.seat,null);assert.equal(event(s,'vacated').length,1)
  assert.equal(await g.call('blocked',s.player.x,s.player.z),false)
  await g.shot('9-standing')
  return {ready,contact:event(s,'contact',{source:'game'}),receipt:s.receipt,view:left.view}
}
// Acceptance check 2.
async function refused(g){
  const nothing=async(what)=>{
    const s=await g.see()
    assert.equal(event(s,'occupied').length,0,what+': occupied');assert.equal(s.mode,null,what+': view');assert.equal(s.shown,null,what+': score')
    assert.equal(s.action,null,what+': action');assert.equal(s.seat,null,what+': seat');assert.equal(s.desk,false,what+': controls')
  }
  const fresh=async()=>{const r=await g.call('prepare',{});assert(r.match&&r.partner);assert.equal((await g.see()).interact,'Sit down')}
  await sit(g,{});await g.to(.2);await g.push(-1,true);await g.to(1.2);await g.push(-1,false);await g.to(1.6);await nothing('held A')
  await fresh()
  await sit(g,{});await g.to(.54);await g.call('setGrant',false);await g.to(1.6);await nothing('lost grant')
  await fresh();await g.call('setSurface','glass');await g.call('mark');await g.to(.1)
  const before=await g.see()
  // The prompt itself is withheld, so press the key as well in case it is not.
  if(!g.touch)await g.tapAct(.1)
  await g.to(1.6);await nothing('glass');await g.call('setSurface','clear')
  // An old load that finishes after a restart binds nothing.
  const late=await g.page.evaluate(async()=>{
    const old=walk.tabletopQA
    old.prepare({invite:false})
    let finish
    old.setFault({load:new Promise(r=>{finish=r})});old.reload();old.advanceTo(.2)
    walk.things.stop();await walk.things.restart()
    finish();await new Promise(r=>setTimeout(r,50))
    for(let i=0;i<50&&!walk.tabletopQA.observe().partner;i++){walk.update(.05);await new Promise(r=>setTimeout(r,20))}
    const s=walk.tabletopQA.observe()
    return {stale:old.observe().stale,old:old.observe().partner,partner:s.partner,fresh:s.stale}
  })
  assert.equal(late.stale,1);assert.equal(late.old,null);assert(late.partner.seated);assert.equal(late.fresh,0)
  await fresh()
  return {glass:before.interact,late}
}
async function target(g){
  const tries=[]
  for(const held of [.499,.5]){
    const s=await play(g,{game:'target-practice'}),ready=event(s,'ready')[0].at
    await g.aim(.5,.5);await g.reads('Target 0.4–0.6 ≥ 0.5');await g.reads('0.500 / 0.500 0')
    if(held===.5)await g.shot('target-ready')
    await g.primary(true);await g.to(ready+.3)
    if(held===.5)await g.shot('target-draw')
    await g.to(ready+held);await g.primary(false);await g.to(ready+held+.3)
    const e=await g.see(),hit=event(e,'contact',{source:'game'})[0]
    close(hit.at,ready+held+.1001);close(event(e,'ready').at(-1).at,ready+held+.2002)
    tries.push({held,score:hit.shown.score});assert.equal(hit.shown.score,held<.5?0:1)
  }
  const s=await play(g,{game:'target-practice'}),ready=event(s,'ready')[0].at
  await g.aim(.5,.5);await g.primary(true);await g.to(ready+.4)
  await g.call('setFocus',false);await g.to(ready+.6);await g.primary(false);await g.to(ready+.8)
  await g.call('setFocus',true);await g.to(ready+1.6)
  let e=await g.see()
  assert.equal(event(e,'release').length,0);assert.equal(event(e,'contact',{source:'game'}).length,0);assert.equal(event(e,'begin',{source:'game'}).length,1)
  await g.primary(true);await g.to(ready+1.7);e=await g.see()
  assert.equal(event(e,'begin',{source:'game'}).length,2);await g.primary(false)
  await g.to(ready+2);await g.tapAct(ready+2);await g.to(ready+2.4);assert.equal((await g.see()).mode,null)
  return tries
}
async function row(g){
  const s=await play(g,{game:'five-step'}),ready=event(s,'ready')[0].at,places=[]
  assert.equal(s.shown.place,1)
  for(const t of [0,4/30,9/30]){
    await g.to(ready+t);await g.push(1,true);if(g.touch)await g.to(ready+t+1/60)
    places.push((await g.see()).shown.place)
    await g.to(ready+t+3/30)
    if(t!==9/30){await g.push(1,false);if(g.touch)await g.to(ready+t+3.8/30)}
  }
  // The browser repeats a held key.
  if(!g.touch)for(let i=0;i<5;i++)await g.page.keyboard.down('KeyD')
  await g.to(ready+1.2);places.push((await g.see()).shown.place)
  await g.reads('Position 4 of 5');assert.equal(await g.seen('.touch-caption'),false)
  await g.shot('row');await g.push(1,false)
  assert.deepEqual(places,[2,3,4,4])
  await g.tapAct(ready+1.2);await g.to(ready+1.6);const e=await g.see()
  assert.equal(e.mode,null);assert.equal(e.seat,0)
  return places
}
// E or its button ends the game at any moment, keeps the seat, and does nothing else.
async function leaving(g){
  const seen={}
  const out=async(name,seat=0)=>{
    const from=(await g.see()).now
    assert.equal((await g.see()).interact,'Leave game',name)
    await g.tapAct(from);await g.to(from+.25);const s=await g.see()
    assert.equal(s.phase,null,name);assert.equal(s.mode,null,name);assert.equal(s.action,null,name);assert.equal(s.desk,false,name);assert.equal(s.seat,seat,name)
    assert.equal(event(s,'released').length,1,name);await g.to(from+1.5);assert.equal((await g.see()).seat,seat,name+' later')
    seen[name]=s.receipt.cause
  }
  await sit(g,{});await g.to(.3);await out('approach',null)
  await sit(g,{});await g.to(1);await out('entry')
  let s=await play(g,{}),ready=event(s,'ready')[0].at
  await out('own turn')
  await play(g,{});await g.aim(.5,.75);await g.primary(true);await g.to(ready+.2);await out('held');await g.primary(false)
  await play(g,{});await g.aim(.5,.75);await g.primary(true);await g.to(ready+.1);await g.primary(false);await g.to(ready+.3);await out('reach')
  await play(g,{});await g.aim(.5,.75);await g.primary(true);await g.to(ready+.1);await g.primary(false);await g.to(ready+.8);await out('between two')
  assert.equal((await g.see()).receipt.shown.count,1)
  return seen
}
// A whole game to seven, with keys alone on a desktop.
async function whole(g){
  const s=await play(g,{skill:1}),turns=[]
  let now=event(s,'ready')[0].at
  const half=async far=>{
    if(g.touch){await g.aim(.5,far?.75:.25);return}
    await g.page.keyboard.down(far?'KeyW':'KeyS');await g.page.keyboard.up(far?'KeyW':'KeyS')
  }
  const press=async down=>{if(g.touch)await g.primary(down);else await g.page.keyboard[down?'down':'up']('Space')}
  for(const far of [false,false,false,false]){
    const before=await g.see()
    if(before.phase===null)break
    await half(far);await press(true);now+=.1;await g.to(now);await press(false)
    for(let i=0;i<60;i++){now+=.1;await g.to(now);const q=await g.see();if(q.phase===null||q.turn==='player'&&q.phase==='ready')break}
    const q=await g.see();turns.push(q.shown?.count??q.receipt.shown.count)
  }
  const e=await g.see()
  assert.equal(event(e,'result').length,1);assert.equal(e.receipt.shown.count,7)
  await g.shot('result');await g.to(now+.5)
  const after=await g.see()
  assert.equal(after.mode,null);assert.equal(after.seat,0);assert.equal(after.primary,'Play Last Knock')
  return {turns,winner:e.receipt.winner}
}
// The map takes the view and the cursor, then hands a waiting game back.
async function map(g){
  const s=await play(g,{}),ready=event(s,'ready')[0].at
  await g.page.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true}))})
  let e=await g.see()
  assert.equal(e.mode,null);assert.equal(e.desk,false)
  await g.page.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true}))})
  await g.to(ready+.1);assert.equal((await g.see()).phase,'framing')
  await g.to(ready+1);e=await g.see()
  assert.equal(e.phase,'ready');assert.equal(e.suspended,false);assert.equal(e.mode,'seated')
  await g.tapAct(ready+1)
}
// Someone standing in the view for under a second pauses the game. Any longer ends it.
async function obstructed(g){
  const s=await play(g,{}),ready=event(s,'ready')[0].at
  await g.call('setFault',{sight:false});await g.to(ready+.5);let e=await g.see()
  assert.equal(e.suspended,true);await g.call('setFault',{sight:true});await g.to(ready+1.2);e=await g.see()
  assert.equal(e.phase,'ready');assert.equal(e.suspended,false)
  await g.call('setFault',{sight:false});await g.to(ready+2.5);e=await g.see()
  assert.equal(e.phase,null);assert.equal(e.receipt.cause,'view');assert.equal(e.seat,0);assert.equal(e.mode,null)
}
// The ordinary ways in: ask and then sit, or sit first and then play.
async function invited(g){
  await g.call('prepare',{invite:false});await g.call('mark')
  await g.page.evaluate(()=>{
    const q=walk.tabletopQA,c=walk.chase,p=walk.p,{x,z}=q.observe().partner,y=p.y+1.24,turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
    for(let i=0;i<12;i++){
      const {x:dx,y:dy,z:dz}=c.camera.getWorldDirection(c.camera.position.clone()),e=c.camera.position,[wx,wy,wz]=[x-e.x,y-e.y,z-e.z]
      q.placeActor(p.x,p.z,c.yaw+turn(Math.atan2(-wx,-wz)-Math.atan2(-dx,-dz)),c.pitch+Math.atan2(-wy,Math.hypot(wx,wz))-Math.atan2(-dy,Math.hypot(dx,dz)))
    }
  })
  await g.to(.2);await g.shot('ask')
  assert.equal((await g.see()).interact,'Ask to play Last Knock')
  await g.tapAct(.2);await g.to(.4);assert.equal((await g.see()).phase,'invited');await g.shot('asked')
  await g.call('placeActor',-302.056092,364.634284,2.505421,.48);await g.to(.5)
  let s=await g.see();assert.equal(s.interact,'Sit down');assert.equal(s.shown,null)
  await g.call('mark');await g.tapAct(0);await g.to(1.25);s=await g.see();assert.equal(s.phase,'ready')
  await g.tapAct(1.25);await g.to(1.6);s=await g.see()
  assert.equal(s.interact,'Stand up');assert.equal(s.primary,'Play Last Knock');await g.shot('beside')
  if(!g.touch)await g.page.mouse.move(480,200)
  await g.primary(true);await g.to(1.65);await g.primary(false);await g.to(2.3);s=await g.see()
  assert.equal(s.phase,'ready');assert.equal(s.seat,0);assert.equal(s.shown.count,0)
  await g.tapAct(2.3);await g.to(2.7);await g.tapAct(2.7);await g.to(3.2);s=await g.see()
  assert.equal(s.seat,null);assert.equal(s.mode,null);assert.equal(s.desk,false)
  // Nobody asked. A mouse is told what a click does, and a finger sees the button.
  await g.call('prepare',{invite:false});await g.call('mark');await g.tapAct(0);await g.to(1);s=await g.see()
  assert.equal(s.seat,0);assert.equal(s.phase,null);assert.equal(s.primary,'Play Last Knock')
  const told=await g.page.locator('#routeHint').textContent()
  assert.equal(told.includes('Click to play'),!g.touch);await g.shot('sat-down')
  await g.tapAct(1);await g.to(2)
}
async function neighbours(g){
  await g.call('prepare',{});await g.to(.2)
  await g.wide('rod',[-309.110321,6.73,361.217894],[-309.094260,5,358.033490])
  await g.wide('rack',[-307.215113,6.73,356.463876],[-306.316749,5,360.084989])
  await g.wide('rally',[-299.702241,6.73,362.012962],[-298.327104,5,365.846986])
  return g.page.evaluate(()=>{
    const samples=[],offer=walk.furnitureQA.measure
    for(let b=0;b<50;b++){const t=performance.now();for(let i=0;i<1000;i++)offer();samples.push(performance.now()-t)}
    walk.render();const {render,memory}=walk.renderer.info
    const own=Array.from({length:20},()=>walk.tabletopQA.cost()).sort((a,b)=>a-b)
    return {own:{median:own[10],p95:own[18]},p95:samples.slice(10).sort((a,b)=>a-b)[37],calls:render.calls,triangles:render.triangles,textures:memory.textures,geometries:memory.geometries}
  })
}
neighbours.on=['desktop']
// How to play, in both languages and on a narrow phone. It has to fit and cover nothing the player needs.
async function hint(g){
  const seen=[],size=g.page.viewportSize()
  for(const [lang,width] of [['en-CA'],['fr-CA'],...g.device==='phone'?[['fr-CA',360],['en-CA',360]]:[]]){
    await g.page.setViewportSize(width?{width,height:740}:size);await g.speak(lang);await play(g,{});await g.to(1.4)
    const name='hint-'+lang.slice(0,2)+(width??'');await g.shot(name)
    const r=await g.page.evaluate(()=>{
      const n=document.getElementById('routeHint'),b=n.getBoundingClientRect(),box=q=>document.querySelector(q)?.getBoundingClientRect()
      const meets=c=>c&&c.width&&c.height&&b.x<c.right&&c.x<b.right&&b.y<c.bottom&&c.y<b.bottom
      return {text:n.textContent,width:b.width,height:b.height,inside:b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&n.scrollWidth<=n.clientWidth+1,
        covers:['#act','#primary','#pause','.readout-extra','#place h1'].filter(q=>meets(box(q)))}
    })
    assert.equal(r.inside,true,name+' '+JSON.stringify(r));assert.deepEqual(r.covers,[],name);assert((lang==='fr-CA'?/Espace|bouton/:/Space|button/).test(r.text),name+' says '+r.text)
    seen.push({name,...r})
    await g.tapAct(1.4);await g.to(1.8)
  }
  await g.page.setViewportSize(size);await g.speak('en-CA')
  return seen
}
// At 23:00 the partner goes, whatever is under way, and they are back at 10:00 without the player leaving the room.
async function hours(g){
  const clock=minute=>g.page.evaluate(minute=>walk.waterloo.set({sky:'Clear',minute}),minute)
  await clock(1379);const s=await play(g,{}),ready=event(s,'ready')[0].at
  await g.aim(.5,.25);await g.primary(true);await g.to(ready+.1);await g.primary(false);await g.to(ready+.8);await g.shot('open')
  assert.equal((await g.see()).shown.count,1)
  await clock(1380);await g.to(ready+.9);let e=await g.see()
  assert.equal(e.phase,null);assert.equal(e.partner,null);assert.equal(e.desk,false);assert.equal(e.action,null);assert.equal(e.receipt.winner,undefined)
  await g.to(ready+1.2);e=await g.see();assert.equal(e.mode,null);assert.equal(e.seat,0);assert.equal(e.interact,'Stand up');assert.equal(e.primary==='Play Last Knock',false)
  await g.shot('closed');await g.wide('closed-wide')
  await g.tapAct(ready+1.2);await g.to(ready+1.8);assert.equal((await g.see()).seat,null)
  await clock(599);await g.arrive(.5);assert.equal((await g.see()).partner,null)
  await clock(600);await g.arrive(.5);assert.equal((await g.see()).partner.seated,true)
  await clock(720)
  return e.receipt
}
export const cases={knock,refused,target,row,leaving,whole,map,obstructed,invited,hint,hours,neighbours}
