import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {verifyMastering} from './approval.mjs'
import {tap} from './render.mjs'
import {sha} from './rights.mjs'
import {master,dry,overlap,trim,cut,seams,validateSet,listening} from './master.mjs'
import {concat,measure,targets,passes,levels} from './meter.mjs'
import {encode,inspect,interleave,qualify} from './codecs.mjs'

export const sine=(n=48000,hz=500)=>Float32Array.from({length:n},(_,i)=>.1*Math.sin(2*Math.PI*hz*i/48000))
const cycle=()=>overlap([sine(98400)])
const report=(pcm,edges)=>({meter:measure(pcm),seams:seams(pcm,edges),
  joinPeak:measure(concat([pcm.map(c=>c.slice(-9600)),pcm.map(c=>c.slice(0,9600))])).dbtp})
export function boundaries(){
  const table={}
  for(const [bus,target] of Object.entries(targets)){
    const points=[-1,1,-1.01,1.01].map(x=>target+x)
    const results=points.map(lufs=>passes(bus,{lufs,dbtp:-2}))
    assert.deepEqual(results,[true,true,false,false])
    assert(!passes(bus,{lufs:target,dbtp:-1.99}))
    table[bus]={points,results}
  }
  const clips=[]
  for(const [decoded,start] of [[97000,600],[96000,0]]){
    const profile={channels:1,decoded,trim:[start,start+96000],trimmed:96000}
    const raw=new Float32Array(decoded)
    raw.set(cycle()[0],start)
    assert.deepEqual(trim([raw],profile),cycle())
    assert.throws(()=>trim([raw.subarray(1)],profile),/profile/)
    clips.push(profile)
  }
  const broken=cycle()
  broken[0][95999]+=.5
  assert(!seams(broken,[0,93600])[0].pass)
  return {table,clips,broken:seams(broken,[0,93600])}
}

export function variations(){
  const events=Array.from({length:9},(_,i)=>({id:String(i),source:'qa-'+i,performance:'p'+i,range:[0,48000],
    pcm:master([sine(48000,500+50*i)],'effects',1).pcm}))
  const validate=list=>validateSet('effects',list)
  const four=events.slice(0,4)
  for(const n of [3,9])assert.throws(()=>validate(events.slice(0,n)),/performances/)
  assert.throws(()=>validate([...four,{...events[4],pcm:four[0].pcm}]),/Duplicate PCM/)
  assert.throws(()=>validate([...four,{...events[4],performance:four[0].performance}]),/performance/)
  return {four:validate(four),eight:validate(events.slice(0,8))}
}

function badFiles(out){
  const result=[]
  for(const [name,input,reason] of [['silent',[new Float32Array(48000)],/Silence/],
    ['clipped',[sine().map(v=>v*20)],/Clipped/],['stereo',[sine(),sine()],/channel/]]){
    const file=encode(out,input,'mp3')
    const path=join(out,'qa-reject-'+name+'.wav')
    writeFileSync(path,file.master)
    const {pcm}=inspect(path)
    assert.throws(()=>dry(pcm,1),reason)
    result.push({name,sha:sha(file.master),rejected:String(reason)})
  }
  return result
}
async function fixtures(out,capture,save){
  const results={tool:execFileSync('ffmpeg',['-version'],{encoding:'utf8'}).split('\n')[0],boundaries:boundaries(),
    sets:variations(),rejected:badFiles(out),encodings:[]}
  const reference=cycle()
  const profile={channels:1,decoded:96000,trim:[0,96000],trimmed:96000}
  assert.equal(reference[0].length,96000)
  results.natural=report(reference,[0,93600])
  // A raw PCM control tests the precise 0.1-amplitude source before calibration.
  const control=encode(out,reference,'mp3').master
  const natural=await capture('qa-period',profile,true,control)
  results.natural.renders=natural.renders
  assert(natural.renders[0].exact.frames===768000&&natural.renders[0].other.frames===705600)
  for(const bus of Object.keys(targets)){
    const loop=bus==='ambience',stereo=bus==='music'||bus==='radio'
    // Start the codec loop a quarter cycle into the tone. At a zero
    // crossing the natural slope is maximal and codec rounding can tip
    // it above the 99.9th percentile. Keep the unshifted PCM control.
    const input=loop?overlap([sine(98424).slice(24)]):stereo?[sine(),sine()]:[sine()]
    const {pcm,correction}=master(input,bus,input.length)
    const handles=loop?4800:0
    const source=loop?concat([pcm.map(c=>c.slice(-handles)),pcm,pcm.map(c=>c.slice(0,handles))]):pcm
    const length=pcm[0].length
    const profile={channels:source.length,decoded:source[0].length,trim:[handles,handles+length],trimmed:length}
    for(const format of ['mp3','ogg']){
      const result=encode(out,source,format),duplicate=encode(out,source,format)
      const id='qa-'+bus+'.'+format
      assert.deepEqual(result.bytes,duplicate.bytes,id+' determinism')
      assert.deepEqual(result.master,duplicate.master,id+' master determinism')
      const edges=loop?[0,93600]:undefined
      const reference=trim(result.losslessPCM,profile)
      const meter=dry(reference,profile.channels)
      assert(passes(bus,meter))
      const ffmpeg=qualify(result,profile,reference,bus,edges)
      const browser=await capture(id,profile,loop,result.bytes)
      const chrome=qualify(browser,{...profile,trim:[0,length],decoded:length},reference,bus,edges)
      if(loop){
        const lossless=report(reference,edges)
        assert(lossless.joinPeak<=-2&&lossless.seams.every(c=>c.pass))
        results.lossless=lossless
        chrome.joinPeak=report(browser.pcm,edges).joinPeak
        ffmpeg.joinPeak=report(trim(result.pcm,profile),edges).joinPeak
        assert(chrome.joinPeak<=-2&&ffmpeg.joinPeak<=-2)
      }
      const mastering={id,meter,correction,profile,physical:result.physical,recipe:result.recipe,
        sourceStart:loop?24:0,overlap:loop?2400:0,ffmpeg,chrome,renders:browser.renders}
      const delivery={...profile,...chrome.meter,category:bus,assetId:id,master:result.recipe.master,digest:result.recipe.digest,
        rate:48000,path:id,bytes:result.bytes.length,loop:loop?[0,length]:null,mastering}
      if(loop)assert.throws(()=>verifyMastering(delivery),/listening review/)
      else verifyMastering(delivery)
      results.encodings.push(mastering)
      save('05-codecs',results)
    }
  }
  // A completely synthetic six-second edit exercises the sprite recipe
  // without treating an inherited derivative or preview as a cleared master.
  const slots=Array.from({length:12},(_,i)=>{
    const sample=cut([sine(24000,500+50*i)],0,23520,{release:true})
    return concat([master(sample,'effects',1).pcm,[new Float32Array(480)]])
  })
  const steps=concat(slots),stepProfile={decoded:288000,channels:1,trim:[0,288000],trimmed:288000}
  const layouts={}
  for(const format of ['mp3','ogg']){
    const file=encode(out,steps,format)
    assert.deepEqual(file.bytes,encode(out,steps,format).bytes)
    const key='qa-steps.'+format
    const decoded=await capture(key,stepProfile,false,file.bytes)
    const readings={master:sprite(file.losslessPCM),ffmpeg:sprite(file.pcm),chrome:sprite(decoded.pcm)}
    for(const record of Object.values(readings))assert(record.hard.pass&&record.soft.pass)
    layouts[key]={readings,recipe:file.recipe,physical:file.physical,stepProfile}
  }
  save('05-qa-sprite',layouts)
  console.log('Synthetic mastering passed',results.encodings.length)
}

