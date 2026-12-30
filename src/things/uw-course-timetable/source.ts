import {key} from '../game-clock/calendar.ts'

export const terms={
  '1265':{year:2026,season:'spring',provisional:false},
  '1269':{year:2026,season:'fall',provisional:false},
  '1271':{year:2027,season:'winter',provisional:false},
  '1275':{year:2027,season:'spring',provisional:true}
} as const
export type Term=keyof typeof terms
export type Season=typeof terms[Term]['season']
export type Site='Waterloo'|'Kitchener'
export type Component='LEC'|'TUT'|'LAB'
export type Pattern={id:string,days:number[],start:number,end:number,first?:string,last?:string,
  clarification?:string,roomLabel?:string,room?:string,placementSource?:string}
export type Section={
  key:string,term:Term,level:string,subject:string,catalogue:string,component:Component,section:string,
  number:string,association:string,related:string[],site:Site,cap:number|null,total:number|null,
  patterns:Pattern[],heldWith:string[],source:string,sourceDate:string,
  equipment?:string,preferredBuilding?:string,sharedTotal?:string,authorized?:string[]
}
export type Row=[string,string,string,string,string,string,string,string,string,number|null,number|null,
  number|null,number|null,[string,string][],string[],boolean,number,'section'|'reserve'|null]
export type Page={url:string,date:string|null,level:string,term:string|null,subject:string|null}
export const ascii=(a:string,b:string)=>a<b?-1:a>b?1:0
export function chooseTerm(year:number,season:Season,available=Object.keys(terms) as Term[]){
  const [term]=available.filter(t=>terms[t].season===season).sort((a,b)=>
    Math.abs(terms[a].year-year)-Math.abs(terms[b].year-year)||
    Number(terms[a].provisional)-Number(terms[b].provisional)||terms[a].year-terms[b].year)
  if(!term)throw Error('No source for '+season)
  return term
}

export function standard(weekday:number){
  const long=weekday===2||weekday===4
  return Array.from({length:long?6:[1,3,5].includes(weekday)?9:0},(_,i)=>{
    const start=510+i*(long?90:60)
    return {start,end:start+(long?80:50)}
  })
}
const days:Record<string,number>={U:0,M:1,T:2,W:3,Th:4,F:5,S:6}
export function parseTime(text:string,year:number){
  const m=/^(\d{1,2}):([0-5]\d)-(\d{1,2}):([0-5]\d)((?:Th|[MTWFSU])+)(?: (\d\d\/\d\d)-(\d\d\/\d\d))?$/.exec(text)
  if(!m||+m[1]>23||+m[3]>23)throw Error('Invalid time '+text)
  const explicit=[+m[1],+m[3]].some(h=>h===0||h>12)
  const minutes=(h:number,n:number)=>explicit?[h*60+n]:[h%12*60+n,h%12*60+720+n]
  const pairs=minutes(+m[1],+m[2]).flatMap(start=>minutes(+m[3],+m[4]).map(end=>({start,end})))
    .filter(({start,end})=>start<end&&(explicit||start>=510&&end<=1310))
    .sort((a,b)=>a.end-a.start-(b.end-b.start)||a.start-b.start)
  if(!pairs.length)throw Error('Needs dated time clarification '+text)
  const mask=m[5].match(/Th|[MTWFSU]/g)!.map(d=>days[d]).sort()
  const range=(s:string)=>year+'-'+s.replace('/','-')
  const bounds=m[6]?{first:range(m[6]),last:range(m[7])}:undefined
  if(bounds&&key(bounds.first)>key(bounds.last))throw Error('Reversed bounds '+text)
  // A printed 08:00 can otherwise be confused with a start before the
  // normal window. Keep the window-based reading provisional for review.
  const flag=!explicit&&pairs[0].start>=1200?{clarification:text}:undefined
  return {...pairs[0],days:mask,...bounds,...flag}
}

export function disposition(row:Row){
  const [,subject,,,kind,location]=row
  if(row[15])return 'cancelled'
  if(!/^(LEC|LAB|TUT) /.test(kind))return /^(RDG|PRJ|ESS) /.test(kind)?'independent':'other component'
  if(/ (ONLINE|WLUOC)$/.test(location))return 'remote'
  const site=/^(UW|BLND) U$| (G|R|J|UTD)$/.test(location)?'Waterloo':
    subject==='PHARM'&&/ KITCHENER$/.test(location)?'Kitchener':null
  if(!site)return 'other site'
  if(!row[13].some(([s])=>s.includes(':')))return 'unscheduled'
  return site
}

export function fromRows(term:Term,rows:Row[],pages:Page[]){
  const sources=new Map(pages.filter(p=>p.term===term).map(p=>[p.level+'/'+p.subject,p]))
  const result:Section[]=[]
  for(const row of rows){
    const site=disposition(row)
    if(site!=='Waterloo'&&site!=='Kitchener')continue
    const [level,subject,catalogue,number,kind,,association,rel1,rel2,cap,total,,,cells,heldWith]=row
    const page=sources.get(level+'/'+subject)
    if(!page?.date)throw Error('Missing page '+term+' '+subject)
    const [component,section]=kind.split(' ') as [Component,string]
    const patterns:Pattern[]=[]
    for(const [i,[text,label]] of cells.entries()){
      if(!text||/^\d\d\/\d\d-\d\d\/\d\d$/.test(text))continue
      patterns.push({...parseTime(text,terms[term].year),id:String(i),roomLabel:label||undefined})
    }
    result.push({key:[term,level,subject,catalogue,component,section,number].join('/'),
      term,level,subject,catalogue,component,section,number,association,related:[rel1,rel2],site,
      cap,total,patterns,heldWith,source:page.url,sourceDate:page.date})
  }
  return result
}
