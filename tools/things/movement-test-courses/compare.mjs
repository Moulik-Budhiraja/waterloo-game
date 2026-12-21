import {isDeepStrictEqual as same} from 'node:util'
import {adapter,inputDigest} from './cases.mjs'
import {auditPath} from './path.mjs'

const failures=new Map()
export function clearCourseFailures(){
  failures.clear()
}
export function readCourseFailure(id){
  return structuredClone(failures.get(id)??null)
}

const finite=Number.isFinite
const vector=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(finite)
const close=(a,b,limit=.001)=>finite(a)&&finite(b)&&Math.abs(a-b)<=limit+1e-12
const near=(a,b,limit)=>vector(a,b.length)&&a.every((v,i)=>close(v,b[i],limit))
const edge=(e,step)=>[e.kind,step,e.previous?.part??null,e.support?.part??null]
const absent=reason=>({applicable:false,reason})
export const courseState=r=>r?.observations?.[adapter]
export const motions=rows=>rows.flatMap(r=>courseState(r)?.events??[]).filter(e=>e.kind==='motion')

function problem(step,event,expected,actual,unit='state',pair=null){
  return {step,event,expected,actual:actual??null,unit,pair}
}

// No baseline is consulted for contact safety, plant quality or deadlines.
// Keep the earliest physical discrepancy even if a later aggregate fails first.
export function measure(c,rows){
  const down=c.id==='arts-down',interrupted=c.inputs.some(e=>e[1]==='clear'),direction=down?-1:1
  const start=[c.pose[0],down?5.271565:4.294641,c.pose[1]]
  const levels=[],groups=[],events=[],stops=[],solves=[],edges=[],intervals=[]
  const counts={},plants={loaded:0,swing:0,drift:0,penetration:0,clearance:Infinity}
  const approach={drift:0,penetration:0,clearance:Infinity,violations:[]}
  let first=null,held=false,last=start,stone=null,peak=0,moving=false,begin=0
  let maxGap=0,closest=null,activeEdge,phase=null,previous=null,nosing
  function fail(...args){
    const p=problem(...args)
    if(!first||p.step<first.step)first=p
  }
  const checkPose=(step,actual,expected)=>{
    if(!near(actual,expected))fail(step,'feet',expected,actual,'m')
  }
  if(rows.length!==c.ticks+1)fail(2*Math.min(c.ticks,rows.length),'rows',c.ticks+1,rows.length,'count')
  for(const [tick,row] of rows.entries()){
    const a=courseState(row),end=tick*2,env=row.environment
    if(!a||!Array.isArray(a.events)){fail(Math.max(0,end-1),'missing observation',adapter,null);break}
    if(row.tick!==tick||a.step!==end)fail(end,'clock',end,a.step,'solve')
    if(!same(row.held,held?['KeyW']:[]))fail(end,'held',held?['KeyW']:[],row.held)
    if(!same(env,{sky:c.sky,year:2026,month:6,day:16,minute:720,offset:-240}))fail(end,'conditions',c.when+' '+c.sky,env)
    if(!a.visible)fail(end,'visibility','student visible',a.visible,'view')
    if(!row.player||!Array.isArray(row.held)||!finite(row.player.yaw)||!finite(row.player.pitch)){
      fail(end,'missing observation','player pose or held input',null);break
    }
    if(!a.standing||!row.player.grounded||row.player.swimming)fail(end,'authority','standing',a.activity)
    if(!row.actorDigest||!finite(a.groundRevision))fail(end,'missing site identity','actors and collision revision',null)
    if(!tick)checkPose(0,[row.player.x,row.player.y,row.player.z],start)
    if(!close(row.player.yaw,c.pose[2],1e-6)||!close(row.player.pitch,c.pose[3],1e-6))
      fail(end,'aim',c.pose.slice(2),[row.player.yaw,row.player.pitch],'rad')
    for(const e of a.events){
      const step=solves.length+1
      if(e.step!==step||step>end||e.source!=='player-controller/onMotion')
        fail(step,'event clock',step,e.step,'solve')
      counts[e.kind]=(counts[e.kind]??0)+1
      if(e.kind!=='motion'){
        events.push(edge(e,step))
        if(!['supportLoss','supportGain','step'].includes(e.kind))
          fail(step,e.kind,'supported walk',e.contact??e.fault??e.kind,'event',e.contact?.part)
        continue
      }
      solves.push(e)
      if(e.serviceStep-a.origin!==step||previous&&(previous.generation!==e.generation||previous.session!==e.session))
        fail(step,'service continuity',step,e.serviceStep-a.origin,'solve')
      if(e.state!=='supported'||!e.support||e.from!=='walker'||e.to!=='walker'||e.level!==0||e.slide)
        fail(step,'support','walker, ground',e.support)
      if(!vector(e.feet,3)||!vector(e.fromFeet,3)||!vector(e.velocity,3)||!vector(e.displacement,3)||
        !vector(e.carry,3)||![e.speed,e.phase,e.stride,e.gapMm,e.ramp].every(finite)){
        fail(step,'missing motion','finite solve',null);continue
      }
      if(!same(e.shape,{kind:'capsule',radius:.29,halfLength:.58}))fail(step,'shape','standing capsule',e.shape)
      if(!near(e.request,[held?direction:0,0],1e-6))fail(step,'request',[held?direction:0,0],e.request)
      if(!e.stand||!e.cast?.clear||e.path!=='supported-ramp'||e.constraints?.length!==0)
        fail(step,'clearance','clear',e.cast?.hit??e.reason??e.path,'contact',e.cast?.hit?.part)
      if(!near(e.fromFeet,last,step===1 ? .001 : .000001)||
        !near(e.displacement,e.feet.map((v,i)=>v-e.fromFeet[i]),.000002))
        fail(step,'discontinuous path',last,e.fromFeet,'m')
      const gap=e.gapMm/1000
      if(Math.abs(gap)>.001||!close(e.feet[1]-e.ramp,gap,.0000011))
        fail(step,'ground gap',.001,gap,'m',e.support?.part)
      if(Math.abs(gap)>maxGap)maxGap=Math.abs(gap)
      if(!closest||gap<closest.gap)closest={step,gap,pair:['player',e.support?.part]}
      if(e.stone!==e.tread||!(e.stone===null||finite(e.stone)))fail(step,'tread',e.tread,e.stone,'m','Flight')
      if(e.stone!==stone&&finite(e.stone)){
        const n=down?9-levels.length:levels.length+1
        const height=4.3+n*.975/9
        if(!close(e.stone,height,1e-6)||n<1||n>9)fail(step,'level',height,e.stone,'m','Flight')
        levels.push([step,e.stone])
      }
      // The nosing is the entry to the tread uphill and the exit downhill.
      // The 0.5 m runs separate into flights at gaps longer than two runs.
      if(e.stone!==stone&&finite(down?stone:e.stone)){
        const span=nosing===undefined?0:direction*(e.feet[0]-nosing)
        if(nosing!==undefined&&span<=0)fail(step,'tread order','forward',span,'m')
        if(nosing===undefined||span>1)groups.push(0)
        groups[groups.length-1]++
        if(groups.at(-1)>3||groups.length>3)fail(step,'flight',[3,3,3],groups.slice(),'treads')
        nosing=e.feet[0]
      }
      stone=e.stone
      if(e.speed<0||e.speed>1.930001)fail(step,'speed',1.93,e.speed,'m/s')
      if(!moving&&e.speed>0){
        if(!held||!activeEdge||activeEdge.accepted)fail(step,'unrequested start','fresh W',e.request)
        else activeEdge.accepted=step
        begin=step;moving=true
      }
      peak=Math.max(peak,e.speed)
      if(moving&&!e.speed){
        stops.push({step,feet:e.feet,speed:e.speed,owner:e.to,level:e.level,part:e.support?.part})
        intervals.push({name:'walk-'+stops.length,start:begin,end:step,peak})
        moving=false;peak=0
      }
      if(!moving&&previous&&!previous.speed&&(!near(e.feet,last,1e-6)||e.stride||e.phase!==phase))
        fail(step,'idle stride',0,e.stride,'m')
      if(held&&activeEdge&&!activeEdge.accepted)fail(step,'first accepted movement',true,false)
      if(!held&&activeEdge&&step>=activeEdge.boundary*2+24&&(e.speed||e.gait!=='idle'))
        fail(step,'brake deadline',0,e.speed,'m/s')
      phase=e.phase;previous=e;last=e.feet
    }
    if(solves.length!==end)fail(Math.min(solves.length+1,end),'terminal motions',end,solves.length,'solve')
    if(tick)checkPose(end,[row.player.x,row.player.y,row.player.z],last)
    if(!Array.isArray(a.shoes)||!same(a.shoes.map(s=>s.side),['L','R']))fail(end,'shoe probes',['L','R'],null)
    else if(tick)for(const shoe of a.shoes){
      const {side,pivot,driftMm,gapsMm}=shoe
      if(!vector(gapsMm,3)||!(driftMm===null&&pivot===null||finite(driftMm)&&[0,1,2].includes(pivot))){
        fail(end,'shoe probe','heel, ball, toe and pivot',shoe);continue
      }
      const min=Math.min(...gapsMm)/1000,drift=driftMm/1000
      // Match player-controller/crossings: the tread provider owns probes
      // while stone is finite. Keep separate ordinary paving diagnostics.
      const stats=finite(stone)?plants:approach
      stats.penetration=Math.max(stats.penetration,-min)
      stats.drift=Math.max(stats.drift,drift)
      if(pivot===null)stats.clearance=Math.min(stats.clearance,min)
      if(!finite(stone)){
        // Surface mismatches on the adjacent paving predate this course.
        // Preserve each failing probe at the original thresholds so a worse
        // observation or an additional bad sample cannot be grandfathered.
        if(drift>.005||min<-.002||pivot===null&&min<.015)
          approach.violations.push({step:end,side,pivot,drift,min})
        continue
      }
      if(pivot===null)plants.swing++
      else plants.loaded++
      if(drift>.005)fail(end,'pivot drift',.005,drift,'m',side)
      if(min<-.002)fail(end,'sole penetration',.002,-min,'m',side)
      if(pivot===null&&min<.015)fail(end,'free swing',.015,min,'m',side)
      if(interrupted&&tick>=51&&tick<=69&&(pivot===null||gapsMm.some(g=>Math.abs(g)>2)))
        fail(end,'rest plant','two planted shoes',shoe,'mm',side)
    }
    if(interrupted&&tick===69)checkPose(end,last,[-12.106639,4.437662,105])
    if(interrupted&&tick===70&&!close(previous?.speed,1.93/18))fail(end,'resume speed',1.93/18,previous?.speed,'m/s')
    const expected=c.inputs.filter(e=>e[0]===tick)
    if(!same(row.inputs,expected))fail(end,'input',expected,row.inputs)
    for(const [ordinal,[,op]] of expected.entries()){
      held=op==='down'
      activeEdge={boundary:tick,ordinal,phase:'dispatch',op,eligible:end+1}
      edges.push(activeEdge)
    }
  }
  const path=auditPath(solves.filter(s=>vector(s.feet,3)&&vector(s.fromFeet,3)&&vector(s.carry,3)&&vector(s.request,2)))
  if(path.first&&(!first||path.first.step<first.step))first=path.first
  const end=c.ticks*2
  if(levels.length!==9)fail(end,'levels',9,levels.length,'count')
  if(!same(groups,[3,3,3]))fail(end,'flights',[3,3,3],groups,'treads')
  if(!plants.loaded||!plants.swing)fail(end,'shoe coverage','plant and swing',plants)
  if(stops.length!==(interrupted?2:1)||moving||held||previous?.gait!=='idle')fail(end,'terminal','idle',previous?.gait)
  for(const [i,v] of intervals.slice().entries()){
    const release=edges[2*i+1]
    if(release)intervals.push({name:'brake-'+(i+1),start:release.boundary*2,end:v.end,peak:v.peak})
  }
  if(interrupted&&stops[0]&&edges[2]?.accepted)
    intervals.push({name:'rest',start:stops[0].step,end:edges[2].accepted-1,peak:0})
  const summary={id:c.id,input:inputDigest(c),seed:c.seed,sky:c.sky,first:0,last:end,levels,events,counts,
    edges,intervals,stops,plants,approach,closest,maxGap,terminal:previous?.gait,
    supportRevision:courseState(rows[0])?.groundRevision,actors:rows[0]?.actorDigest,
    nominalRise:.975,groups,
    seconds:end/120,actionSeconds:intervals.filter(v=>v.name.startsWith('walk-')).map(v=>(v.end-v.start+1)/120),
    clippingDepth:Math.max(0,-(closest?.gap??0)),air:solves.filter(e=>e.state==='airborne').length,
    path,firstContact:absent('No blocking pair on the unobstructed Arts route'),
    recoverySeconds:interrupted&&edges[2]?.accepted?(edges[2].accepted-138)/120:absent('No interruption')}
  return {first,summary}
}

