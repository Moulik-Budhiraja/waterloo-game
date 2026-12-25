import type {Key} from './index.ts'
export const L=60000000,film=L/8
const full=150*L,capacity=60*L
export type Tank='electric-tank'|'gas-tank'
const parts=['vessel','inlet','feed','heater','basin','float','pumpMotor','blocked','outlet'] as const
export type Break=typeof parts[number]
export function water(kind?:Tank,pit=false){
  return {
    tank:kind?{kind,volume:full,hot:full,enabled:true,open:true,heating:false}:null,
    pit:pit?{volume:10*L,enabled:true,call:false,running:false,inflow:0,duty:129000,confirmed:true,actual:null as number|null,melt:0}:null,
    failed:[] as Break[],gas:'0',meter:'0',discharged:'0',spilled:'0',removed:'0',
    // A sealed component in breadth-first order from its NW seed. Empty until mapped.
    floor:{cells:0,drains:0,volume:0,contacts:[] as {branch:Key,index:number,mm:number}[],inspection:[] as Key[]},
    serial:0,last:{time:0,units:0,hot:0,cold:0,hotC:46,coldC:12},breach:'',filled:0
  }
}
export type Water=ReturnType<typeof water>
const integer=(x:number)=>Number.isSafeInteger(x)&&x>=0
export function validWater(w:Water,branches:Record<Key,unknown>){
  if(!w||!w.floor||!w.last)return false
  const {tank:t,pit:p,floor:f}=w
  return [w.gas,w.meter,w.discharged,w.spilled,w.removed].every(n=>typeof n==='string'&&/^\d+$/.test(n))&&
    [w.serial,w.filled,w.last.time,w.last.units,w.last.hot,w.last.cold,f.cells,f.drains,f.volume].every(integer)&&typeof w.breach==='string'&&
    w.last.hotC===46&&w.last.coldC===12&&w.last.hot+w.last.cold<=w.last.units&&
    BigInt(w.spilled)===BigInt(w.removed)+BigInt(f.volume)&&
    Array.isArray(w.failed)&&w.failed.every(k=>parts.includes(k))&&new Set(w.failed).size===w.failed.length&&
    Array.isArray(f.contacts)&&f.contacts.every(c=>c&&integer(c.index)&&c.index<f.cells&&Number.isFinite(c.mm)&&c.mm>0&&Object.hasOwn(branches,c.branch))&&
    Array.isArray(f.inspection)&&f.inspection.every(k=>Object.hasOwn(branches,k))&&
    (t===null||!!t&&['electric-tank','gas-tank'].includes(t.kind)&&integer(t.volume)&&integer(t.hot)&&t.hot<=t.volume&&t.volume<=full&&
      (!w.failed.includes('vessel')||!t.volume)&&[t.open,t.enabled,t.heating].every(b=>typeof b==='boolean'))&&
    (p===null||!!p&&integer(p.volume)&&p.volume<=capacity&&integer(p.inflow)&&p.inflow<=30000&&(!w.failed.includes('basin')||!p.volume)&&integer(p.duty)&&p.duty>0&&integer(p.melt)&&
      (p.actual===null||integer(p.actual))&&[p.enabled,p.call,p.running,p.confirmed].every(b=>typeof b==='boolean'))
}
export function spill(w:Water,n:number){
  w.floor.volume+=n
  w.spilled=String(BigInt(w.spilled)+BigInt(n))
}
export function depth(w:Water,index:number){
  const {volume:v,cells:n}=w.floor
  if(index>=n)return 0
  return (v<=film*n?Math.min(film,Math.max(0,v-film*index)):Math.floor(v/n)+Number(index<v%n))/(film/2)
}
export function damageWater(w:Water,k:Break,broken:boolean){
  const {tank:t,pit:p}=w
  if(broken){
    w.failed.push(k)
    if(k==='vessel'&&t){spill(w,t.volume);t.hot=t.volume=0}
    if(k==='basin'&&p){spill(w,p.volume);p.volume=0}
  }else{
    w.failed=w.failed.filter(a=>a!==k)
    if(t&&['inlet','feed','vessel','heater'].includes(k))t.open=t.enabled=false
    else if(p)p.enabled=false
  }
}
type Supply=(k:Key|'gas'|'water')=>boolean
export function flow(w:Water,supply:Supply){
  const {tank:t,pit:p}=w,bad=(k:Break)=>w.failed.includes(k)
  const feed=t&&supply('water')&&(t.open||bad('feed'))
  const leak=feed&&(bad('feed')||bad('inlet')||bad('vessel'))?18000:0
  const fill=feed&&!leak&&t.volume<full?18000:0
  const heat=t&&t.enabled&&!bad('heater')&&t.volume===full&&t.hot<full&&(t.kind==='electric-tank'||supply('gas'))
  const pump=p&&p.enabled&&p.call&&p.confirmed&&!bad('float')&&!bad('pumpMotor')&&!bad('blocked')&&!bad('basin')
  return {leak,fill,tank:heat?(t.kind==='electric-tank'?4500:100):0,pump:pump?600:0}
}
export function settleWater(w:Water,supply:Supply){
  const {tank:t,pit:p}=w
  if(p)p.call=p.volume>=40*L||p.call&&p.volume>10*L
  const r=flow(w,supply)
  if(t)t.heating=!!r.tank&&supply('tank')
  if(p)p.running=!!r.pump&&supply('pump')
  return r
}
// Rates are constant until the next threshold. Process the first crossing ms
// separately for partial overflow, so a partial spill also suppresses evaporation.
export function step(w:Water,supply:Supply,max:number){
  const {tank:t,pit:p,floor:f}=w,{leak,fill}=flow(w,supply)
  const heat=t?.heating?t.kind==='electric-tank'?2000:4000:0
  const incoming=p?(p.actual??p.inflow):0,out=p?.running?p.duty:0
  const bypass=w.failed.includes('basin'),severed=w.failed.includes('outlet')
  const net=bypass?0:incoming-out
  let edge=Infinity
  function limit(distance:number,rate:number){
    if(distance>0&&rate>0)edge=Math.min(edge,Math.ceil(distance/rate))
  }
  if(t){limit(full-t.volume,fill);limit(full-t.hot,heat)}
  if(p){
    if(!p.call)limit(40*L-p.volume,net)
    if(p.call)limit(p.volume-10*L,-net)
    if(net>0&&p.volume<capacity)edge=Math.min(edge,Math.max(1,Math.floor((capacity-p.volume)/net)))
  }
  const rate=leak+(severed?out:0)+(bypass?incoming:p?.volume===capacity?Math.max(0,net):0)
  const delta=rate-(f.drains?12000*f.drains:rate?0:60)
  for(const c of f.contacts){
    const units=Math.ceil(c.mm*film/2)
    const min=units<=film?c.index*film+units:(units-1)*f.cells+c.index+1
    limit(min-f.volume,delta);limit(f.volume-min+1,-delta)
  }
  const dt=Math.min(max,edge)
  let pool=leak*dt
  if(t){
    const refill=Math.min(full-t.volume,fill*dt)
    t.volume+=refill;t.hot=Math.min(full,t.hot+dt*heat)
    if(refill||pool)w.meter=String(BigInt(w.meter)+BigInt(refill+pool))
    if(heat===4000)w.gas=String(BigInt(w.gas)+12000n*BigInt(dt))
  }
  if(p){
    const available=p.volume+incoming*dt,removed=Math.min(available,out*dt)
    p.volume=bypass?0:Math.min(capacity,available-removed)
    pool+=available-p.volume-removed
    if(severed)pool+=removed
    else if(removed)w.discharged=String(BigInt(w.discharged)+BigInt(removed))
  }
  if(pool)spill(w,pool)
  const loss=f.cells?Math.min(f.volume,dt*(f.drains?12000*f.drains:pool?0:60)):0
  if(loss){f.volume-=loss;w.removed=String(BigInt(w.removed)+BigInt(loss))}
  return {dt,changed:dt===edge}
}
