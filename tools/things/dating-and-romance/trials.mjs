export function trial(mode,game=globalThis.walk){
  const A='player',B='p0003',C='p0004',U=Date.parse('2026-09-17T21:03:00Z')
  function eq(a,b){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(mode+' got '+JSON.stringify(a)+' expected '+JSON.stringify(b))}
  const town=structuredClone(game.homes.town)
  town.edges=mode==='parent'?[['p0001','parentOf',B],['p0001','parentOf',C]]:[]
  for(const p of town.people){p.shift=null;p.languages=['en']}
  const f=game.phoneQA.fixture(U),clock=f.clock,r=game.residents.isolated(U/60000,town),social=game.relationshipProbe.reset(r)
  const lines=game.phoneQA.isolated(r,undefined,[],()=>{}),route=game.phoneQA.provider(f.phone,lines,()=>'outside')
  const phone={...lines,...f.phone,...route,subscribe(a,fn){
    const off=lines.subscribe(a,fn),off2=a===A?f.phone.subscribe(fn):null
    return ()=>{off();off2?.()}
  }}
  let offline=false,msg,d
  function load(state,history){
    d?.stop();msg?.stop()
    msg=game.messagingQA.reset(clock,r,social,phone,{online:a=>a!==B||!offline},history)
    d=game.datingQA.reset(r,social,msg,phone,clock,town,state)
  }
  load()
  const advance=t=>{eq(f.advanceTo(U+t),U+t);msg.update();d.updateTurns()}
  const score=(a,b)=>social.read(a,b).tuple
  const pref={enrolled:true,publish:true,activity:'walks',open:true,prompt:false}
  const change=(a,extra={})=>eq(d.issue(a,'profile',a,{...pref,...extra}),'committed')
  const events=[]
  try{
    change(A);change(B);change(C)
    if(['offline','online'].includes(mode)){
      advance(64);eq(d.issue(A,'like',B),'committed')
      advance(999);eq(msg.groups(A),[])
      advance(1000);eq(d.review(B),'committed')
      const groups=msg.groups(A)
      eq(groups.length,1);eq(msg.groups(C),[]);eq(phone.contacts(A).length,0)
      eq(score(A,B),[0,0,0,0,0]);eq(score(B,A),[0,0,0,0,0])
      const to=groups[0].key
      advance(2000);offline=mode==='offline'
      eq(d.issue(A,'question',B),'committed')
      const send=()=>msg.command('send',{actor:A,to,audience:[C],producer:'trial',serial:1,event:'third',expected:msg.revision(),instant:clock.now().instant,intent:'preference'})
      if(send().status==='committed')throw Error('third participant')
      if(offline){
        advance(2001);eq(d.issue(A,'unmatch',B),'committed')
        advance(2002);offline=false;msg.refresh()
        load(d.save(),msg.save());advance(5000)
        eq(msg.groups(A),[]);eq(msg.history(B,to),[]);eq(msg.save().lines[0].legs[0].delivered,undefined)
        eq(d.issue(A,'like',B),'denied')
      }else{
        advance(3033);eq(msg.history(A,to)[0].read,undefined)
        advance(3034);eq(msg.history(A,to)[0].read,U+3034)
        advance(3767);eq(msg.history(A,to).length,1)
        advance(3768);eq(msg.history(A,to)[1].delivered,U+3768)
        eq(msg.history(A,to)[1].body,'I like walks.')
        for(const [a,b] of [[A,B],[B,A]])eq(score(a,b),[1,1,0,0,0])
        eq(d.issue(A,'unmatch',B),'committed')
        eq(msg.history(B,to).length,2)
      }
      if(send().status==='committed')throw Error('retired route')
      return {mode,history:msg.history(A,to),score:score(A,B)}
    }
    if(['class','work','party','absent','wall','admission','grading','parent'].includes(mode)){
      if(mode==='grading')change(B,{conflict:[C]})
      const o={kind:['class','work'].includes(mode)?mode:'party',occurrence:'break',attendees:[B,C],speakers:[B],
        confirmed:()=>mode!=='admission',isPresent:()=>mode!=='absent',clear:()=>mode!=='wall'}
      d.opportunity(o);advance(566);eq(score(B,C)[3],0);advance(567);d.opportunity(o);advance(1134)
      const gain=['class','work','party'].includes(mode)?1:0
      for(const [a,b] of [[B,C],[C,B]])eq(score(a,b),[gain,0,0,gain,0])
      return {mode,score:score(B,C)}
    }
    if(mode==='refusal')change(B,{willing:false})
    if(mode==='17'||mode==='18'||mode==='unknown')change(B,{age:mode==='unknown'?null:Number(mode),enrolled:false})
    if(mode==='preferences')change(B,{min:22})
    if(mode==='danger')change(B,{danger:true})
    if(mode==='block')eq(d.issue(A,'block',B),'committed')
    const ask=()=>d.ask(A,B,()=>true,v=>events.push(v))
    ask();advance(234);advance(567)
    if(mode==='refusal'){
      eq(events,['heard','no']);eq(ask(),false);eq(d.issue(B,'reopen',A),'committed');eq(ask(),true)
    }
    eq(score(A,B)[3],mode==='18'?1:0)
    return {mode,events,score:score(A,B)}
  }finally{d.stop();msg.stop();route.stop();lines.stop();social.stop();r.stop();f.phone.stop();clock.stop()}
}
export const cases=['online','offline','class','work','party','absent','wall','admission','grading','parent','refusal','17','unknown','18','preferences','danger','block']
