import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {InteractionArbitration,Handle,Offer,View} from '../interaction-arbitration/index.ts'
import type {GripRequest,Grips,Patch,Profile,Sample} from '../held-props-and-grips/index.ts'
import type {Definition} from '../furniture-asset-contract/index.ts'
import {Work,rolling,type State,type Facts,type Event,type Pose} from './work.ts'
import {owner,catalogue} from './index.ts'

export type Saved={units:[string,string,State][]}
export function accepts(data:unknown):data is Saved{
  const rows=(data as Saved)?.units
  return Array.isArray(rows)&&new Set(rows.map(r=>r?.[0])).size===rows.length&&rows.every(r=>{
    if(!Array.isArray(r)||r.length!==3)return false
    const [id,model,s]=r,p=s?.pose
    return typeof id==='string'&&!!id&&catalogue.includes(model)&&p&&[p.x,p.z,p.travel,p.yaw].every(Number.isFinite)&&
      s.joint>=0&&s.joint<=1&&(s.goal===undefined||s.goal===0||s.goal===1)&&typeof s.loaded==='boolean'&&
      [s.revision,s.results].every(x=>Number.isSafeInteger(x)&&x>=0)&&!!s.cells&&Object.entries(s.cells).every(([k,v])=>/^-?\d+,-?\d+$/.test(k)&&v===50)
  })
}
export function profile(d:Definition,control=rolling.includes(d.asset.model)):Profile{
  const m=d.asset.model,points=d.asset.sockets.filter(a=>a.id.startsWith('palm'))
  if(['drill','chainsaw','blower','trimmer'].includes(m))points.reverse()
  const patch=(i:number):Patch=>({part:points[i]?.part??points[0].part,point:[...(points[i]??points[0]).center],normal:[0,1,0],tangent:[1,0,0],
    rotation:[0,0,0,1],shape:control?'bar':'cup',pad:[i?-.03:.03,-.057,-.012],inferred:true})
  return {kind:d.data.family,variant:owner+'-'+m+(control?'-control':'-hand'),minimum:d.data.hands===2?2:1,
    mode:control?'stroller':['rake','spade','shovel'].includes(m)?'shovel':'bag',attachment:control?'control':'hand',release:control?'control':'free',
    centre:[0,-.36,.36],parts:d.asset.parts.map((p):Profile['parts'][number]=>{
      const shape=p.shapes[0]
      if(p.shapes.length!==1||shape.type!=='box')throw Error('Expected one authored box for '+p.id)
      return {part:p.id,centre:[...shape.center],size:[...shape.size]}
    }),patches:{L:patch(0),R:patch(1)}}
}
// A room or yard binds an already issued original, never a second copy. The owner supplies
// the actual movement sweep, interaction point, receipt writer and current authority.
export type Site={id:string,definition:Definition,facts:Facts&Required<Pick<Facts,'fit'|'ready'|'commit'>>,
  offer:(view:View)=>Pick<Offer,'label'|'text'|'space'|'self'|'slot'|'item'>|undefined,
  operator:()=>string|undefined,project:(pose:Pose,state:State)=>void,place?:()=>boolean,
  grip?:()=>GripRequest|undefined,sample?:()=>Sample,feedback?:(event:Event)=>void}
