import assert from 'node:assert/strict'
import {close} from './audit.mjs'

export async function powered({visit,call,run,observed,save,trace,output,include,press,smoke}){
  const command=async(part='switch',side=-1,status='committed',remote)=>{
    const answer=await call('command',part,side,remote)
    assert.equal(answer.status,status,part+' '+JSON.stringify(answer))
    return answer
  }
  const at=async(label,time,index,q,closeView=false)=>{
    const value=await observed(label,time,index,closeView)
    for(const [name,p] of Object.entries(value.leaves))if(name!=='surround'){
      close(p.q,q);close(p.provider,q)
    }
    return value
  }
  async function start(index,label,params){
    trace[label]=await visit(index,params)
    await save(label+'-zero',index,true)
    return trace[label].start
  }
  const misses=[]
  async function key(label){
    await press(true);await call('advance',.05);await press(false)
    const result=await call('advance',.31)
    trace[label]=result;output('trace',trace)
    console.log(label,result.control,result.events.map(e=>e.event))
    close(result.feet[1],result.frame.y)
    const hand=result.events.find(e=>e.event==='hand')
    if(!hand?.details.clear||hand.details.status!=='fit'||result.events.filter(e=>e.event==='commit').length!==1)
      misses.push([label,result.events])
  }
  if(include('arrivals'))await visit(0)
  for(const stock of ['sectional','rolling']){
    if(!include(stock))continue
    const initial=await start(1,stock,{stock})
    assert.equal(initial.owner,'exterior-door-family')
    assert(initial.triangles<=4000&&initial.draws<=6)
    const half=stock==='rolling'?1.0668:(2.0336+.30*Math.PI/2)/2
    await command()
    const midway=await at(stock+'-half',4,1,.5,true)
    close(midway.clearance,half)
    const low=await call('probe')
    assert(!low.clear&&low.solver.length&&low.grid,JSON.stringify(low))
    await command();await at(stock+'-stopped',5,1,.5)
    await command();await at(stock+'-seated',9,1,0)
    if(stock==='sectional'&&include('cost')&&!smoke){
      const cost=await run(()=>{
        const gl=walk.renderer.getContext(),pixel=new Uint8Array(4),models=exteriorDoorsQA.shell(),pairs=[]
        function sample(visible){
          for(const m of models)m.visible=visible
          const t=performance.now()
          walk.render();gl.readPixels(480,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
          const ms=performance.now()-t,{calls,triangles}=walk.info()
          return {ms,calls,triangles}
        }
        try{
          for(let i=-5;i<20;i++){
            const pair=i%2?[sample(true),sample(false)].reverse():[sample(false),sample(true)]
            if(i>=0)pairs.push(pair)
          }
          return pairs
        }finally{for(const m of models)m.visible=true}
      })
      output('cost',cost)
    }
    await start(1,stock+'-motor',{stock})
    await command('receiver',1,'refused',12.001)
    await command('receiver',1,'committed',12)
    await at(stock+'-clear',8,1,1,true)
    const high=await call('probe')
    assert(high.clear&&!high.grid&&!high.solver.length,JSON.stringify(high))
    await call('advance',9);await call('vehicle',true)
    assert.equal((await command('switch',-1,'refused')).reason,'protected')
    const car=await at(stock+'-protected',10,1,1)
    for(const [i,n] of [car.frame.x,car.frame.y+.9,car.frame.z].entries())close(car.vehicle[i],n)
    await call('vehicle',false);await command();await at(stock+'-interrupt',12,1,.75)
    await call('power',false);await command('switch',-1,'refused')
    await call('advance',13);await call('power',true);await at(stock+'-restored',14,1,.75)
    await command();await at(stock+'-resumed',16,1,1)
    await command();await call('advance',16.6);await call('vehicle',true)
    await at(stock+'-reopened',17.2,1,1)
    await start(1,stock+'-spring',{stock,glazed:stock==='sectional'})
    await command('release');await command('switch',-1,'refused')
    await call('power',false);await command('grip')
    await at(stock+'-lifting',8,1,.5,true)
    await command('release',-1,'refused')
    await at(stock+'-raised',16,1,1)
    await command('handle');await at(stock+'-lowered',32,1,0)
    await command('release');assert((await call('inspect')).coupled)
    await start(1,stock+'-locked',{stock,locked:true})
    await command('switch',-1,'refused');await at(stock+'-denied',1,1,0)
  }
  if(include('garage-key')){
    await start(1,'garage-key',{stock:'sectional',actor:true})
    await key('turn-key')
  }
  if(include('plate-key')){
    await start(2,'plate-input',{stock:'lobby',actor:true})
    await key('press-plate')
  }
  if(include('lobby')){
    await start(2,'lobby',{stock:'lobby'})
    const plate=()=>command('plate-out',1)
    await plate();await at('lobby-open',3,2,1,true)
    await call('advance',6);await plate();await at('lobby-held',11,2,1)
    await at('lobby-shut',14.4,2,0)
    await start(2,'secure',{stock:'lobby',locked:true})
    await command('plate-out',1,'refused')
    await command('reader-out',1,'refused')
    assert.equal((await at('lobby-denied',.25,2,0,true)).indicator,'#c43128')
    await call('grant');await plate();await at('lobby-granted',3.25,2,1)
    await at('lobby-relocked',11.65,2,0);await command('plate-out',1,'refused')
    await start(2,'card',{stock:'lobby',locked:true,credential:true})
    await command('reader-out',1)
    assert.equal((await at('lobby-accepted',0,2,0,true)).indicator,'#43a561')
    await at('lobby-card-open',3,2,1)
  }
  if(include('sensor'))for(const v of [2,2.001]){
    const label=v===2?'sensor':'delayed'
    await start(2,label,{stock:'sensor'})
    assert.equal(await call('sensor',v),v===2)
    if(v>2){
      await at('delayed-before',.0005,2,0)
      assert(await call('sensor',2))
    }
    const delay=v===2?0:.0005
    await run(delay=>{
      for(let i=1;i<=40;i++){
        exteriorDoorsQA.advance(delay+i*.02)
        exteriorDoorsQA.sensor(2-i*.04)
      }
    },delay)
    await at(label+'-clear',.8+delay,2,1,true)
  }
  if(include('shop')){
    const startShop=await start(3,'shop',{stock:'shop',legacy:true})
    assert.equal(startShop.owner,'exterior-door-family')
    for(const i of [0,1,2]){
      await call('advance',i)
      const state=await call('snap',i/2)
      trace['shop-pose-'+i]=state;output('trace',trace)
      assert.equal(state.kit,1);close(state.kitPose.q,i/2)
      assert.equal(state.legacy.count,1);assert.equal(state.legacy.children,2)
      assert(state.legacy.prints<=1)
      for(const part of ['bar','pane'])assert.equal(state.parts.filter(k=>k===part).length,1)
      close(state.legacy.yaw,-1.531*i/2)
      await save('shop-'+i,3,true)
    }
    await call('snap',0)
  }
  if(include('service')){
    const outside=await start(3,'exit',{stock:'service',exitOnly:true,locked:true})
    assert(!outside.parts.includes('lever')&&!outside.parts.includes('bolt'))
    await call('advance',1)
    const outsideOffer=await call('aim','main',-.19,.50,'grip-in')
    assert(!outsideOffer.offer?.includes('exterior-door-family'))
    await command('lever',1,'refused')
    await at('exit-outside',1,3,0)
    await call('advance',2);await command('bar');await at('exit-open',2.48,3,1,true)
    await at('exit-secure',6.08,3,0)
    await start(3,'vision',{stock:'service',glazed:true,hand:-1})
    await command('lever',1);await at('vision-open',.48,3,1,true)
  }
  if(include('bar-key')){
    await start(3,'exit-input',{stock:'service',exitOnly:true,locked:true,actor:true})
    await key('push-bar')
  }
  if(include('failure')){
    const state=await start(3,'failure',{stock:'shop',legacy:true})
    const result=await run(async()=>{
      const old=exteriorDoorsQA.inspect(),start=performance.now(),samples=[]
      const pending=exteriorDoorsQA.replace(true)
      const timer=setInterval(()=>{
        const s=exteriorDoorsQA.inspect()
        samples.push([performance.now()-start,s.generation,s.kit,s.legacy.count,s.bodies])
      },250)
      let status
      try{status=await pending}finally{clearInterval(timer)}
      const elapsed=performance.now()-start,failed=exteriorDoorsQA.inspect()
      const next=await exteriorDoorsQA.replace(),ready=exteriorDoorsQA.inspect()
      const late=await exteriorDoorsQA.obsolete()
      return {old,status,samples,elapsed,failed,next,ready,late}
    })
    output('failure',result)
    console.log('replacement',result.status,result.elapsed,result.next,result.samples.length)
    assert(result.samples.length&&result.samples.every(([,g,k,n,b])=>g===state.generation&&k===1&&n===1&&b===state.bodies))
    assert.equal(result.status,'failed');assert(result.elapsed>=17950)
    assert.equal(result.failed.generation,state.generation);assert.equal(result.next,'ready')
    assert(result.ready.generation>state.generation);assert.equal(result.late.generation,result.ready.generation)
    assert.equal(result.late.legacy.count,1);assert.equal(result.late.kit,1)
    await save('recovered',3,true)
  }
  await call('restore');await call('restore')
  const final=trace.disposed=await call('registrations')
  assert.equal(final.banks,0);assert.equal(final.bodies,0);assert.equal(final.kit,0);assert.equal(final.applied,0)
  if(include('arrivals'))await visit(4)
  output('trace',trace)
  assert.deepEqual(misses,[])
  console.log('passed',final)
}
