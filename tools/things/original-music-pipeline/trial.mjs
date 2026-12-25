// Simulated decisions only. No production graph or public file is written.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {compile} from '../sound-asset-pipeline/catalogue.mjs'
import {inventory} from '../sound-asset-pipeline/pack.mjs'
import {migration} from '../sound-asset-pipeline/migration.mjs'
import {epoch,seal} from '../sound-asset-pipeline/fixture.mjs'
import {verifyMastering} from '../sound-asset-pipeline/approval.mjs'
import {tap} from '../sound-asset-pipeline/render.mjs'
import {interleave} from '../sound-asset-pipeline/codecs.mjs'
import {sha,json} from '../sound-asset-pipeline/rights.mjs'
import {musicQA,sign} from './qa.mjs'
import {session} from './controls.mjs'
import {edit} from './edit.mjs'
import {render} from './render.mjs'
import {stageEdits} from './stage.mjs'

export async function trial(page,out){
  const capture=await tap(page),s=session(),cuts=edit(s)
  const {proof,records:[,record]}=musicQA()
  const save=bytes=>{const key=sha(bytes);proof.set(key,bytes);return key}
  const source=record.sources[0]
  source.acquisition=save(Buffer.concat(s.stems.map(p=>interleave(p.full))))
  source.session.settings='250 and 500 Hz stereo, clean alternate 750 Hz, 48000 frames/s'
  seal(source)
  Object.assign(record.session,{dry:source.acquisition,freeze:source.acquisition,export:save(interleave(s.reference.full)),
    edit:save(interleave(s.reference.clean)),master:save(interleave(cuts.clean.pcm))})
  const files=inventory('public'),bank=migration(),deliveries=[],groups=[]
  const version=execFileSync('ffmpeg',['-version'],{encoding:'utf8'}).split('\n')[0]
  for(const [name,cut] of Object.entries(cuts)){
    const group={track:s.track,revision:s.revision,name,db:cut.db,mix:cut.digest,allowed:cut.layers.map(l=>l.id),assets:[]}
    groups.push(group)
    for(const item of [{id:'mix',pcm:cut.pcm,digest:cut.digest},...cut.layers]){
      for(const region of [null,...s.timeline.loops]){
        const assetId=[s.track,name,item.id,region?.id??'song'].join('-')
        const pcm=region?item.pcm.map(c=>c.slice(region.start,region.end)):item.pcm
        const isolated=item.id!=='mix'
        console.log('offline',assetId)
        const {parts,whole,edges}=await render(out,page,capture,{assetId,pcm,bus:'music',loop:!!region,isolated,
          // Pre-roll changes encoder state at the trim point, never the logical cut or gain.
          handles:name==='clean'&&!isolated&&region?[4800,4800]:[],
          formats:isolated||!region?['mp3']:['mp3','ogg']})
        if(region){
          assert.equal(parts.length,2)
          assert.equal(edges.length,isolated?2:8)
          for(const r of whole.filter(r=>r.decoder==='chrome'))for(const c of r.renders){
            assert.equal(c.joins,7);assert.equal(c.exact.frames,3072000);assert(Math.abs(c.other.frames-2822400)<=1)
          }
        }
        const chunks=[]
        group.assets.push({assetId,stem:item.id,region:region?.id??null,digest:item.digest,whole,chunks,unavailable:item.unavailable})
        for(const {chunk,loop,mastering,bytes,master,format} of parts.flat()){
          const {recipe,profile,chrome}=mastering
          const path='assets/things/original-music-pipeline/'+assetId+'-'+chunk[0]+'.'+format
          writeFileSync(join(out,assetId+'-'+chunk[0]+'.master.wav'),master)
          writeFileSync(join(out,path.split('/').at(-1)),bytes)
          chunks.push({chunk,mastering})
          const offset=region?.start??0
          const d=seal({assetId,path,owner:'original-music-pipeline',revision:s.revision,parents:[source.id],
            category:'music',bus:'music',kind:'bed',conditions:['isolated'],areas:['programme:qa'],set:'single',take:assetId,
            status:'reviewed',expires:new Date(epoch+4000).toISOString(),caption:'excluded: synthetic QA tones',
            aliases:[],rate:48000,...profile,chunk,loop,mastering,master:save(master),bytes:bytes.length,digest:recipe.digest,
            lufs:chrome.meter.lufs,dbtp:chrome.meter.dbtp,analysis:version,changes:'QA '+name+' gain '+cut.db+' dB',
            reviewed:'2026-12-18',reviewer:'qa-editor',spans:[{source:source.id,range:chunk.map(x=>x+offset),frames:s.timeline.end}],
            recipe:[{tool:'ffmpeg',version,operation:'encode',settings:json(recipe.options).trim().replaceAll('\n',' ')}],
            checks:{edit:true,metadata:true,decode:true,loop:true,variation:true,level:true,credits:true}})
          if(isolated){
            assert(item.unavailable)
            assert.throws(()=>verifyMastering(d),/level/)
            continue
          }
          verifyMastering(d)
          files.set(path,bytes)
          deliveries.push(d)
        }
      }
    }
  }
  record.production={timeline:s.timeline,replacements:s.replacements,groups:save(Buffer.from(json(groups))),
    reviews:deliveries.map(d=>d.reviewDigest).sort()}
  sign(record,proof)
  const args={bank,files,deliveries,fixture:true}
  const {release,catalogue,index}=stageEdits([record],proof,epoch,args)
  assert.deepEqual(stageEdits([record],proof,epoch,{...args,deliveries:deliveries.toReversed()}).index,index)
  assert.throws(()=>stageEdits([record],proof,epoch,{...args,deliveries:deliveries.slice(1)}),/complete chunk/)
  assert.throws(()=>stageEdits([record],proof,epoch,{...args,fixture:false}),/fixture isolation/)
  const altered=new Map(proof)
  altered.set(record.production.groups,Buffer.from('stale'))
  assert.throws(()=>stageEdits([record],altered,epoch,args),/grouped proof/)
  writeFileSync(join(out,'index.json'),json(index))
  const options={proof,now:epoch,view:true,fixture:true}
  assert.deepEqual(release.products,compile({...catalogue,sources:catalogue.sources.toReversed(),
    deliveries:catalogue.deliveries.toReversed()},new Map([...files].reverse()),options).products)
  assert.throws(()=>compile(catalogue,files,{...options,view:false}),/Production promotion refused/)
  assert.throws(()=>compile(catalogue,files,{...options,fixture:false}),/fixture isolation/)
  assert.throws(()=>compile(catalogue,files,{...options,now:epoch+4000}),/expired/)
  for(const [file,data] of Object.entries(release.products))writeFileSync(join(out,file),data)
  writeFileSync(join(out,'grouped.json'),json(groups))
  return {simulated:true,production:0,missing:['real rights and editor decisions','decoded solo and neighbour listening',
    'grouped integrated loudness hook'],revision:release.manifest.revision,pending:release.blocked.map(r=>r.assetId),
    products:Object.fromEntries(Object.entries(release.products).map(([k,v])=>[k,{bytes:Buffer.byteLength(v),digest:sha(v)}])),
    grouped:record.production.groups,fixtureFiles:deliveries.length,encodedBytes:deliveries.reduce((n,d)=>n+d.bytes,0)}
}
