// Milestone 2's acceptance trials. The fixtures supply positions, journeys,
// homes and confirmed meetings only. Every answer comes from the game's rules.
// Run against the same services in the game page and in Node.
const A='player',B='p0003',C='p0004',D='p0001',U=Date.parse('2026-09-17T21:03:00Z'),M=60000,DAY=86400000
const pair=(a,b)=>JSON.stringify([a,b].sort())
const point={key:'outside',level:0,x:461.62,y:11.42875,z:-688.55}
const walk={activity:'a walk',place:'308 Lester Street',point}
export const couples={
  4:['date','refused','silent'],
  5:['return-1','return','return+1','reach','cancel','withdraw','weather','busy','tomorrow'],
  6:['agree','liking','trust','interest','no','imported'],
  7:['neglect','calls','visit'],
  8:['move','lost','full','trust','early','withdrawn','player']}

export function setup(game,mode,eq,{ties=[],grants=false,start=U,residents,housing}={}){
  const people=[A,B,C,D],town=structuredClone(game.homes.town)
  town.edges=[]
  for(const p of town.people){p.shift=null;p.languages=['en']}
  residents?.(town)
  const f=game.phoneQA.fixture(start),clock=f.clock,r=game.residents.isolated(start/M,town)
  const source=structuredClone(r.socialSource())
  for(const [a,b,[familiarity,liking,trust,interest,favours],label] of ties)
    source.ties.push([JSON.stringify([a,b]),{met:true,familiarity,liking,trust,interest,favours,...(label?{label}:{})}])
  const social=game.relationshipProbe.reset({...r,socialSource:()=>source})
  const lines=game.phoneQA.isolated(r,undefined,[],()=>{}),route=game.phoneQA.provider(f.phone,lines,()=>'outside')
  const phone={...lines,...f.phone,...route,subscribe(a,fn){
    const off=lines.subscribe(a,fn),off2=a===A?f.phone.subscribe(fn):null
    return ()=>{off();off2?.()}
  }}
  function contact(kind,from,to){
    const serial=lines.revision()+1
    eq(typeof lines.exchange({producer:'test',event:'contact'+serial,serial,instant:clock.now().instant,expected:serial-1,
      from,to,kind,left:'give',right:'accept',origin:'meeting'}),'object')
  }
  if(grants)contact('trade',A,B)
  // Residents hear each committed instant first, as they do in the game.
  clock.subscribe('trial',e=>{
    r.advanceTo(Math.floor(('instant' in e?e.instant:e.reached)/M))
    if('instant' in e)state.each?.(e.instant)
  })
  const state={at:()=>({point,connected:true}),journey:()=>({route:'here',duration:0}),online:()=>true,meet:()=>false,open:()=>true,verdict:()=>undefined,stops:[],events:[],released:[]}
  const access={online:a=>state.online(a),position:(a,s,t)=>state.at(a,t),quote:(a,s,t)=>state.journey(a,s,t),boundaries:()=>state.stops,release:a=>state.released.push(a)}
  let msg,d
  function load(saved,history){
    d?.stop();msg?.stop()
    msg=game.messagingQA.reset(clock,r,social,phone,access,history)
    d=game.datingQA.reset(r,social,msg,phone,clock,town,saved)
    d.attach('trial',{current:()=>[],subscribe:()=>()=>{},exchange:(a,b,t)=>state.meet(a,b,t),open:()=>state.open(),
      verdict:(key,a)=>state.verdict(a),...(housing?{housing}:{})})
    for(const a of people)d.subscribe(a,e=>state.events.push(e))
  }
  load()
  const advance=t=>{eq(f.advanceTo(start+t),start+t);msg.update()}
  const command=(op,actor,to,fields,expected='committed')=>{
    const producer='trial/'+actor,serial=msg.serial(producer)+1
    const c={actor,to,producer,serial,event:producer+serial,expected:msg.revision(),instant:clock.now().instant,...fields}
    eq(msg.command(op,c).status,expected)
    return c
  }
  const change=(a,extra={})=>eq(d.issue(a,'profile',a,{enrolled:false,publish:true,open:true,willing:true,activity:'walks',prompt:false,...extra}),'committed')
  for(const a of people)change(a)
  const reload=(saved=d.save(),history=msg.save())=>load(structuredClone(saved),structuredClone(history))
  const x={f,r,social,clock,state,phone,advance,command,change,reload,contact,
    get d(){return d},get msg(){return msg},
    score:(a,b)=>[...social.read(a,b).tuple],
    seat:(n=0)=>msg.save().plans[n]?.seats[0]?.status,
    count:type=>state.events.filter(e=>e.type===type&&e.actor===A).length,
    // A confirmed call or visit that ended right now, from its own owner.
    talked(kind,a,b){
      const key=[kind,a,b,r.minute()].join('/'),ids=[a,b].filter(v=>v!==A)
      eq(social.apply(key,1,Object.fromEntries(ids.map(v=>[v,r.get(v).revision])),[{kind,actor:a,subject:b,minute:r.minute(),receipt:key,fact:key}]).status,'committed')
    },
    // A partnership that already exists when the trial starts.
    partners(a,b,since,last=since){
      const s=d.save()
      s.couples.pacts[pair(a,b)]={a,b,since,contact:last,together:last,slow:{[a]:false,[b]:false},requests:[]}
      reload(s)
      eq(d.together(a).partner,b)
    },
    close(){d.stop();msg.stop();route.stop();lines.stop();social.stop();r.stop();f.phone.stop();clock.stop()}}
  return x
}
export const known=(a,b,tuple,label)=>[[a,b,tuple,label],[b,a,tuple,label]]

