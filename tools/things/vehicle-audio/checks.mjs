import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {rows} from '../../../src/things/ground-material-behaviour/rolling.ts'
const close=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' expected '+b)
const rate=48000
export async function checks(page,n,out){
  async function render(name,events,duration,fault=false){
    const {trace,cues,pcm,handles,notices}=await page.evaluate(([e,d,f])=>walk.vehicleAudioLab.offline(e,d,true,f),[events,duration,fault])
    assert.equal(handles,0)
    const [left,right]=pcm.map(s=>new Float32Array(Buffer.from(s,'base64').buffer))
    const data=new Float32Array(left.length*2)
    for(let i=0;i<left.length;i++){
      data[2*i]=left[i];data[2*i+1]=right[i]
      assert(Number.isFinite(left[i]+right[i])&&Math.max(Math.abs(left[i]),Math.abs(right[i]))<=1)
    }
    writeFileSync(resolve(out,name+'.f32'),Buffer.from(data.buffer))
    const window=(start,length)=>right.subarray(Math.round(start*rate),Math.round((start+length)*rate))
    const rms=(t,l)=>Math.sqrt(window(t,l).reduce((a,x)=>a+x*x,0)/window(t,l).length)
    const project=(t,f,l=1)=>{
      let a=0,b=0
      const w=window(t,l)
      for(const [i,x] of w.entries()){const angle=2*Math.PI*f*i/rate;a+=x*Math.cos(angle);b+=x*Math.sin(angle)}
      return 2*Math.hypot(a,b)/w.length
    }
    const levels=events.map(({time:t},i)=>{
      const interval=(events[i+1]?.time??duration)-t,skip=Math.min(.2,interval/2)
      return rms(t+skip,Math.min(1,interval-skip))
    })
    console.log(name,levels.slice(0,6),cues.length)
    writeFileSync(resolve(out,name+'.json'),JSON.stringify({events,trace,cues,levels,notices},null,2))
    return {q:trace.map(a=>a.q),project,rms,cues,trace,starts:cues.filter(e=>e.phase==="start")}
  }
  if(n===1){
    for(const [profile,hz,idle,row] of [['four',100,.045,[.08,1,.6,.35,.25]],['v6',150,.05,[.18,1,.38,.56,.16]],
      ['v8',200,.06,[.68,1,.47,.24,.15]],['diesel',150,.075,[.4,1,.85,.7,.55]],['turbo',100,.045,[.08,1,.6,.35,.25]]]){
      const {q,cues,project,rms}=await render(profile,[{}, {load:1},{rpm:1500,shifting:true},{ready:false}].map((v,i)=>({
        time:i*1.2,profile:profile==='turbo'?'four':profile,turbo:profile==='turbo',...v})),4.8)
      assert.equal(cues.filter(e=>e.phase==='start').length,1)
      for(const i of [0,1,2]){
        const f=i===2?hz/2:hz,amp=idle*(i===1?4:1)
        close(q[i].firing,f);close(q[i].engine,amp)
        for(const [j,m] of [.5,1,2,3,5].entries()){
          const expected=amp*row[j]*(j<3||i===1?1:.25)/row.reduce((a,b)=>a+b)
          close(q[i].harmonics[j],expected)
          close(project(.2+1.2*i,m*f,i===2&&f===75?.8:1),expected)
        }
      }
      if(profile==='turbo')close(project(1.4,2500),.035)
      close(rms(3.62,1),0,.00001)
    }
    const cap=await render('cap',[{time:0,profile:'v8',rpm:12000}],1.2)
    close(cap.q[0].firing,640);assert(cap.project(.2,640)>.02)
  }
  if(n===2){
    const car={profile:undefined,electric:true,warning:true,load:1,rpm:0}
    const reverse={...car,time:7.2,speed:-5,gear:'reverse'}
    const events=[...[0,5,6.5,8,20,40].map((speed,i)=>({...car,speed,time:1.2*i})),reverse,
      {...reverse,time:7.5,profile:'four',rpm:3000},{...reverse,time:8,ready:false}]
    const {q,rms}=await render('electric',events,9.2)
    for(const [i,v] of [0,5,6.5,8,20,40,5,5].entries()){
      close(q[i].whineHz,300+2100*v/40);close(q[i].whine,.12*v/40)
      close(q[i].hum,[.08,.08,.04,0,0,0,.08,0][i]);close(q[i].firing,i===7?100:0)
      close(q[i].humHz,220+10*Math.min(v,8))
    }
    assert(q[8].motor>0&&q[8].whine===0&&q[8].hum===0&&rms(8.2,1)>0)
    const failed=await render('failed',[{...reverse,time:0,warning:false}],1.2)
    close(failed.q[0].hum,0)
    // Remove contact noise and place the warning on the same axis for projections.
    const pure=await render('electric-tones',events.slice(0,6).map(v=>({...v,lift:true,bumper:{x:2,y:0,z:0}})),7.2)
    for(const [i,v] of pure.q.entries()){
      const t=i*1.2+.2,l=i===1||i===2?.8:1
      close(pure.project(t,v.humHz,l),v.hum/2)
      close(pure.project(t,v.humHz*1.5,l),v.hum/2)
      close(pure.project(t,v.whineHz,l),v.whine)
      close(pure.project(t,v.whineHz*2,l),v.whine/4)
    }
  }
  if(n===3){
    const drive={ready:false,speed:14}
    const cases=[{}, {wet:true},{material:'slush'},{slip:3},{speed:0}].map((v,time)=>({...drive,time,solved:true,...v}))
    const steps=Array.from({length:27},(_,i)=>({...drive,time:5+(i+1)/120,slip:i<12?1.2:i<15?3:0}))
    const {q,rms,cues}=await render('road',[...cases,...steps],5.6)
    for(let i=0;i<4;i++){
      close(q[i].road.low,i===2?1500:731);close(q[i].road.hiss,[0,.8,.6,0][i])
      assert(rms(i+.25,.75)>0)
    }
    close(q[3].road.skid.hz,900);close(rms(4.25,.75),0,.00001)
    assert.deepEqual(q.slice(5).map(v=>!!v.road.skid),steps.map((_,i)=>i>=14&&i<26))
    close(q[20].skid,0)
    close(cues.find(e=>e.kind==='skid'&&e.time>5&&e.phase==='start').time,5.125,1/rate)
    const lift=await render('lift',[{...drive,time:0},...steps.map((s,i)=>({...s,time:s.time-5,lift:i>=15}))],.6)
    assert(lift.q[15].skid>0&&lift.q[16].skid===0);close(lift.rms(.25,.3),0,.00001)
    const materials=Object.keys(rows)
    const bank=await render('materials',materials.map((material,time)=>({...drive,material,time,speed:4,slip:3,solved:true})),19)
    for(const [i,k] of materials.entries()){
      const {gain,low,skid,perMetre}=rows[k],r=bank.q[i].road
      close(r.gain,gain);close(r.low,low);close(r.grit.rate,4*perMetre)
      close(skid[0]==='squeal'?r.skid.hz:r.skid.band,skid[1]);close(r.skid.gain,k==='ice'?.5:1)
      assert(bank.rms(i+.25,.75)>0)
    }
    assert.equal(cues.filter(e=>e.kind==='skid'&&e.phase==='start').length,2)
    const gravel=await render('gravel',[{...drive,time:0,material:'gravel'}],1)
    close(gravel.q[0].road.grit.rate,60);close(gravel.q[0].road.grit.gain,Math.sqrt(2.8))
  }
  const stationary={rpm:0,supply:true,authorized:true,horn:'passenger',bumper:{x:4.2,y:0,z:0}}
  const horn=edge=>({kind:'horn',edge})
  const run=(name,steps,end,base=stationary,fault=false)=>render(name,steps.map(([time,signal,extra])=>({...base,time,signal,...extra})),end,fault)
  if(n===4){
    for(const heavy of [false,true]){
      const e={kind:'latch',catch:'driver',heavy,receipt:'close'}
      const r=await run(heavy?'slider':'door',[[0,e],[.1,e]],.4)
      assert.equal(r.starts.length,1);assert.equal(r.trace[0].descriptions.length,1)
      assert(r.rms(.01,.12)>.01);close(r.rms(.25,.1),0,.00001)
    }
  }
  if(n===5){
    for(const [name,notes] of Object.entries({compact:[500],passenger:[400,500],van:[350,415],heavy:[180,240]})){
      const base={...stationary,horn:name}
      const r=await run(name,[[0,horn('double')],[.18],[.32],[.5],[1,horn('down')],[1.2,horn('down')],[2,horn('up')]],2.2,base)
      assert.deepEqual(r.starts.map(c=>c.time),[0,.32,1])
      for(const t of [.2,.52,2.02])close(r.rms(t,.1),0,.00001)
      const hold=await run(name+'-hold',[[0,horn('down')]],1.2,base)
      for(const f of notes)for(const [i,v] of [1,.35,.15].entries())close(hold.project(.2,f*(i+1)),.32*v/(1.5*notes.length))
    }
    const cancel=await run('cancel',[[0,horn('double')],[.18],[.25,horn('cancel')],[.32],[.9,null,{supply:false}],[1,horn('down'),{supply:false}]],1.3)
    assert.equal(cancel.starts.length,1)
    const moving=await run('imminent',[[0,{...horn('down'),imminent:true},{closing:.5}],[.2,null,{closing:0}],[.4,null,{closing:-.5}]],.6)
    assert.deepEqual(moving.trace[0].priorities,[40])
    const entries=moving.trace.map(t=>t.descriptions[0])
    assert(entries.every(e=>e.urgent&&e.token===entries[0].token))
    assert.equal(new Set(entries.map(e=>JSON.stringify(e.runs))).size,3)
    const muted=await run('gated',[[0,horn('down'),{gate:false}]],.3)
    assert(!muted.starts.length&&!muted.trace[0].descriptions.length)
  }
  if(n===6){
    const base={...stationary,occupied:true,speed:2,lift:true,belts:[{occupied:true,monitored:true,fastened:false}]}
    const r=await run('dash',[[0,true],[.42,false],[.846,true],[1,true],[1.266,false],[1.3],[2]].map(([t,flasher])=>
      [t,null,{flasher,...t===2?{belts:[]}:null}]),2.4,base)
    assert.deepEqual(r.starts.filter(e=>e.kind!=='belt').map(e=>[e.kind,e.time]),[['lit',0],['dark',.42],['lit',.846],['dark',1.266]])
    assert.deepEqual(r.starts.filter(e=>e.kind==='belt').map(e=>e.time),[0,1])
    assert.equal(r.trace[0].descriptions.length,1)
    for(const [i,v] of [{speed:1.999},{belts:[{occupied:true,monitored:true}]},{belts:[]}].entries()){
      assert.equal((await run('quiet'+i,[[0]],.3,{...base,...v})).starts.length,0)
    }
    const stop=await run('leave',[[0],[.1,null,{occupied:false}]],.4,base)
    assert(stop.rms(0,.1)>.01);close(stop.rms(.12,.2),0,.00001)
  }
  if(n===7){
    const hits=[843.6,855,2850,9120,855].flatMap((impulse,i)=>{
      const t=Math.min(i,3.12),sides=[{mass:1000,id:1},{mass:1000,id:2}]
      const e={kind:'impact',episode:String(i),sides,impulse}
      return [[t,e],[t+.01,{...e,sides:sides.toReversed()}]]
    })
    const r=await run('crush',hits,3.7)
    assert.deepEqual(r.starts.map(e=>e.kind),['trim','panel','body','trim'])
    assert(r.rms(3.13,.08)>.01&&r.rms(3.24,.08)>.001)
    for(const burst of [true,false]){
      const e={kind:'pane',installation:1,part:'left',burst}
      const g=await run(burst?'burst':'crack',[[0,e],[.1,e]],.5)
      assert.equal(g.starts.length,1);assert(g.trace[0].descriptions[0].urgent)
      assert(g.rms(0,.05)>0);assert.equal(g.rms(.2,.15)>0,burst)
    }
  }
  if(n===8){
    for(const mode of ['trip','failure','mute','fault']){
      const trip=mode==='trip',mute=mode==='mute',fault=mode==='fault'
      const steps=[[0,horn('down')],[.1,null,mute?{gate:false}:fault?{}:{travel:true}],[.15,horn('up')],
        [.2,null,{retire:trip}],[.3,null,{retire:trip,travel:false,gate:true,rebind:fault}],[.4,null,{retire:trip,finishOld:trip}],
        [1,null,{generation:trip?2:1}]]
      const r=await run(mode,steps,1.5,{...stationary,rpm:3000},fault)
      assert.equal(r.starts.filter(e=>e.kind==='horn').length,1)
      assert.equal(r.trace.at(-1).active.length,1);assert(r.trace.at(-1).active[0].includes('motor'))
      assert(!r.trace.at(-1).descriptions.length);assert(r.rms(1.1,.3)>.001)
      if(trip){
        assert.deepEqual(r.trace[5].active,[])
        assert.deepEqual(r.trace[5].descriptions,[])
        close(r.rms(.41,.5),0,.00001)
      }
      if(fault)assert.deepEqual(r.starts.filter(e=>e.kind==='motor').map(e=>e.time),[.3])
    }
  }
}
