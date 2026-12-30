// From source with Node 24. Optionally pass the saved municipal JSON response.
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {east,south} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {lawnAt} from '../../../../src/grass.ts'
import {inRing,insideWorld} from '../../../../src/geo.ts'

const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Park_Natural_Area_Ecological_Land_Classification/FeatureServer/0/query?where=1%3D1&outFields=*&returnGeometry=false&f=json'
const response=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):
  await (await fetch(url,{signal:AbortSignal.timeout(30000)})).json()
if(response.exceededTransferLimit||!response.features?.length)throw Error('Incomplete ELC response')
const rows=response.features.map(f=>f.attributes)
const named=rows.filter(r=>r.STATUS==='ACTIVE'&&/meadow/i.test(r.ELC_DESC))
const meadow=named.filter(r=>!/marsh/i.test(r.ELC_DESC))
const unique=field=>new Set(meadow.map(r=>r[field])).size
console.log('ELC',rows.length,'active meadow marshes',named.length-meadow.length,
  'candidates',meadow.length,'IDs',unique('PARKNATURALAREAELCID'),'parks',unique('PARKNAME'),
  'gross m²',meadow.reduce((n,r)=>n+r.Shape__Area,0))
for(const [type,group] of Object.entries(Object.groupBy(meadow,r=>r.ELC_DESC)).sort())
  console.log(type,group.length,group.map(r=>r.PARKNATURALAREAELCID).sort().join(','))
for(const [park,group] of Object.entries(Object.groupBy(meadow,r=>r.PARKNAME)).sort())
  console.log(park,group.length,group.map(r=>r.PARKNATURALAREAELCID).sort().join(','))

const consumers=load().filter(item=>item.deps.includes('naturalized-meadows')).map(item=>item.id)
console.log('readers',consumers.length,consumers)
console.log(data.date,'tiles',new Set(data.tiles).size)
for(const type of ['grass','pitch','meadow','prairie','grassland'])
  console.log(type,data.areas.filter(a=>a.type===type).length)

const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const [x,z] of [[-340,-1050],[-340,-1030],[-340,-1000],[-1024,-873]]){
  const [u,v]=utm.forward([-80.542+x/east,43.47-z/south])
  const areas=data.areas.flatMap((a,i)=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h))?[[i,a.type]]:[])
  console.log('sample',x,z,'playable',insideWorld(x,z),'height',phys.height(x,z),'surface',ground.surface(x,z),
    'lawn',lawnAt(phys,x,z),'wet',phys.wet(x,z),areas,'UTM',u,v,'crop',(u-536640)*4,(4814220-v)*4)
}
let pass=0
for(let i=0;i<=200;i++){
  const x=-340,z=-1050+i/100,y=phys.height(x,z)
  if(lawnAt(phys,x,z)&&!phys.blocked(x,y+.04,z,.29,1.72))pass++
}
console.log('free on 2 m south transect',pass,'of 201')
let eligible=0
for(let x=-346;x< -334;x++)for(let z=-1056;z< -1044;z++){
  if(lawnAt(phys,x+.5,z+.5))eligible++
}
console.log('legacy turf at metre centres inside bank core',eligible,'of 144')