export function couple(n,mode,game=globalThis.walk){
  function eq(a,b,what=''){if(JSON.stringify(a)!==JSON.stringify(b))throw Error([n,mode,what].join(' ')+' got '+JSON.stringify(a)+' expected '+JSON.stringify(b))}
  const open=options=>setup(game,mode,eq,options)
  // Check 4's first half, shared by check 5: pick a walk, send it, get a yes.
  function invite({alternatives=[U+90*M],before}={}){
    const x=open({ties:known(A,B,[2,3,1,0,0]),grants:true})
    before?.(x)
    const draft=x.d.planner(A,B)
    draft.select({...walk,start:U+30*M,end:U+60*M,alternatives})
    eq(draft.view().choice.activity,'a walk')
    x.advance(32);eq(draft.view().preview?.start===U+30*M,false,'draft early')
    x.advance(33);eq(draft.view().preview.start,U+30*M,'draft');eq(draft.view().settled,false)
    x.advance(199);eq(draft.view().settled,false)
    x.advance(200);eq(draft.view().settled,true,'settled')
    x.advance(1000);eq(draft.send(),'committed')
    return x
  }
  function booked(options){
    const x=invite(options)
    x.advance(1917);eq(x.msg.save().lines[0].read,undefined)
    x.advance(1918);eq(x.msg.save().lines[0].read,U+1918,'read')
    x.advance(2517);eq(x.msg.save().lines.length,1)
    x.advance(2518)
    const s=x.msg.save()
    eq([s.lines.length,s.lines[1].delivered,s.lines[1].action.decision],[2,U+2518,'accept'])
    eq([s.plans[0].trips.map(t=>t.actor),x.seat()],[[A,B],'booked'])
    eq([x.score(A,B),x.score(B,A)],[[3,5,1,0,0],[3,4,1,0,0]],'promise')
    eq(x.d.date(A,B).status,'booked')
    return x
  }
  const evening=x=>x.d.evenings(A)
  let x
  try{
    if(n===4){
      x=booked()
      if(mode==='refused')x.state.verdict=a=>a===B?false:undefined
      x.reload();eq(x.seat(),'booked','after reload')
      x.advance(30*M);eq([x.seat(),x.d.date(A,B).status],['kept','kept'])
      const key=x.d.date(A,B).key
      if(mode!=='silent')eq(x.d.issue(A,'reply',B,undefined,{key,yes:true}),'committed')
      if(mode==='date')eq(x.d.issue(B,'reply',A,undefined,{key,yes:true}),'committed')
      x.advance(60*M-1);eq(x.d.date(A,B).status,'kept');x.reload()
      x.advance(60*M);eq([x.seat(),evening(x).map(e=>e.status)],['completed',['completed']])
      const expected=()=>[x.score(A,B),x.score(B,A)]
      const result=mode==='date'?[[4,7,2,2,0],[4,6,2,2,0]]:mode==='refused'?[[4,7,2,2,0],[4,6,2,0,0]]:[[4,7,2,0,0],[4,6,2,2,0]]
      eq(expected(),result,'completed date')
      for(let i=0;i<2;i++){x.reload();x.d.update();x.advance((61+i)*M);x.d.update()}
      eq(expected(),result,'replay');eq(evening(x).length,1)
      // Good dates earn another invitation. A refusal never does.
      const sent=()=>x.msg.save().lines.filter(l=>l.offer).length
      for(let i=1;i<=30;i++){x.advance(DAY+i*15*M);x.d.update()}
      eq(sent(),mode==='refused'?1:2,'next invitation')
      return {mode,score:expected(),invitations:sent()}
    }
    if(n===5){
      if(mode==='reach'){
        // Move the guest by exactly the spec's distances and barriers.
        const cases=[[[3,0],1],[[3.001,0],0],[[0,1],1],[[0,1.001],0],[[0,0,1],0],[[0,0,0,false],0],[[0,0,0,true],1]]
        const seen=[]
        for(const [[east,up,level=0,connected=true],ok] of cases){
          x=booked();x.state.at=a=>a===B?{point:{...point,x:point.x+east,y:point.y+up,level},connected}:{point,connected:true}
          x.advance(30*M);eq(x.seat(),ok?'kept':'booked',[east,up,level,connected].join())
          seen.push(x.seat());x.close()
        }
        x=undefined
        return {mode,seen}
      }
      if(mode.startsWith('return')){
        const back=45*M+({'return-1':-1,return:0,'return+1':1})[mode]
        x=booked();x.state.stops=[U+back]
        x.state.at=(a,t)=>a===B&&t<U+back?undefined:{point,connected:true}
        x.advance(35*M-1);eq(x.msg.plan(A,1).seats[0].ask,false)
        x.advance(35*M);eq(x.msg.plan(A,1).seats[0].ask,true,'question')
        x.advance(45*M-1);eq(x.seat(),back<45*M?'kept':'booked')
        x.advance(46*M)
        if(back<45*M){
          eq(x.seat(),'kept')
          x.advance(60*M);eq(x.seat(),'completed')
          eq(x.score(B,A),[4,6,2,0,0],'late')
          for(let i=1;i<=30;i++){x.advance(DAY+i*15*M);x.d.update()}
          eq(x.msg.save().lines.filter(l=>l.offer).length,1,'late guest invites nobody')
        }else{
          eq([x.seat(),evening(x)[0].status],['missed','missed'])
          eq([x.score(A,B),x.score(B,A)],[[3,2,-1,0,0],[3,4,1,0,0]],'miss')
          x.reload();x.advance(47*M);eq(x.score(A,B),[3,2,-1,0,0],'one miss')
        }
        return {mode,seat:x.seat(),score:x.score(A,B)}
      }
      if(mode==='busy'||mode==='tomorrow'){
        const later=mode==='busy'?90*M:30*M+DAY+1
        x=invite({alternatives:[U+later],before(x){x.state.journey=a=>({route:'here',duration:0,freeAt:a===B?U+60*M:U})}})
        x.advance(5521)
        if(mode==='busy'){
          eq(x.msg.save().lines.length,1);x.advance(5522)
          const l=x.msg.save().lines[1]
          eq([l.sent,l.action.decision,l.offer.start],[U+5522,'counter',U+90*M])
          eq(evening(x),[]);eq(x.msg.save().plans[0].trips,[])
          x.command('read',A,B,{message:2});x.command('respond',A,B,{parent:2,decision:'accept'})
          eq(x.d.date(A,B).start,U+90*M)
        }else{
          eq(x.msg.save().lines[1].action.decision,'decline');eq(evening(x),[])
        }
        return {mode,replies:x.msg.save().lines.map(l=>l.action?.decision)}
      }
      x=booked()
      if(mode==='cancel'){
        x.command('send',A,B,{plan:1,guest:B,decision:'cancel'})
        x.advance(5000)
      }
      if(mode==='withdraw')x.command('send',B,A,{plan:1,decision:'withdraw'})
      if(mode==='weather')x.state.open=()=>false
      x.advance(10*M)
      const status={cancel:'cancelled',withdraw:'withdrawn',weather:'cancelled'}[mode]
      eq([x.seat(),evening(x)[0].status],[status,status])
      x.advance(61*M);x.reload();x.d.update()
      eq([x.score(A,B),x.score(B,A)],[[3,mode==='withdraw'?4:5,1,0,0],[3,4,1,0,0]],status)
      return {mode,status,score:x.score(A,B)}
    }
    if(n===6){
      if(mode==='imported'){
        for(const by of [B,C]){
          x=open({ties:known(B,C,[0,0,0,0,0],'partners')})
          eq([x.d.partner(B),x.d.partner(C)],[C,B])
          eq(x.d.issue(by,'end',by===B?C:B),'committed')
          eq([x.score(B,C),x.score(C,B)],[[0,-2,0,0,0],[0,-2,0,0,0]])
          x.reload();eq([x.d.partner(B),x.d.partner(C)],[undefined,undefined]);x.close()
        }
        x=undefined
        return {mode}
      }
      const other=mode==='no'?A:C,low={liking:1,trust:2,interest:3}[mode]
      const tuple=[3,3,1,4,0],short=[...tuple]
      if(low)short[low]--
      x=open({ties:[[B,other,tuple],[other,B,short]]})
      const said=[]
      eq(x.d.raise(B,other,{kind:'agreement'},()=>true,v=>said.push(v)),true)
      x.advance(566);eq(x.d.partner(B),undefined)
      x.advance(567)
      if(mode==='no')x.d.answer(false)
      const yes=mode==='agree'
      eq([said,x.d.partner(B)??null,x.d.partner(other)??null],[['heard',yes?'yes':'no'],yes?C:null,yes?B:null])
      eq(x.social.read(B,other).partner,yes);eq(Object.keys(x.d.save().couples.pacts).length,yes?1:0)
      if(!yes)return {mode,said}
      x.reload();eq([x.d.partner(B),x.d.partner(C)],[C,B]);eq(x.d.save().couples.pacts[pair(B,C)].since,U+567)
      eq([x.score(B,C),x.score(C,B)],[tuple,tuple])
      // Leaving needs no phone and no permission from a blocked number.
      x.contact('trade',B,C);x.contact('block',B,C);x.state.online=a=>a!==C
      x.advance(1000)
      eq([x.d.issue(C,'end',B),x.d.issue(B,'end',C)],['committed','denied'])
      for(let i=0;i<2;i++){eq([x.score(B,C),x.score(C,B)],[[3,1,1,0,0],[3,1,1,0,0]],'one ending');x.reload()}
      eq([x.d.partner(B),x.d.partner(C)],[undefined,undefined])
      return {mode,said,score:x.score(B,C)}
    }
    if(n===7){
      const days=mode==='neglect'?4:mode==='calls'?7:8,results=[]
      for(const pass of ['steps','skip','preview','reload']){
        x=open({ties:known(A,B,[3,20,9,4,0],'partners')})
        x.partners(A,B,U)
        // Withhold every meeting until the stated delivery.
        if(mode==='neglect')x.state.meet=(a,b,t)=>t===U+2*DAY
        else{
          x.state.meet=()=>true
          x.clock.participate('calls',{snapshot:()=>({}),advance(){},reduce(){},validate:()=>true,commit(){},restore(){},
            nextBoundary(after,through){
              const instant=U+(Math.floor((after-U)/DAY)+1)*DAY
              return instant<=through?{id:'day',instant}:null
            }})
          const done=new Set()
          x.state.each=t=>{
            const day=(t-U)/DAY
            if(!Number.isInteger(day)||done.has(day))return
            done.add(day)
            if(mode==='visit'&&day===7)x.talked('visit',A,B)
            else if(day%2===0)x.talked('call',A,B)
          }
        }
        if(pass==='skip')x.advance(days*DAY)
        else for(let i=1;i<=days;i++){
          if(pass==='preview'){const before=JSON.stringify(x.d.save());x.f.preview(U+i*DAY);eq(JSON.stringify(x.d.save()),before,'preview')}
          if(pass==='reload'){
            x.advance(i*DAY-1);x.reload()
            if(mode==='neglect'&&i===2)eq(x.count('attentionDue'),0)
          }
          if(mode==='neglect'&&i===4){x.advance(4*DAY-1);eq([x.d.partner(A),x.count('attentionDue')],[B,1],'day 4 less 1 ms')}
          x.advance(i*DAY)
          if(mode==='neglect'&&i===2){
            const [q,...rest]=x.d.save().couples.pacts[pair(A,B)].requests
            eq([q,rest],[{by:B,contact:U+2*DAY,delivered:U+2*DAY},[]],'one request')
          }
        }
        const pact=x.d.save().couples.pacts[pair(A,B)]
        results.push({asked:x.count('attentionDue'),partner:x.d.partner(A)??null,requests:pact?.requests??null,
          contact:pact?.contact??null,together:pact?.together??null,score:[x.score(A,B),x.score(B,A)],texts:x.msg.save().lines.length})
        x.close();x=undefined
      }
      const [first]=results
      for(const other of results)eq(other,first,'same result')
      eq([first.asked,first.partner,first.texts],mode==='neglect'?[1,null,0]:mode==='calls'?[1,B,0]:[0,B,0])
      if(mode==='calls')eq(first.requests,[{by:B,together:U+7*DAY,delivered:U+7*DAY}])
      if(mode==='visit')eq(first.requests,[])
      return {mode,...first}
    }
    if(n===8){
      const mover=mode==='player'?A:B,trust=mode==='trust'?3:4
      const limits={capacity:mode==='full'?2:3,approve:true}
      let home,old
      x=open({ties:[[mover,D,[6,8,trust,6,0],'partners'],[D,mover,[6,8,4,6,0],'partners']],
        // Only Ivo's home has room to offer.
        housing:{capacity:h=>h===home?limits.capacity:1,approves:()=>limits.approve},
        residents(town){
          // Ivo's household for this trial: Ivo and one housemate.
          const ivo=town.people.find(p=>p.id===D),house=town.households.find(h=>h.id===ivo.household)
          home=house.id;old=town.people.find(p=>p.id===B).household
          const moved=house.members.filter(v=>v!==D).slice(1),spare=town.households.find(h=>h.id!==home&&h.id!==old)
          for(const v of moved){town.people.find(p=>p.id===v).household=spare.id;spare.members.push(v)}
          for(const car of town.fleet??[])if(car.household===home)car.permitted=car.permitted.filter(v=>!moved.includes(v))
          house.members=house.members.filter(v=>!moved.includes(v))
        }})
      eq(x.d.occupants(home).length,2)
      x.partners(mover,D,U-14*DAY+(mode==='early'?568:0),U)
      const before=JSON.stringify([x.d.occupants(home),x.d.occupants(old)])
      const same=()=>eq(JSON.stringify([x.d.occupants(home),x.d.occupants(old)]),before,'homes')
      const offer=x.d.home(mover,D)??{home,mover,partner:D,occupants:x.d.occupants(home),effective:U+M}
      if(!['full','trust','early'].includes(mode))eq([offer.home,offer.mover,offer.occupants.length,offer.effective],[home,mover,2,U+M])
      const said=[]
      x.d.raise(mover,D,{kind:'move',offer},()=>true,v=>said.push(v))
      x.advance(567);same()
      const fine=['move','lost','withdrawn','player'].includes(mode)
      eq(said,['heard',fine?'yes':'no'])
      if(mode==='withdrawn')limits.approve=false
      x.advance(M-1);same();x.reload()
      const stale=x.d.save()
      x.advance(M)
      if(['full','trust','early','withdrawn'].includes(mode)){
        same();x.reload();x.advance(2*M);same()
        return {mode,said,occupants:x.d.occupants(home).length}
      }
      // The home's owner already moved them. Only our note of it was lost.
      if(mode==='lost')x.reload(stale)
      for(let i=2;i<4;i++){
        x.advance(i*M)
        eq([x.d.occupants(home).length,x.d.occupants(home).includes(mover),x.d.occupants(old).includes(mover)],[3,true,false])
        x.reload()
      }
      if(mode==='move'||mode==='lost')eq(x.r.get(B).revision,1,'one move')
      eq(x.d.issue(D,'end',mover),'committed')
      x.advance(DAY);eq([x.d.partner(D)??null,x.d.occupants(home).includes(mover)],[null,true],'after the split')
      return {mode,said,occupants:x.d.occupants(home)}
    }
    throw Error('Unknown couple trial')
  }finally{x?.close()}
}
