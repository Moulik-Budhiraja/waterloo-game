import {isDeepStrictEqual as same} from 'node:util'
import {inputDigest,adapter} from './cases.mjs'
import {courseState,motions} from './compare.mjs'
import {assertRoute} from './assert-route.mjs'

const mismatch=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
const vector=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite)
const absent=reason=>({applicable:false,reason})
const barriers={
  'ion-shut':{id:'module 1 shut leaf',distance:.506},
  'pac-pad':{id:'lane 4 pad',distance:.3035},
  'dock-rail':{id:'receiving right rail',distance:.431}
}
export function signed(a,b,yaw){
  return (a[0]-b[0])*Math.sin(yaw)+(a[2]-b[2])*Math.cos(yaw)
}

// One window sample per active update, even if the controller is suspended.
// ION's final transport update is authoritative. Never count rail distance.
export function progress(c,rows,fail){
  const wall=barriers[c.id]
  const path={requested:0,denied:0,progress:0,longest:0,windows:0,legs:[]}
  let window=[],previous=0,stall=0,leg,blocked=false
  for(let tick=1;tick<=c.ticks;tick++){
    const prev=courseState(rows[tick-1]),q=courseState(rows[tick])
    const input=rows[tick].held
    const dir=+input.includes('KeyW')-input.includes('KeyS')
    const hit=q.events.some(e=>e.kind==='contact')
    if(hit&&wall)blocked=true
    if(dir!==previous||prev.owner!==q.owner||!dir||rows[tick-1].inputs.some(e=>e[1]==='clear')){
      window=[];stall=0
      if(dir!==previous&&dir){
        leg={start:tick*2-2,end:tick*2,sign:dir,accepted:null,gain:0,peak:0}
        path.legs.push(leg)
      }
    }
    previous=dir
    if(!dir)continue
    const gain=dir*(q.train?q.train.v-prev.train.v:signed(prev.feet,q.feet,c.pose[2]))
    if(!Number.isFinite(gain))throw Error('Missing support-relative motion at '+tick)
    path.requested+=1.93/60
    if(blocked&&dir>0){
      path.denied+=Math.max(0,1.93/60-gain)
      window=[];stall=0
    }else if(['seat','climb','physics'].includes(q.owner)){
      window=[];stall=0
      continue
    }else{
      stall=gain<=0?stall+1:0
      path.longest=Math.max(path.longest,stall)
      window.push(gain)
      if(window.length>60)window.shift()
      if(window.length===60){
        path.windows++
        const net=window.reduce((a,b)=>a+b,0)
        if(net<.1-1e-12)fail(tick*2,'progress',.1,net,'m')
      }
    }
    leg.gain+=gain
    leg.end=tick*2
    leg.peak=Math.max(leg.peak,q.speed)
    if(gain>0&&leg.accepted===null){
      leg.accepted=q.events.find(e=>e.kind==='motion'&&e.speed>0)?.step??tick*2
    }
    path.progress+=gain
  }
  for(const leg of path.legs){
    if(leg.gain<.1-1e-12||leg.accepted===null)fail(leg.end,'recovery travel',.1,leg.gain,'m')
  }
  path.stallSeconds=path.longest/60
  return path
}

// Minimum clearance between the lower hemisphere and the finite edge of
// the diagnostic box. The tangent plane at the first hit extends beyond
// the lip and cannot be used as a wall all the way across a drop.
export function lipClearance(c,origin,e){
  const {fromFeet:a,feet:b}=e
  const gap=t=>{
    const p=a.map((v,i)=>v+t*(b[i]-v)),[,,yaw]=c.pose
    const u=(p[0]-origin[0])*Math.cos(yaw)-(p[2]-origin[2])*Math.sin(yaw)
    const dx=Math.max(0,Math.abs(u)-(c.id==='dock-lip'?.9:2))
    const dz=Math.max(0,Math.abs(signed(origin,p,yaw))-1)
    return Math.hypot(dx,dz,Math.max(0,p[1]+.29-origin[1]))-.29
  }
  let lo=0,hi=1
  for(let i=0;i<36;i++){
    const a=(2*lo+hi)/3,b=(lo+2*hi)/3
    if(gap(a)<gap(b))hi=b
    else lo=a
  }
  const fraction=(lo+hi)/2
  return {step:e.step,pair:'lab/lip',fraction,chord:gap(fraction),gap:Math.min(gap(0),gap(1))}
}

