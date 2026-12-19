// The same assertions run against both the page service and Node fixtures.
export function cases({town,api,n,counts}){
  const equal=(a,b,label='')=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+' '+JSON.stringify(a)?.slice(0,200)+' vs '+JSON.stringify(b)?.slice(0,200))}
  const id='p0003',bea='p0004',s=api.service
  if(n===1){
    const snap=s.snapshot()
    const group=(rows,field)=>{const map={};for(const r of rows){const k=field(r);map[k]=(map[k]??0)+1}return Object.entries(map).sort()}
    const original=new Set(town.people.map(p=>p.id)),families=new Set(town.households.map(h=>h.id))
    const people=snap.people.filter(p=>original.has(p.id)),households=snap.households.filter(h=>families.has(h.id))
    const items=snap.items.filter(i=>original.has(i.owner)||families.has(i.owner))
    const edges=snap.edges.filter(([key])=>JSON.parse(key).every(id=>original.has(id)))
    equal(people.length,counts.people);equal(new Set(people.map(p=>p.name)).size,counts.names)
    equal(group(people,p=>p.duty),Object.entries(counts.duties).sort())
    equal(group(people,p=>p.shift?'['+p.shift.join(', ')+']':'None'),Object.entries(counts.shifts).sort())
    equal(households.length,counts.households);equal(group(households,h=>h.members.length),Object.entries(counts.sizes).sort())
    equal(households.filter(h=>!h.offMap).map(h=>h.home),[219956329,565144326])
    equal(new Set(households.map(h=>h.unit)).size,1000)
    equal(edges.length,counts.pairs*2)
    equal(group(town.edges,e=>e[1]),Object.entries(counts.edges).sort())
    for(const [a,label,b] of town.edges){
      equal(s.edge(a,b).label,label);equal(s.edge(b,a).label,({parentOf:'childOf',lodgesWith:'hosts'})[label]??label)
    }
    const map=new Map(items.map(i=>[i.id,i]))
    equal(map.size,counts.fleet+people.length)
    for(const p of people){equal(s.members(p.household).includes(p.id),true);equal(map.get(p.wallet).owner,p.id)}
    for(const h of households)for(const member of h.members)equal(s.get(member).household,h.id)
    for(const v of town.fleet){
      const i=map.get(v.id)
      equal(i.owner,v.household);equal(i.permitted,v.permitted);equal(s.household(v.household).vehicles.includes(v.id),true)
    }
    equal(s.get(id).duty,'student');equal(s.household(s.get(id).household).home,565144326)
    equal(s.edge(id,bea).label,'housemates')
    for(const who of ['p0001','p0002'])equal(s.edge(id,who).label,'friend')
    equal(s.needs('player'),undefined)
    const a=api.isolated(1023),b=api.isolated(1023),other=structuredClone(town)
    for(const k of ['people','households','fleet','edges'])other[k].reverse()
    for(const [model,x,y] of [[a,town,other],[b,other,town]]){
      equal(model.register('town',1,x),true);equal(model.register('town',1,y),false)
    }
    equal(a.snapshot(),b.snapshot())
    for(const corrupt of [t=>t.people.push(t.people[0]),t=>t.people[0].household='missing',t=>t.households[0].members.pop(),t=>t.fleet[0].permitted.push('unknown')]){
      const bad=structuredClone(town),fixture=api.isolated(1023)
      corrupt(bad);let rejected=false
      try{fixture.register('bad',1,bad)}catch{rejected=true}
      equal(rejected,true);equal(fixture.snapshot().people.length,0)
    }
  }else if(n===2){
    const a=api.reset(),b=api.reset()
    const drink={kind:'relief',id,need:'thirst'}
    for(const [minute,value,status] of [[1067,134,'ordinary'],[1068,135,'due'],[1113,180,'urgent']]){
      a.advanceTo(minute);equal(a.needs(id).thirst,value);equal(a.needs(id).ranked.find(r=>r.name==='thirst').status,status)
    }
    equal(a.needs(id).hunger,270)
    for(let i=1;i<=90;i++)b.advanceTo(1023+i)
    const skip=api.reset();skip.advanceTo(1113);equal(skip.needs(id),b.needs(id))
    equal(a.commit('drink',1,{[id]:0},[drink]).status,'committed')
    equal(a.commit('drink',1,{[id]:0},[drink]).status,'duplicate')
    a.advanceTo(1023);a.advanceTo(1113);equal(a.needs(id).thirst,0);equal(a.needs(id).hunger,270)
    b.advanceTo(1023+2880);equal(b.needs(id).ranked.map(r=>r.value),[360,180,240,960,1440,2880])
    const c=api.reset();c.advanceTo(1068);c.commit('drink',1,{[id]:0},[drink]);c.advanceTo(1113);equal(c.needs(id).thirst,45)
    const worker=town.people.find(p=>p.shift?.[0]===1320)
    equal([1319,1320,1799,1800].map(time=>api.working({time},worker)),[false,true,true,false])
  }else if(n===3){
    const wallet=s.get(id).wallet
    const lend={kind:'possession',id,item:wallet,from:id,holder:bea,revision:0}
    equal(s.commit('loan',1,{[id]:0},[lend]).status,'committed')
    equal(s.commit('loan',2,{[id]:0},[lend]).status,'stale')
    for(const holder of [wallet,'missing'])equal(s.commit('loan',2,{[id]:1},[{...lend,from:bea,revision:1,holder}]).status,'invalid')
    equal(s.save().sequence,1)
  }else if(n==='observe'){
    for(let i=1;i<=34;i++){
      const actor=i===34?'player':bea
      const event={kind:'observation',id,subject:id,actor,source:id,channel:'sight',place:'Lester/0',event:'visit',outcome:String(i),objects:[]}
      equal(s.commit('visits',i,{[id]:i},[event],actor).status,'committed')
    }
  }else if(n==='restore'){
    equal(s.recall(id).map(m=>Number(m.outcome)),Array.from({length:33},(_,i)=>34-i))
    equal(s.save().marks.loan,1);equal(s.save().marks.visits,34)
    equal(s.possessions(bea).filter(i=>i.id===s.get(id).wallet).map(i=>[i.owner,i.holder]),[[id,bea]])
  }else throw Error('Unknown case')
}
