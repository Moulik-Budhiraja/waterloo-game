// Run from the game root with an absolute evidence directory outside the checkout.
// Reuse the same view build and room controls as tools/things/makerspace-equipment/check.mjs.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {routing} from './routing.mjs'
import {trial} from './stencil.mjs'
import {reset} from './fixture.mjs'
import {stop} from 'esbuild'
import {chromium} from 'playwright-core'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'

const out=resolve(process.argv[process.argv.indexOf('--out')+1])
const requested=Number(process.argv[process.argv.indexOf('--case')+1])
assert.ok([1,2,3,4,5,6,7,8].includes(requested))
const series=process.argv.includes('--series')
const combined=series&&requested===3&&process.argv.includes('--materials')
const batch=series&&process.argv.includes('--routing')
const trials=batch?['jig','panel','laser','clearance','staff','alone','remove','destroy','silent','jig-touch','panel-touch','custom-touch','groups','detail','custom','production']:requested===5?['jig','panel','custom','clearance','jig-touch','panel-touch','custom-touch','laser','production']:
  requested===6?['staff','alone','remove','destroy','silent']:requested===7?['groups']:requested===8?['detail']:combined?['draw','cross','birch','acrylic','card','small','lid','draw-touch','birch-touch','acrylic-touch','card-touch','production']:
  requested===3?['draw','cross','draw-touch','production']:requested===4?
  ['birch','acrylic','card','small','lid','birch-touch','acrylic-touch','card-touch']:series?['touch','denial','miss','contact','glass','wall','slab','door','extraction','power','broken','swap','loss','edge','remove','away','choose','move','reload','production']:requested===1?['hold','touch','denial','choose','production']:
  ['move','miss','contact','glass','wall','slab','door','extraction','power','broken','reload','swap','loss','edge','away','remove']
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' expected '+b)
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  await stop()
  copyFileSync('REFERENCES.md',resolve(root,'assets/sources.txt'))
  for(const owner of ['sound-asset-pipeline','world-streaming','navigation']){
    const {pack}=await import('../'+owner+'/pack.mjs')
    pack(root,...(owner==='sound-asset-pipeline'?[true]:[]))
  }
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu']})

    let retained
    const failures=[]
    for(const kind of trials){
      if(process.env.ONLY&&!process.env.ONLY.split(',').includes(kind))continue
      const number=batch?(kind==='groups'?7:kind==='detail'?8:['staff','alone','remove','destroy','silent'].includes(kind)?6:5):combined&&!['draw','cross','draw-touch','production'].includes(kind)?4:requested
      console.log('Trial',kind)
      const dir=resolve(out,kind),production=kind==='production',touch=kind==='touch'||kind.endsWith('-touch')
      mkdirSync(dir,{recursive:true})
      const repeat=!!retained
      const page=retained??await browser.newPage({viewport:{width:800,height:450},deviceScaleFactor:1,hasTouch:number>=3,timezoneId:'America/Toronto',locale:'en-CA'})
      if(series)retained=page
      const close=async()=>{if(!series)await page.close()}
      try{
      if(!repeat){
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

      }
      const boot=async(loaded=false)=>{
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
        const start=await page.evaluate(reset,{player:engWorld(-20.759,52.5),yaw:engYaw,production,loaded,kind,number,repeat:repeat&&!loaded})
        assert.equal(start.zone,'Sedra Student Design Centre')
        assert.ok(start.ev.clear)
        assert.equal(start.head,100)
        if(!loaded&&kind!=='small'){
          assert.equal(start.preview.preview.status,'ready',JSON.stringify(start))
          assert.equal(start.preview.stock,start.stock)
          assert.equal(start.preview.owner,'player')
          assert.equal(start.preview.preview.failure,20)
          assert.equal(start.preview.preview.quality,40)
          if(number<=2)assert.equal(start.preview.preview.waste,610)
        }
        if(kind==='silent')return start
        if(!await page.evaluate(()=>document.body.classList.contains('audio')))await page.click('#audio',{timeout:5000,force:true})
        await page.evaluate(async()=>{
          const {engine}=sedraQA.ctx.sound
          await Promise.all([engine.ready,sedraQA.bench.voice.ready])
          if(!engine.active)throw Error('Inactive audio')
          walk.update(0,true)
        })
        await page.keyboard.press('Shift')
        return start
      }
      const start=await boot()
      const record=(file,value)=>writeFileSync(resolve(dir,file+'.json'),JSON.stringify(value,null,2)+'\n')
      record('start',start)
      if(['hold','touch','broken'].includes(kind)){await page.evaluate(()=>walk.render());await page.screenshot({path:resolve(dir,'preview.jpg'),quality:94})}
      const capture=async(name,view)=>{
        const {stats,png}=await page.evaluate(({view,kind,name,series})=>{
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
          const png=renderer.domElement.toDataURL(series?'image/jpeg':'image/png',.96)
          if(name.startsWith('half-')&&(!series||kind==='draw'||kind==='jig'||kind==='panel')){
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
        },{view,kind,name,series})
        record(name,stats)
        if(stats.empty){
          const calls=stats.calls-stats.empty.calls,triangles=stats.triangles-stats.empty.triangles
          console.log(view,calls,triangles)
          assert.ok(calls>0&&calls<=8&&triangles>0&&triangles<=8000)
        }
        writeFileSync(resolve(dir,name+(series?'.jpg':'.png')),Buffer.from(png.split(',')[1],'base64'))
        assert.ok(!stats.wet&&stats.level===1&&!stats.blocked&&stats.minute===720&&stats.sky==='Clear')
      }
      const views=async(label,names=['normal','wide'])=>{
        if(number<5&&series&&repeat&&['contact','before','half','used'].includes(label)&&!production&&kind!=='contact'&&kind!=='birch')return
        for(const view of names)await capture(label+'-'+view,view)
      }
      const at=async(time,override={})=>{
        const state=await page.evaluate(([t,o])=>cutQA.at(t,o),[time,override])
        record('t'+Math.round(time*100),state)
        return state
      }
      const key=down=>touch?page.evaluate(v=>walk.controls.arbitration.edge('interact',v,'touch','touch'),down):
        down?page.keyboard.down('e'):page.keyboard.up('e')
      const press=async t=>{await key(true);await at(t+.08);await key(false)}
      const count=(s,type)=>s.events.filter(e=>e.type===type).length
      if(number>=5){
        await routing({page,dir,kind,number,press,at,views,capture,start,record})
        await close();continue
      }
      if(number>=3){
        await trial({page,dir,kind,number,press,at,views,capture,series,start,combined})
        await close();continue
      }
      const initial=await at(0)
      assert.ok(initial.offer?.endsWith('/work'),JSON.stringify(initial))
      await views('before')
      if(kind==='choose'){
        await page.evaluate(()=>{sedraQA.c.select('player',sedraQA.id);sedraQA.present()})
        const free=await at(0)
        assert.ok(free.offer?.endsWith('/drawings'),JSON.stringify(free))
        await press(0)
        const row=page.getByRole('button',{name:'Dough scraper',exact:true})
        await row.waitFor({timeout:2500})
        await page.screenshot({path:resolve(dir,'list.jpg'),quality:94})
        await row.click({timeout:2500})
        await page.locator('[data-cut=pin]').click({timeout:2500})
        const selected=await at(.2)
        assert.ok(selected.offer?.endsWith('/work'))
        assert.ok(await page.locator('[data-cut-preview]').isVisible())
        await close();continue
      }
      let delay=0
      if(kind==='denial'){
        await at(0,{access:false});await press(0)
        assert.equal(count(await at(1,{access:true}),'started'),0)
        await at(1.1);delay=1.1
      }
      if(['glass','wall','slab','door'].includes(kind)){
        await at(0,{obstacle:kind});await press(0)
        const blocked=await at(.1)
        assert.equal(count(blocked,'started'),0)
        await views('blocked')
        if(kind!=='door'){await close();continue}
        await at(.1,{obstacle:'open'});delay=.1
      }
      if(['loss','edge'].includes(kind))await at(0,{roll:kind==='loss'?19:20})
      if(kind==='hold')await key(true)
      else await press(delay)
      const peak=await at(delay+.35)
      assert.equal(count(peak,'peak'),1,JSON.stringify(peak))
      near(peak.events.find(e=>e.type==='peak').elapsed,.35)
      await at(delay+.4)
      if(kind==='hold')await key(true)
      if(kind==='move'){
        await page.keyboard.down('w')
        const moved=await at(.5,{walk:true})
        await page.keyboard.up('w')
        assert.equal(moved.events.at(-1).reason,'movement')
        assert.equal(moved.stock,start.stock)
        await views('cancel');await close();continue
      }
      if(kind==='swap')await at(.4,{swap:true})
      if(kind==='contact'||kind==='miss')await at(.4,{gap:kind==='miss'?.021:.02})
      assert.equal((await at(delay+.49)).machine,undefined)
      const contact=await at(delay+.5)
      await views('contact')
      if(kind==='miss'||kind==='swap'){
        const end=await at(.6)
        assert.equal(end.machine,undefined)
        assert.equal(count(end,kind==='miss'?'miss':'cancel'),1)
        if(kind==='miss')assert.equal(end.stock,start.stock)
        else assert.notEqual(end.stock,start.stock)
        await views('stopped');await close();continue
      }
      assert.equal(count(contact,'commit'),1)
      assert.equal(contact.machine.status,'setup')
      const running=await at(delay+.6)
      assert.equal(running.worker,undefined)
      assert.equal(running.machine.status,'running')
      if(kind==='hold'){await at(1.2);await key(false)}
      if(kind==='remove'||kind==='away'){
        await at(1,{[kind]:true})
        if(kind==='remove'){
          const gone=await at(1.1)
          assert.equal(gone.events.at(-1).reason,'stock')
          assert.equal(gone.machine,undefined)
          await views('empty');await close();continue
        }
      }
      if(['extraction','power','broken','reload'].includes(kind)){
        const mode=kind==='reload'?'extraction':kind
        const before=await at(5.6,{[mode]:mode==='broken'})
        const pause=await at(5.62)
        assert.equal(pause.machine.status,'paused')
        assert.equal(pause.machine.remaining,25)
        near(pause.frame.s,5);near(before.frame.x,pause.frame.x);near(before.frame.z,pause.frame.z)
        assert.equal(pause.frame.glow,false);assert.equal(pause.frame.wisps,0)
        assert.equal(pause.cue.phase,'end')
        await views('paused')
        if(kind==='reload'){
          await page.evaluate(()=>walk.things.flush())
          await page.waitForFunction(()=>['inventory-and-ownership','crafting-system'].every(id=>sedraQA.store.snapshot(id).status==='durable')&&
            Math.abs(sedraQA.store.snapshot('crafting-system').record.data.machines[0].elapsed-5.6)<1e-6)
          if(series)await page.evaluate(async()=>{walk.things.stop();await walk.things.restart()})
          else await page.reload({timeout:90000})
          await boot(true)
          const restored=await at(5.6,{extraction:false})
          assert.equal(restored.machine.id,pause.machine.id)
          assert.equal(restored.machine.remaining,25)
          assert.equal(restored.machine.drawing,pause.machine.drawing)
        }
        const stopped=await at(8.6,{[mode]:mode!=='broken'})
        near(stopped.frame.s,5)
        delay=3
      }
      const mid=await at(delay+15.6)
      near(mid.frame.s,15);near(mid.frame.fraction,.5)
      near(mid.frame.x,.075);near(mid.frame.z,.0551)
      assert.equal(mid.frame.segments,5);assert.equal(mid.frame.wisps,2);assert.ok(mid.frame.glow)
      near(mid.frame.gain,.22)
      for(const axis of ['x','y','z'])near(mid.frame.tip[axis],mid.cue.position[axis])
      await views('half',kind==='hold'?['normal','wide','tip','high']:['normal','wide'])
      if(production){await capture('finish-tip','tip');await close();continue}
      if(kind==='touch'||kind==='hold'){
        await at(delay+27)
        await capture('edge-tip','tip')
      }
      const park=await at(delay+30.1)
      near(park.frame.gain,.11)
      assert.ok(!park.frame.glow)
      const end=await at(delay+30.6)
      const result=end.events.find(e=>e.type==='result')?.result
      assert.ok(result,JSON.stringify(end))
      assert.equal(count(end,'result'),1)
      assert.equal(result.waste,kind==='loss'?700:610)
      assert.equal(end.practice,kind==='loss'?1:2)
      await views('result')
      if(kind==='loss'){
        assert.equal(result.outcome,'failed');assert.equal(result.item,undefined)
        await close();continue
      }
      assert.equal(end.ready.length,1)
      assert.equal(end.cut.stock,start.stock)
      assert.equal(end.product.mass,90)
      if(kind==='away')await at(31,{return:true})
      await at(delay+31.1);await press(delay+31.1)
      const collected=await at(delay+31.3)
      assert.equal(collected.held,result.item)
      await press(delay+31.3)
      const retry=await at(delay+31.6)
      assert.equal(retry.held,result.item)
      assert.equal(await page.evaluate(item=>sedraQA.c.collect('player',sedraQA.id,item).status,result.item),'refused')
      await page.mouse.move(400,225);await page.mouse.down()
      const used=await at(delay+31.68);await page.mouse.up()
      assert.equal(used.uses,39)
      assert.deepEqual(used.effects,[{on:'counter',field:'dough',by:20}])
      await views('used')
      console.log(kind,result.item,result.waste,used.uses)
      await close()
      }catch(error){
        console.error('Trial failed',kind,error)
        if(number>=3)await page.screenshot({path:resolve(dir,'failure.jpg'),timeout:3000}).catch(()=>{})
        failures.push(kind)
        if(!series)await close()
        else {
          await page.keyboard.up('e').catch(()=>{})
          if(kind==='choose'||number>=3)await page.keyboard.press('Escape').catch(()=>{})
        }
      }
    }
    assert.deepEqual(failures,[])
  }finally{try{await browser?.close()}finally{server.kill()}}
})
