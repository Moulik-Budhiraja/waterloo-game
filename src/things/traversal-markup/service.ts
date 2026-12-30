import {Matrix4,Quaternion,Vector3 as V,Box3,Ray} from 'three'
import type {extract,Point,Profile} from './index.ts'
import type {PhysicsService,Handle,Shape,Hit,State} from '../physics-and-ragdoll/service.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'
import {check,vec} from '../physics-and-ragdoll/shapes.ts'
import {Loads} from './loads.ts'

type Mark=ReturnType<typeof extract>[number]
export type Patch={profile:Profile & {slats?:{boards:number[][]}},marks:Mark[],local?:Matrix4}
export type Binding={
  instance:string,owner:string,variant:string,revision:string,level:number,pose:Matrix4,
  parts:string[],patches:Patch[],body?:Handle,active?:boolean,occupied?:(key:string)=>boolean,
  solids?:{id:string,center:Point,size:Point,rotation?:number[]}[],proxy?:(hit:Hit)=>boolean,
  walking?:(x:number,z:number)=>number|undefined
}
export type Search={bounds:[Point,Point],origin:Point,level:number,kinds?:string[],radius?:number}
export type Contact={
  instance:string,owner:string,part:string,key:string,kind:string,generation:number,revision:number,
  level:number,point:Point,normal:Point,outward:Point,edge?:Point[],hands?:Point[],feet?:Point[],
  stand?:Point|null,exit?:Point,landing?:Point,polygon:Point[],local:Mark,velocity:Point,active:boolean
}
export type Actor={
  feet:Point,level:number,facing?:Point,origin:Point,reach:number,path?:Point[],body?:Handle,rigId?:string,
  palms?:Point[],handRadius?:number,shape?:Shape,offset?:Point,low?:boolean,required?:Point[]
}
export type Change={instance:string,kind:'ready'|'removed'|'state'|'moved'|'unavailable',
  before:number|null,after:number|null,velocity:Point,keys:string[]}
export type Surface={polygon:Point[],holes:Point[][],normal:Point,transform:number[],owner:string,instance:string,
  material:string,level:number,revision:number,part:string,boards?:number[][],lip:Point[]}
