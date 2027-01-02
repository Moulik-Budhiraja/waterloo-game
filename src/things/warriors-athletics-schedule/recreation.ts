import type {GameClock} from '../game-clock/index.ts'
import {waterlooSun} from '../../weather.ts'
import {closedPool,closure,keys,local,minute,order,outdoor,owner,slot,touches,type Slot,type Kind} from './edition.ts'
import {complete,covered,published} from './published.ts'
const fitness='https://athletics.uwaterloo.ca/sports/2010/7/21/Facility_Hours.aspx'
export const lit=(g:string)=>g==='warrior-field'||g==='playing-field-7'
export const sunset=(date:string)=>Math.floor(waterlooSun(local(date,720)).sunset)
const shut=['02-14','02-15','03-26','03-28','05-01','05-02'],short=['2027-02-13','2027-03-27']
const reduced=(date:string)=>short.includes(date)||date>='2027-05-03'
// Facility Hours covers 24 December to 9 May. Null is closed all day and undefined is not published.
function hours(date:string,weekend:boolean,pac:boolean){
 if(date<'2026-12-24'||date>'2027-05-09')return
 if(date<'2027-01-04'||shut.includes(date.slice(5)))return null
 if(reduced(date))return weekend?[540,1050]:[480,990]
 const first=date<'2027-01-11'
 return [!weekend?360:first?540:420,first||weekend&&date>='2027-04-12'?1350:date==='2027-04-07'&&pac?990:1470]
}
export const install=(clock:GameClock)=>clock.registerSchedule(owner,'staffed',{weekly:[
 {id:'weekday',start:420,end:1350,payload:{site:'pac-cif',kind:'staffed'}}],mask:[false,true,true,true,true,true,false]})
