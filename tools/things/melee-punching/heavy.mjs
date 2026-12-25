import assert from 'node:assert/strict'

export async function heavy(page,capture,save){
  const traces=new Map()
  for(const wide of [false,true]){
    for(const name of ['hold199','hold200','hold430','hold660','hold800','hold60hp','hold80hp','queued449','queued450','queued451','queued499','queued500','queued960','blur','sprint','walk','below','exact','wall','run100','run80','run60','supersede','pointer','hidden','hand','authority','hurt','custody','support','down','travel','afterDrive','afterContact','bag299','bag300','bag800','bagCancel']){
      const row=await page.evaluate(({name,wide})=>{
        const time=+name.replace(/\D/g,'')
        window.at200=window.at300=undefined
        if(name.startsWith('bag')){
          setup()
          const {city,p,controls}=walk,bags=city.satchels
          bags.begin(p,100064,false)
          const move=bags.move
          if(!move)throw Error('No transfer')
          q.edge(100,'mouse',true)
          if(name==='bagCancel')controls.arbitration.service.cancelControl('primary','mouse','Mouse0','pointer')
          if(time<800)q.edge(time||300,'mouse',false)
          q.until('',800)
          bags.move=undefined
          controls.activity.finish(move.token)
          const pending=bags.buffered(move,p.elapsed)
          if(pending)city.melee.resume(move,pending.yaw)
          if(time===800)q.edge(950,'mouse',false)
        }else if(['pointer','hidden','hand','authority','hurt','custody','support','down','travel','afterDrive','afterContact'].includes(name)){
          setup(100)
          const {controls,city,crowd,p}=walk,a=controls.activity
          const prior=a.read().status,hurt=crowd.encounters.hurt
          q.edge(0,'mouse',true)
          q.until('',name==='afterContact'?860:name==='afterDrive'?720:400)
          if(name==='pointer')controls.arbitration.service.cancelControl('primary','mouse','Mouse0','pointer')
          if(name==='hidden'){
            Object.defineProperty(document,'hidden',{configurable:true,value:true})
            document.dispatchEvent(new Event('visibilitychange'))
            delete document.hidden
            document.dispatchEvent(new Event('visibilitychange'))
          }
          if(name==='hand')a.sync('life',{hands:{owner:'life',id:'coffee',kind:'food',hands:1}})
          if(name==='authority')a.cancel(a.read().action.token,'lost')
          if(name==='hurt')crowd.encounters.hurt=p.elapsed
          if(name==='custody')a.sync('custody',{restraint:'detained'})
          if(name==='support')p.grounded=false
          if(name==='down')a.sync('world',{status:{...prior,down:true}})
          if(name==='travel')city.melee.travel()
          if(name.startsWith('after')){window.dispatchEvent(new Event('blur'));window.dispatchEvent(new Event('focus'))}
          q.until('',900)
          p.grounded=true;crowd.encounters.hurt=hurt
          if(name==='hand')a.sync('life',{hands:null})
          if(name==='custody')a.sync('custody',{restraint:'free'})
          if(name==='down')a.sync('world',{status:{...prior,down:!!prior.down}})
          q.edge(905,'mouse',false)
        }else if(name.startsWith('hold')||name==='blur'){
          setup(name.endsWith('hp')?time:100)
          q.edge(0,'mouse',true)
          if(name==='blur'){q.edge(659,'blur',true);window.dispatchEvent(new Event('focus'))}
          q.edge(name==='blur'||name.endsWith('hp')?800:time,'mouse',false)
          q.until('',name==='hold199'?299:Math.min(time,660)+180)
        }else if(name.startsWith('queued')){
          setup();tap(0);q.edge(300,'mouse',true);q.edge(time,'mouse',false)
        }else{
          q.isolate()
          const {x,y,z}=walk.p
          if(name.startsWith('run'))q.actor('R',{x:x-.42,z:z+.85,a:0},time)
          if(name==='wall')q.surface('wall',{min:[x-1.12,y+.1,z+.64],max:[x+.28,y+2.1,z+.84]},'stone')
          q.edge(0,'W',true);q.edge(0,'Shift',true)
          q.setVelocity('player',0,name==='below'?2.999:name==='exact'||name.startsWith('run')?3:5.8)
          if(name==='supersede')q.edge(0,'mouse',true)
          else if(name!=='walk')tap(0)
          const stop=name.startsWith('run')?1:300
          if(stop===1){q.edge(stop,'W',false);q.edge(stop,'Shift',false)}
          window.at200=q.until('',200).z
          if(name==='supersede')q.edge(200,'mouse',false)
          if(stop===300){q.edge(stop,'W',false);q.edge(stop,'Shift',false)}
          window.at300=q.read().z
          if(name==='wall')q.edge(300,'S',true)
        }
        q.record(wide)
        return {at200:window.at200,at300:window.at300}
      },{name,wide})
      if(name==='hold660')await capture(wide?'wind-wide':'wind-close',wide)
      const end=await page.evaluate(()=>q.until('',1850))
      const events=end.events.map(({event,kind,side,time,held,peak,stop,hp,downMs,played,reaction,gap})=>({event,kind,side,time,held,peak,stop,hp,downMs,played,reaction,gap}))
      const swings=events.filter(e=>e.event==='swing'),hits=events.filter(e=>e.event==='contact')
      console.log(name,wide,JSON.stringify([swings.map(e=>[e.kind,e.peak]),hits.map(e=>[e.hp,e.downMs,e.time,e.gap]),row.at200,row.at300,end.z]))
      save({name,wide,...row,...end})
      const trace={events,...row,z:end.z}
      if(wide)assert.deepEqual(trace,traces.get(name))
      else traces.set(name,trace)
    }
  }
  return traces
}

