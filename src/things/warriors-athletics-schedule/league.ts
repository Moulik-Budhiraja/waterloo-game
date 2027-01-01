import {intramurals} from '../sports-rules/fixtures.ts'
import {rulesets} from '../sports-rules/rulesets.ts'
import type {SportsRules} from '../sports-rules/index.ts'
import type {GameClock} from '../game-clock/index.ts'
import {closure,local,minute,outdoor,slot,touches,type Slot} from './edition.ts'
import {lit,sunset} from './recreation.ts'

export function draw(clock:GameClock,year:number,term:string,locks:Slot[],sports?:SportsRules,posted:readonly Slot[]=[]){
 const winter=term==='winter',spring=term==='spring',season=year+'-'+term
 const days=clock.calendar('uw',year+(winter?'-01-01':spring?'-05-01':'-09-01'),year+(winter?'-04-30':spring?'-08-31':'-12-31'))
 const from=season==='2026-fall'?days.find(d=>d.date==='2026-09-17'):days.filter(d=>d.phase==='classes'&&d.dayOfWeek===4)[1]
 const last=season==='2026-fall'?days.find(d=>d.date==='2026-12-08')!.dayKey:days.find(d=>d.phase==='exams')!.dayKey-1
 const rows:Slot[]=[],missing:string[]=[],taken=new Map<string,Slot[]>()
 const hold=(r:Slot)=>{if(!taken.has(r.date))taken.set(r.date,[]);taken.get(r.date)!.push(r)}
 for(const r of [...locks,...posted])if(r.kind!=='drop-in')hold(r)
 if(!from)return {rows,missing}
 const eligible=days.filter(d=>d.dayKey>=from.dayKey&&d.dayKey<=last&&!d.closed&&!d.reading&&!d.holidays.length)
 const weeks=new Map<number,typeof eligible>()
 for(const day of eligible){
  const w=Math.floor((day.dayKey-from.dayKey)/7)
  if(!weeks.has(w))weeks.set(w,[])
  weeks.get(w)!.push(day)
 }
 const offerings:typeof intramurals=[...intramurals.filter(t=>!winter||!outdoor(t.surfaces[0])),
  {name:'6v6 Soccer (Indoor)',rules:'soccer-small',surfaces:['field-house']},
  {name:'11v11 Soccer',rules:'soccer-league',surfaces:winter?['field-house']:['playing-field-1','playing-field-2']}]
 const times=new Map<string,number>(),dusk=new Map<string,number>()
 function at(date:string,m:number){
  const k=date+'/'+m
  if(!times.has(k))times.set(k,local(date,m))
  return times.get(k)!
 }
 for(const template of offerings){
  const division=season+'/'+template.name,booked=sports?.schedule(division)??[]
  let preferred=template.name==='Ice Hockey'?3:['Dodgeball','Multi-Sport'].includes(template.name)?5:4
  let hour=preferred===3?21:preferred===5?19:18,ground=template.surfaces[0],round=0
  const cutoff=local(season==='2026-fall'?'2026-10-05':eligible.filter(d=>d.dayKey<from.dayKey+21).at(-1)!.date,960)
  for(const week of weeks.values()){
   const playoff=week===Array.from(weeks.values()).at(-1)
   if(!playoff&&(round>=6||!week.some(d=>d.dayOfWeek===preferred)))continue
   const n=playoff?7:round+1,id=division+'/'+n
   const rules=template.rotation?.[(n-1)%template.rotation.length]??template.rules
   const rule=rulesets.find(r=>r.id===rules)
   const pair=booked.find(g=>playoff?g.stage==='final':g.round===n)
   const options=week.flatMap(d=>(d.dayOfWeek===6||!d.dayOfWeek?[10,11,12,13,14,15,16,18,19,20,21]:[18,19,20,21])
    .map(h=>({d,h,priority:Number(d.dayOfWeek!==preferred||h!==hour)}))).sort((a,b)=>a.priority-b.priority)
   let found=false
   const sport=rule?.sport??rules
   // An hour posted for this sport beats any estimate. An unnamed league hour fits whoever plays there.
   const blocks=week.flatMap(d=>(taken.get(d.date)??[]).filter(b=>b.kind==='league'&&b.block&&outdoor(b.ground)===outdoor(template.surfaces[0])&&
    (b.sport===sport||template.name==='Multi-Sport'&&b.sport==='multi-sport'||b.sport==='league'&&template.surfaces.some(g=>b.resources.includes(g)||g===b.ground))&&
    (b.ground!=='field-house'||(b.resources.length===3)===template.name.startsWith('11v11')))
    .flatMap(block=>Array.from({length:Math.floor((block.end-block.start)/(60*minute))},(_,i)=>{
     const h=(block.start-at(d.date,0))/(60*minute)+i
     return {d,h,block,priority:200*Number(block.sport==='league')+100*Number(d.dayOfWeek!==preferred)+Math.abs(h-hour)}})))
   blocks.sort((a,b)=>a.priority-b.priority)
   search:for(const {d,h,block} of [...blocks,...options.map(o=>({...o,block:undefined}))]){
    for(const g of block?[block.ground]:[ground,...template.surfaces.filter(x=>x!==ground)]){
     if(closure(g,d.date))continue
     if(!block){
      if(h<18&&(!outdoor(g)||lit(g)))continue
      if(outdoor(g)&&!lit(g)){
       if(!dusk.has(d.date))dusk.set(d.date,sunset(d.date))
       if((h+1)*60>dusk.get(d.date)!)continue
      }
     }
     const start=block?at(d.date,0)+h*60*minute:at(d.date,h*60)
     const row=slot(id,d.date,g,sport,'league',start,start+60*minute,2*(rule?.players[1]??12))
     if(block)row.resources=block.resources
     if(taken.get(d.date)?.some(r=>touches(row,r)&&!(block&&r.kind==='league'&&r.block)))continue
     Object.assign(row,{listed:block?.source,division,round:n,season,rules,cutoff,size:template.size,minimum:rule?.minimum,
      aliases:pair?[pair.id,pair.a,pair.b]:[],source:'https://athletics.uwaterloo.ca/sports/2022/4/27/intramurals.aspx'})
     rows.push(row);hold(row);preferred=d.dayOfWeek;hour=h;found=true
     if(template.surfaces.includes(g))ground=g
     if(!playoff)round++
     break search
    }
   }
   if(!found&&playoff)missing.push(id)
  }
  while(round<6)missing.push(division+'/'+(++round))
 }
 return {rows,missing}
}
