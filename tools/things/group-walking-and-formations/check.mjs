import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {build,stop} from 'esbuild'
import {chromium} from 'playwright-core'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {rehearsal} from './rehearsal.mjs'
import {layout} from '../../../src/things/group-walking-and-formations/formation.ts'

const arg=k=>process.argv[process.argv.indexOf(k)+1]
assert.equal(arg('--through'),'1')
assert(process.argv.includes('--out'))
const out=resolve(arg('--out'))
assert(!((out+sep).startsWith(process.cwd()+sep)))
mkdirSync(out,{recursive:true})
const save=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data))
const epoch=Date.parse('2026-10-06T13:55:00Z')
const cases={
  path:[[46.24,44.16,.693,.22],[53,15,53,.693,.62],[43.16,38.32],[21.34,9.6],18],
  file:[[346.64,-461.10,-1.089,.22],[353.730940,21.857730,-464.803859,-1.089439,Math.PI/2],[346.64,-461.1],[361.19,-468.7],16],
  street:[[465.57,-247.05,-2.687,.18],[492,22,-245,2.04,.63],[465.57,-247.05],[478.41,-220.64]],
}
const near=(x,y,tol=.001)=>assert(Math.abs(x-y)<=tol,x+' expected '+y)
const sizes=(n,width,r=.3)=>layout([r,...Array(n-1).fill(.3)],width).map(s=>s.row)
for(const [width,n] of [[.599,0],[.6,0],[.601,1],[1.599,1],[1.6,2],[2.399,2],[2.4,3]]){
  assert.equal(sizes(3,width).filter(n=>n===0).length,n)
}
assert.deepEqual(sizes(2,1.699,.4),[0,1])
assert.deepEqual(sizes(2,1.7,.4),[0,0])
assert.equal(layout([.3,.3,.3],2.4)[1].back,.15)
assert.equal(layout([.3,.3,.3],3.2)[1].back,0)
assert.deepEqual(sizes(4,4),[0,0,1,1])
assert.deepEqual(sizes(5,4),[0,0,0,1,1])
assert.deepEqual(sizes(6,1.6),[0,0,1,1,2,2])

