import {pack} from '../world-streaming/pack.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin} from '../feature-modules/catalog.mjs'

const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const stage=process.argv[2]
assert(process.argv[3]===out)
const root=process.cwd()
assert(['1','2'].includes(stage))
if(!process.env.REUSE_WALK_PACK)pack(out)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
  const files=await bundle(root)
  await visit(files,false)
  if(stage==="2")await visit(files,true)
}finally{await browser.close()}
async function visit(files,hasTouch){
  const context=await browser.newContext({hasTouch,viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(30000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-10-06T16:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.addInitScript(()=>{
      localStorage.clear()
      window.__take=true
      let seed=17
      Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
      Object.defineProperty(window,'walk',{configurable:true,set(w){
        w.freeze()
        Object.defineProperty(window,'walk',{value:w})
      }})
    })
    await page.route('**/*',route=>{
      const u=new URL(route.request().url()),name=u.pathname.slice(1)
      assert.equal(u.hostname,'127.0.0.1')
      const send=(body,contentType='text/javascript')=>route.fulfill({body,contentType})
      if(!name){
        const map={imports:{three:'/three/build/three.module.js','three/':'/three/','three/addons/':'/three/examples/jsm/'}}
        return send(fs.readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify(map)+'</script>'),'text/html')
      }
      if(name.startsWith('assets/things/world-streaming/'))return route.fulfill({path:join(out,name)})
      if(name==='conditions')return route.fulfill({json:{}})
      if(name==='main.css')return send(files?.[name]??['main','conditions','handset'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n'),'text/css')
      if(name==='main.js'&&files)return send(files[name])
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    await page.goto('http://127.0.0.1/?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await exercise(page,hasTouch)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
async function bundle(root){
  const result=await build({absWorkingDir:'/',bundle:true,write:false,outdir:'/view',minify:true,
    format:'esm',target:['es2022','safari16'],entryPoints:['./src/main.ts'],
    plugins:[catalogPlugin(root),{name:'view',setup(b){
      b.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        const file=path.startsWith('.')?resolve(importer&&importer!=='<stdin>'?dirname(importer):process.cwd(),path)
          :fileURLToPath(import.meta.resolve(path))
        return {path:file,namespace:'game'}
      })
      b.onLoad({filter:/.*/,namespace:'game'},({path})=>({contents:fs.readFileSync(path),loader:extname(path).slice(1)}))
    }}]})
  return Object.fromEntries(result.outputFiles.map(f=>[basename(f.path),f.text]))
}

async function exercise(page,touch){
  const records=[],id='interaction-arbitration'
  let sequence=0
  const call=(name,...args)=>page.evaluate(([name,args])=>walk.arbitrationQA[name](...args),[name,args])
  async function record(label){
    const state=await call('snapshot')
    const prefix=(touch?'touch-':'')+String(++sequence).padStart(3,'0')+'-'+label
    if(stage==="1")assert(Math.abs(state.position[0]-37.20973230972723)<.01&&Math.abs(state.position[2]-42.02292282666313)<.01)
    assert.equal(state.hidden,!state.selected.interact)
    if(stage==="1"&&!state.hidden)assert.equal(state.prompt,'E Sit down')
    for(const view of ['close','wide']){
      if(view==='wide')await call('drawWide')
      const file=join(out,prefix+'-'+view+'.jpg')
      const image=await page.screenshot({path:file,quality:92})
      assert(image.length>10000)
      if(sequence===1&&!touch)fs.copyFileSync(file,join(out,view+'.jpg'))
    }
    records.push({prefix,state})
    fs.writeFileSync(join(out,touch?'touch.json':'results.json'),JSON.stringify(records))
    console.log(prefix,state.selected.interact?.key,state.effects)
    return state
  }
  async function reset(options={}){
    await page.evaluate(async({id,options})=>{
      localStorage.clear()
      await Promise.race([capture.prepare({[id]:options},17),new Promise((_,reject)=>setTimeout(()=>reject(Error('prepare timeout')),30000))])
      await capture.ready([id+'/ready'])
      if(!walk.arbitrationQA.snapshot()||capture.target(id+'/a').length!==3)throw Error('Adapter missing')
      if(walk.info().blocked||walk.info().wet)throw Error('Invalid pavement')
    },{id,options})
    return record('setup')
  }
  async function at(t,fn,...args){
    await call('advanceTo',t)
    if(fn==='key')await page.keyboard[args[0]?'down':'up']('e')
    else if(fn==='blur'||fn==='focus')await page.evaluate(name=>window.dispatchEvent(new Event(name)),fn)
    else if(fn)await call(fn,...args)
    await call('draw')
  }
  const key=(t,down)=>at(t,'key',down)
  if(stage==='2'){
    // Feature providers register directly in addition to controls.sources.
    // A restart must restore the same live set without duplicating listeners.
    let registrations
    const start=async(aim='a')=>{
      const state=await reset({live:true,aim})
      const owners=await page.evaluate(()=>({names:Object.keys(walk.controls.sources),count:walk.controls.arbitration.service.registered,
        buttons:document.querySelectorAll('#primary').length}))
      assert.deepEqual(owners.names.sort(),['custody','equipment','exchange','life','lift','neighbours','picnic','practice','repairs','satchel','station','vehicle'])
      assert(owners.count>=owners.names.length)
      registrations??=owners.count
      assert.equal(owners.count,registrations)
      assert.equal(owners.buttons,1)

      assert.equal(state.selected.interact?.point?.x,aim==='a'?36.028670850537864:37.108849663566104)
      assert.equal(state.prompt,'E Sit down')
    }
    const seated=async x=>{
      const actual=await page.evaluate(()=>walk.life.seat?.point.x)
      assert(Math.abs(actual-x)<.01)
    }
    for(const turn of [true,false]){
      await start()
      if(turn)await at(100,'aim','b')
      const selected=await record('aim')
      assert.equal(selected.prompt,'E Sit down')
      const x=turn?37.108849663566104:36.028670850537864
      assert.equal(selected.selected.interact.point.x,x)
      if(touch){await at(150);await page.tap('#act');await at(350)}
      else {await key(150,true);await key(250,true);await key(350,false)}
      await at(1200)
      const sat=await record('sat')
      console.log(sat.position,sat.prompt)
      await seated(x)
      assert(sat.prompt.startsWith('E Stand up'))
      if(touch){await at(1300);await page.tap('#act');await at(1350)}
      else {await key(1300,true);await key(1350,false)}
      await at(2200)
      assert(Math.abs((await record('stood')).position[0]-37.20973230972723)<.01)
    }
    const count=(r,event)=>r.events.filter(e=>e.event===event).length
    const c=touch?await page.context().newCDPSession(page):null
    const mouse=async(t,down)=>{
      await call('advanceTo',t)
      if(touch){
        if(down){
          const b=await page.locator('#primary').boundingBox()
          assert(b&&b.width>=44&&b.height>=44)
          await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
        }else{
          await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
          await page.evaluate(()=>document.getElementById('primary').dispatchEvent(new MouseEvent('click',{detail:1,bubbles:true})))
        }

      }else await page.mouse[down?'down':'up']()
      await call('draw')
    }
    for(const variant of touch?['fists']:['fists','coffee','free']){
      await start()
      await page.mouse.move(480,270)
      if(variant==='coffee')await page.evaluate(()=>{
        walk.life.product='coffee';walk.life.portions=3;walk.arbitrationQA.draw()
      })
      if(variant==='free')await page.evaluate(()=>{
        if(document.pointerLockElement)document.exitPointerLock()
        else document.dispatchEvent(new Event('pointerlockchange'))
      })
      if(variant==='free')await page.waitForSelector('body.free-cursor')
      await mouse(100,true);await mouse(110,false)
      assert.equal(count(await call('snapshot'),'begin'),variant==='free'?0:1)
      await mouse(300,true);await mouse(310,false)
      await at(variant==='coffee'?1700:variant==='free'?800:600)
      const r=await record(variant)
      console.log(variant,r.events.filter(e=>e.serial).map(e=>e.event))
      assert.equal(count(r,'begin'),1)
      assert.equal(count(r,'contact'),0)
      assert.equal(count(r,'miss'),variant==='coffee'?0:1)
      assert.equal(count(r,'finish'),1)
      assert.equal(await page.evaluate(()=>!!walk.life.seat),false)
      if(variant==='coffee')assert.equal(await page.evaluate(()=>walk.life.portions),2)
    }
    if(touch){
      for(const [name,end,travel,x,y] of [['tap',514,0,480,270],['long',515,0,480,270],['drag',200,12,480,270],['cancel',150,0,480,270],['offset',200,0,575.14,295.5]]){
        await start()
        await page.evaluate(async({name,end,travel,x,y})=>{
          const qa=walk.arbitrationQA,stick=document.querySelector('#stick'),scene=document.querySelector('#scene')
          const b=stick.getBoundingClientRect(),active=new Set()
          for(const el of [stick,scene]){
            el.setPointerCapture=id=>active.add(id)
            el.hasPointerCapture=id=>active.has(id)
            el.releasePointerCapture=id=>active.delete(id)
          }
          const send=(el,id,type,t,x,y)=>{
            qa.advanceTo(t)
            const e=new PointerEvent('pointer'+type,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:'touch',button:0})
            Object.defineProperty(e,'timeStamp',{value:t})
            el.dispatchEvent(e)
            if(type==='up'||type==='cancel')active.delete(id)
            qa.draw()
          }
          send(stick,7,'down',0,b.x+b.width/2,b.y+b.height/2)
          send(scene,8,'down',100,x,y)
          if(travel)send(scene,8,'move',150,x+travel,y)
          send(scene,8,name==='cancel'?'cancel':'up',end,x+travel,y)
          send(stick,7,'up',600,b.x,b.y)
          if(active.size||walk.controls.stickX||walk.controls.stickY)throw Error('Held pointer')
          for(const el of [stick,scene])for(const k of ['setPointerCapture','hasPointerCapture','releasePointerCapture'])delete el[k]
        },{name,end,travel,x,y})
        await at(1600)
        const r=await record(name)
        const seat=name==='offset'?37.108849663566104:name==='tap'?36.028670850537864:37.20973230972723
        if(name==='tap'||name==='offset')await seated(seat)
        else assert(Math.abs(r.position[0]-seat)<.01)
        assert.equal(count(r,'begin'),Number(seat!==37.20973230972723))
      }
      return
    }
    for(const variant of ['occupied','revision','phone','reload']){
      await start('b')
      if(variant==='phone'||variant==='reload'){
        await at(50);await page.keyboard.down('p');await at(60);await page.keyboard.up('p')
        assert(await page.evaluate(()=>walk.city.open))
      }
      await at(100)
      if(variant==='occupied'||variant==='revision')await call('invalidate',variant==='revision')
      await key(100,true)
      if(variant!=='reload')await key(150,false)
      if(variant==='phone'||variant==='reload'){
        await at(175);await page.keyboard.down('p');await at(185);await page.keyboard.up('p')
        await call('draw')
      }
      if(variant==='reload'){
        await page.evaluate(async()=>{
          const old=walk.controls.activity
          walk.things.stop();walk.things.stop()
          if(old.subscriptions()||walk.controls.arbitration)throw Error('stale bindings')
          await walk.things.restart()
        })
        await start('b')
        await key(190,false)
      }
      const before=await record(variant)
      assert.equal(count(before,'begin'),0)
      const x=variant==='occupied'?36.028670850537864:37.108849663566104
      assert.equal(before.selected.interact.point.x,x)
      await key(200,true);await key(250,false)
      await at(1250)
      const r=await record('fresh')
      assert.equal(count(r,'begin'),1)
      await seated(x)
    }
    await collisions()
    await cost()
    return
  }
  for(const reverse of [false,true]){
    const probes=[{id:'a'},{id:'b',priority:255}]
    const a=await reset({probes:reverse?probes.reverse():probes})
    assert.equal(a.selected.interact.key,'a/seat/sit')
    assert(Math.abs(a.selected.interact.error-.78)<1)
    await key(100,true);await key(150,true);await key(200,false)
    assert.deepEqual((await record('first')).effects,['a'])
    await at(250,'aim','b')
    const b=await record('turn')
    assert.equal(b.selected.interact.key,'b/seat/sit')
    assert(Math.abs(b.selected.interact.error-.78)<1)
    await key(300,true);await key(350,false)
    assert.deepEqual((await record('second')).effects,['a','b'])
  }
  for(const priority of [120,121]){
    await reset({probes:[{id:'b',at:'a',priority},{id:'a',priority:120}]})
    await key(100,true);await key(150,true);await key(200,false)
    assert.deepEqual((await record('tie')).effects,[priority===120?'a':'b'])
  }
  const one={probes:[{id:'a'}]}
  const {position:[x,y,z]}=await reset(one)
  const reach=Math.hypot(36.028670850537864-x,41.05640842965837-z),allowance=Math.abs(5.664-y)
  for(const [t,override,hidden] of [[50,{reach},false],[100,{reach:reach-.001},true],[150,{allowance},false],[200,{allowance:allowance-.001},true],[250,{},false]]){
    await at(t,'providers',{probes:[{id:'a',...override}]})
    assert.equal((await record('bounds')).hidden,hidden)
  }
  for(const [t,type] of [[300,'door'],[350,'glass'],[400,'wall'],[450,'open'],[500,'floor'],[550,'open']]){
    await at(t,'obstacles',type)
    if(t!==550){await key(t+10,true);await key(t+20,false)}
    const state=await record(type)
    assert.equal(state.hidden,type!=='open')
    assert.deepEqual(state.effects,t>=450?['a']:[])
  }
  const hold={aim:'b',probes:[{id:'b',hold:true}],primary:true}
  for(const up of [500,499]){
    const state=await reset(hold)
    assert.equal(state.selected.primary.key,'primary/fists/swing')
    await key(100,true);await at(300)
    assert(Math.abs((await record('half')).selected.interact.progress-.5)<1e-9)
    await key(up,false)
    assert.deepEqual((await record('release')).effects,[up===500?'held':'tap'])
  }
  for(const reason of ['blur','activity']){
    await reset(hold)
    await key(100,true);await at(300,reason,true)
    await at(310,'unload');await at(320,'providers',hold)
    await at(400);assert.equal(await call('late'),false)
    await key(500,false)
    const state=await record(reason)
    assert.deepEqual(state.effects,[])
    assert.equal(state.events.filter(e=>e.event==='cancel').length,1)
    await at(550,reason==='blur'?'focus':'activity',false)
    await key(600,true);await key(1000,false)
    assert.deepEqual((await record('restored')).effects,['held'])
  }
  const broken=await reset({...hold,broken:true})
  assert(broken.events.some(e=>e.event==='failure'&&e.reason==='broken'))
  assert.equal(broken.selected.interact.key,'b/seat/sit')
  await page.mouse.click(480,270)
  assert.deepEqual((await record('primary')).effects,['swing'])
  await page.evaluate(async()=>{
    const activity=walk.controls.activity
    walk.things.stop();walk.things.stop()
    if(activity.subscriptions()!==0||walk.controls.arbitration)throw Error('Leaked listener')
    await walk.things.restart()
  })
  await cost()
  assert.equal(sequence,42)
  async function cost(){
  for(const distant of [false,true]){
    const setup=await reset({live:stage==='2'})
    if(stage==='1')assert.equal(setup.listeners,broken.listeners)
    const result=await call('measure',distant)
    console.log({distant,p95:result.p95,visits:result.visits})
    fs.writeFileSync(join(out,'cost-'+distant+'.json'),JSON.stringify(result))
    assert.equal(result.batches.length,110);assert.equal(result.visits,0);assert(result.p95<=100)
    await call('draw')
    await record('measured')
    const compare=await page.evaluate(()=>{
      const w=walk,q=w.arbitrationQA,r=w.renderer
      function draw(wide){
        r.info.reset()
        if(wide)q.drawWide()
        else w.render()
        return {calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures,image:r.domElement.toDataURL()}
      }
      const before=[draw(false),draw(true)]
      q.dispose()
      w.controls.arbitration.cancel('compare')
      return [draw(false),draw(true)].map(({image,...cost},i)=>({cost,equal:image===before[i].image&&Object.keys(cost).every(k=>cost[k]===before[i][k])}))
    })
    console.log(compare)
    assert(compare.every(x=>x.equal))
  }
  }
  async function collisions(){
    const folder=join(out,'temporary-owner')
    fs.mkdirSync(folder,{recursive:true})
    const file=join(folder,'thing.mjs')
    fs.writeFileSync(file,`export default {id:'temporary-owner',requires:['interaction-arbitration'],setup(ctx){
      const s=ctx.get('interaction-arbitration')
      ctx.onCleanup(s.register({id:'temporary-owner',query:()=>[ctx.offer],begin(){ctx.effect();return true}}))
    }}`)
    const code=fs.readFileSync(file,'utf8')
    const files=['src/main.ts','src/things/interaction-arbitration/index.ts']
    const before=files.map(f=>fs.readFileSync(f,'utf8'))
    for(const pair of [
      ['lift/call/use',180,'vehicle/door/enter',180],
      ['station/case/ask',210,'talk/person/talk',100],
      ['satchel/bag/pickup',190,'seat/a/sit',120],
      ['till/order/buy',150,'book/a/read',130],
      ['pet/dog/lead',210,'study/table/talk',200],
      ['repair/table/fit',220,'picnic/bag/use',200]
    ])for(const mode of ['accept','refuse','deny','extend']){
      await reset({probes:[]})
      await page.evaluate(async({pair,mode,code})=>{
        const service=walk.controls.arbitration.service,qa=walk.arbitrationQA
        const [x,y,z]=qa.target('a'),cleanup=[],effects=[],begins=[]
        const offer={id:'extra',verb:'use',intent:'interact',context:{owner:'walker'},slot:'interact',generation:1,
          kind:'fixture',label:'Use',revision:1,priority:255,space:{base:{x,y:5.664,z},aim:{x,y,z},radius:.317,reach:1.77,allowance:.79}}
        for(const i of [2,0]){
          const key=pair[i],[owner,id,verb]=key.split('/')
          cleanup.push(service.register({id:'fixture-'+owner,query:()=>[{...offer,id,verb,priority:pair[i+1]}],
            begin(){begins.push(key);if(mode==='refuse')return false;effects.push(key);return true}}))
        }
        qa.draw()
        if(service.current().interact?.key!=='fixture-'+pair[0])throw Error('Unexpected original owner')
        if(mode==='deny')qa.activity(true)
        if(mode==='extend'){
          const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
          const mod=(await import(url)).default
          URL.revokeObjectURL(url)
          mod.setup({get:()=>service,onCleanup:fn=>cleanup.push(fn),offer,effect:()=>{begins.push('extra');effects.push('extra')}})
        }
        window.trial={cleanup,effects,begins}
        qa.draw()
      },{pair,mode,code})
      const expected=mode==='extend'?'temporary-owner/extra/use':mode==='deny'?undefined:'fixture-'+pair[0]
      assert.equal((await call('snapshot')).selected.interact?.key,expected)
      await key(100,true);await key(150,false)
      const result=await record(pair[0].split('/')[0]+'-'+mode)
      const actual=await page.evaluate(mode=>{
        const {cleanup,effects,begins}=trial
        if(mode==='deny')walk.arbitrationQA.activity(false)
        if(mode==='extend')cleanup.pop()()
        walk.arbitrationQA.draw()
        const restored=walk.controls.arbitration.service.current().interact?.key
        while(cleanup.length)cleanup.pop()()
        delete window.trial
        return {begins,effects,restored}
      },mode)
      const begins=mode==='deny'?[]:[mode==='extend'?'extra':pair[0]]
      assert.deepEqual(actual.begins,begins)
      assert.deepEqual(actual.effects,mode==='refuse'?[]:begins)
      assert.equal(actual.restored,'fixture-'+pair[0])
      assert.equal(result.events.filter(e=>e.event==='commit').length,actual.effects.length)
    }
    assert.deepEqual(files.map(f=>fs.readFileSync(f,'utf8')),before)
  }

}
