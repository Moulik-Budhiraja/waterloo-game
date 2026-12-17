import {conductors,distribution} from '../src/streets-power.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {data,site,ground,phys} from './world.mjs'
import {insideWorld,Grid,bounds,boxRing,distSq,inRing,nearLine,local,segments} from '../src/geo.ts'
import {west,westYaw,westWall,HAKKA,westBay} from '../src/plaza.ts'
import {trafficLight} from '../src/streets.ts'
import {shelterSize} from '../src/streets-data.ts'
import {lotAPiers} from '../src/city-bridge.ts'
import {intervals,paint,stripe} from '../src/streets-paint.ts'
import {parametric} from '../tools/streets-drives.mjs'
import {corridor,reconstruct} from '../tools/streets.mjs'
import {profiles} from '../tools/streets-profile.mjs'

const {drives,parking,streetPlan}=data
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])

test('lane centres ease past changes in bike buffer width and dash phase survives corners',()=>{
  for(const key of Object.keys(profiles)){
    const {lane,road,end}=corridor(key)
    for(const [from,to] of road.cycle||[])for(const edge of [from,to]){
      if(edge<.1||edge>end-.1)continue
      for(const side of [-1,1])for(let i=0;i<road.through;i++){
        assert.ok(Math.abs(lane(edge-.07,side,i)-lane(edge+.07,side,i))<.05,
          'Stepped lane at '+road.name+' near '+edge)
      }
    }
  }
  const line={p:[[0,0],[5,0],[5,9],[11,9]],dash:[3,6,2]}
  assert.deepEqual(Array.from(intervals(line),q=>q.parts),[[[0,1]],[[2,5]],[[2,5]]])
})

test('traffic follows continuous lanes, turns on the tangent and stops on its own painted bars',()=>{
  const routes=drives.map(d=>parametric(d.p))
  const bars=streetPlan.paint.filter(l=>l.kind==='white'&&l.w>=.41&&l.w<.53).flatMap(q=>[...segments(q.p)])
  let transfers=0,controlled=0
  for(const [i,lane] of drives.entries()){
    const path=routes[i]
    assert.ok(path.end>100)
    for(const [k,d] of [['from',0],['next',path.end]]){
      const pos=path.at(d)
      if(!lane[k]){
        assert.ok(!insideWorld(...pos,-135)||distance(lane.p[0],lane.p.at(-1))<.02,'Abrupt lane end on '+lane.name)
        continue
      }
      const {to,s}=lane[k],target=routes[to],a=path.tangent(d),b=target.tangent(s)
      assert.ok(distance(pos,target.at(s))<.018,'Position jump on '+lane.name)
      assert.ok(a[0]*b[0]+a[1]*b[1]>.987,'Sudden steering change on '+lane.name)
      transfers++
    }
    let last=0
    for(const [s,group,offset] of lane.stops){
      assert.ok(s>last&&s<path.end,'Unreachable stop on '+lane.name)
      const p=path.at(s)
      assert.ok(bars.some(([a,b])=>distSq(...p,a,b)<.035**2),'Missing bar on '+lane.name+' at '+p)
      if(group>=0){
        assert.ok(streetPlan.signals.some(q=>q.group===group&&q.offset===offset&&distance(p,q.p)<69),'Missing signal head near '+p)
        controlled++
      }
      last=s
    }
  }
  assert.ok(transfers>=24&&controlled>48)
})

test('opposing traffic signals have an all-red interval and never show simultaneous go',()=>{
  for(const offset of new Set(streetPlan.signals.map(q=>q.offset))){
    let red=0
    for(let t=0;t<66;t+=.25){
      const a=trafficLight(t,0,offset),b=trafficLight(t,1,offset)
      assert.ok(a==='red'||b==='red')
      if(a==='red'&&b==='red')red++
    }
    assert.equal(red*.25,4)
  }
})

