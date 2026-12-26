// Read the same pinned roads and map as the game. No network or file writes.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {load} from '../../wishlist.mjs'
import {inRing} from '../../../../src/geo.ts'
import {surveyGuide} from '../../../streets-survey.mjs'
import {point} from '../../../elevation.mjs'
import proj4 from 'proj4'

const read=path=>JSON.parse(readFileSync(path))
const {streetPlan:{patches,curbs},tiles,date,trees,streets}=read('public/assets/campus.json')
const counts=(rows,fn)=>Object.fromEntries(Object.entries(Object.groupBy(rows,fn)).map(([k,v])=>[k,v.length]))
const connected=load().filter(w=>w.deps.includes('boulevards-and-verges')).map(w=>w.id)
console.log({date,tiles:tiles.length,connected,trees:trees.length,curbs:curbs.length,streets:counts(streets,r=>r.type)})
const loops=new Set(curbs.filter(p=>String(p[0])===String(p.at(-1))).map(p=>JSON.stringify(p.slice(0,-1))))
const matching=patches.filter(r=>loops.has(JSON.stringify(r.p)))
console.log('all',patches.length,counts(patches,r=>r.surface),'identical closed curb',matching.length,counts(matching,r=>r.surface))
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const [key,s,v] of [['albert',520,10],['columbia',385,-1],['columbia',385,-12.4]]){
  const g=surveyGuide(key),[x,z]=g.at(s,v),[a,b]=g.at(s+1,v)
  console.log(key,{x,z,yaw:Math.atan2(x-a,z-b),utm:utm.forward([-80.542+x/80920,43.47-z/111110]),
    patches:patches.flatMap((r,i)=>inRing(x,z,r.p)?[i]:[])})
}
const dir='tools/things/street-furniture-survey/'
const seen=new Map()
for(const f of readdirSync(dir).filter(n=>/^(ways-[kw]|[wk]-roads)-.*\.json\.gz$/.test(n))){
  const j=JSON.parse(gunzipSync(readFileSync(dir+f)))
  if(!j.elements){
    const rows=j.data.flatMap(p=>p.features)
    console.log(f.slice(0,7),rows.length)
    continue
  }
  const ways=j.elements.filter(({tags:t})=>t&&(
    t.highway==='motorway'&&['Conestoga Parkway','Highway 401'].includes(t.name)||
    t.highway==='secondary'&&/^Northfield Drive( East| West)?$/.test(t.name)))
  console.log(f.slice(0,6),counts(ways,w=>w.tags.name))
  for(const way of ways)seen.set(way.id,way)
}
for(const [name,ways] of Object.entries(Object.groupBy([...seen.values()],w=>w.tags.name))){
  let metres=0
  for(const way of ways){
    let prior
    for(const {lon,lat} of way.geometry){
      const p=point(lon,lat)
      if(prior)metres+=Math.hypot(p[0]-prior[0],p[1]-prior[1])
      prior=p
    }
  }
  console.log(name,ways.length,'m',metres.toFixed(3),'bridges',ways.filter(w=>w.tags.bridge==='yes').length)
  const mid=ways.filter(w=>w.tags.bridge!=='yes').sort((a,b)=>b.geometry.length-a.geometry.length)[0]
  if(mid){
    const {lon,lat}=mid.geometry[mid.geometry.length>>1]
    console.log('control',mid.id,lon,lat,utm.forward([lon,lat]),point(lon,lat))
  }
}
