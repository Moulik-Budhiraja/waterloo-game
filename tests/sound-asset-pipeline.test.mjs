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
import {judged,production} from '../tools/things/sound-asset-pipeline/production.mjs'
import {audit,folder,pack,verify,inventory,sources} from '../tools/things/sound-asset-pipeline/pack.mjs'
import {exercise} from '../tools/things/sound-asset-pipeline/qa.mjs'
import {epoch,fixture,seal,signal} from '../tools/things/sound-asset-pipeline/fixture.mjs'
import {sha} from '../tools/things/sound-asset-pipeline/rights.mjs'

const refs=readFileSync('REFERENCES.md','utf8')
const audio=signal(),press='assets/things/metalworking-station/drill.mp3'
const stage=({catalogue,files,proof})=>compile(catalogue,files,{fixture:true,proof,now:epoch})

test('one immutable delivery per file and both footstep sources, no invented approval',()=>{
  const a=audit()
  verify('public',a)
  assert.deepEqual(a.products,audit('public',{reverse:true}).products)
  assert.equal(a.manifest.status,'pending')
  assert.deepEqual(a.manifest.deliveries.map(d=>d.path).sort(),[...core,press])
  const live=a.manifest.deliveries.filter(d=>d.path!==press),credited=a.rows.filter(r=>r.path!==press)
  assert.deepEqual(live.map(d=>[d.status,d.bytes,d.channels]),
    [[168812,1],[85220,1],[280844,1],[617444,2],[232748,1]].map(size=>['pending',...size]))
  assert.deepEqual(credited.map(r=>r.creator),['Fantozzi','kentspublicdomain','mycompasstv','TRP','lastraindrop','Fantozzi'])
  assert.deepEqual(a.rows.at(-1).parties,['qubodup'])
  for(const row of a.rows)assert(row.url.includes('10338')||refs.includes(row.url))
  assert.equal(a.blocked.length,5)
  assert.deepEqual(audit('public',{view:false}).products,a.products)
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

test('a reviewed recording plays beside the five pending ones, with its own credit, until it is withdrawn',()=>{
  const service=new SoundAssets(new AbortController().signal),{catalogue,proof}=production()
  const id='pse-drill-press',found=service.lookup(id,1)
  assert.deepEqual(service.verifyRights(id,1),{approved:true,reason:'reviewed'})
  for(const d of migration().deliveries)assert.deepEqual(service.verifyRights(d.assetId),{approved:false,reason:'pending review'})
  assert.deepEqual(found.credits.map(c=>[c.creator,c.licence]),[['Work With Sounds / Werstas','CC BY 4.0 International']])
  assert(refs.includes(found.credits[0].url)&&refs.includes(found.credits[0].uri))
  service.withdraw(found.deliveries[0].sources[0],'owner request')
  assert.deepEqual(service.verifyRights(id,1),{approved:false,reason:'owner request'})
  const files=inventory('public'),build=bank=>compile(bank,files,{proof})
  assert.equal(build(catalogue).manifest.revision,audit().manifest.revision)
  // Neither an edited record nor any bank other than the pinned one is released.
  const changed=structuredClone(catalogue),extra=changed.deliveries.find(d=>d.assetId===id)
  extra.changes+=' Again.'
  assert.throws(()=>build(changed),/pse-drill-press.*reviewed delivery/)
  files.delete(press)
  assert.throws(()=>compile(migration(),files),/Production promotion refused/)
})

test('a fixed clock judges the shipped bank on the day of its latest review, never earlier',()=>{
  const latest=Date.parse(production().catalogue.sources.map(s=>s.reviewed??'').sort().at(-1))
  assert(epoch<latest)
  assert.throws(()=>audit('public',{now:epoch}),/review/)
  assert.equal(judged(epoch),latest)
  assert.equal(audit('public',{now:judged(epoch)}).blocked.length,5)
  // A later clock, or today's, is left alone.
  assert.equal(judged(latest+1),latest+1)
  assert.equal(judged(undefined),undefined)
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
  for(const name of [...core,press])copy(name)
  for(const name of Object.keys(audit().products))copy(join(folder,name))
  const file=join(root,'assets/sources.txt')
  writeFileSync(file,refs)
  writeFileSync(file+'.gz','old')
  const changed=join(root,core[0])
  writeFileSync(changed,Buffer.alloc(readFileSync(changed).length))
  assert.throws(()=>pack(root),/creek.*SHA-256/)
  assert.equal(readFileSync(file,'utf8'),refs)
  const {promote}=await import('../tools/build.mjs')
  const live=join(root,'live')
  mkdirSync(live)
  writeFileSync(join(live,'current'),'prior')
  await assert.rejects(promote(live,stage=>{
    for(const name of [...core,press,...Object.keys(audit().products).map(k=>join(folder,k)),'assets/sources.txt']){
      mkdirSync(dirname(join(stage,name)),{recursive:true})
      copyFileSync(join(root,name),join(stage,name))
    }
    pack(stage)
  },()=>assert.fail('changed recording reached release certification')),/creek.*SHA-256/)
  assert.equal(readFileSync(join(live,'current'),'utf8'),'prior')
  copy(core[0])
  const r=pack(root)
  assert.equal(r.manifest.status,'pending')
  assert.deepEqual(r.products,pack(root,true).products)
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

import {ScopeIndex,chunkFrames,emitterAreas,resolveScopes,roomScope} from '../src/things/sound-asset-pipeline/scopes.ts'
import {Leases} from '../src/things/sound-asset-pipeline/leases.ts'
import {Residency} from '../src/things/sound-asset-pipeline/residency.ts'
import {coverage} from '../tools/things/sound-asset-pipeline/coverage.mjs'

const qaRow=(assetId,area='0_0',extra={})=>{
  const data=Buffer.from(assetId)
  return {assetId,revision:1,areas:[area],conditions:['all'],owner:'qa',bus:'effects',
    bytes:data.length,path:assetId+'.mp3',digest:sha(data),channels:1,decoded:48000,trimmed:48000,
    chunk:[0,48000],trim:[0,48000],status:'reviewed',lufs:-24,loop:null,...extra}
}
function isolated(t,rows){
  const host=new AbortController(),notices=[],requests=[],withdrawals=[]
  const index=new ScopeIndex(['-1_0','0_0','1_0'],rows)
  const leases=new Leases(host.signal,index,()=>{},(d,reason)=>withdrawals.push([d.assetId,reason]))
  leases.subscribe(e=>notices.push([e.event,e.assetId]))
  const resident=new Residency(leases,host.signal)
  const old=globalThis.OfflineAudioContext
  globalThis.OfflineAudioContext=class {
    async decodeAudioData(data){
      const row=rows.find(d=>d.digest===sha(Buffer.from(data)))
      return {numberOfChannels:row.channels,length:row.decoded,sampleRate:48000}
    }
  }
  t.mock.method(globalThis,'fetch',async path=>{
    const d=rows.find(d=>'/'+d.path===path)
    requests.push(d.assetId)
    return new Response(Buffer.from(d.body??d.assetId))
  })
  t.after(()=>{host.abort();if(old)globalThis.OfflineAudioContext=old;else delete globalThis.OfflineAudioContext})
  const idle=async()=>{
    for(let i=0;i<500;i++){
      await new Promise(resolve=>setImmediate(resolve))
      if(!leases.store.stats().jobs)return
    }
    assert.fail('jobs did not drain')
  }
  return {host,leases,resident,requests,notices,withdrawals,idle}
}
const area=(owner,scope='0_0',extra={})=>({owner,scope,generation:1,revision:1,...extra})

test('all entrances and production files indexed separately from absent consumers',()=>{
  const result=coverage('public',audit().manifest.deliveries)
  assert.equal(result.core.length,5)
  assert(result.empty>=141)
  assert.equal(result.consumers.length,33)
  assert.equal(result.cities.Waterloo.entrances+result.cities.Kitchener.entrances,4753+result.cities.Waterloo.added+result.cities.Kitchener.added)
})

test('closed edge and corner, safe keys, fixed-radius intersection and room identity',()=>{
  for(const x of [Infinity,-Infinity,NaN,Number.MAX_VALUE])assert.throws(()=>resolveScopes(x,0))
  for(const [x,k] of [[-256.001,-2],[-256,-1],[-.001,-1],[0,0],[255.999,0],[256,1]])
    assert.equal(resolveScopes(x,128).current,k+'_0')
  assert.deepEqual(resolveScopes(0,0).neighbours,['-1_0','0_-1','-1_-1'])
  assert.deepEqual(resolveScopes(32,32).neighbours,resolveScopes(0,0).neighbours)
  assert.deepEqual(resolveScopes(32.001,223.999).neighbours,[])
  assert.deepEqual(resolveScopes(224,128).neighbours,['1_0'])
  assert.deepEqual(emitterAreas(0,0,2),['-1_-1','-1_0','0_-1','0_0'])
  assert.equal(roomScope('-1_0','LIB',2),'-1_0:LIB:2')
  for(const k of ['-0_0','0_0::','0_0:LIB:4.4','programme:','UI',''])
    assert.throws(()=>new ScopeIndex([],[qaRow('clip',k)]),/Unindexed/)
})

test('bounded ordered continuation pages, no duplicate scope entries or inactive revisions',()=>{
  const rows=Array.from({length:400},(_,i)=>qaRow('a'+String(i).padStart(3,'0')+'x'.repeat(1000),'0_0',{areas:['0_0','0_0']}))
  const index=new ScopeIndex([],rows.concat({...rows[0],areas:['1_0'],revision:2}))
  const ids=[...index.assets('0_0')]
  assert.equal(ids.length,399)
  assert.deepEqual(ids,rows.slice(1).map(d=>d.assetId))
  assert.equal(index.pages,4)
  for(let offset=0;offset!==null;){
    const page=index.page('0_0',offset)
    assert(Buffer.byteLength(JSON.stringify(page))<=65536)
    offset=page.next
  }
  index.retain([])
  assert.equal(index.pages,0)
})

test('new references acquired before same-tick unpin, no scans or reacquisition on unchanged poses',async t=>{
  const f=isolated(t,[qaRow('shared','0_0',{areas:['0_0','1_0']}),qaRow('next','1_0',{conditions:['likely']}),
    qaRow('room','1_0:LIB:2'),qaRow('ui','ui:controls')])
  f.resident.owners(['0_0','0_0'])
  f.resident.update(224,128)
  await f.idle()
  f.resident.owners([])
  assert.deepEqual(f.requests,['shared','next'])
  assert.equal(f.leases.store.stats().pins,1)
  f.resident.update(256,128,'LIB',2)
  await f.idle()
  assert.deepEqual(f.requests,['shared','next','room'])
  assert.equal(f.leases.store.stats().pins,3)
  for(let i=0;i<100;i++)assert.equal(f.resident.update(257,128,'LIB',2),false)
  f.resident.owners(['ui:controls'])
  f.resident.update(257,128,'LIB',2)
  await f.idle()
  assert.equal(f.requests.at(-1),'ui')
  f.resident.travel(true)
  assert(!f.resident.update(700,0))
  f.resident.travel(false)
  f.resident.update(700,0)
  await f.idle()
  assert.equal(f.leases.store.stats().pins,1)
  f.host.abort()
  assert.equal(f.leases.store.stats().resident,0)
})

test('shared token promise, only last cancellation aborts, wrong voice timing fails before fetch',async t=>{
  const timing={digest:'a'.repeat(64),frames:48000}
  const f=isolated(t,[qaRow('voice','programme:qa',{timing,bus:'speech'})])
  const token=area('a','programme:qa',{timing})
  await assert.rejects(f.leases.prepare('voice',{...token,timing:{...timing,digest:'b'.repeat(64)}}),/timeline/)
  await assert.rejects(f.leases.prepare('voice',{...token,offset:48000}),/timeline/)
  assert.equal(f.requests.length,0)
  const a=f.leases.prepare('voice',token),ctrl=new AbortController()
  assert.equal(f.leases.prepare('voice',token),a)
  const other=f.leases.prepare('voice',{...token},ctrl.signal)
  ctrl.abort()
  await assert.rejects(other)
  const loaded=await a
  assert.equal(f.requests.length,1)
  assert.equal(loaded.frames,48000)
  loaded.dispose();loaded.dispose()
  await assert.rejects(f.leases.prepare('voice',token),/unavailable/)
  assert.equal(f.leases.store.stats().voice,0)
})

test('192001 frames use an exclusive one-frame tail, holes and inconsistent renditions reject',async t=>{
  const head=qaRow('first','0_0',{trimmed:chunkFrames,decoded:chunkFrames,trim:[0,chunkFrames],chunk:[0,chunkFrames]})
  const tail={...head,trimmed:1,decoded:1,trim:[0,1],chunk:[chunkFrames,chunkFrames+1],
    path:'second.mp3',digest:sha('other'),body:'other',bytes:5}
  assert.throws(()=>new ScopeIndex([],[tail]),/Missing/)
  assert.throws(()=>new ScopeIndex([],[head,{...tail,bus:'music'}]),/Inconsistent/)
  const f=isolated(t,[head,tail])
  const lease=await f.leases.prepare('first',area('01','0_0',{offset:191999}))
  assert.equal(lease.first.index,0)
  assert.equal(lease.frames,192001)
  const final=await lease.chunk(1)
  assert.equal(final.buffer.length,1)
  assert.equal(final.first,192000)
  final.release()
  assert.throws(()=>final.buffer,/released/)
  await assert.rejects(lease.chunk(2),/chunk/)
  lease.dispose()
})


test('staged likely destination is shared on arrival and dropped on rollback',async t=>{
  const f=isolated(t,[qaRow('origin'),qaRow('there','3_0',{conditions:['likely']}),qaRow('other','3_0')])
  f.resident.update(128,128)
  f.resident.travel(true,{x:900,z:128})
  await f.idle()
  assert.deepEqual(f.requests,['origin','there'])
  assert.equal(f.leases.store.stats().pins,1)
  f.resident.travel(false)
  f.resident.update(128,128)
  f.resident.finishTravel()
  await f.idle()
  assert.equal(f.leases.store.stats().resident,192000)
  f.resident.travel(true,{x:900,z:128})
  await f.idle()
  f.resident.travel(false)
  f.resident.update(900,128)
  f.resident.finishTravel()
  await f.idle()
  assert.deepEqual(f.requests,['origin','there','there','other'])
  assert.equal(f.leases.store.stats().pins,2)
})

test('one failed speculative budget, no tight retries, fresh demand works, integrity cannot fall back',async t=>{
  const row=qaRow('large','1_0',{conditions:['likely'],bytes:512001})
  const other=qaRow('altered','0_0',{digest:sha('another')})
  const alternate={...other,path:'another.ogg',bytes:10}
  const f=isolated(t,[row,other,alternate])
  f.resident.update(224,128)
  await f.idle()
  assert.equal(f.notices.filter(e=>e[0]==='failed').length,2)
  assert.equal(f.withdrawals.length,1)
  assert.match(f.withdrawals[0][1],/Integrity/)
  assert.deepEqual(f.requests,['altered'])
  f.resident.update(225,128)
  await f.idle()
  assert.deepEqual(f.requests,['altered'])
  f.resident.update(400,128)
  await f.idle()
  assert.deepEqual(f.requests,['altered','large'])
  assert.equal(f.leases.store.stats().encoded,0)
})

test('optional admissions rank simultaneous work and release all pending and retained bytes on teardown',async t=>{
  const rows=['z','a','b','p','c','e'].map(id=>qaRow(id))
  const f=isolated(t,rows)
  const clips=await Promise.all(rows.map(d=>f.leases.prepare(d.assetId,
    area(d.assetId,'0_0',{priority:d.assetId==='p'?10:0}))))
  assert.deepEqual(f.requests,['p','a','b','c','e','z'])
  const stats=f.leases.store.stats()
  assert.equal(stats.pins,6)
  assert(stats.maxFetch<=4&&stats.maxDecode<=2&&stats.maxEncoded<=6000000)
  for(const c of clips)c.dispose()
  assert.equal(f.leases.store.stats().local,0)
})

test('optional decoder keeps a cancelled reservation until settlement and cannot evict a retry',async t=>{
  const f=isolated(t,[qaRow('busy')])
  const token=area('a')
  let finish
  const old=globalThis.OfflineAudioContext
  globalThis.OfflineAudioContext=class {
    async decodeAudioData(){
      return new Promise(done=>{finish=()=>done({numberOfChannels:1,length:48000,sampleRate:48000})})
    }
  }
  const previous=f.leases.prepare('busy',token)
  while(!finish)await new Promise(resolve=>setImmediate(resolve))
  f.leases.release('busy',token)
  await assert.rejects(previous)
  assert.equal(f.leases.store.stats().reserved,192000)
  globalThis.OfflineAudioContext=old
  const live=await f.leases.prepare('busy',area('b'))
  assert.equal(f.leases.store.stats().local,384000)
  finish();await f.idle()
  assert.equal(f.leases.store.stats().local,192000)
  assert.equal(live.buffer.length,48000)
  live.dispose()
  assert.equal(f.leases.store.stats().local,0)
})

test('review seals do not excuse an unindexed path, a voice without timing or a stale catalogue token',async t=>{
  for(const edit of [{areas:['bad']},{bus:'speech',category:'speech'},{chunk:[1,48001]}]){
    const input=fixture(audio)
    seal(Object.assign(input.catalogue.deliveries[0],edit))
    assert.throws(()=>stage(input),/Unindexed|Inconsistent|Invalid chunk/)
  }
  const f=isolated(t,[qaRow('a')])
  await assert.rejects(f.leases.prepare('a',area('01','0_0',{revision:2})),/unavailable/)
  const token=area('a')
  const lease=await f.leases.prepare('a',token)
  f.leases.withdraw('a','disputed')
  assert.throws(()=>lease.check(),/released/)
  assert.equal(f.leases.store.stats().pins,1)
  f.host.abort()
  assert.equal(f.leases.store.stats().pins,0)
})


import {programme} from '../src/things/sound-asset-pipeline/programme.ts'

test('programme schedules an absolute wrap, holds two chunks and cancels its successor once',async t=>{
  const tracks=[0,1,2].map(i=>{
    const body='clip'+i
    return qaRow('music','programme:station',{body,bytes:body.length,digest:sha(body),path:body+'.mp3',decoded:chunkFrames,
      trimmed:chunkFrames,chunk:[i*chunkFrames,(i+1)*chunkFrames],trim:[0,chunkFrames]})
  })
  const f=isolated(t,tracks)
  const lease=await f.leases.prepare('music',area('a','programme:station',{offset:432000}))
  const calls=[],stops=[],nodes=[],ends=[]
  const ctx={currentTime:3,createBufferSource(){
    const node={connect(){},disconnect(){},start:(...point)=>calls.push(point),stop:()=>stops.push(1)}
    nodes.push(node)
    return node
  }}
  const source=await programme(lease,{wrap:true,onEnd:(...event)=>ends.push(event)})
  assert.equal(f.leases.store.stats().pins,2)
  const playing=source.instrument(ctx,{},3,9)
  assert.deepEqual(calls,[[3,1],[6,0]])
  ctx.currentTime=6.003
  nodes[0].onended()
  await f.idle()
  assert.deepEqual(calls[2],[10,0])
  assert.equal(f.leases.store.stats().pins,2)
  ctx.currentTime=7
  playing.stop();playing.stop();await playing.ended
  assert.deepEqual(ends,[['interrupted',624000]])
  assert.equal(stops.length,2)
  assert.equal(f.leases.store.stats().pins,0)
  lease.dispose()
})

test('speculative PCM is evicted by age, active audio survives until its final disconnect',async t=>{
  const rows=Array.from({length:21},(_,i)=>qaRow('item'+i,'1_0',{trimmed:chunkFrames,channels:2,decoded:chunkFrames,
    trim:[0,chunkFrames],chunk:[0,chunkFrames]}))
  const f=isolated(t,rows)
  const held=[]
  for(let i=0;i<20;i++)held.push(await f.leases.prepare('item'+i,area('owner'+i,'1_0'),undefined,i<2?()=>{}:undefined))
  const promoted=await f.leases.prepare('item0',area('demand','1_0'))
  const more=await f.leases.prepare('item20',area('demand','1_0'))
  assert.equal(promoted.buffer,held[0].buffer)
  assert.equal(more.frames,chunkFrames)
  assert.throws(()=>held[1].buffer,/released/)
  assert.equal(f.leases.store.stats().local,30720000)
  f.host.abort()
  assert.equal(f.leases.store.stats().resident,0)
})


test('15 second foreground deadline includes the alternate codec, and a fresh demand can recover',async t=>{
  const rows=[qaRow('clip'),qaRow('clip','0_0',{path:'clip.ogg',body:'opus!',digest:sha('opus!'),bytes:5})]
  const f=isolated(t,rows)
  const first=globalThis.OfflineAudioContext
  let rejectFirst,rejectSecond
  globalThis.OfflineAudioContext=class {
    decodeAudioData(){
      return new Promise((resolve,reject)=>{
        if(!rejectFirst)rejectFirst=reject
        else rejectSecond=reject
      })
    }
  }
  t.mock.timers.enable({apis:['setTimeout']})
  const trial=f.leases.prepare('clip',area('first'))
  while(!rejectFirst)await new Promise(resolve=>setImmediate(resolve))
  t.mock.timers.tick(14999)
  rejectFirst(Error('unsupported'))
  while(!rejectSecond)await new Promise(resolve=>setImmediate(resolve))
  t.mock.timers.tick(1)
  await assert.rejects(trial,e=>e.code==='timeout')
  assert.equal(f.leases.store.stats().reserved,192000)
  rejectSecond(Error('late'))
  await f.idle()
  t.mock.timers.reset()
  globalThis.OfflineAudioContext=first
  const retry=await f.leases.prepare('clip',area('second'))
  assert.equal(retry.frames,48000)
  assert.equal(f.leases.store.stats().wire,13)
  retry.dispose()
})

