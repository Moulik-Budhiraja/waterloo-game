import {iso,key} from '../game-clock/calendar.ts'
import {closure,local,order,resources,slot,type Kind,type Slot} from './edition.ts'
import {from,listing,posted,source,until} from './listing.ts'
const first=key(from),last=key(until)
// Chosen demand caps for posted sessions, pending each venue's own inventory.
export const places:Record<string,number>={basketball:20,volleyball:18,badminton:16,pickleball:16,futsal:20,soccer:24,lanes:24,swim:36,'family-swim':36,
 skate:60,pickup:22,'beach-volleyball':12,studio:20,climbing:12,esports:12,fitness:80}
type Entry={ground:string,kind:Kind,sport:string,restriction?:string,part:number,start:number,end:number,weeks:number[]}
let entries:Entry[]|undefined
function decode(){
 const rows:Entry[]=[]
 for(const [ground,kinds] of Object.entries(listing))for(const [name,times] of Object.entries(kinds)){
  const [kind,named,limit,part]=name.split('/'),sport=named||'league'
  // The wall needs its own entitlement as well as any targeted session's.
  const restriction=[ground==='pac-climbing'&&kind==='drop-in'?'climbing':'',limit].filter(Boolean).join(' ')||undefined
  for(const [start,end,when] of times){
   const weeks=Array<number>(7).fill(0)
   for(const group of when.split(' ')){
    const [days,mask]=group.split(':')
    for(const d of days)weeks[+d]=parseInt(mask,36)
   }
   rows.push({ground,kind:kind as Kind,sport,restriction,part:+(part||0),start,end,weeks})
  }
 }
 return rows
}
export const covered=(date:string)=>date>=from&&date<=until
export const complete=(g:string,date:string)=>covered(date)&&(date<=(posted[g.startsWith('pac-badminton')?'pac-small':g]??'')||g==='cif-studio')
const days=new Map<number,readonly Slot[]>()
export function published(date:string):readonly Slot[]{
 const k=key(date),week=2**Math.floor((k-first)/7),day=(k-first)%7
 if(k<first||k>last)return []
 const known=days.get(k)
 if(known)return known
 const rows:Slot[]=[]
 for(const e of entries??=decode()){
  if(Math.floor(e.weeks[day]/week)%2===0)continue
  const {ground:g,kind,sport,restriction,part,start,end}=e
  // Doubles badminton fills the small gym as four independent courts.
  for(const ground of g==='pac-small'&&kind==='drop-in'&&sport==='badminton'?resources(g):[g]){
   const id=[date,ground,...kind==='drop-in'?[]:[kind],sport,start,...restriction?[restriction]:[],...part?['abc'.split('').filter((_,i)=>part>>i&1).join('')]:[]].join('/')
   const row=slot(id,date,ground,sport,kind,local(date,start),local(date,end),kind==='drop-in'?ground===g?places[sport]:4:0,source)
   if(part){
    row.resources=row.resources.filter((_,i)=>part>>i&1)
    if(kind==='drop-in')row.capacity=Math.floor(row.capacity*row.resources.length/3)
   }
   row.restriction=restriction
   row.block=kind==='league'||kind==='practice'||kind==='service'
   if(row.end>row.start&&!closure(ground,date))rows.push(row)
  }
 }
 days.set(k,rows.sort(order))
 return rows
}
export const term=(from:string,until:string)=>Array.from({length:Math.max(0,key(until)-key(from)+1)},(_,i)=>published(iso(key(from)+i))).flat()
