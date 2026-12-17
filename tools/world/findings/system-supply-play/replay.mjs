// Run from the built game root. All captures go beside the checkout.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const server=spawn(process.execPath,['tools/server.mjs'],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
let browser
try{
 const [line]=await once(server.stdout,'data')
 const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
 browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal']})
 for(const touch of [false,true]){
 const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1280,height:800},isMobile:touch,hasTouch:touch})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>console.error(e))
 await p.goto(url,{timeout:90000})
 await p.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
 await p.evaluate(async()=>{
   walk.freeze();walk.waterloo.set({sky:'Clear',minute:720})
   await walk.go(267.07351,-256.35072,.5,.16)
 })
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/24);walk.render()},n)
 const move=async(key,n)=>{if(touch){
   await p.evaluate(key=>{walk.controls.keys.add('Key'+key.toUpperCase())},key);await step(n);await p.evaluate(()=>walk.controls.keys.clear())
 }else{await p.keyboard.down(key);await step(n);await p.keyboard.up(key)}await step(9)}
 const state=async()=>p.evaluate(()=>{
   const {p,city,crowd,rooms}=walk
   const {cash,item,supply,reports}=city.state.data
   return {x:p.x,z:p.z,inside:!!rooms.active,label:document.querySelector('#act').textContent,cash,item,supply,reports,
    panel:city.open?city.panel.innerText:'',notice:city.message,lin:crowd.selected.find(q=>q.id===9000000087)?.y}
 })
 const shot=async name=>{console.log(name,await state());await p.screenshot({path:'../'+(touch?'touch-':'')+name+'.jpg',quality:90})}
 const act=async()=>{if(touch)await p.tap('#act');else await p.keyboard.press('e');await step(25)}
 const choose=async name=>{const b=p.getByRole('button',{name,exact:true});await b.waitFor({timeout:4000});if(touch)await b.tap();else{await b.focus();await p.keyboard.press('Enter')}await step(3)}
 const pose=async(x,z,yaw,pitch=.16)=>{
   await p.evaluate(([x,z,yaw,pitch])=>{const w=walk;w.p.teleport(x,w.rooms.active?.y??w.phys.height(x,z),z,yaw);w.chase.place(yaw,pitch);w.update(0,true)},[x,z,yaw,pitch])
   await step(12)
 }
 const rocks=()=>pose(263.65134,-259.0044,.538149)
 const door=()=>pose(265.47992,-259.26777,.5)
 const lin=()=>pose(263.73302,-254.5258,1.31,.27)
 await step(12);await move('w',42);await shot('entry')
 await rocks();await shot('opening')
 await door();await move('s',42);await shot('exit')
 await move('a',48);await shot('frontage')
 await move('d',96);await shot('neighbour')
 await move('a',48);await shot('return')
 const back=await state()
 assert.ok(Math.hypot(back.x-267.07351,back.z+256.35072)<.06)
 await move('a',48)
 await p.evaluate(()=>{walk.chase.place(1.31,.27);walk.update(0,true);walk.render()})
 await shot('outside');await act();await shot('talk')
 await choose('Wait 1 min');await shot('rival')
 const leave=()=>choose('Leave')
 const enter=async()=>{await pose(267.07351,-256.35072,.5);await move('w',42);assert.ok((await state()).inside)}
 const exit=async()=>{await door();await move('s',42);assert.ok(!(await state()).inside);await lin();await act()}
 await leave();await enter();await act();assert.match((await state()).notice,/Rice delayed/)
 await rocks();await act();await shot('refused');assert.equal((await state()).cash,45)
 await p.keyboard.press('p');await choose('Take without paying');assert.equal((await state()).reports,0);assert.equal((await state()).item,undefined)
 await pose(261.42493,-259.22729,-.910883);await act();await shot('sticks');assert.equal((await state()).item.type,'sticks')
 await rocks();await step(32)
 for(let i=0;i<4;i++){await act();await step(26)}
 assert.equal((await state()).item,undefined)
 await exit();await choose('Wait 9 min');await choose('Offer to help');await choose('Decline')
 assert.equal((await state()).supply.reserve,4)
 await act();await choose('Offer to help');await choose('Sign manifest');assert.equal((await state()).supply.rescued,4)
 await choose('Wait 3 min');await choose('Wait 2 min');await choose('Offer to help')
 await pose(265.5,-255.5,2.07);await choose('Sign manifest');assert.equal((await state()).supply.received,-1)
 await lin();await act();await choose('Offer to help');await choose('Sign manifest');await shot('received')
 await leave()
 await p.reload({timeout:90000})
 await p.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:90000})
 await p.evaluate(async()=>{walk.freeze();await walk.go(267.07351,-256.35072,.5,.16)})
 assert.equal((await state()).supply.received,15)
 await enter();await rocks();await act();assert.match((await state()).notice,/cooking/)
 await exit();await choose('Wait 3 min');await choose('Wait 2 min');await choose('Wait 3 min');await shot('ready')
 await choose('Wait 7 min');await choose('Offer to help');await choose('Sign manifest');await shot('collected')
 assert.equal((await state()).supply.collected,2)
 await leave();await enter();await rocks();await act();await shot('restored')
 assert.equal((await state()).cash,17);assert.equal((await state()).item.type,'rocks')
 // In the next service take the final box before the queue moves.
 await step(32)
 for(let i=0;i<4;i++){await act();await step(26)}
 await p.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:840}))
 await step(12);await p.keyboard.press('p');await choose('Take without paying')
 assert.equal((await state()).cash,17)
 assert.equal((await state()).item.stolen,true)
 await p.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:841}));await step(5)
 assert.equal((await state()).supply.rival,false)
 assert.equal((await state()).supply.sales,1)
 await shot('unpaid')
 await p.close()
 }
}finally{await browser?.close();server.kill()}
