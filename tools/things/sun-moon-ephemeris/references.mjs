// Optional independent refresh: node tools/things/sun-moon-ephemeris/references.mjs ../references
// Keep the original API responses next to the proof. The game and check.mjs run offline.
import assert from 'node:assert/strict'
import {mkdirSync,existsSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {createEphemeris} from '../../../src/things/sun-moon-ephemeris/index.ts'
import {verify} from './cases.mjs'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
async function reference(file,url){
  const path=resolve(out,file)
  if(existsSync(path))return readFileSync(path,'utf8')
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)})
  if(!response.ok)throw Error(url+' '+response.status)
  const text=await response.text()
  writeFileSync(path,text)
  return text
}
const rows=[]
for(const id of [10,301])for(const [start,end] of [['06-21','06-22'],['09-26','09-27'],['12-13','12-14']]){
  const params=new URLSearchParams({format:'text',COMMAND:"'"+id+"'",CENTER:"'coord@399'",COORD_TYPE:"'GEODETIC'",
    SITE_COORD:"'-80.5429,43.4704,0.335'",START_TIME:"'2026-"+start+"'",STOP_TIME:"'2026-"+end+"'",
    STEP_SIZE:"'6 h'",QUANTITIES:"'4,10'",APPARENT:"'AIRLESS'",CSV_FORMAT:"'YES'"})
  const text=await reference(id+'-'+start+'.txt','https://ssd.jpl.nasa.gov/api/horizons.api?'+params)
  const data=text.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n')
  assert.equal(data.length,5)
  for(const [i,line] of data.entries()){
    const [time,,,a,h,lit]=line.split(',')
    const t=Date.parse(time.trim()+' UTC')
    assert.equal(t,Date.parse('2026-'+start+'T00:00Z')+i*21600000)
    rows.push([id,new Date(t).toISOString().slice(0,16),Number(a),Number(h),Number(lit)])
  }
}
const clock=createClock(Date.parse('2026-06-21T17:24Z'))
const runtime=createEphemeris(clock,new AbortController().signal)
const {readings}=verify({n:3,rows},{service:()=>runtime.service,stats:runtime.stats},clock)
const errors=readings.filter(r=>r.body)
const maxAngle=id=>Math.max(...errors.filter(r=>r.body===id).map(r=>r.angle))
const local=[]
for(const [site,point,coords] of [['UW',{x:161.84,z:0},'43.47,-80.54'],['K',{x:4207.84,z:2222.2},'43.45,-80.49']]){
  for(const md of ['06-21','12-16','12-17','12-21']){
    const date='2026-'+md,tz=md==='06-21'?-4:-5
    const url='https://aa.usno.navy.mil/api/rstt/oneday?date='+date+'&coords='+coords+'&tz='+tz
    const raw=JSON.parse(await reference('usno-'+site+'-'+md+'.json',url))
    const {sundata,moondata,year,month,day}=raw.properties.data
    assert.equal(Date.UTC(year,month-1,day),Date.parse(date))
    assert.deepEqual(raw.geometry.coordinates,coords.split(',').map(Number).reverse())
    const r=runtime.service.day(point,date)
    for(const [kind,phen] of Object.entries({sunrise:'Rise',sunset:'Set',civilDawn:'Begin Civil Twilight',
      civilDusk:'End Civil Twilight',moonrise:'Rise',moonset:'Set'})){
      const lunar=kind.startsWith('moon')
      const expected=(lunar?moondata:sundata).filter(x=>x.phen===phen)
      assert.equal(r[kind].length,expected.length)
      for(const [i,{time}] of expected.entries()){
        const [h,m]=time.split(':').map(Number)
        const delta=r[kind][i].minute-60*h-m
        assert(Math.abs(delta)<=(lunar?3:2))
        local.push({site,date,kind,time,delta})
      }
    }
  }
}
const summary={rows:errors.length,sunDeg:maxAngle(10),moonDeg:maxAngle(301),litPoints:Math.max(...errors.map(r=>r.error)),
  events:local.length,maxMinutes:Math.max(...local.map(r=>Math.abs(r.delta)))}
writeFileSync(resolve(out,'comparison.json'),JSON.stringify({summary,errors,local},null,2))
console.log(summary)
runtime.stop()
clock.stop()
