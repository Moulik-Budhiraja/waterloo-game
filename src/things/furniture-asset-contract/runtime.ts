import {freeze,itemId,key,type Inventory,type Place,type View,type Request} from '../inventory-and-ownership/index.ts'
import {allowed,type Grant} from '../inventory-and-ownership/rights.ts'
import type {DamageModel} from '../damage-model/model.ts'
import type {Definition,Room,fit} from './index.ts'
import {overlaps,solid} from './geometry.ts'

export type Owners={inventory:Inventory,damage:DamageModel}
export type Placement={provider:string,key:string,issue?:number,owner:string,place:Extract<Place,{xyz:unknown}>,
  permitted?:string[],grants?:Grant[],revision:number}
export type Providers={
  room:(v:View)=>Room,open?:(store:string)=>boolean,ready?:(point:string)=>boolean,
  perform?:(point:string,actor:string,receipt:string)=>boolean,
  clear?:(part:string)=>boolean,project?:(part:string,blocking:boolean)=>void,
  dismount:(actor:string,point:string)=>void
}
export type Evidence={profile:string,minute:number,reach:boolean,level:boolean,stance:boolean,clear:boolean,
  credential?:string,obstacles?:Room['obstacles'],team?:string}
type Snapshot={inventory:number,parts:Record<string,number>,spaces:Record<string,number>}
export type Intent={id:string,actor:string,producer:string,operation:string,target:string,grip?:boolean,
  theft?:{case:string,location:string},expected:Snapshot}
type Token=Intent&{generation:number,serial:number,spaces:string[]}
type Result={ok:boolean,reason:string,token?:Token}
type Event={id:string,cause:string,before:Snapshot,after:Snapshot,invalidated:Token[],parts:string[],points:string[],receipt:string}
type Binding={id:string,def:Definition,p:Placement,h:Providers,keys:Record<string,string>,off:(()=>void)[],
  spaces:Map<string,number>,revision:Snapshot}
