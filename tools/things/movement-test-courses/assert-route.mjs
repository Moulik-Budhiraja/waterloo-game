import {isDeepStrictEqual as same} from 'node:util'

const chair=[-141.364851,3.973,-201.317494]
const nearPoint=(point,target,tolerance=.001)=>point?.length===3&&target.every((v,i)=>Math.abs(v-point[i])<=tolerance)
const magnitude=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
const island=[53.841045,6.133774,-376.384712]

// Read both the physical reservation and Life's view of the seat. Geometry
// alone can keep a seat unavailable without a reservation or an occupant.
export function checkChairs(s,check){
  const rows=s[0].chairs
  const valid=Array.isArray(rows)&&rows.length>1&&rows.filter(r=>nearPoint(r?.point,chair)).length===1&&
    rows.every((r,i)=>r?.id&&(!i||rows[i-1].id<r.id)&&r.actor?.id===JSON.stringify(['chair-fixture',r.id])&&
      r.point?.length===3&&nearPoint(r.actor.feet,r.point)&&Math.abs(r.actor.hip-(.461+.098))<=.001)
  check(0,'chair inventory',valid,'distinct seated occupants in seat order',rows)
  if(!valid)return
  for(const [t,q] of s.entries()){
    const current=q.chairs
    check(t,'chair inventory',current?.length===rows.length,rows.length,current?.length)
    for(const [i,r] of rows.entries()){
      const a=current?.[i],released=nearPoint(r.point,chair)&&t>=36
      const locked=!released||t>48&&t<=72
      check(t,'chair reservation',a?.id===r.id&&same(a.point,r.point)&&a.locked===locked&&a.free===!locked,
        {id:r.id,locked,free:!locked},a)
      check(t,'chair occupant',same(a?.actor,released?null:r.actor),released?null:r.actor,a?.actor)
    }
  }
  return rows
}

// The pad face is tessellated. The vertical line of the capsule can touch
// several distinct triangles in the same instant. Keep the raw events, but
// count one refusal only for coincident witnesses on the same vertical face.
export function padEpisode(list){
  const first=list[0],a=first?.contact
  if(!a||new Set(list.map(e=>e.contact?.body?.id)).size!==list.length)return false
  return list.every(e=>{
    const b=e.contact
    return b?.body?.id?.startsWith('room/43250596/1/lens/')&&b.part==='room'&&
      b.normal?.[1]===0&&same(b.normal,a.normal)&&e.step===first.step&&
      a.fraction===b.fraction&&[0,2].every(i=>Math.abs(b.point[i]-a.point[i])<=.000001)
  })
}

// The two W holds each spend 0.15 s accelerating and gain 0.10 s
// of travel while braking. Check the intermediate stop independently.
export function fieldStops(near,first,last){
  const walk=ticks=>1.93*(ticks/60-.15+.10)
  const firstZ=172.3-walk(96)
  near(120,'first stop z',first,firstZ)
  near(162,'finish z',last,firstZ-walk(30))
}

