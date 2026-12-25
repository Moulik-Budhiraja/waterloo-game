import assert from 'node:assert/strict'
import {edit,hashPCM,level,seam} from './edit.mjs'
import {trim} from '../sound-asset-pipeline/master.mjs'

const end=576000
const ticks=(n,step)=>Array.from({length:n},(_,i)=>i*step)
export function session(){
  const tone=hz=>{
    const c=new Float32Array(end)
    for(let i=0;i<end;i++)c[i]=.05*Math.cos(2*Math.PI*hz*i/48000)
    return [c,c.slice()]
  }
  const keys=tone(250),voice=tone(500),alternate=tone(750).map(c=>c.slice(96000,192000))
  const clean=voice.map((c,k)=>{const a=c.slice();a.set(alternate[k],96000);return a})
  const part=(id,role,party,full,clean)=>({id,role,party,full,clean,instrument:id,take:id+'-1',start:0,end,mixGain:1})
  const mix=v=>keys.map((c,k)=>c.map((x,i)=>x+v[k][i]))
  return {work:'qa-duet',track:'qa-duet-studio',revision:1,explicit:true,contributors:['qa-duet-keys','qa-duet-guest'],
    backing:{parts:['keys'],digest:hashPCM(keys)},captions:{full:[],clean:[]},
    timeline:{end,tempo:120000,downbeat:0,beats:ticks(24,24000),bars:ticks(7,96000),entries:[0],exits:[end],
      sections:[{id:'verse',start:0,end,tempo:120000,quarters:4}],loops:[{id:'middle',start:96000,end:480000}]},
    replacements:[{start:96000,end:192000,stem:'voice',approved:hashPCM(alternate)}],
    stems:[part('keys','harmony','qa-duet-keys',keys,keys),part('voice','vocal','qa-duet-guest',voice,clean)],
    reference:{full:mix(voice),clean:mix(clean)}}
}

const faults={
  missing:[s=>delete s.reference.clean,/clean required/],
  shifted:[s=>s.stems[0].start++,/alignment/],
  polarity:[s=>{for(const cut of ['full','clean'])s.stems[1][cut][0]=s.stems[1][cut][0].map(x=>-x);s.replacements[0].approved=hashPCM(s.stems[1].clean.map(c=>c.slice(96000,192000)))},/unity null/],
  return:[s=>s.stems.push({...s.stems[0],id:'return',party:'unknown'}),/credit/],
  beyond:[s=>s.timeline.loops[0].end=576001,/loop bounds/],
  jump:[s=>{s.reference.full[0][479999]+=.5;seam(s.reference.full.map(c=>c.slice(96000,480000)),[0])},/jump/],
  trim:[s=>trim(s.reference.full,{channels:2,decoded:end,trim:[0,end-1],trimmed:end}),/decoder profile/i],
  spill:[s=>s.stems[1].clean[1][192000]=0,/outside replacement/]
}
export const scenarios=['edit',...Object.keys(faults),'levels','loops']
export function control(name){
  if(name==='levels'){
    const readings=[]
    for(const [bus,lo,hi] of [['music',-24,-22],['radio',-23,-21]]){
      for(const lufs of [lo,hi,lo-.01,hi+.01]){
        const meter={lufs,dbtp:-2},ok=lufs>=lo&&lufs<=hi
        if(ok)assert.equal(level(bus,meter),null)
        else assert.throws(()=>level(bus,meter),/integrated/)
        assert.throws(()=>level(bus,{lufs,dbtp:-1.99}),/peak/)
        readings.push({bus,...meter,ok})
      }
    }
    const gain=0,unavailable=level('music',{lufs:-35,dbtp:-12},true)
    assert.match(unavailable,/unsupported/)
    assert.equal(level('music',{lufs:-23,dbtp:-2}),null)
    assert.throws(()=>level('music',{lufs:-35,dbtp:-1.99},true),/peak/)
    return {ms:2000,readings,gain,unavailable}
  }
  const s=session()
  if(name!=='edit'){
    const [mutate,pattern]=faults[name]
    let rejection
    assert.throws(()=>{try{mutate(s);edit(s)}catch(e){rejection=e.message;throw e}},pattern)
    return {ms:['jump','trim','beyond'].includes(name)?1000:2000,rejection}
  }
  const cuts=edit(s)
  const report={}
  for(const [name,lufs,peak] of [['full',-23.7554,-18.2869],['clean',-23.736,-18.3064]]){
    const {pcm,layers,...data}=cuts[name]
    assert(Math.abs(data.before.lufs-lufs)<.001&&Math.abs(data.meter.lufs+23)<.001&&Math.abs(data.meter.dbtp-peak)<.001)
    report[name]={...data,layers:layers.map(({pcm,...row})=>row)}
  }
  assert.notEqual(report.full.digest,report.clean.digest)
  for(let i=0;i<2;i++){
    s.stems.reverse()
    const again=edit(s)
    for(const key of Object.keys(report)){
      assert.equal(again[key].digest,report[key].digest)
      assert.deepEqual(again[key].layers.map(l=>l.digest),report[key].layers.map(l=>l.digest))
    }
  }
  return {ms:0,bars:s.timeline.bars.length-1,report,rebuildsAt1000:2}
}
