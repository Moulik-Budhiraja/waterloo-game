// Run from the project root with Node 24. All horizontal pairs are east/south
// unless explicitly identified as engineering-local. No room ID is inferred here.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,where,plan,interior} from '../../../../tests/world.mjs'
import {engOrigin,engYaw,engWorld,engLocal,engOutline} from '../../../../src/eng-plan.ts'
import {crossDoors} from '../../../../src/eng-structure.ts'
import {catalogue} from '../../../../src/things/makerspace-equipment/sites.ts'
import {northRow,front} from '../../../../src/plaza.ts'
import {actions} from '../../../../tests/activity.mjs'
const write = (name, value) => console.log(name, JSON.stringify(value, (_,v) =>
  typeof v === 'number' ? Number(v.toFixed(6)) : v))
const area = ring => Math.abs(ring.reduce((s,[x,z],i) => {
  const [u,v] = ring[(i+1)%ring.length]
  return s+x*v-z*u
},0)/2)
const items = load()
write('consumers', items.filter(i=>i.deps.includes('engineering-5')).map(i=>i.id))
const l = where('E5')
write('site',[data.date,data.blocks.filter(b=>b.ref==='E5').map(b=>b.id),engOrigin,engYaw,l.b.base])
write('doors',l.doors.map(d=>[d.edge,d.x,d.z,d.w]))
for(const p of plan.paths.filter(p=>['E5 Bridge','E6 Bridge'].includes(p.line.name))){
  write(p.line.name,[p.length,p.width,p.points,p.ends.map(d=>[d.owner.b.ref,d.level,d.y,d.w,engLocal(d.x,d.z)])])
}
write('plaza',northRow.map(b=>[b.id,...front(b.door,1.5)]))
for(let level=1;level<=6;level++){
  const sheet=data.assembly['E5-'+level],r=interior(l,level)
  const spaces=sheet[4].map(({id,capacity,box})=>[id,capacity,box,
    actions(r).filter(a=>a.seat!==undefined&&r.at(a.x,a.z)?.startsWith('E5 '+id)).length])
  write('floor '+level,{y:r.y,outline:area(engOutline(false,level)),voids:r.floorVoids.length,
    panels:sheet[1].length/5,crossings:crossDoors(level).length,lifts:r.elevators.length,
    spaces,zones:r.zones.map(z=>z.name)})
  if(level>2)continue
  const faces=[]
  for(let i=0;i<sheet[1].length;i+=5){
    const [x,z,w]=sheet[1].slice(i,i+3)
    if(level===1?(z===4960&&w===93&&x>=-3461&&x<-600||z===5642&&w===92&&x<-600)
      :x<-2500&&x>-4000&&(z===4694||z===4706))faces.push([x/100,z/100,w/100])
  }
  write('candidates '+level,faces.sort(([x],[u])=>x-u))
}
for(const site of ['sedra','woodshop','rpc']){
  const rows=catalogue(site)
  write(site,[rows.length,Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.variant)).map(([k,v])=>[k,v.length]))])
}
const areas = readFileSync('design/specs/campus-maker-spaces.md','utf8').split('\n').filter(s=>s.startsWith('| E5 '))
write('E5 areas and positions',[areas.length,areas.reduce((n,line)=>n+line.split('|')[3].trim().split(', ')
  .reduce((k,s)=>k+Number(s.match(/^\d+/)?.[0]??1),0),0)])
for(const p of [[-2.281,86],[-.705,55.069],[-20.759,52.5],[-36.03,39.594],[34.355,64.205],[-68.069,34.775]]){
  write('local '+p,engWorld(...p))
}
// Manual pixel picks in the original 1181x800 and 1488x1089 CANCOM images.
// Calibrate on the long edges, then check internal grid points independently.
for(const [floor,x0,x1,z0,z1,picks] of [
  [1,6,1085,481,792,[[445,599],[445,747],[507,599],[536,637],[657,637]]],
  [2,9,1305,640,1080,[[302,641],[434,824],[196,752],[326,824],[176,863],[698,863]]]
]){
  const left=floor===1?-68.069:-52.438
  const sx=(34.355-left)/(x1-x0),sz=(64.205-34.775)/(z1-z0)
  write('CANCOM '+floor,[sx,sz,picks.map(([x,z])=>[left+sx*(x-x0),34.775+sz*(z-z0)])])
}
// Compare the apparent overlap of the two gallery suites with the wall hatches.
const bricks=data.assembly['E5-2'][0],walls=[]
for(let i=0;i<bricks.length;i+=4){
  const [x,z,u,v]=bricks.slice(i,i+4)
  if(x<-2380&&u>-4040&&z<4750&&v>3470)walls.push([x,z,u,v].map(n=>n/100))
}
write('gallery returns',walls)
for(const p of [[32.556,61.91],[42.88,27.41],[-24.31,55.51],[-26.625,53.52]]){
  write('local '+p,engWorld(...p))
}
// Test a candidate packing against the registered wall rectangles, in metres.
// The opposite approach strips can share floor, but cannot be occupied together.
// This planar calculation does not certify routes, swings, bearings or permissions.
const units=[]
for(const [v,n,u,sign] of [[35.5,7,-31.7,1],[37.8,8,-32.1,-1],[38.7,8,-32.1,1],
  [41,8,-32.1,-1],[43.1,4,-28.7,1],[46.3,2,-26.7,-1]]){
  const [w,d]=n===2?[1.6,1.1]:[.7,.75]
  for(let i=0;i<n;i++){
    const x=u+i*(n===2?1.7:.9),front=v+sign*d/2
    units.push({box:[x-w/2,v-d/2,x+w/2,v+d/2],
      reach:[x-.45,front+sign*.8-.55,x+.45,front+sign*.8+.55]})
  }
}
const gap=([a,b,c,d],[x,y,u,v])=>Math.max(a-u,b-v,x-c,y-d)
const obstacles=units.map(t=>t.box)
const pairs=units.flatMap((t,i)=>obstacles.slice(i+1).map(b=>gap(t.box,b)))
write('RPC bounds',{units:units.length,minimumGap:Math.min(...pairs),
  wallHits:units.filter(t=>walls.some(w=>gap(t.box,w)<0)).length,
  approachHits:units.filter(t=>walls.concat(obstacles).some(w=>gap(t.reach,w)<0)).length})
