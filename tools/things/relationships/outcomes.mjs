export function outcomes(n,town,create,attach,cityFixture){
  const U=29827983,A='player',B='p0003',C='p0004',M=Number.MAX_SAFE_INTEGER
  const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({actual:a,expected:b}).slice(0,500))}
  const context={reachable:true,topic:true,firstHand:true,open:true,qualified:true,eligible:true,referral:false,
    capacity:true,evidence:true,danger:false}
  function trial(a=A,b=B){
    const r=create(U,town),s=attach(r),owner='fixture'
    let i=0
    const revisions=()=>Object.fromEntries([a,b].filter(x=>x!==A).map(x=>[x,r.get(x).revision]))
    const fact=(kind,extra={})=>({kind,actor:a,subject:b,minute:r.minute(),fact:String(++i),receipt:String(i),...extra})
    const send=(kind,extra={},status='committed')=>{
      const result=s.apply(owner,r.serial(owner)+1,revisions(),[fact(kind,extra)])
      eq([kind,result.status],[kind,status])
    }
    function seed(from,to,tuple){
      const delta=Object.fromEntries(['familiarity','liking','trust','interest','favours'].map((f,i)=>[f,tuple[i]??0]))
      eq(r.commit('seed',r.serial('seed')+1,{[from]:r.get(from).revision},[{kind:'relationship',id:from,to,delta}]).status,'committed')
    }
    const scores=()=>s.read(b,a).tuple
    const gates=()=>['text','vouch','hire'].map(k=>s.decide(k,b,a,context).allowed)
    return {r,s,send,seed,scores,gates,revisions,fact}
  }
  const loan={loan:'cash'},dog={dog:'pet',damage:'contact',ownerAtContact:B,observer:B,evidence:'seen',identified:true}
  if(n===5){
    const t=trial(),{r,s,send,scores,gates}=t
    send('loan',loan);eq(scores(),[1,2,1,0,1])
    eq(s.apply('fixture',1,{},[t.fact('loan',loan)]).status,'duplicate')
    send('partial',loan);eq(scores(),[1,2,1,0,1])
    send('move');eq(scores(),[2,5,3,0,2]);eq(s.read(B,A).stage,'friend')
    eq(s.read(A,B).tuple,[2,1,0,0,0]);eq(gates(),[true,true,true])
    eq(s.decide('text',C,A,context).allowed,false)
    send('miss',{promise:'appointment'});eq(scores(),[2,2,1,0,2]);eq(gates(),[true,false,true])
    const prior=r.save()
    send('dog',dog);eq(scores(),[2,-4,-3,0,2]);eq(s.read(B,A).stage,'rival');eq(gates(),[false,false,false])
    const second=create(U,town,prior),service=attach(second)
    const correct=(kind,identified,status='committed')=>eq(service.apply('fixture',second.serial('fixture')+1,
      {[B]:second.get(B).revision},[t.fact(kind,{...dog,identified})]).status,status)
    correct('dog',false);eq(service.read(B,A).tuple,[2,2,1,0,2])
    correct('identify',true);eq(service.read(B,A).tuple,scores())
    correct('identify',true,'invalid');eq(service.read(B,A).tuple,scores())
    correct('retract',false);eq(service.read(B,A).tuple,[2,2,1,0,2])
    const empty=trial()
    for(const bad of [{damage:''},{ownerAtContact:C},{dog:''},{observer:C}])empty.send('dog',{...dog,...bad},'invalid')
    empty.send('loan',{},'invalid');eq(empty.scores(),[0,0,0,0,0])
  }
  if(n===6){
    const {r,s,send,fact,revisions}=trial(),payments=[]
    send('loan',loan);eq(s.read(A,B).trust,0);eq(s.read(B,A).favours,1)
    send('default',loan);send('default',loan,'invalid')
    eq(s.read(A,B).tuple,[1,-2,-3,0,0])
    const before=r.save(),old=s.save(),payment=fact('repay',loan)
    payments.push(payment.receipt)
    eq(s.apply('fixture',3,revisions(),[payment]).status,'committed')
    eq(s.read(A,B).tuple,[1,-1,-1,0,0]);eq(s.read(B,A).favours,0)
    for(const saved of [old,s.save(),undefined]){
      const next=create(U,town,r.save()),service=attach(next,saved)
      eq(service.apply('fixture',3,revisions(),[payment]).status,'duplicate')
      eq(service.read(A,B).tuple,[1,-1,-1,0,0]);eq(service.read(B,A).favours,0)
    }
    const missing=attach(create(U,town,before),s.save())
    eq(missing.read(B,A).favours,1);eq(missing.read(A,B).trust,-3);eq(payments.length,1)
    const t=trial()
    t.send('loan',loan);t.send('loan',{actor:B,subject:A,loan:'reverse'})
    const ret={actor:B,subject:A,obligation:t.s.obligations(B,A,null,1)[0].key}
    t.send('redeem',ret);t.send('redeem',ret,'invalid')
    eq([t.s.read(A,B).favours,t.s.read(B,A).favours,t.s.read(A,B).trust],[1,0,2])
    const snap=s.save()
    eq(s.apply('fixture',4,{[B]:0},[fact('visit')]).status,'stale')
    eq(s.apply('fixture',5,revisions(),[fact('visit')]).status,'invalid')
    eq(s.apply('fixture',4,revisions(),[fact('visit'),fact('bad')]).status,'invalid')
    eq(s.save(),snap)
    let calls=0,nested
    s.subscribe(undefined,()=>{throw Error('observer')})
    s.subscribe({id:B},()=>{nested=s.apply('fixture',5,revisions(),[fact('visit')]).status;calls++})
    send('visit');eq([calls,nested], [1,'invalid'])
  }
  if(n===7){
    const yes={eligible:true,related:false,ages:[28,26],consent:[true,true],interested:[true,true]}
    const t=trial(B,C)
    t.send('date',yes);t.send('date',yes)
    for(const [a,b] of [[B,C],[C,B]])eq([t.s.read(a,b).tuple,t.s.read(a,b).stage],[[3,4,2,4,0],'friend'])
    t.send('agree',yes);eq(t.s.read(B,C).stage,'partner')
    eq(attach(create(U,town,t.r.save()),t.s.save()).read(C,B).partner,true)
    t.send('breakup')
    for(const [a,b] of [[B,C],[C,B]])eq([t.s.read(a,b).tuple,t.s.read(a,b).stage],[[3,2,2,0,0],'acquaintance'])
    const u=trial(B,C)
    for(let i=0;i<2;i++)u.send('date',{...yes,interested:[true,false]})
    eq([u.s.read(B,C).interest,u.s.read(C,B).interest],[4,0]);u.send('agree',yes,'invalid')
    for(const extra of [{consent:[false,true]},{ages:[17,18]},{eligible:false},{related:true},{ages:[]},{}]){
      const v=trial(B,C),guard={...yes,...extra}
      if(extra.eligible===false)delete guard.eligible
      for(const [a,b] of [[B,C],[C,B]])v.seed(a,b,[0,3,1,3])
      v.send('agree',guard,'invalid');v.send('flirt',guard)
      if(Object.keys(extra).length){eq(v.scores()[3],3);v.send('agree',guard,'invalid')}
      else{v.send('agree',{...yes,ages:[18,18]});eq(v.s.read(C,B).partner,true)}
    }
    const f=trial()
    f.send('flirt',{...yes,interested:[true,false]});eq([f.s.read(A,B).interest,f.scores()[3]],[1,0])
    f.send('insult');eq(f.scores(),[0,-2,-1,0,0]);f.send('betrayal');eq(f.scores(),[0,-8,-4,0,0])
    const w=trial()
    w.send('warm');w.r.advanceTo(U+1);w.send('warm');eq(w.scores(),[2,1,0,0,0])
    w.r.advanceTo(U+177);w.send('warm');eq(w.scores(),[3,2,0,0,0])
  }
  if(n===8){
    const setup=()=>{
      const t=trial(),city=cityFixture(t.r)
      const customer={id:1116,x:461.62,z:-688.55,place:'Lester'}
      return {...t,city,customer}
    }
    for(const witnesses of [[499],[]]){
      const {city,customer,r,s}=setup()
      city.incident('Assault',25,witnesses,1116)
      const v=r.resolve('city',1116),w=r.resolve('city',499)
      eq([s.read(v,A).tuple,city.remember(1116).hits],[[0,-4,-2,0,0],1])
      eq([city.data.owed,city.data.reports,city.order(customer)],[witnesses.length*25,witnesses.length,false])
      eq(Object.keys(city.data.people).length,1+witnesses.length)
      if(witnesses.length){
        eq([s.read(w,A).tuple,city.remember(499).hits],[[0,-1,-1,0,0],0])
        eq(city.apologize(1116),false);city.repay()
      }
      eq(city.apologize(1116),true);eq([s.read(v,A).tuple,city.remember(1116).hits],[[0,-3,0,0,0],1])
      city.incident('Assault',25,[],1116);eq(city.apologize(1116),false)
      eq(city.remember(1116).hits,2)
    }
    for(const paid of [true,false]){
      const {city,customer,r,s}=setup()
      if(paid)eq(city.order(customer),true)
      eq(city.purchase('meal'),true)
      eq(paid?city.handoff(1116):city.share(1116,city.data.item,undefined),true)
      eq(s.read(r.resolve('city',1116),A).tuple,[0,1,1,0,0])
    }
    const t=trial(),report=(extra={},to=A)=>t.s.decide('report',B,to,{...context,...extra}).allowed
    t.seed(B,A,[2,3,2]);eq(report(),false);t.seed(B,A,[0,0,-1]);eq(report(),true)
    t.seed(B,A,[0,0,1]);t.seed(B,C,[1,3,2]);eq(report({victim:C}),true)
    eq([report({danger:true}),report({},null),report({evidence:false,danger:true}),report({capacity:false},null)],[true,true,false,false])
    t.send('witness',{receipt:'interrupted'})
    eq(report({receipt:'interrupted'}),false);eq(report(),true)
    eq(t.r.recall(B,{kind:'call'}).length,0)
    for(const [tuple,expected] of [
      [[0,2,0,0,M],false],[[1,2,-1,0,M],false],[[1,1,0],false],[[1,2,0],true],[[1,1,0,0,1],true],
      [[M,M,M,M,M],true],[[1,-M,-M],false]]){
      const x=trial();x.seed(B,A,tuple);eq(x.gates()[0],expected)
    }
    for(const tuple of [[1,3,2],[2,2,2],[2,3,1],[2,3,2],[M,M,M],[0,0,0],[1,-M,-M]]){
      const x=trial(),pass=tuple[0]>=2&&tuple[1]>=3&&tuple[2]>=2
      x.seed(B,A,tuple);eq(x.gates()[1],pass);eq(x.s.decide('report',B,A,context).allowed,!pass)
    }
    for(const [tuple,direct,referral] of [[[0,0,0],false,true],[[1,0,-1],false,false],[[1,0,0],false,true],
      [[1,0,1],true,true],[[1,-4,1],false,false],[[1,-3,1],true,true],[[M,M,M],true,true],[[1,-M,-M],false,false]]){
      const x=trial();x.seed(B,A,tuple);eq(x.gates()[2],direct);eq(x.s.decide('hire',B,A,{...context,referral:true}).allowed,referral)
    }
  }
}
