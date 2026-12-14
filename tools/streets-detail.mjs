// Reconcile the municipal sidewalk, drainage and water inventories with
// OSM nodes and the measured edges of the road. Street junction nodes are
// control points for vehicles, never positions for physical signposts.
import city from './streets-city.json' with {type:'json'}
import {insideWorld,local,lerp,along,segments,midpoint,bounds,distSq,inRing,nearLine,Grid,winding} from '../src/geo.ts'
import {stationAt,busway} from '../src/rail-line.ts'
import {rotary} from './streets-junctions.mjs'
import {parametric} from './streets-drives.mjs'
import {shelterSize} from '../src/streets-data.ts'
import {renLotId} from './west-renison-lot.mjs'
import {vWorld} from '../src/west-plan.ts'
import {existingSupply} from './streets-power.mjs'
import {adjustWalks} from './walks.mjs'
import walkSurvey from './survey/walks.json' with {type:'json'}
import {surveyGuide} from './streets-survey.mjs'

const round=v=>Math.round(v*100)/100,angle=v=>Math.round(v*10000)/10000
const pt=p=>p.map(round),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const sides=[-1,1],inside=([x,z],pad=90)=>insideWorld(x,z,-pad)
const world=(p,yaw,u,v)=>pt(local(...p,yaw,u,v))
const closeToTerminal=([x,z])=>{
  const [u,v]=busway.uv(x,z)
  return u>-28&&u<202&&v>-9&&v<29||stationAt(x,z,4)
}
function index(lines,pad){
  const grid=new Grid(27)
  for(const line of lines)for(const [a,b,d,yaw] of segments(line.p)){
    const w=(line.w||0)/2
    grid.addBox({line,a,b,d,yaw,w},bounds([a,b]),w+pad)
  }
  return grid
}
function nearest(grid,p,max,accept=()=>true){
  let entry,best=max*max
  for(const r of grid.at(...p)||[]){
    const d=distSq(...p,r.a,r.b)
    if(d>=best||!accept(r))continue
    entry=r;best=d
  }
  if(!entry)return
  const {a,b,d,yaw}=entry
  const q=world(a,yaw,along(...p,a,b)*d,0)
  const sign=local(0,0,-yaw,p[0]-q[0],p[1]-q[1])[1]<0?-1:1
  return {...entry,q,sign,dist:Math.sqrt(best)}
}

// Walk a line and keep maximal uninterrupted runs. A second pass on the
// one metre transition steps avoids blunt ends at driveway cutouts.
function clipped(p,keep,step=1){
  const out=[]
  let run=[],last,value=false
  function finish(){
    if(run.length>1&&dist(run[0],run.at(-1))>.45)out.push(run)
    run=[]
  }
  function add(q,yaw){
    const good=keep(q,yaw)
    if(last&&value!==good){
      let a=last,b=q
      for(let i=0;i<4;i++){
        const m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
        if(keep(m,yaw)===good)b=m
        else a=m
      }
      run.push(pt(good?b:a))
      if(!good)finish()
    }
    if(good){
      if(run.length>1&&distSq(...run.at(-1),run.at(-2),q)<.012**2&&dist(run.at(-2),q)<5.25)run.pop()
      run.push(pt(q))
    }
    last=q;value=good
  }
  for(const [a,b,d,yaw] of segments(p)){
    if(!last)add(a,yaw)
    const n=Math.ceil(d/step)
    for(let i=1;i<n;i++)add(local(...a,yaw,i*d/n,0),yaw)
    add(b,yaw)
  }
  finish()
  return out
}
function offset(p,v){
  return p.map((q,i)=>{
    const a=p[i-1]||q,b=p[i+1]||q
    return world(q,Math.atan2(a[1]-b[1],b[0]-a[0]),0,v)
  })
}

function shelterGrid(plan){
  const roofs=new Grid(15)
  for(const [x,z,a,type,label] of plan.posts)if(type==='shelter'){
    const {half,d}=shelterSize(label)
    roofs.add({x,z,a,half,d},x,z,half+d+3)
  }
  return (p,r)=>roofs.at(...p)?.some(({x,z,a,half,d})=>{
    const [u,v]=local(0,0,-a,p[0]-x,p[1]-z)
    return Math.abs(u)<half+r&&Math.abs(v)<d+r
  })
}

