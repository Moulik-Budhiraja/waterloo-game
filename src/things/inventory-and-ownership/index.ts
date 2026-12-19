import {validate} from '../feature-modules/storage.ts'
import {check,freeze,graph,integer,key,profiles,valid,type Definition,type Place,type Unit} from './graph.ts'
export * from './graph.ts'
export const itemId=(provider:string,source:string,issue=0)=>key(provider,source,issue)
export const walletId=(person:string)=>itemId('resident-model',key('wallet',person))
type Source={key:string,owner:string,def:Definition,place:Place,permitted?:string[]}
export type Batch={units:Source[],remove?:string[]}
type Change={id:string,kind:'hold'|'stow'|'move'|'drop'|'throw'|'settle'|'attach'|'detach'|'retire'|'issue'|'update',
  place?:Place,def?:Definition,owner?:string,cause?:string,holder?:string|null}
export type Request={producer:string,serial:number,actor:string,minute:number,marks?:string[],changes:Change[],expected:Record<string,number>}
type Event={producer:string,serial:number,minute:number,actor:string,sequence:number,ids:string[],revisions:Record<string,number>,
  before:Record<string,Place>,after:Record<string,Place>,cause:string[]}
type Filter={object?:string,owner?:string,actor?:string,place?:string,lock?:string,kind?:string}
type Import={people:string[],marks:string[],items:{id:string,owner:string,holder:string|null,location?:string,revision:number,permitted:string[]}[]}
type RecordEntry={source:string,revision:number,batch:Batch}|{request:Request}|{adopt:Import}
export type Data={entries:RecordEntry[]}
function canonical(x:unknown):string{
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']'
  if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical((x as Record<string,unknown>)[k])).join(',')+'}'
  return JSON.stringify(x)
}
const sorted=(ids:Iterable<string>)=>[...new Set(ids)].sort()
function identity(id:string){
  const tuple=JSON.parse(id)
  check(Array.isArray(tuple)&&tuple.length===3&&valid(tuple[0])&&valid(tuple[1])&&key(...tuple)===id)
  integer(tuple[2])
  return tuple as [string,string,number]
}
// The host and store both validate detached copies of the just-published journal.
// Only reuse an exact match. Unrecognized bytes always run through the full replay.
let validated:string|undefined
const empty=()=>new Map<string,Unit>()
export function createInventory(saved?:Data,checkpoint=()=>{},signal=new AbortController().signal){
  let units=empty(),index=graph(units),busy=false,paused=false,restoring=true,minute=0
  const entries:RecordEntry[]=[],sources=new Map<string,{revision:number,terms:string}>(),marks=new Set<string>()
  const revisions=new Map<string,number>(),issued=new Map<string,number>(),removed=new Set<string>(),retired=new Set<string>()
  const events:Event[]=[],results=new Map<string,{terms:string,event:Event}[]>(),selected=new Map<string,string>()
  const uses=new Map<string,(unit:string)=>void>()
  const listeners=new Set<{filter:Filter,fn:(event:Event)=>void}>()
  const live=()=>signal.throwIfAborted()
  const ready=()=>{live();check(!busy&&!paused,'busy')}
  function publish(next:Map<string,Unit>,fresh:ReturnType<typeof graph>,entry:RecordEntry){
    for(const [id,v] of fresh.views){
      const old=index.views.get(id)
      if(old&&old.revision===v.revision&&units.get(id)===next.get(id))fresh.views.set(id,old)
    }
    units=next;index=fresh;entries.push(freeze(entry))
  }
  function register(source:string,revision:number,input:Batch){
    ready();check(valid(source)&&source!=='resident-model');integer(revision,1);validate(input)
    const batch=structuredClone(input),old=sources.get(source)
    batch.units.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);batch.remove?.sort()
    const terms=canonical(batch)
    if(old?.revision===revision){check(old.terms===terms,'conflict');return false}
    check(revision===(old?.revision??0)+1,'gap')
    const next=new Map(units),seen=new Set<string>(),absent=new Set(removed)
    for(const k of batch.remove??[]){
      const id=itemId(source,k)
      check(valid(k)&&next.has(id)&&!absent.has(id));absent.add(id)
    }
    for(const row of batch.units){
      const id=itemId(source,row.key),prior=next.get(id)
      check(!retired.has(id)&&valid(row.key)&&!seen.has(id)&&!batch.remove?.includes(row.key))
      seen.add(id);absent.delete(id)
      if(prior)check(prior.owner===row.owner&&prior.def.kind===row.def.kind,'replacement')
      next.set(id,{id,owner:row.owner,def:row.def,place:prior?.place??row.place,
        version:revision,revision:prior?integer(prior.revision+1):0,...(row.permitted?{permitted:row.permitted}:{})})
    }
    publish(next,graph(next),{source,revision,batch})
    removed.clear();for(const id of absent)removed.add(id)
    sources.set(source,{revision,terms})
    if(!restoring)checkpoint()
    return true
  }
  function adopt(input:Import){
    ready();validate(input)
    const batch=structuredClone(input),next=new Map(units),newMarks=batch.marks.filter(m=>!marks.has(m))
    check(batch.marks.every(m=>{const [person,n]=JSON.parse(m);return valid(person)&&integer(n,1)&&key(person,n)===m}))
    check(new Set(batch.people).size===batch.people.length&&new Set(batch.marks).size===batch.marks.length)
    batch.people=batch.people.filter(person=>{
      check(valid(person))
      const id=walletId(person)
      if(next.has(id)||retired.has(id))return false
      next.set(id,{id,def:profiles.wallet,owner:person,place:{actor:person,slot:'pocket1'},revision:0,version:1,permitted:[person]})
      return true
    })
    if(!batch.people.length&&!newMarks.length)return false
    const seen=new Map<string,string>()
    for(const row of batch.items){
      const id=itemId('resident-model',row.id),old=next.get(id)
      check(old&&old.owner===row.owner&&row.permitted.every(valid)&&(!seen.has(id)||seen.get(id)===canonical(row)),'history')
      seen.set(id,canonical(row))
      if(newMarks.length){
        check(integer(row.revision)>=old.revision)
        const place:Place=row.holder===null?{anchor:row.location!,offsite:true}:{actor:row.holder,slot:'pocket1'}
        next.set(id,{...old,place,revision:row.revision,permitted:row.permitted})
      }
    }
    publish(next,graph(next),{adopt:batch})
    for(const m of newMarks)marks.add(m)
    if(!restoring)checkpoint()
    return true
  }
  function stage(request:Request){
    const {actor,producer,serial,changes,expected}=request
    check(valid(actor)&&valid(producer)&&changes.length&&Array.isArray(changes))
    integer(serial,1);integer(request.minute)
    if(request.marks)check(producer==='resident-model'&&request.marks.every(m=>{
      const [person,n]=JSON.parse(m);return valid(person)&&integer(n,1)&&key(person,n)===m
    }))
    const previous=results.get(producer)??[],terms=canonical(request)
    if(serial<=previous.length){
      const old=previous[serial-1]
      check(terms===old.terms,'conflict')
      return {duplicate:old.event} as const
    }
    check(serial===previous.length+1,'gap')
    const next=new Map(units),chosen=new Map(selected),numbers=new Map(issued),affected=new Set<string>(),actors=new Set<string>()
    const rev=(id:string)=>units.get(id)?.revision??revisions.get(id)??0
    for(const [id,n] of Object.entries(expected))check(integer(n)===rev(id),'stale')
    for(const change of changes){
      const {id,kind}=change,[provider,source,issue]=identity(id),old=next.get(id)
      check(!removed.has(id)&&!retired.has(id),'absent')
      affected.add(id)
      if(kind==='issue'){
        const k=key(provider,source)
        check(!old&&provider===producer&&issue===(numbers.get(k)??0)+1&&change.def&&change.owner&&change.place)
        numbers.set(k,issue)
        next.set(id,{id,def:change.def,owner:change.owner,place:change.place,revision:0,version:1})
        continue
      }
      check(old,'missing')
      const view=index.views.get(id)
      if('holder' in change)check(view?.holder===change.holder,'stale')
      check(!view?.path.some(k=>removed.has(k)),'absent')
      check(producer===provider||view?.holder===actor||
        (!view?.holder&&old.owner===actor),'authority')
      if(kind==='retire'){
        check(provider===producer&&change.cause&&valid(change.cause));next.delete(id);continue
      }
      if(kind==='update'||kind==='detach'||kind==='attach'){
        check(provider===producer)
        const def=kind==='update'?change.def:{...old.def,fixed:kind==='attach'}
        check(def&&def.kind===old.def.kind)
        next.set(id,{...old,def,version:integer(old.version+1),place:change.place??old.place});continue
      }
      check(!old.def.fixed&&['hold','move','stow','drop','throw','settle'].includes(kind),'fixed')
      let place=change.place
      if(kind==='hold'){
        const right=[...next.values()].some(u=>u.id!==id&&'actor' in u.place&&u.place.actor===actor&&u.place.slot==='right')
        place={actor,slot:right?'left':'right'}
        chosen.set(actor,id)
      }
      check(place)
      if(kind==='drop'||kind==='throw'||kind==='settle')check('anchor' in place)
      if('actor' in place)check(place.actor===actor||producer===provider,'authority')
      if('parent' in place)check(!removed.has(place.parent)&&(!index.views.get(place.parent)?.holder||
        index.views.get(place.parent)?.holder===actor||producer===provider),'authority')
      next.set(id,{...old,place})
    }
    const fresh=graph(next)
    for(const id of [...affected]){
      for(const g of [index,fresh]){
        const v=g.views.get(id)
        if(!v)continue
        for(const k of v.path)affected.add(k)
        if(v.holder)actors.add(key('actor',v.holder))
        const stack=[id]
        while(stack.length){
          const child=stack.pop()!
          affected.add(child)
          for(const k of g.children.get(child)??[])stack.push(k)
        }
      }
    }
    const ids=sorted(affected),required:Record<string,number>={},after:Record<string,Place>={},before:Record<string,Place>={}
    for(const id of [...ids,...actors]){
      required[id]=rev(id)
      const v=fresh.views.get(id),old=units.get(id)
      if(old)before[id]=old.place
      if(v){
        after[id]=v.place
        const updated={...next.get(id)!,revision:old?integer(old.revision+1):0}
        next.set(id,updated);fresh.views.set(id,freeze({...v,revision:updated.revision}))
      }
    }
    for(const [who,id] of chosen){
      const v=fresh.views.get(id)
      if(!v?.grip||v.holder!==who)chosen.delete(who)
    }
    const updated=Object.fromEntries([...ids,...actors].map(k=>[k,next.get(k)?.revision??integer(rev(k)+1)]))
    const event=freeze({actor,producer,serial,ids,minute:Math.max(minute,request.minute),sequence:integer(events.length+1),
      before,after,revisions:updated,cause:changes.map(c=>c.cause??c.kind)})
    return {event,required,fresh,apply(){
      publish(next,fresh,{request})
      for(const id of ids)if(!next.has(id))retired.add(id)
      minute=event.minute
      for(const mark of request.marks??[])marks.add(mark)
      for(const [k,v] of Object.entries(updated))revisions.set(k,v)
      selected.clear();for(const [k,v] of chosen)selected.set(k,v)
      for(const [k,v] of numbers)issued.set(k,v)
      previous.push({terms,event});results.set(producer,previous);events.push(event)
    }}
  }
  function execute(input:Request,preview=false){
    live()
    try{
      ready();validate(input)
      const request=structuredClone(input),plan=stage(request)
      if(plan.duplicate)return {status:'duplicate',...plan.duplicate} as const
      const {event,required,fresh}=plan
      if(preview)return {status:'valid',expected:required,loads:event.ids.map(k=>fresh.views.get(k)?.loads),...event} as const
      check(Object.keys(required).every(k=>request.expected[k]===required[k]),'stale')
      busy=true
      try{
        const old=index
        plan.apply()
        if(!restoring){
          checkpoint()
          for(const sub of [...listeners]){
            if(!listeners.has(sub))continue
            const f=sub.filter
            if(f.actor&&f.actor!==event.actor)continue
            if(!event.ids.some(k=>[old,index].some(g=>{
              const v=g.views.get(k)
              return v&&(!f.object||k===f.object)&&(!f.owner||f.owner===v.owner)&&(!f.kind||f.kind===v.def.kind)
                &&(!f.place||'anchor' in v.root&&v.root.anchor===f.place)&&(!f.lock||v.def.locks?.includes(f.lock))
            })))continue
            try{sub.fn(event)}catch{ /* isolate observers */ }
          }
        }
      }finally{busy=false}
      return {status:'committed',...event} as const
    }catch(e){return {status:'refused',reason:(e as Error).message} as const}
  }
  if(saved!==undefined){
    validate(saved);check(Array.isArray(saved.entries)&&Object.keys(saved).length===1)
    for(const entry of saved.entries){
      if('adopt' in entry)check(adopt(entry.adopt))
      else if('source' in entry)check(register(entry.source,entry.revision,entry.batch))
      else check(execute(entry.request).status==='committed')
    }
  }
  restoring=false
  function get(id:string){live();return index.views.get(id)}
  function list(ids:string[]=[]){live();return freeze(sorted(ids).map(k=>index.views.get(k)!))}
  function selection(actor:string){live();return selected.get(actor)??'fists'}
  return {get,register,adopt,selection,save():Data{
      live()
      const data={entries:[...entries]}
      validated=JSON.stringify(data)
      return data
    },
    preview:(q:Request)=>execute(q,true),commit:(q:Request)=>execute(q),
    serial(producer:string){live();return (results.get(producer)?.length??0)+1},
    owned:(k:string)=>list(index.owners.get(k)),held:(k:string)=>list(index.holders.get(k)),
    contents:(k:string)=>list(index.children.get(k)),at:(k:string)=>list(index.anchors.get(k)),keysFor:(k:string)=>list(index.locks.get(k)),
    history(id:string){live();return freeze(events.filter(e=>e.ids.includes(id)))},
    load(id:string){live();return get(id)?.loads??(index.carried.has(id)?freeze({gross:index.carried.get(id),bins:index.loads.get(key(id))}):undefined)},
    subscribe(filter:Filter,fn:(event:Event)=>void){live();const sub={filter,fn};listeners.add(sub);return ()=>{listeners.delete(sub)}},
    marked(m:string){live();return marks.has(m)},
    audit(){live();return {count:units.size,marks:marks.size,sequence:events.length,subscriptions:listeners.size}},
    pause(value:boolean){live();paused=value},
    bindUse(provider:string,use:(unit:string)=>void){
      ready();check(valid(provider)&&!uses.has(provider))
      uses.set(provider,use)
      return ()=>{if(uses.get(provider)===use)uses.delete(provider)}
    },
    dispatch(actor:string,punch:()=>void){
      ready()
      const id=selection(actor),provider=get(id)?.def.use
      const use=provider&&uses.get(provider)
      if(use)use(id)
      else punch()
    }
  }
}
export type Inventory=ReturnType<typeof createInventory>
export function accepts(data:unknown){
  try{
    if(!data)return false
    validate(data)
    const bytes=JSON.stringify(data)
    if(bytes!==validated)createInventory(data as Data)
    validated=bytes
    return true
  }catch{return false}
}