export function runtime(ctx:Context,inventory:Inventory){
  const controls=ctx.get<InteractionArbitration>('interaction-arbitration'),grips=ctx.get<Grips>('held-props-and-grips')
  const records=new Map<string,[string,State]>(),listeners=new Set<(id:string,e:Event)=>void>()
  const entries=new Map<string,{site:Site,work:Work,handle?:Handle,token?:string,generation:number,dispose:()=>void}>()
  if(accepts(ctx.saved))for(const [id,m,s] of ctx.saved.units)records.set(id,[m,structuredClone(s)])
  let serial=0,writing=false,previous=false,fraction=0
  const profiles=new Map<string,()=>void>()
  function bind(site:Site){
    const {id,definition:d}=site,model=d.asset.model,old=records.get(id),v=inventory.get(id)
    if(!v||v.def.kind!==d.data.family||!catalogue.includes(model)||entries.has(id)||old&&old[0]!==model)throw Error('Invalid equipment binding')
    const p=profile(d)
    if(!profiles.has(p.variant))profiles.set(p.variant,grips.register(p.variant,1,[p]))
    const facts={...site.facts,changed(){site.facts.changed?.();ctx.checkpoint()}}
    const work=new Work(model,facts,old?.[1],e=>{
      const h=entries.get(id)?.handle
      if(e.kind==='contact'||e.kind==='finish'||e.kind==='miss'||e.kind==='cancel')h?.report(e.kind,e.reason)
      if(e.kind==='receipt')h?.report('commit')
      if(e.kind==='finish'||e.kind==='cancel')entry.handle=undefined
      const event=Object.freeze({...e,cells:e.cells?.slice()});if(event.cells)Object.freeze(event.cells)
      writing=true
      try{for(const fn of listeners)try{fn(id,event)}catch{/* independent observers */}
        try{site.feedback?.(event)}catch{/* no replay after a failed effect */}
      }finally{writing=false}
    })
    records.set(id,[model,work.state])
    const entry={site,work,generation:++serial,handle:undefined as Handle|undefined,token:undefined as string|undefined,dispose(){
      if(entries.get(id)!==entry)return
      entries.delete(id);work.cancel('unload');if(entry.token)grips.cancel(entry.token);ctx.checkpoint()
    }}
    entries.set(id,entry)
    return {release:entry.dispose,ready:()=>grips.ready(id,1,p.variant),attach(){
      const q=site.grip?.();if(!q||q.unit!==id||entry.token||entries.get(id)!==entry)return false
      const result=grips.begin({...q,variant:p.variant,profileRevision:1});if(result.ok)entry.token=q.token;return result.ok
    },detach(){if(entry.token)grips.cancel(entry.token);entry.token=undefined;work.cancel('detached')}}
  }
  function begin(id:string,actor:string,verb='primary'){
    const r=entries.get(id);if(!r||writing||r.work.busy||r.site.operator()!==actor&&verb==='primary')return false
    if(r.site.grip&&!r.token&&verb==='primary')return false
    return r.work.begin(verb)
  }
  const unregister=controls.register({id:owner,*query(view){
    for(const [id,r] of entries){
      const offer=r.site.offer(view);if(!offer)continue
      const active=r.site.operator()===view.actor
      yield {...offer,id,verb:offer.slot==='primary'?'primary':active?'exit':'engage',generation:r.generation,revision:inventory.get(id)?.revision??0,
        intent:offer.slot==='primary'?'use':'interact',context:{owner,target:id},priority:active?240:160,continuation:active,kind:owner,
        ...(offer.slot==='primary'?{policy:{duration:.15,on:'crossing' as const,tap:true}}:{})}
    }
  },begin(h,o){
    const r=entries.get(o.id);if(!r)return false
    if(o.verb==='exit')r.work.cancel('exit')
    if(!begin(o.id,h.view.actor,o.verb))return false
    r.handle=h;return 'pending'
  },release(h){for(const r of entries.values())if(r.handle===h)r.work.release()},
  cancel(h,reason){for(const r of entries.values())if(r.handle===h){r.handle=undefined;r.work.cancel(reason)}}})
  function update(dt:number){
    const ms=Math.floor(dt*1000+fraction);fraction+=dt*1000-ms
    const c=ctx.controls,place=c.keys.has('KeyT')
    for(const r of entries.values()){
      const {work,site}=r,player=site.operator()==='player'
      if(r.token&&site.sample&&!grips.targets(r.token,site.sample()).ok){grips.cancel(r.token);r.token=undefined;work.cancel('grip')}
      if(site.grip&&!r.token)work.drive=work.steer=0
      else if(player){
        work.drive=c.stickY||Number(c.keys.has('KeyW'))-Number(c.keys.has('KeyS'))
        work.steer=c.stickX||Number(c.keys.has('KeyD'))-Number(c.keys.has('KeyA'))
        if(place&&!previous&&!work.busy&&site.place?.())work.begin('place')
      }else if(!site.operator())work.drive=work.steer=0
      const before=work.state.pose
      work.advance(work.time+ms);site.project(work.state.pose,work.state)
      if(before!==work.state.pose)ctx.checkpoint()
    }
    previous=place
  }
  ctx.onCleanup(()=>{unregister();for(const e of entries.values())e.dispose();for(const off of profiles.values())off();listeners.clear()})
  return {update,save:():Saved=>({units:[...records].map(([id,[model,s]])=>[id,model,structuredClone(s)])}),service:{bind,begin,
    read(id:string){const row=records.get(id);return row&&{model:row[0],state:structuredClone(row[1]),active:entries.get(id)?.site.operator()}},
    sample(id:string,drive:number,steer:number){const r=entries.get(id);if(!r||writing||![drive,steer].every(Number.isFinite))return false;r.work.drive=drive;r.work.steer=steer;return true},
    end(id:string,reason?:string){if(writing)return;const w=entries.get(id)?.work;if(reason)w?.cancel(reason);else w?.release()},
    release(id:string){if(!writing)entries.get(id)?.dispose()},on(fn:(id:string,e:Event)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}
  }}
}