// North boulevard of Columbia. Across the fields the original footway
// followed the power line. Register it to the light concrete band in
// the two spring orthos, preserving the links across the road and out
// onto the sports fields at the three shared nodes.
function columbiaWalk(streets){
  const main=streets.find(r=>r.type==='foot'&&r.p[0].join()==='-378.68,-527.76'&&r.p.at(-1).join()==='-1291.78,-77')
  if(!main)return
  const g=surveyGuide('columbia')
  const controls=[
    [822.74,-14.09],[799,-14.06],[777,-14.55],[756,-14.68],[731,-15],[692,-14.87],
    [642,-14.66],[609,-14.57],[578.47,-14.59],[536.16,-14.44],[500.41,-14.36],
    [476.14,-14.18],[460.57,-13.96],[430.44,-13.96],[398,-14.01],[376.29,-13.92],
    [339.05,-13.84],[296.66,-13.74],[253.49,-13.77],[224.8,-13.76],[168,-13.61],
    [111.23,-13.4],[61.25,-13.17]
  ]
  const pts=controls.map(([s,v])=>pt(g.at(s,v)))
  const pin=(s)=>pts[controls.findIndex(([t])=>t===s)]
  const shared=new Map([['-682.04,-378.31',pin(500.41)],['-717.65,-360.43',pin(460.57)]])
  main.p=[main.p[0],...pts,...main.p.slice(-2)]
  main.w=1.744
  for(const r of streets){
    if(r===main||!['foot','service'].includes(r.type))continue
    if(r.p[0].join()==='-931.55,-261.72'&&r.p.at(-1).join()==='-926.66,-250.38'){
      r.p=[r.p[0],pin(224.8),r.p.at(-1)]
    }else for(let i=0;i<r.p.length;i++){
      const q=shared.get(r.p[i].join())
      if(q)r.p[i]=q
    }
  }
}
// The new walks outside 239 and 253 run behind broad grass verges,
// then bend back in to the curb across the smaller intervening lots.
// The 2025 summer ortho exposes the ramps concealed by tower shadows
// in spring. The City's older centreline predates these frontages.
function albertWalks(streets){
  const g=surveyGuide('albert')
  const trace=(controls)=>controls.map(([s,v])=>pt(g.at(s,v)))
  const west=streets.find(r=>r.type==='foot'&&r.p[0].join()==='661.19,-724.55'&&r.p.at(-1).join()==='816.2,-416.35')
  const east=streets.find(r=>r.type==='foot'&&r.p[0].join()==='672.17,-730.54'&&r.p.at(-1).join()==='842.7,-432.37')
  if(west)west.p=[...west.p.slice(0,2),...trace([
    [398.34,8.384],[453.61,8.406],[461.12,8.571],[466.33,12.858],[471.63,12.96],
    [564.51,12.984],[566.31,12.847],[570.88,8.438],[572.89,8.324],
    [602.99,8.409],[606.33,12.705],[608.03,12.93],[678.85,12.884],
    [684.98,12.546],[686.85,10.892],[698.23,10.851],[718.38,10.927]
  ]),...west.p.slice(-3)]
  if(east)east.p=[...east.p.slice(0,2),...trace([
    [538.43,-4.241],[540.95,-4.385],[542.38,-7.314],
    [556.94,-7.361],[631.38,-7.489],[691.97,-7.358],[702.73,-7.49],
    [717.35,-8.552],[725.46,-9.836],[728.59,-11.964]
  ]),...east.p.slice(-2)]
  return ([x,z])=>{
    if(x<673||x>856||z< -716||z> -407)return false
    const [s,v]=g.nearest(x,z)
    if(east&&s>541.65&&s<722.93&&v> -8.388&&v<0)return true
    return west&&v>7.33&&v<11.054&&(s>459.52&&s<570.26||s>602.413&&s<686.817)
  }
}
function addWalks(streets,plan){
  // The short east bend in the Renison lot is a narrow two-way aisle
  // between angled spaces and the perpendicular row at the building.
  const east=streets.find(r=>r.type==='aisle'&&r.p[0].join()==='-459.76,220.21')
  if(east){
    const i=east.p.findIndex(p=>p.join()==='-435.56,175.33')
    if(i>0)east.p.splice(1,i-1,[-430.07,201.93],[-426.26,198.91],[-424.39,195.16],
      [-423.663,190.381],[-423.92,185.6],[-425.168,181.286],[-428.219,177.668],[-431.912,176.187])
  }
  columbiaWalk(streets)
  const older=albertWalks(streets)
  const walks=streets.filter(r=>['foot','bike','steps'].includes(r.type)&&!r.sky&&!r.cross)
  const grid=index(walks,3.6)
  const sheltered=shelterGrid(plan)
  for(const [surface,p] of city.walks){
    const missing=(q,yaw)=>inside(q)&&!older(q)&&!closeToTerminal(q)&&!sheltered(q,.56)&&!(grid.at(...q)||[]).some(r=>
      Math.abs(Math.cos(yaw-r.yaw))>.651&&distSq(...q,r.a,r.b)<(r.w+.873)**2)
    for(const run of clipped(p,missing,1.5)){
      if(dist(run[0],run.at(-1))<2.6)continue
      streets.push({p:run,type:'foot',w:1.847,surface:surface==='brick'?'paving_stones':surface})
    }
  }
}