type Entry={def:Binding,generation:number,revision:number,contacts:Contact[],faces:Surface[],cells:string[],velocity:Point}
const cell=(l:number,x:number,z:number)=>[l,x,z].join('/')
const first=(n:number)=>Math.ceil(n/8)-1
const last=(n:number)=>Math.floor(n/8)
function rigid(m:Matrix4){
  const e=m.elements
  check(e.every(n=>Number.isFinite(n)&&Math.abs(n)<Number.MAX_SAFE_INTEGER)&&e[3]===0&&e[7]===0&&e[11]===0&&e[15]===1&&
    Math.abs(m.determinant()-1)<1e-5&&[0,1,2].every(i=>Math.abs(new V().setFromMatrixColumn(m,i).length()-1)<1e-5),'invalid pose')
}
const world=(m:Matrix4)=>(p:Point)=>vec(p).applyMatrix4(m).toArray()
const order=(a:string,b:string)=>a<b?-1:a>b?1:0
let serial=0
// Refine a legacy enclosing barrier against owner-supplied solid boxes.
// These are part-local geometry tests, never extra bodies in the solver.
function obstruction(def:Binding,a:Point,b:Point,radius:number){
  const distance=vec(a).distanceTo(vec(b))
  let nearest=Infinity,id=''
  for(const solid of def.solids??[]){
    const transform=new Matrix4().makeRotationFromQuaternion(new Quaternion(...(solid.rotation??[0,0,0,1])))
      .setPosition(vec(solid.center)).premultiply(def.pose).invert()
    const start=vec(a).applyMatrix4(transform),end=vec(b).applyMatrix4(transform)
    const half=vec(solid.size).multiplyScalar(.5).addScalar(radius)
    const box=new Box3(half.clone().negate(),half)
    const hit=box.containsPoint(start)?start:new Ray(start,end.sub(start).normalize()).intersectBox(box,new V())
    if(hit&&hit.distanceTo(start)<Math.min(nearest,distance-.001)){
      nearest=hit.distanceTo(start);id=solid.id
    }
  }
  return id?{id,distance:nearest}:null
}
function stage(def:Binding,generation:number,physics:PhysicsService):Entry{
  const {instance,owner,variant,level,pose,parts,patches,body}=def
  check(instance&&owner&&variant&&def.revision&&Number.isInteger(level),'invalid binding')
  rigid(pose)
  const state=body&&physics.read(body)
  check(!body||state,'missing body')
  for(const solid of def.solids??[]){
    vec(solid.center)
    check(vec(solid.size).toArray().every(v=>v>0),'invalid solid')
  }
  const velocity:Point=state?.velocity??[0,0,0],revision=++serial
  const contacts:Contact[]=[],faces:Surface[]=[],keys=new Set(),cells=new Set<string>()
  for(const {profile:p,marks,local} of patches){
    check(parts.includes(p.part)&&p.owner===owner&&variant===p.variant&&p.source===def.revision,'unknown part '+p.part)
    const m=pose.clone()
    if(local)m.multiply(local)
    rigid(m)
    const point=world(m),direction=(q:Point)=>vec(q).transformDirection(m).toArray()
    const seen=new Set()
    for(const mark of marks){
      check(mark.part===p.part&&mark.source===p.source&&!keys.has([mark.part,mark.key].join('\0')),'invalid mark '+mark.key)
      keys.add([mark.part,mark.key].join('\0'))
      const polygon=(mark.polygon as Point[]).map(point),normal=direction(mark.normal as Point)
      const many=(k:string)=>(mark[k] as Point[]|undefined)?.map(point)
      const one=(k:string)=>mark[k]?point(mark[k] as Point):undefined
      const key=JSON.stringify(polygon)
      if(!seen.has(key)){
        seen.add(key)
        faces.push(freeze({polygon,holes:(p.holes??[]).map(r=>r.map(point)),normal,transform:m.toArray(),owner,instance,
          material:p.material,level,revision,part:p.part,boards:p.slats?.boards,lip:polygon.slice(0,2)}))
        const b=new Box3().setFromPoints(polygon.map(q=>vec(q)))
        for(let x=first(b.min.x);x<=last(b.max.x);x++)for(let z=first(b.min.z);z<=last(b.max.z);z++)cells.add(cell(level,x,z))
      }
      const at=point(mark.point)
      contacts.push(freeze({instance,owner,part:p.part,key:mark.key,kind:mark.kind,generation,revision,level,
        point:at,normal,outward:direction([0,0,1]),polygon,local:mark,active:def.active!==false,
        edge:many('edge'),feet:many('feet'),hands:many('hands'),stand:one('stand')??null,exit:one('exit'),landing:one('landing'),
        velocity:state?vec(state.spin).cross(vec(at).sub(vec(state.center))).add(vec(velocity)).toArray():velocity}))
    }
  }
  return {def,generation,revision,contacts,faces,cells:def.active===false?[]:[...cells],velocity}
}

// Clip a directed edge against the closed request before projecting the origin.
function nearest(c:Contact,box:Box3,o:V){
  if(!c.edge)return box.containsPoint(vec(c.point))?c:null
  const a=vec(c.edge[0]),d=vec(c.edge[1]).sub(a),width=d.length()
  d.normalize()
  let lo=c.kind==='ledge'?.25:.30,hi=width-lo
  for(const k of ['x','y','z'] as const){
    if(!d[k]){if(a[k]<box.min[k]||a[k]>box.max[k])return null;continue}
    const u=(box.min[k]-a[k])/d[k],v=(box.max[k]-a[k])/d[k]
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))
  }
  if(lo>hi+1e-10)return null
  const at=a.clone().addScaledVector(d,Math.max(lo,Math.min(hi,o.clone().sub(a).dot(d))))
  const shift=at.clone().sub(vec(c.point)),move=(p:Point)=>vec(p).add(shift).toArray()
  return freeze({...c,point:at.toArray(),hands:c.hands?.map(move),feet:c.feet?.map(move),exit:c.exit&&move(c.exit),
    landing:c.landing&&move(c.landing),stand:c.stand&&lo<=hi&&width>=.6?
      vec(c.stand).addScaledVector(d,Math.max(.30,Math.min(width-.30,at.distanceTo(a)))-width/2).toArray():null})
}

