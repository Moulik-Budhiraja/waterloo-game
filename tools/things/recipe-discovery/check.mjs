// Run from the game root with the evidence directory outside the source tree.
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {products} from '../../../src/things/crafting-system/catalogue.ts'
import {rangeBeacon} from '../../../src/things/electronics-bench/beacon.ts'
import {engWorld,engYaw} from '../../../src/eng-plan.ts'

async function install({player,yaw,milestone}){
  const {freeze,controls,waterloo,rooms,plan,p,chase,update,render,renderer}=walk
  freeze();controls.clear();waterloo.set({sky:'Clear',minute:720})
  await walk.materialQA.settled();await walk.materialQA.mode({legacy:true})
  renderer.shadowMap.enabled=false
  rooms.reset()
  const room=rooms.load(plan.layouts.find(l=>l.b.ref==='E5'),1)
  rooms.enter(room);await room.ready;await document.fonts.ready;await walk.streaming.drain()
  p.teleport(player[0],room.y,player[1],yaw)
  chase.distance=2.7;chase.place(yaw,.27);update(0,true);update(0,true);render()
  const d=discoveryQA,s=sedraQA,e=electronicsQA,{c,inv,qa}=s,actor='player'
  const initialPositions=milestone===3?d.position().filter(p=>p.registered):[]
  let id=await s.mount(true,'solder'),bench=s.bench,printer=false
  s.service.access(true);s.service.setPower(id,true)
  await e.loading
  await Promise.all([bench.voice?.ready,e.stations.get(id).ready,s.ctx.sound.engine?.ready])
  const cam=chase.camera,normal=cam.clone(),events=[],edges=[]
  c.subscribe({station:id},event=>events.push(event))
  controls.arbitration.service.subscribe(event=>{if(!['selection','reject'].includes(event.event))edges.push(event)})
  qa.test.seed(actor,'electronics',0);qa.test.force(10)
  c.select(actor,id,undefined)
  function supply(){
    return ['led-strip','battery-pack'].map(kind=>{
      const r=c.supply(actor,'discovery-'+inv.serial('crafting-system'),kind,actor,{parent:bench.unit,slot:'input'},'fixture')
      if(r.status!=='committed')throw Error(r.reason)
      return r.id
    })
  }
  let speaker
  if(milestone===1)supply()
  function aim(){
    const v=speaker??bench.point
    cam.copy(normal);cam.lookAt(v.x,v.y,v.z);cam.updateMatrixWorld(true)
    d.present(yaw)
    const winner=controls.arbitration.service.current().interact?.key
    cam.copy(normal);cam.updateMatrixWorld(true)
    return winner
  }
  function camera(view){
    cam.copy(normal)
    if(view==='W'){
      cam.position.set(147.248451,10.045,-327.347583);cam.lookAt(154.140987,7.045,-325.120244);cam.fov=74
    }else if(view==='joint'||view==='maker'){
      const point=discoveryQA.measure()?.joint
      if(point){
        cam.position.set(...point).add(cam.position.clone().set(...(view==='maker'?[-.22,.18,-.19]:[.12,.25,-.26])))
        cam.lookAt(...point);cam.fov=view==='joint'?36:47
      }
    }else if(view==='side'){
      cam.position.copy(bench.scene.localToWorld(bench.scene.position.clone().set(.8,1.43,.44)))
      cam.lookAt(bench.scene.localToWorld(bench.scene.position.clone().set(-.07,1,.12)));cam.fov=36
    }
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true);render()
    const {wet,blocked,x,y,z,calls,triangles}=walk.info()
    return {x,y,z,wet,blocked,calls,triangles,eye:cam.position.toArray(),fov:cam.fov}
  }
  const record=()=>({steps:discoveryQA.steps,social:discoveryQA.social(),audit:d.audit(),machines:c.machines(id),events,edges,changes:d.trace,rows:c.list(actor,id),journal:d.service.journal(actor),
    points:c.practice(actor,printer?'printing':'electronics').points,stock:inv.contents(bench.unit).map(v=>[v.def.kind,v.gross]),
    menu:document.querySelector('.ui-menu')?.innerText,save:s.store.snapshot('recipe-discovery').status})
  Object.assign(window,{fixture:{id,aim,speaker(pos){speaker=pos},camera,record,supply,async print(){
    id=await s.mount(true,'printer');bench=s.bench;printer=true
    s.service.access(true);bench.setPower(true);await bench.voice?.ready
    qa.test.seed(actor,'printing',0);qa.test.force(20)
    c.select(actor,id,undefined)
    events.length=edges.length=0
    c.subscribe({station:id},event=>events.push(event))
    const stock=c.supply(actor,'test-filament','print-filament',actor,{parent:bench.unit,slot:'input'},'fixture')
    if(stock.status!=='committed')throw Error(stock.reason)
    return id
  },advance(ms){
    for(let n=ms;n>0;n-=10){const dt=Math.min(n,10)/1000;qa.advance(dt);if(milestone>=2)d.advance(dt);if(printer)printingQA.advance(dt);else e.advance(dt)}
    bench.draw();if(!printer)e.draw();if(milestone===1)d.advance(ms/1000);window.workbenchQA?.update()
  },sight(){
    const loc={city:'waterloo',room:'E5',level:1},eye={x:p.x,y:p.y+1.6,z:p.z}
    return d.sight({kind:'world',revision:1,front:true,loaded:true,present:true,awake:true,eye,point:{...eye,z:p.z+1},
      observer:loc,object:loc,x:0,y:0,depth:1,barrier:'clear'})
  },stow(){
    const item=inv.held(actor).find(v=>v.def.kind==='bike-tail-light')
    const producer='fixture',q={actor,producer,serial:inv.serial(producer),minute:29855040,expected:{},
      changes:[{id:item.id,kind:'move',place:{actor,slot:'pocket1'}}]}
    return inv.commit({...q,expected:inv.preview(q).expected}).status
  }}})
  return {id,initialPositions,point:bench.point,pose:camera('C'),winner:aim(),audit:d.audit(),sky:waterloo.value.sky,minute:waterloo.value.minute}
}

