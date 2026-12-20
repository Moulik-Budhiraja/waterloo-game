import {Matrix4,Mesh,Vector3 as V,type Object3D} from 'three'
import {extrude,volume,type Part} from './fit.ts'
import type {Bill,Vec,Point} from './plan.ts'
import {sweep,type Obstacle} from './clearance.ts'

export type Opening=Bill['openings'][number]
export type Pose={angle:number,latched:boolean}
export type Socket={id:string,part:string,at:Vec}
export type DoorCommand={
 id:string,angle:number,receipt:string,cause:string,velocity:number,
 grip?:'front'|'back'|'pull',contact?:'accepted'|'refused'|'missed'|'cancelled',latch?:boolean,forced?:boolean,
 marker?:'open'|'close'|'slam'|'creak'|'latch'|'lock'|'release',obstacles?:Obstacle[]
}
type Cut=[string,Vec[],Vec[]]
export function readCuts(meshes:Map<string,Object3D>){
 const inventory=new Map<string,Cut[]>()
 for(const key of ['panel','flush','fold','fittings']){
  const m=meshes.get(key)
  if(!(m instanceof Mesh))throw Error('missing '+key)
  const points=m.geometry.attributes.position
  const cuts:Cut[]=JSON.parse(m.userData.rings)
  let count=0
  for(const [kind,a,b] of cuts){
   if(!kind||a.length!==b.length||a.length<3)throw Error('invalid '+key)
   for(const [x,y,z] of a.concat(b)){
    let match=false
    for(let i=0;i<points.count;i++)if(Math.hypot(points.getX(i)*1000-x,points.getY(i)*1000-y,points.getZ(i)*1000-z)<.001){match=true;break}
    if(!match)throw Error('invalid ring '+kind)
    count++
   }
  }
  if(!count)throw Error('empty '+key)
  inventory.set(key,cuts)
 }
 return inventory
}
export type Stock=ReturnType<typeof readCuts>
const D=34.925
export const home=():Pose=>({angle:0,latched:true})
export const limit=(o:Opening)=>o.type==='fold'?80:90
export const dimensions=(o:Opening)=>({fold:o.type==='fold',w:o.type==='fold'?366.4:o.w-6,h:o.type==='fold'?2010:o.h-13,
 hand:o.hand==='left'?1:-1,side:o.swing==='in'?1:-1})
export function fitDoor(o:Opening,stock:Stock){
 const {w,h,fold}=dimensions(o)
 const result:Part[]=[]
 function add(id:string,link:string,finish:string,[key,a,b]:Cut,map:(v:Vec)=>V,grip?:Point){
  const rest=extrude(a.map(map),b.map(map))
  result.push({id:o.id+'/'+id,link:o.id+'/'+link,finish,hull:rest,rest,stock:key,grip,mass:volume(rest)*(finish==='metal'?7.8e-6:6e-7)})
 }
 const hardware=stock.get('fittings')!
 function fitting(key:string,id:string,link:string,x:number,y:number,z:number,scale=1){
  for(const cut of hardware)if(cut[0]===key)add(id,link,'metal',cut,([u,v,t])=>new V(u+x,(v-250)*scale+250+y,t+z))
 }
 for(const link of fold?['leaf','guide']:['leaf']){
  const flush=o.leaf==='flush'
  const grip:Point=[w-(fold?70:115),965]
  const name=fold?'fold':flush?'flush':'panel'
  const start=result.length
  for(const cut of stock.get(name)!){
   if(cut[0]==='tear')continue
   const finish=flush||fold||o.painted?'painted':'oak'
   add(link,link,finish,cut,([x,y,z])=>{
    if(fold)return new V(x-1750,y+10,z+D)
    if(flush)return new V(x-900+(x-900>381?w-762:0),y+10+(y>990?h-1981.2:0),z)
    // Keep the stiles, rails and 6 mm rebates intact when shortening the fields.
    const dw=w-812.8
    x+=x<200?0:x<612?dw/2:dw
    const dy=h-2032
    y+=y<475?0:y<1251?dy*3/8:y<1834?dy*7/8:dy
    return new V(x,y+10,z)
   },link==='leaf'&&fold?undefined:grip)
  }
  if(flush||fold){
   const pieces=result.slice(start),mass=pieces.reduce((sum,p)=>sum+p.mass,0)
   for(const p of pieces)p.mass*=12*w*h*1e-6/mass
  }
 }
 if(fold){
  fitting('pin','pivot','leaf',0,h/2-240,0,h/76)
  fitting('pin','middle','leaf',w,h/2-240,0,h/76)
  for(const cut of ['pull','lip'])fitting(cut,'pull','guide',w-70-2046.4,10,D)
  fitting('guide','roller','guide',w-2116.4,10,0)
 }else{
  for(const [i,y] of [250,h/2,h-250].entries())fitting('pin','hinge'+i,'leaf',0,y-240,0)
  for(const k of ['front','back','latch'])fitting(k,k,'leaf',w-812.8,10,0)
 }
 return result
}

