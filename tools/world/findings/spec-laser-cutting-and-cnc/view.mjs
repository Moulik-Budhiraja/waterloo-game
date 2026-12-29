// Run from the game root with an absolute evidence directory outside the checkout.
// Reuse the same view build and room controls as tools/things/makerspace-equipment/check.mjs.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {groups} from '../../../things/makerspace-equipment/groups.mjs'
import {stop} from 'esbuild'
import {chromium} from 'playwright-core'
import {withGame} from '../eit-exit-frame-height/view.mjs'
import {engWorld,engYaw} from '../../../../src/eng-plan.ts'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  await stop()
  copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
  for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
    const {pack}=await import('../../../things/'+owner+'/pack.mjs')
    pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
  }
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})
    for(const [kind,product,route,material,waste] of [
      ['laser','dough-scraper','laser','acrylic-sheet',610],
      ['router','drill-template','route','plywood-sheet',2380]
    ]){
      if(process.env.FAMILY&&process.env.FAMILY!==kind)continue
      const dir=resolve(out,kind)
      mkdirSync(dir,{recursive:true})
      const page=await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
      page.on('pageerror',e=>console.error(e.message))
      page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
      const date=new Date('2026-10-06T16:00:00Z')
      await page.clock.setFixedTime(date)
      await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.addInitScript(()=>{
        let s=37
        Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
        const watch=new MutationObserver(()=>{
          if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
        })
        watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
      })
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
      console.log('Game ready')
      const start=await page.evaluate(async({player,yaw,kind,product,route,material})=>{
        const {freeze,controls,waterloo,rooms,plan,p,chase,update,renderer}=walk
        freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
        await walk.materialQA.settled()
        await walk.materialQA.mode({legacy:true})
        renderer.shadowMap.enabled=false
        const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
        rooms.enter(room)
        await room.ready
        await document.fonts.ready
        p.teleport(player[0],room.y,player[1],yaw)
        chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true)
        const state=window.sedraQA,id=await state.mount(true,kind)
        if(!id)throw Error('Missing machine')
        const {bench,qa,c,service,inv}=state,events=[]
        service.access(true)
        const key=JSON.stringify([product,route])
        c.select('player',id,key);qa.test.seed('player','digital',0);qa.test.force(99)
        c.subscribe({station:id},e=>events.push(e))
        const stock=c.supply('player','trial',material,'player',{parent:bench.unit,slot:'input'},'fixture')
        const present=()=>{bench.draw();controls.arbitration.present(yaw,true)}
        present()
        Object.assign(state,{events,present,id,room})
        const preview=c.preview('player',id,key)
        return {id,stock:stock.status,ev:bench.evidence('player'),status:preview.status,reason:preview.reason,waste:preview.waste}
      },{player:engWorld(-20.759,52.5),yaw:engYaw,kind,product,route,material})
      console.log(kind,start)
      const record=(file,value)=>writeFileSync(resolve(dir,file+'.json'),JSON.stringify(value,null,2)+'\n')
      record('start',start)
      const capture=async(name,view)=>{
        const {stats,png}=await page.evaluate(({view,kind,name})=>{
          const {chase,render,info,renderer,rooms,waterloo}=walk,r=rooms.active
          const c=chase.camera,n=c.clone(),frame=sedraQA.bench.draw()
          const target=r.world(-20.759,51),wide=r.world(-26,56),eye=r.world(-19.9,52.5),at=r.world(-20.759,51.1)
          if(view==='wide'){
            c.position.set(wide[0],r.y+4,wide[1]);c.lookAt(target[0],r.y+1,target[1]);c.fov=74
          }else if(view==='high'){
            c.position.set(target[0],r.y+96,target[1]+1);c.lookAt(target[0],r.y+1,target[1]);c.fov=55
          }else if(view==='tip'){
            c.position.set(eye[0],r.y+2.45,eye[1]);c.lookAt(at[0],r.y+1,at[1]);c.fov=29
          }
          c.updateProjectionMatrix();c.updateMatrixWorld(true);render()
          const {x,y,z,inside,blocked,wet,calls,triangles}=info()
          const stats={kind,view,zone:r.at(x,z),x,y,z,inside,level:r.level,blocked,wet,calls,triangles,target,at,
            eye:c.position.toArray(),fov:c.fov,minute:waterloo.value.minute,sky:waterloo.value.sky,point:sedraQA.bench.point,frame}
          const png=renderer.domElement.toDataURL('image/png')
          if(name.startsWith('half-')){
            const {scene}=sedraQA.bench
            const visible=scene.visible
            scene.visible=false
            try{
              render()
              const current=info()
              stats.empty={calls:current.calls,triangles:current.triangles}
            }finally{scene.visible=visible}
          }
          c.copy(n);c.updateMatrixWorld(true)
          return {stats,png}
        },{view,kind,name})
        record(name,stats)
        writeFileSync(resolve(dir,name+'.png'),Buffer.from(png.split(',')[1],'base64'))
        assert.ok(stats.level===1&&!stats.blocked&&stats.minute===720&&stats.sky==='Clear')
      }
      const step=ticks=>page.evaluate(n=>{
        const s=sedraQA
        for(let i=0;i<n;i++)s.qa.advance(.01)
        s.present()
        return s.events.map(e=>e.type)
      },ticks)
      const press=async()=>{
        await page.keyboard.down('e');await step(8);await page.keyboard.up('e')
      }
      await page.keyboard.press('Shift')
      await step(0)
      for(const view of ['normal','wide','high'])await capture('before-'+view,view)
      assert.equal(start.status,'ready')
      await press()
      console.log('Setup',await step(52))
      const from=kind==='laser'?0:680,stride=kind==='laser'?50:10,last=kind==='laser'?10:15
      await step(from)
      for(let i=0;i<=last;i++){
        if(i)await step(stride)
        await capture('f'+String(i).padStart(3,'0'),'tip')
      }
      await step(1500-from-last*stride)
      for(const view of ['normal','wide','tip','high'])await capture('half-'+view,view)
      await step(1500)
      const events=await page.evaluate(()=>sedraQA.events)
      record('events',events)
      console.log(kind,events.map(e=>e.type))
      assert.equal(events.find(e=>e.type==='result')?.result.waste,waste)
      for(const view of ['normal','wide'])await capture('result-'+view,view)
      await step(50);await press()
      const pickup=await page.evaluate(product=>{
        const s=sedraQA,item=s.inv.held('player').find(v=>v.def.kind===product)
        return item&&{mass:item.def.mass,second:s.c.collect('player',s.id,item.id).status}
      },product)
      console.log(kind,pickup)
      assert.equal(pickup?.second,'refused')
      record('pickup',pickup)
      if(kind==='router'){
        const report=await page.evaluate(groups)
        record('groups',report)
        console.log('Detached controls',report.counts)
      }
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