export async function replay(page,out,milestone=1,mode='bench',touch=false){
  page.setDefaultTimeout(5000)
  const write=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
  const setup=await page.evaluate(install,{player:engWorld(-20.759,52.5),yaw:engYaw,milestone})
  console.log('E5',setup);write('setup',setup)
  const {x,y,z}=setup.pose
  for(const [index,n] of [x,y,z,setup.point.x,setup.point.y,setup.point.z].entries())
    assert(Math.abs(n-[152.822009,6.045,-324.405893,153.525464,7.095,-324.786880][index])<.001)
  const call=(name,...args)=>page.evaluate(([name,args])=>fixture[name](...args),[name,args])
  const advance=ms=>call('advance',ms)
  async function capture(name,views=['C','W']){
    if(['seen','known','front','turned'].includes(name))await page.waitForFunction(()=>document.querySelector('.workbench aside canvas'))
    const row=await call('record')
    console.log(name,row.rows.length,row.points,row.audit,row.stock,row.menu)
    const poses={}
    try{
      for(const view of views){
        poses[view]=await call('camera',view)
        await page.screenshot({path:resolve(out,name+'-'+view+'.jpg'),quality:95,timeout:10000})
      }
    }finally{await call('camera','C')}
    write(name,{...row,poses})
    return row
  }
  const control=id=>page.locator('.ui-menu [data-control="'+id+'"]')
  async function edge(touch=false){
    const key=await call('aim')
    console.log('E',key)
    if(touch){
      await page.evaluate(()=>discoveryQA.edge(true,true));await advance(80);await page.evaluate(()=>discoveryQA.edge(false,true))
    }else{
      await page.keyboard.down('e');await advance(40);await page.keyboard.down('e');await advance(40);await page.keyboard.up('e')
    }
    await advance(40)
    return key
  }
  const fingers=await page.context().newCDPSession(page)
  async function select(id,touch=false){
    const button=control(id)
    await button.scrollIntoViewIfNeeded()
    if(touch){
      const b=await button.boundingBox()
      await fingers.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
      await advance(40);await fingers.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      await button.focus();await page.keyboard.down('Enter')
      if(id!=='attempt'&&id!=='retry'&&id!=='study')await advance(40)
      await page.keyboard.up('Enter')
    }
    if(id!=='attempt'&&id!=='retry'&&id!=='study')await advance(40)
  }
  if(milestone>=2){
    const qa=(name,...args)=>page.evaluate(([name,args])=>discoveryQA[name](...args),[name,args])
    await qa('load')
    const chat=async(label,touch=false)=>{
      const button=page.locator('[data-control="'+label+'"]:visible')
      await button.scrollIntoViewIfNeeded()
      if(touch){
        const box=await button.boundingBox()
        await fingers.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
        await advance(40);await fingers.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      }else{await button.focus();await page.keyboard.down('Enter');await page.keyboard.up('Enter')}
    }
    const compare=async(view,active=false,track='track')=>{
      const result=await page.evaluate(({view,active})=>{
        const {renderer}=walk,gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
        fixture.camera(view)
        const read=()=>{
          walk.render()
          const {calls,triangles,textures}=walk.info()
          return {calls,triangles,textures}
        }
        const savedDetail=courtDetail.full
        function pixels(full){
          courtDetail.full=full;discoveryQA.detail(true)
          const stats=read(),rgb=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgb)
          return {stats,rgb}
        }
        const pairs=[]
        for(const shadows of [false,true]){
          renderer.shadowMap.enabled=shadows
          courtDetail.full=true
          discoveryQA.detail(false)
          read()
          const off=read()
          discoveryQA.detail(true)
          read()
          const a=pixels(true),b=pixels(false)
          let max=0,lit=0
          for(let i=0;i<a.rgb.length;i++)if(i%4<3){
            max=Math.max(max,Math.abs(a.rgb[i]-b.rgb[i]))
            lit+=Number(a.rgb[i]>8)
          }
          pairs.push({shadows,off,on:a.stats,max,lit,active})
        }
        renderer.shadowMap.enabled=false
        courtDetail.full=savedDetail;discoveryQA.detail(true)
        fixture.camera('C')
        return pairs
      },{view,active})
      write((active?track:'idle')+'-'+view,result)
      for(const {off,on,max,lit} of result){
        assert(lit>100000&&max<=1,JSON.stringify(result))
        if(!active)assert.deepEqual(on,off)
        assert(on.triangles-off.triangles<=4000&&on.calls-off.calls<=6)
      }
    }
    if(mode==='directory'){
      await page.evaluate(()=>sedraQA.ctx.city.numbers.place({place:'E5',level:1,grade:1,x:walk.p.x,y:walk.p.y,z:walk.p.z})&&true)
      await page.keyboard.press('p')
      await chat('Projects')
      await chat('Meet the tutors')
      await page.waitForSelector('[data-control="electronics · Sam"]:visible')
      console.log('directory',await page.locator('#phonePanel').innerText())
      await page.screenshot({path:resolve(out,'directory.jpg')})
      await chat('electronics · Sam')
      console.log('visit',await page.locator('#phonePanel').innerText())
      await page.screenshot({path:resolve(out,'visit.jpg')})
      const location=await page.evaluate(()=>{
        const {ctx}=sedraQA,r=walk.residents.service,id='p0160'
        ctx.city.close()
        const a=r.get(id).assignments.find(a=>a.provider==='project-meetings')
        const [place,x,z]=JSON.parse(a.place),{p,rooms,chase,update,render}=walk
        rooms.reset()
        p.teleport(x+35,ctx.physics.height(x+35,z),z,Math.PI/2)
        for(let i=0;i<4;i++){discoveryQA.advance(.01);update(.01,true)}
        const y=ctx.physics.height(x,z),stop=ctx.city.stops.find(s=>s.place===place)
        const dx=x-stop.x,dz=z-stop.z
        const yaw=Math.atan2(dx,dz)
        p.teleport(x+dx,ctx.physics.height(x+dx,z+dz),z+dz,yaw)
        chase.distance=2.7;chase.place(yaw,.27)
        for(let i=0;i<4;i++){discoveryQA.advance(.01);update(.01,true)}
        chase.camera.lookAt(x,y+1.2,z);chase.camera.updateMatrixWorld(true)
        render();discoveryQA.present(yaw)
        return {x,y,z,place,dx,dz,p:[p.x,p.y,p.z],state:r.current(id),winner:walk.controls.arbitration.service.current().interact?.key}
      })
      console.log('location',location);write('location',location)
      await page.screenshot({path:resolve(out,'outdoor.jpg')})
      assert.match(location.winner,/\/greet$/)
      await page.keyboard.press('e')
      await chat('Workshop classes')
      await chat('bike tail light')
      await chat('Join')
      await advance(2300)
      write('outdoor-steps',await page.evaluate(()=>discoveryQA.steps))
      console.log('result',await page.evaluate(()=>discoveryQA.service.journal('player')))
      await page.evaluate(()=>walk.render())
      await page.screenshot({path:resolve(out,'lesson.jpg')})
      assert.equal(await page.evaluate(()=>discoveryQA.service.journal('player')[0]?.product),'bike-tail-light')
      return
    }
    if(mode==='samples'){
      for(const product of ['desk-fan','portable-radio','alarm-clock','line-following-robot','doorbell','bike-tail-light']){
        const unit=await qa('sample',setup.id,product)
        assert.match(await edge(touch),/\/inspect$/)
        for(const item of ['samples','sample-0','study'])await select(item,touch)
        for(let i=0;i<4;i++){
          await advance(i?600:500)
          const detail=await qa('measure')
          console.log(product,i,detail?.gripError,detail?.triangles)
          assert(detail&&detail.gripError<=.02&&detail.triangles<=2000,product+' contact '+i)
          if(i===3)await capture(product,['joint'])
        }
        await advance(100)
        assert.equal(await page.evaluate(id=>sedraQA.inv.get(id),unit),undefined)
        assert.equal((await call('record')).journal.at(-1).product,product)
      }
      return
    }
    if(mode==='cost'){
      const positions=await qa('position')
      assert.equal(new Set(positions.map(p=>p.id)).size,80)
      for(const p of positions)if(p.registered)assert.deepEqual(p.actual,[p.city,p.level,p.family])
      write('positions',positions)
      for(const pose of ['C','W'])await compare(pose)
      assert.equal(await qa('pair'),'committed')
      await call('speaker',await qa('encounter'))
      for(const [i,project] of ['robotics','aerial','autonomy'].entries()){
        await page.evaluate(({i,project})=>discoveryQA.service.bindRoster('comp-design-teams',i+1,
          [{resident:'p0026',project,role:'maker'}])&&true,{i,project})
        await edge()
        await chat('What are you making?')
        await chat('Could you show me?')
        await advance(2300)
        const row=await call('record')
        assert.equal(row.journal.length,i+1)
        for(const pose of ['C','W'])await compare(pose,true,project)
        await advance(100)
      }
      const result=await page.evaluate(keys=>{
        const s=discoveryQA.service,c=sedraQA.c
        const actual=[...new Set(c.requirements('player').map(r=>r.product))]
        for(const product of actual)if(s.read('player',product)!=='known'){
          const owner='web-browser-and-sites'
          const off=s.bindSources(owner,1,[{id:'proof',kind:'plan',product,revision:1,access:()=>true,foreground:()=>true}])
          const session=s.openPlan({owner,id:'proof',revision:1})
          if(!session?.advance(0))throw Error(product)
          off()
        }
        const batches=[]
        for(let j=0;j<6;j++){
          let matched=0
          const start=performance.now()
          for(let i=0;i<100000;i++)matched+=Number(s.read('player',keys[i%keys.length])==='known')
          batches.push({matched,ms:performance.now()-start})
        }
        return {products:keys.length,additions:actual.filter(id=>!keys.includes(id)),batches,median:batches.slice(1).map(b=>b.ms).sort((a,b)=>a-b)[2]}
      },[...products,rangeBeacon].map(p=>p.id))
      write('reads',result)
      console.log('Cached reads',result)
      assert.equal(result.products,301)
      assert(result.median<50&&result.batches.every(b=>b.matched===100000))
      return
    }
    if(milestone===3){
      const web=mode==='plan',book=mode==='manual'
      if(web){
        await capture('arrival')
        const phone=await page.evaluate(()=>{
          const mobile=sedraQA.ctx.city.numbers
          mobile.place({place:'E5',level:1,grade:1,x:walk.p.x,y:walk.p.y,z:walk.p.z})
          return mobile.phone.status()
        })
        write('network',phone)
        await page.keyboard.press('p')
        await chat('Projects',touch)
        console.log('Phone',await page.evaluate(()=>[sedraQA.ctx.city.message,sedraQA.ctx.city.panel.dataset.page,sedraQA.ctx.city.numbers.phone.status()]))
        await page.locator('#phonePanel input[type=search]').fill('visibility')
        await chat('Search',touch)
      }else{
        assert.equal(await qa('pair',0),'committed')
        await call('speaker',await qa('encounter'))
        await capture('arrival')
        if(book){
          await qa('borrow')
          await call('aim')
          await qa('primary',true,touch);await advance(40);await qa('primary',false,touch)
        }else{
          assert.match(await edge(touch),/\/greet$/)
          await chat('Workshop classes',touch)
        }
      }
      await capture('index')
      await chat('bike tail light',touch)
      if(!book&&!web){
        await capture('booking')
        await chat('Join',touch)
      }
      if(!web){
        await advance(book?340:2290)
        assert.equal((await call('record')).journal.length,0)
        await capture('before',book?['C','W','maker']:['maker'])
        if(!touch)for(const pose of ['C','W'])await compare(pose,true,mode)
        await advance(10)
      }else await page.waitForFunction(()=>discoveryQA.service.journal('player').length===1)
      const result=await capture('learned',web||book?['C','W']:['C','W','maker'])
      assert.equal(result.journal[0].product,'bike-tail-light')
      assert.equal(result.journal.length,1)
      assert.equal(result.rows.length,2)
      assert.equal(result.points,0)
      assert.equal(result.stock.length,0)
      assert.equal(result.social.visits,0)
      if(!web&&!book)await advance(100)
      else await page.keyboard.press('Escape')
      await page.evaluate(()=>walk.things.flush())
      write('final',await call('record'))
      if(mode==='class'){
        await qa('encounter',false);await call('speaker',null)
        await page.emulateMedia({reducedMotion:'reduce'})
        assert.match(await edge(touch),/\/inspect$/)
        await page.waitForFunction(()=>document.querySelector('.workbench aside canvas'))
        const preview=await page.evaluate(()=>{
          const before=courtDetail.full,frames=[]
          for(const full of [true,false]){
            courtDetail.full=full
            workbenchQA.seekPreview(0)
            const canvas=document.querySelector('.workbench aside canvas')
            frames.push(canvas.getContext('2d').getImageData(0,0,320,320).data)
          }
          courtDetail.full=before
          let max=0,lit=0
          for(let i=0;i<frames[0].length;i++)if(i%4<3){
            max=Math.max(max,Math.abs(frames[0][i]-frames[1][i]))
            lit+=Number(frames[0][i]>8)
          }
          return {...discoveryQA.audit(),max,lit}
        })
        write('preview',preview)
        assert(preview.max<=1&&preview.lit>1000&&preview.triangles===224&&preview.calls===3)
        await capture('known')
        await page.keyboard.press('Escape')
      }
      return
    }
    if(mode==='bench'||mode==='interrupt'){
      const unit=await qa('sample',setup.id)
      await capture('entry')
      if(mode==='interrupt'){
        const failures=[]
        for(const cause of ['door','hidden','permission','movement']){
          assert.match(await edge(touch),/\/inspect$/)
          for(const control of ['samples','sample-0','study'])await select(control,touch)
          await advance(2290)
          assert(await qa('measure'))
          await page.evaluate(cause=>{
            if(cause==='permission')sedraQA.service.access(false)
            else if(cause==='movement')walk.p.x+=.25
            else discoveryQA.stage({[cause]:true})
          },cause)
          await advance(110)
          const state=await call('record')
          assert.equal(await qa('measure'),undefined)
          assert.equal(state.journal.length,0)
          assert.equal(state.points,0)
          assert.equal(await page.evaluate(id=>sedraQA.inv.get(id)?.gross,unit),80)
          failures.push({cause,unit,state})
          await page.evaluate(cause=>{
            if(cause==='permission')sedraQA.service.access(true)
            else if(cause==='movement')walk.p.x-=.25
            else discoveryQA.stage({[cause]:false})
          },cause)
        }
        write('interruptions',failures)
      }
      assert.match(await edge(touch),/\/inspect$/)
      await select('samples',touch)
      await select('sample-0',touch)
      const decision=await capture('warning')
      console.log('Presented',await qa('measure'))
      assert.match(decision.menu,/80 g/)
      await select('study',touch)
      const contacts=[]
      for(let i=0;i<4;i++){
        if(i===3){
          await advance(590)
          assert(await page.evaluate(id=>!!sedraQA.inv.get(id),unit))
          await advance(10)
        }else await advance(i?600:500)
        const measured=await qa('measure')
        console.log('Study',i,measured)
        assert(measured?.gripError<=.02)
        assert.deepEqual(measured.tip,measured.joint)
        if(i===3&&!touch&&mode==='bench')for(const pose of ['C','W'])await compare(pose,true,mode)
        contacts.push(measured)
        await capture('contact-'+i,i===3?['C','W','side','joint']:['side','joint'])
        assert(measured)
      }
      write('sockets',contacts)
      await advance(100)
      const row=await call('record')
      assert.equal(row.points,0)
      assert.equal(row.stock.length,0)
      assert.equal(row.journal[0].product,'bike-tail-light')
      assert.equal(row.changes.filter(e=>e.type==='learned').length,1)
    }else{
      assert.equal(await qa('pair'),'committed')
      const pos=await qa('encounter')
      await qa('roster',mode==='rover')
      await call('speaker',pos)
      await capture('greeting')
      assert.match(await edge(touch),/\/greet$/)
      await chat('What are you making?',touch)
      await capture('request')
      await chat('Could you show me?',touch)
      console.log('After question',await qa('measure'),await qa('social'))
      for(let i=0;i<4;i++){
        await advance(i===0?500:i===3?590:600)
        if(i===3){
          assert.equal((await qa('social')).visits,0);await advance(10)
        }
        const measured=await qa('measure')
        assert(measured?.gripError<=.02)
        assert.deepEqual(measured.tip,measured.joint)
        console.log('Demonstration',i,measured)
        await capture('lesson-'+i,i===3?['C','W','maker']:['maker'])
      }
      const result=await qa('social')
      write('visit',result)
      assert.deepEqual(result,{toward:[2,3,1,0,0],reverse:[2,2,1,0,0],visits:1,openings:1})
      await advance(100)
      await qa('roster',false)
      assert.equal((await call('record')).journal[0].product,mode==='rover'?'inspection-rover':'bike-tail-light')
    }
    await page.evaluate(()=>walk.things.flush())
    write('final',await call('record'))
    return
  }
  assert.match(await edge(),/\/inspect$/)
  const first=await capture('hidden')
  assert.equal(first.rows.length,0);assert.equal(await page.locator('.workbench canvas').count(),0)
  await page.keyboard.press('Escape')
  assert.equal(await call('sight'),true)
  await edge()
  const seen=await capture('seen')
  assert.equal(seen.rows.length,1);assert.equal(await control('previous').count(),0)
  assert.doesNotMatch(seen.menu,/bike|light|solder/i)
  await control('search').fill('light')
  assert.doesNotMatch(await page.locator('.ui-menu').innerText(),/Unidentified/)
  await control('search').fill('')
  await select('parts')
  const pack=await page.getByRole('button',{name:/battery pack/i}).getAttribute('data-control')
  const strip=await page.getByRole('button',{name:/LED strip/i}).getAttribute('data-control')
  await select(pack);assert(await control('attempt').isDisabled());await select(pack)
  await select(strip);await select(pack)
  const terms=await capture('quote')
  assert.doesNotMatch(terms.menu,/bike|reading light|tail light/i)
  assert.match(terms.menu,/10%/);assert.match(terms.menu,/160 g/)
  await select('attempt')
  await advance(2290)
  const prior=await call('record')
  assert.equal(prior.stock.length,2);assert.equal(prior.points,0)
  await advance(10)
  const made=await capture('joint',['C','W','side'])
  assert.deepEqual(made.stock,[['bike-tail-light',80]])
  assert.equal(made.points,2);assert.equal(made.rows.length,2)
  assert.equal(made.changes.filter(e=>e.type==='learned').length,1)
  await advance(100)
  assert.match(await edge(),/\/collect$/)
  assert.equal(await call('stow'),'committed')
  await call('supply')
  await edge()
  await capture('known')
  await page.keyboard.press('Escape')
  await page.evaluate(()=>discoveryQA.injectFault('hold'))
  await edge()
  await page.waitForFunction(()=>discoveryQA.audit().held===1&&document.querySelector('.workbench aside'))
  await page.evaluate(()=>discoveryQA.injectFault('remove'))
  await select('retry')
  await page.locator('.workbench canvas').waitFor({state:'visible',timeout:12000})
  await page.evaluate(()=>discoveryQA.restore())
  await page.waitForFunction(()=>discoveryQA.audit().held===0)
  const front=await capture('front')
  assert.equal(front.audit.angle,0)
  await control('previous').click();await page.evaluate(()=>workbenchQA.seekPreview(.6))
  const side=await capture('turned')
  assert.equal(side.audit.angle,270);assert.equal(side.audit.triangles,224)
  await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'reduce'})
  await edge()
  await page.locator('.workbench canvas').waitFor({state:'visible',timeout:12000})
  await control('previous').click()
  assert.equal((await call('record')).audit.angle,270)
  await page.keyboard.press('Escape')
  await edge(true)
  for(const id of ['parts',strip,pack,'attempt'])await select(id,true)
  await advance(2400)
  const second=await capture('reading')
  assert.equal(second.points,4)
  assert.deepEqual(second.journal.map(r=>r.product),['bike-tail-light','reading-light'])
  await call('print')
  assert.match(await edge(),/\/inspect$/)
  await capture('printer')
  await select('parts')
  await select(await page.getByRole('button',{name:/PETG filament/i}).getAttribute('data-control'))
  const print=await capture('print-terms')
  assert.doesNotMatch(print.menu,/cable clip/i)
  await select('attempt');await advance(610)
  await page.evaluate(()=>{walk.p.x+=4})
  await advance(9990)
  await page.evaluate(()=>sedraQA.bench.setPower(false))
  await advance(10)
  const paused=await call('record')
  assert.equal(paused.machines[0].status,'paused')
  assert.equal(paused.points,0)
  await page.evaluate(()=>{walk.things.flush();sedraQA.bench.setPower(true)})
  await advance(20010)
  const printed=await capture('printed')
  assert.equal(printed.points,2)
  assert.equal(printed.journal.at(-1).product,'cable-clip')
  assert.deepEqual(printed.stock,[['cable-clip',20]])
  await page.evaluate(()=>walk.things.flush())
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const out=resolve(process.argv[3]??'.')
  if(!['1','2','3'].includes(process.argv[2])||out===process.cwd()||out.startsWith(process.cwd()+sep))throw Error('Pass 1, 2 or 3 and a fresh output directory outside source')
  mkdirSync(out)
  writeFileSync(resolve(out,'isolated.log'),execFileSync(process.execPath,['--test','src/things/recipe-discovery/discovery.test.mjs','src/things/recipe-discovery/lessons.test.mjs']))
  if(process.argv[2]==='3'){
    writeFileSync(resolve(out,'audit.log'),execFileSync(process.execPath,['tools/world/findings/spec-recipe-discovery/audit.mjs']))
    writeFileSync(resolve(out,'coverage.log'),execFileSync(process.execPath,['tools/things/recipe-discovery/coverage.mjs']))
    // Fail before copying a city-sized public tree when the build cannot run.
    ;(await import('../localized-text-system/inventory.mjs')).report()
  }
  await withViewBuild(out,async root=>{
    const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
    let browser
    try{
      const [line]=await once(server.stdout,'data')
      browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'})
      const date=new Date('2026-10-06T16:00:00Z')
      await page.clock.setFixedTime(date)
      await page.route('**/conditions',r=>r.fulfill({json:{clock:+date,report:null,stale:false}}))
      await page.addInitScript(()=>{let s=37;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa#platform5')
      await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
      await replay(page,out)
      if(+process.argv[2]>=2)for(const mode of ['bench','maker','rover','interrupt',...process.argv[2]==='3'?['class','manual','plan','cost','samples','directory']:[]])for(const touch of [false,true]){
        if((mode==='cost'||mode==='samples'||mode==='directory')&&touch)continue
        const dir=resolve(out,mode+(touch?'-touch':''))
        mkdirSync(dir)
        await page.evaluate(()=>localStorage.clear())
        await page.reload()
        await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0,null,{timeout:90000})
        await replay(page,dir,['class','manual','plan','cost','samples','directory'].includes(mode)?3:2,mode,touch)
      }
    }finally{await browser?.close();server.kill()}
  })
}
