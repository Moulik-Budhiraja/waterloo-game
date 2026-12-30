import assert from 'node:assert/strict'

export async function recovery(page,setup,views){
  for(const branch of ['sit','549','550','miss','block','boards','physics','travel','missing','meal','reject','early']){
    await setup(false)
    await page.evaluate(branch=>{
      const qa=walk.smartQA
      qa.start()
      const {row,key}=qa.fixture(),s=qa.service
      const query={actor:'a',origin:row.slots[1].approaches.front,access:true,level:0,destination:key,radius:3,
        route:()=>.36,verb:'smart-object-actions/'+(['meal','reject','early'].includes(branch)?'meal':'trial')}
      const choice=s.offers(query).find(o=>o.slots[0]==='1')
      if(!choice)throw Error('Unavailable')
      window.ask=(actor='a',serial=1)=>qa.send({query:{...query,actor},choice,producer:'court',serial,tick:0})
      window.bench=walk.site.furniture.items[31].matrix.toArray()
      window.token=ask()
      s.dispatch(0,0)
    },branch)
    await views(branch+'-start')
    const points={sit:[300,550,750,2750,2900,3100],549:[649],550:[650],miss:[650],block:[1499,1850],
      boards:[1000,2750],physics:[1000,1500],travel:[1250,3100],missing:[1250,3100],meal:[2800],reject:[3100],early:[3100]}
    for(const end of points[branch]){
      if(['travel','missing'].includes(branch)&&end===3100){
        await page.evaluate(async missing=>{
          const qa=walk.smartQA
          qa.detach()
          await walk.go(17.9,62.45,-.15,.34)
          walk.chase.distance=2.7;walk.chase.place(-.15,.34);walk.update(0,true);walk.render()
          qa.reload(record,missing)
          if(!missing&&qa.service.save().runs[0]?.since!==750)throw Error('Lost saved stay')
        },branch==='missing')
        await views(branch+'-north')
      }
      const state=await page.evaluate(async({branch,end})=>{
        const qa=walk.smartQA,s=qa.service,{key}=qa.fixture(),f=walk.site.furniture
        const go=async(x,z,y,p)=>{
          await walk.go(x,z,y,p);walk.chase.distance=2.7;walk.chase.place(y,p);walk.update(0,true);walk.render()
        }
        const check=(v,msg)=>{if(!v)throw Error(msg+' '+JSON.stringify([qa.trace(),qa.read()]))}
        const advance=qa.advanceTo
        if(branch==='sit'&&end===300){
          advance(100);check(ask()===token,'repeat');advance(120)
        }
        if(branch==='sit'&&end===3100){
          advance(3099);const b=ask('b');s.dispatch(310,3099);check(s.status(b).phase==='refused','early grant')
          advance(3100);const c=ask('b',2);s.dispatch(311,3100);check(s.status(c).phase==='approaching','late refusal')
        }
        if(['549','550','early'].includes(branch)){
          const t=branch==='early'?2749:+branch
          advance(t-1);s.cancel(token,'cancel',t)
        }
        if(branch==='miss'){advance(549);qa.block('contact')}
        if(branch==='block'){
          if(end===1499){advance(1000);qa.block('exit');s.cancel(token)}
          else {qa.block('');advance(1500)}
        }
        if(['boards','physics'].includes(branch)){
          if(end===1000){
            advance(990)
            if(branch==='boards'){f.set(31,{timber:false});check(!f.surface(31),'support remains')}
            else check(qa.takeover(),'transfer')
            advance(1000)
            check(!qa.read().layer,'competing layer')
            qa.detach()
          }else{
            advance(1500);f.set(31,{timber:true});s.cleared(token)
            advance(end);check(!s.settle(token,{id:'late'}),'late receipt')
            check(qa.replace(),'stale body')
          }
        }
        if(['travel','missing'].includes(branch)){
          if(end===1250){advance(end);window.record=s.save();check(record.runs[0].since===750,'stay')}
          else{
            advance(end);await go(28.05,81.58,1.32,.32)
          }
        }
        if(branch==='reject')qa.answer('rejected')
        if(branch==='meal'){
          advance(2750);window.record=s.save()
          check(qa.stale().status==='committed','stale')
          advance(2800)
          const receipt={id:'portion-1',meal:true}
          check(s.settle(token,receipt)&&!s.settle(token,receipt),'double delivery')
          const serial=qa.read().serial
          qa.reload(record);advance(3100)
          check(qa.read().serial===serial,'double write')
        }else advance(end)
        check(JSON.stringify(bench)===JSON.stringify(f.items[31].matrix.toArray()),'board moved')
        return {...qa.read(),excluded:qa.service.inspect(key)?.excluded,events:qa.trace().filter(e=>e.actor==='a').map(e=>[e.phase,e.ms])}
      },{branch,end})
      console.log(branch,end,state)
      await views(branch+'-'+end)
      const phases=state.events.map(e=>e[0])
      if(branch==='sit'){
        if(end===550)assert(state.soles.every(x=>Math.abs(x)<.002)&&state.errors.length===3&&state.errors.every(x=>x>=-.002&&x<=.005))
        if(end===3100)assert.deepEqual(state.events,[['reserved',0],['approaching',0],['entering',300],['contact',550],['active',750],['completed',2750],['exiting',2750],['unload',2900],['released',3100]])
      }else if(['549','550','miss'].includes(branch)){
        assert.deepEqual(phases,['reserved','approaching','entering',branch==='miss'?'missed':'cancelled','recovering','released'])
        assert.equal(state.events.at(-1)[1],end)
      }else if(branch==='block'){
        assert.equal(phases.filter(p=>p==='exitBlocked').length,1)
        assert.deepEqual(state.excluded,end===1499?['1']:[])
        if(end===1850)assert.deepEqual(state.events.at(-1),['released',1850])
      }else if(branch==='travel'&&end===3100){
        assert.equal(phases.filter(p=>p==='contact').length,1)
        assert.equal(phases.filter(p=>p==='completed').length,1)
        assert.deepEqual(state.excluded,[])
      }else if(branch==='meal'){
        assert.equal(state.resultCount,1);assert.equal(state.fact.receipt,'portion-1')
        assert.equal(phases.filter(p=>p==='completed').length,1)
      }else{
        assert(!phases.includes('completed'))
        if(end===points[branch].at(-1)){
          assert(phases.includes('interrupted'))
          if(branch==='early')assert.equal(state.resultCount,0)
          if(branch==='reject')assert.equal(state.resultCount,1)
          if(branch!=='missing')assert.deepEqual(state.excluded,[])
        }
      }
      assert.equal(state.hunger,branch==='meal'?0:180)
    }
  }
}
