import {Box3,Frustum,Matrix4,Vector3,Triangle} from 'three'
import {choose,project,type View,type Option,type Cost} from './policy.ts'
import {Resources,type Resource} from './resources.ts'

type Level=Omit<Option,'qualified'> & {proof:(view:View,part:Part)=>boolean}
export type Part={area:string,owner:string,instance:string,part:string,variant:string,revision:number,
  bounds:Box3,transform:Matrix4,bindings:unknown,passes:string[],levels:Level[],batch:string,
  apply:(level:number)=>void,prepare?:(views:View[],signal:AbortSignal)=>Promise<Resource>}
export const partKey=(p:Part)=>JSON.stringify([p.area,p.owner,p.instance,p.part])
export type Opening={host:string,polygon:Vector3[],floor:number,rooms:string[],transmission:number,open:boolean,bounds?:Box3,contributes?:(view:View)=>boolean,prepare:()=>void}
type Selection={level:number,reason:string,projection:number,cost:Cost,batch:string,ranges:string[]}
type Entry={key:string,p:Part,next?:Selection,current?:Selection}
type Notice={event:string,key:string,generation:number,time:number,previous?:number,current?:number,reason:string,view:string,bytes:number,cost?:Cost}

// Published selections can outlive a frame in a snapshot. Never edit one in place.
function selected(old:Selection|undefined,p:Part,option:Level,projection:number,reason:string):Selection{
  const {level,draws,triangles,bytes,missing}=option
  if(old&&old.level===level&&old.projection===projection&&old.reason===reason&&old.batch===p.batch&&
    old.ranges[0]===p.part&&old.cost.draws===draws&&old.cost.triangles===triangles&&old.cost.bytes===bytes&&old.cost.missing===missing)return old
  return {level,projection,reason,cost:{draws,triangles,bytes,missing},batch:p.batch,ranges:[p.part]}
}
export class Detail {
  full=false
  resources=new Resources<Resource>()
  generation=0
  private parts=new Map<string,Entry>()
  private groups?:Entry[][]
  private openings=new Map<string,Opening>()
  private listeners=new Set<(n:Notice)=>void>()
  private pending=new Map<string,Set<AbortController>>()
  observe(fn:(n:Notice)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
  protected emit(event:string,key:string,reason:string,view='',previous?:number){
    const s=this.selection(key)
    for(const fn of this.listeners)fn({event,key,reason,view,previous,current:s?.level,cost:s?.cost,
      generation:this.generation,time:performance.now(),bytes:s?.cost.bytes??0})
  }
  private invalidate(k:string){
    for(const ctrl of this.pending.get(k)??[])ctrl.abort()
    this.pending.delete(k)
    const entry=this.parts.get(k)
    if(entry)entry.current=undefined
  }
  registerPart(p:Part){
    const k=partKey(p)
    if(this.parts.has(k)||!p.levels.some(o=>o.level===0))throw Error('Duplicate part or missing L0 '+k)
    this.parts.set(k,{key:k,p})
    this.groups=undefined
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
    const {camera}=view,floors=new Set<number>(),eye=camera.getWorldPosition(new Vector3())
    let frustum:Frustum|undefined
    for(const o of this.openings.values()){
      if(!o.open&&!o.transmission)continue
      let visible=false
      if(o.bounds){
        frustum??=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        visible=frustum.intersectsBox(o.bounds)
      }
      const state=visible?'required':aperture(distanceToOpening(o.polygon,eye),o.contributes?.(view))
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
  selection(k:string){return this.parts.get(k)?.current}
  snapshot(area?:string){
    // Terrain can arrive in any order. Keep captures stable without
    // changing selection, draw order or the order of proof callbacks.
    const rows:[string,Selection|null][]=[]
    for(const {key,p,current} of this.parts.values())if(!area||p.area===area)rows.push([key,current??null])
    return rows.sort(([a],[b])=>a<b?-1:a>b?1:0)
  }
  private batches(){
    if(!this.groups){
      const groups=new Map<string,Entry[]>()
      for(const entry of this.parts.values()){
        const batch=entry.next!.batch
        const group=groups.get(batch)
        if(group)group.push(entry)
        else groups.set(batch,[entry])
      }
      this.groups=[...groups.values()]
    }
    return this.groups
  }
  select(view:View,extra:View[]=[],budget:Partial<Cost>={}){
    if(!this.parts.size)return
    const unrestricted=Object.keys(budget).length===0
    const views=[view,...extra],passes:View[]=[],qualified:boolean[]=[]
    const matrices=views.map(v=>new Matrix4().multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse))
    for(const entry of this.parts.values()){
      const {p}=entry
      let projection=-Infinity,count=0
      for(let i=0;i<views.length;i++){
        const v=views[i]
        if(!p.passes.includes(v.pass))continue
        passes[count++]=v
        projection=Math.max(projection,project(p.bounds,v,matrices[i]))
      }
      // A sole source level has no candidate to qualify or rank.
      if(entry.next?.batch!==p.batch)this.groups=undefined
      if(unrestricted&&p.levels.length===1&&p.levels[0].level===0){
        entry.next=selected(entry.next,p,p.levels[0],projection,this.full?'reference':'full')
        continue
      }
      for(let i=0;i<p.levels.length;i++){
        let ok=!this.full&&count>0
        for(let j=0;ok&&j<count;j++)ok=p.levels[i].proof(passes[j],p)
        qualified[i]=ok
      }
      const {winner,overrun}=choose(p.levels,projection,view.profile,entry.current?.level,budget,qualified)
      const reason=overrun?'budget overrun':this.full?'reference':winner.level?'certified':'full'
      entry.next=selected(entry.next,p,winner,projection,reason)
    }
    const changed:[string,number|undefined][]=[]
    for(const group of this.batches()){
      const first=group[0].next!.level
      let mixed=false
      for(let i=1;i<group.length;i++)if(group[i].next!.level!==first){mixed=true;break}
      for(let i=0;i<group.length;i++){
        const entry=group[i]
        const {p,current}=entry,next=entry.next!
        const s=mixed?selected(current,p,p.levels.find(l=>!l.level)!,next.projection,'group fallback'):next
        p.apply(s.level);entry.current=s
        if(current?.level!==s.level)changed.push([entry.key,current?.level])
      }
    }
    for(const [k,previous] of changed)this.emit('selected',k,this.selection(k)!.reason,view.signature,previous)
  }
  restart(){
    this.generation++;this.resources.restart()
    for(const k of this.parts.keys())this.invalidate(k)
  }
}

export function aperture(distance:number,visible=false,predicted=false){
  return visible||distance<=60+1e-9?'required':predicted||distance<=74+1e-9?'prepare':'idle'
}

const triangle=new Triangle(),closest=new Vector3()
export function distanceToOpening(polygon:Vector3[],eye:Vector3){
  let d=Infinity
  for(let i=2;i<polygon.length;i++){
    triangle.set(polygon[0],polygon[i-1],polygon[i])
    d=Math.min(d,triangle.closestPointToPoint(eye,closest).distanceTo(eye))
  }
  return d
}