// These checks stand on their own even when the previous build failed.
// Never select the next reachable seat, vehicle, or obstacle as a fallback.
export function assertRoute({id,c,states:s,solves,all,owners,wall,check,near,fail,contact,stop,intervals,signed}){
  const facts={},start=s[0],end=s.at(-1),events=k=>all.filter(e=>e.kind===k)
  const count=(kind,n)=>{
    const list=events(kind)
    if(list.length!==n)fail(list[n]?.step??c.ticks*2,kind+' count',n,list.length,'count')
    return list[0]
  }
  const timed=(kind,step)=>{
    const first=events(kind)[0]
    if(!first||Math.abs(first.step-step)>1)fail(Math.min(step,first?.step??Infinity),kind,step,first?.step,'solve')
    return first
  }
  function transitions(...expected){
    const actual=owners.map(v=>v.to)
    if(!same(expected,actual)){
      const mismatch=actual.findIndex((v,i)=>v!==expected[i])
      fail((owners[mismatch]?.tick??c.ticks)*2,'owner order',expected,actual)
    }
  }
  function interval(name,a,b){
    if(!a||!b)return
    const start=a.tick*2,end=b.tick*2
    intervals.push({name,start,end,peak:Math.max(...s.slice(a.tick,b.tick+1).map(q=>q.speed))})
  }
  const slc=id.startsWith('slc-'),field=id.startsWith('field-'),drop=id==='field-drop'||id==='dock-lip'
  count('launch',+slc)
  count('flight/launch',+slc)
  const landing=count('landing',+(drop||slc))
  count('flight/landingResolved',+(drop||slc))
  const contacts=events('contact')
  if(id==='pac-pad'&&padEpisode(contacts)){
    facts.pad={episodes:1,parts:contacts.map(e=>e.contact.body.id)}
  }else count('contact',+!!wall)
  if(landing){
    const hit=landing.landing
    if(!Number.isFinite(hit?.speed)||hit.speed>=0||hit.hard!==false||!Number.isFinite(hit.fraction)||
      hit.fraction<0||hit.fraction>1)fail(landing.step,'dry touchdown','one downward contact',hit)
    else facts.impact={step:landing.step,descent:hit.origin-hit.floor,speed:hit.speed,seconds:landing.seconds,
      floor:hit.floor,outcome:events('flight/landingResolved')[0]?.outcome}
  }
  if(!drop&&!slc&&id!=='lake-return'){
    const air=s.find(q=>!q.grounded)??solves.find(q=>q.state==='airborne')
    if(air)fail(air.step,'unexpected flight',true,false)
  }
  if(wall){
    const [expected,back,release]=id==='ion-shut'?[50,1.8335,96]:id==='pac-pad'?[37,.6755,78]:[45,.4825,72]
    timed('contact',expected)
    const approach=signed(start.feet,s[release].feet,c.pose[2])
    const retreat=signed(end.feet,s[release].feet,c.pose[2])
    near(release,'refusal',approach,wall.distance)
    near(c.ticks,'retreat',retreat,back)
    stop(release)
    const pair=contact?.contact
    if(!pair?.body?.id||!pair.part||!Number.isFinite(pair.fraction))fail(expected,'missing refusal pair',wall.id,pair)
    if(pair){
      const separated=solves.filter(e=>e.step>contact.step&&wall.distance-signed(start.feet,e.feet,c.pose[2])>.002)
      const cleared=separated.find((e,i)=>i&&separated[i-1].step+1===e.step)
      if(!cleared)fail(c.ticks*2,'blocked pair retained','two clear solves',null)
      else intervals.push({name:'obstruction',start:contact.step,end:cleared.step,peak:pair.speed})
      facts.refusal={name:wall.id,body:pair.body.id,part:pair.part,step:contact.step,approach,retreat}
      for(const e of solves.filter(e=>e.step>contact.step&&e.step<=120)){
        if(e.speed>.001||Math.abs(signed(start.feet,e.feet,c.pose[2])-wall.distance)>.001)
          fail(e.step,'lost constraint','stationary at '+wall.id,e.feet,'m',pair.part)
      }
    }
    if(id==='dock-rail'){
      near(0,'landing height',start.feet[1],9.785412)
      facts.collisionReview={previous:'9e6864c7',step:37,afterDoors:45,observed:contact?.step,
        deltaSeconds:contact?(contact.step-37)/120:null}
      check(0,'fixture disposal',!all.some(e=>e.support?.body?.id==='lip'),'no lip',true)
    }
    if(id==='pac-pad'){
      near(0,'deck height',start.feet[1],1.485)
      check(0,'pool level',start.building==='PAC'&&start.level===1,'PAC 1',start.building)
      check(0,'dry deck',!s.some(q=>q.water||q.owner==='swim'),'no water transfer','wet')
    }
  }
  if(slc){
    near(0,'patio',start.feet[1],3.07)
    timed('launch',35)
    const ledge=id==='slc-ledge'
    count('flight/gripAccepted',+ledge)
    const request=solves.find(e=>e.step===41)
    if(!request||request.edge!==2)fail(41,'airborne request','fresh Space',request?.edge)
    const launch=solves.find(e=>e.step===35)
    if(launch?.edge!==1||launch.buffer!==0)fail(35,'launch consumption','first Space consumed',launch?.buffer)
    if(request?.buffer!==(ledge?0:2))fail(41,'grip consumption',ledge?0:2,request?.buffer)
    facts.grip={requested:41,accepted:ledge,launch:launch?.step,consumed:request?.buffer===0}
    if(ledge){
      timed('flight/gripAccepted',41)
      transitions('climb','walker')
      interval('mantle',...owners)
      check(21,'grip',s[21].grip?.ty===4.25&&s[21].owner==='climb','inferred rim',s[21].grip)
      check(52,'supported finish',s[52].grounded&&s[52].ledge?.top===4.25&&s[52].owner==='walker',4.25,s[52].feet[1],'m')
      near(52,'top',s[52].feet[1],4.25)
      const elapsed=2*(owners[1]?.tick-owners[0]?.tick)
      check(52,'mantle duration',Math.abs(elapsed-63)<=1,63,elapsed,'solve')
      for(let i=21;i<=52;i++){
        const [,y,z]=s[i].feet
        // While the feet are below the top they must stay outside the face.
        // Above it the committed capsule clears by its lower hemisphere.
        const gap=Math.hypot(Math.max(0,z+198.99),Math.max(0,y+.29-4.25))-.29
        if(gap<-.0001)fail(i*2,'rim penetration',.0001,-gap,'m','SLC inferred rim')
      }
      check(136,'step off',!s[136].grounded&&s[135].grounded,'supported then airborne',s[136].grounded)
    }else{
      transitions()
      count('flight/gripMissed',1)
      const expired=solves.find(e=>e.step>41&&!e.buffer)
      if(expired?.step!==59)fail(Math.min(expired?.step??59,59),'buffer expiry',59,expired?.step,'solve')
      facts.grip.expired=expired?.step
      check(21,'miss',!s.some(q=>q.grip||q.ledge),'no rim',true)
    }
    check(178,'controlled retreat',signed(s[178].feet,s[105].feet,c.pose[2])>.1&&s[178].grounded,'back on paving',s[178].feet)
    check(204,'fresh W',signed(s[178].feet,end.feet,c.pose[2])>=.1,'forward after reversal',end.feet)
  }else if(id==='mc-chair'||id==='mc-occupied'){
    const occupied=id==='mc-occupied',sit=occupied?48:6,stand=occupied?72:48
    transitions('seat','walker')
    interval('occupied',...owners)
    const presses=events('dispatch').filter(e=>e.op==='down'&&e.code==='KeyE')
    facts.presses=presses.map(e=>[e.boundary,e.seat])
    facts.pressSeconds=(presses[1]?.boundary-presses[0]?.boundary)/60
    if(occupied){
      facts.chairs=checkChairs(s,check)
      facts.sitToStandSeconds=(presses[2]?.boundary-presses[1]?.boundary)/60
      check(6,'unavailable chairs',s[6].choice==='talk','talk',s[6].choice)
      check(48,'available chair',s[48].choice==='sit','sit',s[48].choice)
      check(6,'occupied E',presses[0]?.seat===null,null,presses[0]?.seat)
    }
    const selected=presses[occupied?1:0]?.seat,returned=presses[occupied?2:1]?.seat
    check(sit,occupied?'released E':'first E',nearPoint(selected,chair),chair,selected)
    check(stand,'stand E',returned===null,null,returned)
    for(let t=0;t<=c.ticks;t++){
      const q=s[t],seated=t>sit&&t<=stand
      if(occupied){
        const focus=t>6&&t<=12?'phone':null
        check(t,'conversation focus',q.focus===focus,focus,q.focus)
      }
      check(t,'MC 2066',q.building==='MC'&&q.level===2,'MC 2',q.building)
      if(seated){
        check(t,'chair identity',q.owner==='seat'&&q.activity==='seated'&&nearPoint(q.seat,chair)&&nearPoint(q.feet,chair),chair,q.seat)
      }else check(t,'clear aisle',q.owner==='walker'&&!q.seat&&q.stand&&nearPoint(q.feet,start.feet),start.feet,q.feet)
    }
    near(0,'aisle',start.feet[1],3.973)
    near(stand,'chair distance',magnitude(start.feet,chair),1.4055)
  }else if(id.startsWith('ion-')){
    const depart=id==='ion-depart',shut=id==='ion-shut'
    transitions(...(shut?[]:depart?['passenger']:['passenger','walker']))
    check(0,'island',nearPoint(start.feet,island),island,start.feet)
    for(let t=0;t<=c.ticks;t++){
      const q=s[t],v=q.train
      if(!v||v.day!==20804||v.trip!==115||v.module!==1||v.boarded!==v.riding||
        Math.abs(v.seconds-(shut?28775:28779+t/60))>.000001||!Number.isFinite(v.u+v.v+v.speed+v.open)){
        fail(t*2,'train authority','115/1 at service time',v);continue
      }
      if(shut||t<=180){
        check(t,'leaf',v.at===0&&!v.speed&&v.open===+!shut&&same(v.anchor,start.train.anchor),
          'stationary '+(shut?'closed':'open'),v)
      }
      if(v.boarded){
        check(t,'ride owner',q.owner==='passenger'&&q.activity==='riding','passenger',q.activity)
        near(t,'cabin floor',q.feet[1]-v.anchor[1],.31)
        check(t,'door aperture',Math.abs(v.u)+.29<=1.516/2,'clear centre',v.u,'m')
      }
      if(!shut&&t>=72&&(depart||t<=96)){
        near(t,'local u',v.u,0)
        near(t,'local v',v.v,-.2415)
        near(t,'local speed',q.speed,0,'m/s')
        if(!v.boarded||s[72].phase!==q.phase)fail(2*t,'passive carriage','retained, no stride',v)
      }
    }
    if(!shut){
      check(36,'boarding',Math.abs(owners[0]?.tick-36)<=1,36,owners[0]?.tick,'tick')
      interval('ride',owners[0],owners[1]??{tick:c.ticks})
      if(depart){
        facts.anchors=[96,1320,1440].map(t=>s[t].train)
        for(const [t,speed] of [[96,0],[1320,1.04347],[1440,3.27947]]){
          near(t,'train speed',s[t].train?.speed,speed,'m/s')
        }
        facts.carriage=magnitude(s[96].feet,end.feet)
        check(1440,'departure',end.train.speed>0&&facts.carriage>.1,'moving with car',facts.carriage,'m')
      }else{
        check(138,'exit',Math.abs(owners[1]?.tick-138)<=1,138,owners[1]?.tick,'tick')
        check(180,'return island',nearPoint(end.feet,island),island,end.feet)
      }
    }
  }else if(id==='lake-return'){
    transitions('swim','walker')
    count('flight/waterEntry',1)
    interval('wet',...owners)
    for(const [i,t] of [63,292].entries())check(t,'shore '+i,Math.abs(owners[i]?.tick-t)<=1,t,owners[i]?.tick,'tick')
    check(0,'dry approach',!start.water&&!end.water&&end.grounded,'two dry ends',[start.water,end.water])
    for(const q of s)if(q.owner==='swim'&&(!q.water||!Number.isFinite(q.swimPhase)))fail(q.step,'stroke','local water and phase',q.water)
    check(150,'stroke',s[150].swimPhase>s[90].swimPhase&&signed(s[90].feet,s[150].feet,c.pose[2])>=.1,'forward stroke',s[150].swimPhase)
    check(180,'coast',s[180].owner==='swim'&&s[180].speed<s[150].speed,'floating and slowing',s[180].speed)
    check(360,'dry control',signed(s[360].feet,s[300].feet,c.pose[2])>=.1,'walk out',s[360].feet)
  }else{
    transitions()
    if(drop||field){
      const airborne=solves.filter(e=>e.state==='airborne')
      if(drop){
        const lost=airborne[0]?.step
        timed('landing',field?126:127)
        if(!lost||Math.abs(lost-81)>1||airborne.length!==landing?.step-lost)fail(lost??81,'single flight',81,lost,'solve')
        if(landing)intervals.push({name:'flight',start:lost,end:landing.step,peak:-landing.landing.speed})
        near(64,'descent',facts.impact?.descent,field?1.171:1.223115)
      }else check(81,'supported step',!airborne.length,0,airborne.length,'count')
      near(0,'platform height',start.feet[1],!field?9.895:drop?-.5645:-1.5355)
      stop(120)
      near(162,'renewed walk',signed(s[120].feet,end.feet,c.pose[2]),.8685)
      if(field){
        near(162,'plate height',end.feet[1],-1.7355)
        fieldStops(near,s[120].feet[2],end.feet[2])
      }
    }
  }
  return facts
}
