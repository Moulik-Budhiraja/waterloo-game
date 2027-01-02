// Reads saved copies of the public facility calendar and writes the dated recreation edition.
// node tools/things/warriors-athletics-schedule/listing.mjs DIRECTORY RETRIEVED
// Each DIRECTORY/NAME.json is one facility's reply from warrior.uwaterloo.ca/Facility.
// Entry titles hold people's and teams' names, so only the sport, kind and time leave this file.
import {readFileSync,writeFileSync} from 'node:fs'
import {isAbsolute,join} from 'node:path'
import assert from 'node:assert/strict'
import {local,outdoor} from '../../../src/things/warriors-athletics-schedule/edition.ts'
const [, ,dir,retrieved]=process.argv
assert(isAbsolute(dir)&&/^\d{4}-\d\d-\d\d$/.test(retrieved))
const day=864e5,from='2026-09-08',until='2027-04-30'
const T=s=>Date.parse(s.slice(0,10)+'T00:00Z'),iso=t=>new Date(t).toISOString().slice(0,10)
const mins=s=>+s.slice(11,13)*60+ +s.slice(14,16)
const files={'pac-main':['pac-main'],'pac-small':['pac-small'],'pac-pool':['pac-pool'],arena:['icefield'],
 'cif-gym-1':['cif-gym-1'],'cif-gym-2':['cif-gym-2'],'cif-gym-3':['cif-gym-3'],'hall-a':['field-house',1],'hall-b':['field-house',2],'hall-c':['field-house',4],
 'warrior-field':['warrior-field'],'field-1':['playing-field-1'],'field-2':['playing-field-2'],'field-7':['playing-field-7'],'field-34':['playing-field-4'],
 'sand-1':['campus-sand-3'],'sand-2':['campus-sand-4'],'sand-3':['campus-sand-5'],'squash-i1':['pac-squash-1'],'squash-i2':['pac-squash-2'],
 'squash-n1':['pac-squash-3'],'squash-n2':['pac-squash-4'],'studio-2':['pac-studio'],'cif-studio':['cif-studio'],climbing:['pac-climbing'],esports:['pac-esports'],
 'pac-fitness':['pac-fitness'],'cif-fitness':['cif-fitness'],golf:['pac-golf']}
const usual={'pac-main':'basketball','pac-small':'badminton','pac-pool':'swim',icefield:'hockey','field-house':'soccer','warrior-field':'pickup','pac-studio':'studio',
 'cif-studio':'studio','pac-climbing':'climbing','pac-esports':'esports','pac-fitness':'fitness','cif-fitness':'fitness','pac-golf':'golf','playing-field-1':'rugby'}
const sports=[[/multi/i,'multi-sport'],[/inner ?tube/i,'water-polo'],[/basketball|bball/i,'basketball'],[/beach/i,'beach-volleyball'],[/volleyball|vball/i,'volleyball'],[/badminton/i,'badminton'],
 [/pi(ck)?c?leball/i,'pickleball'],[/dodge/i,'dodgeball'],[/spikeball/i,'roundnet'],[/futsol|futsal/i,'futsal'],[/football|flag/i,'football'],[/ult/i,'ultimate'],
 [/rugby/i,'rugby'],[/baseball|softball/i,'slo-pitch'],[/field hockey/i,'field-hockey'],[/ball hockey|floorball/i,'ball-hockey'],[/figure/i,'figure-skating'],[/skat/i,'skate'],
 [/hockey|ringette/i,'hockey'],[/track/i,'track'],[/lacrosse/i,'lacrosse'],[/cricket/i,'cricket'],[/soccer|6v6|7v7|11v11/i,'soccer'],[/family rec/i,'family-swim'],[/fitness and rec/i,'lanes'],[/swim/i,'swim'],[/squash/i,'squash'],[/climb/i,'climbing']]
