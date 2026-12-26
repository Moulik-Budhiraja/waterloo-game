import {seek,validJournal,type Journal} from './panes.ts'
import {min,max} from '../game-clock/calendar.ts'
import type {Environment} from '../environment-state/index.ts'
import type {Comfort} from '../temperature-and-comfort/index.ts'
import {clamp} from '../surface-weather-layer/film.ts'

export const minute=60000
export const season=(month:number)=>month>=10&&month<=12||month>=1&&month<=4?'frost':month>=6&&month<=8?'dew':null
export type Conditions=Pick<Environment,'celsius'|'humidityPct'|'cloud'|'wind'|'precipitation'|'rateMmH'> & {
  roofX?:number,origin?:[number,number],cover?:string,direct?:string,solid:boolean,contactC?:number,E?:number,light?:number|'split'|'wall'|'glass'
}
export type Row={at:number,input:Conditions}
export type Morning={rise:number,month:number,instant:number,inferred:boolean,rows:Row[],parts?:Journal}
export type Thermal=Pick<Comfort,'derive'|'film'>
export type Light=(time:number,mode:Conditions['light'])=>number
export const lifetime=(month:number)=>season(month)==='dew'?180:270
const range=(n:number,min=0,max=1)=>Number.isFinite(n)&&n>=min&&n<=max
export function accepts(value:unknown):value is Morning{
  const m=value as Morning
  if(!m||Object.keys(m).some(k=>!['rise','month','instant','inferred','rows','parts'].includes(k))||
    !range(m.instant,min,max)||m.rise!==0&&!range(m.rise,min,max)||!Number.isSafeInteger(m.rise)||m.rise%minute||!Number.isSafeInteger(m.instant)||
    !Number.isInteger(m.month)||!range(m.month,1,12)||typeof m.inferred!=='boolean'||!Array.isArray(m.rows))return false
  const start=m.rise-60*minute
  if(m.rows.length&&(!season(m.month)||m.rows[0]?.at!==start||m.instant>=m.rise+lifetime(m.month)*minute))return false
  return validJournal(m)&&m.rows.every((r,i)=>{
    const w=r?.input
    return !!w&&Object.keys(w).every(k=>['roofX','origin','cover','direct','celsius','wind','humidityPct','cloud','precipitation','rateMmH','solid','contactC','E','light'].includes(k))&&
      (w.roofX===undefined||Number.isFinite(w.roofX))&&
      (w.origin===undefined||Array.isArray(w.origin)&&w.origin.length===2&&w.origin.every(Number.isSafeInteger))&&
      [w.cover,w.direct].every(s=>s===undefined||typeof s==='string'&&/^[0-9a-f]{512}$/.test(s))&&Number.isSafeInteger(r.at)&&r.at<=m.instant&&(!i||r.at>m.rows[i-1].at)&&
      range(w.celsius,-70,70)&&range(w.humidityPct,0,100)&&range(w.cloud)&&Array.isArray(w.wind)&&
      w.wind.length===2&&w.wind.every(Number.isFinite)&&Math.hypot(...w.wind)<=25+1e-12&&
      ['none','rain','drizzle','mixed','freezingRain','snow','hail','icePellets'].includes(w.precipitation)&&
      range(w.rateMmH,0,1000)&&typeof w.solid==='boolean'&&(w.E===undefined||range(w.E))&&
      (w.contactC===undefined||range(w.contactC,-70,70))&&(w.light===undefined||
        typeof w.light==='number'&&range(w.light)||typeof w.light==='string'&&['split','wall','glass'].includes(w.light))
  })
}

