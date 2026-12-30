// The fixtures supply positions, route quotes, calendars and vacancies only.
// Run against the same services in the game page and in Node.
export function plans(n,setup,eq,walk){
  const A='player',B='p0003',C='p0004',U=Date.parse('2026-09-17T21:03:00Z'),M=60000
  const point={key:'Lester/308',x:461.62,y:11.42875,z:-688.55,level:0}
  const offer={point,activity:'dinner',place:'308 Lester Street',start:U+30*M,alternatives:[U+90*M]}
  const status=(x,id=1,guest=A)=>x.s.save().plans.find(p=>p.id===id).seats.find(v=>v.guest===guest)?.status
  function fresh(){
    const x=setup()
    x.access.quote=()=>({route:'at venue',duration:0})
    x.access.position=()=>({point,connected:true})
    return x
  }
  function roster(x,kind){
    const batch={kind,owner:'club',key:'squad/F26',label:'League',revision:1,
      members:[A,B,C].map(id=>({id,enrolled:true,post:true,read:true}))}
    eq(x.s.roster({batch,event:'roster',producer:'club',expected:x.s.revision(),instant:U,serial:1}).status,'committed')
    return JSON.stringify([kind,'club',batch.key])
  }
  function invite(x,who=A,o=offer){
    eq(x.s.publish({source:'club',key:'dinner',kind:'social',audience:[who],speaker:B,requested:true,offer:o,
      evidence:'agreed topic',revision:1,observed:U,until:o.start,slots:[{...o,end:o.start+30*M,liked:true,route:true}]}).status,'committed')
    x.advance(3103);eq(x.s.save().turns[0].stage,'ready')
    x.advance(3604);eq(x.rows()[0].sent,U+3604)
  }
  const accept=(x,a=A,to=B,id=1)=>{
    x.issue('read',{message:id},'committed',a,to)
    return x.issue('respond',{parent:id,decision:'accept'},'committed',a,to)
  }
  if(n===7){
    const x=fresh(),g=roster(x,'team')
    const cmd=x.issue('send',{audience:[B,C],offer},'committed',A,g)
    eq(x.s.save().turns.map(t=>[t.actor,t.due-U]),[[B,918],[C,918]])
    eq(x.s.save().plans[0].seats,[])
    x.advance(918);eq(x.rows()[0].legs.map(l=>l.read-U),[918,918])
    x.advance(1518);eq(x.rows().slice(1).map(l=>l.sent-U),[1518,1518])
    const [p]=x.s.save().plans
    eq([x.s.save().plans.length,p.trips.length,p.seats.map(v=>v.status)],[1,3,['booked','booked']])
    for(const a of [B,C]){
      eq(x.social.read(A,a).tuple,[3,5,1,0,0]);eq(x.social.read(a,A).tuple,[3,4,1,0,0])
      eq(x.r.fact(a,'messaging-backend',p.seats.find(v=>v.guest===a).key,'commitment').status,'booked')
    }
    eq(x.social.read(B,C).tuple,[2,3,1,0,0])
    x.advance(29*M);x.set({onDuty:[C]})
    x.access.position=a=>({point:a===C?{...point,x:400}:point,connected:true})
    x.access.quote=a=>a===C?undefined:{route:'here',duration:0}
    x.f.preview(U+60*M);eq(status(x,1,B),'booked')
    x.advance(35*M);eq(x.rows().length,3)
    eq(x.s.plan(A,1).seats.map(v=>v.ask),[false,true])
    const ask=x.issue('send',{decision:'ask',plan:1,guest:C},'committed',A,g)
    eq(x.rows()[3].legs.map(l=>l.to),[C])
    x.advance(45*M);eq(status(x,1,C),'missed')
    eq(x.social.read(A,C).tuple,[3,2,-1,0,0])
    x.advance(60*M);eq(status(x,1,B),'completed')
    x.reload()
    for(const c of [cmd,ask])eq(x.s.send(c).status,'duplicate')
    eq(x.social.read(A,B).tuple,[4,7,2,0,0]);eq(x.social.read(B,A).tuple,[4,6,2,0,0])
    eq(x.social.read(A,C).tuple,[3,2,-1,0,0]);x.close()
    return 'Two reads at 918, agreements at 1518, three journeys, one miss, one completed visit and exact scores'
  }
  if(n===8){
    const at=walk.messagingQA.arrival
    const base={...point,x:0,y:0,z:0}
    for(const [x,y,level,connected,ok] of [[3,0,0,true,true],[3.001,0,0,true,false],[0,1,0,true,true],
      [0,1.001,0,true,false],[0,0,1,true,false],...['wall','glass','door'].map(()=>[0,0,0,false,false]),[0,0,0,true,true]])
      eq(at(base,{point:{...base,x,y,level},connected}),ok)
    function dinner(arrival=Infinity){
      const x=fresh()
      invite(x)
      x.advance(4000);accept(x)
      x.access.position=(a,s,t)=>({point,connected:a!==A||t>=U+arrival})
      x.access.boundaries=()=>[U+arrival]
      return x
    }
    let baseline
    for(const [arrival,mode] of [[45*M-1,'skip'],[45*M,'skip'],[45*M+1,'skip'],[35*M,'skip'],[45*M,'minutes'],[45*M,'interrupt']]){
      const x=dinner(arrival)
      if(mode==='interrupt'){
        const off=x.f.interrupt(U+35*M+1000)
        eq(x.f.advanceTo(U+46*M),U+35*M+1000);off();x.reload()
      }
      if(mode==='minutes')for(let i=1;i<=45;i++)x.advance(i*M)
      x.advance(46*M)
      eq(status(x),arrival<45*M?'kept':'missed')
      if(arrival===35*M)eq(x.rows().length,2)
      else{
        eq(x.rows()[2].sent,U+2102052)
        eq(x.rows()[2].body,'I’m at 308 Lester Street. Are you still coming?')
      }
      if(arrival===45*M){
        const got=[x.rows(),x.s.save().plans,x.social.read(B,A).tuple]
        if(baseline)eq(got,baseline)
        baseline=got
      }
      x.close()
    }
    for(const [decision,result] of [['cancel','cancelled'],['change','replaced'],['withdraw','withdrawn'],['late','missed']]){
      const x=dinner(),late=decision==='late'
      if(late){x.advance(44*M);x.radio(0)}
      x.issue('send',{plan:1,decision:late?'withdraw':decision})
      if(decision==='cancel')x.issue('send',{plan:1,guest:A,decision:'agreeCancel'},'committed',B,A)
      if(decision==='change'){
        eq(status(x),'booked')
        x.advance(7000)
        eq(status(x,3,B),'booked');eq(x.s.plan(A,3).terms.start,U+90*M)
      }
      x.advance(45*M)
      if(late)x.radio(4)
      eq(status(x),result)
      eq(x.social.read(B,A).liking,late?2:decision==='withdraw'?4:5)
      x.close()
    }
    return 'Arrival -1/0/+1, barriers, host wait, withdrawal, cancellation, reschedule, interruption and skip passed'
  }
  if(n===9){
    for(const mode of ['race','late','lost','pending']){
      const x=fresh(),g=roster(x,'staff'),bookings=new Map()
      let confirmed=mode!=='pending'
      const provider={current:()=>true,subscribe:()=>()=>{},
        reserve(req){
          eq(bookings.has(req.key),false)
          const receipt={key:req.key,status:'booked',receipt:'roster/1'}
          bookings.set(req.key,receipt)
          if(confirmed)return receipt
        },recover:key=>confirmed?bookings.get(key):undefined}
      x.s.attach('club',provider)
      x.set({onDuty:[B]})
      const workers=[A,B].map(id=>({id,available:true,qualified:true,eligible:true,freeAt:U}))
      eq(x.s.publish({source:'club',key:'vacancy',kind:'shift',revision:1,evidence:'shift',speaker:C,
        group:g,audience:[A,B],site:'Uptown',job:'till',start:U+60*M,end:U+120*M,observed:U,until:U+60*M,workers}).status,'committed')
      x.advance(5000)
      if(mode==='late')x.radio(0)
      x.issue('read',{message:1},'committed',A,g)
      const before=x.s.save()
      const answer=x.issue('respond',{parent:1,decision:'accept'},'committed',A,g)
      if(mode==='late'){
        x.advance(60*M);x.radio(4);eq(bookings.size,0)
      }else{
        if(mode==='race'){
          accept(x,B,g)
          eq(status(x,1,B),'filled')
        }
        if(mode==='lost'){
          x.reload(before)
          x.s.attach('club',provider)
          eq(x.s.respond(answer).status,'committed')
        }
        if(mode==='pending'){
          eq(status(x),'pending');x.reload();x.s.attach('club',provider)
          eq(status(x),'pending');confirmed=true;x.s.refresh()
        }
        eq(status(x),'booked');eq(bookings.size,1)
        eq(x.s.save().plans[0].trips.map(t=>t.actor),[A])
        eq(x.social.read(C,A).liking,4)
      }
      eq(x.f.city.data.cash,45);x.close()
    }
    for(const offset of [60*M,24*60*M+1]){
      const x=fresh()
      x.access.quote=a=>({route:'at venue',duration:0,freeAt:a===C?U+60*M:U})
      invite(x,C,{...offer,alternatives:[offer.start+offset]})
      x.advance(3604+918)
      if(offset===60*M){
        x.advance(3604+4521);eq(x.rows().length,1)
        x.advance(3604+4522);eq(x.rows()[1].intent,'counter')
        eq(x.s.save().plans[0].trips,[])
        x.advance(3604+4522+1518);eq(status(x,2,B),'booked')
        x.advance(90*M);eq(status(x,2,B),'kept')
      }else{
        x.advance(3604+1518);eq(x.rows()[1].intent,'no');eq(x.s.save().plans[0].trips,[])
      }
      x.close()
    }
    for(const source of ['dating-and-romance','social-life-and-meetups']){
      const x=fresh(),receipts=new Map(),changes=[]
      let granted=true
      x.s.attach(source,{current:()=>true,subscribe:()=>()=>{},permit:()=>granted,
        recover:key=>receipts.get(key),changed:p=>changes.push(p),
        reserve(req){
          const receipt={status:'booked',receipt:'owner-1',key:req.key}
          receipts.set(req.key,receipt)
          return receipt
        }})
      x.issue('send',{offer:{...offer,owner:source,reference:'match/1'}})
      x.advance(1518);eq(status(x,1,B),'booked')
      x.advance(30*M);eq(status(x,1,B),'kept')
      x.advance(60*M)
      const command={plan:1,guest:B,kind:'complete',producer:source,serial:1,expected:x.s.revision(),instant:U+60*M,event:'visit',evidence:'check-out'}
      eq(x.s.attendance(command).status,'committed');eq(x.s.attendance(command).status,'duplicate')
      eq(status(x,1,B),'completed');eq(receipts.size,1);eq(x.social.read(A,B).interest,0)
      eq(changes.filter(p=>p.seats[0].status==='completed').length,1)
      granted=false
      x.issue('send',{offer:{...offer,start:U+90*M,owner:source}},'invalid')
      eq(x.rows().length,2);x.close()
    }
    {
      const x=fresh()
      let allowed=true,opens=0,pins=0,locked=true
      const notices=[],agenda=[]
      const grant=()=>allowed
      for(const [name,adapter] of [['personal-agenda',{changed:(a,p)=>agenda.push(p)}],
        ['phone-messages-app',{open:()=>opens++}],['location',{waypoint:()=>pins++}],['media',{}],
        ['notification-system',{locked:()=>locked,pushPreview:(a,id,preview)=>notices.push(preview)}]]){
        for(const a of [A,B])x.s.connect(name,a,{grant,...adapter})
      }
      eq(x.s.openApp(A),true)
      for(const kind of ['photo','location']){
        const attachment={kind,key:kind+'-1',grant:'share/1'}
        x.issue('send',{attachment})
        eq(x.s.receipt(B,x.rows().length).attachment,attachment)
        locked=false
      }
      eq(notices,[undefined,'Shared location']);eq(pins,0);eq(x.s.waypoint(B,2),true)
      x.issue('send',{offer});x.advance(5000)
      eq(agenda.length,2)
      allowed=false
      eq(x.s.openApp(A),false);eq(x.s.waypoint(B,2),false)
      for(const id of [1,2])eq(x.s.receipt(B,id).attachment,undefined)
      x.issue('send',{plan:3,guest:B,decision:'withdraw'})
      eq([opens,pins,agenda.length,notices.length],[1,1,2,4])
      x.close()
    }
    return 'Shift race, late delivery, owner recovery, resident counteroffer and refusal passed'
  }
  throw Error('Unknown plan trial')
}
