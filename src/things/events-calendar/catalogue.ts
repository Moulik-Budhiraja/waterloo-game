import {location} from './places.ts'
import {programmes} from './programmes.ts'
import {boundary,freeze,integer,iso,key,max,min} from '../game-clock/calendar.ts'

export const cruising='event-cruising-on-king',canada='event-canada-day',market='activity-kitchener-market'
const k='https://www.kitchener.ca/',m='https://www.kitchenermarket.ca/'
const holiday=m+'rentals-events/mid-week-holiday-farmers-market/'
const sources={
  king:k+'news/posts/vintage-cars-and-classic-tunes-to-take-over-downtown-kitchener-for-cruising-on-king/',
  hilltop:'https://www.waterloo.ca/arts-culture-and-events/city-events/july-1-community-picnic/',
  'city-hall':k+'arts-culture-and-events/events/canada-day/',
  market:m+'shop-eat/saturday-farmers-market/'
}
type Site=keyof typeof sources
export type Change={id:string,expected:number,reason:string,source:string}&(
  {action:'cancel'|'reinstate'}|{action:'move',date:string,start:number,end:number})
export function hours(date:string,start:number,end:number,lead:number,cleanup:number){
  integer(start,0,1439);integer(end,start+1,2880)
  const open=boundary(date,start),last=key(date)+Math.floor(end/1440)
  const close=last>key('9999-12-31')?max:boundary(iso(last),end%1440)
  if(close<=open)throw RangeError('Collapsed public interval '+date)
  return {date,start,end,open,close,setup:Math.max(min,open-lead*60000),release:Math.min(max,close+cleanup*60000)}
}
function session(original:string,site:Site,start:number,end:number,slot='main'){
  const trading=site==='market',street=site==='king',park=site==='hilltop'
  const series=trading?market:street?cruising:canada
  const prefix=[series,original,site].join('.'),id=prefix+'.'+slot
  const outdoor=trading&&original>='2026-07-12'
  const special=slot==='holiday'
  const lead=trading?90:180,cleanup=trading?60:90
  const time=hours(original,start,end,lead,cleanup)
  const visits=site==='city-hall'?20000:null
  const inventory:Record<string,number>=trading?{stall:12,waste:2}:
    {stage:1,speakerStack:2,stall:10,waste:4,barrier:street?4:park?2:0,display:street?100:0}
  const children=trading?['trading']:street?['stage','food','vehicle-display']:
    park?['picnic','art-market','drones']:['concert','children','pyrotechnics']
  return freeze({id,parent:prefix+'.parent',series,original,site,slot,...time,lead,cleanup,
    revision:1,cancelled:null as null|{instant:number,reason:string},
    city:park?'Waterloo':'Kitchener',public:true,category:trading?'market':street?'street':'festival',
    name:trading?'Kitchener Market':street?'Cruising on King':park?'July 1 Community Picnic':'Canada Day in Kitchener',
    aliases:park?['Canada Day']:trading?['Saturday Farmers Market']:[],
    address:trading?'300 King Street East':street?'King Street':park?'Waterloo Park, Hilltop Picnic Area':'200 King Street West',
    entrance:trading?outdoor?'Outdoor market':'Market hall':street?'Frederick Street':park?'Hilltop':'Carl Zehr Square',
    level:'ground',route:street?['Frederick','King','Water']:[],accessibility:'unpublished',
    links:street?['king-frederick-water','king-water-frederick']:park?['westmount-general-vehicles']:[],
    source:special?holiday:sources[site],retrieved:'2026-12-19',effective:original,
    ...(outdoor?{closureSource:k+'19684',alternate:m+'about-the-market'}:{}),
    status:original.startsWith('2026')||original==='2027-01-02'?'confirmed':'estimated',
    admission:'free',cost:0,priceCADCents:[0,0],capacity:null,visits,visitsLowerBound:visits!==null,
    observedPeak:null,peak:visits?Math.ceil(visits/4):trading?400:2000,workers:trading?8:12,inventory,
    evidence:'events-calendar profiles, activity brief for display permits and Kitchener hours',
    cancellation:trading&&!outdoor?'operator':'storm or operator',
    children:children.map(key=>({id:prefix+'.'+key,parent:id,key})),
    finale:park?'drones':site==='city-hall'?'pyrotechnics':null})
}
type Base=ReturnType<typeof session>
export type Session=Omit<Base,'site'|'capacity'|'cost'|'priceCADCents'|'observedPeak'> & {
  site:string,capacity:number|null,cost:number|null,priceCADCents:number[]|null,observedPeak:number|null,
  cues?:{minute:number,key:string}[],seats?:number,fixtureId?:string,parcel?:ReturnType<typeof location>
}
// Save validation and isolated replays share only frozen source records.
const editions=new Map<number,Session[]>()
export function edition(year:number){
  const prior=editions.get(year)
  if(prior)return prior
  integer(year,2000,9999)
  const first=key(year+'-01-01'),june=key(year+'-06-01')
  const weekday=(day:number,target:number)=>day+(target+7-(day+4)%7)%7
  const rows:Session[]=[session(iso(weekday(june,5)+21),'king',1050,1290),
    session(year+'-07-01','hilltop',960,1320),session(year+'-07-01','city-hall',720,1380)]
  for(let d=weekday(first,6);d<=key(year+'-12-31');d+=7){
    const date=iso(d)
    if(date!=='2026-12-26')rows.push(session(date,'market',420,840))
  }
  if(year===2026)rows.push(session('2026-12-23','market',600,1080,'holiday'))
  rows.push(...programmes(year))
  for(const [i,r] of rows.entries())rows[i]={...r,parcel:location(r.site,r.date),
    evidence:r.evidence+'; offscreen entrance and level inferred from site, '+(location(r.site,r.date)?'landmark parcel':'unverified placement')}
  if(editions.size>=8)editions.delete(editions.keys().next().value!)
  editions.set(year,freeze(rows))
  return rows
}
export function amend(row:Session,c:Change,instant:number):Session{
  if(!row||typeof c.source!=='string'||typeof c.reason!=='string'||row.id!==c.id||row.revision!==c.expected||!c.reason?.trim()||new URL(c.source).protocol!=='https:')
    throw TypeError('Invalid calendar revision')
  if(row.cancelled?(c.action!=='reinstate'):!['move','cancel'].includes(c.action))throw Error('Invalid cancellation state')
  const time=c.action==='move'?hours(c.date,c.start,c.end,row.lead,row.cleanup):row
  return freeze({...row,...time,revision:row.revision+1,source:c.source,status:'confirmed',
    cancelled:c.action==='cancel'?{instant,reason:c.reason}:null})
}