export function verify(traces){
  for(const [name,{events,at200,at300,z}] of traces){
    const all=k=>events.filter(e=>e.event===k)
    const swings=all('swing'),hits=all('contact'),n=+name.replace(/\D/g,'')
    const near=(a,b)=>assert(Math.abs(a-b)<=.02,name+' '+a+' expected '+b)
    if(name.startsWith('bag')){
      assert.deepEqual(swings.map(e=>e.peak),name==='bagCancel'?[]:[n===299?900:980],name)
      if(swings.length)assert.equal(swings[0].held,Math.min(660,n-100))
    }else if(name.startsWith('hold')){
      const release=name.endsWith('hp')?800:n,heavy=release>=200
      assert.deepEqual(swings.map(e=>e.peak),[Math.min(660,release)+(heavy?180:100)],name)
      assert.equal(all('breath').length,+(release>=660))
      assert(all('breath').every(e=>e.played))
      assert.equal(all('charge').length,+heavy)
      assert.equal(hits.length,1,name)
      assert.equal(hits[0].hp,(name.endsWith('hp')?n:100)-(heavy?40:20))
      assert.equal(hits[0].stop,heavy?80:40)
      if(heavy)assert.equal(hits[0].downMs,2400)
      assert.equal(all('finish')[0].time,swings[0].peak+(heavy?600:350))
    }else if(name.startsWith('queued')){
      assert.deepEqual(swings.map(e=>e.peak),[100,Math.max(n,450)+(n>=500?180:100)],name)
      assert.equal(swings[1].held,n-300)
      assert.equal(swings[1].side,n>=500?'R':'L')
    }else if(name.startsWith('run')){
      assert.deepEqual(swings.map(e=>e.peak),[300])
      assert.equal(hits.length,1,name)
      assert.equal(hits[0].hp,n-30)
      assert.equal(hits[0].downMs,2400)
      assert.equal(hits[0].stop,60)
      assert(hits[0].time>=250&&hits[0].time<350)
      near(at300,.85-Math.sqrt(.69**2-.42**2))
    }else if(name==='sprint'){near(at200,1.56);near(at300,2.14)}
    else if(name==='walk'){near(at300,1.74);assert(!swings.length)}
    else if(name==='wall'){near(at200,.35);near(at300,.35);assert(z<0)}
    else if(['below','exact','supersede'].includes(name))assert.equal(swings[0].kind,name==='below'?'straight':name==='exact'?'run':'heavy')
    else{
      assert.equal(swings.length,+name.startsWith('after'),name)
      assert.equal(hits.length,+(name==='afterContact'),name)
      assert.equal(all('cancel').length,1,name)
    }
  }
}
