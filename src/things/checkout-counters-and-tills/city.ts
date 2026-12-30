import type {ActionPoint} from '../../actions.ts'
import type {Room} from '../../room.ts'

export type City='Waterloo'|'Kitchener'
type Point={x:number,z:number,product:string}
type Source={city:City,building:number,unit:string,level:number,date:string,
  registers:readonly (readonly number[])[],points:readonly Point[]}
export const consumers={
  'supermarket-and-grocer-interiors':['belt','queue','weight','bag','attendant'],
  'pharmacy-interiors':['retail','consultation'],
  'clothing-and-shoe-store-interiors':['garment','tag'],
  'liquor-beer-and-cannabis-stores':['eligibility'],
  'department-store-interiors':['department','branch'],
  'job-server':['portable']
} as const

// A spatial match is a display link only. Never infer a merchant, a stock
// entitlement or permission to take payment from a neighbouring counter.
function pointId(p:Point){return [p.x.toFixed(5),p.z.toFixed(5),p.product].join('/')}
export function survey(s:Source){
  const prefix=JSON.stringify([s.city,s.building,s.unit,s.level])
  const points=s.points.map(p=>({...p,id:prefix+'/'+pointId(p)}))
  const rows=s.registers.map(([x,y,z,yaw],index)=>{
    const lane=index+1,short=s.building===555850424&&s.level===1&&lane<=3
    const long=s.building===225058918&&s.level===1&&lane<=9
    const model=short?'short':long?lane%3===2?'conversion':'long':'desk'
    const forward=short ? .533 : long ? .841 : .717
    const along=short ? .017 : long ? -.301 : 0
    const u=x+Math.sin(yaw)*forward+Math.cos(yaw)*along
    const v=z+Math.cos(yaw)*forward-Math.sin(yaw)*along
    // A desk can serve a single authored action in its front strip.
    // Do not choose the closest when two services share that strip.
    const links=points.filter(p=>{
      if(model!=='desk')return Math.hypot(p.x-u,p.z-v)<.001
      const across=(p.x-x)*Math.cos(yaw)-(p.z-z)*Math.sin(yaw)
      const depth=(p.z-z)*Math.cos(yaw)+(p.x-x)*Math.sin(yaw)
      return Math.abs(across)<=.45&&depth>=.15&&depth<=1.20
    })
    const point=model!=='conversion'&&links.length===1?links[0].id:undefined
    return Object.freeze({key:prefix+'/register/'+lane,city:s.city,lane,model,x,y,z,yaw,
      source:'authored room',date:s.date,locked:'pose and approach',inferred:model==='conversion'?'self service':'equipment',
      point,disposition:point?'linked':!points.length?'nontrading':'unavailable'})
  })
  return rows.map(row=>row.point&&rows.some(other=>other!==row&&other.point===row.point)?
    Object.freeze({...row,point:undefined,disposition:'ambiguous'}):row)
}
type Station=ReturnType<typeof survey>[number]
const purchases=new WeakMap<ActionPoint,(price:number)=>void>()
export function paid(point:ActionPoint,price:number){
  // The transaction has committed. A lost presentation must never cause
  // the action owner to treat that successful handoff as a refusal.
  try{purchases.get(point)?.(price)}catch(error){console.warn(error)}
}
export function directory(){
  const records=new Map<string,Station>()
  const listeners=new Set<(row:Station,active:boolean)=>void>()
  function publish(row:Station,active:boolean){
    for(const listener of listeners)try{listener(row,active)}catch(error){console.warn(error)}
  }
  return {
    audit:(city:City)=>[...records.values()].filter(r=>r.city===city).sort((a,b)=>a.key.localeCompare(b.key)),
    station:(key:string)=>records.get(key),
    subscribe(fn:(row:Station,active:boolean)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    bindRoom(room:Room,display:(lane:number,price:number)=>void,
      link?:(row:Station,point:ActionPoint)=>void){
      const registers=room.items.entries.get('register')
      if(!registers?.length)return
      const actions=[...new Set([...room.activity.points.cells.values()].flat())].filter(q=>q.product)
      const points=actions.map(q=>{
        const [x,z]=room.toRoom([q.x,q.z])
        return {x,z,product:q.product!}
      })
      const source:Source={city:'Waterloo',building:room.l.b.id,unit:'room',level:room.level,date:'2026-12-13',
        registers:registers.map(({elements:m})=>[m[12],m[13],m[14],Math.atan2(m[8],m[10])]),points}
      const rows=survey(source)
      for(const row of rows){
        records.set(row.key,row)
        publish(row,true)
        if(!row.point)continue
        const i=points.findIndex(p=>row.point!.endsWith('/'+pointId(p)))
        if(i>=0){
          link?.(row,actions[i])
          purchases.set(actions[i],price=>display(row.lane,price))
        }
      }
      room.cleanup.push(()=>{
        for(const q of actions)purchases.delete(q)
        for(const row of rows)if(records.get(row.key)===row){records.delete(row.key);publish(row,false)}
      })
    }
  }
}
