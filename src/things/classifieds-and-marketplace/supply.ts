import {itemId,type Inventory,type Definition} from '../inventory-and-ownership/index.ts'
import {boundary,iso} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {day,good,type Kind,type Source} from './market.ts'
const stock:Partial<Record<Kind,Definition>>={
  book:{kind:'book',size:[240,180,35],mass:800,hands:1,condition:'Bent cover'},
  furniture:{kind:'folding stool',size:[450,300,100],mass:2000,hands:1,condition:'Used'},
  bike:{kind:'folded bike',size:[900,650,400],mass:12000,hands:2,condition:'Working brakes'}
}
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
  const id='classifieds/'+author+'/'+kind,storage='closet/'+author
  const subject=good(kind)?itemId(id,kind):id
  if(stock[kind]&&!inv.get(subject))inv.register(id,1,{units:[{key:kind,def:stock[kind]!,owner:author,place:{anchor:storage,offsite:true}}]})
  return {id,subject,storage,author,kind,title,description,price,area:'University of Waterloo',city:'Waterloo',active:true,inferred:true,
    revision:1,until:t+30*day,facts:kind==='pet'?{marks:'White paws',observed:t}:kind==='sublet'?{start:next(0),end:next(1)}:
      kind==='roommate'?{occupied:true,vacancy:true,start:next(0)}:kind==='job'?{start:boundary(iso(dayKey+1),720),end:boundary(iso(dayKey+1),960),duration:60}:{}}
}
