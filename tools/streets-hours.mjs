// Reproduce the two daylight traces used in src/traffic-hours.ts.
// node tools/streets-hours.mjs <cache> [report.json]
// Campus Intersection Study (UW DataHub), 15-minute motor vehicle counts.
// Optical sensors show sustained zeroes in darkness. Do not fit those hours.
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const [dir,destination]=process.argv.slice(2)
if(!dir)throw Error('Pass a cache directory')
mkdirSync(dir,{recursive:true})
const start='2026-09-08',end='2026-12-05',sensors=[]
for(const id of ['T1','T4']){
  const url=new URL('https://datahub.uwaterloo.ca/api/studies/mapping-mobility/series')
  url.search=new URLSearchParams({sensor_id:id,start,end,day_type:'all',vehicle_type:'all_motor_vehicles'})
  const file=join(dir,'ring-'+id+'-'+start+'-'+end+'.json')
  const data=existsSync(file)?JSON.parse(readFileSync(file)):await fetch(url).then(r=>{
    if(!r.ok)throw Error('DataHub HTTP '+r.status)
    return r.json()
  })
  if(data.query.start!==start||data.query.end_exclusive!==end||data.query.vehicle_type!=='all_motor_vehicles'||
    data.query.timezone!=='America/Toronto'||data.query.interval!=='15min')throw Error('Unexpected count period')
  if(!existsSync(file))writeFileSync(file,JSON.stringify(data))
  const observations=new Map()
  for(const row of data.rows){
    if(!row.quality_ok||row.uptime_pct<80||!Number.isFinite(row.vehicles))continue
    const key=row.timestamp_local.slice(0,13)
    if(!observations.has(key))observations.set(key,new Map())
    observations.get(key).set(row.timestamp_local.slice(14,16),row.vehicles)
  }
  const cells=Array.from({length:3},()=>Array.from({length:9},()=>[]))
  for(const [date,minutes] of observations){
    const hour=+date.slice(11)
    if(minutes.size!==4||hour<8||hour>16)continue
    const day=new Date(date.slice(0,10)).getUTCDay()
    cells[day===0?2:day===6?1:0][hour-8].push([...minutes.values()].reduce((a,b)=>a+b))
  }
  const traces=cells.map(day=>day.map(v=>{
    if(v.length<5)throw Error('Insufficient complete daylight hours')
    return Math.round(v.reduce((a,b)=>a+b)/v.length)
  }))
  sensors.push({id,name:data.sensor.name,url:String(url),traces,complete:cells.map(day=>day.map(v=>v.length))})
}
const ring=sensors[0].traces.map((day,d)=>day.map((a,h)=>a+sensors[1].traces[d][h]))
console.table(ring)
if(destination)writeFileSync(destination,JSON.stringify({sensors,ring})+'\n')

// Evening and early morning are estimated from the separate 24-hour
// vehicle trace for Regional Road 24 at Maple Grove Road, Ontario GTA
// West Transportation and Economic Conditions (Dec 2010), exhibit 4.7,
// p.49. Reading its vector line against the y-axis gives 24,215 vpd vs
// 24,280 tabulated. Weekend daily total is 18,502. Local rush-hour split
// is from 143 Columbia Street West TIS Update (Oct 2025), table 2.2.
// https://highway413.ca/en/wp-content/uploads/2018/11/GTA_West_Trans_Existing_Conditions_Jan-27-11.pdf
// https://hdp-ca-prod-app-wr-engage-files.s3.ca-central-1.amazonaws.com/1017/7989/5772/h_Transportation_Impact_Study_Update_143_Columbia.pdf
