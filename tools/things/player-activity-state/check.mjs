import {pack} from '../world-streaming/pack.mjs'
import {exercise} from './owners.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {resolve,join,extname,dirname,basename,sep} from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogPlugin,catalogSource,isCatalog} from '../feature-modules/catalog.mjs'

const out=resolve(process.argv[3])
assert(!out.startsWith(process.cwd()+sep)&&out!==process.cwd())
fs.mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const stage=process.argv[2]
assert(['1','2','baseline'].includes(stage))
const costs=[]
assert(process.argv[3]===out)
const root=process.cwd()
pack(out)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
  for(const mode of ['bundle','raw']){
    console.log('Building',mode)
    const files=mode==='raw'?null:await bundle(root)
    console.log('Visiting',mode)
    const baseline=stage==='2'?await visit(mode,files,true):undefined
    await visit(mode,files,false,baseline)
  }
}finally{await browser.close()}
for(const {mode,metrics,baseline} of costs){
  for(const k of ['calls','triangles','textures'])assert.equal(metrics[k],baseline[k],mode+' '+k)
  assert(metrics.median<=baseline.median+10,mode+' update budget '+metrics.median+' vs '+baseline.median)
}

async function visit(mode,files,control=false,baseline){
  const context=await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:1})
  try{
    const page=await context.newPage(),errors=[]
    page.setDefaultTimeout(90000)
    page.on('pageerror',e=>{errors.push(e);console.error(e)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
    const clock=Date.parse('2026-12-19T17:00:00Z')
    await page.clock.setFixedTime(clock)
    await page.addInitScript(()=>{
      localStorage.setItem('waterloo.atmosphere.v1','{"sky":"Clear","minute":720}')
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
      if(name==='conditions')return route.fulfill({json:{clock,report:null}})
      if(name==='main.css')return send(files?.[name]??['main','conditions','handset'].map(n=>fs.readFileSync('src/'+n+'.css','utf8')).join('\n'),'text/css')
      if(name==='main.js'&&files)return send(files[name])
      if(name.startsWith('three/'))return route.fulfill({path:'node_modules/'+name})
      if(name==='main.js'||name.endsWith('.ts')){
        const file=name==='main.js'?'main.ts':name
        const raw=isCatalog(file)?catalogSource(root):fs.readFileSync(join(root,'src',file),'utf8')
        return send(stripTypeScriptTypes(raw.replace(/import '.+\.css'/g,''),{mode:'transform'}))
      }
      const font=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
      return route.fulfill({path:font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':'public/'+name})
    })
    await page.goto('http://127.0.0.1/?qa')
    await page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    if(stage!=='1'){
      const metrics=await page.evaluate(async control=>{
        const w=walk,t=w.activityTest
        await t.reset()
        const id='player-activity-state'
        await capture.prepare({[id]:{isolate:false}},17)
        await capture.ready([id+'/ready'])
        if(capture.observe(0).observations[id].snapshot.session!==t.inspect().snapshot.session)throw Error('capture binding')
        // Compare identical scenes after streaming, with the player service detached in the control context.
        if(control)w.controls.binding.teardown()
        w.update(0,true);w.render()
        const traceStart=w.things.trace().length
        const start=w.p.elapsed,changes=t.trace().length,batches=[]
        for(let i=0;i<11;i++){
          const now=performance.now()
          for(let j=0;j<100;j++)w.update(.001)
          batches.push(performance.now()-now)
        }
        const {calls,triangles,textures}=w.info()
        const updates=w.things.trace().slice(traceStart).filter(e=>e.id==='player-activity-state'&&e.phase==='update')
        return {updates:updates.length,seconds:updates.reduce((sum,e)=>sum+e.dt,0),batches,median:[...batches].sort((a,b)=>a-b)[5],duration:w.p.elapsed-start,changes:t.trace().length-changes,calls,triangles,textures}
      },control)
      if(control){
        assert.deepEqual(errors,[])
        console.log(mode,'unbound',metrics)
        fs.writeFileSync(join(out,mode+'-unbound.json'),JSON.stringify(metrics))
        return metrics
      }
      console.log(mode,metrics)
      fs.writeFileSync(join(out,mode+'.json'),JSON.stringify(metrics))
      if(stage==='baseline')return
      costs.push({mode,metrics,baseline})
      assert.equal(metrics.updates,1100)
      assert(Math.abs(metrics.seconds-1.1)<1e-8)
      assert.equal(metrics.changes,0)
      await page.emulateMedia({reducedMotion:'reduce'})
      assert(Math.abs(metrics.duration-1.1)<1e-8)
      for(const kind of ['combat','ride','hands','travel','coverage']){
        try{
          await page.evaluate(exercise,kind)
          await page.screenshot({path:join(out,mode+'-'+kind+'.jpg'),quality:92})
          console.log(mode,kind,'passed')
        }finally{await page.evaluate(()=>walk.activityTest?.isolate(false))}
      }
      assert.deepEqual(errors,[])
      return
    }
    const run=async(kind,view)=>{
      try{
        const result=await page.evaluate(async([kind,view])=>{
          const w=walk,t=w.activityTest,c=w.controls,p=w.p
          await t.reset()
          t.isolate()
          const expect=(v,msg)=>{if(!v)throw Error(kind+' '+msg+' '+JSON.stringify([w.info(),t.inspect()]))}
          const key=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
          const advance=t.advance,read=t.inspect,body=()=>read().snapshot.body,events=()=>t.trace().filter(e=>e.previous.body!==e.current.body).map(e=>e.current.body)
          const s=read().snapshot,info=w.info()
          expect(Math.abs(p.y-5.207)<.001&&p.x===57.8&&p.z===58.1&&p.grounded&&!info.wet&&!info.blocked&&!w.rooms.active&&!s.hands&&!s.support&&!s.action,'spawn')
          const speeds=[]
          try{
            if(kind==='walk'||kind==='stick'){
              const stick=kind==='stick'
              if(stick)c.stickY=.91
              else key('KeyW')
              advance(.25);speeds.push(p.speed)
              expect(body()==='walking'&&!read().run,'walk')
              if(stick)c.stickY=1
              else key('ShiftLeft')
              advance(.25);speeds.push(p.speed)
              expect(body()==='running'&&read().run,'run')
              if(view)t.recordView(view)
              c.stickY=0;key('KeyW',false);key('ShiftLeft',false)
              advance(.75);speeds.push(p.speed)
              expect(body()==='idle'&&p.speed<.001,'rest')
              const x=p.x,z=p.z
              key('KeyW',false);advance(.25)
              expect(Math.hypot(p.x-x,p.z-z)<.001,'second release')
              key('Space');advance(.05);key('Space',false);advance(1)
              expect(events().filter(b=>b==='airborne').length===1&&p.grounded,'one jump')
            }else if(kind==='water'||kind==='refused'){
              t.signal('fall');advance(.1)
              if(kind==='refused')t.failNext('grip','reject')
              t.signal('grip');advance(.52);t.signal('mantle')
              if(kind==='refused'){
                expect(body()==='airborne'&&!events().includes('climbing'),'refused grip')
                t.signal('land')
              }else{
                advance(.08);t.signal('water');advance(.1);key('KeyW');key('Space');advance(.1)
                key('KeyW',false);key('Space',false);advance(.1);t.signal('land')
                expect(events().join()==='airborne,climbing,idle,swimming,idle'&&read().effects.dive===1&&!read().effects.jump,'water')
                const before=JSON.stringify([w.chase.yaw,w.chase.pitch,read().decisions])
                t.recordView(view)
                expect(before===JSON.stringify([w.chase.yaw,w.chase.pitch,read().decisions]),'camera')
              }
            }else{
              const touch=kind==='touch'
              function tap(code){
                if(touch&&code==='KeyP')document.querySelector('#phone').click()
                else if(touch&&code==='Space'){
                  for(const type of ['pointerdown','pointercancel'])document.querySelector('#jump').dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:'touch'}))
                }else key(code)
                advance(.01);key(code,false);advance(.09)
              }
              tap('KeyP');expect(w.city.open&&read().snapshot.focus?.owner==='phone','phone')
              tap('Space');tap('KeyE');tap('KeyP')
              window.dispatchEvent(new Event('blur'));advance(.1)
              expect(!w.city.open&&!read().snapshot.focus&&!read().keys.length&&!read().jump&&!Object.keys(read().effects).length&&t.trace().filter(e=>!!e.previous.focus!==!!e.current.focus).length===2,'clear')
              advance(.1);key('KeyW');advance(.25);key('KeyW',false)
              expect(body()==='walking','resume')
              if(view)t.recordView(view)
            }
            return {kind,speeds,events:events(),effects:read().effects}
          }finally{c.clear()}
        },[kind,view])
        console.log(mode,result)
        if(view)await page.screenshot({path:join(out,mode+'-'+kind+'.jpg'),quality:92})
      }finally{await page.evaluate(()=>walk.activityTest?.isolate(false))}
    }
    await run('walk','follow');await run('stick')
    await run('water','wide');await run('refused')
    await run('phone','follow');await run('touch')
    await page.evaluate(async()=>{
      const t=walk.activityTest
      await t.reset()
      const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}))
      key('KeyW');t.advance(.25)
      if(t.inspect().snapshot.body!=='walking')throw Error('live walk')
      key('KeyM')
      if(t.inspect().snapshot.focus?.owner!=='map'||t.inspect().keys.length)throw Error('map takeover')
      document.querySelector('#conditions').click()
      if(t.inspect().snapshot.focus?.page!=='conditions')throw Error('conditions')
      document.querySelector('#returnMap').click()
      key('KeyM')
      if(t.inspect().snapshot.focus)throw Error('map dismissal')
      key('Space');window.dispatchEvent(new Event('blur'));t.advance(.2)
      if(!walk.p.grounded||t.inspect().jump)throw Error('blur')
      const old=walk.controls.activity
      walk.things.stop();walk.things.stop()
      if(walk.activityTest||old.subscriptions()||old.can('move',{owner:'walker'}).allowed)throw Error('teardown')
      await walk.things.restart()
      if(!walk.activityTest||walk.controls.activity===old)throw Error('restart')
    })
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

