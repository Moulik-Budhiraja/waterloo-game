import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'

// A slot that is never freed must fail its test instead of hanging the suite.
const limit={timeout:30000}
// A bare project the bundler can stage in a moment, with its own slot pool.
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'browser slots-'))
  const children=[]
  t.after(()=>{
    // Each child leads its own group, so this also stops a check it started.
    for(const c of children)try{process.kill(-c.pid,'SIGKILL')}catch{}
    rmSync(dir,{recursive:true,force:true})
  })
  for(const path of ['tools','src','public'])mkdirSync(join(dir,path))
  symlinkSync(resolve('node_modules'),join(dir,'node_modules'),'junction')
  for(const name of ['build','build-stages','browser-slots','server','conditions','play'])copyFileSync('tools/'+name+'.mjs',join(dir,'tools',name+'.mjs'))
  writeFileSync(join(dir,'public/map.bin'),'map')
  writeFileSync(join(dir,'src/main.ts'),'import "./main.css";console.log(42)')
  writeFileSync(join(dir,'src/main.css'),'body {color:red}')
  writeFileSync(join(dir,'index.html'),'test __BUILD__')
  writeFileSync(join(dir,'REFERENCES.md'),'test')
  const env={...process.env,BROWSER_SLOT_DIR:join(dir,'slots'),BROWSER_SLOTS:'1'}
  delete env.BROWSER_SLOT_HELD
  function run(script,extra={}){
    const child=spawn(process.execPath,['--input-type=module','-e',`
      import {appendFileSync,existsSync} from 'node:fs'
      import {setTimeout as sleep} from 'node:timers/promises'
      import {withViewBuild} from './tools/build.mjs'
      const log=line=>appendFileSync('log',line+'\\n')
      const until=async file=>{while(!existsSync(file))await sleep(10)}
      ${script}`],{cwd:dir,env:{...env,...extra},stdio:['ignore','ignore','pipe'],detached:true})
    children.push(child)
    child.errors=''
    child.stderr.on('data',b=>child.errors+=b)
    child.done=once(child,'exit').then(([code,signal])=>({code,signal,errors:child.errors}))
    return child
  }
  async function until(ready,what){
    const end=performance.now()+20000
    while(!ready()){
      if(performance.now()>end)throw Error('Timed out waiting for '+what+'\n'+children.map(c=>c.errors).join('\n'))
      await sleep(10)
    }
  }
  const log=()=>existsSync(join(dir,'log'))?readFileSync(join(dir,'log'),'utf8').trim().split('\n'):[]
  return {dir,env,run,until,log,children,open:name=>writeFileSync(join(dir,name),'')}
}
const waiting=child=>/Waiting for a browser slot/.test(child.errors)
async function passed(...children){
  for(const child of children){const r=await child.done;assert.equal(r.code,0,r.errors)}
}

test('three captures share two slots and the third stages its build before waiting',limit,async t=>{
  const f=fixture(t),two={BROWSER_SLOTS:'2'}
  const capture=n=>f.run(`await withViewBuild('.',async root=>{log('start ${n}');await until('open${n}');log('end ${n}')})`,two)
  const first=[capture(0),capture(1)]
  await f.until(()=>f.log().length===2,'two captures')
  const third=capture(2)
  await f.until(()=>waiting(third),'the third to queue')
  const staged=()=>readdirSync(f.dir).filter(n=>n.startsWith('.view-')&&existsSync(join(f.dir,n,'dist/index.html')))
  assert.equal(staged().length,3)
  // Several polling intervals pass and the third still has not started.
  await sleep(1200)
  assert.equal(f.log().filter(l=>l.startsWith('start')).length,2)
  f.open('open0');f.open('open2')
  await passed(first[0],third)
  f.open('open1')
  await passed(first[1])
  let running=0,most=0
  for(const line of f.log()){running+=line.startsWith('start')?1:-1;most=Math.max(most,running)}
  assert.equal(most,2)
  assert.equal(running,0)
  assert.match((await third.done).errors,/Got a browser slot after \d+ s/)
})

test('a killed holder frees its slot',limit,async t=>{
  const f=fixture(t)
  const holder=f.run(`await withViewBuild('.',()=>{log('held');return new Promise(()=>setInterval(()=>{},1000))})`)
  await f.until(()=>f.log().includes('held'),'the holder')
  const next=f.run(`await withViewBuild('.',()=>log('next'))`)
  await f.until(()=>waiting(next),'the waiter')
  await sleep(1200)
  assert.ok(!f.log().includes('next'))
  holder.kill('SIGKILL')
  assert.equal((await holder.done).signal,'SIGKILL')
  await passed(next)
  assert.ok(f.log().includes('next'))
})

