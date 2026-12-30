import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {encode,interleave,markers} from './codecs.mjs'
import {master,trim,seams} from './master.mjs'
import {measure,passes,concat} from './meter.mjs'
import {sha} from './rights.mjs'
import {chunkFrames as size} from '../../../src/things/sound-asset-pipeline/scopes.ts'

// Synthetic input only. Each file is independently decodable. For the joined
// programme the overlapping source handles belong to the decoder profile,
// never to the logical timeline or to the delivered phrase lengths.
export function chunks(out,save){
  const files=new Map(),reports=[],rows=[]
  function tone(bus,channels,phase=0,n=size){
    const wave=Float32Array.from({length:n},(_,i)=>.1*Math.sin(2*Math.PI*(i+phase)*500/48000))
    return master(Array(channels).fill(wave),bus,channels).pcm
  }
  function add(id,scope,pcm,{bus='effects',format='mp3',index=0,frames=pcm[0].length,
    start=0,length=pcm[0].length,conditions=['all']}={}){
    const result=encode(out,pcm,format),path='assets/things/sound-asset-pipeline/qa-'+id+'-'+index+'.'+format
    const profile={decoded:pcm[0].length,channels:pcm.length,trim:[start,start+length],trimmed:length}
    const cut=trim(result.pcm,profile)
    const meter=measure(cut)
    assert(passes(bus,meter),id+' '+JSON.stringify(meter))
    const delivery={assetId:'qa-'+id,owner:'qa',revision:1,areas:[scope],conditions,path,bus,category:bus,
      chunk:[index*size,index*size+length],...profile,loop:null,...meter,bytes:result.bytes.length,
      digest:sha(result.bytes),status:'reviewed',expires:'perpetual',caption:bus==='speech'?'speech':'excluded: synthetic QA',
      ...(bus==='speech'?{timing:{digest:sha('isolated timing '+id),frames}}:{})}
    rows.push(delivery)
    files.set(path,result.bytes)
    reports.push({path,meter,physical:result.physical,recipe:result.recipe,profile})
    return cut
  }
  for(const [i,id] of ['outside','east','remote','room','shared','failure','withdraw','portable'].entries()){
    const scope=['-1_0','0_0','9_9','-1_0:LIB:2','programme:qa','programme:qa','programme:qa','portable:qa'][i]
    add(id,scope,tone('effects',1,i*5,48000),{conditions:i===1?['likely']:['all']})
  }
  for(const format of ['mp3','ogg'])add('fallback','programme:qa',tone('effects',1,0,48000),{format})
  const extended=tone('speech',1,24,3*size+4800),parts=[]
  for(let i=0;i<3;i++){
    const before=2400-i*96,offset=i*size+2400
    const pcm=extended.map(ch=>ch.slice(offset-before,offset+size+2400))
    const cut=add('show','programme:qa',pcm,{bus:'speech',index:i,frames:3*size,start:before,length:size})
    markers(cut,extended.map(ch=>ch.slice(offset,offset+size)))
    parts.push(cut)
  }
  const joined=concat(parts)
  const jumps=seams(joined,[size,size*2])
  assert(jumps.every(v=>v.pass),JSON.stringify(jumps))
  assert(passes('speech',measure(joined)))
  writeFileSync(join(out,'09-qa-programme-48k-mono.f32'),interleave(joined))
  // Distinct phases force separate bytes, so a shared cache cannot make the
  // pressure case pass by accounting for the same buffer twenty times.
  for(const [pool,bus,channels] of [['voice','speech',1],['local','music',2]]){
    for(let i=0;i<21;i++){
      const index=i<16?i%2:0,id=pool+'-'+(i<16?Math.floor(i/2):i)
      add(id,'programme:qa',tone(bus,channels,i),{bus,index,frames:i<16?size*2:size})
    }
    assert.equal(new Set(rows.filter(r=>r.assetId.startsWith('qa-'+pool+'-')).map(r=>r.digest)).size,21)
  }
  save('09-encoded',{synthetic:true,jumps,meter:measure(joined),reports})
  return {rows,files}
}