const limits=[[/women/i,'women'],[/black folx/i,'black-folx'],[/trans/i,'trans-nonbinary-2slgbtqia+']]
function read(text,g){
 // The calendar stamps building hours on the fields too. Only indoor spaces keep them.
 if(/^building closed/i.test(text))return outdoor(g)?undefined:{kind:'closure',sport:'building'}
 if(/set.?up|tear ?down|power outage|^busy$|^golf simulator$|^squash \(|grooming|^research/i.test(text)||/^(exhibition )?vs\b|^(exhibition|scrimmage)\b/i.test(text))return
 const sport=sports.find(([r])=>r.test(text))?.[1]??usual[g]??(g.startsWith('pac-squash')?'squash':g.includes('sand')?'beach-volleyball':'soccer')
 if(/closed|hold - closure|deep clean|maintenance|ice recovery|vacuuming|holds drying/i.test(text)){
  return {kind:/winter|closure|^closed$|deep clean|^pool closed|climbing wall/i.test(text)?'closure':'service',sport:/winter/i.test(text)?'winter':/pool closed/i.test(text)?'mechanical':'maintenance'}
 }
 if(/^final exam/i.test(text))return {kind:'academic',sport:'exam'}
 if(/^(complete|forfeit|default|double[^|]*|scheduled|game)\s*\|/i.test(text))return {kind:'league',sport:''}
 if(/^cancel/i.test(text))return
 if(/^IM\b/.test(text))return {kind:'league',sport:/train/i.test(text)?'training':sport}
 if(/\bIU\b/.test(text))return {kind:'practice',sport}
 if(/open rec|drop-?in|swimming -|fitness centre|climbing sessions/i.test(text)&&!/rental|birthday|^SEF/i.test(text))
  return {kind:'drop-in',sport:g==='warrior-field'?'pickup':sport,limit:limits.find(([r])=>r.test(text))?.[1]}
 return {kind:'practice',sport:'booking'}
}
function dates(r){
 const first=T(r.StartDate),out=new Set(),skip=new Set((r.RecurrenceException??'').split(',').map(s=>s.slice(0,8)))
 const rule=Object.fromEntries((r.RecurrenceRule??'').split(';').filter(Boolean).map(s=>s.split('=')))
 if(!rule.FREQ)return [first]
 assert(['WEEKLY','DAILY'].includes(rule.FREQ),rule.FREQ)
 // UNTIL is the last date at the entry's end time, in UTC. An entry that runs past midnight still starts on that date.
 // Start times and exceptions are local.
 const end=rule.UNTIL?Date.parse(rule.UNTIL.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/,'$1-$2-$3T$4:$5:$6Z')):Infinity
 assert(end>0,rule.UNTIL)
 const by=rule.BYDAY?.split(',').map(d=>['SU','MO','TU','WE','TH','FR','SA'].indexOf(d))??[new Date(first).getUTCDay()]
 const week=t=>Math.floor((t/day+4)/7),step=+(rule.INTERVAL??1)
 let n=+(rule.COUNT??Infinity)
 for(let t=first;t<=T(until)&&local(iso(t),0)<=end&&n>0;t+=day){
  if(rule.FREQ==='WEEKLY'?!by.includes(new Date(t).getUTCDay())||(week(t)-week(first))%step:(t-first)/day%step)continue
  n--
  if(!skip.has(iso(t).replaceAll('-','')))out.add(t)
 }
 return [...out]
}
const slots=new Map(),seen={}
for(const [name,[g,part=0]] of Object.entries(files)){
 const rows=JSON.parse(readFileSync(join(dir,name+'.json'),'utf8'))
 assert(Array.isArray(rows)&&rows.length,'No entries for '+name)
 seen[name]=0
 for(const r of rows){
  const entry=read(r.Text.trim(),g)
  // Coaching and rentals share the fitness floor with members.
  if(!entry||g.endsWith('fitness')&&entry.kind!=='drop-in'&&entry.sport!=='building')continue
  const a=mins(r.StartDate),b=Math.round((Date.parse(r.EndDate+'Z')-T(r.StartDate))/6e4)
  assert(b>a,name)
  for(const t of dates(r)){
   const d=(t-T(from))/day
   if(d<0||t>T(until))continue
   seen[name]++
   // A long closure covers many days and each service day keeps its own row.
   for(let i=0;i*1440<b;i++){
    const lo=i?0:a,hi=b>1560?Math.min(1440,b-i*1440):b
    if(t+i*day>T(until)||i&&b<=1560)break
    const ground=name==='field-34'&&entry.sport==='slo-pitch'?'playing-field-3':g
    const k=[d+i,ground,entry.kind,entry.sport,entry.limit??'',lo,hi].join('|')
    slots.set(k,(slots.get(k)??0)|part)
   }
  }
 }
}
// Back to back matches become one block. Dates then fold into bit masks of weeks for each weekday.
const byDay=new Map()
for(const [k,part] of slots){
 const [d,g,kind,sport,limit,a,b]=k.split('|'),q=[d,g,kind,sport,limit,part].join('|')
 if(!byDay.has(q))byDay.set(q,[])
 byDay.get(q).push([+a,+b])
}
const folded=new Map()
for(const [q,list] of byDay){
 const [d,g,kind,sport,limit,part]=q.split('|'),out=[]
 for(const [a,b] of list.sort((x,y)=>x[0]-y[0])){
  const last=out.at(-1)
  if(last&&a<=last[1]+(kind==='league'?15:0))last[1]=Math.max(last[1],b)
  else out.push([a,b])
 }
 for(const [a,b] of out){
  const k=[g,kind,sport,limit,part,a,b].join('|')
  if(!folded.has(k))folded.set(k,[])
  folded.get(k).push(+d)
 }
}
// Courts are posted a few weeks ahead. Past the last month with ten open days a ground's list is incomplete.
const posted={}
for(const g of new Set(Object.values(files).map(([g])=>g))){
 const months=new Map()
 for(const k of slots.keys()){
  const [d,ground,kind]=k.split('|')
  if(ground!==g||kind!=='drop-in')continue
  const date=iso(T(from)+d*day),m=date.slice(0,7)
  if(!months.has(m))months.set(m,new Set())
  months.get(m).add(date)
 }
 const last=[...months].filter(([,days])=>days.size>9).map(([m])=>m).sort().at(-1)
 if(last)posted[g]=iso(Date.UTC(+last.slice(0,4),+last.slice(5),0))
}
// Facility Hours replaces the calendar for both fitness centres from 24 December.
for(const g of ['pac-fitness','cif-fitness'])posted[g]='2026-12-23'
for(const k of folded.keys())if(k.includes('-fitness|'))folded.set(k,folded.get(k).filter(d=>iso(T(from)+d*day)<='2026-12-23'))
const grounds={}
for(const [k,ds] of [...folded].sort()){
 const [g,kind,sport,limit,part,a,b]=k.split('|'),days=Array(7).fill(0n)
 if(!ds.length)continue
 for(const d of ds)days[d%7]|=1n<<BigInt(Math.floor(d/7))
 // Share one entry between weekdays that repeat the same weeks.
 const masks=new Map()
 days.forEach((m,i)=>{if(m)masks.set(m,(masks.get(m)??'')+i)})
 const when=[...masks].map(([m,w])=>w+':'+m.toString(36)).join(' ')
 ;((grounds[g]??={})[[kind,sport,limit,+part||''].join('/').replace(/\/+$/,'')]??=[]).push([+a,+b,when])
}
const text=JSON.stringify(grounds).replace(/"([a-z]+)":/g,'$1:').replaceAll('"',"'").replace(/],\[/g,'],[').replace(/('?[a-z0-9-]+'?):\{/g,'\n $1:{')
const body=`// Generated by tools/things/warriors-athletics-schedule/listing.mjs from the public facility calendar.
// Ground, then kind/sport/restriction/hall parts, then [start minute, end minute, weekdays:weeks].
// Weekday 0 is the weekday of \`from\`. Weeks are a base 36 bit mask counted from \`from\`.
export const retrieved='${retrieved}',from='${from}',until='${until}'
// The last date each ground's open sessions are posted through. Other grounds list bookings only.
export const posted:Record<string,string>=${JSON.stringify(posted,null,1).replaceAll('"',"'")}
export const source='https://warrior.uwaterloo.ca/Facility'
export const listing:Record<string,Record<string,[number,number,string][]>>=${text.replace(/\}$/,'\n}')}
`
assert(!/[A-Z]{2}|\bvs\b/.test(text.replace(/:[a-z0-9]+/gi,'')),'A title leaked into the edition')
writeFileSync(new URL('../../../src/things/warriors-athletics-schedule/listing.ts',import.meta.url),body)
console.log(body.length,'bytes',folded.size,'rows',JSON.stringify(seen))
