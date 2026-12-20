import {lunarDirection} from './lunar.ts'
import {clamp} from './geo.ts'

export const skies=['Clear','Partly cloudy','Overcast','Fog','Rain','Snow'] as const
export type Sky=typeof skies[number]
export type Report={source:'Open-Meteo'|'CYKF',time:number,celsius:number,cloud:number,code:number,wind:number,direction:number,rate:number,humidityPct?:number,visibilityM?:number,snowDepthM?:number,saturated?:boolean}
type Snapshot={clock:number,report:Report|null,stale:boolean}
type Preference={minute?:number,sky?:Sky}

const day=86400000,deg=Math.PI/180
const localTime=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'})

// US Naval Observatory apparent longitude, right ascension and equation
// of time. World +x is east, +z is south. Solve horizon crossings on the
// campus civil day, including the two days when Toronto changes clocks.
const c=Math.cos,s=Math.sin,lat=43.4704*deg,lon=-80.5429
function civil(epoch:number){
  const d=Object.fromEntries(localTime.formatToParts(epoch).map(({type,value})=>[type,Number(value)]))
  const midnight=Date.UTC(d.year,d.month-1,d.day)
  const current=d.hour*60+d.minute+d.second/60+(epoch%1000)/60000
  return {d,midnight,current,offset:Math.round((midnight-epoch)/60000+current)}
}
function solar(epoch:number){
  const D=epoch/day-10957.5
  const g=(357.529+.98560028*D)*deg
  const mean=(280.459+.98564736*D)*deg
  const l=mean+deg*(1.915*s(g)+.020*s(2*g))
  const e=(23.439-.00000036*D)*deg
  const ra=Math.atan2(c(e)*s(l),c(l))
  const dec=Math.asin(s(e)*s(l))
  const noon=720-4*(lon+Math.atan2(s(mean-ra),c(mean-ra))/deg)
  return {noon,dec}
}
export function waterlooSun(epoch:number,manual?:number){
  const {d,midnight,current,offset:live}=civil(epoch)
  const minute=manual??current
  const when=(m:number,o:number)=>midnight+(m-o)*60000
  const noonOffset=civil(when(720,live)).offset
  const offset=manual===undefined?live:civil(when(minute,live)).offset
  const moment=when(minute,offset)
  const {noon,dec}=solar(moment)
  const hr=(minute-noon-offset)*deg/4
  const crossing=(side:number)=>{
    let t=720-4*lon+side*360
    for(let i=0;i<3;i++){
      const {noon,dec}=solar(when(t,0))
      t=noon+side*4*Math.acos((s(-.833*deg)-s(lat)*s(dec))/(c(lat)*c(dec)))/deg
    }
    return t+noonOffset
  }
  const east=-c(dec)*s(hr),up=s(lat)*s(dec)+c(lat)*c(dec)*c(hr),south=s(lat)*c(dec)*c(hr)-c(lat)*s(dec)
  const lunar=lunarDirection(moment,lat,lon)
  return {minute,dayOfWeek:new Date(midnight).getUTCDay(),year:d.year,month:d.month,day:d.day,offset,sunrise:crossing(-1),sunset:crossing(1),
    east,up,south,altitude:Math.asin(up)/deg,moon:lunar.phase,lunar}
}
export function formatTime(m:number){
  const t=(Math.floor(m)+1440)%1440
  return (Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t<720?' AM':' PM')
}
export function condition(code:number):Sky{
  if([71,73,75,77,85,86].includes(code))return 'Snow'
  if(code>=51)return 'Rain'
  if(code===45||code===48)return 'Fog'
  return code>=3?'Overcast':code===0?'Clear':'Partly cloudy'
}
export function settings(input:unknown):Preference{
  if(!input||typeof input!=='object')return {}
  const {sky,minute}=input as Preference
  return {sky:sky&&skies.includes(sky)?sky:undefined,minute:typeof minute==='number'&&Number.isInteger(minute)&&minute>=0&&minute<1440?minute:undefined}
}
export function outlook(sun:ReturnType<typeof waterlooSun>,report?:Report|null,override?:Sky){
  const source=override?undefined:report
  const sky=override??(source?condition(source.code):'Partly cloudy')
  const clouds=source?clamp(source.cloud/100,0,1):sky==='Clear'?0:sky==='Partly cloudy'?.45:1
  const wind=clamp((source?.wind??(sky==='Rain'?18:9))/3.6,0,25)
  const a=((source?.direction??257)%360)*deg
  const severity=source?clamp(.204+Math.sqrt(source.rate)*.342,.27,1):.86
  const snow=sky==='Snow'?severity:0,rain=sky==='Rain'?severity:0
  const cloud=sky==='Fog'?1:Math.max(clouds,snow||rain?.83:0)
  const celsius=source?.celsius??(sky==='Snow'?-3:sky==='Rain'?9:19)
  return {sky,cloud,snow,rain,celsius,mist:sky==='Fog'?1:Math.max(rain*.26,snow*.42),storm:(source?.code??0)>=95,
    windX:-wind*Math.sin(a)||0,windZ:wind*Math.cos(a)||0,...sun}
}
export type Presentation=Readonly<{gain:number,dryMist:number}>
export type Conditions=ReturnType<typeof outlook>&{simulated?:boolean,presentation?:Presentation,wetness?:number,snowDepthM?:number,reported?:boolean}

