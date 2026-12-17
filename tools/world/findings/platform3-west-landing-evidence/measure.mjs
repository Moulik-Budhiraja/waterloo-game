// Run from the game root. All terminal coordinates and heights are in metres.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {phys} from '../../../../tests/world.mjs'
import {Walker} from '../../../../src/physics.ts'
import {Batch} from '../../../../src/mesh.ts'
import {busway,returnStart,plazaGrade} from '../../../../src/rail-line.ts'
import {terminalStops,terminalRoofs} from '../../../../src/terminal-plan.ts'
import {surface} from '../../../../src/terminal.ts'
import {busTerminal} from '../../../survey/photos/bus-terminal.mjs'
import {align} from '../../../survey/bundle.mjs'
import {project} from '../../../survey/pose.mjs'

const fixed=(n,d=5)=>+n.toFixed(d)
const vs=[1.86,2.36,2.86,3.36]
const floor=(u,v)=>phys.height(...busway.world(u,v))
const batch=new Batch()
surface(batch,-25,returnStart)
surface(batch,33,68.4)
const faces=[]
for(let i=0;i<batch.indices.length;i+=3){
  const ids=batch.indices.slice(i,i+3)
  const pts=ids.map(id=>{
    const [x,y,z]=batch.positions.slice(id*3,id*3+3)
    return [...busway.uv(x,z),y]
  })
  faces.push({pts,kind:batch.kinds[ids[0]]})
}
function top(u,v){
  let y=-Infinity,kind
  for(const {pts:[[a,b,c],[d,e,f],[g,h,j]],kind:k} of faces){
    const det=(d-a)*(h-b)-(g-a)*(e-b)
    if(Math.abs(det)<1e-10)continue
    const l=((u-a)*(h-b)-(g-a)*(v-b))/det
    const r=((d-a)*(v-b)-(u-a)*(e-b))/det
    if(Math.min(l,r,1-l-r)<-1e-8)continue
    const height=c+l*(f-c)+r*(j-c)
    if(height>y){y=height;kind=k}
  }
  return {y,kind}
}
const stop=terminalStops.find(s=>s.code===1260),roof=terminalRoofs.find(r=>r.platform===3)
const westPads=faces.filter(f=>f.kind===45&&f.pts.some(([u])=>u< -19.23))
console.log('West warning triangles',westPads.length,'East control at 67.189, 2.36',top(67.189,2.36))
assert.equal(top(67.189,2.36).kind,45)
for(const v of vs){
  const stations=[-26,-25.1,-25,-24.9,-24,stop.u]
  const differences=dir=>[.1,.05,.01,.001].map(h=>fixed(1000*(floor(-25+dir*h,v)-floor(-25-dir*h,v))))
  let gap=0
  for(let i=-1000;i<=3500;i++){
    const u=-25+i/1000,p=top(u,v)
    assert.equal(p.kind,168)
    gap=Math.max(gap,Math.abs(p.y-floor(u,v)))
  }
  assert.ok(gap<1e-7)
  console.log({v,stations,height:stations.map(u=>fixed(floor(u,v),7)),mmEast:differences(1),
    mmWest:differences(-1),maxGapMM:fixed(gap*1000,8)})
}
function walk(a,b,v,fps){
  const p=new Walker(),dir=Math.sign(b-a),yaw=busway.a-dir*Math.PI/2
  const [x,z]=busway.world(a,v)
  phys.walkY=floor(a,v)
  p.teleport(x,phys.walkY,z,yaw)
  let last=a,crossing
  for(let i=0;i<500;i++){
    const before=p.y
    p.tick(1/fps,{forward:1,right:0,run:false,jump:false},yaw,phys)
    const [u,t]=busway.uv(p.x,p.z)
    assert.ok(p.grounded&&Math.abs(t-v)<1e-6&&dir*(u-last)>0)
    assert.ok(Math.abs(p.y-floor(u,t))<1e-7)
    if((last+25)*dir<0&&(u+25)*dir>=0)crossing=[last,u,1000*(p.y-before)].map(n=>fixed(n))
    if(dir*(u-b)>=0){assert.ok(crossing);return crossing}
    last=u
  }
  assert.fail('Walk did not reach '+b)
}
for(const fps of [30,60])for(const v of vs)
  console.log('fps, v, east and west [start u, end u, dy mm]',fps,v,walk(-26,-20,v,fps),walk(-20,-26,v,fps))

const views=JSON.parse(readFileSync(new URL('../../../survey/photos/views.json',import.meta.url)))
const {poses}=align(views[busTerminal.tag],busTerminal)
for(const time of [98298,99799,104287]){
  const cam=poses[time]
  const pixel=(u,v,h=0)=>project(cam,[u,plazaGrade(u,v)+h,v])
  const offset=(a,b)=>fixed(Math.hypot(a[0]-b[0],a[1]-b[1]),4)
  const pt=pixel(-25,2.36)
  const outer=project(cam,[roof.left,busway.y(roof.left,3.253)+.16+roof.high,3.253])
  const xy=q=>q.slice(0,2).map(n=>fixed(n,1))
  console.log({time,seconds:busTerminal.offset+time/1000,eye:cam.eye.map(n=>fixed(n,2)),
    canopy:xy(outer),pole:xy(pixel(stop.u,stop.v)),pier:xy(pixel(roof.piers[0],roof.v)),
    target:xy(pt),vertical8mmPx:offset(pt,pixel(-25,2.36,.008)),
    vertical128mmPx:offset(pt,pixel(-25,2.36,.128)),
    acrossPx:offset(pixel(-25,1.86),pixel(-25,2.86))})
}

// A second observed landmark on the camera side of the road. Its base and
// capital were recorded separately from the roof corner used by the fit.
const pose=poses[99799],r4=terminalRoofs.find(r=>r.platform===4)
const base=[r4.piers[0],plazaGrade(r4.piers[0],r4.v),r4.v]
console.log('Platform 4 west pier base at 7440.799 s',project(pose,base).slice(0,2))

// Map pixel picks to the terminal axes. Export extent and size are in the notes.
const {default:proj4}=await import('proj4')
const projection=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const [x,y] of [[529,246],[584,351],[472,390],[468,250],[443,492]]){
  const [lon,lat]=projection.inverse([537068+x/25,4813552-y/25])
  const uv=busway.uv((lon+80.542)*80920,(43.47-lat)*111110)
  console.log('Map pixel',x,y,'u,v',uv.map(n=>fixed(n,2)))
}
