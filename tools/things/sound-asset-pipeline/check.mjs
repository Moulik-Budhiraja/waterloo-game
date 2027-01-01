import assert from 'node:assert/strict'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {audit as captions} from '../subtitles-and-captions/inventory.mjs'
import {epoch,signal} from './fixture.mjs'
import {migration,core} from './migration.mjs'
import {audit,folder,verify} from './pack.mjs'
import {judged} from './production.mjs'
import {exercise,soundAssetQA} from './qa.mjs'
import {json,sha} from './rights.mjs'

import {analysis} from './analysis.mjs'
import {failures,traversal,shortMove,contacts} from './live.mjs'

const milestone=Number(process.argv[2])
assert([1,2,3].includes(milestone))
const out=resolve(process.argv[3])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const save=(key,value)=>writeFileSync(resolve(out,key+'.json'),json(value))
const qa=soundAssetQA()
const original=readFileSync('REFERENCES.md','utf8')
const baseline=audit()
const audio=signal()
const {rows}=captions([])
assert.deepEqual([rows.length,rows.filter(r=>r.channel==='sound').length,rows.filter(r=>r.excluded).length],[24,12,12])
save('caption-routes',rows)
save('source-audit',migration())
save('missing-review',baseline.blocked)
save('reverse',Object.fromEntries(baseline.reverse))
writeFileSync(resolve(out,'synthetic-500Hz-48k-mono.f32'),audio.clip)
save('synthetic-meter',{lufs:audio.lufs,dbtp:audio.dbtp,frames:audio.clip.length/4,mp3:sha(audio.bytes)})
save('bytes',{payload:baseline.manifest.deliveries.reduce((t,d)=>t+d.bytes,0),
  decoded48k:baseline.manifest.deliveries.reduce((t,d)=>t+d.decoded*d.channels*4,0)})
const poses={O:[-13.771073584,49.693757157,.46342,.146],P:[-22.71,39.35,1.54,.14]}
async function setup(browser,url,place){
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
  const errors=[],requests=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('request',r=>{if(r.url().endsWith('.mp3'))requests.push(new URL(r.url()).pathname.slice(1))})
  await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
  await page.addInitScript(t=>{
    let seed=12345
    Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
    Date.now=()=>t
    localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=f=>raf(at=>{if(window.walk)walk.freeze();f(at)})
  },epoch)
  await page.goto(url+'?qa')
  await page.waitForFunction(()=>window.walk?.things.ready&&document.body.classList.contains('ready')&&
    getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:120000})
  const pose=await page.evaluate(async at=>{
    walk.audioQA.fixture(true)
    const {ear}=await walk.audioQA.pose(...at)
    const {blocked,wet}=walk.info(),room=walk.rooms.active
    const panels=[...walk.arch.live].find(([l])=>l.b.ref==='LIB')?.[1].panels.map(d=>d.open)
    return {ear,blocked,wet,room:room?.l.b.ref,level:room?.level,panels,
      sky:walk.waterloo.value.sky,minute:walk.waterloo.value.minute}
  },poses[place])
  console.log(place,pose)
  assert(!pose.blocked&&!pose.wet&&Math.abs(pose.ear.y-(place==='O'?8.363:8.388))<.001)
  assert.equal(pose.sky,'Clear')
  assert.equal(pose.minute,720)
  if(place==='O')assert(pose.panels?.some(v=>v>.99))
  else assert.deepEqual([pose.room,pose.level],['LIB',2])
  return {page,pose,errors,requests}
}

async function views(page,name,measure=false){
  const snap=suffix=>page.screenshot({path:resolve(out,name+suffix+'.jpg'),quality:89})
  await page.evaluate(()=>{walk.audioQA.record();walk.render()})
  await snap('')
  const stats=await page.evaluate(where=>{
    const c=walk.chase.camera
    window.savedCamera=c.clone()
    c.fov=76
    if(where==='O'){c.position.set(-10.193976,9.763,52.377853);c.lookAt(-13.771074,7.763,49.693757)}
    else{c.position.set(-19.7,9.2,37.9);c.lookAt(-24.45,8.15,38.69)}
    c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
    const {calls,triangles}=walk.info()
    return {calls,triangles}
  },name[0])
  if(measure)stats.benchmark=await page.evaluate(place=>soundAssetQA.benchmark(place),name[0])
  await snap('-wide')
  const events=await page.evaluate(()=>{
    const c=walk.chase.camera
    c.copy(savedCamera);c.updateMatrixWorld();walk.render()
    return walk.audioQA.trace().filter(e=>e.phase==='start')
  })
  assert.deepEqual(events,[])
  return {...stats,events}
}

async function enable(page){
  await page.click('#audio')
  await page.evaluate(()=>walk.sound.engine.ready)
  await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
  const result=await page.evaluate(()=>{
    const e=walk.sound.engine
    return {seconds:e.steps.duration,beds:[...e.layers].filter(([,v])=>v.started).map(([k])=>k).sort()}
  })
  assert.deepEqual(result,{seconds:6,beds:['creek','hall','park','road']})
  return result
}

function staged(root){
  const first=audit(root,{now:judged(epoch)})
  assert.deepEqual(first.products,baseline.products)
  assert.deepEqual(first.blocked.map(b=>b.assetId),['creek','feet','hall','park','road'])
  assert.deepEqual(audit(root,{view:false}).products,first.products)
  const files=first.manifest.deliveries.map(d=>{
    const file=resolve(root,d.path)
    assert.deepEqual(readFileSync(file),readFileSync('public/'+d.path))
    const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','a:0',
      '-show_entries','stream=channels,sample_rate','-of','json',file])).streams[0]
    assert.equal(probe.channels,d.channels)
    assert.equal(Number(probe.sample_rate),d.rate)
    return [d.path,d.bytes,d.channels,d.digest]
  })
  // The five inherited recordings keep their exact bytes beside reviewed ones.
  assert.equal(files.filter(([path])=>core.includes(path)).reduce((n,f)=>n+f[1],0),1385068)
  return files
}

