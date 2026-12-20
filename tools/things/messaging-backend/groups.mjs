// Executed without imports both in Node and in the pinned game page.
export function groups(n,setup,eq,walk){
  const A='player',B='p0003',C='p0004',D='p0001',U=Date.parse('2026-09-17T21:03:00Z'),min=60000
  const keys={floor:'Lester/3/2026',class:'2026F/CS/001',team:'swim/varsity/2026',household:'unit2/h0002',staff:'cafe/uptown'}
  const key=kind=>JSON.stringify([kind,'fixture',keys[kind]])
  function roster(x,kind,people=[A,B,C],revision=1){
    const serial=x.s.serial('fixture')+1
    const c={producer:'fixture',event:'roster'+serial,serial,expected:x.s.revision(),instant:x.clock.now().instant,
      batch:{kind,key:keys[kind],owner:'fixture',revision,label:'Thursday',members:people.map(id=>({id,post:true,read:true,enrolled:true}))}}
    eq(x.s.roster(c).status,'committed')
    eq(x.s.roster(c).status,'duplicate')
    return key(kind)
  }
  function event(x,detail){
    const t=x.clock.now().instant
    const f={source:'fixture',speaker:B,key:'meeting',revision:1,evidence:'published/1',audience:[A,C],observed:t,until:t+60*min,...detail}
    eq(x.s.publish(f).status,'committed')
    return f
  }
  if(n===4){
    for(const variant of ['join','rejoin','block','floor','team']){
      const x=setup({grants:false}),kind=['floor','team'].includes(variant)?variant:'class'
      for(const g of ['class','team','floor'])roster(x,g)
      x.set({away:[C]})
      const group=key(kind)
      if(variant==='block')x.exchange('block')
      const detail={floor:'Fire drill at 18:03',team:'Practice at 18:03',class:'room 2'}[kind]
      event(x,{kind:{class:'room',team:'practice',floor:'floor'}[kind],group,detail})
      for(const [t,stage] of [[249,'reserved'],[250,'typing'],[1067,'typing'],[1068,'ready']]){
        x.advance(t);eq(x.s.save().turns[0]?.stage,stage)
      }
      x.advance(2051);eq(x.rows().length,0)
      x.advance(2052);eq(x.rows().length,1)
      const l=x.rows()[0]
      eq(l.sent,U+2052);eq(l.body.includes(detail),true)
      eq(l.legs.map(x=>[x.to,x.delivered]),variant==='block'?[[C,null]]:[[C,null],[A,U+2052]])
      eq(x.s.unread(A),variant==='block'?0:1)
      eq(x.s.groups(A).length,3)
      for(const g of x.s.groups(A))if(g.key!==group)eq(x.s.history(A,g.key),[])
      eq(x.phone.contacts(A).length,0)
      eq(x.s.receipt(A,1)?.legs,undefined)
      x.advance(2100)
      if(variant==='rejoin'){roster(x,kind,[A,B],2);roster(x,kind,[A,B,C],3)}
      else roster(x,kind,[A,B,C,D],2)
      x.reload();x.advance(2200);x.set({away:[]})
      eq(x.s.receipt(C,1)?.delivered,variant==='rejoin'?undefined:U+2200)
      eq(x.s.unread(D),0);eq(x.s.history(D,group),[])
      x.close()
    }
    const x=setup({grants:false}),g=roster(x,'team')
    x.set({onDuty:[B,C]})
    for(let i=1;i<=101;i++)x.issue('send',{body:'Line '+i},'committed',A,g)
    const first=x.s.history(B,g),second=x.s.history(B,g,first[0].id),third=x.s.history(B,g,second[0].id)
    eq([first.length,second.length,third.length],[50,50,1])
    eq([...third,...second,...first].map(l=>l.id),Array.from({length:101},(_,i)=>i+1))
    for(const l of first)x.issue('read',{message:l.id},'committed',B,g)
    eq(x.s.unread(B),51);eq(x.s.unread(C),101)
    x.reload();eq(x.s.unread(B),51)
    x.close()
    return 'Isolated rosters, revoked intervals, independent delivery and 50/50/1 pages passed'
  }
  if(n===5){
    for(const variant of ['normal','clean','neutral','unseen','decline']){
      const x=setup()
      eq(x.r.edge(B,C).label,'housemates')
      const neutral=variant==='neutral'
      if(neutral)roster(x,'household',[B,C])
      if(variant==='decline')x.set({answer:{identified:true,responsible:true,willing:false}})
      const fact=variant==='unseen'?null:event(x,{kind:'dishes',used:U,object:'the pan',audience:[C],
        ...(neutral?{group:key('household')}:{responsible:C})})
      x.advance(1799999);eq(x.rows().length,0);eq(x.s.save().turns.length,0)
      x.advance(1800000)
      if(!fact){eq(x.s.save().turns.length,0);x.close();continue}
      eq(x.s.save().turns[0].start,U+1800000)
      x.advance(1802051)
      if(variant==='clean')event(x,{...fact,revision:2,resolved:true})
      x.advance(1802052)
      if(variant==='clean'){eq(x.rows().length,0);x.close();continue}
      const l=x.rows()[0]
      eq(l.sent,U+1802052);eq(l.from,B)
      eq(l.body,neutral?'Could you wash the dishes when you’re free?':'Could you wash the pan when you’re free?')
      eq(x.s.receipt(A,1),undefined)
      if(!neutral){
        x.advance(1803820)
        const answer=x.rows()[1]
        eq(answer.delivered,U+1803820);eq(answer.from,C)
        eq(answer.body,variant==='decline'?'I can’t manage the washing up.':'Which item do you mean?')
        for(const [a,b] of [[B,C],[C,B]])eq(x.social.read(a,b).tuple,[3,4,1,0,0])
        x.score(2,3);x.reload();eq(x.rows().length,2)
      }
      x.close()
    }
    const {purposes,compose,admitWords}=walk.messagingQA
    const cursors={},seen=new Set()
    eq(purposes.length,18)
    for(const interest of [0,1/3,2/3])for(const purpose of purposes){
      const phrase={purpose,detail:'Field $&'},style={speaker:B,interest}
      const first=compose(cursors,style,phrase)
      for(let i=0;i<5;i++){
        const line=compose(cursors,style,phrase)
        eq(line.variant,i%4)
        eq(line.body.includes('Field $&'),true)
        eq(line.body.includes('undefined'),false)
        if(i===4)eq(line.body,first.body)
        seen.add(line.body)
        eq(admitWords(cursors,line),true)
        eq(admitWords(cursors,line),false)
      }
    }
    eq(seen.size,216)
    for(const [interest,voice] of [[0,0],[1/3,1],[2/3,2],[.999,2]]){
      const phrase={purpose:'chore',detail:'the pan'}
      eq(JSON.parse(compose({},{speaker:B,interest},phrase).key)[1],voice)
    }
    return 'Pan, clarification, refusal, clean, neutral and no observation passed. 216 unique lines and 270 admissions'
  }
  if(n===6){
    for(const fill of ['before','after','expire']){
      const x=setup(),start=U+60*min
      const f=event(x,{kind:'shift',site:'Uptown',speaker:C,start,end:start+60*min,job:'till',audience:[D,A],
        workers:[A,D].map(id=>({id,freeAt:U,qualified:id===A,available:true,eligible:true}))})
      x.advance(3103);eq(x.s.save().turns[0].stage,'ready')
      x.advance(3603);eq(x.rows().length,0)
      if(fill==='before')event(x,{...f,revision:2,resolved:true})
      x.advance(3604)
      eq(x.rows().length,fill==='before'?0:1)
      if(fill!=='before'){
        const [l]=x.rows()
        eq([l.to,l.sent,l.body],[A,U+3604,'Could you cover till at Uptown, 2026-09-17 18:03–19:03?'])
        eq(x.s.receipt(D,1),undefined)
        if(fill==='expire'){
          x.advance(60*min-1);eq(x.s.receipt(A,1).current,true)
          x.advance(60*min);eq(x.s.choices(A,1),[])
        }else event(x,{...f,revision:2,resolved:true})
        eq(x.s.receipt(A,1).current,false);eq(x.rows()[0].body,l.body)
      }
      x.close()
    }
    for(const [liking,favours,trust,opened] of [[1,0,0,0],[2,0,0,1],[1,1,0,1],[2,0,-1,0]]){
      const x=setup({tie:{familiarity:1,liking,favours,trust}})
      event(x,{kind:'social',audience:[C],slots:[{activity:'study',place:'Dana Porter',start:U+60*min,end:U+90*min,route:true,liked:true}]})
      x.advance(12*min-1);eq(x.s.save().turns.length,0)
      x.advance(12*min+3604);eq(x.rows().length,opened)
      x.close()
    }
    for(const night of [false,true]){
      const start=night?U+342*min:U,x=setup({start,grants:false}),g=roster(x,'class')
      x.set({free:night?0:17*min,onDuty:[B]})
      x.issue('send',{body:'Lab has moved'},'committed',A,g)
      const t=night?29701034:1021034
      x.advance(t-1);eq(x.s.receipt(C,1).read,undefined)
      x.advance(t);eq(x.s.receipt(C,1).read,start+t);eq(x.rows().length,1)
      x.close()
    }
    for(const interrupt of [false,true]){
      const x=setup({grants:false})
      const {Perception,newsNetwork,bindNews}=walk.messagingQA
      const p=new Perception()
      p.attach(x.r)
      const news=newsNetwork(x.r,p,x.social,x.clock,undefined,()=>{})
      const carrier=bindNews(news,x.phone,x.s.occupied)
      const g=key('staff')
      eq(news.groups('fixture',1,[{kind:'staff',key:keys.staff,members:[B,C].map(id=>({id,read:true,post:id===B}))}]),'committed')
      for(const id of [B,C])eq(news.device(id,{online:true,activity:g}),true)
      const world='Lester'
      const scene=p.registerScene(()=>({hits:()=>[],light:()=>1}))
      const stop=p.track(B,()=>({world,x:0,y:0,z:0,yaw:0,level:0}))
      let handle
      const off=p.listen(B,undefined,e=>{handle=e.handle})
      const hit={owner:'test',serial:1,time:0,world,level:0,revision:0,actor:A,participants:[D],place:'Till',
        action:'robbery',required:['torso','other','contact'],points:[
          {role:'torso',x:0,y:1.3,z:-2,detail:'action'},{role:'other',x:.5,y:1.3,z:-2,detail:'action'},
          {role:'contact',x:.25,y:1.3,z:-2,detail:'action'}]}
      eq(p.emit(hit).status,'committed')
      eq(news.record({owner:'test',receipt:'1',episode:'till',act:'robbery',at:U,public:false,reshare:false,groups:[g],
        recording:true,subject:A},B,handle),'committed')
      eq(news.trace().drafts[0].start,U)
      const advance=t=>{x.advance(t);news.advance(U+t)}
      advance(2052)
      const m=news.trace().sends[0]
      eq(carrier.accepted(m.key),true);eq(m.urgent,true);eq(news.trace().inbox[0].opened,U+2052)
      advance(3781);eq(news.topics(C).length,0)
      if(interrupt){
        news.device(C,{free:false});advance(4000)
        news.device(C,{free:true});advance(5729);eq(news.topics(C).length,0)
      }
      const t=interrupt?5730:3782
      advance(t);eq(news.topics(C).map(a=>a.learned),[U+t]);eq(news.deliver(m.key,C),'duplicate')
      eq(news.topics(C).length,1)
      carrier.off();off();stop();scene();news.stop();x.close()
    }
    return 'Shift, withdrawal, social gates, duty and night windows, staff relay and interrupted read passed'
  }
  throw Error('Unknown group trial')
}