type Claim={token:Token,b:Binding,occupied:boolean,lost:boolean,result?:Result,body?:ReturnType<typeof solid>,terms:string,move?:Request}
let generation=0
const refuse=(reason:string):Result=>freeze({ok:false,reason})
const success=(reason:string,token:Token):Result=>freeze({ok:true,reason,token})
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
const quietly=(fn:()=>void)=>{try{fn()}catch{/* isolate individual observers */}}
export function runtime(signal:AbortSignal,owners:Owners|undefined,place:typeof fit){
  const gen=++generation,bindings=new Map<string,Binding>(),parts=new Map<string,Binding>()
  const claims=new Set<Claim>(),history=new Map<string,Claim>(),off:(()=>void)[]=[]
  const listeners=new Set<{id?:string,fn:(e:Event)=>void}>()
  let serial=0,stopped=false,busy=false,paused=false,committing:Claim|undefined
  function live(){
    if(stopped||signal.aborted)throw new DOMException('Stopped','AbortError')
    if(!owners)throw Error('Missing furniture owners')
    return owners
  }
  function write(){const o=live();if(busy)throw Error('Nested mutation');return o}
  const get=(b:Binding):View|undefined=>live().inventory.get(b.id)
  const part=(b:Binding,k:string)=>b.keys[k]?live().damage.readPart(b.keys[k]):undefined
  function snapshot(b:Binding):Snapshot{
    return freeze({inventory:get(b)?.revision??-1,spaces:Object.fromEntries([...b.spaces].sort()),
      parts:Object.fromEntries(Object.keys(b.keys).sort().map(k=>[k,part(b,k)!.revision]))})
  }
  function chain(b:Binding,ids:string[]){
    const set=new Set(ids)
    for(const id of set){
      const parent=b.def.asset.parts.find(p=>p.id===id)?.parent
      if(parent)set.add(parent)
    }
    return [...set]
  }
  function required(b:Binding,target:string,grip=false){
    const d=b.def.data
    return chain(b,grip?d.grips.find(g=>g.id===target)!.operators.flat().map(id=>b.def.asset.sockets.find(s=>s.id===id)!.part)
      :d.points.find(p=>p.id===target)!.required)
  }
  const broken=(b:Binding,ids:string[])=>ids.some(id=>part(b,id)?.broken)
  const active=(b:Binding)=>[...claims].filter(c=>c.b===b)
  function spaces(b:Binding,target:string,grip=false){
    return grip?[...b.spaces.keys()]:b.def.data.points.find(p=>p.id===target)!.spaces
  }
  function bump(c:Claim){
    for(const k of spaces(c.b,c.token.target,c.token.grip))c.b.spaces.set(k,c.b.spaces.get(k)!+1)
  }
  function drop(c:Claim,reason:string){
    if(claims.delete(c))bump(c)
    return c.result??=refuse(reason)
  }
  function publishChange(b:Binding,cause:string,receipt:string,invalidated:Token[]=[],changed:string[]=[]){
    const before=b.revision,after=b.revision=snapshot(b)
    const points=b.def.data.points.filter(p=>p.spaces.some(k=>before.spaces[k]!==after.spaces[k])||
      required(b,p.id).some(k=>changed.includes(k))||before.inventory!==after.inventory).map(p=>p.id).sort()
    const event=freeze({id:b.id,cause,before,after,invalidated,parts:changed.sort(),points,receipt})
    const was=busy;busy=true
    try{for(const l of [...listeners])if(!l.id||l.id===b.id)quietly(()=>l.fn(event))}finally{busy=was}
  }
  function refresh(b:Binding,cause:string,receipt:string,changed:string[]=[]){
    const invalid:Token[]=[],exit:Claim[]=[]
    for(const c of active(b)){
      if(c===committing||c.lost)continue
      const t=c.token,ids=required(b,t.target,t.grip)
      if(!changed.length&&(!c.occupied||!get(b)||!geometry(b,get(b)!)?.ok)||broken(b,ids)||!c.occupied&&ids.some(k=>changed.includes(k))){
        invalid.push(t)
        if(c.occupied){c.lost=true;exit.push(c)}else drop(c,'stale')
      }
    }
    publishChange(b,cause,receipt,invalid,changed)
    for(const {token:t} of exit)quietly(()=>b.h.dismount(t.actor,t.target))
  }
  function watch(){
    const {inventory,damage}=live()
    if(off.length)return
    off.push(damage.bindOwner('furniture-asset-contract'))
    off.push(inventory.subscribe({},e=>{
      for(const id of e.ids){
        const b=bindings.get(id)
        if(b&&b!==committing?.b)refresh(b,'inventory',key(e.producer,e.serial))
      }
    }))
    off.push(damage.subscribe(events=>{
      const changes=new Map<Binding,string[]>()
      for(const e of events)if(e.kind==='partChanged'||e.kind==='repairChanged'){
        const b=parts.get(e.target)
        if(!b)continue
        const ids=changes.get(b)??[]
        const id=Object.keys(b.keys).find(k=>b.keys[k]===e.target)!
        if(!ids.includes(id))ids.push(id)
        changes.set(b,ids)
      }
      for(const [b,ids] of changes)refresh(b,'condition',key(...ids.map(k=>part(b,k)!.revision)),ids)
    }))
  }
  function dispose(b:Binding){
    // Terminal claims must not keep a streamed family or its render hooks alive.
    for(const [k,c] of history)if(c.b===b)history.delete(k)
    bindings.delete(b.id)
    for(const k of Object.values(b.keys))parts.delete(k)
    for(const fn of b.off.splice(0).reverse())quietly(fn)
  }
  function registration(def:Definition,p:Placement){
    const d=def.data
    const bins=Object.fromEntries(d.stores.map(s=>[s.id,{inside:s.inside,opening:s.opening,grams:s.grams,
      volume:s.volume,count:s.count,rotations:s.rotations,...(s.separate?{separate:true}:{})}]))
    return {key:p.key,owner:p.owner,place:p.place,def:{kind:d.family,mass:d.dryGrams,size:d.size,hands:d.hands,bins,fixed:d.mount==='fixed'},
      ...(p.permitted?{permitted:p.permitted}:{}),...(p.grants?{grants:p.grants}:{})}
  }
  function bind(def:Definition,input:Placement,h:Providers){
    const {inventory,damage}=write(),p=freeze(structuredClone(input)),id=itemId(p.provider,p.key,p.issue),d=def.data
    if(bindings.has(id)||[...bindings.values()].some(b=>b.p.provider===p.provider&&b.p.key===p.key))throw Error('occupied')
    const b:Binding={id,def,p,h,keys:{},off:[],spaces:new Map(),revision:{inventory:0,parts:{},spaces:{}}}
    for(const point of d.points)for(const k of point.spaces)b.spaces.set(k,0)
    try{
      const unit=registration(def,p)
      if(!p.issue&&!get(b))inventory.register(p.provider,p.revision,{units:[unit]})
      const v=get(b)
      if(!v||v.def.kind!==d.family||v.def.mass!==d.dryGrams||!same(v.def.size,d.size)||
        !same(v.def.bins??{},unit.def.bins))throw Error('missing or incompatible inventory')
      for(const r of d.roles)if(r.breakable){
        const k=b.keys[r.id]=key(id,p.place.level,r.component,'material',r.id)
        b.off.push(damage.registerPart({key:k,owner:id,kind:'furniture',profile:r.profile,source:def.key,removable:r.removable},
          {clear:()=>!active(b).length&&h.clear?.(r.id)===true,project:view=>h.project?.(r.id,view.blocking)}))
      }
      b.revision=snapshot(b)
      watch()
      bindings.set(id,b)
      for(const k of Object.values(b.keys))parts.set(k,b)
    }catch(e){
      dispose(b)
      if(!bindings.size)for(const fn of off.splice(0).reverse())quietly(fn)
      throw e
    }
    return freeze({id,keys:b.keys,generation:gen,release(){
      if(bindings.get(id)!==b)return
      write()
      if(active(b).some(c=>c.occupied))throw Error('occupied')
      for(const c of active(b))drop(c,'unloaded')
      dispose(b)
    }})
  }
  function geometry(b:Binding,v:View,e?:Evidence){
    const p=v.place
    if(!('xyz' in p)||!p.support)return
    const room=b.h.room(v)
    if(!room?.obstacles||room.support?.id!==p.support)return
    return place(b.def,{center:p.xyz,rotation:p.q as [number,number,number,number]},
      {...room,instance:b.id,required:[],obstacles:[...room.obstacles,...e?.obstacles??[]].map(o=>o.kind==='transient'?{...o,kind:'solid'}:o)})
  }
  function read(id:string,observer:string,minute=0){
    const {inventory}=live(),b=bindings.get(id),view=inventory.view(observer,id)
    if(!b||!view)return refuse('missing')
    const v=get(b)!,d=b.def.data,revision=snapshot(b),layout=geometry(b,v)
    const condition=Object.keys(b.keys).sort().map(k=>{
      const {cp,state,char,revision,last,blocking}=part(b,k)!
      return {id:k,cp,state,char,revision,cause:last?.cause,blocking}
    })
    const rights=['use','storage','hold'].filter(use=>allowed(v,observer,use,minute))
    const stores=d.stores.filter(s=>rights.includes('storage')&&layout?.ok&&!broken(b,required(b,s.point))&&
      (s.closure==='open'||b.h.open?.(s.id))&&b.h.ready?.(s.point)!==false).map(s=>({
        id:s.id,load:v.loads[s.id],contents:inventory.contents(id).filter(u=>'parent' in u.place&&u.place.slot===s.id)
          .map(u=>inventory.view(observer,u.id)).filter(Boolean)
      })).sort((a,b)=>a.id.localeCompare(b.id))
    const available=d.points.filter(p=>!paused&&layout?.ok&&layout.points.find(x=>x.id===p.id)?.usable&&rights.includes('use')&&
      !broken(b,required(b,p.id))&&b.h.ready?.(p.id)!==false&&!active(b).some(c=>spaces(b,c.token.target,c.token.grip).some(k=>p.spaces.includes(k)))).map(p=>p.id).sort()
    return freeze({ok:true as const,view,revision,rights,place:v.place,size:v.def.size,grams:v.gross,cents:d.cents,
      valuationRevision:d.valuationRevision,stores,available,condition,grade:condition.length?Math.min(...condition.map(p=>p.cp)):null,
      occupants:active(b).filter(c=>c.occupied).map(c=>c.token.target).sort()})
  }
  function inspect(q:Intent,e:Evidence,self?:Claim){
    const {inventory}=live(),b=bindings.get(q.id),v=b&&get(b)
    if(!b||!v)return {reason:'missing'}
    const d=b.def.data,p=d.points.find(p=>p.id===q.target),g=d.grips.find(g=>g.id===q.target)
    if(q.grip?!g:!p)return {reason:'missing'}
    const ids=required(b,q.target,q.grip),keys=spaces(b,q.target,q.grip),now=snapshot(b),old=q.expected
    if(!old?.parts||!old.spaces||old.inventory!==now.inventory||ids.some(k=>old.parts[k]!==now.parts[k])||
      keys.some(k=>old.spaces[k]!==now.spaces[k]))return {reason:'stale'}
    const layout=geometry(b,v,e)
    if(!layout||layout.reasons.includes('unsupported')||q.grip&&v.def.fixed)return {reason:'unsupported'}
    if(broken(b,ids))return {reason:'broken'}
    const others=active(b).filter(c=>c!==self)
    if(others.some(({token:t})=>q.grip||t.grip||spaces(b,t.target).some(k=>keys.includes(k))))return {reason:'occupied'}
    const point=layout.points.find(x=>x.id===q.target)
    const shape=p&&layout.sockets.find(x=>x.id===p.body)
    const body=shape&&solid({...shape,type:'box'})
    if(body&&others.some(c=>c.body&&overlaps(body,c.body)))return {reason:'occupied'}
    if(!layout.ok||!e.clear||!e.level||!e.stance||!e.reach||!q.grip&&!point?.usable)return {reason:'blocked'}
    if(paused||b.h.ready?.(q.target)===false)return {reason:'inaccessible'}
    if(!q.grip){
      if(!p!.profiles.includes(e.profile)||!allowed(v,q.actor,'use',e.minute))return {reason:'inaccessible'}
      const store=d.stores.find(s=>s.id===p!.store)
      if(store?.lock&&(!e.credential||!inventory.access(q.actor,e.credential,store.lock,'use',e).entry))return {reason:'inaccessible'}
      return {reason:'ready',body,point}
    }
    if(!q.theft&&!allowed(v,q.actor,'hold',e.minute))return {reason:'inaccessible'}
    const hands=Math.max(v.def.hands??1,v.gross>5000||Math.max(...v.def.size)>600?2:1)
    if(g!.operators.flat().length<hands)return {reason:'overloaded'}
    if(g!.operators.length>1&&(!e.team||v.gross>g!.rating!.grams||v.def.size.some((n,i)=>n>g!.rating!.size[i])))return {reason:'overloaded'}
    const producer=b.p.provider
    const move:Request=self?.move??{producer,serial:inventory.serial(producer),actor:q.actor,minute:e.minute,expected:{[b.id]:v.revision},
      changes:[q.theft?{id:b.id,kind:'take',holder:v.holder,place:{actor:q.actor,slot:'right'},case:q.theft.case,location:q.theft.location}:{id:b.id,kind:'hold',holder:v.holder}]}
    const preview=inventory.preview(move)
    if(preview.status!=='valid')return {reason:preview.status==='refused'&&preview.reason==='stale'?'stale':'overloaded'}
    return {reason:'ready',hands,move:{...move,expected:preview.expected}}
  }
  const operation=(q:Intent)=>key(q.producer,q.operation)
  function reserve(q:Intent,e:Evidence){
    write()
    const k=operation(q),prev=history.get(k),terms=JSON.stringify(q)
    if(prev)return prev.terms===terms?prev.result??success('reserved',prev.token):refuse('conflict')
    const check=inspect(q,e)
    if(check.reason!=='ready')return refuse(check.reason)
    const b=bindings.get(q.id)!
    const token={...structuredClone(q),generation:gen,serial:++serial,spaces:[...spaces(b,q.target,q.grip)].sort()}
    const c:Claim={b,token,terms,body:check.body,move:check.move,occupied:false,lost:false}
    bump(c);token.expected=snapshot(b);freeze(token)
    claims.add(c);history.set(k,c);publishChange(b,'reserve',k)
    return success('reserved',token)
  }
  function contact(t:Token,e:Evidence&{actor:string,target:string,confirmed:boolean}){
    const {inventory}=write(),k=operation(t),c=history.get(k)
    if(!c||!same(c.token,t))return refuse('stale')
    if(c.result)return e.actor===t.actor&&e.target===t.target?c.result:refuse('conflict')
    const b=c.b
    let reason=e.actor!==t.actor||t.target!==e.target?'stale':!e.confirmed?'miss':inspect(t,e,c).reason
    if(reason==='ready'){
      const p=b.def.data.points.find(p=>p.id===t.target)
      busy=true;committing=c
      try{
        if(c.move){
          const r=inventory.commit(c.move)
          reason=r.status==='refused'?r.reason:'moved'
        }else if(p?.verb==='use')reason=b.h.perform?.(p.id,t.actor,k)?'used':'blocked'
        else {c.occupied=true;reason='occupied';bump(c)}
      }catch{reason='blocked'}finally{committing=undefined;busy=false}
      if(c.occupied||reason==='moved'||reason==='used')c.result=success(reason,t)
    }
    if(!c.occupied)drop(c,reason)
    publishChange(b,reason,k)
    return c.result!
  }
  function release(t:Token,reason:string){
    write()
    const k=operation(t),c=history.get(k)
    if(!c||!same(c.token,t))return refuse('stale')
    if(!claims.has(c))return c.result!
    if(c.occupied&&reason!=='exit'&&reason!=='physics')return refuse('occupied')
    drop(c,reason);publishChange(c.b,reason,k)
    return success('released',t)
  }
  function stop(){
    if(stopped)return
    stopped=true
    for(const b of bindings.values())dispose(b)
    for(const fn of off.splice(0).reverse())fn()
    listeners.clear();claims.clear();history.clear()
    signal.removeEventListener('abort',stop)
  }
  signal.addEventListener('abort',stop,{once:true})
  return {bind,read,reserve,contact,release,stop,registration,
    // Family code owns closure and the parcel provider owns the transfer serial.
    stow(id:string,store:string,request:Request,e:Evidence,commit=false){
      const {inventory}=write(),b=bindings.get(id),v=b&&get(b)
      const slot=b?.def.data.stores.find(s=>s.id===store)
      if(!b||!v||!slot)return refuse('missing')
      const [change]=request.changes,parcel=change&&inventory.get(change.id)
      if(request.changes.length!==1||change.kind!=='stow'||!change.place||!('parent' in change.place)||
        change.place.parent!==id||change.place.slot!==store||!parcel||!slot.types.includes(parcel.def.kind)||
        parcel.holder!==request.actor||!allowed(v,request.actor,'storage',e.minute)||
        slot.closure==='moving'&&!b.h.open?.(store))return refuse('inaccessible')
      const result=inspect({id,actor:request.actor,target:slot.point,expected:snapshot(b),
        producer:request.producer,operation:String(request.serial)},e)
      if(result.reason!=='ready')return refuse(result.reason)
      return commit?inventory.commit(request):inventory.preview(request)
    },
    async load(def:Definition,p:Placement,pending:Promise<Providers&{release:()=>void}>){
      const h=await pending
      try{live();const handle=bind(def,p,h);bindings.get(handle.id)!.off.unshift(h.release);return handle}
      catch(e){h.release();throw e}
    },
    points(id:string,actor:string,verb:string,e:Evidence){
      live()
      const b=bindings.get(id)
      if(!b)return []
      const expected=snapshot(b)
      return freeze(b.def.data.points.filter(p=>p.verb===verb).map(p=>{
        const {reason,point}=inspect({id,actor,producer:'preview',operation:'preview',target:p.id,expected},e)
        return {id:p.id,reason,point:point??(get(b)&&geometry(b,get(b)!,e)?.points.find(x=>x.id===p.id)),expected}
      }).sort((a,b)=>a.id.localeCompare(b.id)))
    },
    preview(q:Intent,e:Evidence){const {reason,hands,point}=inspect(q,e);return freeze({reason,hands,point})},
    sockets(id:string){
      live()
      const b=bindings.get(id),v=b&&get(b)
      const version=b?.revision.parts
      const cache=new Map(b&&v?geometry(b,v)?.sockets.map(s=>[s.id,s]):[])
      return (socket:string)=>{live();return b&&bindings.get(id)===b&&b.revision.parts===version&&b.revision.inventory===v?.revision?cache.get(socket):undefined}
    },
    subscribe(filter:{id?:string},fn:(e:Event)=>void){
      live();const entry={...filter,fn};listeners.add(entry);return ()=>{listeners.delete(entry)}
    },
    pause(value:boolean){
      write();paused=value
      if(value){
        for(const c of claims)if(!c.occupied)release(c.token,'suspended')
      }else for(const b of bindings.values())if(active(b).length)refresh(b,'resume','resume')
    }
  }
}
