import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {spawn} from 'node:child_process'
import {readFileSync,utimesSync,writeFileSync,mkdtempSync,mkdirSync,rmSync,existsSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {SoundAssets} from '../src/things/sound-asset-pipeline/index.ts'
import thing from '../src/things/sound-asset-pipeline/thing.ts'
import {compile} from '../tools/things/sound-asset-pipeline/catalogue.mjs'
import {migration,core} from '../tools/things/sound-asset-pipeline/migration.mjs'
import {audit,folder,pack,verify,inventory,sources} from '../tools/things/sound-asset-pipeline/pack.mjs'
import {exercise} from '../tools/things/sound-asset-pipeline/qa.mjs'
import {epoch,fixture,seal,signal} from '../tools/things/sound-asset-pipeline/fixture.mjs'
import {sha} from '../tools/things/sound-asset-pipeline/rights.mjs'

const refs=readFileSync('REFERENCES.md','utf8')
const audio=signal()
const stage=({catalogue,files,proof})=>compile(catalogue,files,{fixture:true,proof,now:epoch})

test('one immutable delivery per file and both footstep sources, no invented approval',()=>{
  const a=audit()
  verify('public',a)
  assert.deepEqual(a.products,audit('public',{reverse:true}).products)
  assert.equal(a.manifest.status,'pending')
  assert.deepEqual(a.manifest.deliveries.map(d=>d.path),core)
  assert.deepEqual(a.manifest.deliveries.map(d=>[d.bytes,d.channels]),[[168812,1],[85220,1],[280844,1],[617444,2],[232748,1]])
  assert.deepEqual(a.rows.map(r=>r.creator),['Fantozzi','kentspublicdomain','mycompasstv','TRP','lastraindrop','Fantozzi'])
  assert.deepEqual(a.rows.at(-1).parties,['qubodup'])
  for(const row of a.rows)assert(row.url.includes('10338')||refs.includes(row.url))
  assert.equal(a.blocked.length,5)
  assert.throws(()=>audit('public',{view:false}),/promotion refused.*creek.*feet.*hall.*park.*road/)
  const ledger=migration(),files=inventory('public')
  assert.deepEqual(ledger.sources.map(s=>s.acquisition),Array(6).fill(null))
  for(const d of ledger.deliveries)assert.equal(a.reverse.get(d.digest)[0].path,d.path)
  for(const hash of Object.values(ledger.sources.at(-1).comparison.members))assert.equal(a.reverse.get(hash)[0].credits.length,2)
  ledger.sources[0].creator='replacement'
  assert.throws(()=>compile(ledger,files,{view:true}),/fs-325182.*evidence/)
  files.delete(core[0])
  assert.throws(()=>compile(migration(),files,{view:true}),/creek/)
})

test('bundled catalogue stays detached, readable offline and independent of playback',()=>{
  const ctrl=new AbortController(),sound={service:{}}
  let stop
  const {service}=thing.setup({get:key=>{assert.equal(key,'audio-system');return sound.service},
    sound,signal:ctrl.signal,onCleanup:fn=>{stop=fn}})
  assert(service instanceof SoundAssets)
  assert.equal(sound.assets,service)
  const a=audit(),c=service.credits(a.manifest.revision)
  assert.deepEqual(c,a.rows)
  c[0].creator='tamper'
  assert.deepEqual(service.credits(),a.rows)
  assert.deepEqual(service.credits('other'),[])
  assert(!service.lookup('feet',2).available)
  assert(!service.verifyRights('feet',2).approved)
  const lookup=service.lookup('feet',1)
  assert.equal(lookup.credits.length,2)
  lookup.deliveries[0].status='reviewed'
  assert(!service.verifyRights('feet').approved)
  assert(!service.verifyRights('unknown').approved)
  ctrl.abort();stop()
  assert.equal(sound.assets,undefined)
  assert(!service.lookup('feet').available)
  assert.deepEqual(service.credits(),[])
})

for(const version of ['CC-BY-4.0','CC-BY-3.0'])test('independent rejection, repair and UTC expiry '+version,async()=>{
  const result=await exercise(audio,version)
  assert(result.rejected.length>200)
  assert(result.restored)
  assert.equal(result.credits[0].title,'QA tone 2')
  assert(result.credits[0].licence.includes(version==='CC-BY-4.0'?'4.0 International':'3.0 Unported'))
})

test('reject alternate spellings, duplicates, invalid frames, unsigned review and fixture leakage',()=>{
  for(const path of ['../x.mp3','/x.mp3','assets/things/other/x.mp3','assets/things/sound-asset-pipeline/../x.mp3',
    'assets/things/sound-asset-pipeline/%2e/x.mp3','assets/things/sound-asset-pipeline//x.mp3']){
    const f=fixture(audio)
    f.catalogue.deliveries[0].path=path
    assert.throws(()=>stage(f),/qa-mix.*path/)
  }
  for(const change of [{revision:0},{revision:1.5},{rate:0},{trim:[1,1]},{loop:[0,48001]},{chunk:[0,0]},
    {status:'published'},{status:'pending'},{caption:''},{digest:'abc'},{dbtp:NaN},{changes:'hidden change'}]){
    const f=fixture(audio)
    Object.assign(f.catalogue.deliveries[0],change)
    assert.throws(()=>stage(f),/qa-mix/)
  }
  const f=fixture(audio)
  assert.throws(()=>compile(f.catalogue,f.files,{proof:f.proof,now:epoch,view:true}),/fixture isolation/)
  f.catalogue.deliveries.push(f.catalogue.deliveries[0])
  assert.throws(()=>stage(f),/duplicate path/)
  f.catalogue.deliveries.pop()
  f.catalogue.sources.push(f.catalogue.sources[1])
  assert.throws(()=>stage(f),/qa-zero.*source ID/)
})

test('transitive parents, removal, no implicit BY downgrade, no private session in output',()=>{
  const f=fixture(audio),[orig,zero,by]=f.catalogue.sources,[mix]=f.catalogue.deliveries
  mix.parents=[by.id]
  mix.spans=mix.spans.slice(-1)
  seal(mix)
  by.parents=[orig.id,zero.id]
  by.removal={decision:'private-id',reviewer:'privacy-reviewer',date:'2026-12-18',omit:['parties']}
  seal(by)
  const release=stage(f)
  assert.equal(release.rows.length,3)
  assert.doesNotMatch(JSON.stringify(release.products),/QA Eve|qa-log|private-id|privacy-reviewer/)
  zero.parents=[by.id]
  seal(zero)
  assert.throws(()=>stage(f),/cycle/)
  by.parents=[orig.id]
  seal(by)
  mix.parents=[zero.id]
  mix.spans[0].source=zero.id
  seal(mix)
  assert.throws(()=>stage(f),/qa-zero.*BY parent/)
})

test('all rendition paths keep their credit edges and reverse lookup',()=>{
  const f=fixture(audio),[mix]=f.catalogue.deliveries
  const path=mix.path.replace('mix','alternate')
  f.catalogue.deliveries.unshift(seal({...mix,path,revision:2}))
  f.files.set(path,audio.bytes)
  const r=stage(f)
  assert.equal(r.reverse.get(sha(audio.bytes)).length,2)
  assert.deepEqual(r.rows.map(c=>c.revision),[1,2,1,2,1,2])
  f.catalogue.deliveries.reverse()
  f.catalogue.sources.reverse()
  assert.deepEqual(stage(f).products,r.products)
})

test('private staging, stale compressed variants, section integrity and failure before promotion',async t=>{
  const root=mkdtempSync(join(tmpdir(),'sound-audit-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const copy=name=>{
    const dest=join(root,name)
    mkdirSync(dirname(dest),{recursive:true})
    copyFileSync(join('public',name),dest)
    writeFileSync(dest+'.br','old')
    writeFileSync(dest+'.gz','old')
  }
  for(const name of core)copy(name)
  for(const name of Object.keys(audit().products))copy(join(folder,name))
  const file=join(root,'assets/sources.txt')
  writeFileSync(file,refs)
  writeFileSync(file+'.gz','old')
  assert.throws(()=>pack(root),/promotion refused/)
  assert.equal(readFileSync(file,'utf8'),refs)
  const {promote}=await import('../tools/build.mjs')
  const live=join(root,'live')
  mkdirSync(live)
  writeFileSync(join(live,'current'),'prior')
  await assert.rejects(promote(live,stage=>{
    for(const name of [...core,...Object.keys(audit().products).map(k=>join(folder,k)),'assets/sources.txt']){
      mkdirSync(dirname(join(stage,name)),{recursive:true})
      copyFileSync(join(root,name),join(stage,name))
    }
    pack(stage)
  },()=>assert.fail('unreviewed build reached release certification')),/promotion refused/)
  assert.equal(readFileSync(join(live,'current'),'utf8'),'prior')
  const r=pack(root,true)
  assert.equal(readFileSync(file,'utf8'),sources(refs,r.credits))
  assert(!existsSync(file+'.gz'))
  for(const name of core)assert(!existsSync(join(root,name+'.br')))
  const txt=join(root,folder,'credits.txt')
  writeFileSync(txt,'orphan')
  assert.throws(()=>pack(root,true),/stale/)
  copy(join(folder,'credits.txt'))
  writeFileSync(join(root,'extra.ogg'),audio.bytes)
  assert.throws(()=>pack(root,true),/extra.ogg.*orphan/)
  rmSync(join(root,'extra.ogg'))
  rmSync(join(root,core[1]))
  assert.throws(()=>pack(root,true),/feet/)
})

test('revalidate by delivered digest even at equal size and timestamp',async t=>{
  const root=mkdtempSync(join(tmpdir(),'sound-http-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  const ended=once(server,'exit')
  try{
    const [line]=await Promise.race([once(server.stdout,'data'),ended.then(()=>{throw Error('Server exited')})])
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    for(const [file,mime] of [[core[0],'audio/mpeg'],['assets/clip.ogg','audio/ogg'],['assets/sources.txt','text/plain'],
      [folder+'/credits.json','application/json'],[folder+'/credits.txt','text/plain'],[folder+'/manifest.json','application/json']]){
      const path=join(root,file)
      mkdirSync(dirname(path),{recursive:true})
      const replace=value=>{writeFileSync(path,value);utimesSync(path,1,1)}
      replace('v1')
      const res=await fetch(base+file),tag=res.headers.get('etag')
      assert.equal(await res.text(),'v1')
      assert.equal(res.headers.get('content-type'),mime)
      assert.equal(res.headers.get('cache-control'),'no-cache')
      assert.equal(tag,'"'+sha('v1')+'"')
      const again=()=>fetch(base+file,{headers:{'if-none-match':tag}})
      assert.equal((await again()).status,304)
      replace('v2')
      const next=await again()
      assert.equal(await next.text(),'v2')
      assert.equal(next.headers.get('etag'),'"'+sha('v2')+'"')
    }
  }finally{server.kill();await ended}
})

test('a new review cannot substitute a model licence or omit performer and master grants',()=>{
  const f=fixture(audio),by=f.catalogue.sources[2]
  by.origin='offline-render'
  by.voice={language:'en-CA',accent:'QA',transformations:'none',performer:by.creator,inputRevision:'qa-r1',release:'qa-release',
    performance:true,render:true,distribution:true,consent:true,languageAllowed:true,accentAllowed:true,
    transformationsAllowed:true,originalRole:true,model:'QA',version:'1',synthesis:true}
  seal(by)
  assert.throws(()=>stage(f),/qa-by.*outputGrant/)
  by.voice.outputGrant=true
  seal(by)
  const grant=stage(f)
  assert.equal(grant.rows.length,3)
  by.clearance.master=false
  seal(by)
  assert.throws(()=>stage(f),/qa-by.*master/)
  by.clearance.master=true
  by.voice.performance=false
  seal(by)
  assert.throws(()=>stage(f),/qa-by.*performance/)
  by.origin='commission'
  seal(by)
  assert.throws(()=>stage(f),/qa-by.*composition/)
})

test('one canonical path per alias and revocation propagates through derivative parents',()=>{
  const f=fixture(audio),[mix]=f.catalogue.deliveries,[orig,zero,by]=f.catalogue.sources
  mix.aliases=['qa-alt']
  mix.parents=[by.id]
  mix.spans=mix.spans.slice(-1)
  seal(mix)
  by.parents=[orig.id,zero.id]
  seal(by)
  const before=stage(f)
  assert.deepEqual(before.manifest.deliveries[0].aliases,['qa-alt'])
  assert.equal(before.manifest.deliveries[0].expires,orig.expires)
  by.parties.push('later edit')
  assert.deepEqual(before.rows[0].parties,['QA Dee','QA Eve'])
  by.parties.pop()
  orig.status='withdrawn'
  seal(orig)
  assert.throws(()=>stage(f),/qa-original.*status/)
  orig.status='reviewed'
  seal(orig)
  assert.deepEqual(stage(f).products,before.products)
  mix.aliases.push('qa-alt')
  seal(mix)
  assert.throws(()=>stage(f),/qa-mix.*alias/)
})

import {Variations,sprite} from '../src/things/sound-asset-pipeline/variations.ts'
import {payload,validateFrames} from '../src/things/sound-asset-pipeline/core.ts'
import {boundaries,sine,variations} from '../tools/things/sound-asset-pipeline/analysis.mjs'
import {cut,dry,gain,listening,master,overlap,seams,validateSet} from '../tools/things/sound-asset-pipeline/master.mjs'
import {measure,passes,targets} from '../tools/things/sound-asset-pipeline/meter.mjs'

test('seven inclusive intervals, absolute and relative gates, repeat entire short takes, independent channel weights',()=>{
  assert.equal(Object.keys(boundaries().table).length,7)
  for(const [bus,target] of Object.entries(targets)){
    const result=master([sine()],bus,1)
    assert(Math.abs(result.meter.lufs-target)<.00001)
    assert(passes(bus,result.meter))
    assert(!passes(bus,{lufs:target,dbtp:NaN}))
  }
  for(const [ms,count] of [[99,5],[100,4],[400,1]])assert.equal(measure([sine(ms*48)]).copies,count)
  const mono=measure([sine()]),stereo=measure([sine(),sine()])
  assert(Math.abs(stereo.lufs-mono.lufs-10*Math.log10(2))<.000001)
  assert(Math.abs(mono.lufs+23.7)<.1)
  assert.throws(()=>measure([sine().fill(1e-8)]),/gate/)
  assert.throws(()=>measure([sine().fill(Infinity)]),/Nonfinite/)
  assert.throws(()=>dry([sine(),sine().map(x=>-x)],2),/Silence/)
  assert.throws(()=>dry([sine().fill(1)],1),/Clipped/)
  assert.throws(()=>dry([sine(),sine()],1),/channel/)
  assert(!passes('effects',{lufs:-24,dbtp:-1}))
})

test('integer half-open markers, release after the attack and the complementary stereo overlap',()=>{
  const one=[Float32Array.of(.25)]
  assert.deepEqual(cut(one,0,1),one)
  assert.throws(()=>cut(one,0,1,{release:true}),/release/)
  for(const [start,end] of [[0,0],[-1,1],[.2,1],[0,2],[0,Infinity]])
    assert.throws(()=>cut(one,start,end),/profile/)
  const c=new Float32Array(500).fill(.1)
  const [tail]=cut([c],4,470,{attack:260,release:true})
  assert.equal(tail[260],c[0])
  assert.equal(tail.at(-1),0)
  assert.throws(()=>validateFrames({trimmed:100,trim:[0,100],decoded:100,channels:1},100,1,44100))
  const a=new Float32Array(4800)
  a.fill(1,0,2400)
  const [x,y]=overlap([a,a.map(v=>1-v)])
  assert.equal(x.length,2400)
  for(const i of [0,1199,1200,2399]){
    assert(Math.abs(x[i]-i/2399)<1e-7)
    assert(Math.abs(x[i]+y[i]-1)<1e-7)
  }
  assert.throws(()=>overlap([a.subarray(1)]),/overlap/)
  assert.equal(seams(one)[0].limit,.001)
  const rank=new Float32Array(1001)
  rank[1000]=1
  assert.equal(seams([rank])[0].limit,.001)
  assert(!seams([rank])[0].pass)
  assert(!listening(undefined,sha('sample')))
  assert(!listening({reviewer:'qa',speed:1,solo:'pass',neighbour:'pass',date:'2026-12-20',digest:sha('other')},sha('sample')))
})

test('performance identity, aliases and source spans survive gain and pitch changes',()=>{
  assert(variations().eight.pass)
  const takes=Array.from({length:4},(_,i)=>({id:String(i),performance:'t'+i,source:'qa',range:[i*48000,(i+1)*48000],
    pcm:master([sine(48000,500+50*i)],'effects',1).pcm}))
  for(const change of [{alias:'copy'},{range:takes[0].range},{performance:'t0'},{pcm:gain(takes[0].pcm,-6.020599913279624)}])
    assert.throws(()=>validateSet('effects',[...takes.slice(0,3),{...takes[3],...change}]),/Duplicate/)
})

test('one cursor across sides with seeded rotation, separate materials and session teardown',()=>{
  for(const soft of [false,true])for(const side of [0,1])for(const seed of [0,1,2,3]){
    const bank=new Variations(),set=sprite(soft,true)
    const slots=side?[3,0,4,1,5,2]:[0,3,1,4,2,5]
    for(let i=0;i<12;i++){
      const event={owner:'player',key:String(i)}
      const selected=bank.select(set,'player',event,i?0:seed,i?1-side:side)
      assert.equal(selected.slot,slots[(i+2*seed)%6]+(soft?6:0))
      const start={...event,phase:'start',sequence:i+1,gain:.2,active:true}
      assert(bank.observe(start))
      assert(!bank.observe(start))
      assert(!bank.cancel(event))
      assert.equal(bank.select(set,'player',event),selected)
    }
    bank.clear()
    assert.equal(bank.select(set,'player',{owner:'player',key:'next'}).slot,soft?6:0)
  }
})

test('a competing, silent, wrong-route, missing or cancelled attack consumes no take',()=>{
  const bank=new Variations()
  const set={id:'effects',revision:1,ready:['d','b','c','a'].map(id=>({id})),missing:[]}
  const a={owner:'test',key:'a'},b={owner:'test',key:'b'}
  assert.equal(bank.select(set,'p',a,0xffffffff).id,'d')
  assert.equal(bank.select(set,'p',b),undefined)
  const start={...a,phase:'start',gain:1,active:true,sequence:1}
  for(const change of [{owner:'x'},{key:'b'},{phase:'update'},{gain:0},{active:false},{sequence:0}])
    assert(!bank.observe({...start,...change}))
  assert(bank.cancel(a))
  assert(!bank.observe(start))
  assert.equal(bank.select({...set,missing:[set.ready[3]],ready:set.ready.slice(0,3)},'p',b),undefined)
  assert.equal(bank.select(set,'p',b).id,'a')
  assert(bank.observe({...start,...b}))
  assert(!bank.admit(b,2))
  assert.equal(bank.select(set,'p',a).id,'b')
  assert.equal(bank.select(set,'different',{owner:'test',key:'c'}).id,'a')
  assert.equal(bank.select({...set,revision:2},'p',{owner:'test',key:'d'}).id,'a')
})

test('incremental body limits and byte verification precede offline decode',async t=>{
  const bytes=Buffer.from([1,2,3]),d={bytes:3,digest:sha(bytes),path:'qa'}
  const signal=new AbortController().signal
  let body
  t.mock.method(globalThis,'fetch',async()=>new Response(body))
  for(const [data,issue] of [[[1,2],/Short/],[[3,2,1],/Integrity/],[[1,2,3,4],/Excess/]]){
    body=Uint8Array.from(data)
    await assert.rejects(payload(d,signal,()=>{}),issue)
  }
  body=bytes
  assert.deepEqual(Buffer.from(await payload(d,signal,()=>{})),bytes)
})

import {CodecError,rendition} from '../src/things/sound-asset-pipeline/core.ts'
import {verifyMastering,verifyGroups} from '../tools/things/sound-asset-pipeline/approval.mjs'

test('two-argument mixer identity, smallest approved rendition first, one compatible retry only',async()=>{
  const controller=new AbortController(),signal=controller.signal
  const assets=new SoundAssets(signal)
  assert.equal(assets.loader('feet',1),assets.loader('feet',1))
  assert.equal(assets.loader('feet',1).length,2)
  await assert.rejects(assets.loader('feet',1)({},signal),/Unavailable/)
  const a={assetId:'example',revision:1,status:'reviewed',channels:1,trimmed:96000,path:'a.mp3',bytes:100}
  const b={...a,path:'b.ogg',bytes:90},log=[]
  const decode=async d=>{log.push(d.path);if(d===b)throw new CodecError();return d.path}
  assert.equal(await rendition([a,b],signal,decode),'a.mp3')
  assert.deepEqual(log,['b.ogg','a.mp3'])
  assert.equal(await rendition([{...b,bytes:100},a],signal,decode),'a.mp3')
  for(const change of [{revision:2},{status:'pending'},{trimmed:95999},{assetId:'other'}])
    await assert.rejects(rendition([a,{...b,...change}],signal,decode),/alternative/)
  let count=0
  await assert.rejects(rendition([a,b],signal,()=>{count++;throw Error('integrity')}),/integrity/)
  assert.equal(count,1)
  await assert.rejects(rendition([a,b],signal,()=>{controller.abort();throw new CodecError()}),{name:'AbortError'})
})

test('reject a checklist without linked master evidence, reject set cardinality and outlier takes',()=>{
  const row=fixture(audio).catalogue.deliveries[0]
  assert.throws(()=>verifyMastering(row),/mastering linkage/)
  const takes=Array.from({length:4},(_,i)=>({id:String(i),frames:48000,lufs:-24,dbtp:-3}))
  const group=takes.map(({id})=>({...row,set:'paving',take:id,spans:[{source:'qa',range:[Number(id),Number(id)+1]}],
    mastering:{performance:'raw-'+id,pcm:sha(id),variation:{set:{lufs:-24,dbtp:-2},takes}}}))
  verifyGroups(group)
  assert.throws(()=>verifyGroups(group.slice(0,3)),/4 to 8/)
  takes[0].lufs=-27.01
  assert.throws(()=>verifyGroups(group),/variation levels/)
  takes[0].lufs=-27
  verifyGroups(group)
  group[0].mastering.performance=group[1].mastering.performance
  assert.throws(()=>verifyGroups(group),/duplicate performance/)
})

test('a late offline decode keeps its reservation and cannot publish into the replacement',async t=>{
  const {CoreLoads}=await import('../src/things/sound-asset-pipeline/core.ts')
  const loads=new CoreLoads(),data=Buffer.from('fixture')
  const d={path:'isolated.mp3',digest:sha(data),bytes:data.length,channels:2,decoded:3000000,trim:[0,3000000],trimmed:3000000}
  const buffer={numberOfChannels:2,length:3000000,sampleRate:48000}
  const old=new AbortController(),fresh=new AbortController()
  const begin=controller=>loads.load(d,controller.signal,()=>controller.signal.throwIfAborted())
  t.mock.method(globalThis,'fetch',async()=>new Response(data))
  let finish,started,count=0
  const ready=new Promise(resolve=>started=resolve)
  const previous=globalThis.OfflineAudioContext
  globalThis.OfflineAudioContext=class{
    decodeAudioData(){
      if(count++)return Promise.resolve(buffer)
      return new Promise(resolve=>{finish=()=>resolve(buffer);started()})
    }
  }
  t.after(()=>{if(previous)globalThis.OfflineAudioContext=previous;else delete globalThis.OfflineAudioContext})
  const stale=begin(old)
  await ready
  old.abort()
  assert.equal(loads.stats().reserved,24000000)
  const retry=begin(fresh)
  const limit=performance.now()+2000
  while(loads.stats().decodes<2&&performance.now()<limit)await new Promise(resolve=>setImmediate(resolve))
  assert.equal(loads.stats().decodes,2)
  assert.equal(count,1)
  finish()
  await assert.rejects(stale,{name:'AbortError'})
  assert.equal(await retry,buffer)
  assert.equal(loads.stats().resident,24000000)
  fresh.abort()
  const stats=loads.stats()
  assert.deepEqual([stats.resident,stats.encoded,stats.reserved,stats.decodes,stats.fetches],[0,0,0,0,0])
  assert.equal(stats.maxPCM,24000000)
})
