import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {levels,passes} from '../sound-asset-pipeline/meter.mjs'
import {score,cues} from '../../../src/things/interface-sound-set/bank.ts'
const starts=s=>s.trace.filter(e=>e.phase==='start')
export async function measureBank(page,out){
  const readings={}
  for(const id of cues){
    const events=[]
    for(let slot=0;slot<4;slot++)for(const rate of [48000,44100]){
      const pcm=await page.evaluate(async([id,slot,rate])=>{
        const a=await dry(id,slot,rate),b=await dry(id,slot,rate)
        if(a.some((v,i)=>v!==b[i]))throw Error('Non-deterministic '+id)
        return a
      },[id,slot,rate])
      const samples=Float32Array.from(pcm)
      assert.equal(samples.length,Math.ceil(rate*score[id].end/1000))
      // Check each lower component after the longest contact, using positive
      // zero crossings. The linear sweep stays between .96 f and f.
      const {notes,end}=score[id]
      for(const [i,[ms,hz]] of notes.entries()){
        const stop=notes[i+1]?.[0]??end
        const a=Math.ceil((ms+20)*rate/1000),b=Math.floor(stop*rate/1000)
        let count=0
        for(let j=a;j<b;j++)if(samples[j]<=0&&samples[j+1]>0)count++
        assert(Math.abs(count-.98*hz*(b-a)/rate)<1.4,id)
        assert(Math.abs(samples[Math.ceil(ms*rate/1000)])<.002,id)
      }
      writeFileSync(out+'/'+id+'-'+slot+'-'+rate+'.f32',samples)
      if(rate===48000){events.push({id:String(slot),pcm:[samples]})}
    }
    readings[id]=levels('interface',events)
    assert(readings[id].pass&&readings[id].takes.every(t=>passes('interface',t)))
    assert.equal(new Set(events.map(e=>Buffer.from(e.pcm[0].buffer).toString('base64'))).size,4)
  }
  writeFileSync(out+'/meters.json',JSON.stringify(readings,null,2))
  let reference
  for(const id of cues)for(const percent of id==='select'?[100,50,0]:[100]){
    const {pcm,state}=await page.evaluate(async([id,percent])=>{
      interfaceQA.reset({render:true,percent})
      const q=interfaceQA.current
      await q.send(id,20)
      const pcm=await q.render()
      return {pcm,state:q.state()}
    },[id,percent])
    assert.equal(starts(state).length,+!!percent)
    assert.equal(state.nodes,0)
    const stereo=new Float32Array(pcm[0].length*2)
    if(percent===100)reference=pcm[0]
    assert.equal(pcm[0].some(Boolean),percent>0)
    assert(!pcm[0].slice(960+48*score[id].end).some(Boolean))
    let diff=0
    pcm[0].forEach((v,j)=>{
      stereo[2*j]=v;stereo[2*j+1]=pcm[1][j]
      diff=Math.max(diff,Math.abs(v-pcm[1][j]),Math.abs(v-reference[j]*(percent/100)**2))
    })
    assert(diff<1e-5,id+' stereo '+diff)
    writeFileSync(out+'/'+id+'-'+percent+'-stereo.f32',stereo)
  }
}
export async function timing(page,out){
  const cases=await page.evaluate(async cues=>{
    const cases={}
    async function run(name,events){
      interfaceQA.reset()
      const q=interfaceQA.current
      for(const [id,t,reject] of events){
        q.reject(!!reject)
        if(id==='interrupt'){await q.at(t);q.interrupt()}
        else await q.send(id,t)
      }
      await q.at(events.at(-1)[1]+300)
      cases[name]=q.state()
    }
    await run('bank',Array.from({length:80},(_,i)=>[cues[i%16],i*500]))
    for(const id of ['hover','slider'])await run(id,[0,124,125,249,250].map(t=>[id,t]))
    await run('retry',[['hover',0],['hover',125,true],['hover',126],['interrupt',130],['hover',251]])
    await run('capacity',[['money-in',0],['urgent',10],['select',80],['select',300]])
    for(const [id,d] of Object.entries({hover:125,select:60,'money-in':180,notification:1500,urgent:750}))
      for(const n of [-1,0,1])await run(id+':'+n,[[id,0],[id,d+n]])
    await run('rolling',[...Array.from({length:17},(_,i)=>['select',60*i]),['select',1000]])
    return cases
  },cues)
  writeFileSync(out+'/timing.json',JSON.stringify(cases,null,2))
  assert.equal(starts(cases.bank).length,80)
  for(const id of cues)assert.deepEqual(starts(cases.bank).filter(e=>e.kind===id).map(e=>e.take),['00','01','02','03','00'])
  for(const id of ['hover','slider','retry']){
    assert.deepEqual(starts(cases[id]).map(e=>e.ms),[0,id==='retry'?126:125,id==='retry'?251:250])
    assert.deepEqual(starts(cases[id]).map(e=>e.take),['00','01','02'])
  }
  assert.deepEqual(starts(cases.capacity).map(e=>[e.ms,e.take]),[[0,'00'],[10,'00'],[300,'00']])
  assert.deepEqual(starts(cases.rolling).map(e=>e.ms),[0,60,120,180,240,300,360,420,1000])
  for(const [name,state] of Object.entries(cases)){
    if(name.includes(':'))assert.equal(starts(state).length,name.endsWith('-1')?1:2,name)
    assert.equal(state.pool.handles+state.active+state.pool.pending,0,name)
    assert(state.trace.every(e=>!(e.active>2)))
    assert(state.peak<=12&&state.nodes===0,name+' retained oscillators')
  }
}
