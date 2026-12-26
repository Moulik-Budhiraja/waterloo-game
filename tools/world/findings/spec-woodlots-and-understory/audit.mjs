// Run at the source root with Node 24. Optionally supply the two saved responses in order.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {bounds,inRing,insideWorld,winding} from '../../../../src/geo.ts'
import {lawnAt} from '../../../../src/grass.ts'
import {load} from '../../wishlist.mjs'

const root='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
async function read(index,layer,where,outFields,extra={}){
  const query=new URLSearchParams({where,outFields,returnGeometry:false,...extra,f:'json'})
  const file=process.argv[index]
  const q=file?JSON.parse(readFileSync(file)):await (await fetch(root+layer+'/FeatureServer/0/query?'+query,
    {signal:AbortSignal.timeout(30000)})).json()
  assert(!q.error&&!q.exceededTransferLimit&&q.features?.length)
  return q.features.map(f=>f.attributes)
}
const rows=await read(2,'Park_Natural_Area_Ecological_Land_Classification','1=1','*')
assert.equal(new Set(rows.map(r=>r.OBJECTID)).size,rows.length)
const active=rows.filter(r=>r.STATUS==='ACTIVE')
const classify=code=>/^FO/.test(code)?'forest':/^WO/.test(code)?'woodland':/^TAGM[123]$/.test(code)?'plantation':
  /^SW[CDM]/.test(code)?'swamp':code==='THDM2-6'?'buckthorn':'other'
const summary=a=>[a.length,new Set(a.map(r=>r.PARKNATURALAREAELCID)).size,new Set(a.map(r=>r.PARKNAME)).size,
  a.reduce((n,r)=>n+r.Shape__Area,0)]
console.log('all, active',rows.length,active.length)
for(const [k,a] of Object.entries(Object.groupBy(active,r=>classify(r.ELC_CODE))).sort())console.log(k,summary(a))
const dry=active.filter(r=>['forest','woodland','plantation'].includes(classify(r.ELC_CODE)))
console.log('dry search',summary(dry))
for(const name of ['Steckle Woods',"Tilt's Bush",'Homer Watson Park','Natchez Woods']){
  const a=dry.filter(r=>r.PARKNAME===name)
  console.log(name,summary(a),a.map(r=>r.PARKNATURALAREAELCID+'='+r.ELC_CODE).sort().join(' '))
}
for(const key of ['FODM5-2','FOCM3','FOCM4-1','FOMM3-2','THDM2-6'])
  console.log(key,summary(active.filter(r=>r.ELC_CODE===key)))
console.log('marsh',active.filter(r=>r.PARKNATURALAREAELCID===31633).map(r=>[r.OBJECTID,r.Shape__Area]))
console.log(await read(3,'Parks',"UPPER(PARK) LIKE '%NATCHEZ%'",'PARK,PARKID,PARKBOUNDARYID,STATUS,Shape__Area,GlobalID',{returnEnvelope:true}))
const woods=data.areas.filter(a=>a.type==='wood')
const area=a=>Math.abs(winding(a.p))-(a.holes??[]).reduce((s,p)=>s+Math.abs(winding(p)),0)
const contains=(a,x,z)=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h))
console.log(data.date,'wood',woods.length,'holes',woods.flatMap(a=>a.holes??[]).length,'gross',woods.reduce((s,a)=>s+area(a),0))
const patch=data.areas[21]
console.log('row 21',patch.name,area(patch),bounds(patch.p),data.trees.filter(([x,z])=>contains(patch,x,z)).length)
console.log('readers',load().filter(r=>r.deps.includes('woodlots-and-understory')).map(r=>r.id))
function clear(x,z){
  return insideWorld(x,z)&&!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.04,z,.29,1.72)
}
for(let x=-700;x<=-400;x+=20){
  let best=0,start,n=0
  for(let z=-120;z<=80;z++){
    n=contains(patch,x,z)&&ground.surface(x,z)===2&&clear(x,z)?n+1:0
    if(n>best){best=n;start=z}
  }
  if(best)console.log('north',x,start,best,phys.height(x,start),lawnAt(phys,x,start))
}