export function compare(old,now){
  let first=null
  const differences=[]
  function check(step,event,a,b,unit='state',limit){
    const signed=finite(a)&&finite(b)?b-a:null
    const ok=limit===undefined?same(a,b):close(a,b,limit)
    if(ok&&same(a,b))return
    const d={...problem(step,event,a,b,unit),signed,ok}
    differences.push(d)
    if(!ok&&(!first||step<first.step))first=d
  }
  for(const key of ['id','input','seed','sky','first','last'])check(0,key,old[key],now[key])
  for(const key of ['levels','events','edges','intervals','stops']){
    const source=old[key],current=now[key]
    for(let i=0;i<Math.max(source.length,current.length);i++){
      const a=source[i],b=current[i],tag=key+'['+i+']'
      const when=v=>key==='edges'&&Array.isArray(v)?v[0]*2:v?.step??v?.start??(key==='levels'?v?.[0]:key==='events'?v?.[1]:v&&v.boundary*2)
      const step=Math.min(when(a)??Infinity,when(b)??Infinity)
      if(!a||!b){check(step,tag,a??null,b??null);continue}
      if(key==='levels'){
        check(step,tag+'.height',a[1],b[1],'m')
        check(step,tag+'.step',a[0],b[0],'solve',1)
      }else if(key==='events'){
        check(step,tag,[a[0],...a.slice(2)],[b[0],...b.slice(2)])
        check(step,tag+'.step',a[1],b[1],'solve',1)
      }else if(key==='edges')check(step,tag,a,b)
      else if(key==='stops'){
        check(step,tag+'.step',a.step,b.step,'solve',1)
        check(step,tag+'.support',[a.owner,a.level,a.part],[b.owner,b.level,b.part])
        for(let j=0;j<3;j++)check(step,tag+'.feet.'+j,a.feet[j],b.feet[j],'m',.001)
        check(step,tag+'.speed',a.speed,b.speed,'m/s',.001)
      }else{
        check(step,tag+'.name',a.name,b.name)
        check(step,tag+'.start',a.start,b.start,'solve',1)
        const end=Math.min(a.end,b.end)
        check(end,tag+'.end',a.end,b.end,'solve',1)
        check(end,tag+'.duration',(a.end-a.start)/120,(b.end-b.start)/120,'s',1/120)
        check(end,tag+'.peak',a.peak,b.peak,'m/s',.001)
      }
    }
  }
  for(const item of now.approach?.violations??[]){
    const prior=old.approach?.violations?.find(v=>v.side===item.side&&v.pivot===item.pivot&&v.step===item.step)
    if(!prior||item.min<prior.min-1e-9||item.drift>prior.drift+1e-9)
      check(item.step,'paving shoe probe',prior??null,item,'m')
  }
  for(const key of ['counts','terminal'])check(now.last,key,old[key],now[key])
  return {first,differences}
}

