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
const through=Number(arg('--through'))
assert([1,2,3].includes(through))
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

const choices=['path','split','file','street','live',...through>=2?['hands','carry','tour']:[],...through===3?['demand','restore','cost','ambient']:[]]
const selected=process.env.GROUP_CASES?.split(',')??choices
assert(selected.every(name=>choices.includes(name)))
let pack=null
if(selected.includes('path')){
  try{pack=rehearsal(out)}
  catch(error){console.error('Rehearsal preparation failed',error);process.exitCode=1}
}
const guide=selected.includes('tour')?rehearsal(out,'tour'):null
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
  for(const batch of [['path','split'],['file'],['street'],['live'],['hands','carry','tour'],['demand','cost','ambient'],['restore']]){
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
    },{epoch,pack:batch.includes('path')?pack:batch.includes('tour')?guide:null})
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
      const [pose,wide,a,b,length]=cases[name==='live'?'street':['split','hands','carry','tour','demand','cost','restore','ambient'].includes(name)?'path':name]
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
      async function capture(label,view=wide){
        const detail=['cohort-01-4','cohort-00-4','hands-linked','hands-stride','carry-0','carry-back','carry-seat','carry-settle','carry-stride','carry-floor','tour-mid'].includes(label)
        for(const camera of detail?['chase','wide','close']:['chase','wide']){
          const {image,info}=await evaluate(({wide,close})=>{
            const w=walk,c=w.chase.camera,previous=c.clone()
            try{
              if(wide){c.position.set(...wide.slice(0,3));c.rotation.set(-wide[4],wide[3],0,'YXZ');c.updateMatrixWorld()}
              if(close){
                const {members:[a,b]}=q.capture(),x=(a.x+b.x)/2,y=a.y+.97,z=(a.z+b.z)/2
                const d=close==='hands-linked'?2.12:2.45
                if(close==='tour-mid')c.position.set(x+.8*d,y+.21,z-.6*d)
                else c.position.set(x-.43*d,y+.21,z-.9*d)
                c.lookAt(x,y,z);c.updateMatrixWorld()
              }
              w.render();w.renderer.getContext().finish()
              return {image:w.renderer.domElement.toDataURL('image/jpeg',.96),info:{...w.info(),eye:c.position.toArray(),fov:c.fov}}
            }finally{c.copy(previous);c.updateMatrixWorld()}
          },{wide:camera==='wide'?view:null,close:camera==='close'?label:null})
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
      if(['hands','carry','tour'].includes(name)){
        const mode={hands:'couple',carry:'family',tour:'tour'}[name]
        const positions=name==='tour'?Array.from({length:7},(_,i)=>[i?7.8-i:8,0]):
          [[3,name==='hands'?-.35:-.3],[3,name==='hands'?.35:.3]]
        async function begin(label,consent=true){
          const data=await evaluate(async({route,positions,mode,consent})=>{
            q.reset();q.pin()
            const ids=mode==='family'?await q.family():q.populate(positions.length)
            const track=await q.route(route,positions,mode,consent)
            return {track,ids}
          },{route,positions,mode,consent})
          save(label+'-route',data)
          await capture(label+'-0')
          return data.ids
        }
        const record=async label=>{
          const t=await evaluate(()=>q.trace())
          save(label,t)
          console.log(label,t.events.map(e=>[e.event,e.time]),t.frames.at(-1).members.map(m=>[m.s,m.r]))
          return t
        }
        const names=t=>t.events.map(e=>e.event).filter(k=>!['proposed','assembling','moving','amended'].includes(k))
        if(name==='hands'){
          await begin('hands')
          const linked=await step(.3,'hands-linked')
          save('palms',linked)
          assert.equal(linked.contacts[0].phase,'linked')
          assert.equal(linked.contacts[0].fits.length,2)
          for(const f of linked.contacts[0].fits)assert(f.status==='fit'&&f.position<=.005&&f.angle<=.05236)
          near((await step(1,'hands-ready')).members[0].s,3)
          await step(1.5,'hands-stride')
          await evaluate(()=>q.transfer('hands'))
          const walk=await step(3,'hands-walk')
          walk.members.forEach((m,i)=>{near(m.s,5.5);near(m.r,positions[i][1])})
          assert(await evaluate(()=>q.withdraw()))
          await capture('hands-release')
          await step(3.1,'hands-finish')
          const success=await record('hands')
          assert.deepEqual(names(success),['begin','contact','linked','released','finish'])
          near(success.events.find(e=>e.event==='linked').time,.3)
          near(success.events.find(e=>e.event==='released').time,3)
          for(const kind of ['refused','cancel','miss']){
            await begin('hands-'+kind,kind!=='refused')
            await step(.2,'hands-'+kind+'-reach')
            if(kind==='cancel')await evaluate(()=>q.transfer('cancel'))
            if(kind==='miss')await evaluate(()=>q.fit(2))
            await step(.3,'hands-'+kind+'-contact')
            const f=await step(.4,'hands-'+kind+'-end')
            assert.equal(f.contacts[0].phase,'free')
            const t=await record('hands-'+kind)
            assert.deepEqual(names(t),kind==='refused'?[kind]:['begin',kind,'finish'])
            if(kind!=='refused')near(t.events.at(-1).time,kind==='cancel'?.3:.4)
          }
        }
        if(name==='carry'){
          for(const kind of ['carry','denied','reverse']){
            await begin(kind)
            await step(.267,kind+'-back')
            if(kind==='reverse'){
              await step(.5,kind+'-stop')
              await evaluate(()=>q.transfer('cancel'))
              const f=await step(1,kind+'-end')
              near(f.members[1].r,.3)
              assert.deepEqual(names(await record(kind)),['begin','back-contact','cancel','finish'])
              continue
            }
            await step(.601,kind+'-seat')
            await step(1.268,kind+'-lift')
            const settle=await step(1.602,kind+'-settle')
            const t=await record(kind+'-markers')
            assert.deepEqual(t.profiles.map(w=>[w.id,w.age,w.household,w.languages.includes('de')]),
              [['p0017',49,'h0005',true],['p0019',4,'h0005',true]])
            assert.deepEqual(names(t),['begin','back-contact','seat-contact','lifted','settled'])
            t.events.slice(-4).forEach((e,i)=>near(e.time,[.267,.601,1.268,1.602][i],1/60))
            assert(settle.transfer.loaded&&settle.transfer.fit.every(Boolean))
            await step(2.202,kind+'-forward')
            const f=await step(4.202,kind+'-stride')
            near(f.members[0].s,5.2);near(f.members[1].phase,settle.members[1].phase)
            assert.equal(f.members[1].moving,0)
            await evaluate(()=>q.transfer('lower'))
            await step(5.102,kind+'-lower')
            if(kind==='denied')await evaluate(()=>q.support(false))
            const floor=await step(5.203,kind+'-floor')
            const end=await step(kind==='denied'?6.002:5.804,kind+'-end')
            const result=await record(kind)
            assert.equal(result.roster.length,2)
            assert(result.frames.every(f=>!f.transfer.loaded||f.transfer.fit.every(Boolean)),'Lost a support fit')
            assert(result.maxSpeed<=1.100001)
            assert.deepEqual(names(result).slice(-3),kind==='denied'?['lowering','miss','settled']:['lowering','grounded','finish'])
            if(kind==='denied')assert(end.transfer.loaded&&end.transfer.phase==='carry')
            else{
              near(floor.members[1].y,floor.members[0].y);near(floor.members[1].r-floor.members[0].r,.6)
              assert(!floor.transfer.loaded&&end.transfer.phase==='finished')
            }
          }
        }
        if(name==='tour'){
          if(!await evaluate(()=>walk.sound.enabled))await page.click('#audio')
          await evaluate(async()=>{await walk.sound.engine.ready;walk.audioQA.record()})
          await page.waitForFunction(()=>walk.sound.engine.active&&walk.sound.engine.ctx.state==='running',null,{timeout:90000})
          for(const kind of ['tour','blocked','part']){
            const ids=await begin(kind)
            assert.deepEqual(await evaluate(()=>{walk.voiceQA.reset();return q.prepare()}),['ready','ready'])
            const turn=await step(.78,kind+'-turn')
            near(turn.members[6].s,1.8)
            const dots=turn.tour.dots
            assert(dots[0]>=.5&&dots[1]<=-.5)
            const audio=await evaluate(async()=>{
              const v=walk.voiceQA.service,start=performance.now()
              for(let i=1;i<=60;i++){
                await new Promise(r=>setTimeout(r,Math.max(0,start+i*1000/60-performance.now())))
                v.update();q.advanceTo(.78+i/60)
              }
              return {trace:walk.voiceQA.trace(),cues:walk.audioQA.trace().filter(c=>c.owner==='voice-pipeline')}
            })
            save(kind+'-audio',audio)
            const mid=await step(1.78,kind+'-mid')
            near(mid.members[0].s,9)
            if(kind!=='tour'){
              await evaluate(()=>q.tour(true))
              await step(2.56,kind+'-stop')
              if(kind==='part'){
                const left=await evaluate(()=>q.tour(true,6))
                assert(!left.bound&&left.roster.length===6&&left.id===ids[6].id)
                assert.deepEqual((await step(4,kind+'-leave')).members.map(w=>w.id),ids.slice(0,6).map(w=>w.id))
                await record(kind)
                continue
              }
              near((await step(4,kind+'-wait')).members[0].s,9)
              await evaluate(()=>q.tour(false))
              await step(4.78,kind+'-resume')
            }
            const end=kind==='tour'?2.78:5.78
            const final=await step(end,kind+'-end')
            near(final.members[0].s,10)
            final.members.forEach((m,i)=>{assert.equal(m.id,ids[i].id);near(m.s,positions[i][0]+2)})
            const ready=await step(end+.78,kind+'-forward')
            const t=await record(kind)
            assert.equal(ready.tour.phase,'done')
            assert(ready.tour.toes>=3,'Missing reverse toe plants')
            assert(t.events.some(e=>e.event==='speech-start'&&e.member===ids[0].id))
            assert(t.maxSpeed<=1.000001)
          }
        }
      }
      if(name==='ambient'){
        const run=await evaluate(async()=>{
          q.reset()
          const seen=[]
          for(let i=0;i<180;i++){
            walk.update(1/60)
            if(i%6===0){
              await new Promise(r=>setTimeout(r,100))
              seen.push(q.activity())
            }
          }
          return seen
        })
        save('ambient',run)
        await capture('ambient')
        console.log('departure',run.at(-1))
        assert(run.some(frame=>frame.parties.some(p=>p.members.length>=2&&p.time>0)),'No live departure')
      }
      if(name==='demand'){
        const result=await evaluate(t=>q.demand(t),epoch)
        save('allocation',result)
        assert.deepEqual(result.bounds,[false,true,true,false])
        assert.equal(result.end,epoch-300000)
        assert.deepEqual(await evaluate(t=>q.demand(t,false,true),epoch),result)
        const solo=await evaluate(t=>q.demand(t,true),epoch)
        assert.equal(solo.groups.length,120)
        assert.equal(new Set(result.groups.flat()).size,120)
        const expected=[2,3,2,2,3,2,2,3,2,2,3,2,2]
        assert.deepEqual(result.groups.map(g=>g.length),[4,5,6].flatMap(k=>[...expected,k,...Array(10-k).fill(1)]))
        assert.equal(result.small,90)
        const lo=Number(process.env.GROUP_FROM??0),hi=Number(process.env.GROUP_TO??result.groups.length)
        for(const [index,ids] of result.groups.entries()){
          if(index<lo||index>=hi)continue
          const label='cohort-'+String(index).padStart(2,'0')
          const positions=layout(ids.map(()=>.3),6.2).map(s=>[3-s.back,s.r])
          const track=await evaluate(async({ids,positions,route})=>{
            q.reset();q.pin();q.students(ids)
            return q.route(route,positions)
          },{ids,positions,route})
          save(label+'-route',track)
          await capture(label+'-0')
          const state=await step(4,label+'-4')
          assert.deepEqual(state.members.map(m=>m.id),ids)
          state.members.forEach((m,i)=>{near(m.s,positions[i][0]+5);near(m.r,positions[i][1])})
          const t=await evaluate(()=>q.trace())
          save(label,t)
          assert(t.checks>0&&t.maxSpeed<=1.250001&&t.maxSide<=.600001&&t.minGap>=-1e-8)
          console.log(label,'passed',ids)
        }
      }
      if(name==='restore'){
        for(const mode of ['family','couple']){
          await evaluate(async({mode,route})=>{
            q.reset();q.pin()
            if(mode==='family')await q.family()
            else q.populate(2)
            const r=mode==='family'?.30:.35
            await q.route(route,[[3,-r],[3,r]],mode)
          },{mode,route})
          await capture(mode+'-start')
          const saved=await step(mode==='family'?3:2,mode+'-save')
          const before=await evaluate(()=>q.roster())
          assert.equal(before.facts.length,2)
          assert.equal(await evaluate(()=>q.storage(true)),'pending')
          assert.equal(await evaluate(()=>q.storage()),'durable')
          assert(await evaluate(()=>q.stream()))
          const restored=await evaluate(()=>q.restart())
          await capture(mode+'-resume')
          const after=await evaluate(()=>q.roster())
          save(mode+'-restored',{before,after,saved,restored})
          assert.deepEqual(before,after)
          assert(restored.generation>saved.generation)
          for(const [i,m] of restored.members.entries())for(const k of ['x','y','z','s','r','phase'])near(m[k],saved.members[i][k])
          if(mode==='family'){
            assert(restored.transfer.loaded&&restored.transfer.fit.every(Boolean))
            assert.equal(restored.members[1].carriedBy,restored.members[0].id)
            assert((await step(4,'supported')).transfer.loaded)
          }else{
            near(restored.members[0].s,4.25)
            assert.equal(restored.contacts.length,1)
            assert.equal(restored.contacts[0].phase,'linked')
            near((await step(3,'before-withdraw')).members[0].s,5.5)
            const end=await evaluate(()=>{q.withdraw();return q.leave()})
            assert.equal(end.reason,'withdrawn')
            assert.deepEqual(end.facts,[])
            assert.equal(await evaluate(()=>q.storage()),'durable')
            await capture('withdrawn')
            await evaluate(()=>window.gc?.())
            const events=await evaluate(()=>q.trace().events)
            assert.equal(events.filter(e=>e.event==='linked').length,1)
            assert(!events.some(e=>e.event==='speech-request'))
            save('withdrawal',{end,events})
            for(const [label,target] of [['away',cases.file],['return',cases.path]]){
              // Release the previous WebGL world before the return leg. Verify
              // the withdrawal in a new host using the same durable store.
              if(label==='return'){
                await evaluate(()=>{q.dispose();window.gc?.()})
                await page.goto('about:blank')
                await page.goto(url+'?qa',{timeout:90000})
                await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
                  getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
                await evaluate(async t=>{
                  await document.fonts.ready
                  walk.freeze();walk.waterloo.set({sky:'Clear',minute:595});walk.clockQA.pin(t,'Clear')
                  window.q=walk.groupQA
                },epoch)
              }
              await evaluate(async pose=>{
                if(!await walk.go(...pose))throw Error('Travel rejected')
                await walk.streaming.drain();walk.update(0,true);walk.render()
              },target[0])
              await page.waitForFunction(()=>walk.navigation.ready,null,{timeout:90000})
              await capture(label,target[1])
              const current=await evaluate(id=>q.history(id),saved.id)
              save(label+'-history',current)
              assert.deepEqual(current.facts,[])
              assert.equal(current.reason,'withdrawn')
            }
          }
        }
      }
      if(name==='cost'){
        const measure=()=>evaluate(async wide=>{
          const c=walk.chase.camera,old=c.clone()
          try{
            await window.courtDetail?.settled
            return [false,true].map(other=>{
              if(other){c.position.set(...wide.slice(0,3));c.rotation.set(-wide[4],wide[3],0,'YXZ');c.updateMatrixWorld()}
              walk.render();walk.render();walk.renderer.getContext().finish()
              const {calls,triangles,textures}=walk.info()
              return {calls,triangles,textures}
            })
          }finally{c.copy(old);c.updateMatrixWorld()}
        },wide)
        const baseline=await measure(),cycles=[]
        const positions=layout(Array(6).fill(.3),6.2).map(s=>[3-s.back,s.r])
        for(let i=0;i<10;i++){
          await start('cost',positions)
          if(!i){
            await capture('six')
            await evaluate(()=>q.interrupt())
            const unbound=await measure()
            await evaluate(({route,positions})=>q.route(route,positions),{route,positions})
            const bound=await measure()
            console.log({baseline,unbound,bound})
            save('cost',{baseline,unbound,bound})
            assert.deepEqual(bound,unbound)
          }
          cycles.push(await evaluate(()=>{q.interrupt();return q.cost()}))
          assert.deepEqual(cycles[i],cycles[0])
        }
        save('cycles',cycles)
        for(const mode of ['trio','family']){
          await evaluate(async({route,mode})=>{
            q.reset();q.pin()
            if(mode==='family'){await q.family();await q.route(route,[[3,-.3],[3,.3]],mode)}
            else{q.populate(3);await q.route(route,[[3,-.8],[3,0],[3,.8]])}
            q.advanceTo(4)
          },{route,mode})
          await capture(mode+'-detail')
          const result=await evaluate(async wide=>{
            const c=walk.chase.camera,old=c.clone(),gl=walk.renderer.getContext()
            try{
              await window.courtDetail?.settled
              return [false,true].map(other=>{
                if(other){c.position.set(...wide.slice(0,3));c.rotation.set(-wide[4],wide[3],0,'YXZ');c.updateMatrixWorld()}
                const levels=[]
                const [a,b]=[false,true].map(full=>{
                  levels.push(q.detail(full))
                  walk.render();gl.finish()
                  const bytes=new Uint8Array(640*360*4)
                  gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
                  if(!bytes.some(n=>n>0))throw Error('Empty framebuffer')
                  return bytes
                })
                return {levels,max:a.reduce((v,n,i)=>Math.max(v,Math.abs(n-b[i])),0)}
              })
            }finally{q.detail(false);c.copy(old);c.updateMatrixWorld()}
          },wide)
          save(mode+'-pixels',result)
          console.log(mode,result)
          assert(result.every(r=>r.max<=1))
        }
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
