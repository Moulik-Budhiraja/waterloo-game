export function trials(n,walk=globalThis.walk,groups){
  const A='player',B='p0003',C='p0004',D='p0001',U=Date.parse('2026-09-17T21:03:00Z')
  const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Expected '+JSON.stringify(b)+' got '+JSON.stringify(a))}
  function setup({grants=true,tie={},start=U}={}){
    const api=walk.phoneQA,f=api.fixture(start),clock=f.clock,people=[A,B,C,D]
    const town=structuredClone(walk.homes.town)
    for(const p of town.people)if(people.includes(p.id)){p.languages=['English'];p.shift=null}
    town.people[3].name=town.people[2].name
    const r=walk.residents.isolated(start/60000,town)
    const source=structuredClone(r.socialSource())
    for(const a of people)for(const b of people)if(a!==b)source.ties.push([JSON.stringify([a,b]),{...r.edge(a,b),met:true,familiarity:2,liking:3,trust:1,interest:0,favours:0,...(a===B&&b===C?tie:{})}])
    const social=walk.relationshipProbe.reset({...r,socialSource:()=>source})
    const lines=api.isolated(r,undefined,[],()=>{})
    const route=api.provider(f.phone,lines,()=>'outside')
    const phone={...lines,...f.phone,...route,subscribe(who,fn){
      const off=lines.subscribe(who,fn),off2=who===A?f.phone.subscribe(fn):null
      return ()=>{off();off2?.()}
    }}
    const exchange=(kind,from=A,to=B)=>{
      const serial=lines.revision()+1
      const result=lines.exchange({producer:'test',event:'contact'+serial,serial,instant:clock.now().instant,expected:serial-1,
        from,to,kind,left:'give',right:'accept',origin:'meeting'})
      eq(typeof result,'object')
    }
    if(grants)for(const [i,a] of people.entries())for(const b of people.slice(i+1))exchange('trade',a,b)
    clock.subscribe('trial',e=>r.advanceTo(Math.floor(('instant' in e?e.instant:e.reached)/60000)))
    const state={busy:false,offline:false,logout:false,away:[],onDuty:[],interest:.5,answer:{},free:0},events=[]
    const access={busy:(a,t)=>a===B&&state.busy||state.onDuty.includes(a)||a===C&&t<start+state.free,authorised:a=>a!==A||!state.logout,
      interest:()=>state.interest,answer:()=>state.answer,
      online:a=>!state.away.includes(a)&&(a!==B||!state.offline),place:(a,b)=>a===B&&b===A?'308 Lester Street':undefined}
    let s
    function reload(){
      const saved=s?.save()
      s?.stop();s?.stop()
      s=walk.messagingQA.reset(clock,r,social,phone,access,saved)
      for(const a of people)s.subscribe(a,e=>events.push(e))
    }
    reload()
    const advance=t=>{eq(f.advanceTo(start+t),start+t);s.update()}
    const issue=(op='send',fields={},expected='committed',actor=A,to=B)=>{
      const serial=s.serial('test')+1
      const c={actor,to,serial,producer:'test',event:'event'+serial,instant:clock.now().instant,expected:s.revision(),...fields}
      eq(s.command(op,c).status,expected)
      return c
    }
    const score=(f,l)=>{
      for(const [a,b] of [[A,B],[B,A]])eq(social.read(a,b).tuple,[f,l,1,0,0])
    }
    const radio=bars=>{
      route.location(bars===4?'outside':bars?{place:'test',x:0,y:0,z:0,grade:1,level:0}:'unknown')
      eq(f.phone.status().bars,bars);s.update()
    }
    const set=changes=>{Object.assign(state,changes);s.refresh()}
    const close=()=>{s.stop();route.stop();lines.stop();social.stop();r.stop();f.phone.stop();clock.stop()}
    return {get s(){return s},r,phone,clock,social,f,access,events,advance,issue,score,radio,set,reload,exchange,close,rows:()=>s.save().lines}
  }
  if(n>=4)return groups(n,setup,eq,walk)
  if(n===2){
    for(const t of [1033,1100]){
      const x=setup(),q={intent:'location'}
      const c=x.issue('send',q)
      eq(x.events.slice(0,6).map(e=>e.type),['threadChanged','sent','delivered','delivered','unread','notification'])
      eq(x.s.unread(B),1);x.score(2,3)
      eq(x.s.history(C,JSON.stringify([A,B].sort())),[])
      eq(x.s.receipt(C,1),undefined)
      const before=x.rows()
      x.f.preview(U+5000);eq(x.rows(),before);x.score(2,3)
      x.advance(t);x.set({busy:true});x.reload();x.advance(2000);x.set({busy:false})
      const read=t===1033?3034:1034,answer=t===1033?3768:2734
      x.advance(answer-1);eq(x.rows()[0].read,U+read);eq(x.rows().length,1)
      x.advance(answer);eq(x.rows()[1].delivered,U+answer);eq(x.rows()[1].body,'I’m at 308 Lester Street.')
      eq(x.events.filter(e=>e.type==='read'&&e.actor===B).length,1);x.score(3,4)
      const commands=[c]
      for(const [offset,F,L] of [[60000,4,4],[177*60000,5,5]]){
        x.advance(offset);commands.push(x.issue('send',q));x.advance(offset+1768);x.score(F,L)
      }
      x.reload()
      for(const c of commands)eq(x.s.send(c).status,'duplicate')
      x.score(5,5);eq(x.rows().length,6);x.close()
    }
    // A single skip must still cross the Toronto opening and both turn boundaries.
    const late=setup(),night=357*60000,morning=night+480*60000
    late.advance(night)
    late.issue('send',{intent:'location'})
    late.advance(morning+1768)
    eq(late.rows()[0].read,U+morning+1034);eq(late.rows()[1].delivered,U+morning+1768)
    late.score(3,4);late.close()
    return 'Read, typing restart, daily credit, identity and replay passed'
  }
  const note={body:'yes <a> 519-555-0101'}
  for(const block of [false,true]){
    const x=setup()
    x.radio(0);x.issue('send',note);x.advance(1);x.issue('send',note);x.advance(2);x.issue('cancel',{message:2})
    x.set({offline:true,busy:true});x.advance(3);x.radio(1)
    eq(x.rows().map(l=>[l.sent,l.delivered,l.closed]),[[U+3,null,null],[null,null,'cancelled']])
    x.reload();x.radio(0)
    if(block){x.exchange('block');x.exchange('unblock')}
    x.advance(4);x.set({offline:false});x.s.refresh()
    if(block){eq(x.rows()[0].closed,'failed');eq(x.s.unread(B),0)}
    else{
      eq(x.rows()[0].delivered,U+4);eq(x.s.unread(B),1);eq(x.rows()[0].read,undefined)
      eq(x.events.filter(e=>e.type==='notification').length,1)
      x.advance(5);x.issue('read',{message:1},'committed',B,A)
      x.s.refresh();x.reload();eq(x.s.receipt(A,1).read,undefined);eq(x.s.receipt(B,1).read,U+5)
      x.advance(6);x.radio(4);eq(x.s.receipt(A,1).read,U+6)
      eq(x.f.phone.plan().used,0)
    }
    x.close()
  }
  for(const fault of ['remove','logout','conflict','flat','suspended']){
    const x=setup()
    const c=x.issue('draft',note)
    if(fault==='remove'){x.exchange('remove');x.issue('send',note,'unavailable')}
    if(fault==='logout'){x.set({logout:true});x.issue('send',note,'unavailable');eq(x.s.draftText(A,B),undefined);x.set({logout:false})}
    if(fault==='conflict')eq(x.s.draft({...c,body:'different'}).status,'invalid')
    if(fault==='flat'||fault==='suspended'){
      if(fault==='suspended')x.f.powerSource()
      x.advance((fault==='flat'?6:40)*86400000)
      eq(x.f.phone.status().reason,fault)
      eq(x.s.draftText(A,B),note.body);x.issue('send',note);eq(x.s.receipt(A,1).status,'queued')
    }else eq(x.s.draftText(A,B),note.body)
    x.close()
  }
  return 'Offline queue, cancellation, receipt, block, grants, logout, replay, power and arrears passed'
}
