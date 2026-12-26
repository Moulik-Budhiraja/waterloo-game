// Run at the synchronized root. Counts are candidates before rendered exclusions.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {parking,names,byId} from '../../../../src/things/vehicle-framework/parking.ts'
import {railings,railEnds} from '../../../../src/coutts-steps.ts'
import {observer,campus} from '../../../../src/things/sun-moon-ephemeris/index.ts'
import {solarEstimate,rad} from '../../../../src/things/sun-moon-ephemeris/orbits.ts'
import {film} from '../../../../src/things/temperature-and-comfort/film.ts'

const map=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const rails=JSON.parse(readFileSync('public/assets/things/street-furniture-survey/placements/railings-and-handrails/manifest.json','utf8'))
const cover=readFileSync('public/assets/cover.bin')
const classes=Array(16).fill(0)
for(const n of cover){
  classes[n&15]++
  classes[n>>4]++
}
console.log({
  tiles:new Set(map.tiles).size,blocks:map.blocks.length,ids:new Set(map.blocks.map(b=>b.id)).size,
  cells:cover.length*2,rawLawn:classes[1],squareMetres:classes[1]/4,
  vehicles:byId.size,models:names.map(n=>[n,parking.filter(p=>p.model===n).length]),
  railings,railEnds,placementRows:rails.counts.total,gaps:rails.coverage.map(c=>[c.city,c.date,c.gaps.length]),
  dependents:load().filter(i=>i.deps.includes('frost-and-dew')).map(i=>i.id)
})
const {latitude,longitude}=observer(campus)
for(const date of ['2026-10-06','2026-07-08']){
  const start=Date.parse(date+'T00:00:00Z')
  const rise=solarEstimate(start,latitude*rad,longitude,-1,-50/60)
  console.log(date,'campus sunrise estimate (UTC)',new Date(start+rise*60000).toISOString())
}
for(const [celsius,humidityPct,contactC] of [[-2,100,-5],[16,100,13],[3,100,0],[3,100,-.01],[16,0,13],[.3,98,-2.7],[17.1,99,14.1]]){
  const sample={origins:{celsius:'pin',humidityPct:'pin'},celsius,humidityPct,wind:[0,0],precipitation:'none'}
  console.log(celsius,humidityPct,contactC,film(sample,{contactC,liquidMm:0,iceMm:0,hours:0}).condensation)
}