test('a cancelled waiter leaves the queue and removes its build',limit,async t=>{
  const f=fixture(t)
  const holder=f.run(`await withViewBuild('.',async()=>{log('held');await until('open')})`)
  await f.until(()=>f.log().includes('held'),'the holder')
  // Even a check with its own handler, which would otherwise swallow this.
  const waiter=f.run(`process.on('SIGTERM',()=>log('handled'));await withViewBuild('.',()=>log('ran'))`)
  await f.until(()=>waiting(waiter),'the waiter')
  waiter.kill('SIGTERM')
  const {code,errors}=await waiter.done
  assert.equal(code,1)
  assert.match(errors,/SIGTERM while waiting for a browser slot/)
  assert.deepEqual(f.log(),['held','handled'])
  assert.equal(readdirSync(f.dir).filter(n=>n.startsWith('.view-')).length,1)
  f.open('open')
  await passed(holder)
})

test('nested captures and child checks reuse the slot their caller holds',limit,async t=>{
  const f=fixture(t)
  await passed(f.run(`
    import {spawn} from 'node:child_process'
    import {once} from 'node:events'
    await withViewBuild('.',()=>withViewBuild('.',async()=>{
      log('nested')
      const child=spawn(process.execPath,['--input-type=module','-e',\`
        import {appendFileSync} from 'node:fs'
        import {withViewBuild} from './tools/build.mjs'
        await withViewBuild('.',()=>withViewBuild('.',()=>appendFileSync('log','child\\\\n')))\`],{stdio:'inherit'})
      if((await once(child,'exit'))[0])throw Error('Child check failed')
    }))
    if(process.env.BROWSER_SLOT_HELD)throw Error('Marker outlived its slot')
    await withViewBuild('.',()=>log('again'))`))
  assert.deepEqual(f.log(),['nested','child','again'])
})

test('a child that outlives its parent takes a slot of its own',limit,async t=>{
  const f=fixture(t)
  await passed(f.run(`await withViewBuild('.',()=>log(process.env.BROWSER_SLOT_HELD))`))
  const [marker]=f.log(),stale={BROWSER_SLOT_HELD:marker}
  assert.ok(marker.endsWith(join('slots','0.sqlite')))
  // The parent has gone and nobody holds its slot, so the child must take it.
  const orphan=f.run(`await withViewBuild('.',async()=>{log('orphan');await until('open')})`,stale)
  await f.until(()=>f.log().includes('orphan'),'the orphan')
  // An unrelated check holds the slot now, so a second child has to queue.
  const late=f.run(`await withViewBuild('.',()=>log('late'))`,stale)
  await f.until(()=>waiting(late),'the late child')
  await sleep(1200)
  assert.ok(!f.log().includes('late'))
  f.open('open')
  await passed(orphan,late)
  assert.ok(f.log().includes('late'))
})

test('failed captures release their slot, and local play and staged views take none',limit,async t=>{
  const f=fixture(t)
  const failed=f.run(`await withViewBuild('.',()=>{throw Error('capture failed')}).catch(e=>log(e.message));await withViewBuild('.',()=>log('after'))`)
  await passed(failed)
  assert.deepEqual(f.log(),['capture failed','after'])
  const holder=f.run(`await withViewBuild('.',async()=>{log('held');await until('open')})`)
  await f.until(()=>f.log().includes('held'),'the holder')
  await passed(f.run(`import {withStagedViews} from './tools/build.mjs';await withStagedViews('public',()=>withViewBuild('.',()=>log('staged')))`))
  const play=spawn(process.execPath,['tools/play.mjs'],{cwd:f.dir,env:{...f.env,PORT:'0'},stdio:['ignore','pipe','inherit'],detached:true})
  f.children.push(Object.assign(play,{errors:''}))
  const [line]=await once(play.stdout,'data',{signal:AbortSignal.timeout(15000)})
  assert.match(line.toString(),/http:\/\/127\.0\.0\.1:\d+\//)
  const closed=once(play,'exit')
  play.kill();await closed
  f.open('open')
  await passed(holder)
})

test('an unusable pool never blocks a check, and a bad size is reported',limit,async t=>{
  const f=fixture(t)
  writeFileSync(join(f.dir,'file'),'')
  const open=f.run(`await withViewBuild('.',()=>log('ran'))`,{BROWSER_SLOT_DIR:join(f.dir,'file/slots')})
  await passed(open)
  assert.match(open.errors,/Running without a browser slot/)
  assert.deepEqual(f.log(),['ran'])
  for(const count of ['0','two','1.5']){
    const bad=await f.run(`await withViewBuild('.',()=>log('bad'))`,{BROWSER_SLOTS:count}).done
    assert.equal(bad.code,1)
    assert.match(bad.errors,/BROWSER_SLOTS must be a positive integer/)
  }
  assert.deepEqual(f.log(),['ran'])
})
