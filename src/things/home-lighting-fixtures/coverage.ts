import {random} from '../../geo.ts'
import type {Vec} from '../furniture-asset-contract/index.ts'
import type {Style} from './stock.ts'

type City='Waterloo'|'Kitchener'
type Zone={id:string,kind:string,table?:boolean,island?:boolean,package?:boolean}
type Task={id:string,person:string,kind:'study'|'bedside'|'reader',supplied?:boolean}
export type RoomPlan={
  city:City,unit:string,room:string,seed:number,installation:number,household?:string,
  zones:Zone[],tasks:Task[],student?:boolean,hooks?:boolean,complete?:boolean,
  existing:ReadonlyMap<string,string>,fit?:(slot:string,style:Style,count:number)=>boolean
}
type Choice={key:string,slot:string,status:'existing'|'placed'|'rejected'|'awaiting provider',
  equipment?:string,style?:Style,count?:number,kelvin?:number,reason?:string}

// The caller owns the clear service rectangle. Index along its long side first.
export function grid([x,y,z]:Vec,width:number,depth:number,count:4|10):Vec[]{
  if(![x,y,z,width,depth].every(Number.isFinite)||width<=0||depth<=0)throw Error('Invalid service rectangle')
  const cols=count===10&&width>=depth?5:2,rows=count/cols
  return Array.from({length:count},(_,i)=>[x+width*(i%cols+.5)/cols,y,z+depth*(Math.floor(i/cols)+.5)/rows])
}
export function boardClear(footX:number,boardX:number,top=1150,desk=740){
  return Math.abs(footX-boardX)>=350+90||top-25>=desk+410||top<=desk+320
}
export function chinaClear(distance:number,radius:432|632){return distance>=radius+140}

export function select(r:RoomPlan,force?:(slot:string,purpose:string)=>number){
  const rows=new Map<string,Choice>()
  const key=(slot:string)=>JSON.stringify([r.city,r.unit,slot==='package/main'?null:r.room,slot])
  function draw(slot:string,purpose:string,person?:string){
    const tuple=[r.seed,1,person?r.household:[r.city,r.unit,r.installation],person,slot.split('/')[0],slot,purpose]
    let hash=r.seed|0
    for(const c of JSON.stringify(tuple))hash=Math.imul(hash^c.charCodeAt(0),16777619)
    const n=force?force(slot,purpose):random(hash)()
    if(!(n>=0&&n<1))throw Error('Invalid draw')
    return n
  }
  for(const [slot,equipment] of r.existing)rows.set(slot,{key:key(slot),slot,status:'existing',equipment})
  function offer(slot:string,options:Style[],count=1,person?:string,reader=false){
    if(rows.has(slot)||r.complete)return
    const base={key:key(slot),slot}
    for(const [i,style] of options.entries()){
      if(i&&style===options[0]&&count===1)continue
      const n=i===0?count:1
      if(!r.fit?.(slot,style,n))continue
      const warm=['dome','chandelier','pendant','string'].includes(style)?.75:.25
      rows.set(slot,{...base,status:'placed',style,count:n,kelvin:reader?2700:draw(slot,'warm',person)<warm?3000:4000})
      return
    }
    rows.set(slot,{...base,status:r.fit?'rejected':'awaiting provider',reason:r.fit?'no approved fit':'layout'})
  }
  if(!r.complete){
    for(const z of r.zones){
      const slot='general/'+z.id,n=draw(slot,'choice')
      if(z.package)offer('package/main',['pot'],10)
      else if(z.kind==='wet')offer(slot,['pot'])
      else{
        const cut=z.kind==='kitchen'?.5:z.kind==='living'?.25:0
        const first=z.kind==='dining'&&z.table?(n<.5?'chandelier':'pendant'):
          n<cut?'pot':cut&&n<cut+.25?'track':'dome'
        offer(slot,[first,'dome','pot'],first==='pot'?4:1)
      }
      if(z.island)offer('island/'+z.id,['pendant'])
    }
    for(const t of [...r.tasks].sort((a,b)=>Number(!!b.supplied)-Number(!!a.supplied)||a.kind.localeCompare(b.kind)||a.person.localeCompare(b.person))){
      if(!t.supplied&&!r.household)continue
      offer('task/'+t.id,t.kind==='reader'?['floor']:['desk','clip'],1,t.supplied?undefined:t.person,t.kind!=='study')
    }
    if(r.student&&r.household&&r.hooks&&draw('decoration','string',r.household)<.25)
      offer('decoration',['string'],1,r.household)
  }
  return Object.freeze([...rows.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(row=>Object.freeze(row)))
}
export function census(city:City,units:Iterable<string>,rooms:Iterable<RoomPlan>){
  const pending=new Set(units),rows=new Map<string,Readonly<Choice>>()
  const assigned=new Map<string,string>()
  for(const room of rooms){
    if(room.city!==city)continue
    pending.delete(room.unit)
    for(const row of select(room)){
      if(rows.has(row.key)&&JSON.stringify(rows.get(row.key))!==JSON.stringify(row))throw Error('Conflicting assignment '+row.key)
      if(row.equipment){
        const owner=assigned.get(row.equipment)
        if(owner&&owner!==row.key)throw Error('Duplicate equipment '+row.equipment)
        assigned.set(row.equipment,row.key)
      }
      rows.set(row.key,row)
    }
  }
  for(const unit of pending){
    const key=JSON.stringify([city,unit])
    rows.set(key,Object.freeze({key,slot:'',status:'awaiting provider',reason:'room inventory'}))
  }
  return Object.freeze([...rows.values()].sort((a,b)=>a.key.localeCompare(b.key)))
}
