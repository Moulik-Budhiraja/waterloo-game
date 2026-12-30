import {Box3,Matrix4,Quaternion,Ray,Vector3} from 'three'
import type {Room} from '../../room.ts'
import {interior} from '../damage-model/catalogue.ts'
import {legacy,owner,tiles} from './plan.ts'
import type {Ticket} from './render.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {PartView,Profile} from '../damage-model/parts.ts'

type Vec=[number,number,number]
const profile=(part:string,slot:string):Profile=>part==='face'?'glass':part==='top'||part==='edge'?'wood':
 slot==='metals'?'steel':'plastic'
export function connect(room:Room,ticket:Ticket,damage:DamageModel,changed:(ids:string[])=>void){
 const off:VoidFunction[]=[],state=new Map<string,PartView>()
 const devices=new Map(ticket.inventory.map(item=>[item.p.id,{...item,power:true,revision:0,session:null as string|null}]))
 // Keep the original room partition as owner of each desk. Its segment
 // ordinal comes from the catalogue, never from the new render order.
 const children=new Map<string,string[]>(),absent=new Set<string>()
 const groups=room.barriers?interior(room).filter(g=>g.walls[0].partition?.w===1.199):[]
 for(const {p} of devices.values())if(p.model.startsWith('row')){
  if(!groups.length)break
  const [x,z]=room.world(p.x,p.z)
  const row=groups.find(({walls})=>walls.length===4&&
   Math.abs((walls[0].a[0]+walls[2].a[0])/2-x)<.001&&Math.abs((walls[0].a[1]+walls[2].a[1])/2-z)<.001)
  if(!row)continue
  const ids=[...devices.keys()].filter(k=>k.startsWith(p.id.slice(0,-3)))
  children.set(row.def.key,ids)
  if(damage.readPart(row.def.key)?.broken)for(const id of ids)absent.add(id)
 }
 type Device=ReturnType<typeof devices.values> extends MapIterator<infer D>?D:never
 const working=(d:Device)=>!absent.has(d.p.id)&&d.power&&
  !d.parts.some(part=>state.get(d.p.id+'/'+part.id)?.broken)
 function project(id:string){
  const d=devices.get(id)!
  const tile=d.session?tiles.indexOf(d.session)*2:d.p.tile??-1
  for(const part of d.parts){
   const key=id+'/'+part.id,parent=part.id==='keys'?'keybed':part.id==='wheel'?'mouse':part.id
   ticket.draws.get(key)!(state.get(id+'/'+parent),tile,working(d),absent.has(id))
  }
 }
 const feeds=()=>[...devices.values()].filter(d=>d.p.model==='projector'&&working(d)).length
 function output(){
  const ctl=legacy.get(room)!
  ctl.available=!!feeds()&&[...devices.values()].some(d=>d.p.model==='roll'&&working(d))
  ctl.sync?.()
 }
 const release=()=>{for(const fn of off.splice(0).reverse())fn()}
 try{
  for(const {p,parts} of devices.values())for(const part of parts){
   if(part.status==='decorative')continue
   const key=p.id+'/'+part.id,glass=part.id==='face'
   off.push(damage.registerPart({key,owner,kind:glass?'glass':p.model.startsWith('row')?'furniture':'fixture',
    profile:profile(part.id,part.slots[0]),source:'lab/1',removable:glass},{project:view=>state.set(key,view)}))
  }
  for(const id of devices.keys())project(id)
  output()
  off.push(damage.subscribe(events=>{
   const ids=new Set<string>()
   for(const e of events)if(e.kind==='partChanged'){
    for(const id of children.get(e.target)??[]){
     if(e.after.broken)absent.add(id)
     else absent.delete(id)
     ids.add(id)
    }
    if(!e.target.startsWith(owner+'/'))continue
    const id=e.target.slice(0,e.target.lastIndexOf('/'))
    if(!devices.has(id))continue
    state.set(e.target,e.after);ids.add(id)
   }
   for(const id of ids){
    const d=devices.get(id)!
    d.revision++
    if(!working(d))d.session=null
    project(id)
   }
   if(ids.size){output();changed([...ids].sort())}
  }))
 }catch(e){release();throw e}
 function stations(){
  return [...devices.values()].filter(d=>d.p.model==='fixed'||d.p.model==='portable').map(d=>({
   id:d.p.id,model:d.p.model,screen:d.session??d.p.screen,revision:d.revision,platform:d.p.model==='fixed'?'Windows':'personal',
   restricted:true,working:working(d),sockets:absent.has(d.p.id)?[]:d.sockets.filter(s=>!state.get(d.p.id+'/'+s.part)?.broken)
  }))
 }
 function update(id:string,revision:number,value:boolean|string[]|null){
  const d=devices.get(id)
  if(!d||absent.has(id)||d.revision!==revision)return
  if(typeof value==='boolean')d.power=value
  else if(d.p.model==='fixed'&&(!value||working(d)&&value.length===1&&tiles.includes(value[0])))d.session=value?.[0]??null
  else return
  d.revision++;project(id);output();changed([id])
  return stations().find(s=>s.id===id)??{id,revision:d.revision,working:working(d)}
 }
 // The room supplies movement barriers. These oriented boxes are contact-only.
 function ray(origin:Vec,direction:Vec,limit:number,barriers:Box3[]=[]){
  const r=new Ray(new Vector3(...origin),new Vector3(...direction).normalize())
  let nearest=limit+1e-6,key:string|undefined
  for(const barrier of barriers){
   const hit=r.intersectBox(barrier,new Vector3())
   if(hit)nearest=Math.min(nearest,hit.distanceTo(r.origin))
  }
  const transform=new Matrix4(),box=new Box3(),point=new Vector3()
  for(const {p,shapes} of devices.values()){
   if(absent.has(p.id))continue
   const frame=new Matrix4().makeRotationY(p.yaw).setPosition(p.x,p.y,p.z).premultiply(room.group.matrixWorld)
   for(const s of shapes){
    const id=p.id+'/'+s.part
    if(s.type!=='box'||state.get(id)?.blocking===false)continue
    transform.makeRotationFromQuaternion(new Quaternion(...s.rotation)).setPosition(...s.center).premultiply(frame).invert()
    box.max.set(...s.size).multiplyScalar(.5);box.min.copy(box.max).negate()
    const local=r.clone().applyMatrix4(transform)
    if(local.intersectBox(box,point)&&point.distanceTo(local.origin)<nearest){
     nearest=point.distanceTo(local.origin);key=id
    }
   }
  }
  // Movement walls and door leaves remain authoritative. A swept 5 mm probe
  // between origin and hit cannot step over the thinnest room partition.
  if(key&&room.barriers){
   for(let t=0;t<nearest;t+=.008){
    const {x,y,z}=r.at(t,point)
    if(y<room.y||room.barriers.blocked(x,y,z,.005,.001))return
   }
  }
  return key
 }
 return {stations,update,release,feeds,ray,devices}
}