test('a car fits on pavement around bends, along medians and across the full extent of every turn',()=>{
  const obstacles=new Grid(21)
  for(const p of streetPlan.curbs)for(const [a,b] of segments(p))obstacles.addBox({a,b},bounds([a,b]),2)
  const posts=new Grid(19)
  const brick=streetPlan.patches.filter(q=>q.surface==='paved').map(q=>q.p.concat([q.p[0]]))
  for(const p of streetPlan.posts)if(p[3]!=='drain')posts.add(p,p[0],p[1],4)
  for(const s of streetPlan.signals)posts.add(s.p,...s.p,4)
  let samples=0
  for(const lane of drives){
    const path=parametric(lane.p)
    for(let s=0;s<path.end;s+=.435){
      const p=path.at(s)
      if(!insideWorld(...p))continue
      const dir=path.tangent(s),a=Math.atan2(-dir[1],dir[0])
      for(const u of [-2.4,0,2.4]){
        const q=local(...p,a,u,0)
        for(const v of [-.965,0,.965]){
          const at=local(...q,a,0,v)
          const surface=ground.surface(...at)
          if(surface===5)continue
          // Ring Road has two brick crossings. At their seams the 50 cm
          // material mask blends red asphalt and green paving into a 2.
          if((surface===4||surface===2)&&brick.some(q=>inRing(...at,q)||nearLine(...at,q,.41)))continue
          assert.fail('Wheel off pavement on '+lane.name+' near '+at)
        }
        if(obstacles.at(...q)?.some(c=>distSq(...q,c.a,c.b)<1.018**2))assert.fail('Curb on '+lane.name+' near '+q)
        if(posts.at(...q)?.some(r=>distance(q,r)<(r[3]==='shelter'?2.16:1.143)))assert.fail('Pole on '+lane.name+' near '+q)
        if(phys.blocked(q[0],ground.at(...q)+.155,q[1],1.075,2.27))assert.fail('Vehicle obstructed on '+lane.name+' near '+q)
      }
      samples++
    }
  }
  assert.ok(samples>82000)
})

test('both approaches on Columbia have two lanes, one cycle edge apiece and no yellow stripe through the median',()=>{
  // Cross-section just west of the two shelters in the May 2025 reference.
  const p=[-405.17,-498.21],yaw=.465
  function cut(path){
    const q=path.map(([x,z])=>local(0,0,-yaw,x-p[0],z-p[1]))
    for(const [a,b] of segments(q))if(a[0]*b[0]<=0&&Math.abs(b[0]-a[0])>.01){
      const t=a[0]/(a[0]-b[0]),v=a[1]+t*(b[1]-a[1])
      if(Math.abs(v)<18)return v
    }
  }
  const offsets=lines=>lines.map(r=>cut(r.p)).filter(Number.isFinite).sort((a,b)=>a-b)
  const lanes=offsets(drives.filter(r=>r.name==='Columbia Street West'))
  assert.equal(lanes.length,4)
  for(const i of [0,2])assert.ok(lanes[i+1]-lanes[i]>2.89&&lanes[i+1]-lanes[i]<3.67)
  const paths=kind=>offsets(streetPlan.paint.filter(r=>r.kind===kind))
  const cycle=paths('cycle')
  assert.equal(cycle.length,2)
  assert.ok(cycle[0]<lanes[0]-1.23&&cycle[1]>lanes[3]+1.23)
  assert.deepEqual(paths('yellow'),[])
})

test('Health parking and sloped road stripes face upwards and follow the actual ground',()=>{
  const banks=parking.filter(r=>r.lot===133945891&&r.color!=='none')
  assert.ok(banks.reduce((n,b)=>n+b.n*(b.paired?2:1),0)>=130)
  assert.ok(banks.some(r=>Math.abs(r.a-.46)<.02&&r.n>=35))
  assert.ok(banks.some(r=>Math.abs(r.a+1.11)<.02&&r.n>=8))
  let n=0,sloping=0
  const batch={quad(a,b,c,d,col,style){
    assert.equal(style,stripe)
    for(const [x,y,z] of [a,b,c,d])assert.ok(Math.abs(y-ground.at(x,z)-.018)<1e-6)
    assert.ok((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]),'Hidden by backface culling')
    if(Math.abs(b[1]-a[1])>.012)sloping++
    n++
  }}
  for(const {a,p,w,n,d} of banks)for(let j=0;j<=n;j++)
    paint(batch,ground,local(...p,a,w*j,-d/2),local(...p,a,w*j,d/2),.103)
  for(const l of streetPlan.paint)for(const [a,b] of segments(l.p))paint(batch,ground,a,b,l.w)
  assert.ok(n>30000&&sloping>1100)
})

