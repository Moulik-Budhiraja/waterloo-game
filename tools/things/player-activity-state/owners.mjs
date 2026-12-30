// Runs inside the localhost game. Only physical targets and asynchronous results are synthetic.
export async function exercise(kind){
  const w=walk,t=w.activityTest,c=w.controls
  const reset=async()=>{
    await t.reset();t.isolate();c.synthetic=true
    // Isolation switches the live hand provider to the synthetic owner.
    c.arbitration.present(w.chase.yaw,true)
  }
  await reset()
  const a=()=>c.activity,s=()=>a().read(),at=time=>t.advance(Math.max(0,time-t.inspect().elapsed))
  function check(ok,label){if(!ok)throw Error(kind+' '+label+' '+JSON.stringify(t.inspect()))}
  const can=(intent,owner,extra={})=>a().can(intent,{owner,...extra}).allowed
  const click=()=>{
    const node=document.querySelector('#scene')
    node.dispatchEvent(new MouseEvent('mousedown',{button:0,bubbles:true}))
    t.advance(.01)
    node.dispatchEvent(new MouseEvent('mouseup',{button:0,bubbles:true}))
  }
  const custody=restraint=>t.signal('custody','custody',{restraint})
  const support=value=>t.signal('ride','transport',{support:value})
  const view=()=>t.recordView(['ride','travel'].includes(kind)?'wide':'follow')
  if(kind==='combat'){
    const reports=w.city.state.data.reports
    click();at(.2);click();at(.5);click();at(1)
    const swings=t.trace().filter(e=>e.current.action?.kind==='fighting')
    check(swings.filter(e=>e.cause==='begin').length===2&&swings.filter(e=>e.current.action.phase==='recovering').length===2&&!s().action&&reports===w.city.state.data.reports,'misses')
    for(const early of [false,true]){
      await reset()
      let hits=0
      click()
      const token=s().action?.token
      check(token,'start')
      if(early){at(.12);custody('detained')}
      for(const time of [.133,.2]){at(time);a().commit(token,{effect:()=>{hits++;return true}})}
      at(.25);custody('detained')
      check(hits===(early?0:1)&&!s().action&&can('review','custody'),'interrupt')
      at(.6);custody('free');check(can('move','walker'),'release')
    }
    await reset();click();at(.18);w.life.pose(w.p,w.avatar,w.phys,w.chase);w.city.tick(0,w.avatar);view()
  }else if(kind==='ride'){
    const train={role:'passenger',id:'A'}
    support(train);at(.1);a().sync('life',{seat:'B'})
    at(.2);w.city.phone();at(.3);support(train)
    check(s().focus&&s().body==='seated'&&s().support.seat==='B'&&!t.trace().some(e=>e.previous.support&&!e.current.support),'seat')
    at(.4);w.city.close();at(.5);a().sync('life',{seat:null});check(s().body==='riding','stand')
    at(.6);support(null);check(s().body==='idle','exit')
    at(.7);const owner='transport'
    a().commit(a().begin('enter',{owner,target:'C'}),{support:{role:'driver',id:'C'},finish:true})
    const outcomes=[]
    for(const [time,speed,world] of [[.8,-.56,true],[.9,-.55,false],[1,0,true]]){
      at(time)
      const decision=a().can('exit',{owner,speed,world})
      outcomes.push(decision.reason??'exit')
      if(decision.allowed)support(null)
      else check(s().body==='driving','retain')
    }
    check(outcomes.join()==='body,world,exit','brake and obstruction')
    at(1.1);support({role:'rider',id:'D'});check(can('control',owner)&&c.permits('move'),'ride')
    at(1.2);support(null);check(can('move','walker')&&!s().seat&&!s().action,'crash');view()
  }else if(kind==='hands'){
    const e=w.crowd.encounters,bags=w.city.satchels
    const id=17,bag={id,x:w.p.x-.5,y:w.p.y,z:w.p.z,angle:0}
    // This isolated Activity fixture supplies its own physical target. Real
    // issued placements and lens clearance are exercised by tests/contact.
    const property=e.property,available=bags.available
    e.bags.set(id,bag)
    try{
      bags.available=b=>b.id===id||available?.(b)!==false
      e.property=(action,b)=>b.id===id||property?.(action,b)
      check(w.city.pickup()&&bags.move,'live reach')
      at(.2);click();const aim=bags.move.pending
      at(.25);click();check(aim&&bags.move.pending===aim,'first aim only')
      at(.41);w.city.fight(0,w.avatar)
      check(s().action?.kind==='fighting'&&!s().hands&&e.bags.get(id)===bag&&!bags.move,'pending swing')
      // Let the pending swing recover without tearing down the inventory issuer.
      at(1.1)
      check(w.city.pickup(),'second reach')
      let acquisitions=0
      for(const time of [1.7,1.71]){
        at(time)
        bags.contact(1,.03,()=>{acquisitions++;return e.pickup(w.p,bag)})
      }
      at(2.23);w.city.fight(0,w.avatar)
      check(acquisitions===1&&s().hands.id===String(id)&&e.carrying===id&&!e.bags.has(id)&&!s().action,'acquire')
      at(2.3)
      const drop=e.drop
      try{e.drop=()=>false;w.city.drop()}finally{e.drop=drop}
      check(s().hands&&e.carrying===id,'refuse')
      at(2.4);w.city.drop()
      check(!s().hands&&e.carrying===undefined&&e.bags.has(id),'drop')
    }finally{
      e.property=property;bags.available=available
      e.bags.delete(id);if(e.carrying===id)e.carrying=undefined
    }
    await reset()
    a().sync('household',{hands:{owner:'household',id:'stack',kind:'books',hands:2}})
    at(.7);check(!can('travel','map'),'books travel')
    at(.8);check(!can('fight','combat')&&s().hands,'books fight')
    at(1);a().sync('household',{hands:null});check(!s().hands,'return');view()
  }else if(kind==='travel'){
    const load=w.terrain.loadStart
    const target={x:57.8,z:58.1,yaw:1.438,pitch:.084}
    let complete,fail
    try{
      w.terrain.loadStart=()=>new Promise((yes,no)=>{complete=yes;fail=no})
      const one=w.travel(0,target)
      await Promise.resolve();await Promise.resolve()
      const firstLoad=complete
      at(.1);a().cancel(s().action.token,'cancel')
      at(.2);const two=w.travel(0,target),pending=s()
      await Promise.resolve();await Promise.resolve()
      at(.3);firstLoad();await one
      check(s()===pending,'stale load')
      at(.4);fail(Error('load failure'));await two
      check(!s().action&&can('move','walker')&&w.avatar.group.visible,'failed load')
    }finally{w.terrain.loadStart=load}
    at(.5);await w.travel(0,target)
    check(!s().action&&t.trace().filter(e=>e.cause==='commit'&&e.previous.action?.kind==='travel').length===1,'actual arrival')
    await reset()
    const origin=[w.p.x,w.p.y,w.p.z],arrivals=[]
    const request=()=>a().begin('travel',{owner:'map',target:'quad'})
    const land=token=>a().commit(token,{effect:()=>!!arrivals.push(token),finish:true})
    const first=request()
    at(.1);a().cancel(first,'cancel')
    at(.2);const second=request(),before=s()
    at(.3);check(!land(first)&&s()===before&&origin.join()===[w.p.x,w.p.y,w.p.z].join(),'late')
    at(.4);a().cancel(second,'load failed')
    check(!s().action&&w.avatar.group.visible&&can('move','walker'),'restore')
    at(.5);check(land(request())&&arrivals.length===1,'retry')
    for(const escaped of [false,true]){
      const old=a(),pending=request()
      const data=w.city.state.data
      data.custody={index:1,pose:{x:57.8,z:58.1},officer:{x:58,z:58},trail:[],bag:false,escaped,remaining:20,deadline:12,attempted:false,reply:'none'}
      t.isolate(false)
      try{
        w.things.stop();w.things.stop();await w.things.restart()
        check(old.subscriptions()===0&&old!==a()&&a()===w.city.activity&&!old.commit(pending,{effect:()=>!!arrivals.push(pending)})&&arrivals.length===1,'restart')
        check(s().status.receipt&&can('move','walker')===escaped,'custody')
      }finally{delete data.custody}
    }
    await reset();view()
  }else if(kind==='coverage'){
    const record=()=>JSON.stringify([w.p.x,w.p.y,w.p.z,w.city.strike,w.city.open,w.city.state.data.cash,w.cycles.mounted,w.life.seat,w.city.drive.car,w.city.satchels.move,w.lift.visible,w.waterloo.choice])
    const key=code=>window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}))
    const before=record(),off=a().suspend
    off(true)
    try{
      for(const code of ['KeyW','ShiftLeft','Space','KeyE','KeyJ','KeyT','KeyR','KeyF','KeyP','KeyM','Digit1'])key(code)
      for(const id of ['phone','act','map','conditions','dawn','dusk'])document.getElementById(id).click()
      for(const type of ['pointerdown','pointercancel'])document.getElementById('jump').dispatchEvent(new PointerEvent(type,{pointerId:3,pointerType:'touch'}))
      click();w.action();w.city.phone();w.city.pickup();w.city.punch({x:0,y:0,pad:0});w.city.drop();w.city.throwItem()
      w.cycles.act();w.study.act();w.life.act(w.p,w.chase,w.rooms,w.site,w.crowd,w.sound)
      await w.travel(0)
      check(before===record()&&!s().action&&!s().focus&&!t.inspect().jump&&!Object.keys(t.inspect().effects).length,'input denial')
    }finally{off(false);c.clear()}
    view()
  }else throw Error('Unknown case '+kind)
}