const key='waterloo.atmosphere.v1'
export class Waterloo {
  choice:Preference={}
  report?:Report|null
  status:'connecting'|'live'|'cached'|'offline'='connecting'
  private skew=0
  private next=0
  private scheduled=0
  private loading=false
  value:Conditions=outlook(waterlooSun(Date.now()))
  onChange=()=>{}
  constructor(detached=false){
    if(detached)return
    try{this.choice=settings(JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
    this.tick(true)
  }
  environment?:(epoch:number,raw:Conditions)=>Conditions
  projection?:()=>number
  sampleFixture?:()=>void
  fixture?:(choice:Preference)=>void
  select?:(minute?:number)=>void
  wall(){return Date.now()+this.skew}
  project(epoch:number,force=false){
    const old=this.value
    const raw=outlook(waterlooSun(epoch),this.report,this.choice.sky)
    this.value=this.environment?.(epoch,raw)??raw
    const v=this.value
    if(force||old.simulated!==v.simulated||old.reported!==v.reported||old.day!==v.day||old.offset!==v.offset||old.sky!==v.sky||Math.floor(old.minute)!==Math.floor(v.minute))this.onChange()
  }
  set(choice:Preference,fixture=true,persist=true){
    if(fixture)this.fixture?.(settings(choice))
    this.choice=settings(choice)
    if(persist)try{localStorage.setItem(key,JSON.stringify(this.choice))}catch{}
    this.tick(true,false)
  }
  tick(force=false,fixture=true){
    if(force&&fixture)this.sampleFixture?.()
    const at=Date.now()
    if(!force&&at>=this.next-1400&&at<this.next)return
    this.next=at+1000
    if(!this.loading&&(at>=this.scheduled||this.scheduled-at>610000))void this.refresh()
    const epoch=this.wall(),age=this.report?epoch-this.report.time:Infinity
    if(this.report&&age>10800000){this.report=null;this.status='offline'}
    else if(this.report&&age>(this.report.source==='CYKF'?92:55)*60000)this.status='cached'
    const old=this.value
    if(this.projection)return this.project(this.projection(),force)
    this.value=outlook(waterlooSun(epoch,this.choice.minute),this.report,this.choice.sky)
    if(force||Math.floor(old.minute)!==Math.floor(this.value.minute))this.onChange()
  }
  accept(packet:Snapshot){
    const c=packet.report
    if(!c||![c.time,c.wind,c.direction,c.code,c.rate,c.cloud,c.celsius].every(Number.isFinite))throw Error('Invalid report')
    if(!['Open-Meteo','CYKF'].includes(c.source)||c.wind<0||c.wind>400||Math.abs(c.celsius)>70||c.cloud<0||c.cloud>100||
      c.code<0||c.code>99||c.rate<0||c.time>this.wall()+600000||this.wall()-c.time>10800000)throw Error('Invalid report')
    this.report=c.rate>1000?{...c,rate:1000,saturated:true}:c
    this.status=packet.stale?'cached':'live'
  }
  async refresh(){
    if(this.loading)return
    this.loading=true
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),12500)
    try{
      const r=await fetch('/conditions',{cache:'no-store',signal:controller.signal})
      if(!r.ok)throw Error('No report')
      const packet:Snapshot=await r.json()
      if(Number.isFinite(packet.clock))this.skew=packet.clock-Date.now()
      this.accept(packet)
    }catch{
      this.status=this.report?'cached':'offline'
    }finally{
      clearTimeout(timer)
      this.scheduled=Date.now()+(this.status==='live'?570000:125000)
      this.loading=false
      this.tick(true,false)
    }
  }
}
