// A call owns a turn, never a work slot, a body or an inventory reservation.
export type Pool='self'|'staff'
type Command={actor:string,serial:number,number:number,station:string,route:string}
type Ticket=Command&{pool:Pool,revision:number,called?:string,remaining:number}
export type RecordBook={next:number,queue:Ticket[],commands:Command[]}
export type LineEvent={type:'queued'|'called'|'withdrawn'|'expired',station:string,number:number}
const positive=(v:number)=>Number.isSafeInteger(v)&&v>0
const name=(v:string)=>typeof v==='string'&&v.length>0
const key=(c:Command)=>JSON.stringify([c.actor,c.serial])
export function validBook(book:RecordBook,station:(id:string)=>Pool|undefined){
  if(!book||!positive(book.next)||!Array.isArray(book.commands)||book.next!==book.commands.length+1||!Array.isArray(book.queue))return false
  const commands=new Set<string>(),actors=new Set<string>(),calls=new Set<string>()
  let previous=0
  for(const c of book.commands){
    if(!c||!name(c.actor)||!name(c.route)||!station(c.station)||!positive(c.number)||!positive(c.serial)||
      c.number<=previous||c.number>=book.next||commands.has(key(c)))return false
    try{const pair=JSON.parse(c.route);if(!Array.isArray(pair)||pair.length!==2||!pair.every(name))return false}catch{return false}
    commands.add(key(c));previous=c.number
  }
  previous=0
  const count={self:0,staff:0}
  for(const t of book.queue){
    if(!t||!positive(t.revision)||!positive(t.number)||t.number<=previous||actors.has(t.actor)||
      !['self','staff'].includes(t.pool)||station(t.station)!==t.pool||++count[t.pool]>30)return false
    const command=book.commands.find(c=>c.number===t.number)
    if(!command||key(command)!==key(t)||command.route!==t.route||command.station!==t.station)return false
    if(t.called!==undefined){
      if(station(t.called)!==t.pool||calls.has(t.called)||!Number.isFinite(t.remaining)||t.remaining<=0||t.remaining>60)return false
      calls.add(t.called)
    }else if(t.remaining!==0)return false
    actors.add(t.actor);previous=t.number
  }
  return true
}
export function lineDesk(initial:RecordBook|undefined,host:{
  pool:(station:string)=>Pool|undefined
  eligible:(ticket:Readonly<Ticket>)=>boolean
  vacancies:(actor:string,pool:Pool,route:string)=>string[]
  starting?:(actor:string)=>boolean
  change:(event?:LineEvent)=>void
}){
  const book:RecordBook=structuredClone(initial??{next:1,queue:[],commands:[]})
  const holder=(actor:string)=>book.queue.find(t=>t.actor===actor)
  const reserved=(station:string)=>book.queue.find(t=>t.called===station)
  const free=(actor:string,pool:Pool,route:string)=>host.vacancies(actor,pool,route).filter(id=>!reserved(id)).sort()
  function line(site:string,pool:Pool,actor:string,source=book){
    if(site!=='rpc')return
    const rows=source.queue.filter(t=>t.pool===pool&&!host.starting?.(t.actor))
    const own=rows.find(t=>t.actor===actor)
    return Object.freeze({site,pool,numbers:Object.freeze(rows.map(t=>t.number)),ticket:own&&Object.freeze({
      number:own.number,station:own.called,seconds:Math.ceil(own.remaining-1e-9),remaining:own.remaining,route:own.route,
      ahead:rows.filter(t=>!t.called&&t.number<own.number).length})})
  }
  function remove(t:Ticket,type?:'withdrawn'|'expired'){
    book.queue.splice(book.queue.indexOf(t),1)
    host.change(type&&{type,number:t.number,station:t.called??t.station})
  }
  function reconcile(dt=0){
    let tick=false
    for(const t of [...book.queue]){
      if(host.starting?.(t.actor))continue
      if(!host.eligible(t)){remove(t,'withdrawn');continue}
      if(!t.called)continue
      if(dt>0&&Number.isFinite(dt)){
        if(dt>=t.remaining-1e-9){remove(t,'expired');continue}
        t.remaining-=dt;tick=true
      }
      if(!host.vacancies(t.actor,t.pool,t.route).includes(t.called)){
        delete t.called;t.remaining=0;host.change()
      }
    }
    for(const t of book.queue){
      if(t.called)continue
      const station=free(t.actor,t.pool,t.route)[0]
      if(station){
        t.called=station;t.remaining=60
        host.change({type:'called',station,number:t.number})
      }
    }
    if(tick)host.change()
  }
  function request(actor:string,station:string,route:string,serial:number,revision:number){
    const previous=book.commands.find(c=>c.actor===actor&&c.serial===serial)
    if(previous)return previous.station===station&&previous.route===route?previous.number:undefined
    const pool=host.pool(station)
    if(!pool||!name(actor)||!positive(serial)||!positive(revision)||book.next>=Number.MAX_SAFE_INTEGER)return
    reconcile()
    if(holder(actor)||book.queue.filter(t=>t.pool===pool).length>=30||free(actor,pool,route).length)return
    const command={actor,station,route,serial,number:book.next}
    const ticket={...command,revision,pool,remaining:0}
    if(!host.eligible(ticket))return
    book.next++;book.commands.push(command);book.queue.push(ticket)
    // The vacancy check above already matched all earlier requests.
    host.change({type:'queued',station,number:ticket.number})
    return ticket.number
  }
  function withdraw(actor:string,number:number){
    const t=holder(actor)
    if(!t||t.number!==number||host.starting?.(actor))return false
    remove(t,'withdrawn');reconcile()
    return true
  }
  function admit(actor:string,station:string){
    const t=holder(actor)
    if(t?.called===station)remove(t)
  }
  return {line,request,withdraw,admit,holder,reserved,free,reconcile,save:()=>structuredClone(book),
    next:()=>book.next,receipt:(actor:string,serial:number)=>book.commands.find(c=>c.actor===actor&&c.serial===serial)}
}
