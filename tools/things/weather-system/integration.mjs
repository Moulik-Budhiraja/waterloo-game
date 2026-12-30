// Run in the capture document and with the same production adapters under Node.
export function integration(qa=window.walk.weatherQA,air=globalThis.walk?.atmosphere){
  const Q=1791306000000,H=3600000,O={1:.2,2:.2,8:.6}
  const close=(a,b)=>{if(!(Math.abs(a-b)<=1e-6))throw Error(a+' != '+b)}
  const same=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify(a)+' != '+JSON.stringify(b))}
  const rejected=(fn,name='RangeError')=>{
    try{fn()}catch(e){if(e.name===name)return;throw e}
    throw Error('Missing '+name)
  }
  const report={time:Q,source:'Open-Meteo',code:63,wind:18,direction:270,cloud:90,rate:2,celsius:6}
  const readings=[],history=[]
  let s=qa.sandbox(17,Q)
  const force=row=>qa.force({'*':row})
  try{
    force(O)
    s.packet(report)
    same(s.current().effective.sky,'Clear')
    s.select()
    const phase=s.current().natural.phaseId
    close(s.current().effective.rateMmH,1.261784)
    const inside=s.env.probe('listener',{x:160.98249,y:6.395088,z:-378.7517,enclosure:{exposure:'inside'}})
    same([inside.indoor,inside.wind],[true,[0,0]])
    close(inside.rain,.588166)
    for(const stage of ['patch','presentation']){
      qa.attachFault(stage)
      same(s.env.trace().failures,['weather-system'])
      same([s.current().source,s.current().effective.rateMmH,s.current().effective.celsius],['report',2,6])
      qa.attachFault('none')
      same(s.current().source,'provider')
    }
    rejected(()=>qa.attachFault('duplicate'))
    same(s.current().natural.phaseId,phase)
    qa.attachFault('detach')
    same([s.current().source,s.current().effective.rateMmH],['report',2])
    s.advanceWall(Q+10800000)
    same(s.current().source,'cached')
    s.advanceWall(Q+10800001)
    same(s.current().effective.sky,'Partly cloudy')
    qa.attachFault('attach')
    close(s.current().effective.rateMmH,1.261784)
    const late=qa.attachFault('defer')
    qa.fault('after');rejected(()=>qa.restart(),'Error')
    same(qa.trace().registrations,0)
    qa.fault('none');s=qa.restart()
    same(qa.trace().registrations,1)
    force(O);s.select()
    const before=s.current()
    late()
    same(before===s.current(),true)
    same(s.current().natural.phaseId,phase)

    function probe(t){
      const c=s.project(t),{effective:r,natural:n}=s.current()
      same([c.sky,r.instant,r.precipitation,r.rateMmH,r.storm],[n.sky,t,n.precipitation,n.rateMmH,n.storm])
      const strength=n.rateMmH?Math.min(1,Math.max(.27,.204+.342*Math.sqrt(n.rateMmH))):0
      const flakes=n.precipitation==='snow'
      const drops=n.gain*Math.min(1,(flakes?.14:.24)+strength)
      close(c.presentation.gain,n.gain)
      close(r.rain,flakes?0:n.gain*strength);close(r.snow,flakes?n.gain*strength:0)
      close(r.mist,Math.max(n.dryMist,r.rain*.26+r.snow*.42))
      close(r.wetness,flakes?0:drops);close(r.snowDepthM,flakes?.05*drops:0)
      close(s.env.probe('listener',{x:0,y:0,z:0,enclosure:{exposure:'open'}}).rain,r.rain)
      if(air){
        air.set(c,0)
        const u=air.drops.material.uniforms
        same(air.drops.visible,!!strength)
        close(u.wetness.value,flakes?0:drops);close(u.snowpack.value,flakes?drops:0)
        same([u.wetness.value>0,u.snowpack.value>0],[!!strength&&!flakes,!!strength&&flakes])
      }
      readings.push([n.instant,n.state,n.rateMmH,n.gain,drops,r.mist])
      return n
    }
    for(const [date,row] of [['2026-10-06',O],['2026-01-06',{1:.2,3:.9}]]){
      force(row)
      const p=s.plan(date).phases[0]
      for(const edge of [p.start,p.end])for(const delta of [-1,0,1]){
        const n=probe(edge+delta)
        same(n.rateMmH>0,edge===p.start?delta>0:delta<0)
        close(n.gain,0)
      }
      for(const h of [-1,-.5,0,.1,.5,1,3,3.5,4,4.5,5]){
        const n=probe(p.start+H*h)
        if(h===.1)close(n.gain,.191296)
        if(h===.5||h===3.5)close(n.gain,1)
        if(date==='2026-10-06'&&(h===-.5||h===4.5))close(n.cloud,.52)
      }
      const selection=s.snapshotOverrides()
      close(s.effectiveTotals(p.start,p.end,selection).waterMm,p.amountMm)
      close(s.effectiveAt(p.start+.5*H,selection).rateMmH,p.amountMm/6)
    }
    force({1:.99,2:0})
    close(probe(s.clock.boundary('2026-10-06',270)).dryMist,.5)
    force({1:.99,2:.085})
    close(probe(Q).dryMist,.2)
    // The storm edge need not coincide with reservation or setup. The last
    // case starts at 19:00 between the 18:00 and 19:05 decisions.
    const start=Date.parse('2026-07-06T19:00Z'),end=start+6*H
    for(const mode of ['skip','split','wake','manual','late']){
      s=qa.sandbox(17,start)
      force({1:.2,4:.9,8:mode==='late'?.9:.8})
      if(mode!=='manual')s.select()
      const d=s.picnic(),clock=s.clock,notices=[]
      s.subscribe('deliver',p=>notices.push([p.effective.instant,p.effective.storm]))
      const wake=start+3*H
      const participant={snapshot:()=>0,nextBoundary:()=>null,advance(){},reduce(){},validate(){},commit(){},restore(){}}
      if(mode==='wake')clock.participate('alarm',{...participant,nextBoundary:(a,b)=>a<wake&&b>=wake?{id:'wake',instant:wake,kind:'interrupt'}:null})
      const q={owner:'guest',id:'1',reason:'wait',untilMs:end}
      const preview=clock.preview(q)
      same(preview.status,mode==='wake'?'interrupted':'complete')
      const remove=clock.participate('broken',{...participant,validate:()=>false})
      same(clock.skip(q).status,'failed');remove()
      same([clock.now().instant,notices,d.history,d.picnic],[start,[],[],undefined])
      const steps=mode==='split'?[...new Set([...preview.crossed.map(e=>e.instant),end])]:[end]
      let receipt,atDecision
      for(const untilMs of steps){
        const request={...q,id:String(untilMs),untilMs}
        receipt=clock.skip(request)
        same(receipt.status,mode==='wake'?'interrupted':'complete')
        same(clock.skip(request),receipt)
        if(untilMs===start+2*H)atDecision=structuredClone(d.picnic)
      }
      if(mode==='wake'){
        same([receipt.reached,s.current().effective.storm,d.picnic.permit],[wake,true,'cancelled'])
        same(clock.skip({...q,id:'2'}).status,'complete')
      }
      same(notices.length,steps.length+Number(mode==='wake'))
      same([s.current().effective.storm,clock.now().instant,d.cash],[false,end,45])
      same(d.picnic.permit,mode==='manual'?'released':'cancelled')
      same(d.history.length,2)
      if(mode==='split'){
        same([atDecision.minute,atDecision.permit],[1020,'cancelled'])
        same(d.picnic,history[0].picnic)
      }
      if(mode==='manual')same(preview.crossed.some(e=>e.id==='picnic-1230'),true)
      else same(preview.crossed.some(e=>e.id==='picnic-storm'&&e.instant===start+(mode==='late'?4:2)*H),true)
      history.push({mode,notices,decisions:preview.crossed.map(e=>[e.id,e.instant]),picnic:d.picnic,history:d.history})
    }
    return {inside,readings,history}
  }finally{
    if(air)air.set(walk.waterloo.value,walk.p.elapsed)
    qa.stop()
  }
}