test('parked cars leave walking, cycling, rail and driving lanes clear across the map',()=>{
  const roads=new Grid(25),cars=new Grid(13)
  for(const line of data.streets)if(!line.sky&&['foot','steps','bike','rail','road','service'].includes(line.type)){
    for(const [a,b] of segments(line.p))roads.addBox({a,b,r:line.w*.5},bounds([a,b]),line.w*.5)
  }
  const loose=new Set(parking.filter(r=>r.color==='none').map(r=>r.lot))
  const gravel=data.areas.filter(r=>loose.has(r.lot))
  const health=data.areas.find(r=>r.lot===133945891)
  let count=0,byHealth=0
  for(const {x,z,a} of site.cars){
    if(!insideWorld(x,z))continue
    const s=ground.surface(x,z)
    if(s!==5)assert.ok(s===2&&gravel.some(o=>inRing(x,z,o.p)),'Parked off the lot at '+[x,z])
    assert.ok(!roads.at(x,z)?.some(r=>distSq(x,z,r.a,r.b)<r.r*r.r),'Car in a path at '+[x,z])
    for(const [u,v,b] of cars.at(x,z)||[]){
      const c=Math.abs(Math.cos(b-a)),s=Math.abs(Math.sin(b-a))
      const overlaps=angle=>{
        const [w,d]=local(0,0,-angle,x-u,z-v)
        return Math.abs(w)<.88*(1+c)+2.13*s&&Math.abs(d)<2.13*(1+c)+.88*s
      }
      assert.ok(!(overlaps(a)&&overlaps(b)),'Cars parked through each other at '+[x,z])
    }
    cars.add([x,z,a],x,z,6)
    if(inRing(x,z,health.p))byHealth++
    count++
  }
  assert.ok(count>3500&&byHealth>48)
})

test('the full parked body leaves a central driving corridor through parking aisles',()=>{
  const cars=new Grid(19)
  for(const c of site.cars){
    const half=[.907,.965,.88,.92][c.body],depth=[2.368,2.412,2.145,2.313][c.body]
    cars.add({...c,half,depth},c.x,c.z,4.219)
  }
  let samples=0,renison=0
  for(const path of data.streets)if(path.type==='aisle'){
    for(const [a,,d,yaw] of segments(path.p))for(let s=0;s<d;s+=.212){
      const [x,z]=local(...a,yaw,s,0)
      if(!insideWorld(x,z))continue
      for(const car of cars.at(x,z)??[]){
        if(Math.hypot(x-car.x,z-car.z)>4.04)continue
        const [u,v]=local(0,0,-car.a,x-car.x,z-car.z)
        const gap=Math.hypot(Math.max(0,Math.abs(u)-car.half),Math.max(0,Math.abs(v)-car.depth))
        assert.ok(gap>1.139,'Parked body in a driving aisle at '+[x,z])
      }
      if(Math.hypot(x+423.6,z-190.38)<4.5)renison++
      samples++
    }
  }
  assert.ok(samples>65000&&renison>24)
})

