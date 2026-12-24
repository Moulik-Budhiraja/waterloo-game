// node tools/things/personality-traits/check.mjs --case 1,2 --out DIR [--baseline DIR]
// Each case opens a fresh page and leaves N.json beside its pictures.
// `--case base,base,base` only captures the two Lester views, once per fresh page.
// Run it from a source folder without this feature, then pass its folder as
// --baseline to case 2 or 3. Several captures show how far fresh pages differ.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import people from './people.json' with {type:'json'}

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},baseline:{type:'string'}}})
const out=resolve(values.out),wanted=values.case.split(',')
mkdirSync(out,{recursive:true})
const epoch=Date.parse('2026-09-17T21:03:00Z')
const L=[461.62,-688.55,-.32,.17],F=[46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI,.22]
const stored='waterloo.thing.1.'

async function difference(a,b){
  const [x,y]=await Promise.all([a,b].map(async file=>{
    const image=await loadImage(readFileSync(file)),c=createCanvas(image.width,image.height),pen=c.getContext('2d')
    pen.drawImage(image,0,0)
    return pen.getImageData(0,0,c.width,c.height).data
  }))
  assert.equal(x.length,y.length)
  let max=0,pixels=0
  for(let i=0;i<x.length;i+=4){
    const d=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))
    if(d)pixels++
    max=Math.max(max,d)
  }
  return {pixels,max}
}