// Drop the curb at private drives after street corners and the municipal
// sidewalk network have been built. Never cut a median for a driveway.
export function drivewayCuts(plan,streets){
  const entries=index(streets.filter(l=>l.type==='driveway'),2)
  plan.curbs=plan.curbs.flatMap(p=>{
    if(dist(p[0],p.at(-1))<.08)return [p]
    const keep=(q,yaw)=>!entries.at(...q)?.some(r=>Math.abs(Math.sin(yaw-r.yaw))>.486&&
      distSq(...q,r.a,r.b)<(r.w+.29)**2)
    return clipped(p,keep)
  })
}

// Give the perimeter and surveyed islands a curb. Keep entrances,
// aisle connections, footways and continuous pavement between lots flush.
export function lotCurbs(plan,streets,areas,parking){
  const paved=new Set(parking.filter(o=>o.color!=='none').map(o=>o.lot))
  const lots=new Grid(36)
  for(const a of areas)if(a.lot)lots.addBox(a,bounds(a.p),1.1)
  const paths=index(streets.filter(r=>!r.sky&&!r.bridge&&
    ['road','service','aisle','foot','steps','bike','rail'].includes(r.type)),2.3)
  const curbs=index(plan.curbs.map(p=>({p})),1.2)
  for(const area of areas){
    if(!paved.has(area.lot)||Math.abs(winding(area.p))<355)continue
    // The Link islands have uninterrupted raised concrete edging.
    // Their planted side faces inward, opposite the lot perimeter.
    if(area.lot===renLotId)for(const p of area.holes||[]){
      const ring=winding(p)<0?p.slice().reverse():p
      plan.curbs.push([...ring,ring[0]])
    }
    const edge=area.p.slice()
    if(winding(edge)>0)edge.reverse()
    if(dist(edge[0],edge.at(-1))>.02)edge.push(edge[0])
    const solid=(p,yaw)=>{
      if(!inside(p)||closeToTerminal(p))return false
      if((curbs.at(...p)||[]).some(q=>distSq(...p,q.a,q.b)<1.02))return false
      if((paths.at(...p)||[]).some(q=>distSq(...p,q.a,q.b)<(q.w+(q.line.type==='road'?1.9:.22))**2))return false
      const q=world(p,yaw,0,.613)
      return !(lots.at(...q)||[]).some(o=>o!==area&&inRing(...q,o.p))
    }
    for(const p of clipped(edge,solid,.73)){
      if(dist(p[0],p.at(-1))>2.14||p.length>5)plan.curbs.push(p)
    }
  }
}

// Longitudinal offsets (metres) of the measured centre marking relative
// to the local OSM way. The unmarked stretches include entrance courts.
const localPaint=[
  [[-460.42,-831.61],[[0,-.41],[29,.19],[63,1],[86,1.29]]],
  [[-815.75,-658.46],[[12,1.18],[35,1.29],[76,.98],[145,.08],[185,1.01],
    [234,1.01],[278,.55],[320,.39]]],
  [[-888.4,-19.94],[[82,-1.23],[105,-.69],[125,-.45],[145,-.76],[158,-.43]]],
  [[-957.32,79.53],[[21,.84],[54,.19],[98,-.08],[125,-1.42],[143,-1.19],[175.5,-1.22]]],
  [[-880.46,-3.02],[[0,-1.25],[18.71,-1.34]]],
  [[-364.7,769.36],[[12,.02],[31,.33],[41,.52]]]
]
function paintLocal(r,plan,outside,paint){
  const profile=localPaint.find(([p])=>dist(p,r.p[0])<.18)?.[1]
  if(!profile)return
  const path=parametric(r.p),line=[]
  for(let i=1;i<profile.length;i++){
    const [start,offset]=profile[i-1],[end,target]=profile[i]
    const n=Math.ceil((end-start)/1.6)
    for(let j=i===1?0:1;j<=n;j++){
      const f=j/n,s=lerp(start,end,f),[u,v]=path.tangent(s)
      line.push(world(path.at(s),Math.atan2(-v,u),0,lerp(offset,target,f)))
    }
  }
  for(const run of clipped(line,outside))paint(plan,run,.12,'yellow')
}

