import {Box3,Matrix4,Vector3,Vector4,Triangle} from 'three'
import {choose,project,type View,type Option,type Cost} from './policy.ts'
import {Resources,type Resource} from './resources.ts'

type Level=Omit<Option,'qualified'> & {proof:(view:View,part:Part)=>boolean}
export type Part={area:string,owner:string,instance:string,part:string,variant:string,revision:number,
  bounds:Box3,transform:Matrix4,bindings:unknown,passes:string[],levels:Level[],batch:string,
  apply:(level:number)=>void,prepare?:(views:View[],signal:AbortSignal)=>Promise<Resource>}
export const partKey=(p:Part)=>JSON.stringify([p.area,p.owner,p.instance,p.part])
export type Opening={host:string,polygon:Vector3[],floor:number,rooms:string[],transmission:number,open:boolean,contributes?:(view:View)=>boolean,prepare:()=>void}
type Selection={level:number,reason:string,projection:number,cost:Cost,batch:string,ranges:string[]}
type Notice={event:string,key:string,generation:number,time:number,previous?:number,current?:number,reason:string,view:string,bytes:number,cost?:Cost}
type Entry={key:string,p:Part,next?:Selection}

// Published snapshots may be retained by a capture. Reuse an unchanged
// selection, but never overwrite values a previous frame has exposed.
function selection(p:Part,winner:Cost & {level:number},projection:number,reason:string,old?:Selection):Selection{
  const {level,draws,triangles,bytes,missing}=winner
  const cost=old?.cost
  const same=cost&&cost.draws===draws&&cost.triangles===triangles&&cost.bytes===bytes&&cost.missing===missing
  if(old&&same&&old.level===level&&old.reason===reason&&old.projection===projection&&old.batch===p.batch&&old.ranges[0]===p.part)return old
  return {level,projection,reason,cost:same?cost:{draws,triangles,bytes,missing},batch:p.batch,ranges:[p.part]}
}
export class Detail {
  full=false
  resources=new Resources<Resource>()
  generation=0
  private parts=new Map<string,Entry>()
  private groups?:Entry[][]
  private openings=new Map<string,Opening>()
  private current=new Map<string,Selection>()
  private listeners=new Set<(n:Notice)=>void>()
  private pending=new Map<string,Set<AbortController>>()
  observe(fn:(n:Notice)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
  protected emit(event:string,key:string,reason:string,view='',previous?:number){
    const s=this.current.get(key)
    for(const fn of this.listeners)fn({event,key,reason,view,previous,current:s?.level,cost:s?.cost,
      generation:this.generation,time:performance.now(),bytes:s?.cost.bytes??0})
  }
  private invalidate(k:string){
    for(const ctrl of this.pending.get(k)??[])ctrl.abort()
    this.pending.delete(k);this.current.delete(k)
  }
  registerPart(p:Part){
    const k=partKey(p)
    if(this.parts.has(k)||!p.levels.some(o=>o.level===0))throw Error('Duplicate part or missing L0 '+k)
    this.parts.set(k,{key:k,p});this.groups=undefined
    let active=true
    return ()=>{
      if(!active)return
      active=false;this.invalidate(k);this.parts.delete(k);this.groups=undefined;this.emit('released',k,'removed')
    }
  }
  changePart(k:string,patch:Partial<Omit<Part,'area'|'owner'|'instance'|'part'|'revision'>>){
    const p=this.parts.get(k)?.p
    if(!p)throw Error('Unknown part '+k)
    this.invalidate(k);Object.assign(p,patch);p.revision++
  }
  registerOpening(o:Opening){
    if(this.openings.has(o.host)||o.polygon.length<3)throw Error('Invalid opening')
    this.openings.set(o.host,o)
    return ()=>{if(this.openings.get(o.host)===o)this.openings.delete(o.host)}
  }
  visibleRooms(view:View){
    const floors=new Set<number>(),eye=view.camera.getWorldPosition(new Vector3())
    for(const o of this.openings.values()){
      if(!o.open&&!o.transmission)continue
      const d=distanceToOpening(o.polygon,eye)
      const state=aperture(d,o.contributes?.(view)??false)
      if(state!=='idle')o.prepare()
      if(state==='required')floors.add(o.floor)
    }
    return floors
  }
  prepareViews(views:View[],signal:AbortSignal){
    const cancel=new AbortController(),stop=()=>cancel.abort()
    if(signal.aborted)stop()
    else signal.addEventListener('abort',stop,{once:true})
    const jobs=Array.from(this.parts.values(),async ({key:k,p})=>{
      if(!p.prepare)return
      const set=this.pending.get(k)??new Set()
      this.pending.set(k,set);set.add(cancel)
      const cleanup=()=>set.delete(cancel)
      cancel.signal.addEventListener('abort',cleanup,{once:true})
      cancel.signal.throwIfAborted()
      this.emit('requested',k,'prepare')
      try{
        const handle=await p.prepare(views,cancel.signal)
        if(cancel.signal.aborted){handle.release();cancel.signal.throwIfAborted()}
        cancel.signal.addEventListener('abort',()=>handle.release(),{once:true})
        this.emit('ready',k,'prepared')
      }catch(error){this.emit('failed',k,String(error));throw error}
    })
    const release=()=>{signal.removeEventListener('abort',stop);stop()}
    return {ready:Promise.all(jobs).then(()=>cancel.signal.throwIfAborted()).catch(e=>{release();throw e}),release}
  }
  selection(k:string){return this.current.get(k)}
  snapshot(area?:string){
    // Terrain can finish loading in any order. Keep traces stable without
    // changing the order used to select or draw the parts.
    const keys:string[]=[]
    for(const {key,p} of this.parts.values())if(!area||p.area===area)keys.push(key)
    return keys.sort().map(k=>[k,this.current.get(k)??null])
  }
  select(view:View,extra:View[]=[],budget:Partial<Cost>={}){
    const passes=[view,...extra].map(v=>({v,clip:new Matrix4().multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse)}))
    const corner=new Vector4(),views:View[]=[]
    const unrestricted=Object.keys(budget).length===0
    for(const entry of this.parts.values()){
      const {key,p}=entry
      const old=this.current.get(key)
      const single=unrestricted&&p.levels.length===1&&p.levels[0].level===0
      let projection=-Infinity
      views.length=0
      for(const {v,clip} of passes)if(p.passes.includes(v.pass)){
        if(!single)views.push(v)
        projection=Math.max(projection,project(p.bounds,v,clip,corner))
      }
      // Source-only parts have no alternative to qualify or sort. Their
      // projection, cost and batch membership can still change on any draw.
      const choice=single?undefined:choose(
        p.levels.map(o=>({...o,qualified:!this.full&&views.length>0&&views.every(v=>o.proof(v,p))})),
        projection,view.profile,old?.level,budget)
      const winner=choice?.winner??p.levels[0]
      const reason=choice?.overrun?'budget overrun':this.full?'reference':winner.level?'certified':'full'
      if(entry.next?.batch!==p.batch)this.groups=undefined
      entry.next=selection(p,winner,projection,reason,old)
    }
    // Preserve registration order for proofs and first-seen batch order for
    // application. Streamed parts can change batches in place between frames.
    if(!this.groups){
      const groups=new Map<string,Entry[]>()
      for(const entry of this.parts.values()){
        const batch=entry.next!.batch
        const group=groups.get(batch)
        if(group)group.push(entry)
        else groups.set(batch,[entry])
      }
      this.groups=Array.from(groups.values())
    }
    const changed:[string,number|undefined][]=[]
    for(const group of this.groups){
      const mixed=group.length>1&&group.some(r=>r.next!.level!==group[0].next!.level)
      for(const {key,p,next} of group){
        const old=this.current.get(key)
        const s=mixed?selection(p,p.levels.find(l=>!l.level)!,next!.projection,'group fallback',old):next!
        p.apply(s.level);this.current.set(key,s)
        if(old?.level!==s.level)changed.push([key,old?.level])
      }
    }
    for(const [k,previous] of changed)this.emit('selected',k,this.current.get(k)!.reason,view.signature,previous)
  }
  restart(){
    this.generation++;this.resources.restart()
    for(const k of this.parts.keys())this.invalidate(k)
  }
}

export function aperture(distance:number,visible=false,predicted=false){
  return visible||distance<=60+1e-9?'required':predicted||distance<=74+1e-9?'prepare':'idle'
}

export function distanceToOpening(polygon:Vector3[],eye:Vector3){
  let d=Infinity
  for(let i=2;i<polygon.length;i++){
    const triangle=new Triangle(polygon[0],polygon[i-1],polygon[i])
    d=Math.min(d,triangle.closestPointToPoint(eye,new Vector3()).distanceTo(eye))
  }
  return d
}
