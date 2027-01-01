import {Box3,Euler,Matrix4,Quaternion,Vector3} from 'three'
import type {Bounds,Barrier} from '../../physics.ts'
import {Batch,type V} from '../../mesh.ts'
import type {Ground} from '../../height.ts'
import type {Part} from '../level-of-detail/index.ts'
import {bucket,hash,wearStates,type Wear} from '../material-library/catalog.ts'
import {key as square} from '../world-streaming/index.ts'
import {dropObstacle,publishObstacle} from '../world-streaming/local.ts'
import {cellOf,type Item,type PropBatch} from './batch.ts'
import {Bins} from './bins.ts'
import {packFaces,part,type Family} from './families.ts'
import {solid} from './shape.ts'
export type {Family,Mark} from './families.ts'

// How one copy differs from the others of its family.
export type Look=Readonly<{palette:number,wear:Wear,seed:number,marks:string,tilt:readonly [number,number]}>
export type Placement=Readonly<{
  id:string,owner:string,family:string,revision:number,level:number,
  p:V,yaw:number,
  // False for a source row whose colour code is missing.
  known?:boolean,
  look?:Partial<Look>
}>
export type Snapshot=Readonly<{key:string,world:string,owner:string,id:string,family:string,part:string,
  revision:number,level:number,home:string,p:V,yaw:number,known:boolean,look:Look,body:'passive'}>
export type Notice=Readonly<{event:'ready'|'changed'|'removed'|'failed',ids:readonly string[],revision?:number,generation:number,tick:number,cause?:string}>
export type Result=Readonly<{ok:true,revision:number}|{ok:false,reason:string}>
type Lease={key:string,row:Placement,source:string}
type Live={key:string,row:Placement,source:string,leases:Set<object>,generation:number,revision:number,look:Look,
  box:Box3,item:Item,family:Family,walls:Barrier[],refs:ReturnType<typeof publishObstacle>,bins:()=>void,detail?:()=>void,
  receipts:Map<string,{input:string,result:Result}>}
type Ports={world:string,ground:Pick<Ground,'at'>,outdoor:Bounds,batch:PropBatch,
  detail?:{registerPart(p:Part):()=>void}}

const up=new Vector3(0,1,0),one=new Vector3(1,1,1)
// Lean about the mount first, then turn and place the assembly.
function frame({p,yaw}:Placement,[x,z]:Look['tilt']){
  const turn=new Quaternion().setFromAxisAngle(up,yaw)
  if(x||z)turn.multiply(new Quaternion().setFromEuler(new Euler(x,0,z)))
  return new Matrix4().compose(new Vector3(...p),turn,one)
}
// The drawn faces come from the table. The baked light only reads this matrix,
// so slope it with the ground below the four sides.
function settle(m:Matrix4,ground:Ports['ground'],{x,z}:Vector3){
  const e=m.elements,at=(u:number,v:number)=>ground.at(e[12]+u*e[0]+v*e[8],e[14]+u*e[2]+v*e[10])
  e[1]=(at(x,0)-at(-x,0))/2/x;e[9]=(at(0,z)-at(0,-z))/2/z
  e[13]=(at(x,0)+at(-x,0)+at(0,z)+at(0,-z))/4
}
// The surveyed yaw of a post turns its face along the street.
export const facing=(family:string,a:number)=>family==='hydrant'?a-Math.PI/2:a

