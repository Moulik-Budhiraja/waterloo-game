// Run with Node 24 from source and an empty output directory outside source.
// Reuse the Lazeez and T&T poses of spec-drink-coolers-and-freezers/views.mjs
// and Central's checkout pose from spec-checkout-counters-and-tills/measure.mjs.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const B={name:'B',id:39606058,feet:[4.25,7.74,-1,.12],
  wide:[2.64,2.32,9.2,5.398,1.1,7.148,64],detail:[4.52,1.095,7.911,5.398,1.095,7.911,55],
  flight:[5.398,96,7.149,5.398,1.095,7.148,55]}
const D={name:'D',id:225058918,feet:[-18.388,-21.5415,0,.18],
  wide:[-14.94,3.43,-17.80,-18.388,1.1,-22.536,73]}
const C={name:'C',id:555850424,feet:[-2.876,13.83,1,.27],
  wide:[-4.1,2.83,19.7,-4.146,1.17,14.391,72]}
const rows=[],errors=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',headless:true,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const start of [B,C]){
      const market=start===C
      const utc=market?'2026-09-17T21:03:00Z':'2026-10-06T17:00:00Z'
      const minute=market?1023:780
      const viewport=market?{width:1060,height:648}:{width:960,height:540}
      const page=await browser.newPage({viewport,deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
      page.on('pageerror',e=>errors.push(e.message))
      await page.clock.setFixedTime(new Date(utc))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
      await page.addInitScript(({minute,seed})=>{
        let s=seed
        Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute}))
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      },{minute,seed:market?12345:421})
      page.setDefaultTimeout(90000)
      const ready=()=>page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          +getComputedStyle(document.querySelector('#loading')).opacity===0
      })
      await page.goto(url)
      await ready()
      const row={start,utc,views:[],actions:[]}
      rows.push(row)
      const place=async pose=>{
        await page.evaluate(async({pose:{id,feet:[u,v,q,pitch]},minute})=>{
          const w=walk,l=w.plan.layouts.find(l=>l.b.id===id),door=l.doors[0]
          w.waterloo.set({minute,sky:'Clear'})
          if(!await w.go(door.x,door.z,door.yaw,.14))throw Error('travel')
          const r=w.rooms.load(l,1)
          await r.ready
          await document.fonts.ready
          const [x,z]=r.world(u,v),yaw=r.yaw+q*Math.PI/2
          w.rooms.enter(r)
          w.p.teleport(x,r.y,z,yaw)
          w.chase.distance=4.5
          w.chase.place(yaw,pitch)
          w.update(0,true)
        },{pose,minute})
      }
      async function views(pose){
        for(const view of ['chase','wide','detail','flight']){
          if(view!=='chase'&&!pose[view])continue
          const sample=await page.evaluate(frame=>{
            const w=walk,r=w.rooms.active,c=w.chase.camera,old=c.clone()
            const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
            try{
              if(frame){
                c.position.set(...at(...frame))
                c.lookAt(...at(...frame.slice(3)))
                c.fov=frame[6];c.updateProjectionMatrix();c.updateMatrixWorld(true)
              }
              const samples=[]
              while(samples.length<8){
                w.render()
                const {calls,triangles}=w.info(),last=samples.at(-1)
                samples.push([calls,triangles])
                if(last?.[0]===calls&&last[1]===triangles)break
              }
              const {x,y,z,yaw,pitch,blocked,wet}=w.info(),{minute,sky,year,month,day}=w.waterloo.value
              return {x,y,z,yaw,pitch,blocked,wet,samples,minute,sky,date:[year,month,day],eye:c.position.toArray(),
                fov:c.fov,room:r.l.b.id,level:r.level}
            }finally{c.copy(old);c.updateMatrixWorld(true)}
          },pose[view])
          row.views.push({name:pose.name,view,...sample})
          await page.screenshot({path:resolve(out,pose.name+'-'+view+'.png')})
          assert.equal(sample.room,pose.id);assert.equal(sample.level,1)
          assert.equal(sample.minute,minute);assert.equal(sample.sky,'Clear')
          assert.deepEqual(sample.date,market?[2026,9,17]:[2026,10,6])
          assert.deepEqual(sample.samples.at(-2),sample.samples.at(-1))
          assert(!sample.blocked&&!sample.wet)
        }
      }
      async function read(stage){
        const value=await page.evaluate(()=>{
          const w=walk,{cash,item,history,property}=w.city.state.data
          const id=property?.food,unit=id&&w.inventoryQA?.service.get(id)
          return {cash,item:item?.type,left:item?.left,id,inventory:unit?.def.portions,place:unit?.place,
            hand:w.life.product,motion:w.life.motion,visible:w.life.hands.held?.visible,history:history[0],
            room:w.rooms.active?.l.b.id,position:[w.p.x,w.p.y,w.p.z],notice:w.city.message,
            prompt:document.querySelector('#act').innerText}
        })
        row.actions.push({stage,...value})
        console.log(start.name,stage,JSON.stringify(value))
      }
      const tick=n=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
      await place(start)
      await views(start)
      await tick(1)
      await read('before')
      await page.keyboard.down('e');await tick(1);await read('contact')
      await page.keyboard.down('e');await tick(29);await page.keyboard.up('e');await tick(30)
      await read('collected')
      await page.screenshot({path:resolve(out,start.name+'-held.png')})
      if(market){
        await page.keyboard.press('e');await tick(60);await read('early')
        await page.evaluate(async()=>{
          if(!await walk.go(345.5755,-250.51835,.462,-.08))throw Error('outside')
          walk.update(0,true);walk.render()
        })
      }else{
        await page.mouse.click(viewport.width/2,viewport.height/2)
        await tick(60);await read('early')
        await page.mouse.click(viewport.width/2,viewport.height/2)
        await tick(60);await read('finished')
        await place(D);await views(D)
      }
      await read('away')
      await page.evaluate(()=>walk.things.flush())
      await page.reload();await ready();await read('reload')
      if(market){
        await place(C);await tick(1);await read('back')
        await page.keyboard.press('e');await tick(1);await read('full')
      }
      await page.close()
      const [before,contact,collected,early]=row.actions
      assert.equal(before.cash,45)
      assert.equal(before.item,undefined)
      assert.match(before.prompt,market?/canned tea/:/cold drink/)
      assert.ok(contact.id)
      assert.equal(collected.hand,'drink')
      assert.equal(early.motion,'eat')
      for(const a of row.actions.slice(1)){
        assert.equal(a.id,contact.id)
        assert.equal(a.cash,43)
        assert.equal(a.item,'drink')
        assert.equal(a.history,contact.history)
        assert.equal(a.left,!market&&['finished','away','reload'].includes(a.stage)?2:3)
        assert.equal(a.inventory,a.left)
      }
      const away=row.actions.find(a=>a.stage==='away')
      assert.equal(away.room,market?undefined:D.id)
      assert.equal(away.hand,undefined)
    }
    writeFileSync(resolve(out,'probe.json'),JSON.stringify({rows,errors},null,2)+'\n')
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