// A row is a left endpoint. A seek discards the unseen suffix, never
// subtracts elapsed time. No receiver or observer owns an independent clock.
export function commit(m:Morning,instant:number,input:Conditions){
  const start=m.rise-60*minute
  if(!Number.isSafeInteger(instant))throw RangeError('Invalid morning time')
  const prior=m.instant
  m.instant=instant
  if(!season(m.month)||instant<start||instant>=m.rise+lifetime(m.month)*minute){
    m.rows=[];m.inferred=false;delete m.parts
    return
  }
  if(m.parts&&instant<prior)seek(m.parts,instant)
  while(m.rows.length&&m.rows.at(-1)!.at>=instant)m.rows.pop()
  if(!m.rows.length){
    m.inferred=instant!==start
    m.rows.push({at:start,input})
  }else{
    if(instant-prior>minute)m.inferred=true
    if(JSON.stringify(m.rows.at(-1)!.input)!==JSON.stringify(input))m.rows.push({at:instant,input})
  }
}
export function climate(w:Conditions,exposure:number,thermal:Thermal){
  const E=w.E??exposure
  const P=E*clamp(1-w.cloud/.5)*clamp(1-Math.hypot(...w.wind)/5)
  const contactC=w.contactC??Math.max(-70,w.celsius-3*P)
  const sample={...w,origins:{celsius:'estimate',humidityPct:'estimate'}} as unknown as Environment
  const {dewPointC}=thermal.derive(sample)
  const {condensation:phase}=thermal.film(sample,{contactC,liquidMm:0,iceMm:0,hours:0})
  return {contactC,dewPointC,phase,P,E}
}
// Conservatively reject intervals which cannot supply even an open face.
// This avoids building the ray index on cloudy, dry or warm winter mornings.
export function possible(m:Morning,w:Conditions){
  return !w.solid&&w.precipitation==='none'&&w.cloud<.5&&Math.hypot(...w.wind)<5&&w.humidityPct>0&&
    (season(m.month)!=='frost'||(w.contactC??w.celsius-3)<0)
}
function stored(row:string|undefined,cell:number,origin?:number[],page=[32,24]){
  if(origin){
    const x=cell%16+(origin[0]-page[0])/2,z=Math.floor(cell/16)+(origin[1]-page[1])/2
    if(cell<0||x<0||z<0||x>=16||z>=16)return
    cell=x+16*z
  }
  if(!row||cell<0)return
  return parseInt(row.slice(2*cell,2*cell+2),16)/255
}
export function evaluate(m:Morning,exposure:number,thermal:Thermal,light:Light,cell=-1,weight=1,grass=true,origin?:number[]){
  const family=season(m.month),H=lifetime(m.month)
  let amount=0,rate=0,L=0
  let contact:ReturnType<typeof climate>|undefined
  for(let i=0;i<m.rows.length;i++){
    const {at,input:w}=m.rows[i],end=m.rows[i+1]?.at??m.instant
    const E=w.E??stored(w.cover,cell,origin,w.origin)??exposure
    if(at<m.rise||i===m.rows.length-1)contact=climate(w,E,thermal)
    const direct=(t:number)=>{
      const known=Math.floor(t/minute)===Math.floor(at/minute)?stored(w.direct,cell,origin,w.origin):undefined
      return (known??light(t,w.light))*(1-w.cloud)
    }
    const wash=['rain','drizzle','mixed','freezingRain'].includes(w.precipitation)?E/5:0
    let t=at
    // Before sunrise all terms except committed row boundaries are constant.
    if(t<m.rise){
      const supply=!w.solid&&w.precipitation==='none'&&contact?.phase===family&&(grass||family==='frost')?contact.P*weight/60:0
      rate=wash?-wash:supply
      amount=clamp(amount+rate*((Math.min(end,m.rise)-t)/minute))
      t=m.rise
    }
    while(t<end&&amount>0){
      const stop=Math.min(end,(Math.floor(t/minute)+1)*minute)
      L=direct(t)
      rate=-Math.max(wash,(1+2*L)/H)
      amount=clamp(amount+rate*((stop-t)/minute))
      t=stop
    }
    if(i===m.rows.length-1&&m.instant>=m.rise&&amount>0){
      L=direct(m.instant)
      rate=-Math.max(wash,(1+2*L)/H)
    }
  }
  if(amount<1e-12)amount=0
  return {...contact,L,frost:family==='frost'?amount:0,dew:family==='dew'?amount:0,
    state:!amount?'bare':rate>0?'forming':rate<0?'clearing':'holding',cleared:false,inferred:m.inferred}
}
