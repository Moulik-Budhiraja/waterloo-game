import {measure,compare,motions} from './compare.mjs'
import {auditPath} from './path.mjs'
import {measureSite} from './measure.mjs'
import {adapter} from './cases.mjs'

// Copy only the row under test. The scorer is read-only, so even the
// departure case can be fault-injected without retaining a second train run.
export function siteMutations(c,original){
  const evidence=[]
  function alter(tick,event,inject,step=tick*2){
    const rows=original.slice()
    const row=rows[tick]=structuredClone(original[tick])
    inject(row.observations[adapter])
    const {first}=measureSite(c,rows)
    evidence.push({name:event,ok:first?.step===step&&first.event===event,expected:{event,step},first})
  }
  alter(1,'wrong floor',q=>{q.level++})
  if(c.id==='mc-chair')alter(12,'chair identity',q=>{q.seat[0]+=.002})
  if(c.id==='mc-occupied'){
    alter(6,'unavailable chairs',q=>{q.choice='sit'})
    alter(6,'chair reservation',q=>{q.chairs[0].locked=false})
    alter(7,'occupied E',q=>{q.events.find(e=>e.kind==='dispatch').seat=q.chairs[0].point},12)
    alter(13,'conversation focus',q=>{q.focus='phone'})
    alter(35,'chair occupant',q=>{q.chairs[0].actor.feet[0]+=.002})
    alter(36,'chair reservation',q=>{q.chairs.find(a=>!a.actor).locked=true})
    alter(49,'released E',q=>{q.events.find(e=>e.kind==='dispatch').seat=q.chairs.find(a=>a.actor).point},96)
    alter(49,'chair identity',q=>{q.seat[0]+=.002})
    alter(90,'chair occupant',q=>{q.chairs.find(a=>a.actor).actor=null})
  }
  if(c.id.startsWith('ion-')){
    alter(12,'leaf',q=>{q.train.anchor[0]+=.01})
    if(c.id!=='ion-shut'){
      alter(80,'local v',q=>{q.train.v+=.0011})
      alter(88,'train authority',q=>{q.train.boarded=false})
    }
  }
  if(c.id==='slc-miss')alter(29,'buffer expiry',q=>{
    q.events.find(e=>e.kind==='motion'&&e.step===58).buffer=0
  })
  if(c.id==='lake-return')alter(100,'stroke',q=>{q.water=false})
  if(c.id==='dock-rail')alter(23,'through-wall',q=>{
    const e=q.events.find(e=>e.kind==='motion'&&e.step===45)
    e.feet[0]-=.01*Math.sin(c.pose[2])
    e.feet[2]-=.01*Math.cos(c.pose[2])
  },45)
  return evidence
}

// These are independent copies of the captured course, never inputs to
// replay. The pane is a comparator fixture, not geometry placed at Arts.
export function mutations(c,original,reference){
  const evidence=[]
  function expect(name,first,step,event){
    const ok=step===null?!first:first?.step===step&&first.event===event
    evidence.push({name,ok,expected:{step,event},first})
  }
  function altered(change){
    const copy=structuredClone(original)
    change(motions(copy))
    const {first,summary}=measure(c,copy)
    const diff=compare(reference,summary).first
    return !first||diff&&diff.step<first.step?diff:first
  }
  const last=reference.levels.at(-1)[0]
  expect('missing last level',altered(m=>{
    for(const s of m.slice(last-1))if(s.stone!==null)s.stone=null
  }),last,'tread')
  expect('grounded gap',altered(m=>{m[70].gapMm=1.1}),71,'ground gap')
  const stop=reference.stops.at(-1).step
  expect('late stop',altered(m=>{
    for(const s of m.slice(stop-1,stop+1)){s.speed=.05;s.gait='walking'}
  }),stop,'brake deadline')

  const motion=motions(original),pane={id:'pane/closed',x:0,half:.005}
  const sign=c.id==='arts-down'?-1:1
  const span=structuredClone(motion.slice(0,120))
  for(const s of span){
    s.feet=[-sign*.295,4.3,105]
    s.fromFeet=[...s.feet]
    s.request=[sign,0]
    s.carry=[0,0,0]
  }
  const through=structuredClone(span)
  for(const s of through.slice(0,16))s.feet[0]=s.fromFeet[0]=-sign
  through[16].fromFeet[0]=-sign
  through[16].feet[0]=sign
  expect('held through-wall segment',auditPath(through,{pane}).first,17,'through-wall')
  expect('unobstructed stall',auditPath(span).first,120,'progress')
  const blocked=structuredClone(span)
  for(const s of blocked)s.refused={kind:s.step===1?'contact':'constraint',pair:pane.id,cause:'closed'}
  for(let i=0;i<24;i++){
    const s=structuredClone(motion[i])
    s.step=121+i
    if(!i)s.inputs=[[60,'up','KeyW'],[60,'down','KeyS']]
    s.request=[-sign,0]
    s.fromFeet=blocked.at(-1).feet.slice()
    s.feet=[s.fromFeet[0]-sign*.005,4.3,105]
    blocked.push(s)
  }
  const rule={pane,refusal:{resume:121}}
  expect('one refusal then fresh retreat',auditPath(blocked,rule).first,null,null)
  expect('no retreat',auditPath(blocked.slice(0,120),rule).first,120,'retreat')
  const stale=structuredClone(blocked)
  stale[120].inputs=[]
  expect('no fresh reverse input',auditPath(stale,rule).first,121,'retreat edge')
  const silent=structuredClone(blocked)
  delete silent[0].refused
  expect('unlogged refusal',auditPath(silent,rule).first,1,'refusal')
  return evidence
}
