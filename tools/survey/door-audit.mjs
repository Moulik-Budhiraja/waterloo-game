// Compare swing arcs recovered from the floor drawings with the playable
// shell, independently of any hand-entered entrance list. Distances are metres.
import {pathToFileURL} from 'node:url'
import {Room,entranceLevel,storeys} from '../../src/room.ts'
import {engSeam,engineeringMapped} from '../../src/eng-plan.ts'
import {crossDoors} from '../../src/eng-structure.ts'
import {openings} from '../../src/joints.ts'
import {edgeFrame} from '../../src/layout.ts'
import {local,distSq,inRing} from '../../src/geo.ts'
import {data,ground,plan,labels,venues} from '../../tests/world.mjs'

const round=x=>+x.toFixed(3)
const project=(p,q,a)=>local(0,0,-a,p[0]-q[0],p[1]-q[1])
function swings(room,limit){
  const leaves=[],key=room.l.b.ref+'-'+room.level
  const raw=data.assembly[key]?.[1]??[]
  const outer=edgeFrame(room.outer)
  for(let i=0;i<raw.length;i+=5){
    const c=[raw[i]/100,raw[i+1]/100],w=raw[i+2]/100,axis=raw[i+3],hinge=raw[i+4]
    const j=Math.abs(axis)-1
    if(j!==1&&j!==0)continue
    const lo=c[j]-w/2,hi=c[j]+w/2
    let best,distance=limit
    for(const [id,e] of outer.entries()){
      if(Math.abs(e.a[1-j]-e.b[1-j])>.069*e.length||e.length<.23)continue
      const dist=Math.sqrt(distSq(...c,e.a,e.b))
      if(dist>=distance)continue
      if(Math.min(e.a[j],e.b[j])>lo+.234||Math.max(e.a[j],e.b[j])<hi-.234)continue
      best={id,d:round(dist),lo,hi,c,w,j,hinge,swing:Math.sign(axis)}
      distance=dist
    }
    if(best)leaves.push(best)
  }
  return leaves
}
function groupLeaves(parts){
  const pairs=[]
  for(const p of parts.toSorted((a,b)=>a.j-b.j||a.lo-b.lo)){
    if(pairs.some(q=>q.centre===p))continue
    const pair=parts.find(t=>p!==t&&p.j===t.j&&p.hinge*t.hinge<0&&p.hinge===-1&&p.swing===t.swing&&
      Math.abs(t.lo-p.hi)<.118&&Math.abs(p.c[1-p.j]-t.c[1-p.j])<.104&&!pairs.some(q=>q.centre===t||q.first===t))
    let [x,z]=p.c,w=p.w
    if(pair){
      w=pair.hi-p.lo
      const mid=(pair.hi+p.lo)*.5,c=(pair.c[1-p.j]+p.c[1-p.j])*.5
      if(p.j){x=c;z=mid}else{x=mid;z=c}
    }
    pairs.push({first:p,centre:pair,x:round(x),z:round(z),w:round(w),edge:p.id,axis:p.j,paired:!!pair})
  }
  return pairs
}

export function entranceSurvey(l,n=entranceLevel(l),tolerance=.185){
  const r=new Room(l,plan,labels,n)
  const portals=openings(l,n).map(d=>({...d,c:r.toRoom([d.x,d.z]),a:d.yaw-r.yaw}))
  if(engineeringMapped(l)&&l.adjoins&&n<=6)for(const [a,b] of crossDoors(n)){
    portals.push({c:[(a+b)/2,engSeam],a:0,w:b-a})
  }
  const out=groupLeaves(swings(r,tolerance)).map(({first,centre,...p})=>{
    const dx=p.axis?0:.633,dz=p.axis?.633:0
    const outside=inRing(p.x+dx,p.z+dz,r.outer)?-1:1
    const [x,z]=r.world(p.x+outside*dx,p.z+outside*dz)
    const estimate=ground.at(x,z)-r.y
    const choices=portals.flatMap(d=>{
      const [shift,lateral]=project([p.x,p.z],d.c,d.a)
      if(Math.abs(lateral)>.67||Math.abs(Math.sin(d.a-p.axis*Math.PI/2))>.081)return []
      return [{offset:round(Math.hypot(shift,lateral)),along:round(Math.abs(shift)),delta:round(p.w-d.w),width:d.w,portal:d.c.map(round)}]
    }).sort((a,b)=>a.offset-b.offset)
    const nearest=choices[0]
    const pass=nearest&&nearest.along+p.w*.5<=nearest.width*.5+.234&&nearest.offset<1.55
    const status=pass?'matched':nearest&&nearest.offset<1.183?'offset':'unmatched'
    return {code:l.b.ref,n,...p,gap:Math.max(first.d,centre?.d||0),rise:round(estimate),outward:outside===first.swing,status,nearest}
  })
  return out
}
export function survey(keys=[],all=false,tolerance){
  return venues.filter(l=>l.b.ref&&(!keys.length||keys.includes(l.b.ref))).flatMap(l=>
    (all?storeys(l):[entranceLevel(l)]).flatMap(n=>data.assembly[l.b.ref+'-'+n]?entranceSurvey(l,n,tolerance):[]))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const keys=process.argv.slice(2),doors=survey(keys,!!process.env.ALL,+process.env.TOL||undefined)
  if(process.env.JSON)console.log(JSON.stringify(doors,null,1))
  else{
    const missing=doors.filter(d=>d.status!=='matched'),pairs=missing.filter(d=>d.paired)
    console.log(doors.length,'surveyed sets,',doors.length-missing.length,'at a mapped opening,',missing.length,'to review including',pairs.length,'pairs')
    for(const p of (keys.length?doors:pairs))console.log(p.code+'·'+p.n,'edge',p.edge,p.paired?'double':'single',[p.x,p.z,p.w].join(' '),p.outward?'out':'in',p.status,p.nearest?.offset??'-',p.rise)
  }
}