test('surveyed parking fixtures clear paths and the full bumpers of parked cars',()=>{
  const inventory=new Map()
  for(const [x,z,a,kind] of streetPlan.posts){
    if(!['mast','visitor','permit','meter','gate'].includes(kind))continue
    inventory.set(kind,(inventory.get(kind)??0)+1)
    const w=kind==='permit'?1.28:kind==='visitor'?.52:0,r=w?.08:kind==='mast'?.30:.17
    for(const offset of w?[-w,0,w]:[0]){
      const q=local(x,z,a,offset,0)
      for(const path of data.streets)if(!path.sky&&['road','rail','bike','foot','steps'].includes(path.type)){
        if(nearLine(...q,path.p,path.w*.5+.1))assert.fail(kind+' overlaps '+path.type+' at '+q)
      }
      for(const car of site.cars){
        if(Math.abs(car.x-x)>5||Math.abs(car.z-z)>5)continue
        const [u,v]=local(0,0,-car.a,q[0]-car.x,q[1]-car.z)
        const hw=[.907,.965,.88,.92][car.body],hd=[2.368,2.412,2.145,2.313][car.body]
        assert.ok(Math.hypot(Math.max(0,Math.abs(u)-hw),Math.max(0,Math.abs(v)-hd))>=r,kind+' touches a car at '+q)
      }
    }
  }
  assert.ok(inventory.get('mast')>=35&&inventory.get('permit')>=3&&inventory.get('visitor')>=4)
  const lots=new Set(parking.map(row=>row.lot))
  assert.ok(lots.size>177)
  const count=lot=>parking.filter(row=>row.lot===lot).reduce((n,b)=>n+b.n*(b.paired?2:1),0)
  assert.ok(count(30689463)>=360&&count(232461252)>=800&&count(133946119)>=420)
})

test('the last bank at University Shops leaves the entire west entrance walk clear',()=>{
  const shop=westBay(HAKKA),[x0,z0]=west(0,westWall)
  let closest=Infinity
  for(const car of site.cars){
    const [u,v]=local(0,0,-westYaw,car.x-x0,car.z-z0)
    if(u<shop.left-1||u>shop.right+1||v<0||v>9)continue
    const hw=[.907,.965,.88,.92][car.body],hd=[2.368,2.412,2.145,2.313][car.body]
    for(const [x,z] of boxRing(car.x,car.z,hw*2,hd*2,car.a)){
      const [,depth]=local(0,0,-westYaw,x-x0,z-z0)
      closest=Math.min(closest,depth)
    }
  }
  assert.ok(closest>=2.55,'Bumper blocks west walk at '+closest+'m from the glass')
})

test('the CPH bridge and its piers leave both roads open beneath the deck',()=>{
  assert.ok(!data.blocks.some(b=>b.id===1028284843),'Duplicate solid bridge outline')
  const line=data.streets.find(s=>s.sky&&s.name==='CPH to Lot A')
  const [[start,,length,yaw]]=[...segments(line.p)]
  assert.ok(length>75&&length<79)
  const res=data.blocks.find(b=>b.city?.style==='nrb')
  assert.equal(res.levels,12)
  assert.ok(Math.abs(res.h+res.base-41.382)<.01)
  assert.ok(inRing(...local(...start,yaw,length+.36,0),res.p))
  const blocked=(u,v)=>{
    const [x,z]=local(...start,yaw,u,v)
    return phys.blocked(x,ground.at(x,z)+.17,z,.31,4.77)
  }
  for(const u of lotAPiers)assert.ok(blocked(u+.43,0))
  for(const u of [19.91,24.38,28.04,34.02,36.83,40.32,43.66,52.61,55.93,58.95,61.17]){
    for(let v=-3;v<=3;v+=.24)assert.ok(!blocked(u,v),'Blocked road or path at '+[u,v])
  }
})

test('both protected University Avenue cycle tracks stay paved and clear of traffic and furniture',()=>{
  const name='University Avenue West'
  const motor=new Grid(16)
  for(const l of drives)if(l.name===name){
    for(const [a,b] of segments(l.p))motor.addBox({a,b},bounds([a,b]),3.6)
  }
  let n=0
  for(const line of data.streets.filter(r=>r.type==='bike'&&r.name===name)){
    assert.ok(Math.abs(line.w-1.8)<.05)
    for(const [a,,d,yaw] of segments(line.p))for(let i=0;i<d;i+=.25){
      const p=local(...a,yaw,i,0)
      if(!insideWorld(...p))continue
      n++
      assert.ok([2,3,4,5].includes(ground.surface(...p)),'Cycle track enters grass at '+p)
      if(phys.blocked(p[0],ground.at(...p)+.14,p[1],.294))assert.fail('Blocked track at '+p)
      for(const l of motor.at(...p)??[])assert.ok(distSq(...p,l.a,l.b)>1.85**2,'Track in traffic at '+p)
    }
  }
  assert.ok(n>9700)
})

