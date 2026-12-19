// Run from the source root. Print direct consumers and the time-related compatibility surface.
import {load} from '../../wishlist.mjs'
import {rail,pickups} from '../../../../src/ion-day.ts'
import {readFileSync,readdirSync} from 'node:fs'

const consumers=load().filter(i=>i.deps.includes('game-clock')).map(i=>i.id).sort()
const imports=/\/(weather|conditions|household|neighbours|traffic-hours|ion|ion-day|transit|shift|shifts|duty|picnic|picnic-view|learning|supply|repairs|recovery|handset|trail-host|device-services|fleet-world|home-life|yard-life)\.(ts|mjs)['"]/
const readers=/\bwaterloo\.(?:set|value|tick|choice|atmosphere)|\bwaterlooSun\(|\.(?:workDay|clock|setMinute)\(|\b(?:timeOfDay|autoClock|dayOfWeek)\b|\.shift\.now|\b(?:clock|setMinute|workDay)\s*=|\.minute\b|\b(?:new Date\(\)|Date\.now\(\))/
const paths=[]
for(const root of ['src','tools','tests','public/assets']){
  for(const name of readdirSync(root,{recursive:true}).sort()){
    if(!/\.(?:mjs|ts|js)$/.test(name)||name.includes('spec-game-clock/'))continue
    const path=root+'/'+name
    const source=readFileSync(path,'utf8')
    if(imports.test(source)||readers.test(source)&&(root==='src'||/walk\b|waterloo\.|\.minute\b|dayOfWeek|timeOfDay|autoClock|\.setMinute\(/.test(source)))paths.push(path)
  }
}
const day=Date.UTC(2026,11,17)/86400000
console.log(JSON.stringify({count:consumers.length,consumers,paths,day,first:day*1440+599,last:(day+1)*1440+600,
 rail:rail.map(r=>r.length),bus:pickups.length,next:pickups.find(([sec])=>sec>36000),
 nextRail:rail[0].find(([,arr,dep])=>dep>=36000)},null,2))
