import {random} from '../../geo.ts'
import {day,freeze,integer,key} from '../game-clock/calendar.ts'

// ECCC 6144239, 1991–2020 daily normals and 2021–25 paired hourly means
// (06:00 and 15:00 LST). See tools/world/findings/spec-temperature-and-comfort/station.py.
const lows=[-10.3,-10.3,-5.6,.1,6.2,11.5,13.7,12.7,8.7,3.4,-1.6,-6.3]
const highs=[-2.3,-1.4,4.1,11.6,19,24.1,26.6,25.5,21.6,14.1,6.8,.7]
const mornings=[85.2,82.5,83.2,83.7,87.3,87.6,95.6,96.3,95.9,91.7,86.7,85.1]
const afternoons=[75.3,67.4,61.1,55.4,53.4,55.5,55.5,57,55.8,60.5,66.5,76.7]
const hour=3600000,offset=5*hour

export function checkDraw(draw:number|null){
  if(draw!==null&&(!Number.isFinite(draw)||draw<0||draw>=1))throw RangeError('Invalid spell draw')
}

// Frequencies estimated from complete days through November 2026. Durations
// and offsets are simulation choices. Each block consumes only its own draw.
function spell(month:number,r:number){
  if(month===7||month===8){
    const width=month===7?45/181:36/177
    if(r<width)return 'humid'
    if(r<2*width)return 'cool'
    return 'ordinary'
  }
  if(month===1&&r<2/186||month===2&&r<2/167)return 'cold snap'
  return r<.25?'chilly':r>=.75?'warm':'ordinary'
}

const departures={'cold snap':-18,humid:4,cool:-4,chilly:-2,warm:2,ordinary:0}

function daily(midnight:number,override:number|null){
  const date=new Date(midnight),year=date.getUTCFullYear(),m=date.getUTCMonth(),d=date.getUTCDate()
  const seed=10000*year+100*(m+1)+Math.floor((d-1)/2)
  const draw=override??random(seed)()
  const choice=spell(m+1,draw),deltaC=departures[choice]
  const left=d<15?m-1:m
  const start=Date.UTC(year,left,15),end=Date.UTC(year,left+1,15)
  const fraction=(midnight-start)/(end-start)
  function normal(row:number[]){
    const a=row[(left+12)%12],b=row[(left+1)%12]
    return a+(b-a)*fraction
  }
  const common={date:date.toISOString().split('T')[0],seed,draw,spell:choice,deltaC}
  function anchor(high:boolean){
    const deltaPct=high&&choice==='humid'?10:0
    return {...common,instant:midnight+offset+(high?15:6)*hour,deltaPct,
      celsius:normal(high?highs:lows)+deltaC,humidityPct:normal(high?afternoons:mornings)+deltaPct}
  }
  return {low:anchor(false),high:anchor(true)}
}

// Phenology revisits the first fortnight of March and September on each
// environment publication. Keep two years of validated station days.
type StationDay=ReturnType<typeof daily>
const recent=new Map<string,{draw:number|null,value:StationDay}>()
export function anchors(standardDate:string,draw:number|null=null):StationDay{
  checkDraw(draw)
  const entry=recent.get(standardDate)
  if(entry&&Object.is(entry.draw,draw)){
    const {low,high}=entry.value
    return Object.freeze({low:Object.freeze({...low}),high:Object.freeze({...high})})
  }
  const value=freeze(daily(key(standardDate)*day,draw))
  if(!entry&&recent.size>=56)recent.clear()
  recent.set(standardDate,{draw,value})
  return value
}

// Use a fixed UTC−5 station calendar even at Toronto's spring gap and fall
// fold. Only the query must be playable. Its neighbours can be in 1999/10000.
export function curve(instant:number,draw:number|null=null){
  integer(instant)
  checkDraw(draw)
  const station=instant-offset,midnight=Math.floor(station/day)*day
  const elapsed=station-midnight,today=daily(midnight,draw)
  const from=elapsed<6*hour?daily(midnight-day,draw).high:elapsed<15*hour?today.low:today.high
  const to=elapsed<6*hour?today.low:elapsed<15*hour?today.high:daily(midnight+day,draw).low
  const u=(instant-from.instant)/(to.instant-from.instant)
  const weight=(1-Math.cos(Math.PI*u))/2
  return freeze({instant,from,to,weight,celsius:from.celsius+(to.celsius-from.celsius)*weight,
    humidityPct:from.humidityPct+(to.humidityPct-from.humidityPct)*weight})
}
