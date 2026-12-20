// Private acceptance provider. Only this fixture translates test doses to committed
// stages. Production owners call applyPart with damage-model snapshots.
import {Group,Vector3 as V} from 'three'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {physical} from './physical.ts'
import {profile,type openShell,type Part,type Plan,type Vec,type DoorCommand} from './index.ts'
import {intersects,occupied,type Obstacle} from './clearance.ts'
import {mark} from './marks.ts'
import {planShell} from './plan.ts'

type Shell=ReturnType<typeof openShell>
type Options={x?:number,y?:number,reverse?:boolean,cancel?:boolean,insert?:'pane'|'slab'|'door'}
export function fixturePhysics(get:()=>Shell,plan:()=>Plan){
 const sounds:object[]=[],events:string[]=[],released:{id:string,mass:number}[]=[]
 const worlds=new Map<Group,{service:PhysicsService,count:number}>()
 function register(id:string,group:Group,parts:Part[]){
  const service=new PhysicsService()
  const body=parts.some(p=>p.link)?physical(service,id,group,parts):undefined
  const record={service,count:parts.length}
  worlds.set(group,record)
  return {
   replaceParts(next:Part[],revision:number){
    body?.replaceParts(next,revision)
    record.count=next.length
   },
   release(){body?.release();service.dispose();worlds.delete(group)}
  }
 }
 function world(){
  const [group,record]=[...worlds][0]
  return {group,service:record.service}
 }
 const point=(group:Group,x:number,y:number,z:number)=>new V(x,y,z).divideScalar(1000).applyMatrix4(group.matrixWorld).toArray()
 const reset=()=>{sounds.length=events.length=released.length=0}
 const stats=()=>({groups:worlds.size,shapes:[...worlds.values()].reduce((n,r)=>n+r.count,0)})
 function probe(){
  const shell=get(),s=shell.read(),{service,group}=world(),o=s.openings[0],b=planShell(plan())
  const wall=(x:number,y=1016)=>service.ray(point(group,x,y,1000),point(group,x,y,-1000)).map(h=>h.part.split('#')[0])
  const centre=wall(o.x*1000,1000)
  const hit=shell.ray(new V(...point(group,o.x*1000,1000,1000)),new V(0,0,-1).transformDirection(group.matrixWorld))
  const wide=service.sweep({kind:'box',half:[.25,.1,.02]},{position:point(group,-812.8,1016,500)},{position:point(group,-812.8,1016,-500)})
  const moving=s.layers.filter(p=>p.link)
  const pose=moving.filter(p=>p.stock==='stile'||p.stock==='skin').map(p=>p.hull[0].map(v=>v.toArray()))
  const condition=s.changes.conditions['1/2/2/face']
  return {opening:o.pose,id:o.id,sockets:s.moving,through:s.through,pose,centre,ray:hit?shell.surfaceAt(hit).part:null,wall:wall(-812.8),west:wall(-1219.2),
   wide:wide.map(v=>v.part),parts:[...new Set(moving.map(p=>p.id))],cost:shell.cost(),changes:s.changes,
   mark:mark(b,condition),sounds,events,released,revision:s.revision}
 }
 function poseDoor(angle:number,receipt:string,options:Partial<DoorCommand>={}){
  const shell=get(),id=shell.read().openings[0].id
  const result=shell.sampleDoor({angle,id,receipt,velocity:1,cause:'hand',contact:'accepted',...options})
  const penetrating=options.obstacles?.some(box=>shell.read().layers.some(p=>p.link&&intersects(p.hull,occupied(box))))??false
  return {result:result??null,penetrating,...probe()}
 }
 function contact(dp:number,receipt:string,options:Options={}){
  const {x=-812.8,y=1016,reverse,insert}=options
  const shell=get(),s=shell.read()
  if(options.cancel||s.changes.receipts.includes(receipt))return null
  if(!Number.isSafeInteger(dp)||dp<0||dp>200)throw Error('invalid test dose')
  let {service,group}=world()
  const cleanup:(()=>void)[]=[]
  try{
   if(insert==='slab'){
    group=new Group();group.rotation.x=-Math.PI/2;group.updateMatrixWorld()
    service=new PhysicsService()
    cleanup.push(()=>service.dispose(),physical(service,'rotated',group,s.layers).release)
   }
   if(insert){
    const d=insert==='pane'?4:insert==='door'?34.925:100
    const fixture=service.registerBody({owner:'intervening',id:insert,position:point(group,x,y,500),orientation:group.quaternion.toArray(),
     mode:'static',parts:[{id:insert,shape:{kind:'box',half:[.3,.3,d/2000]}}]})
    if(!fixture.ok)throw Error(fixture.reason)
    cleanup.push(fixture.remove)
   }
   const a=reverse?-1000:1000,from=point(group,x,y,a),to=point(group,x,y,-a)
   const hit=service.ray(from,to)[0]
   if(!hit)return null
   const id=hit.part.split('#')[0]
   if(hit.body.owner==='intervening')return {id,receipt,from,to,point:hit.point,contacts:1}
   const p=s.layers.find(p=>p.id===id)!
   const divisor={drywall:.5,upholstery:.5,wood:1,plastic:1,'sheet metal':2,masonry:4}[profile(p)]
   const before=s.changes.conditions[id]?.cp??100,cp=Math.max(0,before-Math.floor(dp/divisor))
   const local=new V(...hit.point).applyMatrix4(group.matrixWorld.clone().invert()).multiplyScalar(1000).toArray()
   const accepted=shell.applyPart({id,revision:s.revision+1,receipt,cause:'strike',cp,point:local})
   return {id,cp,accepted,receipt,contacts:1,point:local}
  }finally{for(const f of cleanup.reverse())f()}
 }
 function repair(id:string,receipt:string,obstacles:Obstacle[]=[]){
  const shell=get()
  return shell.applyPart({id,revision:shell.read().revision+1,receipt,cause:'replacement',repair:true,cp:100,point:[0,0,0],obstacles})
 }
 return {reset,stats,register,foley:(e:object)=>sounds.push(e),released:({id,mass}:{id:string,mass:number})=>released.push({id,mass}),
  listen:(e:object)=>events.push((e as {event:string}).event),probe,poseDoor,contact,repair}
}