// The north arm ends in the V1 loading court. Its east curb turns east
// around the apron, leaving a continuous paved area at the loading door.
function villageRamp(arm,plan,paint){
  const p=(x,z)=>pt(vWorld(x,z)),place=q=>q.map(([x,z])=>p(x,z))
  arm.w=6.078
  arm.p=[arm.p[0],...place([[-9.164,-111.16],[-9.122,-69.98],[-9.133,-40.6],[-9.17,-35.88]])]
  plan.curbs.push(place([[-12.238,-110.77],[-12.228,-86.304],[-12.206,-65.31],[-12.215,-33.752]]))
  plan.curbs.push(place([[-.818,-50.444],[-2.217,-50.61],[-3.427,-51.147],[-4.44,-51.811],[-5.199,-52.374],
    [-5.734,-53.599],[-6.033,-55.41],[-6.056,-70.14],[-6.097,-108.5],[-5.984,-111.05]]))
  paint(plan,[p(-9.113,-110.344),p(-6.04,-110.344)],.389)
  paint(plan,[p(-9.113,-110.344),p(-9.113,-99.476)],.112,'yellow')
}
function localStreets(streets,plan,paint,zebra){
  const lines=streets.filter(r=>r.type==='road'||r.type==='service'&&r.w>=3.6)
  const ramp=lines.find(r=>r.type==='service'&&r.name==='Villages Road'&&dist(r.p.at(-1),[-671.98,-201.9])<1)
  if(ramp)villageRamp(ramp,plan,paint)
  const tompa=lines.filter(r=>r.name==='Frank Tompa Drive'&&r.w>6.1)
  for(const r of tompa)r.w=10.25
  const map=index(lines,5.4)
  const major=index(lines.filter(r=>r.outline),3.6)
  for(const r of lines){
    if(r===ramp||r.outline||r.bridge||r.type==='service'&&(!r.name||r.w<5.6)||!r.p.some(p=>inside(p)))continue
    if(closeToTerminal(midpoint(r.p)))continue
    const outside=(p,yaw)=>inside(p)&&!rotary(p)&&!closeToTerminal(p)&&!(map.at(...p)||[]).some(o=>{
      if(o.line===r||o.line.name===r.name&&r.name&&Math.abs(Math.cos(o.yaw-yaw))>.83)return false
      return distSq(...p,o.a,o.b)<(o.w+1.066)**2
    })
    for(const side of sides){
      const curb=offset(r.p,r.w*.5*side)
      if(side<0)curb.reverse()
      for(const run of clipped(curb,outside))plan.curbs.push(run)
      if(tompa.includes(r)){
        for(const run of clipped(offset(r.p,3.528*side),outside))paint(plan,run,.118)
      }
    }
    if(r.w>6.5)paintLocal(r,plan,outside,paint)
  }
  // Remove service-road cuts in long stretches of the main road curbs.
  // The central islands are closed paths and keep their rounded noses.
  plan.curbs=plan.curbs.flatMap(p=>{
    if(dist(p[0],p.at(-1))<.08)return [p]
    const open=(q,a)=>!(map.at(...q)||[]).some(r=>!r.line.outline&&Math.abs(Math.sin(a-r.yaw))>.42&&distSq(...q,r.a,r.b)<(r.w+.346)**2)
    return clipped(p,open)
  })
  for(const r of streets){
    if(!r.cross||r.bridge||!r.markings||['no','unmarked','surface'].includes(r.markings))continue
    const p=midpoint(r.p)
    if(!inside(p)||rotary(p)||closeToTerminal(p))continue
    const m=nearest(major,p,17)
    if(m&&m.dist<m.w+2.3)continue
    const link=nearest(map,p,8)
    if(!link||link.dist>link.w+2.6)continue
    const a=r.p[0],b=r.p.at(-1),angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    if(dist(a,b)<2.7||Math.abs(Math.sin(angle-link.yaw))<.52)continue
    const [q,v]=[world(link.q,angle,-link.w+.18,0),world(link.q,angle,link.w-.18,0)]
    zebra(plan,q,v,angle+Math.PI/2,/ladder|zebra/.test(r.markings)?'ladder':'lines')
  }
  return {map,major}
}


