import {freeze} from '../inventory-and-ownership/index.ts'
import type {PhoneNetwork} from '../phone-network-and-numbers/thing.ts'
import {about,canonical,chat,clean,deal,deadline,due,empty,live,post,project,query,readKey,reduce,source,validSource,visible,
  type Filters,type Cursor,type Command,type Deal,type Place,type State,type Source,type Change,type Gates} from './market.ts'

export type Client={actor:string,device:string,connected:()=>boolean}
type Hooks={validate:()=>boolean,resolve?:()=>void,lead?:(id:string)=>void}
const immutable=<T>(v:T)=>freeze(structuredClone(v))
export function market(initial:State|undefined,network:PhoneNetwork,g:Gates,now:()=>number,save:()=>void,log:(row:unknown)=>void){
  let data=structuredClone(initial??empty()),stopped=false,publishing=false,paying=false,epoch=0,request=0
  let listed:{epoch:number,rows:readonly Deal[]}|undefined
  // The ledger decides which sales happened. A reach that never paid is over, and
  // history without its payment is set aside. Payment without history is repaired
  // by the next advance.
  for(const x of data.deals??[]){
    const paid=g.trade?.paid(x)
    if(x.state==='reaching'&&paid===undefined)release(x)
    if(x.state==='sold'&&typeof paid!=='number'){x.state='disputed';about(data,x.id).state='unavailable'}
  }
  let nextDue=due(data)
  const providers=new Map<string,Hooks>(),listeners=new Set<(e:Change)=>void>(),handles=new Set<object>()
  const gates={...g,usable:(s:Source,t:number)=>g.usable(s,t)&&(providers.get(s.id)?.validate()??s.inferred)}
  function release(x:Deal){x.state='booked';delete x.intent}
  function commit(next:State,events:Change[]){
    data=next;epoch++;nextDue=due(next)
    save()
    publishing=true
    try{
      for(const e of events){
        log(e)
        // A long skip can open, close and clear away an ad in one go.
        const ad=about(data,e.id)
        if(!ad)continue
        const s=source(data,ad.source)
        try{
          if(e.reason==='resolved')providers.get(s.id)?.resolve?.()
          if(e.type==='leadCreated')providers.get(s.id)?.lead?.(e.id+'-'+e.revision)
          const c=e.type==='messageDelivered'&&data.chats.find(c=>c.id===e.id)
          if(c&&c.lines[e.revision-1].bid)for(const a of [about(data,c.id).author,c.buyer])g.trade?.warm?.(a,now())
        }catch{}
        for(const fn of [...listeners])try{fn(freeze(e))}catch{}
      }
    }finally{publishing=false}
  }
  function advance(t:number){
    if(stopped||paying)return
    const next=structuredClone(data),events:Change[]=[],r=reduce(next,gates,events)
    while(due(next)<=t)r.advance(due(next))
    r.advance(t)
    if(events.length||canonical(data)!==canonical(next))commit(next,events)
  }
  function registerSource(s:Source,hooks?:Hooks){
    if(stopped||publishing||!validSource(s)||!s.inferred&&!hooks)return false
    const prior=source(data,s.id)
    if(prior&&prior.revision===s.revision){
      if(canonical(prior)!==canonical(s))return false
      if(hooks)providers.set(s.id,hooks)
      return true
    }
    if(s.revision!==(prior?.revision??0)+1||prior&&(s.subject!==prior.subject||s.kind!==prior.kind||s.author!==prior.author))return false
    if(hooks)providers.set(s.id,hooks)
    const next=structuredClone(data),events:Change[]=[]
    if(prior)next.sources[next.sources.indexOf(source(next,s.id))]=structuredClone(s)
    else next.sources.push(structuredClone(s))
    reduce(next,gates,events).advance(now())
    commit(next,events)
    return true
  }
  function removeSource(id:string,revision:number){
    const s=source(data,id)
    return !!s&&registerSource({...s,active:false,revision},providers.get(id))
  }
  // Drop a reach that has not paid. The meeting stands until it ends.
  function interrupt(id:string,reason='interrupted'){
    const next=structuredClone(data),x=deal(next,id)
    if(stopped||paying||x?.state!=='reaching')return
    release(x)
    commit(next,[{type:'dealChanged',id,instant:now(),reason,sequence:++next.sequence,revision:about(next,id).revision}])
  }
  // One contact attempts one payment. Its receipt, not this call, closes the deal.
  function settle(id:string,pay:(x:Deal,p:{title:string})=>string|undefined){
    advance(now())
    const x=deal(data,id)
    if(stopped||paying||x?.state!=='reaching')return 'This meeting is over'
    let refused:string|undefined
    paying=true
    try{refused=pay(structuredClone(x),about(data,id))}catch(e){refused=e instanceof Error?e.message:'unavailable'}finally{paying=false}
    advance(now())
    interrupt(id,'refused')
    return deal(data,id)!.state==='sold'?undefined:refused??'The sale could not be confirmed'
  }
  function amend(id:string,change:(x:Deal)=>void,reason?:string){
    const next=structuredClone(data),x=deal(next,id)
    if(stopped||paying||!x||!live(x))return
    change(x)
    if(reason)commit(next,[{type:'dealChanged',id,instant:now(),reason,sequence:++next.sequence,revision:about(next,id).revision}])
    else{data=next;epoch++}
  }
  function session(client:Client){
    const {actor:a,device}=client
    const active=new Set<object>()
    const valid=()=>!stopped&&client.connected()
    function release(){
      for(const h of active)if(handles.delete(h))network.release(h)
      active.clear()
    }
    function transmit<T>(req:unknown,result:T,finish:()=>T){
      if(!valid())throw Error('Disconnected')
      const version=epoch
      let handle:object|undefined
      if(device==='Phone'&&a==='player'){
        const status=network.status()
        if(!status)throw Error('No phone')
        const event='classifieds:'+now()+':'+network.plan()!.used+':'+(++request)
        const bytes=new TextEncoder().encode(JSON.stringify(req)+JSON.stringify(result)).length
        const input={actor:'player' as const,channel:'data' as const,device:status.id,event,bytes}
        const reason=network.can(input)
        if(reason!=='ok')throw Error(reason)
        const h=network.admit(input)
        if(typeof h==='string')throw Error(h)
        handle=h;handles.add(h);active.add(h);log({event,bytes,req,result})
      }
      let done=false
      function cancel(){
        if(handle){active.delete(handle);if(handles.delete(handle))network.release(handle)}
        done=true
      }
      return {cancel,finish(){
        try{
          if(done||!valid()||epoch!==version||handle&&(!handles.has(handle)||!network.complete(handle)))throw Error('Disconnected or stale page')
          if(handle)handles.delete(handle)
          return immutable(finish())
        }finally{cancel()}
      }}
    }
    function read<T>(req:unknown,value:T){return transmit(req,value,()=>value).finish()}
    function prepare(q:Command){
      if(!valid()||!Number.isSafeInteger(q.at)||!Number.isSafeInteger(q.expected)||a!==q.actor||!clean(q.producer)||!clean(q.event)||!Number.isSafeInteger(q.serial))throw Error('Unavailable')
      log(q)
      if(data.receipts.some(r=>r.command.producer===q.producer&&r.command.actor!==a))throw Error('Unavailable')
      const old=data.receipts.find(r=>r.command.event===q.event)
      if(old){
        if(canonical(q)!==canonical(old.command))throw Error('Conflict')
        return {cancel(){},finish:()=>old.id}
      }
      if(q.serial!==serial(q.producer)||q.at!==now())throw Error('Stale request')
      const next=structuredClone(data),events:Change[]=[]
      const id=reduce(next,gates,events).apply(q)
      next.receipts.push({command:structuredClone(q),id})
      return transmit(q,id,()=>{
        const p=about(next,id)
        if(!['read','decline','cancel'].includes(q.op)&&(p.close<=now()||!gates.usable(source(data,p.source),now())))throw Error('Listing changed')
        if(['send','offer','counter'].includes(q.op)){
          const c=chat(next,id,a)!,recipient=a===p.author?c.buyer:p.author
          if(!g.available(p.author,c.buyer)||g.online(recipient)!==!!c.lines.at(-1)!.delivered)throw Error('Unavailable')
        }
        commit(next,events)
        return id
      })
    }
    function serial(producer:string){return (data.receipts.slice().reverse().find(r=>r.command.producer===producer)?.command.serial??0)+1}
    function command(input:Omit<Command,'at'|'producer'|'event'|'actor'|'serial'>){
      const producer='site/'+a,n=serial(producer)
      return {...input,actor:a,producer,serial:n,event:producer+'/'+n,at:now()}
    }
    function submit(q:Command):string{
      if(publishing){queueMicrotask(()=>{try{submit(q)}catch{}});return 'queued'}
      return prepare(q).finish()
    }
    function summary(){
      return data.chats.flatMap(c=>{
        const p=post(data,c.post)
        if(a!==p.author&&a!==c.buyer)return []
        const lines=visible(c,a)
        if(!lines.length)return []
        return [{id:c.id,title:p.title,unread:lines.slice(c[readKey(c,a)]).some(l=>l.from!==a)}]
      })
    }
    function page(f:Filters={},cursor?:Cursor){
      if(!valid())throw Error('Unavailable')
      const result={...query(data,a,f,cursor),unread:summary().filter(c=>c.unread).length}
      return transmit({f,cursor},result,()=>result)
    }
    function thread(id:string){
      const c=chat(data,id,a)
      const lines=c&&visible(c,a)
      return read({thread:id},c&&lines?.length?{id,listing:project(data,post(data,c.post),a),cursor:c[readKey(c,a)],
        deal:data.deals?.filter(x=>x.chat===id).at(-1)?.id,
        lines:lines.map(l=>({mine:l.from===a,text:l.text,at:l.at,delivered:!!l.delivered,...l.bid?{line:c.lines.indexOf(l)+1,
          bid:{...l.bid,mine:l.from===a,actions:l.bid.state==='open'&&l.from!==a&&l.delivered&&l.bid.until>now()?['accept','counter','decline']:[]}}:{}}))}:null)
    }
    // Only the two parties learn where they meet.
    function meeting(x:Deal){
      const p=about(data,x.id),{id,chat,price,start,end,state,place,moved}=x
      return {id,thread:chat,title:p.title,price,start,end,state,place,moved,revision:p.revision,buying:x.buyer===a,
        condition:g.trade?.condition(source(data,p.source)),paid:x.state==='sold'?x.closed:undefined}
    }
    function find(id:string){const x=deal(data,id,a);return x?meeting(x):null}
    function draft(key:string,value?:string){
      if(!valid()||!clean(key))throw Error('Unavailable')
      const k=JSON.stringify([a,key]),v=data.drafts.find(x=>x.key===k)
      if(value!==undefined&&value.length<=4096){
        data.drafts=data.drafts.filter(x=>x!==v)
        if(value)data.drafts.push({key:k,value})
        epoch++;save()
      }
      return v?.value??''
    }
    return {release,page,query:(f?:Filters,c?:Cursor)=>page(f,c).finish(),thread,prepare,submit,command,draft,
      detail(id:string){
        const p=post(data,id),c=data.chats.find(c=>c.post===id&&c.buyer===a)
        return read({detail:id},p&&(p.state==='open'||p.author===a||c)?{...project(data,p,a),thread:c?.id}:null)
      },
      mine:()=>read('mine',{threads:summary(),meetings:(data.deals??[]).filter(x=>x.seller===a||x.buyer===a).map(meeting).reverse(),posts:data.posts.filter(p=>p.author===a).map(p=>project(data,p,a)),
        sources:data.sources.filter(s=>s.author===a&&gates.usable(s,now())).map(s=>({...s,close:deadline(s,now())}))}),
      meetings:()=>read('meetings',(data.deals??[]).filter(x=>x.seller===a||x.buyer===a).map(meeting).reverse()),
      inspect:(id:string)=>read({inspect:id},find(id)),
      receipt(id:string){
        const x=find(id)
        return read({receipt:id},x?.paid?{id,title:x.title,price:x.price,at:x.paid,place:x.place.name,buying:x.buying}:null)
      },
      subscribe(filter:string|undefined,fn:(e:Change)=>void){
        const listener=(e:Change)=>{
          if(!valid()||filter&&filter!==e.id)return
          if(e.type==='listingChanged'?post(data,e.id).state==='open'||post(data,e.id).author===a:chat(data,deal(data,e.id)?.chat??e.id,a))fn(e)
        }
        listeners.add(listener)
        return ()=>listeners.delete(listener)
      }}
  }
  return {session,registerSource,removeSource,advance,interrupt,settle,
    /** Keep a resident's progress with the next save. */
    progress(id:string,at:{x:number,y:number,z:number}){amend(id,x=>{x.walk={...at,at:now()}})},
    /** Propose another point when the agreed one is blocked. The player decides. */
    suggest(id:string,place:Place){amend(id,x=>{x.moved=place},'suggested')},
    /** Agreed sales that are still on. The same list comes back until something changes. */
    deals(){
      if(listed?.epoch!==epoch)listed={epoch,rows:immutable((data.deals??[]).filter(live))}
      return listed.rows
    },due:()=>nextDue,save:()=>structuredClone(data),
    reset(){providers.clear();commit(empty(),[])},count:()=>handles.size,stop(){stopped=true;listeners.clear();providers.clear()
      for(const h of handles)network.release(h)
      handles.clear()}}
}
export type Classifieds=ReturnType<typeof market>
export type Session=ReturnType<Classifieds['session']>