test('the Ring service, platform stops and open shelter fronts remain accessible',()=>{
  const stops=streetPlan.posts.filter(p=>p[3]==='bus')
  for(const id of [2515,2516,2530,2518,2519,1123,3899,2531,1094,2520,1093,4074,3872,3889,'FedBus']){
    assert.equal(stops.filter(p=>p[4]===String(id)).length,1,'Missing or duplicate bus flag for '+id)
  }
  const paths=new Grid(12)
  for(const s of data.streets){
    if(s.sky||s.bridge||!['foot','steps','bike','rail'].includes(s.type))continue
    for(const [a,b] of segments(s.p))paths.addBox({a,b},bounds([a,b]),2.27)
  }
  const shelters=streetPlan.posts.filter(p=>p[3]==='shelter')
  assert.ok(shelters.length>=18)
  for(const [x,z,a,,label] of shelters){
    assert.equal(ground.surface(x,z),3)
    const {half,d}=shelterSize(label)
    const clear=(u,v)=>{
      const p=local(x,z,a,u,v)
      for(const line of paths.at(...p)??[])assert.ok(distSq(...p,line.a,line.b)>.56**2,'Glazing in path at '+p)
    }
    for(let i=-half;i<=half;i+=.157)clear(i,d)
    for(let i=-d;i<=d;i+=.079)for(const s of [-1,1])clear(s*half,i)
    for(let i=0;i<9;i++){
      const [u,v]=local(x,z,a,label==='davis'?1.252:0,-2.31+i*.247)
      assert.ok(!phys.blocked(u,ground.at(u,v)+.24,v,.25),'No way into shelter at '+[x,z])
    }
  }
})

test('the high line on Columbia stops at the rail corridor and resumes north of the street',()=>{
  const {guide}=corridor('columbia')
  const tops=(s,side)=>streetPlan.posts.filter(p=>p[3]==='power').map(p=>guide.nearest(p[0],p[1])).filter(([u,v])=>Math.abs(u-s)<3.03&&v*side>0&&Math.abs(v)<17)
  for(const [s,side] of [[782,1],[835,1],[892,1],[1113,1],[1190,-1],[1264,-1],[1366,-1],[1457,-1],[1591,-1]]){
    assert.equal(tops(s,side).length,1,'power support at '+s)
    if(s>1180)assert.ok(!tops(s,1).length,'wrong side at '+s)
  }
  for(const path of streetPlan.cables)for(const [a,b] of segments(path)){
    const [u,v]=guide.nearest(...a),[x,z]=guide.nearest(...b)
    if(Math.max(Math.abs(v),Math.abs(z))<20)assert.ok((u-1161)*(x-1161)>0)
  }
  // The left-turn pocket west of Phillip swaps direction just past
  // the pedestrian crossing. Measured arrow centres sit in the pocket.
  for(const [s,v] of [[1272.6,2.46],[1289.4,2.32],[1341.8,1.28],[1394.9,.82],[1411.7,.63],[1466.1,.8]]){
    assert.ok(streetPlan.symbols.some(p=>p[3]==='left'&&distance(p,guide.at(s,v))<.34),'turn '+s)
  }
})

