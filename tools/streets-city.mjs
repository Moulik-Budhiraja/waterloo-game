// Compact reproducible cache for the offline map builder. The Roads and
// CyclingInfrastructure layers stay separate for cross-checking the survey.
// node tools/streets-city.mjs <directory from streets-source.mjs>
import {writeFileSync} from 'node:fs'
import {loadCity} from './streets-source.mjs'
import {center} from './elevation.mjs'
import {distSq} from '../src/geo.ts'

const inside=([x,z])=>Math.hypot(x-center[0],z-center[1])<1080
function simplify(points){
  const p=points.slice()
  for(let i=p.length-2;i>0;i--){
    if(distSq(...p[i],p[i-1],p[i+1])<.065**2)p.splice(i,1)
  }
  return p
}
export function compact(dir){
  const read=key=>loadCity(dir,key).filter(({p})=>p.some(inside))
  return {
    walks:read('Sidewalks').filter(o=>o.STATUS==='Active').map(o=>[o.SURFACE.toLowerCase(),simplify(o.p)]),
    drains:read('Stormwater_Catch_Basins').filter(o=>o.LIFECYCLESTATUS==='Active'&&!o.ASSET_TYPE.includes('Ditch'))
      .map(o=>[...o.p[0],Number(o.ASSET_TYPE.startsWith('Double'))]),
    hydrants:read('Water_Distribution_Hydrants').filter(o=>o.LIFECYCLESTATUS==='Active').map(o=>[...o.p[0],o.COLOUR_CODE])
  }
}
if(import.meta.main){
  const [dir,file]=process.argv.slice(2)
  const data=compact(dir)
  writeFileSync(file||new URL('./streets-city.json',import.meta.url),JSON.stringify(data)+'\n')
  console.log(Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.length])))
}