// Match incoming curbs to the outgoing curb on their right. Tangent
// intersections let a single fillet meet both carriageways on a skew.
// The sidewalk follows the outside of the same curve and drops to grade
// where the zebra stripes approach it.
function corners(plan,streets){
  const paths=index(streets.filter(r=>['foot','bike'].includes(r.type)&&!r.sky),7)
  const pavement=index(streets.filter(r=>r.type==='road'&&r.outline),4)
  const ends=plan.curbs.filter(p=>p.length>1&&dist(p[0],p.at(-1))>.1)
  const tangent=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]
  const turn=(a,b)=>a[0]*b[1]-a[1]*b[0]
  const move=(p,u,d)=>pt([p[0]+u[0]*d,p[1]+u[1]*d])
  const candidates=[]
  for(const a of ends){
    const p=a.at(-1),u=tangent(a.at(-2),p)
    if(rotary(p))continue
    for(const b of ends){
      const q=b[0]
      if(a===b||rotary(q)||Math.abs(q[0]-p[0])>24||Math.abs(q[1]-p[1])>24)continue
      const v=tangent(q,b[1]),cross=turn(u,v)
      if(cross<.638)continue
      const delta=[q[0]-p[0],q[1]-p[1]]
      const left=turn(delta,v)/cross,right=turn(u,delta)/cross
      if(left<.537||right<.537||left>18.867||right>18.867)continue
      // Glancing joins with a huge disparity in setbacks usually belong to
      // a separate slip road or a driveway parallel to the main road.
      if(Math.max(left,right)>Math.min(left,right)*5+5)continue
      const corner=move(p,u,left)
      const signal=plan.signals.some(s=>dist(s.p,corner)<16)
      if(!signal&&left+right>21.68)continue
      candidates.push({a,b,p,q,u,v,corner,left,right,signal,cost:left+right})
    }
  }
  const usedStart=new Set(),usedEnd=new Set()
  for(const {a,b,p,q,u,v,corner,left,right,signal} of candidates.sort((a,b)=>a.cost-b.cost)){
    if(usedStart.has(b)||usedEnd.has(a))continue
    const t=Math.min(left,right,signal?9.183:6.841)
    const begin=move(corner,u,-t),end=move(corner,v,t)
    const mix=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)]
    const curve=[p]
    for(let j=0;j<=10;j++){
      const f=j/10,p=pt(mix(mix(begin,corner,f),mix(corner,end,f),f))
      if(dist(p,curve.at(-1))>.043)curve.push(p)
    }
    if(dist(curve.at(-1),q)>.044)curve.push(q)
    // The nose of a taper is not an intersection. Reject a return that
    // cuts across the traffic lane in front of a bus or loading bay.
    // The straight lead-ins can be many metres long. Inspect their
    // interiors too so a curb cannot bridge two sides of the same road.
    const across=p=>pavement.at(...p)?.some(r=>distSq(...p,r.a,r.b)<(r.w-1.736)**2&&inRing(...p,r.line.outline))
    const cutsLane=[...segments(curve)].some(([p,,d,yaw])=>{
      for(let t=0;t<d;t+=.733)if(across(local(...p,yaw,t,0)))return true
      return false
    })
    if(cutsLane)continue
    usedStart.add(b);usedEnd.add(a)
    const inner=move(move(corner,u,.345),v,-.345)
    plan.patches.push({surface:'parking',p:[...curve,inner]})
    const crossing=signal||nearest(paths,corner,6.62)
    if(crossing){
      // Keep the inner offset smaller than the fillet radius. A wider
      // sidewalk folds back across the driving lane on acute corners.
      const radius=t*(1+u[0]*v[0]+u[1]*v[1])/turn(u,v)
      const pad=offset(curve,Math.min(signal?4.35:2.541,radius*.721))
      plan.patches.push({surface:'concrete',p:curve.concat(pad.reverse())})
    }
    if(!signal||t>2.2){
      const kerb=signal&&curve.length>6?curve.slice(2,-2):curve
      if(kerb.length>=2)plan.curbs.push(kerb)
    }
  }
}

