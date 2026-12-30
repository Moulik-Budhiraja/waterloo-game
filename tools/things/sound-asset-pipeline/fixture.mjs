// Isolated QA material only. Neither the game nor the production packer imports this module.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {licences,sha,json} from './rights.mjs'

export const epoch=Date.parse('2026-12-19T17:00:00Z')
const date='2026-12-18'
const yes=list=>Object.fromEntries(list.split(' ').map(k=>[k,true]))
export function seal(row){
  delete row.reviewDigest
  row.reviewDigest=sha(json(row))
  return row
}

// Use an in-memory MP3 stream with no Xing header. Measure the actual output,
// retaining the 1105-frame LAME/decoder lead in this specific fixture profile.
export function signal(){
  const tool=execFileSync('ffmpeg',['-version'],{encoding:'utf8'}).split('\n')[0]
  const raw=Float32Array.from({length:48000},(_,i)=>.1*Math.sin(2*Math.PI*500*i/48000))
  const input=Buffer.from(raw.buffer)
  let gain=0
  for(let pass=0;pass<3;pass++){
    const master=Buffer.from(raw.map(x=>x*10**(gain/20)).buffer)
    const bytes=execFileSync('ffmpeg',['-v','error','-f','f32le','-ar','48000','-ac','1','-i','-','-map_metadata','-1',
      '-c:a','libmp3lame','-b:a','96k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],{input:master})
    const pcm=execFileSync('ffmpeg',['-v','error','-f','mp3','-i','-','-f','f32le','-'],{input:bytes})
    const trim=[1105,49105],clip=pcm.subarray(4*trim[0],4*trim[1])
    assert.equal(clip.length,192000)
    const result=spawnSync('ffmpeg',['-nostats','-f','f32le','-ar','48000','-ac','1','-i','-',
      '-af','ebur128=peak=true:framelog=verbose','-f','null','-'],{input:clip,encoding:'utf8'})
    assert.equal(result.status,0)
    const report=result.stderr.split('Summary:').at(-1)
    const lufs=Number(report.match(/I:\s+([-.0-9]+) LUFS/)[1]),dbtp=Number(report.match(/Peak:\s+([-.0-9]+) dBFS/)[1])
    if(Math.abs(lufs+24)<=.1&&dbtp<=-2)return {tool,gain,lufs,dbtp,input,master,bytes,decoded:pcm.length/4,trim,clip}
    gain+=-24-lufs
  }
  throw Error('QA calibration')
}

export function fixture(audio,by='CC-BY-4.0'){
  const {input,master,bytes,lufs,dbtp,decoded,trim,gain,tool}=audio
  const proof=new Map([[sha(input),input],[sha(master),master]])
  const sources=['project','CC0-1.0',by].map((licence,i)=>{
    const id=['qa-original','qa-zero','qa-by'][i],creator=['QA Ada','QA Bea','QA Cy'][i]
    const evidence=Buffer.from('Synthetic demonstration only '+id+' '+licence)
    proof.set(sha(evidence),evidence)
    const row={id,creator,uploader:creator,url:'https://example.invalid/'+id,title:'QA tone '+i,origin:'recording',
      filename:id+'.f32',parents:[],licence,uri:licences.get(licence)[1],parties:i===2?['QA Dee','QA Eve']:[],
      notice:i===2?'QA licence notice':'',warranty:i===2?'QA no warranty':'',copyright:i===2?'© QA Cy':'',
      request:i===2?'QA requested wording':'',adapter:i===2?'QA adapter notice':'',previous:i===2?'Upstream EQ':'Sine',
      status:'reviewed',reviewed:date,reviewer:'qa',captured:date,acquisition:sha(input),evidence:sha(evidence),
      expires:i===0?new Date(epoch+3000).toISOString():'perpetual',
      clearance:yes('authorship linkage location people guardians speech broadcasts music logos privacy samples composition performance master')}
    if(i===0){
      row.session={log:'qa-log',recorder:'qa',author:creator,performer:creator,holder:'qa',equipment:'generator',
        settings:'500 Hz, 0.1 peak, 48 kHz mono',take:'01',place:'QA',conditions:'dry',release:'qa-only',territories:'world'}
      row.grants=yes('edit synchronize commercial distribute files derivatives performer territories term publicNames')
    }else Object.assign(row,{member:'standalone',uploaded:date})
    return seal(row)
  })
  const path='assets/things/sound-asset-pipeline/qa-mix.mp3'
  const mix=seal({assetId:'qa-mix',revision:1,path,owner:'sound-asset-pipeline',parents:sources.map(s=>s.id),
    changes:'Equal mix and project trim',status:'reviewed',expires:'perpetual',category:'effects',bus:'effects',kind:'point',
    areas:['programme:qa'],conditions:['isolated'],set:'single',take:'01',caption:'excluded: synthetic QA',
    rate:48000,channels:1,bytes:bytes.length,digest:sha(bytes),decoded,trimmed:48000,trim,chunk:[0,48000],loop:null,
    master:sha(master),analysis:tool,lufs,dbtp,aliases:[],reviewed:date,reviewer:'qa',
    spans:sources.map(s=>({source:s.id,range:[0,48000],frames:48000})),
    recipe:[{tool:'QA',version:'1',operation:'mix',settings:'three identical phases, equal weights, gain '+gain+' dB'},
      {tool:'libmp3lame',version:tool,operation:'encode',settings:'96 kb/s mono, no Xing or ID3, remove lead and tail'}],
    checks:yes('edit metadata decode loop variation level credits')})
  return {catalogue:{fixture:true,deliveries:[mix],sources},files:new Map([[path,bytes]]),proof}
}