export class StreetProps{
  tick=0
  private readonly ports:Ports
  private readonly families=new Map<string,{def:Family,remove:()=>void}>()
  private readonly live=new Map<string,Live>()
  private readonly staged=new Map<string,Set<Lease>>()
  private readonly bins=new Bins<Live>()
  private readonly listeners=new Set<(n:Notice)=>void>()
  private notices:(Notice&{page?:object})[]=[]
  private queue:(()=>void)[]=[]
  private delivering=false
  private generation=0
  private readonly rejected:Record<string,number>={}
  constructor(ports:Ports){this.ports=ports}
  // World, owner and permanent source ID, joined so that no two can collide.
  key(owner:string,id:string){return JSON.stringify([this.ports.world,owner,id])}
  registerFamily(def:Family){
    if(this.families.has(def.id))throw Error('Duplicate owner of family '+def.id)
    if(!def.palette.length||def.palette.length>65536||!(def.tilt>=0&&def.tilt<Math.PI/2))throw Error('Invalid family '+def.id)
    const entry={def,remove:this.ports.batch.register(def)}
    this.families.set(def.id,entry)
    return ()=>{
      if(this.families.get(def.id)!==entry)return
      if([...this.live.values()].some(r=>r.family===def)||[...this.staged.values()].some(s=>[...s].some(l=>l.row.family===def.id)))
        throw Error('Family still in use '+def.id)
      this.families.delete(def.id);entry.remove()
    }
  }
  private invalid(def:Family,look:Look){
    const {palette,wear,seed,marks,tilt}=look
    if(!Number.isInteger(palette)||palette<0||palette>=def.palette.length)return 'palette'
    if(!wearStates.includes(wear))return 'wear'
    if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)return 'seed'
    if(marks&&!Object.hasOwn(def.marks??{},marks))return 'marks'
    if(tilt.length!==2||!tilt.every(v=>Number.isFinite(v)&&Math.abs(v)<=def.tilt))return 'tilt'
  }
  // A bare placement keeps the plain finish it has always had.
  private look(key:string,row:Placement):Look{
    return {palette:0,wear:'clean',seed:hash(key,part,row.family),marks:'',tilt:[0,0],...row.look}
  }
  private reject(reason:string,detail=''){
    this.rejected[reason]=(this.rejected[reason]??0)+1
    return Error('Rejected placement: '+reason+(detail&&' '+detail))
  }
  stageRows(page:object,rows:readonly Placement[],signal?:AbortSignal){
    signal?.throwIfAborted()
    const leases:Lease[]=[],seen=new Set<string>()
    for(const row of rows){
      const key=this.key(row.owner,row.id),source=JSON.stringify(row),def=this.families.get(row.family)?.def
      if(!def||def.owner!==row.owner)throw this.reject('family',row.id)
      if(!row.id||seen.has(key))throw this.reject('identity',row.id)
      if(![...row.p,row.yaw].every(Number.isFinite)||!Number.isInteger(row.level))throw this.reject('pose',row.id)
      if(!Number.isSafeInteger(row.revision)||row.revision<0)throw this.reject('revision',row.id)
      square(row.p[0],row.p[2])
      const reason=this.invalid(def,this.look(key,row))
      if(reason)throw this.reject(reason,row.id)
      // Every page that an assembly touches holds the same copy of it.
      if([this.live.get(key),...this.staged.get(key)??[]].some(other=>other&&other.source!==source))throw this.reject('conflict',row.id)
      seen.add(key);leases.push({key,row,source})
    }
    for(const l of leases){
      const set=this.staged.get(l.key)
      if(set)set.add(l)
      else this.staged.set(l.key,new Set([l]))
    }
    const unstage=()=>{for(const l of leases)if(this.staged.get(l.key)?.delete(l)&&!this.staged.get(l.key)!.size)this.staged.delete(l.key)}
    const held:Live[]=[],lease={}
    let state:'staged'|'live'|'closed'='staged'
    const release=()=>{
      for(const r of held.splice(0).reverse())if(r.leases.delete(lease)&&!r.leases.size)this.retire(r)
    }
    return {
      publish:()=>{
        if(state!=='staged')throw Error('Stale prop page')
        state='live';unstage()
        for(const {key,row,source} of leases){
          let r=this.live.get(key)
          if(r&&r.source!==source)throw this.reject('conflict',row.id)
          if(!r)this.notices.push({event:'ready',ids:[key],revision:0,generation:(r=this.activate(key,row,source)).generation,tick:this.tick,page})
          r.leases.add(lease);held.push(r)
        }
      },
      // Undo a publication that nobody has heard about yet.
      rollback:()=>{
        if(state!=='live')return
        state='closed';this.notices=this.notices.filter(n=>n.page!==page)
        const at=this.notices.length
        release();this.notices.length=at
      },
      dispose:()=>{
        if(state==='staged')unstage()
        if(state==='live')release()
        state='closed'
      },
      snapshot:()=>leases.map(l=>l.key).sort()
    }
  }
  private activate(key:string,row:Placement,source:string):Live{
    const {batch,ground,outdoor}=this.ports,family=this.families.get(row.family)!.def,look=this.look(key,row)
    const undo:(()=>void)[]=[]
    try{
      const [x,y,z]=row.p,matrix=frame(row,look.tilt)
      let faces:Float32Array|undefined,box:Box3
      if(family.fit){
        const m=new Batch()
        family.fit(m,ground,x,z,row.yaw)
        faces=packFaces(m);box=new Box3().setFromArray(m.positions)
        if(!Number.isFinite(box.min.y+box.max.y))throw Error('Missing ground under '+row.id)
        settle(matrix,ground,batch.bounds(row.family).max)
      }else box=batch.bounds(row.family).clone().applyMatrix4(matrix)
      const r={key,row,source,family,look,box,leases:new Set<object>(),generation:++this.generation,revision:0,receipts:new Map()} as unknown as Live
      r.item=batch.add({key,family:row.family,matrix,box,look:this.packed(look),faces})
      undo.push(()=>batch.remove(r.item))
      this.occupy(r,[x,y,z]);undo.push(()=>dropObstacle(outdoor,r.refs))
      r.bins=this.bins.add(r);undo.push(r.bins)
      this.inspect(r);if(r.detail)undo.push(r.detail)
      this.live.set(key,r)
      return r
    }catch(e){
      for(const fn of undo.reverse())fn()
      throw e
    }
  }
  private packed({palette,wear,seed,marks}:Look):Item['look']{
    return {palette,wear:wearStates.indexOf(wear) as 0|1|2,seed,marks}
  }
  private occupy(r:Live,p:V){
    const {shape}=r.family,lean=r.look.tilt.some(Boolean)?r.item.matrix:undefined
    r.walls=shape?[solid(shape,p,lean)]:[]
    r.refs=publishObstacle(this.ports.outdoor,r.walls)
  }
  // Only complete geometry exists so far, so there is no lighter level to offer.
  private inspect(r:Live){
    r.detail=this.ports.detail?.registerPart({area:square(r.row.p[0],r.row.p[2]),owner:'street-prop-instancing',instance:r.key,part,
      variant:String(r.look.palette),revision:r.revision,bounds:r.box,transform:r.item.matrix,bindings:r.row.family,
      passes:['eye','sun','reflection'],batch:'street-prop-instancing/'+r.row.family,apply(){},
      levels:[{level:0,draws:1,triangles:this.ports.batch.triangles(r.row.family),bytes:0,missing:0,limit:Infinity,proof:()=>true}]})
  }
  private retire(r:Live){
    this.live.delete(r.key)
    r.detail?.();r.bins();dropObstacle(this.ports.outdoor,r.refs);this.ports.batch.remove(r.item)
    this.notices.push({event:'removed',ids:[r.key],revision:r.revision,generation:r.generation,tick:this.tick})
  }
  read(key:string):Snapshot|undefined{
    const r=this.live.get(key)
    if(!r)return
    const {id,owner,family,level,p,yaw,known=true}=r.row
    return {key,world:this.ports.world,owner,id,family,part,revision:r.revision,level,home:square(p[0],p[2]),
      p:[...p],yaw,known,look:{...r.look,tilt:[...r.look.tilt]},body:'passive'}
  }
  // Bounds are closed: west, north, east and south in metres.
  query(bounds:readonly number[],world=this.ports.world,level=0){
    if(world!==this.ports.world)return []
    return [...this.bins.query(bounds)].filter(r=>r.row.level===level).map(r=>r.key).sort()
  }
  ids(){return [...this.live.keys()].sort()}
  walls(key:string):readonly Barrier[]{return this.live.get(key)?.walls??[]}
  socket(key:string,piece:string,name:string){
    const r=this.live.get(key),at=r?.family.sockets?.[piece]?.[name]
    if(!r||!at)return null
    const turn=new Quaternion().setFromRotationMatrix(r.item.matrix)
    return {position:new Vector3(...at).applyMatrix4(r.item.matrix).toArray(),quaternion:turn.toArray()}
  }
  revise(key:string,expected:number,receipt:string,patch:Partial<Look>):Result{
    const no=(reason:string):Result=>{this.reject(reason);return {ok:false,reason}}
    if(this.delivering){
      this.queue.push(()=>this.revise(key,expected,receipt,patch))
      return {ok:false,reason:'queued'}
    }
    const r=this.live.get(key)
    if(!r)return no('unknown')
    const input=JSON.stringify([expected,Object.entries(patch).sort(([a],[b])=>a<b?-1:1)]),earlier=r.receipts.get(receipt)
    if(earlier)return earlier.input===input?earlier.result:no('receipt')
    if(expected!==r.revision)return no('stale')
    if(Object.keys(patch).some(k=>!Object.hasOwn(r.look,k)))return no('unsupported')
    if(r.revision===Number.MAX_SAFE_INTEGER)return no('overflow')
    const look={...r.look,...patch},reason=this.invalid(r.family,look)
    if(reason)return no(reason)
    if(r.family.fit&&look.tilt.some(Boolean))return no('tilt')
    const cell=cellOf(r.item),{batch,outdoor}=this.ports
    r.look=look;r.revision++
    r.item.look=this.packed(look)
    if('tilt' in patch){
      r.bins();dropObstacle(outdoor,r.refs)
      r.item.matrix.copy(frame(r.row,look.tilt))
      r.box.copy(batch.bounds(r.row.family)).applyMatrix4(r.item.matrix)
      this.occupy(r,r.row.p);r.bins=this.bins.add(r)
    }
    batch.update(r.item,cell)
    r.detail?.();this.inspect(r)
    const result={ok:true,revision:r.revision} as const
    r.receipts.set(receipt,{input,result})
    r.family.commit?.(this.read(key))
    this.notices.push({event:'changed',ids:[key],revision:r.revision,generation:r.generation,tick:this.tick})
    this.flush()
    return result
  }
  // Wear for a placement that asks for it. The plain finish never does.
  wear(seed:number){return bucket(seed%100)}
  observe(fn:(n:Notice)=>void){
    this.listeners.add(fn)
    return ()=>{this.listeners.delete(fn)}
  }
  fail(cause:string){this.notices.push({event:'failed',ids:[],generation:this.generation,tick:this.tick,cause})}
  // Deliver once the whole transaction stands. A change that a listener asks
  // for waits until every listener has heard about this one.
  flush(){
    if(this.delivering)return
    this.delivering=true
    try{
      for(const {page:_,...n} of this.notices.splice(0))for(const fn of [...this.listeners])
        try{fn(Object.freeze(n))}catch(e){console.error(e)}
    }finally{this.delivering=false}
    for(const fn of this.queue.splice(0))fn()
  }
  stats(){
    return {resident:this.live.size,staged:this.staged.size,leases:[...this.live.values()].reduce((n,r)=>n+r.leases.size,0),
      colliders:[...this.live.values()].reduce((n,r)=>n+r.walls.length,0),bodies:0,promotions:{attempted:0,committed:0},
      families:this.families.size,subscribers:this.listeners.size,rejected:{...this.rejected},generation:this.generation,
      pending:this.notices.length,draw:this.ports.batch.report()}
  }
  dispose(){
    for(const r of [...this.live.values()].reverse())this.retire(r)
    this.staged.clear();this.listeners.clear();this.notices=[];this.queue=[]
    for(const f of this.families.values())f.remove()
    this.families.clear();this.ports.batch.dispose()
  }
}