// A single frame drives the drawn ranges, surviving sockets and the collision owner.
// Reflect the complete assembly (including its local thickness) for each reverse fit.
export function frames(o:Opening,depth:number,angle:number){
 const {fold,side,hand,w}=dimensions(o)
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
 const pivot=o.x*1000+hand*((fold?40:3)-o.w/2)
 const z=(side===1?0:-depth)-(fold?side*D:0)
 function frame(sine:number,x:number,t:number){
  return new Matrix4().set(hand*c,0,-hand*sine,pivot+hand*x,
   0,1,0,0,side*sine,0,side*c,z+side*t,0,0,0,1)
 }
 const result=new Map([[o.id+'/leaf',frame(s,0,0)]])
 if(fold)result.set(o.id+'/guide',frame(-s,w*c,w*s))
 return result
}
export function posed(parts:Part[],frames:Map<string,Matrix4>){
 return parts.map(p=>{
  const m=frames.get(p.link!)!
  const reverse=m.determinant()<0
  const hull=p.rest!.map(f=>{
   const points=f.map(v=>v.clone().applyMatrix4(m))
   return reverse?points.reverse():points
  })
  return {...p,hull}
 })
}
export function doorSockets(o:Opening,depth:number,angle:number,missing:Set<string>){
 const {w,h,fold,side,hand}=dimensions(o)
 const m=frames(o,depth,angle),sockets:Socket[]=[]
 const add=(name:string,part:string,x:number,y:number,z:number,link='leaf')=>{
  if(!missing.has(o.id+'/'+part))sockets.push({id:o.id+'/'+name,part:o.id+'/'+part,at:new V(x,y,z).applyMatrix4(m.get(o.id+'/'+link)!).toArray()})
 }
 if(fold){
  add('pivot','pivot',0,10+h/2,0)
  add('joint','middle',w,10+h/2,0)
  add('guide','roller',w,2020,0,'guide')
  add('pull','pull',w-70,965,D-5,'guide')
 }else{
  for(const [i,y] of [250,h/2,h-250].entries())add('hinge'+i,'hinge'+i,0,y+10,0)
  add('grip','front',w-115,965,46)
  add('reverse','back',w-115,965,-D-46)
  add('latch','latch',w,965,-D/2)
  const jamb=hand===1?o.b-19:o.a+19
  if(!missing.has('jamb/'+jamb))sockets.push({id:o.id+'/strike',part:'jamb/'+jamb,at:[jamb,965,(side===1?0:-depth)-side*D/2]})
 }
 return sockets
}

export function resolvePose(o:Opening,depth:number,previous:Pose,request:DoorCommand,parts:Part[],conditions:Record<string,{cp:number}>,missing:Set<string>){
 const {angle,velocity,contact}=request
 const cp=(id:string)=>conditions[o.id+'/'+id]?.cp??100
 const fold=o.type==='fold'
 if(!Number.isFinite(angle)||!Number.isFinite(velocity)||!request.receipt||!request.cause)return
 if(contact&&contact!=='accepted')return
 if(!request.forced&&previous.latched&&contact!=='accepted'&&request.marker!=='lock')return
 if(request.grip&&!request.forced&&missing.has(o.id+'/'+request.grip))return
 if(request.marker==='lock')return angle===previous.angle?
  {...previous,direction:0,obstructed:false,end:angle===0||angle===limit(o)}:undefined
 const hinges=fold?['pivot','middle','track','roller']:['hinge0','hinge1','hinge2']
 if(missing.has(o.id+'/leaf')||fold&&missing.has(o.id+'/guide')||hinges.some(k=>cp(k)>0&&cp(k)<25))return
 const target=Math.max(0,Math.min(limit(o),angle))
 const at=(a:number)=>posed(parts,frames(o,depth,a))
 const safe=sweep(previous.angle,target,at,request.obstacles??[])
 const latched=safe===0&&!!request.latch&&(fold||cp('latch')>=25)
 return {angle:safe,latched,obstructed:safe!==target,end:safe===0||safe===limit(o),direction:Math.sign(safe-previous.angle)}
}
