// Run from the source root with Node 24. No network access or changes to game data.
import assert from 'node:assert/strict'
import {isolated} from '../../../things/landmark-register/world.mjs'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {CENTER,edgeRadius,insideWorld,inRing} from '../../../../src/geo.ts'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const id='islamic-center-of-waterloo', other='waterloo-masjid'
const root='public/assets/things/landmark-register/'
const {revision,cells}=read(root+'placements/sites/manifest.json')
const catalogue=read(root+revision+'.json'),{records}=catalogue
const campus=read('public/assets/campus.json')
const hosts=[421342729,648584514,1523783087,145387376]
console.log(revision,load().filter(i=>i.deps.includes(id)).map(i=>i.id))
for(const item of [id,other]){
  const rows=records.filter(r=>r.mentions.some(m=>m.item===item))
  console.log(item,rows.length,rows.map(p=>[p.address.number,p.address.street,p.parts.map(t=>t.way).join(',')]))
}
console.log('register by way',hosts.map(i=>records.filter(r=>r.parts.some(p=>p.way===i)).length))
console.log('campus',campus.blocks.length,campus.tiles.length,hosts.map(i=>campus.blocks.filter(b=>b.id===i).length),
  'banks',campus.parking.filter(p=>p.lot===1523783087).length,'tiles',[-16,-15].map(x=>campus.tiles.includes(x+'_0')))
const cell=cells.find(c=>c.x===-15&&c.z===0)
const row=read(root+'placements/sites/'+cell.file).rows.find(r=>r.attributes.places.includes(id))
const ring=row.geometry.coordinates[0].map(p=>p.map(x=>x/100))
// Other two rings from © OpenStreetMap contributors, ODbL. Retrieved 2026-12-26:
// https://api.openstreetmap.org/api/0.6/map.json?bbox=-80.5905,43.4675,-80.5875,43.4696
// Rounded projected metres, longitude offset +80.542 times 80920 and (43.47-latitude) times 111110.
const west=[[-3832.25,147.90],[-3823.56,152.55],[-3825.89,156.88],[-3827.52,156.01],[-3831.34,163.10],
  [-3838.86,159.07],[-3837.91,157.30],[-3841.38,155.44],[-3838.01,149.22],[-3834.09,151.31],[-3832.25,147.90]]
const lot=[[-3787.98,199.41],[-3783.52,190.52],[-3789.69,187.44],[-3787.28,182.63],[-3809.92,171.35],
  [-3812.05,175.61],[-3867.76,147.84],[-3872.48,157.25],[-3787.98,199.41]]
for(const [key,p,i,j] of [[421342729,ring,3,4],[648584514,west,5,4],[1523783087,lot,7,0]]){
  const [x,z]=p[i],dx=p[j][0]-x,dz=p[j][1]-z
  const area=Math.abs(p.slice(1).reduce((sum,[a,b],k)=>sum+(a-x)*(p[k][1]-z)-(b-z)*(p[k][0]-x),0))/2
  console.log(key,p.length-1,area.toFixed(5),Math.hypot(dx,dz).toFixed(3),Math.atan2(dz,dx).toFixed(7),
    'inside',p.filter(([a,b])=>insideWorld(a,b)).length)
}
const x=-3834,z=177
console.log('approach',Math.hypot(x-CENTER[0],z-CENTER[1]).toFixed(2),edgeRadius(x,z),insideWorld(x,z))
// Manual head picks on the spring 2026 city image in the spec (1400 px square).
// Both hatch intervals are omitted. The last two return spaces are inferred through tree cover.
const heads=[[303,478],[329,490],[354,503],[379,515],[405,528],[430,540],[455,553],[480,565],
  [505,578],[530,590],[555,603],[580,615],[606,627],[646,648],[672,660],[697,673],[725,686],
  [767,703],[792,715],[818,728],[842,740],[889,700],[913,711],[939,722],[964,733],[989,745],
  [1015,757],[1040,768],[1065,779],[1091,790],[953,904],[978,916]]
console.log('candidate heads',heads.length,'groups',[620,743,860,1120].map((x,i)=>heads.filter(
  ([u,v])=>u<x&&u>=[0,620,743,860][i]&&v<900).length),heads.filter(([,v])=>v>=900).length)

// Check the inferred rectangular fit separately from the manual count. This is no swept-path test.
const [x0,z0]=lot[7],a=Math.atan2(lot[0][1]-z0,lot[0][0]-x0)
const inside=(u,v)=>inRing(x0+u*Math.cos(a)+v*Math.sin(a),z0+u*Math.sin(a)-v*Math.cos(a),lot)
const groups=[[.20,13,2.80,10.10,5.10],[38.10,3,2.80,10.10,5.10],[46.50,1,3.70,10.10,5.10],
  [51.70,4,2.65,10.10,5.10],[62.45,9,2.78,15.25,10.25],[75.70,2,2.80,.10,5.10]]
let corners=0
for(const [start,count,pitch,head,mouth] of groups){
  for(let i=0;i<count;i++)for(const u of [start+i*pitch,start+(i+1)*pitch])for(const v of [head,mouth]){
    if(!inside(u,v))throw Error('Bay corner outside P '+[u,v])
    corners++
  }
}
const glb=readFileSync('public/assets/hatch.glb')
const model=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
console.log('bay corners inside',corners,'hatch triangles',model.accessors[model.meshes[0].primitives[0].indices].count/3,
  'images',model.images?.length??0)

// Exercise the installed reader in memory only. The route is a fixture, never an access grant.
const clock=Date.parse('2026-05-27T11:30:00Z')
const world=isolated({},{catalogue,clock,storage:{getItem:()=>null,setItem(){}},
  batch:{people:[],households:[],fleet:[],edges:[]}})
try{
  const r=world.reader,day='2026-05-27',route='icw-court',service='worship'
  const hours={week:[[],[],[],[],[],[],[]],exceptions:{[day]:[[430,610]]},
    url:'https://www.thehashir.com/prayer-times/Canada/Waterloo/32',notice:'Isolated scenario only'}
  const binding={place:id,service,hours}
  const before=r.availability(other,service,clock)
  assert.equal(r.availability(id,service,clock).open,false)
  const one=r.attach(id,1,[binding])
  assert.equal(r.availability(id,service,clock).reason,'route closed')
  const both=r.attach(id,2,[binding,{...binding,route}])
  one()
  const minutes=[429,430,450,489,490,510,549,550,570,609,610]
  const allowed=minutes.map(m=>r.access(id,route,{},world.time.boundary(day,m)).allowed)
  assert.deepEqual(allowed,minutes.map(m=>m>=430&&m<610))
  console.log('fixture access',minutes.map((m,i)=>m+'='+Number(allowed[i])).join(' '),
    'approach',r.approaches(id,service,clock)[0]?.point)
  assert.equal(r.change(id,1,0,{kind:'close',place:id,reason:'test'}).status,'committed')
  assert.equal(r.access(id,route,{},clock).allowed,false)
  assert.equal(r.access(id,route,{},clock,'out').allowed,true)
  assert.deepEqual(r.availability(other,service,clock),before)
  both()
  console.log('closure denied entry, retained exit and preserved Erb Street availability')
}finally{world.stop()}
