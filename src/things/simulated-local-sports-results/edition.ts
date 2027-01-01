import data from '../../../public/assets/things/simulated-local-sports-results/edition.json' with {type:'json'}
import {freeze,boundary,iso,key} from '../game-clock/calendar.ts'
import {onWeekday} from '../events-calendar/programmes.ts'
import {seasonOf} from '../sports-rules/fixtures.ts'

export type Fixture=Readonly<{
  id:string,row:string,aliases:readonly string[],competition:string,season:number,stage:string,sport:string,
  rules:string,home:string,away:string,names:readonly string[],venue:string,neutral:boolean,counts:boolean,
  date:string,start:number,minute:number,scheduled:number,inferred:boolean,leg:number,status:string,number?:number
  /** Why it was moved, delayed or called off. */
  reason?:string
  /** The playoff pairing it belongs to. Not every game of one has to be played. */
  series?:Readonly<{slot:number,round:number,game:number,best:number}>
}>
export const edition=freeze(data as {version:number,coverage:Record<string,unknown>,games:Fixture[],priors:Record<string,number>,fingerprint:string})
export const order=(a:Fixture,b:Fixture)=>a.start-b.start||(a.id<b.id?-1:1)
export const league=(f:Fixture)=>[f.competition,f.sport,f.season].join('/')
export const category=(f:Fixture)=>f.sport.startsWith('womens-')||f.sport==='softball'||f.sport==='field-hockey'?'women':
  f.sport==='swimming'||f.sport==='squash'?'open':'men'
export const matchId=(f:Fixture)=>f.competition==='oua'&&/^(warriors|laurier)-/.test(f.row)?f.row.split('@')[0]+'/'+f.date:f.id
export type Filter=Partial<Pick<Fixture,'sport'|'venue'|'competition'|'season'|'stage'>&{team:string,category:string}>
export const matches=(f:Fixture,q:Filter)=>Object.entries(q).every(([k,v])=>v===undefined||
  (k==='team'?[f.home,f.away].includes(String(v)):k==='category'?category(f)===v:f[k as keyof Fixture]===v))
export function validate(rows:readonly Fixture[]){
  const ids=new Set<string>()
  let last=0
  for(const f of rows){
    if(!f.id||f.start<last||!Number.isSafeInteger(f.start)||!f.home||!f.away||f.home===f.away||
      !f.rules||!f.venue||f.names.length!==2||!f.id.startsWith(league(f)+'/'+f.stage+'/'))throw Error('Invalid fixture '+f.id)
    for(const id of new Set([f.id,f.row,...f.aliases])){
      if(ids.has(id))throw Error('Duplicate fixture '+id)
      ids.add(id)
    }
    last=f.start
  }
}
export async function verify(candidate:typeof edition){
  if(candidate.version!==1)throw Error('Unknown edition')
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify({games:candidate.games,priors:candidate.priors})))
  if([...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')!==candidate.fingerprint)throw Error('Edition checksum')
  validate(candidate.games)
  for(const [id,n] of Object.entries(candidate.coverage.competitions as Record<string,number>)){
    if(candidate.games.filter(f=>f.competition+'/'+f.season===id).length!==n)throw Error('Incomplete '+id)
  }
  return candidate
}

// Only repeat an earlier draw. A leg occupies its own slot on the same date.
export function project(rows:readonly Fixture[],season:number){
  const out:Fixture[]=[],used=new Set<string>()
  for(const f of rows){
    if(season<=f.season||f.status!=='scheduled')continue
    const year=Number(f.date.slice(0,4))+season-f.season
    let date=onWeekday(f.date,year)
    const keys=()=>[f.home,f.away].map(t=>[date,f.competition,f.sport,t,f.leg].join('/'))
    const valid=()=>f.competition==='oua'?seasonOf(date)===season:date.startsWith(String(year))
    while(valid()&&keys().some(k=>used.has(k)))date=iso(key(date)+1)
    const pending=!valid()
    if(pending)date=onWeekday(f.date,year)
    else keys().forEach(k=>used.add(k))
    const id=f.id.replace('/'+f.season+'/','/'+season+'/'),start=boundary(date,f.minute)
    const aliases=f.aliases.filter(a=>a.includes(f.date)).map(a=>a.replace(f.date,date))
    out.push({...f,id,season,row:f.row+'@'+season,aliases,date,start,scheduled:start,inferred:true,status:pending?'unconfirmed':'provisional'})
  }
  return out.sort(order)
}

// Project each competition independently. The earlier school cards from
// archived sports are templates only where no later edition was published.
export function through(last:number){
  const years=new Map<string,number>(),out=[...edition.games]
  const competition=(f:Fixture)=>f.competition+'/'+f.sport
  for(const f of edition.games)years.set(competition(f),Math.max(years.get(competition(f))??0,f.season))
  const latest=edition.games.filter(g=>g.season===years.get(competition(g)))
  for(let season=2026;season<=last;season++)out.push(...project(latest,season))
  return freeze(out.sort(order))
}

/** A replacement cannot evict the usable index on a failed read or on
 * completing after disposal. Capture a generation before starting I/O. */
export function stageEdition(){
  let generation=0,current:typeof edition|undefined
  return {
    current:()=>current,
    async load(read:()=>Promise<typeof edition>){
      const ticket=++generation
      try{
        const candidate=await verify(await read())
        if(ticket!==generation)return false
        current=freeze(candidate)
        return true
      }catch(error){
        if(!current&&ticket===generation)throw error
        return false
      }
    },
    stop(){generation++}
  }
}
