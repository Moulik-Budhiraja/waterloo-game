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