function controls(ways,nodes,plan,map,named,paint){
  const used=new Set()
  for(const way of ways.values()){
    const t=way.tags
    if(!t||named.has(t.name)||!['primary','secondary','tertiary','unclassified','service','residential'].includes(t.highway))continue
    const seq=way.nodes
    for(let i=0;i<seq.length;i++){
      const node=nodes.get(seq[i])
      if(!node||node.t.highway!=='stop'||!inside(node.p)||closeToTerminal(node.p)||used.has(seq[i]))continue
      const p=node.p,dir=node.t.direction
      const line=nearest(map,p,4,r=>!r.line.outline&&(!t.name||r.line.name===t.name))
      if(!line)continue
      used.add(seq[i])
      const a=nodes.get(seq[i-1])?.p||p,b=nodes.get(seq[i+1])?.p||p
      for(const side of dir==='both'?sides:[dir==='backward'?-1:1]){
        const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])+(side===1?0:Math.PI)
        const position=world(p,yaw,dir==='both'?-5.16:-.12,0)
        const post=world(position,yaw,-.34,line.w+.629)
        if(plan.posts.some(q=>q[3]==='stop'&&dist(q,post)<3.4))continue
        plan.posts.push([...post,angle(yaw),'stop'])
        paint(plan,[world(position,yaw,0,t.oneway==='yes'?-.89*line.w:.04),world(position,yaw,0,line.w-.28)],.39)
        if(t.name&&t.highway!=='service'){
          const street=t.name.replace(' Avenue',' Ave').replace(' Street',' St').replace(' Drive',' Dr').replace(' Place',' Pl')
          plan.posts.push([...world(position,yaw,-2.39,line.w+.738),angle(yaw+Math.PI/2),'street',street])
        }
      }
    }
  }
}
function municipal(plan,curbs,map){
  for(const [x,z,doubled] of city.drains){
    if(closeToTerminal([x,z]))continue
    const e=nearest(curbs,[x,z],2.63)
    if(!e)continue
    plan.posts.push([...world(e.q,e.yaw,0,-.298),angle(e.yaw),'drain',doubled?'double':undefined])
  }
  for(const [x,z,colour] of city.hydrants){
    const p=[x,z]
    if(closeToTerminal(p))continue
    const e=nearest(curbs,p,6)
    let q=p,a=e?.yaw||0
    const line=nearest(map,p,16)
    if(e&&line&&line.dist<line.w+.284)q=world(e.q,e.yaw,0,.827)
    plan.posts.push([...q,angle(a),'hydrant',colour])
  }
}

