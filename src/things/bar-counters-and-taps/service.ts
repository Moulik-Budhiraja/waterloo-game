import {approach,smooth} from '../furniture-interactions/motion.ts'

export type Task='draw'|'take'|'place'|'open'|'close'|'scoop'|'handoff'
export type Grant={
  actor:string, duty:boolean, hands:number, level:number, clear:boolean, supported:boolean,
  u:number,v:number,facing:number,distance:number, drain:boolean, pressure:boolean, powered:boolean,
  electric:boolean, recipe:string, alcohol:boolean, approved:boolean, consent:boolean, recipient?:string,
  obstruction?:{u:number,v:number,y:number,half:number}, spare?:number
}
export type Stock={
  batch:string, line:number, rack:(string|null)[], glass:string|null, fill:number, holder:string|null,
  ice:number, cover:number, scooped:number, prepared:boolean, successor:string|null, serial:number
}
export type ActionEvent={name:string,ms:number,serial:number,actor:string,amount?:number}
export const tap={u:4.6375,v:1.689,facing:Math.PI}
export const well={...tap,v:-.2}
export const rack={u:5.57,v:-.805,facing:0}
export function valid(s:Stock){
  return !!s&&typeof s.batch==='string'&&s.batch.length>0&&Array.isArray(s.rack)&&s.rack.length===8&&
    s.rack.every(x=>x===null||typeof x==='string')&&[s.glass,s.holder,s.successor].every(x=>x===null||typeof x==='string')&&
    [s.line,s.fill,s.ice,s.scooped,s.serial].every(n=>Number.isSafeInteger(n)&&n>=0)&&
    s.fill<=568&&s.ice<=20000&&s.cover>=0&&s.cover<=1&&s.prepared===(s.fill===568)&&
    (!s.fill||!!s.glass)&&new Set([...s.rack,s.glass,s.successor].filter(Boolean)).size===s.rack.filter(Boolean).length+Number(!!s.glass)+Number(!!s.successor)
}

