// node tools/city-address.mjs <survey cache> <campus.json> <output.json>
// Regional Municipality of Waterloo public, primary civic address points.
import {region,regionKey} from './city-region.mjs'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {point} from './elevation.mjs'
import {insideWorld,Grid,bounds,inRing} from '../src/geo.ts'
import {edgeFrame} from '../src/layout.ts'
import {homeEntries,homes} from '../src/city-homes.ts'
import {lobbyDoor} from '../src/city-entries.ts'

const addresses='https://services.arcgis.com/ExP11I9o3OS7Krz9/ArcGIS/rest/services/Address/FeatureServer/0/query'
function survey(dir){
  mkdirSync(dir,{recursive:true})
  const records=new Map()
  for(let i=0;;i++){
    const file=join(dir,'addr-'+regionKey+'-'+i+'.geojson')
    const count=1000
    if(!existsSync(file)){
      const query=new URLSearchParams({
        geometry:region,geometryType:'esriGeometryEnvelope',outSR:'4326',inSR:'4326',
        where:'UnitNumber is null',outFields:'OBJECTID,FullStreetName,AddressNumber,LifeStatus,IsPrimary,AddressPointType',
        resultOffset:i*count,resultRecordCount:count,orderByFields:'OBJECTID ASC',f:'geojson'
      })
      execFileSync('curl',['-fsSL','--max-time','90','--retry','3',addresses+'?'+query,'-o',file+'.part'])
      renameSync(file+'.part',file)
    }
    const {features}=JSON.parse(readFileSync(file))
    if(!features)throw Error('Invalid civic address response at '+file)
    const before=records.size
    for(const {geometry:g,properties:t} of features)if(g)records.set(t.OBJECTID,{p:point(...g.coordinates),t})
    if(features.length<count)break
    if(records.size===before)throw Error('Address pagination stopped at '+file)
  }
  return [...records.values()].filter(({t})=>t.LifeStatus==='Active'&&t.IsPrimary==='Yes'&&t.AddressPointType==='Building')
}

const contains=(b,x,z)=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p))
function eligible(b){
  const c=b.city
  if(!c?.front||b.lifted||b.ref||b.shop||b.visit||b.kind==='dormitory')return false
  if(['campus','garage','courtyards','rev','village','uwp','king','link'].includes(c.style))return false
  if(!insideWorld(...c.front,-37))return false
  const n=edgeFrame(b.p).reduce((n,e)=>n+(homes.has(c.style)?
    homeEntries(b,e).filter(d=>!d.garage).length:Number(!!lobbyDoor(b,e))),0)
  return n===1
}

// No nearest-neighbour guesses. Keep one point inside a single footprint
// with a single above-ground front entrance. Recheck after any map edits.
export function addressNumbers(blocks,points){
  const grid=new Grid(27),matches=new Map(),result={}
  // The address point denotes the street building, including any ground
  // floor tenants sharing it. Their individual numbers are suite labels.
  const units=new Set(blocks.flatMap(b=>b.city?.retail??[]))
  for(const b of blocks)if(!b.lifted&&!units.has(b.id))grid.addBox(b,bounds(b.p))
  for(const [x,z,label] of points){
    const owners=(grid.at(x,z)??[]).filter(b=>contains(b,x,z))
    if(owners.length!==1)continue
    const b=owners[0]
    matches.set(b,matches.has(b)?null:[x,z,label])
  }
  for(const [b,row] of matches)if(row&&eligible(b)&&/^[1-9][0-9]{0,3}[A-Z]?$/.test(row[2]))result[b.id]=row
  return result
}

if(import.meta.main){
  const [dir,file,out]=process.argv.slice(2)
  const records=survey(dir),data=JSON.parse(readFileSync(file))
  const numbers=addressNumbers(data.blocks,records.map(({p,t})=>[...p,String(t.AddressNumber)]))
  const rows=Object.values(numbers).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  console.log(records.length,'surveyed addresses,',rows.length,'unique front doors')
  writeFileSync(out,JSON.stringify(rows)+'\n')
}
