export function consumers(create,attach,baseline,town){
  const U=29827983
  const contracts={
    'mission-contacts':['text','promise','help'],wagering:['loan','default','repay','insult'],
    'heist-planning':['betrayal'],'outings-with-friends':['promise','visit'],
    'social-join-a-club':['visit'],'social-roommates':['help','insult'],
    'quest-roommate-dispute':['insult'],'comp-student-elections':['vouch'],
    'crime-campus-pranks':['victim'],'quest-borrowed-money':['loan','default','repay'],
    'social-volunteering':['help','vouch'],'quest-revenge-request':['betrayal'],
    'social-mentoring':['help','vouch'],'quest-court-date':['promise','miss'],
    'quest-replacing-id':['promise','help'],'reputation-and-gossip':['witness'],
    'messaging-backend':['text','reply'],'lawyers-and-legal-aid':['vouch'],
    'job-search-and-hiring':['vouch','hire'],'phone-calls':['call'],
    'dating-and-romance':['date','date','agree','breakup'],
    'resident-death-and-aftermath':['death'],'victim-aftermath-and-retaliation':['victim','apology'],
    'private-club-access':['vouch'],'recipe-discovery':['visit'],'resident-chat-groups':['warm'],
    'social-life-and-meetups':['visit','miss'],'couples-and-dating':['date','date','agree','breakup'],
    'life-events-and-ageing':['death'],'grudges-and-revenge':['betrayal','apology'],
    'resident-dialogue':['opening','warm','insult'],'paired-social-touch':['warm'],'phone-dating-app':['flirt']
  }
  const extra={'quest-help-moving':['move','miss','insult'],'dog-behaviour':['dog','identify','retract'],
    'witness-reporting':['report','witness'],'person-recognition-labels':['known']}
  function eq(a,b,label){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label+' '+JSON.stringify([a,b]).slice(0,500))}
  eq(Object.keys(contracts).sort(),[...baseline].sort(),'consumer inventory')
  const context={firstHand:true,open:true,eligible:true,qualified:true,reachable:true,topic:true,capacity:true,evidence:true,danger:false}
  function run(name,steps,player){
    const r=create(U),a=player?'player':r.role('Waterloo',0),b=r.role('Kitchener',0),c=r.role('term',0),s=attach(r)
    const check=(x,y)=>eq(x,y,name)
    const changes=[],off=s.subscribe({id:b},e=>changes.push(e)),results=[]
    const expected=()=>Object.fromEntries([a,b].filter(x=>x!=='player').map(x=>[x,r.get(x).revision]))
    const list=()=>[s.contacts(b),s.contacts(a),s.contacts(b,{stage:'friend'})]
    let i=0
    function send(owner,kind,extra={}){
      const fact=String(++i),serial=r.serial(owner)+1
      const event={kind,actor:a,subject:b,minute:U,owner,receipt:fact,fact,...extra}
      const write=n=>s.apply(owner,n,expected(),[event]).status
      check(write(serial),'committed')
      const prior=list(),count=changes.length
      check(write(serial),'duplicate')
      check(list(),prior)
      check(write(serial+1),'invalid')
      check(list(),prior)
      check(changes.length,count)
      check(s.contacts(b,{stage:'friend'}).every(e=>e.stage==='friend'&&e.to===a),true)
      check(s.read(b,c).stage,'stranger')
    }
    send('visits','visit');send('visits','visit')
    check(s.read(b,a).tuple,[2,4,2,0,0])
    check(s.contacts(b,{stage:'friend'}).map(e=>e.to),[a])
    check(s.read(b,a).met,true)
    changes.length=0
    for(const kind of steps){
      const owner=name==='quest-help-moving'?'quest-system':name
      if(['text','vouch','hire','report'].includes(kind)){
        check(s.decide(kind,b,a,context).allowed,kind!=='report')
      }else if(kind==='known')check(r.known(b,a).id,a)
      else if(kind==='death'){
        const die=()=>r.commit('life-events-and-ageing',1,{[b]:r.get(b).revision},[{kind:'death',id:b}]).status
        check(die(),'committed')
        const prior=list()
        check(die(),'duplicate');check(list(),prior)
        check(s.contacts(a,{living:false})[0].stage,'friend')
        check(s.decide('text',b,a,context).allowed,false)
      }else if(kind==='dog'){
        const ownership={dog:'pet',ownerAtContact:b},damage={dog:'pet',damage:'hit'},perception={observer:b,evidence:'seen',identified:false}
        send(owner,kind,{...ownership,...damage,...perception})
        check(s.read(b,a).tuple,[2,4,2,0,0])
      }else if(kind==='identify'||kind==='retract'){
        send('suspect-identification',kind,{observer:b,evidence:'seen',identified:true})
        check(s.read(b,a).tuple,kind==='identify'?[2,-2,-3,0,0]:[2,4,2,0,0])
      }else{
        const romance={ages:[r.get(a)?.age??28,r.get(b).age],eligible:true,consent:[true,true],related:false,interested:[true,true]}
        const options={date:romance,agree:romance,flirt:romance,opening:{encounter:'talk'},warm:{encounter:'talk'},
          reply:{message:'question',response:'answer'},loan:{loan:'rent'},default:{loan:'rent'},repay:{loan:'rent'},
          promise:{promise:'plan'},help:{promise:'plan'},miss:{promise:'plan'},witness:{observer:b,identified:true,evidence:'sight'}}
        send(owner,kind,options[kind])
        if(kind==='agree')check(s.read(b,a).partner,true)
        if(kind==='breakup')check(s.read(b,a).partner,false)
        if(kind==='betrayal')check(s.read(b,a).stage,'rival')
        if(kind==='witness'&&name==='witness-reporting'){
          check(s.decide('report',b,a,{...context,receipt:String(i)}).allowed,false)
          check(s.decide('report',b,a,context).allowed,true)
        }
        if(name==='quest-help-moving')check(s.read(b,a).tuple,({move:[3,7,4,0,1],miss:[3,4,2,0,1],insult:[3,2,1,0,1]})[kind])
      }
      results.push([s.read(a,b).tuple,s.read(b,a).tuple,s.read(b,a).stage,s.obligations(b,a,null,10)])
    }
    if(steps.some(k=>!['text','vouch','hire','known','report'].includes(k)))check(changes.length>0,true)
    off();off()
    return results
  }
  for(const [name,steps] of Object.entries({...contracts,...extra}))eq(run(name,steps,true),run(name,steps,false),name+' roles')
  const r=create(U,town),s=attach(r)
  eq(s.read('p0003','p0004').label,'housemates','roommates')
  eq(s.read('p0001','p0002').partner,true,'family')
  return {consumers:baseline.length,extra:Object.keys(extra)}
}