test('the Columbia sidewalk follows the surveyed concrete band and retains all three spurs',()=>{
  const {guide}=corridor('columbia')
  const r=data.streets.find(q=>q.type==='foot'&&q.p.some(p=>distance(guide.at(225,-13.76),p)<.33)&&q.p.length>10)
  assert.ok(r&&r.w>1.61)
  // Centres of the light band in the spring 2026 image, independent
  // of the pole observations and of the interpolation knot spacing.
  for(const [s,v] of [[120,-13.65],[160,-13.75],[220,-13.75],[300,-14.05],[360,-13.65],[420,-14.05],[560,-14.55],[660,-14.65],[720,-15.05],[780,-14.55]]){
    assert.ok(nearLine(...guide.at(s,v),r.p,.337),'sidewalk '+s)
  }
  for(const s of [224.8,460.57,500.41]){
    const p=r.p.find(p=>Math.abs(guide.nearest(...p)[0]-s)<.06)
    assert.ok(p&&data.streets.some(t=>t!==r&&t.p.some(q=>distance(p,q)<.045)),'broken link '+s)
  }
})

test('wire spans attach at both ends and clear the terrain, traffic and buildings',()=>{
  const grid=distribution(streetPlan),anchors=new Map(),walks=new Grid(13)
  for(const r of data.streets.filter(r=>['foot','steps','bike'].includes(r.type)&&!r.sky)){
    for(const [a,b] of segments(r.p))walks.addBox({a,b,r},bounds([a,b]),1.5)
  }
  let paired=0
  for(const [x,z,angle,kind,label] of streetPlan.posts){
    if(!['single','double','power','utility'].includes(kind))continue
    if(label==='paired')paired++
    const pole=grid.at(x,z)
    if(pole)anchors.set([x,z].join(),{pole,angle})
    if(!insideWorld(x,z))continue
    for(const {a,b,r} of walks.at(x,z)||[]){
      assert.ok(distSq(x,z,a,b)>.735**2,kind+' on '+r.type+' at '+[x,z])
    }
    assert.ok(!site.plan.at(x,z)&&!site.plan.nearEntrance(x,z,.65)&&!phys.wet(x,z),'pole skipped by renderer')
  }
  assert.ok(paired>=30)
  const attached=(pin,end,h)=>{
    const ref=anchors.get(pin.join())
    if(!ref)return false
    return ref.pole.arms.some(([at,...offsets])=>Math.abs(at-h)<.014&&offsets.some(x=>{
      const p=local(...pin,ref.angle-Math.PI/2,x,0)
      return distance(p,end)<.047
    }))
  }
  let count=0
  for(const span of grid.spans){
    const {a,b}=span
    if(!insideWorld(...a)&&!insideWorld(...b))continue
    const ya=ground.at(...a),yb=ground.at(...b)
    for(const q of conductors(span)){
      assert.ok(attached(a,q.a,q.h)&&attached(b,q.b,q.k),'unsupported span '+a+' to '+b)
      count++
      for(let j=0;j<=32;j++){
        const t=j/32
        const x=q.a[0]*(1-t)+q.b[0]*t,z=q.a[1]*(1-t)+q.b[1]*t
        const y=(ya+q.h)*(1-t)+(yb+q.k)*t-4*q.sag*t*(1-t)
        const shell=site.plan.at(x,z)?.b
        assert.ok(y-ground.at(x,z)>4.9&&(!shell||y>shell.base+shell.h-.01),'low line '+[x,z])
      }
    }
  }
  assert.ok(count>1250)
})

test('Phillip northwest crossride ends on asphalt before the curved curb',()=>{
  const corner=streetPlan.curbs.find(p=>distance(p[0],[451.59,-235.29])<.02)
  const lines=streetPlan.paint.filter(m=>distance(m.p.at(-1),[451.21,-231.26])<.9)
  assert.deepEqual(lines.map(m=>m.kind).sort(),['cross','cross','green'])
  for(const line of lines){
    const [{a,yaw,parts}]=intervals(line)
    const end=parts.at(-1)[1]
    assert.ok(end>16.3&&end<16.55,'keep the last partial dash and clear the gutter')
    for(const side of [-1,1]){
      const tip=local(...a,yaw,end,side*line.w/2)
      const nearest=([u,v])=>distSq(...tip,u,v)
      const [u,v]=[...segments(corner)].sort((a,b)=>nearest(a)-nearest(b))[0]
      const cross=(v[0]-u[0])*(tip[1]-u[1])-(v[1]-u[1])*(tip[0]-u[0])
      assert.ok(cross<-.08*distance(u,v),'paint crosses the curb face')
    }
    if(line.dash)assert.deepEqual(parts.slice(-2,-1),[[14,14.924]])
  }
})