await withViewBuild(out,async root=>{
  const checks=milestone===3?await (await import('./streaming.mjs')).soundAssetQA3(root,baseline.manifest.deliveries,out,save):null
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const ended=once(server,'exit')
  let browser
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),ended.then(()=>{throw Error('Server exited')})])
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    if(milestone>=2){
      const files=staged(root)
      const release=qa.compare(root)
      verify(root,release,original)
      save('build-diff',{files,revision:release.manifest.revision,unchangedOutsideAudio:true,reversedIdentical:true,
        original:sha(original),staged:sha(readFileSync(resolve(root,'assets/sources.txt')))})
      async function run(place,check){
        const game=await setup(browser,url,place)
        try{
          await check(game)
          assert.deepEqual(game.errors,[])
        }finally{await game.page.close()}
      }
      if(checks)return await checks({run,poses,enable,views})
      await run('O',async game=>{
        await views(game.page,'O')
        await failures(game,poses.O,save)
      })
      await run('O',game=>traversal(game,poses,out,save))
      await run('O',game=>shortMove(game,save))
      await run('P',async game=>{
        await views(game.page,'P')
        // A reviewed recording loads with its item, which measures it.
        await analysis(game,root,release.manifest.deliveries.filter(d=>core.includes(d.path)),out,save,enable)
      })
      await run('P',game=>contacts(game,save))
      return
    }
    {
      const {page,pose,errors,requests}=await setup(browser,url,'O')
      qa.reset()
      const files=staged(root),off=await views(page,'O')
      qa.at(1000)
      const release=qa.compare(root)
      verify(root,release,original)
      const source=readFileSync(resolve(root,'assets/sources.txt'),'utf8')
      const outside=s=>s.replace(/^## Audio\n[\s\S]*?(?=^## )/m,'')
      assert.equal(outside(source),outside(original))
      for(const link of original.split('## Audio\n')[1].split('\n## ')[0].match(/https:[^)]+/g))assert(source.includes(link))
      for(const name of ['credits.json','manifest.json'])for(const [suffix,decode] of [['.gz',gunzipSync],['.br',brotliDecompressSync]])
        assert.equal(decode(readFileSync(resolve(root,folder,name+suffix))).toString(),release.products[name])
      const publicData=await page.evaluate(async folder=>{
        const a=walk.sound.assets
        const read=async file=>(await fetch('/'+folder+'/'+file)).text()
        return {revision:a.revision,rows:a.credits(a.revision),denied:a.verifyRights('hall'),off:!walk.sound.engine&&!walk.sound.enabled,
          json:await read('credits.json'),text:await read('credits.txt'),manifest:await read('manifest.json')}
      },folder)
      assert(publicData.off&&!publicData.denied.approved)
      assert.deepEqual(publicData.rows,release.rows)
      assert.equal(publicData.revision,release.manifest.revision)
      assert.equal(publicData.json,release.products['credits.json'])
      assert.equal(publicData.manifest,release.products['manifest.json'])
      assert.equal(publicData.text,release.credits)
      assert.deepEqual(requests,[])
      save('build-diff',{files,revision:publicData.revision,unchangedOutsideAudio:true,reversedIdentical:true,
        compressedIdentical:true,original:sha(original),staged:sha(source)})
      qa.at(2000)
      const enabled=await enable(page),on=await views(page,'O-enabled')
      assert.deepEqual([...requests].sort(),core)
      save('O-events',{pose,off,enabled,on,requests,errors})
      assert.deepEqual(errors,[])
      await page.close()
    }
    {
      const {page,pose,errors,requests}=await setup(browser,url,'P')
      const off=await views(page,'P')
      for(const by of ['CC-BY-4.0','CC-BY-3.0']){
        const result=await exercise(audio,by,async()=>{
          const minute=await page.evaluate(t=>{
            walk.clockQA.pin(t+3600000,'Clear')
            return walk.waterloo.value.minute
          },epoch)
          assert.equal(minute,780)
          await page.evaluate(t=>walk.clockQA.pin(t,'Clear'),epoch)
        })
        save(by,result)
        console.log(by,result.rejected.length,'rejected, restored, expiry passed')
      }
      assert.deepEqual(requests,[])
      // Separate live negative control: a missing hall must not poison a retry.
      await page.route('**/assets/sound/hall.mp3',r=>r.fulfill({status:404,body:''}),{times:1})
      await page.click('#audio')
      await page.waitForFunction(()=>!walk.sound.enabled&&!walk.sound.engine)
      assert(requests.includes('assets/sound/hall.mp3'))
      const failed=requests.splice(0)
      const recovered=await enable(page)
      assert.deepEqual([...requests].sort(),core)
      save('P-events',{pose,off,failed,recovered,requests,errors})
      assert.deepEqual(errors,[])
      await page.close()
    }
  }finally{
    try{await browser?.close()}finally{server.kill();await ended}
  }
// Milestone 1 compares the compressed copies of its products too.
},{compressed:milestone===1})
console.log('Sound asset pipeline M'+milestone+' passed. Pending production review:',baseline.blocked.map(d=>d.assetId))
