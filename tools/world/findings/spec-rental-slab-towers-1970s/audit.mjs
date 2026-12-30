// From source with Node 24. Optional --cities reads public ArcGIS layers without caching them.
import {execFileSync} from 'node:child_process'
import {globSync,readFileSync} from 'node:fs'
import {data,plan} from '../../../../tests/world.mjs'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {local} from '../../../../src/geo.ts'
import {measure} from '../../../things/building-classification/classify.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'

const band=n=>Number.isInteger(n)&&n>=8&&n<=20
const count=(xs,key)=>Object.fromEntries(Object.entries(Object.groupBy(xs,key)).map(([k,v])=>[k,v.length]))
const db=readBuildings('.',true),rows=db.rows(),blocks=data.blocks.filter(b=>band(b.levels))
console.log(data.date,data.blocks.length,blocks.length,count(blocks,b=>b.kind),count(blocks,b=>b.city?.style))
console.log(rows.length,count(rows,b=>b.city),count(rows.filter(r=>band(r.attributes.storeys)),r=>r.attributes.type))
const ids=[67691550,43352674,133940315,67691689,43325843,693974820,693974821]
for(const id of ids){
  const {b,doors,edges,origin}=plan.layouts.find(l=>l.b.id===id)
  const a=db.byAlias('campus',id).attributes
  console.log(id,b.levels,b.h,b.base,origin,measure([b.p,...b.holes??[]]),a.storeys,a.era,a.unitCount,a.cladding,doors.length)
  for(const e of edges){
    const d=lobbyDoor(b,e)
    if(d)console.log('front',local(e.x,e.z,e.yaw,d.x,0),e.yaw,d.w,plan.terrain.at(...local(e.x,e.z,e.yaw,d.x,.162)))
  }
}
console.log('parking row sizes',data.parking.filter(p=>p.lot===256094975).map(p=>p.n))
const reads=globSync('design/wishlist/*.json').flatMap(f=>JSON.parse(readFileSync(f)))
console.log('consumers',reads.filter(x=>x.deps?.includes('rental-slab-towers-1970s')).map(x=>x.id))
const files=globSync('{src,tools,tests}/**/*.{ts,js,mjs,py}').sort().filter(f=>!f.includes('/spec-rental-slab-towers-1970s/'))
const hook=/\b(citySkin|cityOutline|CitySkyline|lobbyDoor|lobbyOpening|streetEntry|43352674|67691550|133940315)\b|door-handling\/mounts|\bviewCast\b|\bnew Architecture\b/
console.log('legacy readers',files.filter(f=>hook.test(readFileSync(f,'utf8'))).join(' '))
if(process.argv.includes('--cities')){
  for(const [host,key,fields] of [
    ['https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3','FIRE_STOREYS',
      'OBJECTID,GLOBALID,CIVIC_ADDR,STATUS,FIRE_STOREYS,FULL_STOREYS_MPAC,YEAR_BUILT_MPAC,UPDATE_DATE'],
    ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0','STORIES',
      'BUILDINGID,STATUS,SUBCATEGORY,STORIES,LOCATION,UNITS,YEAR_BUILT,YEAR_BUILT_DESC,MPAC_LAND_USE,UPDATE_DATE']
  ]){
    const params=new URLSearchParams({where:key+' >= 8 AND '+key+' <= 20',returnGeometry:'true',outFields:fields,outSR:'26917',f:'json'})
    const url=host+'/query?'+params
    console.log(url)
    const result=JSON.parse(execFileSync('curl',['-fsSL','--max-time','60',url],{maxBuffer:16000000}))
    if(result.error||result.exceededTransferLimit||!result.features?.length)throw Error('Incomplete '+host)
    const all=result.features.map(({geometry,attributes:a})=>{
      const rings=geometry.rings.map(r=>r.map(p=>project(p,'EPSG:26917').map(v=>v/100)))
      const centre=[0,1].map(j=>{
        const xs=rings[0].map(p=>p[j])
        return (Math.min(...xs)+Math.max(...xs))/2
      })
      return {...a,centre,...measure(rings)}
    })
    console.log(all.length,count(all,r=>r.STATUS))
    const active=all.filter(r=>r.STATUS==='ACTIVE'&&r.SUBCATEGORY==='APARTMENT')
    if(key==='STORIES'){
      const period=active.filter(r=>r.YEAR_BUILT>=1960&&r.YEAR_BUILT<=1989)
      const pool=period.filter(r=>/^34[01]/.test(r.MPAC_LAND_USE))
      console.log(active.length,period.length,pool.length,count(pool,r=>r.YEAR_BUILT_DESC),count(pool,r=>r.aspect>=1.8?'slab':'point'))
    }
    for(const r of all.filter(r=>[29887,34686,31419,30329,37737,30188,2019346,2017471,2010891].includes(r.BUILDINGID??r.OBJECTID)))
      console.log(r)
  }
}