export function measureSite(c,rows){
  const {id,ticks,inputs}=c,final=ticks*2,wall=barriers[id]
  const standAt=id==='mc-chair'?48:id==='mc-occupied'?72:null
  const states=rows.map(courseState),all=states.flatMap(s=>s?.events??[])
  const solves=motions(rows),start=states[0],end=states.at(-1)
  const events=[],counts={},edges=[],intervals=[],stops=[],owners=[]
  const diagnostics=[],unobserved=[]
  let first=null,closest=null,maxGap=0,previous=null
  function fail(step,event,expected,actual,unit='state',pair=null){
    const info={step,event,expected,actual:actual??null,unit,pair}
    if(!first||step<first.step)first=info
    if(!diagnostics.some(d=>d.event===event))diagnostics.push(info)
  }
  if(rows.length!==ticks+1||states.some(q=>!q||!Array.isArray(q.events)||!vector(q.feet,3)))throw Error('Missing site observations '+id)
  const held=new Set()
  for(const [tick,row] of rows.entries()){
    const q=states[tick],step=tick*2
    if(row.tick!==tick||q.step!==step||!Number.isFinite(q.speed)||!row.actorDigest||
      !vector(q.velocity,3)||!same(q.feet,[row.player.x,row.player.y,row.player.z]))
      fail(step,'sample',step,q.step,'solve')
    if(q.level!==start.level||q.building!==start.building)fail(step,'wrong floor',[start.building,start.level],[q.building,q.level])
    if(!q.visible)fail(step,'visibility','student visible in observer',q.visible,'view')
    if(q.physical||!Array.isArray(q.nearby)||q.nearby.length)
      fail(step,'site contamination','unassisted player on clear route',{physical:q.physical,nearby:q.nearby})
    if(!same(row.held,[...held]))fail(step,'Controls held',[...held],row.held)
    const commands=inputs.filter(e=>e[0]===tick)
    if(!same(row.inputs,commands))fail(step,'input schedule',commands,row.inputs)
    const actual=q.events.filter(e=>e.kind==='dispatch')
    const prior=tick?rows[tick-1].inputs:[]
    if(!same(actual.map(e=>[e.boundary,e.op,e.code]),prior)||actual.some((e,i)=>e.ordinal!==i||e.phase!=='after-input'))
      fail(Math.max(0,step-2),'dispatch',prior,actual)
    for(const e of actual)edges.push([e.boundary,e.ordinal,e.op,e.code,e.seat])
    for(const [,op,key] of commands){
      if(op==='clear')held.clear()
      else if(key!=='KeyE'&&!(id==='mc-occupied'&&key==='Escape')){if(op==='down')held.add(key);else held.delete(key)}
    }
    if(tick&&q.owner!==states[tick-1].owner)owners.push({tick,from:states[tick-1].owner,to:q.owner})
    const motion=q.events.filter(e=>e.kind==='motion')
    if(tick&&['walker','passenger'].includes(q.owner)&&['walker','passenger'].includes(states[tick-1].owner)&&motion.length!==2)
      fail(step-1,'missing controller solve',2,motion.length,'count')
    let cursor=step-2
    for(const e of q.events){
      if(e.kind==='dispatch')continue
      counts[e.kind]=(counts[e.kind]??0)+1
      if(e.step<cursor||e.step>step||!Number.isInteger(e.step)||e.step<=step-2)
        fail(step,'event clock',[step-1,step],e.step,'solve')
      cursor=e.step
      if(e.kind!=='motion'){
        if(e.fraction!=null&&(!Number.isFinite(e.fraction)||e.fraction<0||e.fraction>1))
          fail(e.step,'invalid contact fraction','0 through 1',e.fraction)
        if(e.source==='player-controller/onMotion'&&(!Number.isFinite(e.seconds)||
          Math.abs(e.seconds-(e.step-1+(e.fraction??1))/120)>.000001))
          fail(e.step,'contact time',(e.step-1+(e.fraction??1))/120,e.seconds,'s')
        const contact=e.kind==='contact'?e.contact:null
        events.push([e.kind,e.step,e.from??e.owner,e.to??e.owner,e.previous?.part??null,e.support?.part??null,
          contact?.body?.id??null,contact?.part??null,e.outcome??null])
        if(['repair','driveStop','slideStart','slideEnd'].includes(e.kind))fail(e.step,'unexpected correction',null,e.kind)
        continue
      }
      if(e.serviceStep!==q.origin+e.step||!vector(e.feet,3)||!vector(e.fromFeet,3)||!vector(e.velocity,3)||
        !vector(e.request,2)||!Number.isFinite(e.speed)||e.shape?.radius!==.29||e.shape.halfLength!==.58||
        previous&&e.step<=previous.step)fail(e.step,'invalid solve','finite ordered upright sweep',e.step)
      // canStand probes an unbound placement. Walker keeps a separate
      // ledge support until the last substep before dropping off its rim.
      const ledge=q.ledge??states[tick-1]?.ledge
      if(e.state==='supported'&&e.to==='walker'){
        const gap=id==='slc-ledge'&&ledge?.top===4.25?e.feet[1]-4.25:e.gapMm===null?null:e.gapMm/1000
        if(!e.support||!Number.isFinite(gap))fail(e.step,'missing support','signed gap',gap)
        if(Math.abs(gap)>.001)fail(e.step,'grounded gap',.001,gap,'m',e.support?.part)
        maxGap=Math.max(maxGap,Math.abs(gap))
      }
      if(['blocked','ceiling','unloaded','level','nonfinite','shape','buried'].includes(e.reason))
        fail(e.step,'obstruction','clear',e.reason,'state',e.cast?.hit?.part)
      if(!e.cast||!Number.isFinite(e.cast.fraction))fail(e.step,'missing cast','tested segment',null)
      // The first event after Walker resumes can carry the last controller
      // pose before transfer. Never sweep a chord across the suspended interval.
      else if(previous&&previous.step+1!==e.step){
        // Life commits the aisle on E dispatch, between the two samples.
        // The standing capsule is never swept through the designated chair.
        const stand=standAt!==null&&e.step===2*standAt+1&&states[tick-1].owner==='seat'&&
          actual.some(d=>d.code==='KeyE'&&d.op==='down'&&d.boundary===standAt&&d.seat===null)
        const origin=stand?start.feet:states[tick-1].feet
        if(motion[0]!==e||mismatch(origin,e.feet)>(stand?.001:.06))
          fail(e.step,'discontinuous handback',origin,e.feet,'m')
      }else if(e.cast.hit?.body?.owner==='lab'&&e.cast.hit.body.id==='lip'&&
        (id==='dock-lip'||id.startsWith('field-'))){
        const d=lipClearance(c,start.feet,e)
        if(!closest||d.gap<closest.gap)closest=d
        if(d.gap<-.0001)fail(e.step,'lip penetration',.0001,-d.gap,'m',d.pair)
        if(d.chord<-.0001)unobserved.push(d)
      }else if(!e.cast.clear){
        const h=e.cast.hit
        const inward=h?.normal?.reduce((v,x,i)=>v-x*(e.feet[i]-e.fromFeet[i]),0)
        const depth=(1-e.cast.fraction)*inward
        if(!Number.isFinite(depth)||depth>.0001+1e-12)fail(e.step,'swept crossing',.0001,depth,'m',h?.part)
      }
      if(wall){
        // The reserved straight lane crosses the pad, leaf or rail at right
        // angles. Its limiting plane is independent of the contact event.
        const a=signed(start.feet,e.fromFeet,c.pose[2]),b=signed(start.feet,e.feet,c.pose[2])
        const gap=wall.distance-Math.max(a,b)
        if(!closest||gap<closest.gap)closest={gap,step:e.step,pair:wall.id,fraction:a>b?0:1}
        if(gap<-.0001-1e-12)fail(e.step,'through-wall',.0001,-gap,'m',wall.id)
      }
      previous=e
    }
  }
  const path=progress(c,rows,fail)
  for(const [i,leg] of path.legs.entries())intervals.push({name:'input-'+i,start:leg.start,end:leg.end,peak:leg.peak})
  const check=(tick,label,ok,expected,actual,unit)=>{if(!ok)fail(tick*2,label,expected,actual,unit)}
  const near=(tick,label,actual,expected,unit='m')=>check(tick,label,Number.isFinite(actual)&&Math.abs(actual-expected)<=.001+1e-12,expected,actual,unit)
  const stop=tick=>{
    const q=states[tick]
    check(tick,'stop',q.speed===0&&q.grounded&&q.stand,'clear supported idle',[q.speed,q.grounded,q.stand])
    const feet=q.train?.boarded?[q.train.u,q.feet[1]-q.train.anchor[1],q.train.v]:q.feet
    stops.push({step:tick*2,feet,owner:q.owner,level:q.level,part:q.train?.boarded?'115/1':q.building??'world',speed:q.speed})
  }
  const contact=all.find(e=>e.kind==='contact')
  const facts=assertRoute({id,c,states,solves,all,owners,wall,check,near,fail,contact,stop,intervals,signed})
  stop(ticks)
  check(ticks,'terminal owner',end.owner===(id==='ion-depart'?'passenger':'walker')&&!held.size&&
    !end.seat&&!end.grip&&!rows.at(-1).held.length,'input clear and recovered',end.owner)
  const recovery=path.legs.at(-1)
  const summary={id,first:0,last:final,input:inputDigest(c),seed:c.seed,sky:c.sky,profile:c.fixtures[adapter].profile,
    events,counts,edges,intervals,stops,levels:[],owners,terminal:end.owner,actors:rows[0].actorDigest,
    supportRevision:start.groundRevision,seconds:ticks/60,path,closest,maxGap,
    clippingDepth:closest?Math.max(0,-closest.gap):absent('No fixed blocking plane on this course'),
    firstContact:contact?.seconds??absent('No blocking contact emitted'),
    recoverySeconds:path.legs.length>1&&recovery.accepted!==null?(recovery.accepted-recovery.start)/120:
      standAt!==null?((owners.at(-1)?.tick??ticks)-standAt)/60:absent('No recovery input'),
    actionSeconds:intervals.map(q=>({name:q.name,seconds:(q.end-q.start)/120})),facts,diagnostics,unobserved,
    sweepCoverage:unobserved.length?'incomplete: curved internal edge segments unavailable':'committed segments'}
  return {summary,first}
}