export class TraversalService {
  private physics:PhysicsService
  private entries=new Map<string,Entry>()
  private cells=new Map<string,Set<Entry>>()
  private listeners=new Set<(e:Change)=>void>()
  private queue:(()=>void)[]=[]
  private busy=false
  private stopped=false
  private off:(()=>void)[]=[]
  private moving=new Map<Handle,()=>void>()
  readonly loads=new Loads()
  visits={cells:0,tests:0,decodes:0}
  world?:ReturnType<typeof import('./world.ts').world>
  refresh?:(bounds?:[Point,Point])=>void
  inventory(){
    this.refresh?.()
    return [...this.entries.values()].map(({def,contacts})=>({id:def.instance,level:def.level,
      owner:def.owner,variant:def.variant,active:def.active!==false,contacts:contacts.length}))
  }
  get size(){return this.cells.size}
  constructor(physics:PhysicsService){
    this.physics=physics
    const refresh=()=>{if(this.moving.size)for(const fn of this.moving.values())fn()}
    this.off.push(physics.beforeStep(refresh,'tick'),physics.afterStep(refresh))
    for(const kind of ['removed','contactEnd','jointBreak','supportChange'] as const)
      this.off.push(physics.on(kind,e=>{this.moving.get(e.a)?.();if(e.b)this.moving.get(e.b)?.()}))
  }
  changed(fn:(e:Change)=>void){this.listeners.add(fn);return ()=>{this.listeners.delete(fn)}}
  private commit(fn:()=>void){
    this.queue.push(fn)
    if(this.busy)return
    this.busy=true
    try{while(this.queue.length)this.queue.shift()!()}finally{this.busy=false}
  }
  private swap(old:Entry|undefined,next:Entry|undefined,kind:Change['kind']){
    const e=(next??old)!,id=e.def.instance
    if(old){
      this.entries.delete(id)
      for(const key of old.cells){
        const set=this.cells.get(key)!
        set.delete(old)
        if(!set.size)this.cells.delete(key)
      }
    }
    if(next){
      this.entries.set(id,next)
      for(const key of next.cells){
        const set=this.cells.get(key)??new Set()
        set.add(next);this.cells.set(key,set)
      }
    }
    const event=freeze({instance:id,kind,before:old?.revision??null,after:next?.revision??null,
      velocity:e.velocity,keys:e.contacts.map(c=>c.key)})
    for(const fn of this.listeners)try{fn(event)}catch(error){console.error('traversal listener',error)}
  }
  bind(input:Binding){
    const generation=++serial,id=input.instance,body=input.body
    const def={...input,solids:structuredClone(input.solids),pose:input.pose.clone(),parts:[...input.parts],patches:input.patches.map(p=>({
      ...p,local:p.local?.clone(),marks:structuredClone(p.marks),profile:structuredClone(p.profile)}))}
    const solved=(s:State)=>new Matrix4().compose(vec(s.position),new Quaternion(...s.orientation!),new V(1,1,1)).multiply(def.pose)
    const initial=body&&this.physics.read(body)
    let current=stage({...def,pose:initial?solved(initial):def.pose},generation,this.physics)
    const update=(delta:Partial<Pick<Binding,'active'|'pose'|'level'|'occupied'>>)=>this.commit(()=>{
      check(this.entries.get(id)===current&&!this.stopped,'stale '+id)
      const next=stage({...current.def,...delta,pose:delta.pose?.clone()??current.def.pose},generation,this.physics)
      const old=current;current=next
      this.swap(old,next,delta.pose?'moved':'state')
    })
    const release=()=>this.commit(()=>{
      if(this.entries.get(id)!==current)return
      if(body)this.moving.delete(body)
      this.swap(current,undefined,'removed')
    })
    this.commit(()=>{
      check(!this.stopped&&!this.entries.has(id)&&(!body||!this.moving.has(body)),'duplicate or stopped '+id)
      if(body)this.moving.set(body,()=>{
        const state=this.physics.read(body)
        if(!state)return release()
        const pose=solved(state)
        if(!pose.equals(current.def.pose)||!vec(state.velocity).equals(vec(current.velocity)))update({pose})
      })
      this.swap(undefined,current,'ready')
    })
    return {generation,update,release}
  }
  async ready(level:number){
    this.refresh?.()
    if(level!==0&&this.world?.loaded(level))return
    await this.loads.ready(level)
  }
  query({bounds:[min,max],origin,level,kinds,radius}:Search){
    check([...min,...max].every(n=>Math.abs(n)<Number.MAX_SAFE_INTEGER),'invalid bounds')
    const o=vec(origin),box=new Box3(vec(min),vec(max))
    check(!box.isEmpty()&&Number.isInteger(level)&&(radius===undefined||Number.isFinite(radius)&&radius>=0),'invalid bounds')
    this.refresh?.([min,max])
    const found=new Set<Entry>(),marks:Contact[]=[]
    this.visits.cells=this.visits.tests=0
    const visit=(key:string)=>{
      this.visits.cells++
      this.cells.get(key)?.forEach(e=>found.add(e))
    }
    const x0=first(min[0]),x1=last(max[0]),z0=first(min[2]),z1=last(max[2])
    if((x1-x0+1)*(z1-z0+1)>this.cells.size+8){
      for(const key of this.cells.keys()){
        const [l,x,z]=key.split('/').map(Number)
        if(l===level&&x>=x0&&x<=x1&&z>=z0&&z<=z1)visit(key)
      }
    }else for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)visit(cell(level,x,z))
    const distance=(c:Contact)=>vec(c.point).distanceToSquared(o)
    for(const e of found)for(const c of e.contacts){
      if(kinds&&!kinds.includes(c.kind))continue
      this.visits.tests++
      const hit=nearest(c,box,o)
      if(hit&&(radius===undefined||distance(hit)<=radius**2))marks.push(hit)
    }
    marks.sort((a,b)=>distance(a)-distance(b)||order(a.instance,b.instance)||order(a.part,b.part)||order(a.key,b.key))
    const shores=level===0&&kinds?.includes('water-entry')?this.world?.shores([min,max])??[]:[]
    return freeze({marks,unavailable:this.loads.missing(level),shores})
  }
  surface(id:string,part:string){
    this.refresh?.()
    const e=this.entries.get(id)
    const faces=e?.def.active===false?[]:e?.faces.filter(f=>f.part===part)
    return faces?.length?freeze(faces):null
  }
  supportAt(point:Point,level:number){
    check(Number.isInteger(level),'invalid level')
    this.refresh?.([point,point])
    const ray=new Ray(vec(point),new V(0,-1,0))
    let best:{point:Point,face:Surface,walking?:number}|null=null
    for(const e of this.cells.get(cell(level,last(point[0]),last(point[2])))??[])for(const f of e.faces){
      if(f.polygon.length<4)continue
      const p=f.polygon.map(q=>vec(q))
      for(let i=1;i<3;i++){
        const q=ray.intersectTriangle(p[0],p[i],p[i+1],false,new V())
        if(!q||best&&best.point[1]>=q.y)continue
        const local=q.clone().applyMatrix4(new Matrix4().fromArray(f.transform).invert())
        if(f.boards&&!f.boards.some(([a,b])=>local.z>=a-1e-8&&local.z<=b+1e-8))continue
        best={point:q.toArray(),face:f,walking:e.def.walking?.(q.x,q.z)}
      }
    }
    if(!best&&this.world){
      const supported=this.world.support(point,level)
      if(supported===undefined)return {unavailable:true as const}
      best=supported
    }
    if(!best&&this.loads.missing(level).length)return {unavailable:true as const}
    if(best&&point[1]>best.point[1]+.001){
      const hit=this.physics.ray(point,best.point,{actors:true,sensors:false}).find(h=>
        h.point[1]>best!.point[1]+.001&&h.body!==this.entries.get(best!.face.instance)?.def.body)
      if(hit)return freeze({unavailable:true as const,obstruction:hit})
    }
    return freeze(best)
  }
  approach(actor:Actor,c:Contact){
    this.refresh?.([c.point,c.point])
    const e=this.entries.get(c.instance),{feet,level,origin,reach,path,facing}=actor
    let solid:ReturnType<typeof obstruction>=null,controller:Hit|undefined
    const result=(status:'geometry-only'|'clear'|'unavailable'|'stale'|'inactive'|'occupied'|'wrong-level'|
      'wrong-side'|'out-of-reach'|'unsupported'|'hazardous'|'blocked',hit?:Hit)=>freeze({
        status,contact:c,hit,solid,controller,stance:c.feet,exit:status==='clear'||status==='geometry-only'?c.landing??c.stand:undefined,group:[c.instance,c.part,c.key],
        height:c.point[1]-feet[1],distance:solid?.distance??(hit?hit.fraction*vec(origin).distanceTo(vec(c.point)):undefined)})
    if(this.stopped)return result('unavailable')
    if(!e||e.generation!==c.generation||e.revision!==c.revision)return result('stale')
    if(e.def.active===false)return result('inactive')
    if(e.def.occupied?.(c.key))return result('occupied')
    if(level!==c.level)return result('wrong-level')
    const delta=vec(c.point).sub(vec(feet))
    if(delta.dot(vec(c.outward))>1e-9)return result('wrong-side')
    delta.y=0
    if(facing&&delta.lengthSq()&&delta.dot(vec(facing))<=0)return result('wrong-side')
    check(Number.isFinite(reach)&&reach>=0,'invalid reach')
    const rays:[Point,Point][]=[[origin,c.point]]
    if(actor.palms&&c.hands){
      check(actor.palms.length===2,'missing palm')
      c.hands.forEach((p,i)=>rays.push([actor.palms![i],p]))
    }
    if(rays.some(([a,b])=>vec(a).distanceTo(vec(b))>reach))return result('out-of-reach')
    if(!path)return result('geometry-only')
    const filter={actors:true,sensors:false,ignore:actor.body?[actor.body]:[],
      test:(body:Handle)=>body.id!==actor.rigId||!(body.owner.startsWith('rig/')||body.owner==='throw-target')}
    const landing=c.local.checkLanding?c.landing:undefined
    const samples=[...(actor.required??[]),...(landing?[landing]:[]),...(c.local.checkStance?c.feet??[]:[])]
    for(const p of samples){
      const top=vec(p).add(new V(0,.002,0)).toArray(),below=vec(p).sub(new V(0,.002,0)).toArray()
      const face=this.supportAt(top,level)
      if(!(face&&'point' in face&&Math.abs(face.point[1]-p[1])<=.001)&&
        !this.physics.ray(top,below,filter).some(h=>h.normal[1]>.5))return result('unsupported')
    }
    const h=actor.low?.29:.87
    const shape:Shape=actor.shape??{kind:'capsule',radius:.29,halfLength:h-.29}
    const pose=(p:Point)=>({position:vec(p).add(vec(actor.offset??[0,h,0])).toArray()})
    if(landing){
      const blocked=this.physics.overlap(shape,pose(landing),filter).find(q=>
        !(q.normal[1]>.999&&Math.abs(q.point[1]-landing[1])<=.001))
      if(blocked)return result('blocked',blocked)
    }
    let from=feet
    for(const p of [feet,...path]){
      const hits=p===from?this.physics.overlap(shape,pose(p),filter):this.physics.sweep(shape,pose(from),pose(p),filter)
      const block=hits.find(q=>!(q.normal[1]>.999&&Math.abs(q.point[1]-from[1])<=.001&&p[1]>=from[1]))
      if(block){
        if(e.def.proxy?.(block))controller=block
        return result('blocked',block)
      }
      from=p
    }
    for(const [a,b] of rays){
      const radius=actor.handRadius??0
      const hits=radius?this.physics.sweep({kind:'sphere',radius},{position:a},{position:b},filter):this.physics.ray(a,b,filter)
      const block=hits.find(q=>!(q.body===e.def.body&&q.part===c.part&&vec(q.point).distanceTo(vec(b))<=.001))
      solid=obstruction(e.def,a,b,radius)
      if(block&&e.def.proxy?.(block))controller=block
      if(block&&(!solid||block.fraction*vec(a).distanceTo(vec(b))<solid.distance)){
        if(!controller)solid=null
        return result('blocked',block)
      }
      if(solid)return result('blocked')
    }
    return result('clear')
  }
  recheck(result:{contact:Contact},actor:Actor){return this.approach(actor,result.contact)}
  stop(){
    if(this.stopped)return
    this.world=undefined
    this.refresh=undefined
    this.stopped=true
    this.loads.stop()
    this.off.splice(0).forEach(fn=>fn())
    this.moving.clear()
    for(const e of this.entries.values())this.swap(e,undefined,'removed')
    this.listeners.clear()
  }
}