export function rejectedStart(c,first,trace=null){
  const details={...first,result:'failed',trace,tick:0,held:[],attempted:null,
    obstruction:first.actual,level:c.level??'ground',supportRevision:null,lastGood:null,
    history:[],recovery:absent('Rejected before dispatch'),viewTick:trace?0:null,
    views:trace?['player','wide'].map(id=>trace.replace(/trace\.jsonl$/,id+'/0.png')):[]}
  failures.set(c.id,details)
  return readCourseFailure(c.id)
}

export function diagnose(c,rows,first,trace){
  const solves=motions(rows),s=solves.find(m=>m.step===first.step)
  const tick=Math.ceil(first.step/2),row=rows[tick],at=rows.filter(r=>r.cameras?.player?.sample?.path&&r.cameras?.wide?.sample?.path)
    .sort((a,b)=>Math.abs(a.tick-tick)-Math.abs(b.tick-tick))[0]
  const history=solves.filter(m=>m.step<first.step&&m.stand&&m.support).slice(-4)
    .map(m=>({step:m.step,feet:m.feet,level:m.level,support:m.support}))
  const next=solves.find(m=>m.step>first.step&&m.speed>0&&m.request?.some(Boolean))
  const details={...first,result:'failed',trace:trace+'/trace.jsonl',tick,held:row?.held??[],
    attempted:s?.request??null,targetMetresPerSecond:s?.request?.map(v=>v*1.93)??null,obstruction:s?.cast?.hit??first.pair??null,level:s?.level??courseState(row)?.level??null,
    supportRevision:s?.support?.revision??courseState(row)?.groundRevision??null,lastGood:history.at(-1)?.feet??s?.fromFeet??courseState(rows[tick-1])?.feet??null,
    history,recovery:next?.step??absent('No later driven movement'),viewTick:at?.tick??null,
    views:at?['player','wide'].map(id=>trace+'/'+at.cameras[id].sample.path):[]}
  failures.set(c.id,details)
  return readCourseFailure(c.id)
}
