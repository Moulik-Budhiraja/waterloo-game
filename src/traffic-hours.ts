// Average vehicles per complete daylight hour on Ring Road. Pooled GSC
// and DC sensors, 8 Sep to 4 Dec 2026. See tools/streets-hours.mjs.
const ring=[
  [334,300,249,250,234,248,245,244,268],
  [74,107,129,133,144,165,154,154,148],
  [42,59,69,92,107,110,119,114,126]
]
// Region of Waterloo arterial profile, Exhibit 4.7 of the GTA West
// corridor conditions study. This supplies the overnight shape because
// the campus optical counters cannot measure traffic in darkness.
const regional=[
  152,66,46,29,49,185,600,1080,1572,1356,1232,1356,
  1612,1539,1656,1832,1975,2066,1825,1488,988,761,468,282
]
const peak=Math.max(...regional)
const street=regional.map(n=>n/peak)
// Local morning to evening ratio at Columbia and Albert in term.
street[8]=2492/3092
const weekendVolume=18502/24280
const sum=(q:number[])=>q.reduce((a,b)=>a+b,0)
const days=ring.map((counts,i)=>{
  const stops=street.map((n,h)=>{
    const daylight=counts[h-8]
    if(daylight!==undefined)return daylight/ring[0][0]
    const edge=h<8?0:8
    return n*counts[edge]/(ring[0][0]*street[edge+8])
  })
  // Use the observed later weekend start, normalised to the regional
  // weekend total. The campus pattern applies only to campus feeders.
  const shape=street.map((n,h)=>.5*(n+stops[h]))
  const scale=sum(street)*weekendVolume/sum(shape)
  return {ring:stops,street:i?shape.map(n=>n*scale):street}
})

// Each observation represents an hour, centred on its half hour.
// Interpolate through midnight, including the Friday/Saturday boundary.
export function trafficDemand(localHour:number,dayOfWeek:number,campus=false){
  if(!Number.isFinite(localHour))return 1
  if(!Number.isInteger(dayOfWeek))dayOfWeek=3
  const hour=localHour-.5,a=Math.floor(hour),f=hour-a
  const read=(h:number)=>{
    const day=((dayOfWeek+Math.floor(h/24))%7+7)%7
    const table=days[day===0?2:day===6?1:0]
    return (campus?table.ring:table.street)[(h%24+24)%24]
  }
  return (1-f)*read(a)+f*read(a+1)
}
