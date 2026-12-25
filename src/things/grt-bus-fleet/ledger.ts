import type {Variant} from './index.ts'
import type {Coach} from './coach.ts'

// Synthetic lots at the 2026 epoch. Terminal codes are aliases, never serials.
const lots:[Variant,number,number][]=[
  ['lfs',21201,20],['lfs',21301,20],['lfs',21401,20],['lfs-express',21421,12],
  ['hev',22101,16],['hev',22201,16],['hev',22401,44],['hev',22501,16],['lfse',22301,11],
  ['xd40',21501,20],['xd40',21701,30],['xd40',21901,5],['xd40-express',21601,20],
  ['xd40-ion',21759,9],['orion',2321,1]]
export const roster=lots.flatMap(([model,start,n])=>Array.from({length:n},(_,i)=>{
  const serial=start+i,year=model==='orion'?2003:2000+Math.floor(serial/100)%100
  return Object.freeze({serial,model,year})
})).sort((a,b)=>a.serial-b.serial)
export function wear(serial:number,year=2026){
  const row=roster.find(r=>r.serial===serial)!
  const age=Math.max(0,(row.model==='orion'?2017:year)-row.year)
  return {age,mask:age<3?0:age<9?.12:.36}
}
export function capture(c:Pick<Coach,'rack'|'passengers'|'sign'|'equipment'|'motor'>,time:number){
  return {rack:c.rack.save(),cabin:c.passengers.save(),sign:c.sign.save(time),access:c.equipment.save(),fuel:c.motor.read(0)}
}
type Sample=ReturnType<typeof capture>
export function resume(c:Parameters<typeof capture>[0],s:Sample,time:number){
  c.equipment.restore(s.access)
  c.rack.restore(s.rack)
  c.passengers.restore(s.cabin)
  c.sign.restore(s.sign,time)
  const f=c.motor.read(0)
  if(s.fuel.traction==='stalled')c.motor.meter(-Math.max(f.wh,f.liquid))
  if(f.liquid)c.motor.meter(s.fuel.liquid-c.motor.read(0).liquid)
  if(f.wh)c.motor.meter(s.fuel.wh-c.motor.read(0).wh,!!f.liquid)
}
type Block={block:string,route:string,departure:number,heritage?:boolean}
type RecordRow={serial:number,completed:number,assignment?:Block,sample?:Sample,revision:number,unavailable:boolean}
export type Saved={rows:RecordRow[]}
const stand=new Map([[1260,21421],[1262,21213],[1078,21729]])
const local=(m:Variant)=>m==='lfs'||m==='hev'||m==='xd40'
const matches=(m:Variant,b:Block)=>b.heritage?m==='orion':b.route==='302'?m==='xd40-ion':
  /^20[1-6]$/.test(b.route)?m.endsWith('-express'):b.route==='7'?m==='lfse':local(m)
// Public numbers in the dated city pack. The network maps GTFS 3011 to 301R.
export const routes='1 3 4 5 6 7 8 9 10 12 13 14 16 19 20 21 22 23 26 27 28 29 30 31 33 34 35 36 57 61 62 67 76 77 78 91 201 202 203 204 205 206 302 301R'.split(' ')
const valid=(b:Block)=>!!b&&typeof b.block==='string'&&!!b.block&&routes.includes(b.route)&&(b.heritage===undefined||typeof b.heritage==='boolean')&&Number.isFinite(b.departure)&&b.departure>=0
export function fleet(saved?:Saved){
  const rows=new Map<number,RecordRow>(roster.map(({serial})=>[serial,{serial,completed:0,revision:0,unavailable:false}]))
  for(const r of saved?.rows??[])rows.set(r.serial,structuredClone(r))
  const handles=new Map<string,Readonly<{serial:number,block:string,generation:number}>>()
  let generation=0
  function lease(r:RecordRow,b:Block){
    const h=handles.get(b.block)??Object.freeze({serial:r.serial,block:b.block,generation:++generation})
    handles.set(b.block,h)
    if(r.assignment?.route!==b.route)r.revision++
    r.assignment={block:b.block,route:b.route,departure:b.departure,heritage:!!b.heritage}
    const model=roster.find(x=>x.serial===r.serial)!.model
    return {handle:h,model,revision:r.revision,substitution:matches(model,b)?null:'local substitute'}
  }
  function acquire(b:Block,year=2026){
    if(!valid(b)||b.block.startsWith('stand:')||!Number.isInteger(year))return
    const existing=[...rows.values()].find(r=>r.assignment?.block===b.block)
    if(existing?.unavailable)return
    if(existing)return !!existing.assignment?.heritage===!!b.heritage?lease(existing,b):undefined
    const eligible=roster.filter(x=>{
      const r=rows.get(x.serial)!
      return !r.unavailable&&!r.assignment&&x.year<=year&&(matches(x.model,b)||!b.heritage&&local(x.model))
    }).sort((x,y)=>Number(matches(y.model,b))-Number(matches(x.model,b))||
      rows.get(x.serial)!.completed-rows.get(y.serial)!.completed||x.serial-y.serial)
    if(eligible.length)return lease(rows.get(eligible[0].serial)!,b)
  }
  type Handle=ReturnType<typeof lease>['handle']
  function current(h:Handle,revision:number){
    const r=rows.get(h.serial)
    return handles.get(h.block)===h&&r?.revision===revision?r:undefined
  }
  return {
    acquire,
    dispatch:(blocks:Block[],year=2026)=>[...blocks].sort((a,b)=>a.departure-b.departure||a.block.localeCompare(b.block,'en',{numeric:true})).map(b=>acquire(b,year)),
    bind(stop:number,route:string){
      const serial=stand.get(stop)
      if(!serial)return
      const r=rows.get(serial)!,block='stand:'+stop
      if(r.assignment&&r.assignment.block!==block)return
      return lease(r,{block,route,departure:0})
    },
    release(h:Handle,revision:number,complete=false){
      const r=current(h,revision)
      if(!r||h.block.startsWith('stand:'))return false
      handles.delete(h.block)
      if(complete){delete r.assignment;r.completed++;r.revision++}
      return true
    },
    available(h:Handle,revision:number,value:boolean){
      const r=current(h,revision)
      if(!r||r.unavailable===!value)return false
      r.unavailable=!value
      return ++r.revision
    },
    save:():Saved=>JSON.parse(JSON.stringify({rows:[...rows.values()]})),
    sample:(serial:number)=>structuredClone(rows.get(serial)?.sample),
    park(serial:number,s:Sample){rows.get(serial)!.sample=structuredClone(s)},
    audit:(year=2026)=>roster.map(x=>({...x,...wear(x.serial,year),...structuredClone(rows.get(x.serial)!)}))
  }
}