const selected=process.env.GROUP_CASES?.split(',')??['path','split','file','street','live']
assert(selected.every(name=>['path','split','file','street','live'].includes(name)))
let pack=null
if(selected.includes('path')){
  try{pack=rehearsal(out)}
  catch(error){console.error('Rehearsal preparation failed',error);process.exitCode=1}
}
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const {outputFiles}=await build({
  entryPoints:{main:'src/main.ts','assets/things/ambient-light-and-occlusion/worker':'src/things/ambient-light-and-occlusion/worker.ts'},
  define:{__WIND_HEIGHTS__:JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:[b.id,b.base,b.h,...b.holes??[]]))},
  write:false,outdir:out,preserveSymlinks:true,bundle:true,minify:true,external:['/assets/*'],target:['es2022','safari16'],format:'esm',
  plugins:[{name:'private-speech',setup(b){
    b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({loader:'ts',resolveDir:resolve('src/things/feature-modules'),
      contents:"import {inject} from '../../../tools/things/voice-pipeline/fixture.mjs'\n"+
        catalogSource().replace('export function catalogue','function game')+'\nexport function catalogue(){return inject(game())}'}))
  }}]
})
for(const name of ['world-streaming','navigation']){
  const {pack}=await import('../'+name+'/pack.mjs')
  pack(out)
}
stop()
globalThis.gc?.()
const root=process.env.GROUP_VIEW_ROOT??'public'
const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
  {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
let url
try{
  const [line]=await once(server.stdout,'data')
  url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  // Switch signals with a fresh game. Restarting the whole feature host in
  // place also flushes unrelated saves and retains the old streamed area.
  for(const batch of [['path','split'],['file'],['street'],['live']]){
    const names=batch.filter(name=>selected.includes(name))
    if(!names.length)continue
    try{await run(names,names[0]==='street')}
    catch(error){console.error(names,error);process.exitCode=1}
  }
}finally{server.kill()}

async function run(batch,legacy){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--js-flags=--expose-gc']})
  try{
    const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,250))}})
    await page.route('**/*',r=>{
      const u=new URL(r.request().url()),path=u.pathname
      if(u.origin!==new URL(url).origin||path.includes('..'))return r.abort()
      if(path==='/conditions')return r.fulfill({json:{clock:epoch,report:null}})
      const item=outputFiles.find(f=>f.path===out+path)
      if(item)return r.fulfill({body:Buffer.from(item.contents),contentType:path.endsWith('.css')?'text/css':'text/javascript'})
      if(path==='/')return r.fulfill({path:'index.html',contentType:'text/html'})
      if(path.startsWith('/assets/')){
        if(existsSync(out+path))return r.fulfill({path:out+path})
        if(existsSync('public'+path))return r.fulfill({path:'public'+path})
        const font=path.match(/\/assets\/(inter|barlow-condensed)-(\d+).woff2$/)
        if(font)return r.fulfill({path:'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2'})
      }
      return r.continue()
    })
    await page.addInitScript(({epoch,pack})=>{
      Date.now=()=>epoch
      let s=421
      Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
      if(pack)window.voiceRehearsal=pack
      Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
    },{epoch,pack:batch.includes('path')?pack:null})
    const evaluate=async(fn,arg)=>{
      let timer
      try{return await Promise.race([page.evaluate(fn,arg),new Promise((_,fail)=>{timer=setTimeout(()=>fail(Error('90 s readiness watchdog')),90000)})])}
      finally{clearTimeout(timer)}
    }
    process.once('SIGTERM',()=>{server.kill();process.exit(124)})
    await page.goto(url+'?qa'+(legacy?'&legacySignals':''),{timeout:90000})
    await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    console.log(batch,'ready',browser.version())
    for(const name of batch){
      try{await scenario(name)}
      catch(e){console.error(name,String(e.stack).slice(0,1400));process.exitCode=1}
      finally{await evaluate(()=>{window.q?.reset();window.gc?.()})}
    }
    await evaluate(()=>q.dispose())
    assert.deepEqual(errors,[])

    async function scenario(name){
      const [pose,wide,a,b,length]=cases[name==='live'?'street':name==='split'?'path':name]
      const scale=length?length/Math.hypot(b[0]-a[0],b[1]-a[1]):1
      const ground=([x,z])=>({x,z,support:'ground'})
      const route={start:ground(a),goal:ground([a[0]+scale*(b[0]-a[0]),a[1]+scale*(b[1]-a[1])]),origin:length?0:-Math.hypot(2.84,2.63)}
      await evaluate(async({epoch,pose})=>{
        await document.fonts.ready
        walk.freeze();walk.waterloo.set({sky:'Clear',minute:595});walk.clockQA.pin(epoch,'Clear')
        if(!await walk.go(...pose))throw Error('Rejected camera')
        await walk.streaming.drain();walk.update(0,true);walk.render()
        window.q=walk.groupQA
      },{epoch,pose})
      await page.waitForFunction(live=>walk.navigation.ready&&window.q&&(!live||walk.junctionQA.ready),name==='live',{timeout:90000})
      console.log(name,'at camera')
      const counts=[]
      async function capture(label){
        for(const camera of ['chase','wide']){
          const {image,info}=await evaluate(({wide})=>{
            const w=walk,c=w.chase.camera,previous=c.clone()
            try{
              if(wide){c.position.set(...wide.slice(0,3));c.rotation.set(-wide[4],wide[3],0,'YXZ');c.updateMatrixWorld()}
              w.render();w.renderer.getContext().finish()
              return {image:w.renderer.domElement.toDataURL('image/jpeg',.96),info:{...w.info(),eye:c.position.toArray(),fov:c.fov}}
            }finally{c.copy(previous);c.updateMatrixWorld()}
          },{wide:camera==='wide'?wide:null})
          near(info.fov,55)
          counts.push({label,camera,info})
          writeFileSync(resolve(out,label+'-'+camera+'.jpg'),Buffer.from(image.split(',')[1],'base64'))
        }
        save(name+'-counts',counts)
      }
      async function start(label,positions,extra=0,gate=false){
        const data=await evaluate(async({positions,extra,route,gate})=>{
          q.reset();q.pin()
          const ids=q.populate(positions.length+extra)
          if(gate)q.setGate('cross:1356',{walk:false,conflict:false,exit:true})
          const track=await q.route(route,positions)
          return {ids,track}
        },{positions,extra,route,gate})
        save(label+'-route',data)
        console.log(label,'assembled',data.track.map(t=>[t.edge.row,t.edge.width,t.start,t.end,t.edge.gate]))
      }
      async function step(time,label){
        const frame=await evaluate(time=>q.advanceTo(time),time)
        if(label)await capture(label)
        return frame
      }
      async function trace(label){
        const result=await evaluate(()=>q.trace())
        save(label,result)
        console.log(label,result.events.map(e=>[e.event,e.time,e.reason]),result.frames.at(-1).members.map(m=>[m.s,m.r]))
        assert((result.checks>0||label==="street-0.5")&&result.maxSide<=.600001&&result.maxSpeed<=1.250001&&result.minGap>=-1e-8)
        return result
      }
      if(name==='file'){
        const positions=Array.from({length:6},(_,i)=>[6-i,0])
        for(const hold of [false,true]){
          const label=hold?'held':'file'
          await start(label,positions)
          await capture(label+'-0')
          if(hold){
            await evaluate(()=>q.hold(5,true))
            near((await step(1.2,'yield')).members[0].s,7.5)
            near((await step(2.4,'release')).members[0].s,7.5)
            await evaluate(()=>q.hold(5,false))
            await step(3.32,'resume')
          }
          const f=await step(4,label+'-4'),t=await trace(label)
          if(hold){
            near(t.events.find(e=>e.event==='waiting').time,1.2,1/60)
            near(t.events.find(e=>e.event==='together').time,3.32,1/60)
          }else f.members.forEach((m,i)=>near(m.s,11-i))
          for(const row of t.frames)row.members.forEach((m,i)=>{
            near(m.r,0);if(i)assert(row.members[i-1].s-m.s>=.999)
          })
        }
      }
      if(name==='street'||name==='live'){
        for(const cancel of name==='street'?[0,.5,3]:[0]){
          const label=name+'-'+cancel
          await start(label,[[-1,0],[-2,0]],0,name==='street')
          await evaluate(live=>{
            if(live){
              const j=walk.junctionQA
              j.freezeActors();j.reset(1);for(const id of ['A','B'])j.request('cross:1356',id)
            }
            q.hold(0,true);q.hold(1,true)
          },name==='live')
          await capture(label+'-start')
          for(const time of name==='live'?[1,10,22]:[.5,1,1.8,2,3,19.5,19.75,22,24,24.8,42.75,43]){
            const f=await evaluate(({time,live,cancel})=>{
              const f=q.advanceTo(time,live?t=>walk.junctionQA.advanceTo(Math.round(t*1000)):undefined)
              if(time===1){q.hold(0,false);q.hold(1,false)}
              if(!live&&[1,2,24].includes(time))q.setGate('cross:1356',{walk:time!==2,conflict:false,exit:true})
              if(time===cancel)q.interrupt()
              return f
            },{time,live:name==='live',cancel})
            if(time===cancel||!cancel&&![.5,3].includes(time)||cancel===3&&time===19.75)await capture(label+'-'+time)
            if(name==='live'&&time===10){near(f.members[0].s,10.25);near(f.members[1].s,-1)}
            if(!cancel&&time===22){near(f.members[0].s,Math.hypot(9.71,19.88)+1.4);near(f.members[1].s,-1)}
          }
          const t=await trace(label),events=k=>t.events.filter(e=>e.event===k)
          const n=cancel===.5?0:cancel===3||name==='live'?1:2
          assert.equal(events('entered').length,n);assert.equal(events('cleared').length,n)
          assert.equal(events('together').length,Number(n===2))
          assert.equal(t.reservations,0)
          if(n){
            near(events('entered')[0].time,1.8,1/60+1e-6)
            near(events('cleared')[0].time,19.73969,1/60)
          }
          if(n===2){
            near(events('entered')[1].time,24.8,1/60+1e-6)
            near(events('cleared')[1].time,42.73969,1/60)
            near(t.frames.at(-1).members[1].s,Math.hypot(9.71,19.88)+.4)
          }
        }
      }
      if(name==='split'){
        for(const kind of ['split','file-strip','blocked']){
          await start(kind,[[3,-.4],[3,.4]],Number(kind==='split'))
          await evaluate(kind=>{
            if(kind==='split')q.obstacle({s:9,r:0,radius:.3})
            else q.obstacle(undefined,[{from:9,to:11,width:kind==='blocked'?.6:1.36}])
          },kind)
          await capture(kind+'-0')
          if(kind==='blocked'){
            const blocked=await step(8,'closed')
            assert.equal(blocked.state,'suspended')
            assert(blocked.members.every(m=>m.s<9))
            await evaluate(()=>q.obstacle())
            await step(16,'reopened')
          }else{
            await step(2,kind+'-approach')
            await step(5,kind+'-pass')
            await step(kind==='split'?6.1:7.9,kind+'-join')
            await step(kind==='split'?8:10,kind+'-abreast')
          }
          const t=await trace(kind),last=t.frames.at(-1)
          assert(last.members.every(m=>m.s>12))
          near(last.members[0].r,-.4);near(last.members[1].r,.4)
          near(last.members[0].s,last.members[1].s)
          if(kind==='split'){
            const across=t.frames.find(f=>f.members[0].s>=9)
            assert(across.members[0].r<0&&across.members[1].r>0)
            assert(t.frames.some(f=>f.join>=10.3))
            for(const f of t.frames)for(const m of f.members)assert(Math.hypot(m.s-9,m.r)>=.6)
            const p=t.actors[2]
            near(p[1],a[0]+9*(b[0]-a[0])*scale/length);near(p[3],a[1]+9*(b[1]-a[1])*scale/length)
          }else if(kind==='file-strip'){
            const through=t.frames.filter(f=>f.members[0].s>=9&&f.members[1].s<=11.3)
            assert(through.length)
            for(const {members:[a,b]} of through){near(a.r,0);near(b.r,0);near(a.s-b.s,1)}
            const clear=t.frames.find(f=>f.members[1].s>11.3)
            const expanding=t.frames.find(f=>f.time>clear.time&&Math.abs(f.members[1].r)>.001)
            assert(expanding.time-clear.time>=.267-1/60)
          }
        }
      }
      if(name==='path'){
        if(!await evaluate(()=>walk.sound.enabled))await page.click('#audio')
        await evaluate(async()=>{await walk.sound.engine.ready;walk.audioQA.record()})
        await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running',null,{timeout:90000})
        const trio=[[3,-.8],[3,0],[3,.8]]
        for(const label of ['talk','refusal','silent']){
          await start(label,trio)
          await capture(label+'-0')
          const ready=await evaluate(async label=>{
            q.draws(label==='silent'?.6:0)
            walk.voiceQA.reset()
            return q.prepare()
          },label)
          assert.deepEqual(ready,['ready','ready'])
          if(label==='silent')await step(4)
          else{
            const audio=await evaluate(async refusal=>{
              const begin=performance.now(),v=walk.voiceQA.service
              const notices=[]
              const off=v.subscribe(n=>{
                if(n.producer.includes('groupQA'))notices.push({speaker:n.speaker,event:n.event,reason:n.reason,at:performance.now()-begin})
              })
              let denied=false
              try{
                for(let tick=1;tick<=720;tick++){
                  const remaining=begin+tick*1000/60-performance.now()
                  if(remaining>0)await new Promise(r=>setTimeout(r,remaining))
                  v.update()
                  const end=notices.find(n=>n.event==='ended')
                  if(refusal&&end&&!denied&&performance.now()-begin>=end.at+100){q.interrupt(1);denied=true}
                  q.advanceTo(tick/60)
                  if(tick>=240&&(notices.some(n=>n.event==='ended'&&n.reason!=='complete')||notices.filter(n=>n.event==='ended').length>=(refusal?1:2)))break
                }
                return {notices,voice:walk.voiceQA.trace(),cues:walk.audioQA.trace().filter(c=>c.owner==='voice-pipeline')}
              }finally{off()}
            },label==='refusal')
            save(label+'-audio',audio)
            console.log('audio',audio.notices.filter(n=>n.event!=='changed'))
            const ended=audio.notices.filter(n=>n.event==='ended')
            if(ended.length!==(label==='talk'?2:1)){
              await evaluate(()=>q.snapshot(4))
              await capture(label+'-4-diagnostic')
              await trace(label)
            }
            assert.equal(ended.length,label==='talk'?2:1)
            assert(ended.every(n=>n.reason==='complete'))
          }
          await evaluate(()=>q.snapshot(4))
          await capture(label+'-4')
          const t=await trace(label)
          for(const e of t.events.filter(e=>['speech-start','speech-end','amended'].includes(e.event))){
            await evaluate(at=>q.snapshot(at),e.time)
            await capture(label+'-'+e.event+'-'+e.tick)
            if(e.event==='speech-start'){
              await evaluate(at=>q.snapshot(at),e.time+.4)
              await capture(label+'-gesture-'+e.tick)
            }
          }
          await evaluate(()=>q.capture())
          assert.equal(t.roster.length,3)
          const at=t.frames.find(f=>Math.abs(f.time-4)<1e-6)
          at.members.forEach((m,i)=>{near(m.s,8);near(m.r,trio[i][1])})
          assert(t.minGap>=.2-1e-8)
          const requests=t.events.filter(e=>e.event==='speech-request')
          assert.equal(requests.length,label==='silent'?0:label==='talk'?2:1)
          if(label==='talk')near(requests[1].time-t.events.find(e=>e.event==='speech-end').time,.334,1/60)
        }
        const paths=[]
        for(const group of [true,false]){
          await evaluate(async pose=>{
            q.reset()
            if(!await walk.go(...pose))throw Error('Player reset failed')
            await walk.streaming.drain();walk.update(0,true)
          },pose)
          if(group)await start('input',trio)
          await page.keyboard.down('w')
          paths.push(await evaluate(group=>{
            const steps=[]
            for(let i=1;i<=60;i++){
              if(group)q.advanceTo(i/60)
              walk.update(1/60)
              steps.push([walk.p.x,walk.p.z])
            }
            return steps
          },group))
          await page.keyboard.up('w')
        }
        save('player',paths)
        assert(Math.hypot(paths[0][59][0]-pose[0],paths[0][59][1]-pose[1])>.001)
        paths[0].forEach(([x,z],i)=>near(Math.hypot(x-paths[1][i][0],z-paths[1][i][1]),0))
      }
      console.log(name,'passed')
    }
  }finally{await browser.close()}
}
