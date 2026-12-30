// Run from source with Node 24. Use the active release, including repeated cell copies.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {CENTER,edgeRadius,insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {isolated} from '../../../things/landmark-register/world.mjs'

const id='first-united-church', way=43250578
const read=file=>JSON.parse(readFileSync('public/assets/'+file,'utf8'))
const root='things/landmark-register/', layer=root+'placements/sites/'
const {revision,cells}=read(layer+'manifest.json')
const catalogue=read(root+revision+'.json')
assert.equal(catalogue.revision,revision)
const places=catalogue.records.filter(p=>p.mentions.some(m=>m.item===id))
assert.deepEqual(places.map(p=>p.id),[id])
const [place]=places
assert.deepEqual(place.parts.map(p=>p.way),[way])
const copies=[]
for(const {x,z,file} of cells){
  for(const row of read(layer+file).rows){
    if(row.attributes.places.includes(id))copies.push({x,z,row})
  }
}
assert.ok(copies.length)
const {row}=copies[0]
assert.equal(row.id,place.parts[0].id)
for(const copy of copies)assert.deepEqual(copy.row.geometry,row.geometry)
const ring=row.geometry.coordinates[0]
assert.deepEqual(ring[0],ring.at(-1))
const area=Math.abs(ring.slice(1).reduce((sum,[x,z],i)=>sum+ring[i][0]*z-ring[i][1]*x,0))/20000
const points=ring.slice(0,-1).map(pair=>pair.map(n=>n/100))
const round=n=>+n.toFixed(5)
const lengths=points.map(([x,z],i)=>{
  const [u,v]=points[(i+1)%points.length]
  return Math.hypot(u-x,v-z)
})
const [[x0,z0],[x1,z1]]=points,a=(x1-x0)/lengths[0],b=(z1-z0)/lengths[0]
const local=points.map(([x,z])=>[round(a*(x-x0)+b*(z-z0)),round(a*(z-z0)-b*(x-x0))])
const [x,z]=[0,1].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length)
const radius=Math.hypot(x-CENTER[0],z-CENTER[1])
const campus=read('campus.json')
const street=campus.streets.filter(s=>s.p.some(([x,z])=>x>1570&&x<1660&&z>890&&z<1000))
console.log(JSON.stringify({revision,place,cells:copies.map(c=>[c.x,c.z]),points,local,area,
  perimeter:round(lengths.reduce((s,v)=>s+v)),lengths:lengths.map(round),
  mean:[round(x),round(z)],radius:round(radius),edge:round(edgeRadius(x,z)),
  excess:round(radius-edgeRadius(x,z)),playableVertices:points.filter(p=>insideWorld(...p)).length,
  blocks:campus.blocks.filter(b=>b.id===way).length,streets:street.map(s=>[s.name,s.type]),
  consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id).sort()}))
const world=isolated({},{clock:Date.parse('2026-12-18T23:00:00Z'),catalogue,
  storage:{getItem:()=>null,setItem(){}},batch:{people:[],households:[],fleet:[],edges:[]}})
try{
  const r=world.reader
  for(const matches of [r.forItem(id),r.bySource('way',way),r.search('16 William St W','Waterloo')]){
    assert.deepEqual(matches.map(p=>p.id),[id])
  }
  for(const [date,minutes] of [['2026-12-18',[780,1080]],['2026-12-20',[539,540,630,659,660,690]]]){
    for(const minute of minutes){
      const t=world.time.boundary(date,minute),{posted,open}=r.availability(id,'worship',t)
      const access=direction=>r.access(id,place.zones[0].portal,{},t,direction).allowed
      console.log(JSON.stringify({date,minute,posted,open,enter:access('in'),exit:access('out'),
        approaches:r.approaches(id,'worship',t).length}))
    }
  }
  // An isolated route can open outside the inferred week. It still points at the corner.
  const hours={url:'https://www.thefoodbank.ca/library/agency-spotlight-first-united-church/',
    week:[[],[],[],[],[],[[840,1140]],[]],exceptions:{'2026-12-25':[]}}
  const service='fridays',route='weekday-meal'
  const remove=r.attach(id,1,[{place:id,service,hours},{place:id,service,hours,route}])
  for(const [date,minute,expected] of [['2026-12-18',839,false],['2026-12-18',840,true],
    ['2026-12-18',1080,true],['2026-12-18',1139,true],['2026-12-18',1140,false],['2026-12-25',1080,false]]){
    const t=world.time.boundary(date,minute)
    const allowed=r.access(id,route,{},t,'in').allowed
    assert.equal(allowed,expected)
    const approaches=r.approaches(id,service,t)
    assert.equal(approaches.length,Number(expected))
    if(expected)assert.deepEqual(approaches[0].point,points[0])
    console.log(JSON.stringify({date,minute,route,allowed,point:approaches[0]?.point}))
  }
  remove()
  assert.equal(r.availability(id,service),undefined)
}finally{world.stop()}

// Test the horizontal fit of proposed rooms and approaches only. This cannot verify elevations or access.
const inside=(x,y)=>local.reduce((hit,[u,v],i)=>{
 const [a,b]=local[(i+1)%local.length]
 return (v>y)!=(b>y)&&x<(a-u)*(y-v)/(b-v)+u?!hit:hit
},false)
function check(id,u,v,a,b,expected){
 const n=Math.ceil((a-u)*20),m=Math.ceil((b-v)*20)
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
  let x=u+i*(a-u)/n,y=v+j*(b-v)/m
  assert.equal(inside(x,y),expected,id+' '+x+' '+y)
 }
 console.log(JSON.stringify({id,samples:(n+1)*(m+1),inside:expected}))
}
check('hall',1.9,.45,14.35,25.55,true)
check('kitchen',14.5,1.2,18.75,14.31572,true)
check('weekday',23.5,12.43,25.5,16.41,false)
check('william',-.81,27.3,3.16,29.3,false)
check('square',20.5,38.56,22.5,42.54,false)
check('cross',14.35,18.25,26,20.65,true)
check('square link',9.43,34.8,22.7,37.2,true)
check('spine',9.43,36,11.83,47.51,true)
check('chapel',26.3,16.9,37.1,24.6,true)
check('washrooms',15.2,21.1,23.6,24.5,true)
for(let [u,v] of [[24.5,12.43],[-.81,28.3],[21.5,42.54]])assert(!inside(u,v))
for(let [u,v] of [[8.1,22.5],[12,8.3],[12.846,49.312]])assert(inside(u,v))