const steps={
  async base({page,shot}){
    assert.equal(await page.evaluate(()=>walk.traits),undefined)
    const n=readdirSync(out).filter(f=>/^close-\d+\.png$/.test(f)).length+1,result={}
    for(const label of ['close','wide']){
      const {file,...info}=await shot(label+'-'+n,label==='wide')
      result[label]={...info,difference:await difference(file,join(out,label+'-1.png'))}
    }
    console.log(n,JSON.stringify(result))
    return result
  },
  async 1({page}){
    const result=await page.evaluate(async()=>{
      const audit=await walk.traits.audit()
      const ids=walk.homes.town.people.map(p=>p.id),service=walk.residents.service
      const live=ids.map(id=>[service.get(id).age,walk.traits.traits(id).length])
      return {audit,loaded:ids.length,empty:live.filter(([age,n])=>(age>=3)!==n>0).length}
    })
    const {audit}=result
    assert.deepEqual([audit.ids,audit.lines,audit.hobbies,audit.tells],[60,60,60,60])
    assert.deepEqual(audit.sizes,{1:304,2:620,3:1198,4:371})
    assert.equal(audit.people,2493)
    assert.deepEqual(audit.held,people)
    assert.deepEqual(audit.problems,[])
    assert.equal(result.empty,0)
    return result
  },
  async 2({page,shot,compare}){
    const result=await page.evaluate(()=>{
      const t=walk.traits,id=walk.residents.service.forBody(walk.homes.actors[2])
      const {courage,talk,call}=t.modifiers(id)
      const text=document.body.innerText,words=t.catalogue.filter(c=>new RegExp('\\b'+c.id+'\\b','i').test(text)||text.includes(c.line)).map(c=>c.id)
      return {id,traits:t.traits(id),courage,talk,call,words,text}
    })
    assert.equal(result.id,'p0003')
    assert.deepEqual(result.traits,['bookish','easygoing','trusting'])
    assert.deepEqual([result.courage,result.talk,result.call],[-20,10,30])
    assert.deepEqual(result.words,[])
    await compare('close',false,shot,result)
    return result
  },
  async 3({page,shot,compare,go}){
    const list=()=>page.evaluate(()=>{
      walk.residents.renderPair(true)
      const r=walk.residents.service,selected=walk.crowd.selected.map(a=>r.resolve('city',a.id))
      return Object.fromEntries([...selected,...walk.homes.actors.map(a=>r.forBody(a))].map(id=>[id,walk.traits.traits(id)]))
    })
    const result={first:await list()}
    await compare('wide',true,shot,result)
    await go(F)
    result.quad=await list()
    const alex=await page.evaluate(()=>walk.traits.traits(walk.residents.service.resolve('city',100064)))
    assert.deepEqual(alex,['calm','foodie','flirty'])
    await go(L)
    result.second=await list()
    const both=Object.keys(result.first).filter(id=>result.second[id])
    assert.ok(both.length>=4&&Object.keys(result.quad).length>4)
    for(const id of both)assert.deepEqual(result.second[id],result.first[id])
    for(const [id,set] of Object.entries({...result.first,...result.quad,...result.second}))assert.ok(set.length,id)
    return {...result,both:both.length,alex}
  },
  async 4({page}){
    // The rules are pure, so the page and Node must agree on every set.
    const {derive,catalogue}=await import('../../../src/things/personality-traits/index.ts')
    const {createResidents}=await import('../../../src/things/resident-model/index.ts')
    const town=JSON.parse(readFileSync('public/assets/population.json'))
    const some=town.people.slice(0,1000).map(p=>p.id)
    const f=(id,age)=>derive({id,age,personality:{resolve:.5,interest:.5}})
    const fixtures={12:f('fixture-13',12),13:f('fixture-13',13),18:f('fixture-13',18),toddler:f('fixture-traits',2),child:f('fixture-traits',3)}
    assert.deepEqual(fixtures,{12:['hot-headed'],13:['hot-headed','gloomy'],18:['hot-headed','gloomy','nerdy','dog-lover'],toddler:[],child:['outgoing']})
    const r=createResidents(1023,town),extra=[...catalogue,{...catalogue[0],id:'test-trait',weight:10,from:3,axis:'',excludes:[]}]
    let drew=0
    for(const p of town.people){
      const s=r.get(p.id),before=derive(s),after=derive(s,extra)
      if(after.includes('test-trait'))drew++
      else assert.deepEqual(after,before,p.id)
    }
    const passes=await page.evaluate(async ids=>{
      // Fresh residents and a fresh service, so nothing is cached between passes.
      await walk.streaming.auditTown()
      const t=walk.traits,run=list=>{
        t.enable(false);t.enable(true)
        const at=performance.now(),sets=list.map(id=>[id,t.traits(id)])
        return {ms:performance.now()-at,sets:Object.fromEntries(sets)}
      }
      return [run(ids),run([...ids].reverse())]
    },some)
    assert.equal(Object.keys(passes[0].sets).length,1000)
    assert.deepEqual(passes[1].sets,passes[0].sets)
    for(const id of some)assert.deepEqual(passes[0].sets[id],derive(r.get(id)))
    return {fixtures,drew,kept:town.people.length-drew,equal:1000,perPersonMs:passes.map(p=>p.ms/1000)}
  },
  async 5({page,load}){
    const id='p0004',key=stored+'resident-model',told=stored+'personality-traits'
    const traits=()=>page.evaluate(id=>[...walk.traits.traits(id)],id)
    const revision=()=>page.evaluate(id=>walk.residents.service.get(id).revision,id)
    const change=(request,expected)=>page.evaluate(([id,request,expected])=>walk.traits.change(id,request,expected),[id,request,expected])
    const result={start:await traits()}
    assert.deepEqual(result.start,['punctual','dog-lover','tidy'])
    const serial=await revision(),swap={add:['messy'],remove:['tidy']}
    result.conflict=await change({add:['messy']},serial)
    result.changed=await change(swap,serial)
    result.after=await traits()
    result.stale=await change(swap,serial)
    assert.deepEqual([result.conflict,result.changed,result.stale],['conflict','changed','stale'])
    assert.deepEqual(result.after,['messy','punctual','dog-lover'])
    // Record one told line as well, so the bad record below replaces a real one.
    await page.evaluate(id=>walk.traits.told(id,'messy'),id)
    await load(true)
    result.reloaded=await traits()
    result.line=await page.evaluate(id=>walk.traits.line(id),id)
    assert.deepEqual(result.reloaded,result.after)
    assert.equal(result.line,'punctual')

    const read=k=>page.evaluate(k=>localStorage.getItem(k),k),before=await read(key)
    await page.evaluate(()=>walk.residents.injectFault())
    result.denied=await change({remove:['punctual']},await revision())
    result.memory=await traits()
    result.status=await page.evaluate(()=>walk.residents.status())
    assert.deepEqual([result.denied,result.status],['changed','pending'])
    assert.deepEqual(result.memory,['messy','dog-lover'])
    assert.equal(await read(key),before)
    // injectFault refuses one write. Leaving the page writes again, so keep
    // refusing until it has gone. Otherwise the pending set is saved.
    await page.evaluate(key=>{
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Denied');write.call(this,k,v)}
    },key)
    await load(true)
    result.recovered=await traits()
    assert.deepEqual(result.recovered,result.after)

    for(const [name,bad] of Object.entries({record:'{"version":9}',data:'{"version":1,"data":{"version":9}}'})){
      await page.evaluate(([k,v])=>{walk.things.stop();localStorage.setItem(k,v)},[told,bad])
      await load(true,false)
      result[name]={traits:await traits(),line:await page.evaluate(id=>walk.traits.line(id),id)}
      assert.deepEqual(result[name],{traits:result.after,line:'messy'})
    }
    // A failed start must leave the game running on its base numbers.
    result.failed=await page.evaluate(async()=>{
      walk.traits.failNext();await walk.residents.restart()
      const without=[walk.things.ready,walk.traits===undefined]
      await walk.residents.restart()
      return [...without,walk.things.ready,walk.traits.traits('p0004').length]
    })
    assert.deepEqual(result.failed,[true,true,true,3])
    return result
  },
  // The remaining test controls, used by the checks of later milestones.
  async controls({page,go}){
    await go(F)
    const result=await page.evaluate(()=>{
      const t=walk.traits,r=walk.residents.service,id=r.resolve('city',100064),serial=r.serial('personality-traits')
      const camera=JSON.stringify([walk.chase.camera.matrixWorld.elements,walk.chase.camera.fov])
      const base=[t.temper(id),t.interest(id),t.eventInterest(id)]
      t.force(id,['timid','anxious'])
      const forced=[t.temper(id),t.modifiers(id).courage,t.modifiers(id).composure]
      t.force(id,null)
      t.trust(id,-1);const low=[r.edge(id,'player').trust,walk.city.state.remember(100064).trust]
      t.trust(id,2);const high=[r.edge(id,'player').trust,walk.city.state.remember(100064).trust]
      t.told(id,t.line(id));t.force(id,['brave']);t.reset()
      t.view([53.57,10.54,49.16],[46.57,6.54,42.16],72)
      return {png:walk.renderer.domElement.toDataURL('image/png'),base,forced,low,high,after:t.traits(id),line:t.line(id),
        saved:r.serial('personality-traits')===serial,camera:camera===JSON.stringify([walk.chase.camera.matrixWorld.elements,walk.chase.camera.fov])}
    })
    const {png,...rest}=result
    writeFileSync(join(out,'quad-wide.png'),Buffer.from(png.split(',')[1],'base64'))
    const close=(a,b)=>a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<1e-6,a+' vs '+b))
    close(rest.base,[.51684,.999999,.962482]);close(rest.forced,[.16684,-40,-40])
    assert.deepEqual([rest.low,rest.high],[[-1,-1],[2,2]])
    assert.deepEqual([rest.after,rest.line],[['calm','foodie','flirty'],'calm'])
    assert.ok(rest.saved&&rest.camera)
    return rest
  }
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const name of wanted){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1}),errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>errors.push(String(e)))
      page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        Date.now=()=>t
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
      },epoch)
      async function go(place){
        await page.evaluate(async([x,z,yaw,pitch])=>{
          await walk.go(x,z,yaw,pitch)
          await walk.streaming.drain()
          walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true);walk.render()
        },place)
        await page.waitForLoadState('networkidle')
      }
      async function load(again=false,reset=!again){
        if(again)await page.reload()
        else await page.goto(url+'?qa')
        await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
        await page.evaluate(async([epoch,reset])=>{
          await document.fonts.ready
          walk.residents.pin();walk.clockQA.pin(epoch,'Clear')
          if(reset)walk.traits?.reset()
        },[epoch,reset])
        await go(L)
      }
      async function shot(label,wide){
        const {png,info}=await page.evaluate(wide=>{
          walk.residents.renderPair(wide)
          const {calls,triangles,textures}=walk.info()
          return {png:walk.renderer.domElement.toDataURL('image/png'),info:{calls,triangles,textures}}
        },wide)
        const file=join(out,label+'.png')
        writeFileSync(file,Buffer.from(png.split(',')[1],'base64'))
        await page.screenshot({path:join(out,label+'.jpg'),quality:92,type:'jpeg'})
        return {file,...info}
      }
      async function compare(label,wide,shot,result){
        const on=await shot(label+'-on',wide)
        await page.evaluate(()=>walk.traits.enable(false))
        const off=await shot(label+'-off',wide)
        await page.evaluate(()=>walk.traits.enable(true))
        result.toggle=await difference(on.file,off.file)
        assert.deepEqual([on.calls,on.triangles,on.textures],[off.calls,off.triangles,off.textures])
        assert.deepEqual(result.toggle,{pixels:0,max:0})
        result.info={calls:on.calls,triangles:on.triangles,textures:on.textures}
        if(!values.baseline)return
        const folder=resolve(values.baseline),files=readdirSync(folder).filter(f=>f.startsWith(label+'-')&&f.endsWith('.png')).sort()
        assert.ok(files.length)
        result.withoutFeature=await Promise.all(files.map(f=>difference(on.file,join(folder,f))))
        console.log(label,JSON.stringify(result.withoutFeature))
        assert.ok(result.withoutFeature.some(d=>!d.pixels),'No matching capture without the feature')
      }
      await load()
      const result=await steps[name]({page,load,go,shot,compare})
      assert.deepEqual(errors,[])
      writeFileSync(join(out,name+'.json'),JSON.stringify(result,null,2))
      console.log('Passed',name)
      await page.close()
    }
  }finally{await browser?.close();server.kill()}
})
