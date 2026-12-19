// Call with a fresh Playwright page on the game's ?qa build, fixed to
// 2026-12-17T17:00:00Z before navigation. Use a touch viewport for mobile.
// Leaves the player facing the drop with an empty box for camera checks.
export async function replay(page,mobile=false){
  console.log(await page.evaluate(async()=>{
   const w=walk;w.freeze();w.waterloo.set({minute:720,sky:'Clear'})
   const l=w.plan.layouts.find(l=>l.b.id===1246717243)
   const room=w.rooms.load(l,1)
   await w.go(...room.world(-18.15,13.43),room.yaw-Math.PI/2)
   const r=w.rooms.load(l,1);w.rooms.enter(r)
   window.place=(x,z,angle=-Math.PI/2)=>{const [a,b]=r.world(x,z);w.p.teleport(a,r.y,b,r.yaw+angle);w.chase.place(r.yaw+angle,.18);w.update(0,true)}
   place(-18.15,13.43)
   window.room=r
   return [w.info(),r.origin,r.yaw,r.y,w.rooms.active?.level,w.waterloo.value.day,matchMedia('(pointer:coarse)').matches]
  }))
  console.log(await page.evaluate(()=>{
   const w=walk,b=w.life.returns,check=(flag,msg)=>{if(!flag)throw Error(msg+JSON.stringify(b))}
   const routes=[]
   for(const z of [11.195,15.657])for(const d of [-1,1]){
     place(-16.132-3.205*d,z,-d*Math.PI/2)
     for(let i=0;i<205;i++)w.p.tick(1/60,{forward:1,right:0,jump:false,run:false},w.chase.yaw,w.phys)
     const [x]=room.toRoom([w.p.x,w.p.z]);routes.push([z,d,x]);check((x+16.132)*d>2.98,'door')
   }
   const blocked=(x,z)=>{const [a,c]=room.world(x,z);return w.phys.blocked(a,room.y+.14,c)}
   check(blocked(-17.45,13.43)&&!blocked(-18.06,13.43)&&!blocked(-16.85,13.43),'cabinet')
   place(-26.265,14.242,Math.PI/2)
   w.action();w.update(.8);check(b.item==='meal','lunch')
   function walkTo(x,z){
     for(let i=0;i<400;i++){
       const [u,v]=room.toRoom([w.p.x,w.p.z])
       if(Math.hypot(u-x,v-z)<.05)return
       w.p.tick(1/60,{forward:1,right:0,jump:false,run:false},room.yaw+Math.atan2(u-x,v-z),w.phys)
     }
     throw Error('route '+JSON.stringify(room.toRoom([w.p.x,w.p.z])))
   }
   walkTo(-26.265,10.94);walkTo(-18.22,10.94);walkTo(-18.22,13.43)
   w.chase.place(room.yaw-Math.PI/2,.18)
   w.update(.25)
   console.log('walked from lunch',room.toRoom([w.p.x,w.p.z]))
   for(let i=0;i<4;i++){w.action();w.update(1.6)}
   check(b.item==='renison-empty','eat')
   for(let i=0;i<30;i++)w.p.tick(1/60,{forward:1,right:0,jump:false,run:false},w.chase.yaw,w.phys)
   console.log('against counter',room.toRoom([w.p.x,w.p.z]))
   w.action();check(!w.avatar.group.visible,'walk up to counter');w.action()
   place(-18.15,13.43,Math.PI/2);w.action();check(w.avatar.group.visible,'wrong direction')
   place(-18.15,13.43);w.action();w.update(2.95);w.action()
   check(w.avatar.group.visible&&b.item==='renison-empty'&&!b.dirty,'early cancel')
   w.action();w.update(3.01);w.action()
   check(w.avatar.group.visible&&b.item==='renison-token'&&b.dirty===1,'late cancel')
   place(-26.265,14.242,Math.PI/2);w.action();check(b.item==='meal','reuse')
   w.update(.8)
   place(-18.15,13.43)
   for(let i=0;i<4;i++){w.action();w.update(1.6)}
   check(b.item==='renison-empty','finish second lunch')
   w.action();w.update(4.1);check(b.dirty===2&&w.avatar.group.visible,'complete')
   w.action();check(w.avatar.group.visible&&b.dirty===2,'duplicate')
   b.item='renison-empty';b.dirty=0
   return {routes,checks:'passed'}
  }))
  await page.evaluate(()=>{walk.update(0,true);if(!document.querySelector('#act').textContent.includes('Return container'))throw Error('missing offer')})
  if(mobile)await page.locator('#act').tap()
  else await page.keyboard.press('e')
  await page.evaluate(()=>{if(walk.avatar.group.visible)throw Error('action did not start')})
  await page.keyboard.down('s')
  await page.evaluate(()=>{walk.update(.12);if(!walk.avatar.group.visible||walk.life.returns.item!=='renison-empty')throw Error('movement failed to interrupt')})
  await page.keyboard.up('s')
  await page.evaluate(()=>{
   place(-18.15,13.43)
   walk.waterloo.set({minute:650})
   walk.action()
   if(!walk.avatar.group.visible)throw Error('closed service')
   walk.waterloo.set({minute:720})
   walk.action();walk.update(.5)
   if(walk.avatar.group.visible)throw Error('did not start')
  })
  await page.keyboard.press('m')
  await page.keyboard.press('m')
  await page.evaluate(()=>{if(!walk.avatar.group.visible||walk.life.returns.dirty)throw Error('map did not release')})
}