function poles({plan,props,ways,nodes,map,major,curbs}){
  const grid=new Grid(24)
  const remember=p=>grid.add(p,p[0],p[1],23)
  const close=(p,d)=>grid.at(...p)?.some(q=>dist(q,p)<d)
  const tallKinds=['power','single','double','utility']
  for(const p of plan.posts)if(tallKinds.includes(p[3]))remember(p)
  const atPole=new Map()
  const majorStreets=({line})=>line.name!=='Ring Road'&&!['Lester Street','Sunview Street'].includes(line.name)
  const right=q=>{
    const line=nearest(map,q,22)
    if(line&&line.dist<line.w+.14){
      const curb=nearest(curbs,q,4)
      if(curb&&(!line.line.outline||inRing(...q,line.line.outline)||curb.dist<.42))return world(curb.q,curb.yaw,0,.613)
    }
    return pt(q)
  }
  const utility=(id,yaw)=>{
    if(atPole.has(id))return atPole.get(id)
    const node=nodes.get(id),p=node?.p
    if(!p||!inside(p,130)||closeToTerminal(p))return
    const main=nearest(major,p,22)
    if(main?.line.name==='Columbia Street West'&&main.dist<main.w+6.21)return
    const median=main&&main.dist<main.w*.62&&plan.patches.some(a=>a.surface!=='parking'&&inRing(...p,a.p))
    // Three changes of direction along the new west boulevard. Pole 142
    // sits directly at the curb lip, the other two sit in grass.
    const q=id===8645706141?[762.87,-536.01]:id===8645706142?[781.11,-503.27]:
      id===8645706143?[795.02,-475.41]:median?pt(p):right(p)
    if(close(q,1.289))return
    const light=node.t.highway==='street_lamp'
    const curb=nearest(curbs,q,5)
    plan.posts.push([...q,angle(median?main.yaw:curb?.yaw??yaw),light?'power':'utility',median&&light?'paired':undefined])
    atPole.set(id,q);remember(q)
    return q
  }
  for(const way of ways.values())if(way.tags?.power==='minor_line'){
    let path=[]
    for(const [i,id] of way.nodes.entries()){
      const p=nodes.get(id)?.p,q=nodes.get(way.nodes[i===0?1:i-1])?.p
      if(!p||!q)continue
      const v=utility(id,Math.atan2(p[1]-q[1],q[0]-p[0]))
      if(!v||path.length&&dist(path.at(-1),v)>86){
        existingSupply(way,path,plan)
        path=[]
      }
      if(v)path.push(v)
    }
    existingSupply(way,path,plan)
  }
  for(let i=props.length-1;i>=0;i--){
    const [x,z,type]=props[i],p=[x,z]
    if(type!=='lamp'||!inside(p)||closeToTerminal(p))continue
    const m=nearest(major,p,20,majorStreets)
    if(close(p,1.8)){props.splice(i,1);continue}
    if(!m||m.dist>m.w+3.287)continue
    props.splice(i,1)
    if(m.line.name==='Columbia Street West'||close(p,12))continue
    const median=m.dist<m.w*.388&&plan.patches.some(q=>inRing(x,z,q.p))
    const curb=nearest(curbs,p,4)
    if(!median&&!curb)continue
    const q=median?p:world(curb.q,curb.yaw,0,Math.max(.756,curb.dist))
    plan.posts.push([...q,angle(median?m.yaw:curb.yaw),median?'double':'single'])
    remember(q)
  }
  for(const {p,t} of nodes.values()){
    if((t.highway!=='bus_stop'&&t.traffic_sign!=='maxspeed')||!inside(p)||closeToTerminal(p)||t.name?.includes('Terminal'))continue
    if(t.highway==='bus_stop'&&(t.name==='FedBus Davis Centre'||plan.posts.some(r=>r[3]==='bus'&&r[4]===t.ref&&dist(r,p)<21)))continue
    const line=nearest(map,p,19)
    if(!line)continue
    const e=nearest(curbs,p,7.12,r=>Math.abs(Math.sin(line.yaw-r.yaw))<.55)
    const a=e?.yaw??line.yaw+(line.sign<0?Math.PI:0)
    const q=e?world(e.q,a,0,.778):world(line.q,a,0,line.w+.76)
    if(t.traffic_sign==='maxspeed'){
      if(t.maxspeed)plan.posts.push([...q,angle(a),'speed',t.maxspeed])
    }else{
      // On the north split of the Frank Tompa roundabout the local
      // curb is interrupted by a pedestrian refuge.
      const sign=t.ref==='3870'?world(q,a,0,.763):t.ref==='1961'?world(q,a,5.842,0):q
      plan.posts.push([...sign,angle(a),'bus',t.ref])
      if(t.shelter==='yes'&&!plan.posts.some(r=>r[3]==='shelter'&&dist(r,p)<19.4)&&e){
        // The Erb / Caroline roof is centred alongside the actual stop.
        // A typical 3 m offset puts its glazing across the rail path.
        const location=t.ref==='1961'?world(e.q,a,.115,3.64):world(e.q,a,-3.172,3.692)
        plan.posts.push([...location,angle(a),'shelter'])
        plan.patches.push({surface:'concrete',p:[[-2.45,-3.61],[2.45,-3.61],[2.45,1.217],[-2.45,1.217]].map(([u,v])=>world(location,a,u,v))})
      }
    }
  }
}