export function accepts(value:unknown){
  try{
    const {rows}=value as Saved
    if(!Array.isArray(rows)||rows.length!==roster.length)return false
    const blocks=new Set<string>(),bikes=new Set<string>()
    return rows.every((r,i)=>{
      if(r.serial!==roster[i].serial||![r.completed,r.revision].every(n=>Number.isSafeInteger(n)&&n>=0)||typeof r.unavailable!=='boolean')return false
      const b=r.assignment
      if(b){
        if(!valid(b)||blocks.has(b.block)||!!b.heritage!==(r.serial===2321))return false
        if(b.block.startsWith('stand:')&&stand.get(Number(b.block.slice(6)))!==r.serial)return false
        blocks.add(b.block)
      }
      const s=r.sample
      if(!s)return true
      const {access:a,cabin:c,rack:k,sign:d,fuel:f}=s
      if(![a.released,a.low,a.open,a.deploy,a.passenger,a.hold,a.manualRear,c.green,c.assistance,
        k.down,k.ahead,k.broken,d.supply].every(x=>typeof x==='boolean'))return false
      if(![k.hold,a.blocked,c.arrival].every(x=>typeof x==='string')||
        ![d.phase,c.bells,a.crossing,f.wh,f.liquid,d.current.revision].every(x=>Number.isFinite(x)&&x>=0)||
        !Number.isFinite(k.velocity)||!['left','right'].includes(a.bay))return false
      for(const bank of [a.banks.left,a.banks.right]){
        if(![0,1].includes(bank.target)||![bank.occupied,bank.cycle,bank.chair,bank.belt,bank.locked].every(v=>typeof v==='boolean'))return false
      }
      if(![s.access.knee,s.access.door,s.access.rearDoor,s.access.ramp,s.access.banks.left.fraction,s.access.banks.right.fraction]
        .every(f=>Number.isFinite(f)&&f>=0&&f<=1)||s.rack.slots.length!==2||!Array.isArray(s.sign.dark)||
        ![s.sign.current.head,s.sign.current.route,s.sign.current.run,s.cabin.next,s.cabin.run].every(x=>typeof x==='string')||
        ![s.cabin.places,s.cabin.intents,s.cabin.grips,s.rack.notices,s.rack.loose].every(Array.isArray))return false
      if(k.slots.some(Boolean)&&(!k.down||k.broken)||!!k.inside!==a.banks.left.cycle||
        c.places.some(p=>!Array.isArray(p)||!p[0]||! /^(seat-([0-9]|[12][0-9]|30)|stand-[0-8])$/.test(p[1]))||
        new Set(c.places.map(p=>p[1])).size!==c.places.length)return false
      for(const l of [...s.rack.slots,s.rack.inside,...s.rack.loose])if(l){
        if(!l.actor||!l.bike.id||bikes.has(l.bike.id)||![l.bike.kg,l.bike.wheel,l.bike.base,l.bike.tyre,l.bike.bars].every(x=>Number.isFinite(x)&&x>0))return false
        bikes.add(l.bike.id)
      }
      return true
    })
  }catch{return false}
}
