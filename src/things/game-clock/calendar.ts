export const min=946702800000,max=253402318799999,day=86400000,version='uw-2026-12-19'
export function integer(n:number,lo=min,hi=max){
  if(!Number.isSafeInteger(n)||n<lo||n>hi)throw RangeError('Out of range: '+n)
  return n
}
export function freeze<T>(value:T):T{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const field of Object.values(value))freeze(field)
    Object.freeze(value)
  }
  return value
}
export const iso=(key:number)=>new Date(key*day).toISOString().slice(0,10)
export function key(date:string){
  const n=Date.parse(date+'T00:00:00Z')/day
  if(typeof date!=='string'||!Number.isInteger(n)||date<'2000-01-01'||date>'9999-12-31'||iso(n)!==date)throw RangeError('Invalid date '+date)
  return n
}
const zone=new Intl.DateTimeFormat('en',{timeZone:'America/Toronto',timeZoneName:'longOffset'})
export function offset(t:number){
  const name=zone.formatToParts(t).find(p=>p.type==='timeZoneName')!.value
  return Number(name.slice(3,6))*60
}
// Toronto's date, year first. Saves compare it, so it must not follow the
// order a browser writes dates in, which has changed between versions.
export const civil=(t:number)=>iso(Math.floor((t+offset(t)*60000)/day))
export function resolve(date:string,minute:number,second=0,millisecond=0,east?:number){
  const base=key(date)*day
  const wall=base+integer(minute,0,1439)*60000+integer(second,0,59)*1000+integer(millisecond,0,999)
  const result=[...new Set([offset(base),offset(base+2*day)])].map(o=>wall-o*60000)
    .filter(t=>offset(t)===(wall-t)/60000).sort((a,b)=>a-b)
  if(east===undefined)return result
  const match=result.filter(t=>offset(t)===east)
  if(!match.length)throw RangeError('Offset mismatch')
  return match
}
// Service windows share Toronto labels. Cache the resolved instant,
// never the caller's mutable list of fold candidates.
// A long wait asks each schedule in turn for the same run of dates, so a
// cache shorter than the run would drop every date just before its next use.
const boundaries=new Map<string,Map<number,number>>()
export function boundary(date:string,minute:number){
  let times=boundaries.get(date)
  const prior=times?.get(minute)
  if(prior!==undefined)return prior
  const matches=resolve(date,minute)
  // Toronto's missing hour ends at 03:00.
  const instant=matches[0]??resolve(date,180)[0]
  if(!times){
    if(boundaries.size===512)boundaries.delete(boundaries.keys().next().value!)
    boundaries.set(date,times=new Map())
  }
  times.set(minute,instant)
  return instant
}
export function serviceInstant(date:string,seconds:number){
  return integer(boundary(date,720)+(integer(seconds,0,Number.MAX_SAFE_INTEGER)-43200)*1000)
}
export const weekday=(k:number)=>(k+4)%7
const monday=(k:number)=>k+(8-weekday(k))%7
function easter(y:number){
  const f=Math.floor,a=y%19,b=f(y/100),c=y%100
  const h=(19*a+b-f(b/4)-f((b-f((b+8)/25)+1)/3)+15)%30
  const l=(32+2*(b%4)+2*f(c/4)-h-c%4)%7
  const n=h+l-7*f((a+11*h+22*l)/451)+114
  return Date.UTC(y,f(n/31)-1,n%31+1)/day
}
// Class, reading and exam endpoints, followed by replacement weekdays and closures.
type Term=[number,number,number,number,number,number,Record<number,number>,number[]]
const published:Record<number,Term>={
  20260:[105,406,214,222,409,424,{406:5},[]],
  20261:[511,805,0,0,807,820,{804:1,805:3},[]],
  20262:[909,1208,1010,1018,1210,1223,{},[]],
  20270:[111,412,213,221,415,430,{412:5},[]],
  20271:[510,805,0,0,809,821,{803:1,804:5,805:4},[702]],
  20272:[908,1207,1009,1017,1209,1223,{},[]],
  20280:[110,407,219,227,412,429,{},[]],
  20281:[508,801,0,0,804,819,{731:1,801:1},[703]]
}
export type Addition={date:string,calendarId?:string,holiday?:string,observance?:string,closed?:boolean,teachingWeekday?:number,source?:string}
function yearData(y:number){
  const d=(md:number)=>Date.UTC(y,Math.floor(md/100)-1,md%100)/day
  const family=monday(d(215)),thanks=monday(d(1008)),labour=monday(d(901)),civic=monday(d(801))
  const holidays=new Map<number,string>([[d(101),"New Year's Day"],[family,'Family Day'],[easter(y)-2,'Good Friday'],
    [monday(d(518)),'Victoria Day'],[d(701)+Number(!weekday(d(701))),'Canada Day'],[labour,'Labour Day'],
    [thanks,'Thanksgiving'],[d(1225),'Christmas Day'],[d(1226),'Boxing Day']])
  const closed=(k:number)=>holidays.has(k)||k===civic
  const terms=[0,1,2].map(i=>{
    const id=y*10+i,record=published[id]
    if(record){
      const [a,b,r,s,e,f,makeup,extra]=record
      if(!(a<=b&&b<e&&e<=f&&(!r||a<=r&&r<=s&&s<=b)))throw Error('Invalid term '+id)
      return {start:d(a),end:d(b),read:r?d(r):0,last:s?d(s):0,exam:d(e),final:d(f),makeup,extra,
        source:id>=20272?'provisional':'registrar',sourceDate:id>=20272?'2026-11-23':id>=20262?'2025-09-22':'2024-11-19'}
    }
    const start=[monday(d(105)),monday(d(505)),labour+2][i]
    const holiday=[family,-10,thanks][i],read=holiday-2,last=holiday+6
    let cursor=start-1
    function count(n:number,exam=false){
      while(n){
        const k=++cursor
        if(weekday(k)&&(exam||weekday(k)!==6)&&!closed(k)&&(k<read||k>last))n--
      }
      return cursor
    }
    const end=count(60)
    count(2)
    const exam=count(1,true),final=count(i===1?11:13,true)
    return {start,end,read,last,exam,final,makeup:{} as Record<number,number>,extra:[] as number[],source:'estimated',sourceDate:version.slice(3)}
  })
  return {terms,holidays,civic}
}
export function calendarBook(){
  const years=new Map<number,ReturnType<typeof yearData>>()
  const additions=new Map<string,Addition[]>()
  function record(dayKey:number,calendarId='uw'){
    const date=iso(dayKey),dt=new Date(dayKey*day),year=dt.getUTCFullYear(),month=dt.getUTCMonth()+1
    const i=Math.floor((month-1)/4),md=month*100+dt.getUTCDate(),dayOfWeek=weekday(dayKey)
    if(!years.has(year))years.set(year,yearData(year))
    const data=years.get(year)!,t=data.terms[i],h=data.holidays.get(dayKey)
    const extra=[...additions.values()].flat().filter(x=>x.date===date&&(!x.calendarId||x.calendarId===calendarId))
    const holidays=h?[h]:[],observances=dayKey===data.civic?['Civic Holiday']:[]
    if(md===701)observances.push('Canada Day celebration')
    for(const x of extra){
      if(x.holiday)holidays.push(x.holiday)
      if(x.observance)observances.push(x.observance)
    }
    const uw=calendarId==='uw',reading=uw&&dayKey>=t.read&&dayKey<=t.last
    const phase=!uw?'unknown':dayKey<t.start||dayKey>t.final?'between':reading?'reading':
      dayKey<=t.end?'classes':dayKey<t.exam?'preparation':'exams'
    const closed=!!holidays.length||dayKey===data.civic||uw&&t.extra.includes(md)||extra.some(x=>x.closed)
    const teachingWeekday=extra.find(x=>x.teachingWeekday!==undefined)?.teachingWeekday??
      (phase==='classes'&&!closed?(t.makeup[md]??(dayOfWeek>0&&dayOfWeek<6?dayOfWeek:null)):null)
    return freeze({date,dayKey,year,month,day:dt.getUTCDate(),dayOfWeek,dayOfYear:dayKey-Date.UTC(year,0,1)/day+1,
      season:['winter','spring','summer','autumn'][Math.floor(month%12/3)],holidays,observances,calendarId,
      term:uw?['winter','spring','fall'][i]:null,phase,reading,closed,emergency:uw&&dayKey===t.final,teachingWeekday,
      source:uw?t.source:'unknown',sourceDate:uw?t.sourceDate:null,dataRevision:version,extra})
  }
  function at(instant:number,id='uw'){
    const east=offset(integer(instant)),local=instant+east*60000,dayKey=Math.floor(local/day)
    const ms=local%day
    return freeze({...record(dayKey,id),instant,offset:east,fold:Number(ms>=3600000&&ms<7200000&&offset(instant-3600000)>east),
      minute:ms/60000,minuteOfDay:Math.floor(ms/60000),second:Math.floor(ms/1000)%60,millisecond:ms%1000})
  }
  function calendar(id:string,first:string,last:string){
    const a=key(first),b=integer(key(last),a, key('9999-12-31'))
    return freeze(Array.from({length:b-a+1},(_,i)=>record(a+i,id)))
  }
  return {at,calendar,record,additions,clear(){years.clear();additions.clear()}}
}
// UW also closes its offices over the winter break. These are the published dates.
export const officesClosed=({date,closed}:{date:string,closed:boolean})=>closed||
  date>='2026-12-24'&&date<='2027-01-03'||date>='2027-12-24'&&date<='2028-01-03'
export type Civil=ReturnType<ReturnType<typeof calendarBook>['at']>