// Pole bases and signposts sit on the boulevard or on the outer edge of
// the paving. Point features and paths come from different surveys, so
// resolve conflicts with pedestrian and bicycle centres before baking.
function clearWalks(plan,streets,map,blocks){
  // Furniture is placed before the west and park path edits. Check each
  // candidate against its surveyed path without modifying the source
  // endpoints those edits still use to recognise the adjoining walks.
  const footways=streets.filter(r=>['foot','steps','bike'].includes(r.type)&&!r.sky).map(r=>({...r}))
  adjustWalks(footways,walkSurvey)
  const walks=index(footways,5)
  const gutters=index(plan.curbs.map(p=>({p})),1)
  const medians=plan.patches.filter(p=>p.surface!=='parking')
  const sheltered=shelterGrid(plan)
  const asphalt=new Grid(25)
  for(const patch of plan.patches)if(patch.surface==='parking')asphalt.addBox(patch,bounds(patch.p))
  const structures=new Grid(29)
  for(const b of blocks)if(!b.lifted)structures.addBox(b,bounds(b.p),.53)
  const moved=new Map(),existing=new Grid(17)
  for(const post of plan.posts){
    const [x,z,yaw,kind]=post
    if(['drain','shelter'].includes(kind))continue
    const p=[x,z],power=kind==='utility'||kind==='power'
    const tall=power||kind==='single'||kind==='double'
    const median=tall&&medians.some(r=>inRing(x,z,r.p))
    const roadside=q=>tall&&!median&&(nearest(gutters,q,.211)||
      map.at(...q)?.some(r=>r.line.outline&&inRing(...q,r.line.outline)))
    const clearance=power?1.115:kind==='bus'?.82:1.145
    const obstacle=(q,margin)=>nearest(walks,q,margin)||sheltered(q,.448)||roadside(q)||
      kind==='bus'&&asphalt.at(...q)?.some(a=>inRing(...q,a.p))
    if(!obstacle(p,clearance)){existing.add(p,x,z,1.6);continue}
    const line=nearest(map,p,20),along=line?.yaw??yaw
    const side=line?.sign??1
    let best=Infinity,result
    // Where the verge is pinched between a second path and a curb,
    // resolve a narrower setback instead of leaving an obstruction in
    // the path. Always retain a full half track past bicycle centres.
    const offsets=tall?[0,.234,-.234,.346,-.346,.46,-.46,.667,-.667,.859,-.859,1.29,-1.29,1.79,-1.79,2.28,-2.28]:
      [0,.46,-.46,.859,-.859,1.29,-1.29,1.79,-1.79,2.28,-2.28]
    // A rebuilt cycle track may occupy the entire old grass verge.
    // Keep hydrants in the first strip beyond the double path.
    if(kind==='hydrant')offsets.push(2.937,-2.937,3.49,-3.49,4.141,-4.141,4.69,-4.69)
    for(const margin of tall?[clearance,.834]:[clearance]){
      if(result||!obstacle(p,margin)&&!nearest(walks,p,1.094,r=>r.line.type==='bike'))break
      for(const dx of [0,-.63,.63,-1.24,1.24,-2.06,2.06,-2.78,2.78])for(const dz of offsets){
        const q=world(p,along,dx,dz*side)
        const cost=Math.hypot(dx,dz)+Math.max(-dz,0)*.092
        if(cost>=best||cost>.001+(power?2.049:kind==='hydrant'?5.31:2.94)||obstacle(q,margin))continue
        if(tall&&margin<clearance&&nearest(walks,q,1.094,r=>r.line.type==='bike'))continue
        if(existing.at(...q)?.some(a=>dist(a,q)<.72)||structures.at(...q)?.some(b=>inRing(...q,b.p)||nearLine(...q,b.p,.33)))continue
        if(map.at(...q)?.some(r=>r.line.outline?inRing(...q,r.line.outline):distSq(...q,r.a,r.b)<(r.w+.149)**2))continue
        result=q;best=cost
      }
    }
    if(result){
      post[0]=result[0];post[1]=result[1]
      if(power)moved.set(p.join(','),result)
      existing.add(result,...result,1.6)
    }
  }
  for(const line of plan.cables)for(let i=0;i<line.length;i++)line[i]=moved.get(line[i].join(','))||line[i]
}

export function details({streets,blocks,props,nodes,ways,named,plan,paint,zebra}){
  addWalks(streets,plan)
  const {map,major}=localStreets(streets,plan,paint,zebra)
  corners(plan,streets)
  const curbs=index(plan.curbs.map(p=>({p})),7.2)
  municipal(plan,curbs,map)
  controls(ways,nodes,plan,map,named,paint)
  poles({props,ways,nodes,map,major,curbs,plan})
  clearWalks(plan,streets,map,blocks)
}