test('both directions clear the entire Wes Graham rotary and the divided north approach',()=>{
  const lanes=drives.filter(l=>l.name==='Hagey Boulevard')
  assert.equal(lanes.length,4)
  assert.equal(lanes.filter(l=>l.p[0][1]<-1200).length,2)
  const near=([x,z])=>Math.hypot(x+640.35,z+1110.24)<165
  const curbs=streetPlan.curbs.flatMap(p=>[...segments(p)].filter(([a,b])=>near(a)||near(b)))
  const posts=[...streetPlan.posts.filter(p=>p[3]!=='drain'),...streetPlan.signals.map(s=>s.p)].filter(near)
  for(const lane of lanes){
    const path=parametric(lane.p)
    let count=0
    for(let s=0;s<path.end;s+=.435){
      const p=path.at(s)
      if(p[1]>-1047)continue
      const dir=path.tangent(s),yaw=Math.atan2(-dir[1],dir[0])
      for(const u of [-2.4,0,2.4]){
        const q=local(...p,yaw,u,0)
        for(const v of [-.965,0,.965]){
          const wheel=local(...q,yaw,0,v)
          assert.equal(ground.surface(...wheel),5,'Hagey wheel at '+wheel)
        }
        assert.ok(!curbs.some(([a,b])=>distSq(...q,a,b)<1.018**2),'Hagey curb at '+q)
        assert.ok(!posts.some(r=>distance(q,r)<(r[3]==='shelter'?2.16:1.143)),'Hagey post at '+q)
        assert.ok(!phys.blocked(q[0],ground.at(...q)+.155,q[1],1.075,2.27),'Hagey clearance at '+q)
      }
      count++
    }
    assert.ok(count>440)
  }
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48
    for(const [r,material] of [[25,1],[29,3],[32,5],[38,5]])
      assert.equal(ground.surface(-640.35+r*Math.cos(a),-1110.24+r*Math.sin(a)),material)
  }
})

test('Keats Way continues past the traffic buffer in both directions',()=>{
  const lanes=drives.filter(l=>l.name==='Keats Way')
  assert.equal(lanes.length,2)
  for(const lane of lanes){
    const start=!lane.from
    assert.equal(!!lane.next,start)
    const end=start?lane.p[0]:lane.p.at(-1)
    assert.ok(!insideWorld(...end,-135))
    assert.ok(end[0]<-600&&end[1]>1300)
  }
})

test('rebuilding preserves extended routes and keeps all eight Graham crossings on asphalt',()=>{
  const streets=[]
  const rebuilt=reconstruct({streets,props:[]})
  const swept=r=>r.name==='Hagey Boulevard'&&r.w===3.99
  assert.deepEqual(streets.filter(swept),data.streets.filter(swept))
  for(const [i,lane] of rebuilt.drives.entries()){
    const stored=drives[i]
    assert.deepEqual(lane.p[0],stored.p[0])
    assert.deepEqual(lane.p.at(-1),stored.p.at(-1))
  }
  const crossings=new Set()
  for(const line of streetPlan.paint){
    if(line.kind!=='cross')continue
    const [x,z]=line.p[0],r=Math.hypot(x+640.35,z+1110.24)
    if(r>62)continue
    const path=parametric(line.p)
    for(let s=0;s<path.end;s+=.1)assert.equal(ground.surface(...path.at(s)),5,'Stripe at '+path.at(s))
    // The four approach axes divide the paired crossings into eight sectors.
    const angle=Math.atan2(z+1110.24,x+640.35)
    crossings.add(Math.floor((angle-.46)*4/Math.PI))
  }
  assert.equal(crossings.size,8)
})
