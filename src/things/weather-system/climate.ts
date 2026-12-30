import {freeze,integer} from '../game-clock/calendar.ts'

// ECCC monthly normals, checked 2026-12-20. Precipitation is liquid equivalent.
// https://climate.weather.gc.ca/climate_normals/results_1991_2020_e.html?climate_id=6144239
// Kitchener/Waterloo 1991–2020 (23 years of precipitation, code D).
const wet=[17.7,12.9,13.2,13.5,13.4,12.7,13.2,11.2,12,14.7,14.8,15]
const mm=[66.3,46.1,57,81.2,80.2,80.5,96.2,67.2,75.2,71,74.9,54.9]
const temperature=[-6.3,-5.9,-.8,5.9,12.6,17.8,20.2,19.1,15.2,8.8,2.6,-2.8]
const speed=[16.5,16.2,15.7,15.7,13.6,11.5,10.7,9.9,10.9,13.4,15,16.2]
const bearing=[270,270,315,90,315,315,315,315,315,270,270,270]
// https://climate.weather.gc.ca/climate_normals/results_1981_2010_e.html?climate_id=6149387
// Waterloo Wellington A 1981–2010 (1981–2002 observations, code C).
const snow=[16.1,11.9,9,3.3,.18,0,0,0,0,.91,6.5,14.4]
const cm=[43.7,30.3,26.5,7.3,.4,0,0,0,0,1.4,13,37.2]
const rain=[5.6,5,6.9,11.5,12.4,12,10.6,10.7,12.2,13.7,11.6,6.9]
// Model assumptions, not station frequencies.
const freezing=[.16,.16,.1,.02,0,0,0,0,0,.01,.06,.14]
const thunder=[0,0,.05,.2,.5,.8,.9,.8,.5,.15,.02,0]
const hundredths=(n:number)=>Math.round(n*100)
export const rows=freeze(wet.map((wetDays,i)=>{
  const w=hundredths(wetDays),s=hundredths(snow[i]),r=Math.min(w,Math.max(w-s,hundredths(rain[i])))
  const v=speed[i]/3.6,a=bearing[i]*Math.PI/180
  return {month:i+1,wetDays,waterMm:mm[i],snowDays:snow[i],snowCm:cm[i],rainDays:rain[i],
    liquidDays:r/100,bothDays:(s+r-w)/100,celsius:temperature[i],speedKmh:speed[i],bearing:bearing[i],
    wind:[-v*Math.sin(a),v*Math.cos(a)] as const,freezing:freezing[i],thunder:thunder[i],
    fog:(i>=2&&i<=4||i>=8&&i<=10) ? .08 : .04,haze:i>=5&&i<=8 ? .06 : .01}
}))
export type Row=typeof rows[number]
export function validateClimate(data:readonly Row[]=rows){
  if(data.length!==12)throw RangeError('Expected twelve normals')
  for(let i=0;i<12;i++){
    const r=data[i],d=new Date(Date.UTC(2026,i+1,0)).getUTCDate()
    if(!r||r.month!==i+1||!Object.values(r).flat().every(Number.isFinite)||
      !(0<=r.bothDays&&r.bothDays<=Math.min(r.snowDays,r.liquidDays)&&r.snowDays<r.wetDays&&
        r.liquidDays<=r.wetDays&&r.wetDays<d&&r.rainDays>=0&&r.rainDays<=d&&
        hundredths(r.snowDays)+hundredths(r.liquidDays)-hundredths(r.wetDays)===hundredths(r.bothDays)&&
        (r.snowDays===0?r.snowCm===0:r.snowCm/r.snowDays>=.8)&&
        (r.waterMm-r.snowCm)/r.liquidDays>=.8&&Math.abs(r.celsius)<=70&&
        r.speedKmh>=0&&r.wind?.length===2&&Math.abs(Math.hypot(...r.wind)-r.speedKmh/3.6)<1e-9&&Math.hypot(...r.wind)*3<=25&&[90,270,315].includes(r.bearing)&&
        [r.freezing,r.thunder,r.fog,r.haze].every(p=>p>=0&&p<=1)&&r.fog+r.haze<1&&
        (i<5||i>8||r.snowDays+r.freezing===0)))throw RangeError('Invalid normal for month '+(i+1))
  }
}
export function unsigned(seed:number){return integer(seed,0,0xffffffff)}
export function randomSeed(){
  try{return globalThis.crypto.getRandomValues(new Uint32Array(1))[0]}catch{return 17}
}
export function draw(seed:number,key:number,stream:number){
  let x=seed^Math.imul(key,0x9e3779b1)^Math.imul(stream,0x85ebca77)
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return ((x^(x>>>16))>>>0)/4294967296
}
export function multiplier(x:number){return x<.45?.25:x<.8?.75:x<.95?2.5:5}
export function classify(row:Row,days:number,u:number){
  // Divide integer boundaries once so an exact rational fixture always moves right.
  const both=u<hundredths(row.bothDays)/(100*days)
  const snow=u<hundredths(row.snowDays)/(100*days)
  return {snow,liquid:both||!snow&&u<hundredths(row.wetDays)/(100*days)}
}
export function background(row:Row,days:number,u:number){
  const fog=hundredths(row.fog),other=fog+hundredths(row.haze)
  if(u<fog/100)return 'fog'
  if(u<other/100)return 'haze'
  const d=days*100,w=hundredths(row.wetDays)
  const threshold=(n:number)=>(2*d*other+(100-other)*n)/(200*d)
  return u<threshold(d-w)?'clear':u<threshold(2*(d-w))?'few clouds':u<threshold(2*d-w)?'broken':'overcast'
}
export function snowKind(row:Row,m:number,u:number){
  if((row.month>=11||row.month<=3)&&m>=.75&&u<.12)return 'blowing snow'
  return m<1?'flurries':'steady snow'
}
export function liquidKind(row:Row,m:number,ice:number,storm:number){
  if(ice<row.freezing)return 'freezing rain'
  if(m>=2.5&&storm<row.thunder)return 'thunderstorm'
  return m===.25?'drizzle':'rain'
}
export type Kind=ReturnType<typeof snowKind>|ReturnType<typeof liquidKind>
