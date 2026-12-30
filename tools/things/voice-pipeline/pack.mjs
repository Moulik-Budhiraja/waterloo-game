import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {sha,json} from '../sound-asset-pipeline/rights.mjs'
import {measure,levels,passes,concat} from '../sound-asset-pipeline/meter.mjs'
import {encode,interleave} from '../sound-asset-pipeline/codecs.mjs'
import {validateSet,verify,align,takeGroup} from '../../../src/things/voice-pipeline/library.ts'
import {ScopeIndex} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {Leases} from '../../../src/things/sound-asset-pipeline/leases.ts'
import {score,render,readings,arrival,profiles} from './score.mjs'

// The rehearsal licence covers only these original equations and scripts.
// It never asserts performer consent, a human review or a shipping approval.
const rights={purpose:'reference',author:'Waterloo Walk · original project score',performer:'WW formants 1',
  source:'tools/things/voice-pipeline/score.mjs',release:'ww-formants-rehearsal-1',licence:'project',
  terms:'Original project code and output for Waterloo Walk. May edit, synchronize, render and redistribute worldwide in commercial and noncommercial project derivatives. No voice cloning or third-party inputs.',
  use:['Waterloo Walk','edit','sync','redistribute','commercial','synthesis'],expires:'perpetual',
  reviewDate:'2026-12-20',input:sha(readFileSync(new URL('./score.mjs',import.meta.url))),revoked:false,
  synthesis:{model:'WW formants',version:'1'},language:'en',accent:'local',
  review:{words:'authored score / exact catalogue comparison',timing:'render sample ledger / decode length',accent:'unverified'}}
const folder='assets/things/voice-pipeline'
export async function rehearsal(out,devices=false,city=false){
  const takes=[],deliveries=[],credits=[],sets={},meters=[]
  mkdirSync(join(out,folder),{recursive:true})
  const extra=devices?['station','gap','fr',...city?['pt',...Object.keys(profiles).map(k=>'en-'+k)]:[]]:[]
  for(const id of [...Object.keys(readings),...extra]){
    const single=extra.includes(id),accent=id.startsWith('en-')?id.slice(3):'local'
    const rows=(single?[0]:[0,1,2,3]).map(i=>{
      const marks=accent!=='local'?score('hello',0,accent):single?arrival(id):score(id,i)
      return {id:String(i),marks,pcm:[render(marks,i)]}
    })
    const gain=10**(levels('speech',rows).correction/20),decoded=[]
    for(const row of rows){
      const {marks,pcm:[raw]}=row
      const pcm=raw.map(x=>x*gain),asset='qa-nora-'+id+'-'+row.id
      const timing=sha(JSON.stringify(marks)),parts=[],digests=[]
      const {line,language}=marks.phrases[0],original=marks.phrases.map(p=>p.original).join(' ')
      writeFileSync(join(out,asset+'.json'),JSON.stringify(marks))
      for(let first=0;first<pcm.length;first+=192000){
        const block=pcm.slice(first,first+192000),frames=block.length
        const path=folder+'/'+asset+'-'+first+'.mp3'
        const file=encode(out,[block],'mp3'),{bytes,recipe,physical}=file
        assert.equal(file.pcm[0].length,frames)
        assert.equal(recipe.digest,encode(out,[block],'mp3').recipe.digest)
        const meter=measure(file.pcm)
        assert(passes('speech',meter,3),path+' '+JSON.stringify(meter))
        parts.push(file.pcm)
        digests.push(recipe.digest)
        writeFileSync(join(out,path),bytes)
        meters.push({path,physical,recipe,gain,master:measure([block]),ffmpeg:meter})
        deliveries.push({assetId:asset,owner:'voice-pipeline',revision:1,path,bus:'speech',kind:'point',
          category:'speech',conditions:[],areas:['portable:lester'],set:id,take:row.id,caption:line.key,channels:1,
          rate:48000,bytes:bytes.length,digest:recipe.digest,decoded:frames,trim:[0,frames],trimmed:frames,loop:null,
          chunk:[first,first+frames],timing:{digest:timing,frames:pcm.length},status:'reference',...meter})
        credits.push({assetId:asset,path,revision:1,creator:rights.author,licence:rights.licence,terms:rights.terms})
      }
      const result=concat(parts)
      decoded.push({id:row.id,pcm:result})
      writeFileSync(join(out,asset+'.f32le'),interleave(result))
      const english=accent!=='local'
      const persona=english?'adult/'+accent+'/measured-engaged/C':
        id==='fr'?'adult/local/firm-engaged/A':single&&id!=='pt'?'A':'C'
      const grant=single?{...rights,language,accent,...(id==='station'?{languages:{ar:'local'}}:{}),
        review:{words:'unverified',timing:'scored sample spans',accent:'unverified'}}:rights
      takes.push({persona,accent,style:id==='fr'?'firm-engaged':'measured-engaged',line,original,language,
        take:row.id,asset,revision:1,digests,timing,score:marks,single,rights:grant})
    }
    sets[id]=levels('speech',decoded)
    assert(sets[id].pass)
    validateSet(takes.slice(-rows.length),true)
  }
  // The shipping asset owner must reject even a correctly timed rehearsal.
  // No approval flag is synthesized for the alternate encoding gate.
  const signal=new AbortController(),first=deliveries[0]
  const leases=new Leases(signal.signal,new ScopeIndex([],deliveries),d=>assert.equal(d.status,'reference'),()=>{})
  await assert.rejects(leases.prepare(first.assetId,{owner:'voice-pipeline',scope:first.areas[0],
    revision:1,generation:1,timing:first.timing}),/Invalid alternative renditions/)
  signal.abort()
  assert.equal(leases.active+leases.store.stats().pins,0)
  const pack={takes,deliveries,credits}
  for(const take of takes)await align(take)
  writeFileSync(join(out,'rehearsal.json'),json(pack))
  writeFileSync(join(out,'levels.json'),json({sets,meters}))
  writeFileSync(join(out,'credits.txt'),[rights.author,rights.performer,rights.source,rights.terms,...credits.map(c=>c.path)].join('\n')+'\n')
  return pack
}

// A release is a subset of the reviewed sound catalogue. Unlisted files,
// rehearsals and missing approvals cannot be promoted by a voice manifest.
export async function auditRelease(bank){
  const {revision,takes}=JSON.parse(readFileSync('public/'+folder+'/index.json'))
  assert.equal(revision,1)
  const groups=Map.groupBy(takes,takeGroup)
  for(const rows of groups.values())validateSet(rows)
  const audio=bank.manifest.deliveries.filter(d=>d.owner==='voice-pipeline')
  const find=(asset,revision)=>audio.filter(d=>d.assetId===asset&&d.revision===revision)
  for(const take of takes){
    await align(take)
    verify(take,{
      lookup:(asset,revision)=>({available:true,deliveries:find(asset,revision),credits:bank.rows}),
      verifyRights:(asset,revision)=>({approved:bank.manifest.status==='reviewed'&&find(asset,revision).every(d=>d.status==='reviewed')})
    })
  }
  assert.deepEqual(audio.map(d=>d.digest).sort(),takes.flatMap(t=>t.digests).sort())
  return takes.length
}
