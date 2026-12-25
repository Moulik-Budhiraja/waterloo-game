import {L,water,step,validWater,damageWater,depth,settleWater,spill,type Water,type Break} from './water.ts'
import {adjust,integrate,label,settle,valid,watts,type Button,type Climate,type Fault} from './climate.ts'
export const family='home-utilities-and-hvac'
export const ratings={main:24000,lights:1800,outlets:1800,plant:1800,tank:7200,pump:1800,cooler:1800}
export type Key=keyof typeof ratings|`strip/${string}`
const rating=(k:Key)=>k.startsWith('strip/')?3600:ratings[k as keyof typeof ratings]
export const keys=Object.keys(ratings) as Key[]
const validKey=(k:string)=>keys.includes(k as Key)||/^strip\/[a-zA-Z0-9_-]+$/.test(k)
const gates=['electric','account','block','water','waterAccount','gas','gasAccount'] as const
type Gate=typeof gates[number]
type Port=Key|'water'|'gas'
type Switch={position:'open'|'closed'|'tripped',fault:boolean,wet:boolean,broken:boolean}
type Feed={available:boolean,revision:number}
type Load={port:Key,watts:number}
export type State={water?:Water,climate?:Climate,id:string,revision:number,time:number,energy:string,mainFailed:boolean,
  gates:Record<Gate,Feed>,switches:Record<Key,Switch>,loads:Record<string,Load>,losses:Record<string,number>}
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0
export function accepts(v:unknown):v is State[]{
  return Array.isArray(v)&&new Set(v.map(s=>s?.id)).size===v.length&&v.every((s:State)=>
    typeof s?.id==='string'&&s.id&&natural(s.time)&&natural(s.revision)&&s.revision>0&&typeof s.mainFailed==='boolean'&&
    typeof s.energy==='string'&&/^\d+$/.test(s.energy)&&gates.every(k=>typeof s.gates?.[k]?.available==='boolean'&&natural(s.gates[k].revision))&&
    s.switches&&keys.every(k=>Object.hasOwn(s.switches,k))&&Object.keys(s.switches).every(key=>{const b=s.switches[key as Key];if(!validKey(key))return false;return b&&['open','closed','tripped'].includes(b.position)&&[b.wet,b.broken,b.fault].every(x=>typeof x==='boolean')})&&
    (s.water===undefined||validWater(s.water,s.switches)&&s.water.last.time<=s.time)&&(s.climate===undefined||valid(s.climate,s.switches))&&s.loads&&s.losses&&!Array.isArray(s.loads)&&!Array.isArray(s.losses)&&
    Object.values(s.losses).every(n=>natural(n)&&n<=s.revision)&&Object.entries(s.loads).every(([id,l])=>
      id&&!(id in Object.prototype)&&l&&l.port!=='main'&&Object.hasOwn(s.switches,l.port)&&natural(l.watts)))
}
export function initial(id:string,feeds:Partial<Record<Gate,boolean>>,strips:string[]=[]):State{
  if(new Set(strips).size!==strips.length)throw Error('Duplicate strip')
  return {id,time:0,energy:'0',revision:1,mainFailed:false,loads:{},losses:{},
    gates:Object.fromEntries(gates.map(k=>[k,{available:feeds[k]===true,revision:feeds[k]===undefined?0:1}])) as State['gates'],
    switches:Object.fromEntries([...keys,...strips.slice().sort().map(id=>'strip/'+id)].map(k=>[k,{position:'closed',fault:false,wet:false,broken:false}])) as State['switches']}
}
export type Notice={id:string,port:Port,available:boolean,revision:number,instant:number,old:number,cause:string}
export function graph(seed:State,checkpoint=()=>{}){
  if(!accepts([seed]))throw Error('Invalid service snapshot')
  let s=structuredClone(seed),publishing=false
  const listeners=new Set<(n:Notice)=>void>(),queue:(()=>void)[]=[]
  const updates=new Set<()=>void>()
  const clients=new Map<string,()=>void>()
  const branches=(Object.keys(seed.switches) as Key[]).filter(k=>k!=='main')
  const ports:Port[]=['main',...branches,'water','gas']
  const gate=(k:Gate)=>s.gates[k].available
  const closed=(k:Key)=>!!s.switches[k]&&!s.switches[k].broken&&s.switches[k].position==='closed'
  const upstream=()=>gate('electric')&&gate('account')&&gate('block')&&!s.mainFailed
  function supply(k:Port){
    if(k==='water')return gate(k)&&gate('waterAccount')
    if(k==='gas')return gate(k)&&gate('gasAccount')
    return upstream()&&closed('main')&&closed(k)
  }
  let plant=0,hydraulic={tank:0,pump:0}
  function refresh(){
    const w=s.water
    if(w){
      hydraulic=settleWater(w,supply)
      const f=w.floor
      for(const k of new Set(f.contacts.map(c=>c.branch))){
        const wet=f.contacts.some(c=>c.branch===k&&depth(w,c.index)>=c.mm)
        s.switches[k].wet=wet
        if(wet&&!f.inspection.includes(k))f.inspection.push(k)
      }
    }else hydraulic={tank:0,pump:0}
    plant=s.climate?settle(s.climate,supply,!w?.breach):0
  }
  refresh()
  const demand=(k:Key,except='',loads=s.loads)=>(k==='tank'||k==='pump'?hydraulic[k]:0)+(s.climate?watts(s.climate,k,plant):0)+Object.entries(loads).reduce((n,[id,l])=>n+(id!==except&&l.port===k?l.watts:0),0)
  const total=()=>branches.reduce((n,k)=>n+(closed(k)?demand(k):0),0)
  function advance(time:number){
    if(!natural(time)||time<s.time)throw Error('Invalid utility time')
    while(time>s.time){
      const max=Math.min(time-s.time,s.climate?60000-s.climate.elapsed:Infinity,3600000)
      const {dt,changed}=s.water?step(s.water,supply,max):{dt:max,changed:false}
      if(supply('main'))s.energy=String(BigInt(s.energy)+BigInt(total())*BigInt(dt))
      s.time+=dt
      if(s.climate)integrate(s.climate,dt)
      if(changed||s.climate?.elapsed===0)change(changed?'flow':'temperature',refresh)
    }
  }
  function change(cause:string,apply:()=>void){
    if(publishing){queue.push(()=>change(cause,apply));return}
    const before=ports.map(supply),old=s.revision
    apply();refresh()
    for(const k of [...branches,'main'] as Key[]){
      const b=s.switches[k]
      if(closed(k)&&(b.fault||b.wet||supply(k)&&(k==='main'?total():demand(k))>rating(k)))b.position='tripped'
    }
    refresh();s.revision++
    const changes=ports.filter((k,i)=>before[i]!==supply(k)).sort()
    for(const k of changes)if(!supply(k))s.losses[k]=s.revision
    publishing=true
    try{
      for(const f of updates)try{f()}catch{/* view may be evicted */}
      try{checkpoint()}catch{/* confirmed state is retained for the next checkpoint */}
      for(const port of changes){
        const event=Object.freeze({id:s.id,port,available:supply(port),revision:s.revision,instant:s.time,old,cause})
        for(const f of listeners)try{f(event)}catch{/* isolate listeners */}
      }
    }finally{publishing=false;while(queue.length)queue.shift()!()}
  }
  function setSource(kind:Gate,available:boolean,revision:number,time=s.time){
    const g=s.gates[kind]
    if(!g||!natural(time)||typeof available!=='boolean'||!natural(revision)||time<s.time)return 'stale'
    if(g.revision===revision&&g.available===available)return 'duplicate'
    if(revision!==g.revision+1)return 'stale'
    advance(time);change(kind,()=>{s.gates[kind]={available,revision}})
    return 'accepted'
  }
  function verb(k:Key){
    const b=s.switches[k]
    if(!b||s.mainFailed||b.broken||b.wet||!s.gates.electric.revision)return
    if(b.position==='closed')return 'Open'
    if(s.water?.floor.inspection.includes(k)||b.fault||demand(k)>rating(k)||total()+(k==='main'?0:demand(k))>ratings.main)return
    return b.position==='open'?'Close':'Reset'
  }
  function operate(k:Key,revision:number){
    if(s.revision!==revision||!verb(k))return false
    change(k,()=>{s.switches[k].position=closed(k)?'open':'closed'})
    return true
  }
  function previewLoad(id:string,port:Key,watts:number,revision=s.revision){
    if(port==='main'||!branches.includes(port)||!natural(watts)||revision!==s.revision||!id||id in Object.prototype)return
    const sum=branches.reduce((n,k)=>n+(closed(k)?demand(k,id):0),0)
    if(demand(port,id)+watts>rating(port)||sum+watts>ratings.main)return
    return Object.freeze({id,port,watts,revision})
  }
  function commitLoad(t:ReturnType<typeof previewLoad>){
    if(!t||!previewLoad(t.id,t.port,t.watts,t.revision))return false
    change('load',()=>{s.loads[t.id]={port:t.port,watts:t.watts}})
    return true
  }
  function on(f:(n:Notice)=>void){listeners.add(f);return ()=>listeners.delete(f)}
  function connect(id:string,port:Port,consumer:(v:boolean,revision:number)=>void){
    if(clients.has(id)||!ports.includes(port))throw Error('Invalid connection')
    consumer(supply(port),s.revision)
    const off=on(n=>{if(n.port===port)consumer(n.available,n.revision)})
    const disconnect=()=>{
      if(!clients.delete(id))return
      off()
      if(Object.hasOwn(s.loads,id))change('disconnect',()=>{delete s.loads[id]})
    }
    clients.set(id,disconnect);return disconnect
  }
  function control(room:string){
    const find=()=>s.climate?.zones.find(z=>z.id===room)
    function verb(k:Button){
      const t=s.water?.tank,p=s.water?.pit
      if(k==='feed')return t&&!s.water!.failed.includes('feed')?(t.open?'Close':'Open'):undefined
      if(k==='tank-enable')return t&&!s.switches.tank.wet?(t.enabled?'Turn off':'Turn on'):undefined
      if(k==='pump-enable')return p&&!s.switches.pump.wet?(p.enabled?'Turn off':'Turn on'):undefined
      const z=find();return z&&label(s.climate!,z,k)
    }
    return {verb,stats:()=>({revision:s.revision}),operate(k:Button,revision:number){
      if(revision!==s.revision||!verb(k))return false
      change(k,()=>{
        if(k==='feed')s.water!.tank!.open=!s.water!.tank!.open
        else if(k==='tank-enable')s.water!.tank!.enabled=!s.water!.tank!.enabled
        else if(k==='pump-enable')s.water!.pit!.enabled=!s.water!.pit!.enabled
        else adjust(s.climate!,find()!,k)
      });return true
    }}
  }
  function outdoor(value:number){
    if(!Number.isFinite(value)||!s.climate||s.climate.outdoor===value)return
    change('outdoor',()=>{s.climate!.outdoor=value})
  }
  function breaches(hits:{room:string,part:'loop'|'radiator'}[]){
    if(s.climate?.system!=='boiler')return false
    const first=hits.slice().sort((a,b)=>a.room.localeCompare(b.room)||a.part.localeCompare(b.part))
    const zones=s.climate.zones
    if(!first.length||first.some(h=>!zones.some(z=>z.id===h.room)))return false
    if(first.every(h=>zones.find(z=>z.id===h.room)!.failed.includes(h.part)))return false
    change('breach',()=>{
      for(const h of first){
        const z=zones.find(z=>z.id===h.room)!
        if(!z.failed.includes(h.part))z.failed.push(h.part)
      }
      const w=s.water??=water()
      if(!w.breach){w.breach=first[0].room+'/'+first[0].part;spill(w,24*L)}
    })
    return true
  }
  function fault(room:string,part:Fault,failed:boolean){
    const z=s.climate?.zones.find(a=>a.id===room)
    if(!z||z.failed.includes(part)===failed)return
    if(failed&&s.climate!.system==='boiler'&&(part==='loop'||part==='radiator')){
      breaches([{room,part}]);return
    }
    change(part,()=>{
      if(failed)z.failed.push(part)
      else{
        z.failed=z.failed.filter(f=>f!==part)
        if(part==='cooler')z.selector=false
        else if(s.climate!.system==='strip')z.enabled=false
        else s.climate!.enabled=false
      }
    })
  }
  function draw(units:number,instant:number,serial:number){
    const w=s.water,t=w?.tank
    if(!w||!t||!natural(units)||!units||!natural(serial)||!serial)return
    if(w.serial===serial)return instant===w.last.time&&units===w.last.units?{...w.last}:undefined
    if(serial<w.serial||!natural(instant)||instant<s.time||publishing)return
    advance(instant)
    const delivered=supply('water')&&t.open&&t.volume===150*L&&!w.failed.some(k=>k==='feed'||k==='inlet')?units:0
    const hot=Math.min(t.hot,delivered)
    change('draw',()=>{
      t.hot-=hot;w.meter=String(BigInt(w.meter)+BigInt(delivered))
      w.serial=serial;w.last={time:instant,units,hot,cold:delivered-hot,hotC:46,coldC:12}
    })
    return {...w.last}
  }
  function liquid(rate:number){
    const p=s.water?.pit
    if(!p||!Number.isFinite(rate))return
    const inflow=Math.min(60,Math.max(0,Math.round(rate)+p.melt))*500
    if(p.inflow!==inflow)change('weather',()=>{p.inflow=inflow})
  }
  function failure(k:Break,broken=true){
    const w=s.water
    if(!w||w.failed.includes(k)===broken)return false
    change(k,()=>damageWater(w,k,broken));return true
  }
  function repairLoop(room:string,part:'loop'|'radiator',receipt:{authorized:boolean,clear:boolean,cp:number,committed:boolean}){
    if(s.climate?.system!=='boiler'||!receipt.committed||!receipt.authorized||!receipt.clear||receipt.cp!==100||
      !s.climate.zones.some(z=>z.id===room&&z.failed.includes(part)))return false
    fault(room,part,false)
    return true
  }
  function fillLoop(units:number,serial:number,authorized:boolean){
    const w=s.water
    if(!authorized||!w?.breach||!natural(serial)||serial<=w.filled||units!==24*L||s.climate?.system!=='boiler'||
      s.climate.zones.some(z=>z.failed.includes('loop')||z.failed.includes('radiator')))return false
    change('fill',()=>{w.breach='';w.filled=serial});return true
  }
  function inspect(k:Key,cleared:boolean){
    const f=s.water?.floor
    if(!cleared||s.switches[k]?.wet||!f?.inspection.includes(k))return false
    change('inspection',()=>{f.inspection=f.inspection.filter(b=>b!==k)});return true
  }
  return {repairLoop,breaches,draw,liquid,failure,fillLoop,inspect,control,fault,outdoor,observe(f:()=>void){updates.add(f);return ()=>{updates.delete(f)}},advance,supply,setSource,verb,operate,previewLoad,commitLoad,on,connect,
    route:(length:number,bend:number,approved:boolean)=>approved&&natural(length)&&length>=bend&&length<=2000&&Number.isFinite(bend)&&bend>=25,
    confirmed(loads:State['loads']){
      if(!accepts([{...s,loads}]))return false
      change('confirmed',()=>Object.assign(s.loads,structuredClone(loads)));return true
    },
    damage(k:Key|'mount',cause:'fault'|'wet'|'broken',value:boolean){
      change(cause,()=>{
        if(k==='mount'){
          s.mainFailed=value
          if(value)s.switches.main.position='open'
        }else{
          s.switches[k][cause]=value
          if(cause==='broken'&&value)s.switches[k].position='open'
        }
      })
    },
    read:()=>structuredClone(s),restore(next:State){
      if(!accepts([next])||next.id!==s.id||Object.keys(next.switches).length!==branches.length+1||branches.some(k=>!Object.hasOwn(next.switches,k)))throw Error('Invalid service snapshot')
      s=structuredClone(next);refresh();for(const f of updates)f()
    },stats:()=>({watts:supply('main')?total():0,clients:clients.size,revision:s.revision,time:s.time})}
}
export type Graph=ReturnType<typeof graph>
