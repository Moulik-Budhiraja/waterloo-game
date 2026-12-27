import {Quaternion,Vector3} from 'three'
import type {PhysicsService,State,Vec,Rotation,Part,Event,Material} from '../physics-and-ragdoll/service.ts'
import {compound} from '../physics-and-ragdoll/shapes.ts'
import {mix} from '../physics-and-ragdoll/impulses.ts'
import {issuer,type Form,type describe} from './model.ts'

export type Snow={level:string,cover:number,ice:number,snowDepthM:number,packed?:number,pass?:(cell:string)=>void,
  material:Material&{name:string}}
export type Stamp=[string,number,number]
export type Rider={actor:string,kg:number,clear:boolean}
const limits={saucer:[.18,.065],toboggan:[.15,.055],carpet:[.20,.08],wood:[.24,.045]}
const hard={friction:.6,restitution:.2}
const clamp=(n:number)=>Math.min(1,Math.max(0,n))
export const gain=(slip:number)=>.25*clamp((slip-.5)/7.5)
export class Packing{
  cells=new Map<string,Stamp>()
  constructor(saved:Stamp[]=[]){for(const row of saved)this.cells.set(row[0],row)}
  sample(form:Form,s:Snow,[x,,z]:Vec){
    const key=JSON.stringify([s.level,Math.floor(x*2),Math.floor(z*2)]),mm=Math.round(s.snowDepthM*1000)
    const old=this.cells.get(key),reset=s.cover<.5||!!old&&mm>=old[2]+20
    const packed=clamp(s.packed??(reset?0:(old?.[1]??0)/2))
    const [a,b]=limits[form],snow=s.cover>=.5&&s.ice<.5
    const pair=snow?{friction:a+(b-a)*packed,restitution:.03}:mix(hard,s.material)
    return {key,packed,pair,snow,reset,commit:()=>{
      if(s.packed!==undefined)s.pass?.(key)
      else this.cells.set(key,[key,Math.min(2,(this.cells.get(key)?.[1]??0)+1),mm])
    }}
  }
}
type Info=ReturnType<typeof describe>
export function pieces(info:Info){
  return info.shapes.map((s):Part=>{
    const share=info.parts.find(p=>p.id===s.part)!.mass/info.shapes.filter(t=>t.part===s.part).length
    const base={id:s.part+'/'+s.id,offset:s.center,orientation:s.rotation,share}
    if(s.type==='box')return {...base,shape:{kind:'box',half:s.size.map(n=>n/2) as Vec}}
    if(s.type==='hull')return {...base,shape:{kind:'hull',vertices:s.vertices}}
    throw Error('Unexpected sled shape')
  })
}
const rotate=(v:Vec,q:Rotation)=>new Vector3(...v).applyQuaternion(new Quaternion(...q))
export function origin(s:State){return new Vector3(...s.position).sub(rotate(s.center,s.orientation!)).toArray()}
export type Frame={slip:number,speed:number,gain:number,strength:number,position:Vec,q:Rotation,support:State['support'],snow:boolean}
export type Start={position:Vec,orientation:Rotation,velocity?:Vec,spin?:Vec,level?:number,sleep?:boolean,missing?:string[]}
export function connect(sim:PhysicsService,id:string,form:Form,info:Info,start:Start,packing:Packing,
  sample:(point:Vec,state:State)=>Snow,draw:(position:Vec,q:Rotation)=>void,
  output:(f:Frame)=>void,emit:(kind:string,data:unknown)=>void){
  const material=issuer+'/'+id,missing=new Set(start.missing)
  let parts=pieces(info).filter(p=>!missing.has(p.id.split('/')[0]))
  let center=compound(parts,material).center.toArray()
  const weight=()=>info.parts.reduce((n,p)=>n+(missing.has(p.id)?0:p.mass),0)
  const mat=sim.material(material,hard)
  if(!mat.ok)throw Error(mat.reason)
  // A newly placed prop is immediately reachable. Do not invalidate
  // its grip for sub-centimetre bedding into a triangulated lawn.
  let placed=!!start.sleep
  const body=sim.registerBody({owner:issuer,id,parts,material,mass:weight(),level:start.level,
    position:rotate(center,start.orientation).add(new Vector3(...start.position)).toArray(),
    orientation:start.orientation,velocity:start.velocity,spin:start.spin,mode:start.sleep?'sleeping':'awake',
    writePose:({position,orientation:q})=>{if(!placed)draw(new Vector3(...position).sub(rotate(center,q!)).toArray(),q!)}})
  if(!body.ok){mat.remove();throw Error(body.reason)}
  const h=body.handle,state=()=>sim.read(h)!
  const pairs=new Map<string,()=>unknown>()
  const read=(s:State)=>{
    const pos=origin(s),surface=sample(pos,s)
    return {...packing.sample(form,surface,pos),surface,pos}
  }
  let contact=read(state()),crossing:typeof contact|undefined
  function pair(s:Snow){
    const {name}=s.material
    if(pairs.has(name))return
    const ordinary=mix(hard,s.material)
    const result=sim.surface(material,name,states=>{
      const current=states.find(v=>v.generation===h.generation)
      if(!current)return ordinary
      const now=read(current)
      return now.surface.material.name===name?now.pair:ordinary
    })
    if(result.ok)pairs.set(name,result.remove)
  }
  if(!start.sleep)pair(contact.surface)
  let strength=0,fade=0,frame:Frame|undefined
  const before=sim.beforeStep(()=>{
    const s=state()
    if(!s||sim.location(h)?.suspended)return
    if(s.mode==='sleeping'&&!pairs.size)return
    contact=read(s)
    const [x,y,z]=contact.pos
    const next=new Vector3(x,y,z).addScaledVector(new Vector3(...s.velocity),1/120).toArray()
    sim.sweep({kind:'sphere',radius:.01},{position:contact.pos},{position:next},{ignore:[h],level:s.level})
    pair(contact.surface)
    pair(sample(next,s))
  })
  function end(){crossing?.commit();crossing=undefined}
  const after=sim.afterStep(()=>{
    const s=state()
    if(!s||sim.location(h)?.suspended)return
    const {support,velocity,orientation:q}=s
    if(placed&&(new Vector3(...origin(s)).distanceTo(new Vector3(...start.position))>.014||
      new Quaternion(...q!).angleTo(new Quaternion(...start.orientation))>.06))placed=false
    const relative=new Vector3(...velocity)
    if(support)relative.sub(new Vector3(...support.velocity)).projectOnPlane(new Vector3(...support.normal))
    const slip=support?relative.length():0,active=contact.snow&&slip>=.5
    if(crossing&&(!active||crossing.key!==contact.key))end()
    if(contact.reset)packing.cells.delete(contact.key)
    if(active){
      crossing??=contact
      strength=clamp(strength+1/(120*.18));fade=strength/(120*.42)
    }else strength=clamp(strength-fade)
    output(frame={position:origin(s),q:q!,slip,speed:Math.hypot(...velocity),support,snow:contact.snow,
      strength,gain:active?gain(slip):0})
  })
  const off=sim.on('*',(e:Event)=>{if(e.a===h||e.b===h)emit(e.kind,e)})
  const seats=info.sockets.filter(s=>s.id.startsWith('seat-'))
  let riders:(Rider|null)[]=seats.map(()=>null)
  const disabled=()=>missing.has('body')||missing.has('runners')
  function change(next:typeof riders){
    const mass=next.reduce((n,r)=>n+(r?.kg??0),weight())
    const base=compound(parts,material),c=base.center.clone().multiplyScalar(weight())
    next.forEach((r,i)=>{if(r)c.addScaledVector(new Vector3(...seats[i].center),r.kg)})
    c.divideScalar(mass)
    const inertia=([0,1,2] as const).map(k=>{
      const distance=(v:Vector3)=>v.distanceToSquared(c)-(v.getComponent(k)-c.getComponent(k))**2
      return weight()*(base.tensor.elements[k*4]+distance(base.center))+
        next.reduce((n,r,i)=>n+(r?r.kg*distance(new Vector3(...seats[i].center)):0),0)
    }) as Vec
    const result=sim.setMassProperties(h,{centre:c.toArray(),inertia},mass)
    if(result.ok){center=c.toArray();riders=next}
    return result
  }
  function frames(){
    const s=state()
    return seats.map((seat,i)=>{
      const offset=rotate(seat.center,s.orientation!).sub(rotate(center,s.orientation!))
      return {actor:riders[i]?.actor,position:offset.clone().add(new Vector3(...s.position)).toArray(),
        orientation:s.orientation,velocity:new Vector3(...s.spin).cross(offset).add(new Vector3(...s.velocity)).toArray(),spin:s.spin}
    })
  }
  return {state,h,missing,read:()=>({handle:h,body:state(),frame,friction:contact.pair.friction,packed:contact.packed,
    seats:frames(),availableSeats:disabled()?0:riders.filter(r=>!r).length,disabled:disabled(),riders:riders.slice()}),
    placed:()=>placed,
    canLift:()=>{
      const s=state()
      return !!s&&!missing.size&&!riders.some(Boolean)&&!sim.location(h)?.suspended&&
        (s.mode==='sleeping'||placed&&!!s.support&&Math.hypot(...s.velocity)<.01&&Math.hypot(...s.spin)<.02)
    },
    load(add:Rider[]){
      const next=riders.slice()
      if(disabled()||!add.length)return {ok:false,reason:'unavailable'}
      for(const r of add){
        const i=next.indexOf(null)
        if(i<0||!r.actor||!r.clear||!Number.isFinite(r.kg)||r.kg<=0||next.some(a=>a?.actor===r.actor))return {ok:false,reason:'invalid load'}
        next[i]={...r}
      }
      return change(next)
    },
    unload(actor:string){
      if(!riders.some(r=>r?.actor===actor))return {ok:false,reason:'absent'}
      return change(riders.map(r=>r?.actor===actor?null:r))
    },
    detach(part:string){
      const lost=parts.filter(p=>p.id.startsWith(part+'/')),keep=parts.filter(p=>!lost.includes(p))
      if(!lost.length||!keep.length)return false
      const release=frames().filter(r=>r.actor),prior=state(),was=disabled()
      // replaceParts centres the new lobes about the current body position.
      // Move the centre of mass first so the surviving rails stay in place.
      const inertia:Vec=[prior.inertia[0],prior.inertia[4],prior.inertia[8]]
      const centre=compound(keep,material).center.toArray()
      if(!sim.setMassProperties(h,{centre,inertia}).ok)return false
      const result=sim.replaceParts(h,keep,prior.revision+1)
      if(!result.ok){sim.setMassProperties(h,{centre:prior.center,inertia});return false}
      placed=false
      missing.add(part);parts=keep
      change(disabled()?seats.map(()=>null):riders)
      emit('detached',{part,parts:lost,mass:info.parts.find(p=>p.id===part)!.mass,prior})
      if(!was&&disabled())emit('supportLost',{release})
      return true
    },
    dispose(){end();before();after();off();body.remove();pairs.forEach(remove=>remove());mat.remove()}}
}
