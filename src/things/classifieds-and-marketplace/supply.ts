import {itemId,type Inventory,type Definition} from '../inventory-and-ownership/index.ts'
import {boundary,iso} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {seed,type Residents} from '../resident-model/index.ts'
import {day,eligible,good,type Kind,type Round,type Source} from './market.ts'
export const stock:Partial<Record<Kind,Definition>>={
  book:{kind:'book',size:[240,180,35],mass:800,hands:1,condition:'Bent cover'},
  furniture:{kind:'folding stool',size:[450,300,100],mass:2000,hands:1,condition:'Used'},
  bike:{kind:'folded bike',size:[900,650,400],mass:12000,hands:2,condition:'Working brakes'}
}
const sourceId=(author:string,kind:Kind)=>'classifieds/'+author+'/'+kind
export function example(inv:Inventory,clock:GameClock,t:number,kind:Kind,author:string):Source{
  const {year,month,dayKey,dayOfYear}=clock.at(t)
  const next=(n:number)=>boundary(new Date(Date.UTC(year,month+n,1)).toISOString().slice(0,10),0)
  const animal=dayOfYear%2?'dog':'cat'
  const [title,description,price]=({
    book:['Course book','Bent cover, clean pages. Pickup on campus.',30],
    furniture:['Folding stool','Used. Collect on campus before move-out.',20],
    bike:['Folding bike','Working brakes, scuffed paint. Campus pickup.',100],
    sublet:['One month sublet','Furnished room for the coming month.',800],
    roommate:['Roommate wanted','One place in a shared home next month.',700],
    pet:['Missing '+animal,'Brown coat and white paws. Last seen by Dana Porter Library.',0],
    job:['Carry boxes','Help with a move for one hour tomorrow, noon to 4 pm.',25]
  } as const)[kind]
  const id=sourceId(author,kind),storage='closet/'+author
  const subject=good(kind)?itemId(id,kind):id
  if(stock[kind]&&!inv.get(subject))inv.register(id,1,{units:[{key:kind,def:stock[kind]!,owner:author,place:{anchor:storage,offsite:true}}]})
  return {id,subject,storage,author,kind,title,description,price,area:'University of Waterloo',city:'Waterloo',active:true,inferred:true,
    revision:1,until:t+30*day,facts:kind==='pet'?{marks:'White paws',observed:t}:kind==='sublet'?{start:next(0),end:next(1)}:
      kind==='roommate'?{occupied:true,vacancy:true,start:next(0)}:kind==='job'?{start:boundary(iso(dayKey+1),720),end:boundary(iso(dayKey+1),960),duration:60}:{}}
}
// Nora and Bea have their own story with the player next door.
const neighbours=['p0003','p0004']
// The inventory keeps every item it has ever seen. With this many unsold ones of
// a kind, their owners advertise again before anyone finds another.
const unsold=4
/** Which resident places the next ad. The day decides the order, so a skipped morning gives what a played one would. */
export function supply(inv:Inventory,clock:GameClock,people:Pick<Residents,'get'|'walletOwners'>,available:(a:string)=>boolean):Round['next']{
  return (kind,t,free)=>{
    const {date}=clock.at(t),unit=(a:string)=>inv.get(itemId(sourceId(a,kind),kind))
    const town=people.walletOwners().filter(a=>/^p\d+$/.test(a)&&!neighbours.includes(a))
    const kept=good(kind)?town.filter(a=>unit(a)?.owner===a):[]
    const rows=(kept.length<unsold?town.filter(a=>!unit(a)||unit(a)!.owner===a):kept).map(a=>({a,n:seed(JSON.stringify([date,'Waterloo',kind,a,sourceId(a,kind)]))}))
    for(const {a} of rows.sort((x,y)=>x.n-y.n||(x.a<y.a?-1:1))){
      if(!free(a,sourceId(a,kind))||(people.get(a)?.age??0)<18||!available(a))continue
      const s=example(inv,clock,t,kind,a)
      if(eligible(s,inv,t))return s
    }
  }
}