function sprite(pcm){
  const slots=Array.from({length:12},(_,i)=>({id:(i%6<3?'L':'R')+(i%3+1),pcm:cut(pcm,24000*i,24000*i+23520)}))
  const digests=slots.map(t=>sha(interleave(t.pcm)))
  assert.equal(new Set(digests).size,12)
  return {whole:measure(pcm),digests,hard:levels('effects',slots.slice(0,6)),soft:levels('effects',slots.slice(6))}
}

export async function analysis({page},root,deliveries,out,save,enable){
  const capture=await tap(page)
  await fixtures(out,capture,save)
  await enable(page)
  const audit={}
  for(const d of deliveries){
    const {assetId:key,digest}=d
    const {physical,pcm}=inspect(join(root,d.path))
    const browser=await capture(key,d,!!d.loop)
    const readings=data=>{
      if(!d.loop)return sprite(data)
      const test=report(data,[0])
      assert(passes(d.category,test.meter)&&test.joinPeak<=-2,key+' '+JSON.stringify(test))
      test.wrap=test.seams.every(s=>s.pass)
      if(data.length===2)test.mono=measure([data[0].map((x,i)=>(x+data[1][i])/2)])
      return test
    }
    audit[key]={digest,physical,trim:d.trim,ffmpeg:readings(pcm),chrome:readings(browser.pcm),
      renders:browser.renders,listening:listening(null,digest),status:d.status}
    const row=audit[key]
    row.failures=[]
    for(const path of ['ffmpeg','chrome']){
      const check=row[path]
      if(d.loop&&!check.wrap)row.failures.push(path+' wrap')
      if(!d.loop)for(const set of ['hard','soft'])if(!check[set].pass)row.failures.push(path+' '+set+' level/peak')
    }
    // A failed inherited edit is a finding. Never promote it or weaken the
    // seam threshold to match one decoder. Positive encodes must pass both.
    if(row.failures.length){
      console.log('Quarantined',key,row.failures)
      assert.equal(row.status,'pending')
      assert(!(await page.evaluate(key=>walk.sound.assets.verifyRights(key).approved,key)))
    }
    if(d.loop)assert(row.ffmpeg.wrap,key+' historical comparison')
    // One unmodified period for silent loop review. No new distribution asset.
    if(d.loop)writeFileSync(join(out,key+'-48k-'+d.channels+'ch.f32'),interleave(browser.pcm))
    console.log(key,audit[key].chrome.meter??audit[key].chrome.whole)
    save('05-pinned',audit)
  }
  assert(!passes('effects',audit.feet.chrome.whole))
  assert(!audit.feet.chrome.hard.pass&&!audit.feet.chrome.soft.pass)
  save('05-rejections',Object.fromEntries(Object.entries(audit).map(([key,d])=>[key,d.failures])))
  const bytes=await page.evaluate(()=>walk.sound.assets.stats())
  assert.equal(bytes.wire,1385068)
  assert.equal(bytes.resident,34368000)
  assert(bytes.maxFetch<=4&&bytes.maxDecode<=2&&bytes.maxPCM<=36000000&&bytes.maxEncoded<=6000000)
  assert.deepEqual([bytes.fetches,bytes.decodes,bytes.reserved,bytes.encoded],[0,0,0,0])
  save('05-bytes',bytes)
}
