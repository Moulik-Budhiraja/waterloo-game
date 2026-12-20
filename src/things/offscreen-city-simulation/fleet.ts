import {createClock} from '../game-clock/index.ts'
import {Navigation,type Itinerary,type Request,type Pose} from '../navigation/index.ts'
import type {Context} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {CitySimulation,type Unit} from './index.ts'

// A real worker certifies the test lane once. Give each physical copy a
// distinct support and ID, keeping Navigation.plan, cancellation and cursors
// without starting thousands of redundant browser workers for identical data.
class Copies extends Navigation{
 template:Itinerary
 constructor(world:WorldStreaming,physics:Context['physics'],template:Itinerary){
  super(world,physics)
  this.template=template
 }
 override async quote(r:Request){
  const support=r.start.support
  if(r.goal.support!==support||r.profile.pace!==5)throw Error('Invalid duplicate lane')
  return {...this.template,goal:r.goal,sections:this.template.sections.map(e=>({...e,id:support+'.'+e.id,support,to:support}))}
 }
}

export async function fleet(world:WorldStreaming,ctx:Context,template:Itinerary,start:Pose,epoch:number,count:number){
 if(![0,256,4096].includes(count)||Math.abs(template.metres-20)>.001||template.sections.some(e=>e.gate))
  throw Error('Invalid fleet fixture')
 const nav=new Copies(world,ctx.physics,template),clock=createClock(epoch)
 const service=new CitySimulation(clock,nav,world)
 const owner='fleet',generation=1
 try{
  const units:Unit[]=Array.from({length:count},(_,i)=>({id:'u'+i,kind:'courier',pose:{...start,support:'copy.'+i},
   vehicle:'v'+i,crew:['c'+i],seats:1,capacity:0,profile:{mode:'drive',pace:5}}))
  const remove=service.registerOperator(owner,{source:'replica',generation,coverage:['Waterloo'],units})
  for(const [i,u] of units.entries())service.submit({id:'order'+i,owner,unit:u.id,generation,sequence:i+1,issued:epoch,
   earliest:epoch,priority:0,calls:[{id:'end',pose:{...template.goal,support:u.pose.support}}]})
  await service.drain()
  const before=service.counters()
  const timer=Performance.prototype.now.bind(performance)
  const at=timer()
  for(let i=0;i<500;i++)clock.step(.001)
  const ms=timer()-at,after=service.counters()
  const inspections=after.inspections-before.inspections,samples=after.samples-before.samples
  if(inspections!==500||samples||after.boundaries!==before.boundaries||clock.now().instant!==epoch+500)
   throw Error('Unexpected work on empty interval')
  let sum=0
  for(const u of units){
   const q=service.unit(u.id)!
   if(q.status!=='moving'||Math.abs(q.lane!-852.5)>.001)throw Error('Incorrect lane for '+u.id+' '+q.status+' '+q.reason+' '+q.lane)
   sum+=q.lane!
  }
  const arrivals=new Set<string>()
  service.on('arrived',e=>{
   if(e.instant===epoch+4000)arrivals.add(e.id)
  })
  const result=clock.step(3.5)
  if(arrivals.size!==count||result?.status!=='complete'||service.counters().arrivals!==count)
   throw Error('Fleet arrivals '+arrivals.size+' / '+count+' '+result?.error)
  remove()
  const traffic=nav.stats()
  if(traffic.handles||traffic.pending||traffic.reads||traffic.reservations)throw Error('Retained navigation')
  service.stop()
  const {parked,operators,queued,handles,queuedReads,reservations,sceneObjects,subscriptions,pending,receipts,indexedPages,remote}=service.stats()
  const retained={parked,operators,queued,handles,queuedReads,reservations,sceneObjects,subscriptions,pending,receipts,indexedPages,remote}
  if(Object.values(retained).some(Boolean))throw Error('Retained records')
  return {ms,count,sum,arrivals:arrivals.size,inspections,samples,retained,traffic}
 }finally{service.stop();clock.stop();nav.stop()}
}