// One work cell owns one glass and a metered line. An installed provider must
// supply both the initial ledger and live grants. No stock comes from scenery.
export function station(initial:Stock,read:(actor:string)=>Grant|undefined,
  exchange?:(glass:string,batch:string,receipt:string,recipient:string)=>string|undefined){
  if(!valid(initial))throw Error('Invalid bar checkpoint')
  const s=structuredClone(initial),listeners=new Set<(e:ActionEvent)=>void>()
  let live=true,busy=false,lights=true,lever=0,flow=false,lift=0
  let active:ReturnType<typeof operation>|undefined
  function guard(){
    if(!live)throw new DOMException('Released bar','AbortError')
    if(busy)throw Error('Nested station mutation')
  }
  function write<T>(fn:()=>T){
    guard();busy=true
    try{return fn()}finally{busy=false}
  }
  function deny(actor:string,task:Task,grip=false){
    const g=read(actor)
    if(!g||g.actor!==actor||!g.duty)return 'duty'
    const p=task==='take'?rack:task==='open'||task==='close'||task==='scoop'?well:tap
    if(!g.clear||!g.supported||g.level!==1||!(g.distance>=0&&g.distance<=1.77)||
      !(Math.hypot(g.u-p.u,g.v-p.v)<=.005&&Math.cos(g.facing-p.facing)>=Math.cos(.05236)))return 'route'
    if(!(g.hands>=1))return 'hands'
    if(task==='draw'||task==='handoff'){
      if(!s.glass||s.holder)return 'tray'
      if(g.recipe!=='pint-4'||g.alcohol&&!g.approved)return 'recipe'
      if(task==='handoff')return !s.prepared||!g.consent||!g.recipient||!exchange?'recipient':undefined
      if(!g.pressure||!g.drain||g.electric&&!g.powered)return 'supply'
      if(s.prepared||s.line<568-s.fill)return 'stock'
    }
    if(task==='take'&&(!s.rack[3]||s.glass))return 'rack'
    if(task==='place'&&(!s.glass||s.holder!==actor))return 'hand'
    if(task==='scoop'&&(s.cover!==1||!g.drain||s.ice<100||!(Number(g.spare)>=100)))return 'capacity'
    if(task==='open'||task==='close'){
      const b=g.obstruction
      if(b&&Math.abs(b.v+.2)<.2495+b.half&&Math.abs(b.y-.924)<.009+b.half&&Math.abs(b.u-3.9627)<.25+b.half)return 'sweep'
      if(!grip&&s.cover===(task==='open'?1:0))return 'stop'
    }
  }
  function operation(actor:string,task:Task,serial:number){
    const A=approach(read(actor)!.distance),H=A+150,F=H+150,start=s.fill,from=s.cover,goal=task==='open'?1:0
    const lid=task==='open'||task==='close',tip=H+(lid?400*Math.abs(from-goal):400)
    const full=F+(568-start)*17
    let ms=0,end=task==='draw'?full+300:lid||task==='scoop'?tip+300:H+150,failed=false
    const emit=(name:string,amount?:number)=>{
      const e=Object.freeze({name,actor,serial,ms,amount})
      for(const l of listeners)try{l(e)}catch{/* observers are independent */}
    }
    function finish(){flow=false;lever=lift=0;active=undefined;emit('finish')}
    function stop(){
      if(flow)emit('stop')
      else if(ms<H)emit('cancel')
      finish()
    }
    function advance(dt:number,revoke=false){
      if(!Number.isFinite(dt)||dt<0)throw RangeError('Invalid bar step')
      const until=ms+dt
      while(ms<until&&active){
        const prev=ms
        ms=Math.min(until,...[A,H,F,tip,full,full+150,end].filter(t=>t>prev))
        if(revoke&&ms===until){
          if(flow)pour(Math.ceil((ms-F)/17)-1)
          stop();break
        }
        if(!failed&&ms<=end&& (ms<H||ms===H||task==='draw'&&ms<=full||lid&&ms<=tip||task==='scoop'&&ms<=tip)&&deny(actor,task,true)){
          if(ms<H||flow){stop();break}
          failed=true;end=ms+100;emit('miss')
        }
        if(!failed){
          if(ms===A)emit('aligned')
          if(ms===H){
            emit('contact')
            if(task==='take'){s.glass=s.rack[3];s.rack[3]=null;s.holder=actor;emit('commit')}
            if(task==='place'){s.holder=null;emit('commit');emit('clink')}
            if(task==='handoff'){
              const next=exchange!(s.glass!,s.batch,s.batch+'/'+serial,read(actor)!.recipient!)
              if(next){s.successor=next;s.glass=null;s.fill=0;s.prepared=false;emit('commit')}
              else emit('refused')
            }
          }
          if(ms>=H&&lid&&ms<=tip){
            s.cover=from+(goal-from)*smooth(ms-H,tip-H)
            if(ms===tip){s.cover=goal;emit('commit');emit('click')}
          }
          if(task==='scoop'&&ms>=H){
            lift=ms<=tip?smooth(ms-H,400):1-smooth(ms-tip,300)
            if(ms===tip){s.ice-=100;s.scooped+=100;emit('commit',100);emit('scrape')}
          }
          if(task==='draw'){
            lever=-.35*(smooth(ms-H,150)-smooth(ms-full,150))
            if(ms===F){flow=true;emit('commit');emit('click');emit('flow')}
            if(flow)pour(Math.floor((ms-F)/17))
            if(ms===full+150)emit('click')
          }
        }
        if(ms===end)finish()
      }
    }
    function pour(amount:number){
      const delta=Math.min(568,start+amount)-s.fill
      if(delta>0){s.fill+=delta;s.line-=delta;emit('progress',delta)}
      if(s.fill===568){flow=false;s.prepared=true;emit('stop');emit('prepared')}
    }
    return {actor,task,serial,emit,advance,stop,get ms(){return ms}}
  }
  return {
    request:(actor:string,task:Task,serial:number)=>write(()=>{
      if(active)return 'busy'
      if(serial!==s.serial+1)return 'serial'
      const reason=deny(actor,task)
      if(reason)return reason
      active=operation(actor,task,serial);s.serial=serial
      active.emit('begin');active.emit('approach')
      return 'accepted'
    }),
    step:(dt:number,revoke=false)=>write(()=>active?.advance(dt,revoke)),
    stop:()=>write(()=>active?.stop()),
    lostGlass:()=>write(()=>{const amount=s.fill;s.glass=s.holder=null;s.fill=0;s.prepared=false;return amount}),
    circuit:(on:boolean)=>write(()=>lights=on),
    subscribe(fn:(e:ActionEvent)=>void){guard();listeners.add(fn);return ()=>listeners.delete(fn)},
    save(){guard();return structuredClone(s)},
    view(){guard();return {...structuredClone(s),lever,flow,lift,watts:lights?72:0,task:active?.task,ms:active?.ms}},
    release(){if(live)write(()=>{active?.stop();listeners.clear();live=false})}
  }
}