export function recreation(clock:GameClock,date:string,listed=false){
 const [day]=clock.calendar('uw',date,date),{month,dayOfWeek:d}=day,weekend=d===6||d===0
 const rows:Slot[]=[],midnight=local(date,0),tomorrow=local(date,1440)
 const winterBreak=date.slice(5)>='12-24'||date.slice(5)<='01-03'
 const open=!day.closed&&!winterBreak
 const staffed=clock.between(owner+'/staffed',midnight,tomorrow).find(e=>e.kind==='start')
 const morning=staffed?(staffed.start-midnight)/minute:540
 function add(g:string,sport:string,a:number,b:number,cap:number,kind:Kind='drop-in',source?:string,restriction?:string){
  // An estimate never runs outside its building's published hours.
  const span=source||outdoor(g)?undefined:hours(date,weekend,g.startsWith('pac-'))
  if(span===null)return
  if(span){a=Math.max(a,span[0]);b=Math.min(b,span[1])}
  const start=local(date,a),end=local(date,b)
  if(end<=start||listed&&!source&&complete(g,date))return
  const row=slot([date,g,sport,a].join('/'),date,g,sport,kind,start,end,cap,source)
  row.restriction=restriction
  if(listed&&!source&&kind==='drop-in'&&covered(date))row.mixed=true
  rows.push(row)
 }
 for(const g of ['pac-pool','field-house']){
  const shut=closure(g,date)
  if(shut)add(g,shut.sport,0,1440,0,'closure',shut.source)
 }
 if(listed)for(const r of published(date)){
  rows.push({...r})
  if(r.sport==='skate')rows.push(Object.assign(slot(r.id+'/resurface',date,r.ground,'resurface','service',r.end,r.end+15*minute,0),{block:true}))
 }
 const late=date>='2027-04-12'
 if(hours(date,weekend,true)!==undefined)for(const g of ['pac-fitness','cif-fitness']){
  const span=hours(date,weekend,g==='pac-fitness'),split=g==='cif-fitness'&&!weekend&&!reduced(date)
  if(!span){add(g,'closed',0,1440,0,'closure',fitness);continue}
  add(g,'fitness',!split?span[0]:late?480:900,span[1],80,'drop-in',fitness)
  if(split)add(g,'fitness',late?360:780,late?480:900,80,'drop-in',fitness,
    d%2?'women':'trans-nonbinary-2slgbtqia+')
 }else if(open)for(const g of ['pac-fitness','cif-fitness'])add(g,'fitness',morning,1350,80)
 if(open){
  for(let i=1;i<=4;i++){
   add('pac-badminton-'+i,'badminton',600,960,4)
   add('pac-squash-'+i,'squash',morning,1350,2)
  }
  for(const g of ['pac-studio','cif-studio'])add(g,'studio',morning,1350,20)
  add('pac-esports','esports',morning,1350,12)
  add('pac-climbing','climbing',morning,1350,12,'drop-in',undefined,'climbing')
  add('pac-golf','golf',morning,1350,4)
  add('pac-main','basketball',720,840,20)
  add('pac-main','basketball',960,1080,20)
  add('pac-small','volleyball',960,1080,18)
  if(date<closedPool){
   if(weekend)add('pac-pool','swim',780,900,36)
   else {add('pac-pool','lanes',420,510,24);add('pac-pool','lanes',720,840,24)}
   add('pac-pool','swim',1140,1200,36)
  }
  add('cif-gym-1','basketball',720,1080,20)
  add('cif-gym-2','volleyball',720,1080,18)
  add('cif-gym-3','badminton',720,1080,16)
  if((month<=3||month>=9)&&(weekend||d%2)){
   const a=weekend?840:720
   add('icefield','skate',a,a+60,60)
   add('icefield','resurface',a+60,a+75,0,'service')
  }
  add('field-house','soccer',720,840,24)
  if(month<=3||month===12){
   if(month<=3&&!weekend)add('field-house','football',960,1080,44,'practice')
   add('field-house','soccer',960,1080,24)
  }
 }
 if(month>=5&&month<=10){
  if(d===2||d===4)add('warrior-field',d===2?'flag-football':'soccer',1020,1140,22)
  const dusk=sunset(date)
  for(const g of keys.filter(g=>outdoor(g)&&g!=='warrior-field'))
   add(g,'pickup',540,lit(g)?1200:Math.min(1200,dusk),g.includes('sand')?12:g==='playing-field-3'?20:30)
 }
 return rows
}
const rank:Record<Kind,number>={closure:0,academic:1,varsity:2,league:3,practice:4,service:5,'drop-in':6,external:7,gathering:7}
// Posted building hours end open recreation. Practices, exams and games booked inside them still run.
const place=(r:Slot)=>r.kind==='closure'&&r.sport==='building'?5.6:rank[r.kind]+(r.block?.5:0)
export function allocate(input:Slot[]){
 const accepted:Slot[]=[],rejected:Slot[]=[]
 for(const row of input.sort((a,b)=>place(a)-place(b)||Number(a.estimated)-Number(b.estimated)||Number(!a.restriction)-Number(!b.restriction)||order(a,b))){
  if(row.reason){rejected.push(row);continue}
  const locks=accepted.filter(a=>touches(row,a)).sort(order)
  if(!locks.length){accepted.push(row);continue}
  const [winner]=locks
  rejected.push({...row,winner:winner.id,reason:winner.sport})
  if(row.kind!=='drop-in'&&row.kind!=='academic'&&row.kind!=='closure'&&!row.block){
   if(row.kind==='varsity'&&row.start<winner.start)accepted.push({...row,end:winner.start,finish:winner.start})
   continue
  }
  let start=row.start
  for(const lock of locks){
   if(lock.start>start)accepted.push({...row,id:row.id+'/'+start,aliases:[...row.aliases??[],row.id],start,end:lock.start})
   start=Math.max(start,lock.end)
  }
  if(start<row.end)accepted.push({...row,id:row.id+'/'+start,aliases:[...row.aliases??[],row.id],start})
 }
 return {accepted:accepted.sort(order),rejected:rejected.sort(order)}
}
