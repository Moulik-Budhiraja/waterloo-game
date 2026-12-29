import test from 'node:test'
import assert from 'node:assert/strict'
import {Architecture} from '../src/buildings.ts'
import {DoubleSide,MeshLambertMaterial,PlaneGeometry} from 'three'
import {CENTER,RADIUS,local,inRing,segments,distSq} from '../src/geo.ts'
import {Physics,Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {westEnd,MARKET,PPX,AGHA} from '../src/shops-west-plan.ts'
import {YUN,HERO,SLAP,HOU,MOM,BABA} from '../src/shops-plan.ts'
import {plan,where,venues,interior,labels,phys,site,navigation} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'
import {actions,approaches} from './activity.mjs'
import {frontageErrors,surveyRoom} from '../tools/shops-check.mjs'
import {gradeShops} from '../tools/shops.mjs'

const shops=venues.filter(l=>l.b.shop)
const near=(a,b,epsilon)=>Math.abs(a-b)<epsilon

test('plaza · door centres and signs align with independently sampled photographs',()=>{
  const samples=frontageErrors(where)
  assert.ok(samples.length>=48)
  assert.deepEqual(samples.filter(s=>s.error>s.tolerance),[])
})

test('plaza · two counters, two doors and a continuous dining hall in units 35 and 36',()=>{
  const r=interior(where(YUN)),nav=navigation(r,.158)
  assert.equal(r.entrances.length,2)
  assert.ok(r.entrances[1][0]-r.entrances[0][0]>5.7)
  assert.equal(nav.targets.length,2)
  assert.ok(nav.targets.every(p=>nav.component(p,.176)===nav.main))
  const service=approaches(r)
  assert.equal(service.length,2)
  assert.ok(service.every(q=>q.positions.length>9))
  assert.equal(where(HERO).b.shop,'Hero Tea')
  assert.equal(where(HOU).b.shop,'Hou Kee Chinese Bistro')
  assert.equal(where(SLAP).b.shop,'Slap Burgers')
  assert.equal(where(MOM).b.shop,'Mom’s Pan-Fried Bun')
  assert.equal(where(BABA).b.shop,'Baba Chicken Grill')
})

test('plaza · Lazeez dining recess, raised counter, stools, entrance and exit',()=>{
  const l=where(39606058),{r,signs}=surveyRoom(l,plan)
  const mark=s=>signs.find(q=>q.title===s)
  const [door,front]=r.entrances[0]
  assert.equal(r.entrances.length,1)
  assert.ok(door>2.21&&door<2.91&&front>9.41)
  assert.ok(near(mark('EXIT').x,door,.084))
  assert.ok(near(mark('Cola clock').x,0,.151))
  assert.ok(mark('Lazeez wallpaper').x< -3&&mark('Proudly Canadian').z<4)
  const blocked=(x,z)=>{const [u,v]=r.world(x,z);return r.barriers.blocked(u,r.y+.11,v,.299,1.64)}
  assert.ok(blocked(-3.41,front-.647),'missing bin under sealed door')
  for(let v=front;v>5.977;v-=.053)assert.ok(!blocked(door,v),'blocked order queue')
  assert.ok(blocked(5.057,7.54),'missing coolers')
  for(const [x,z] of [[-5.033,4.619],[-3.666,4.65],[-4.892,7.777],[-2.136,7.738],[-1.486,7.738]])assert.ok(blocked(x,z+.605),'missing dining group')
  for(let z=6.6;z<8.41;z+=.047)assert.ok(!blocked(-3.6,z),'blocked aisle to sealed door')
  const seats=actions(r).filter(q=>q.seat!==undefined)
  assert.ok(seats.length>=11)
  assert.ok(seats.filter(p=>p.y>r.y+.14).length>=5)
  assert.ok(approaches(r,seats,.134).every(s=>s.positions.length))
  const counter=approaches(r)
  assert.deepEqual(counter.map(c=>c.point.product).sort(),['drink','half','meal','rocks','sticks'])
  assert.ok(counter.every(c=>c.positions.length>12))
})

test('shops · casework and partitions stay within demising walls',()=>{
  const outside=[]
  for(const l of shops){
    const model=surveyRoom(l,plan)
    if(model.outside.length)outside.push([l.b.shop,model.outside[0]])
  }
  assert.deepEqual(outside,[])
})

test('shops · the terrain clears even the oblique seams between neighbours',()=>{
  const problems=[]
  for(const l of shops){
    const {p,shop,base}=l.b
    const check=(x,z)=>{
      if(plan.terrain.at(x,z)>base-.018&&!problems.includes(shop))problems.push(shop)
    }
    for(const [a,b,len,yaw] of segments(p,true))for(let i=0;i<len;i+=.087)check(...local(...a,yaw,i,0))
    const [x,z]=l.origin,[w,d]=l.size
    for(let i=-w/2;i<=w/2;i+=.428)for(let j=-d/2;j<=d/2;j+=.428){
      const p=local(x,z,l.yaw,i,j)
      if(inRing(...p,l.b.p))check(...p)
    }
  }
  assert.deepEqual(problems,[])
})

test('shops · a slanted floor clips both sides of a grid diagonal',()=>{
  const field=new Float32Array(81).fill(0)
  const ix=(u,v)=>u+9*v
  field[ix(2,2)]=2
  const p=[[2.5,4.4],[3.3,5.3],[5.2,2.9],[4.5,2.1]]
  const layout={b:{shop:'fixture',visit:true,base:.7,p}}
  gradeShops(field,ix,[layout])
  assert.ok(field[ix(2,2)]<1.06)
  assert.equal(field[ix(0,0)],0)
})

test('shops · every sidewalk threshold works on foot in both directions',()=>{
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  world.outdoor=phys.outdoor
  const failures=[]
  for(const l of shops)for(const d of l.doors)for(const dir of [-1,1]){
    const [x,z]=local(d.x,d.z,d.yaw,0,dir*2.142)
    const [tx,tz]=local(d.x,d.z,d.yaw,0,-dir*2.142)
    const p=new Walker(),cam=new Chase(),angle=d.yaw+(dir>0?0:Math.PI)
    rooms.enter()
    p.teleport(x,world.height(x,z),z,angle)
    rooms.scan(p)
    cam.place(angle,.079);cam.tick(1/60,p,world,true)
    let jump=0,minArm=20
    for(let i=0;i<166&&Math.hypot(p.x-tx,p.z-tz)>.028;i++){
      const h=p.y
      p.tick(1/60,{forward:1,right:0,run:false,jump:false},angle,world)
      rooms.scan(p)
      cam.tick(1/60,p,world)
      minArm=Math.min(minArm,cam.arm)
      jump=Math.max(jump,Math.abs(p.y-h))
    }
    const distance=Math.hypot(p.x-tx,p.z-tz)
    if(jump>.082||minArm<=.2||distance>.045||rooms.active?.l!==(dir>0?l:undefined))failures.push([l.b.shop,dir,distance,jump,minArm])
  }
  assert.deepEqual(failures,[])
})

test('plaza · carry a meal out to the walk and reach the outdoor dining areas',()=>{
  const l=where(39606053),r=interior(l),d=l.doors[0]
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  world.outdoor=phys.outdoor
  const life=new Life(),cam=new Chase(),p=new Walker(),quiet={selected:[]}
  const seats=[...new Set([...site.points.cells.values()].flat())].filter(q=>{
    if(q.seat===undefined)return false
    const [u,v]=local(0,0,-d.yaw,q.x-d.x,q.z-d.z)
    return u>-11.6&&u<4.4&&v>.27&&v<7.396
  })
  assert.equal(seats.length,36)
  const [service]=approaches(r)
  const [x,z,a]=service.positions.toSorted(([x,z],[u,v])=>Math.hypot(x-8.425,z-8.185)-Math.hypot(u-8.425,v-8.185))[0]
  const [sx,sz]=r.world(x,z)
  p.teleport(sx,r.y,sz,a)
  rooms.enter(r)
  cam.place(a,.04)
  const act=()=>life.act(p,cam,rooms,site,quiet,{})
  const tick=(forward=0)=>{
    life.step(1/60,p,{forward,right:0,jump:false,run:false},cam,world)
    rooms.scan(p)
  }
  act()
  assert.equal(life.product,'bowl')
  for(let i=0;i<55;i++)tick()
  const to=(u,v)=>{
    const [x,z]=local(d.x,d.z,d.yaw,u,v)
    for(let i=0;i<155&&Math.hypot(x-p.x,z-p.z)>.038;i++){
      cam.place(Math.atan2(p.x-x,p.z-z),.058)
      tick(1)
    }
    p.vx=p.vz=0
    assert.ok(Math.hypot(x-p.x,z-p.z)<.086)
  }
  to(0,-.937)
  to(0,1.4)
  assert.equal(rooms.active,undefined)
  assert.equal(life.product,'bowl')

  // Flood from the walk. A painted table, gap in the mesh or seat behind
  // a closed fence cannot count as an available place.
  const step=.149,visited=new Set(),queue=[],accessible=new Map()
  const check=(i,j,from)=>{
    if(i< -94||i>44||j<0||j>66)return
    const k=i*1000+j
    if(visited.has(k))return
    visited.add(k)
    const [x,z]=local(d.x,d.z,d.yaw,i*step,j*step)
    if(world.blocked(x,world.height(x,z)+.11,z,.312,1.734)||plan.at(x,z))return
    queue.push({i,j,x,z,from})
  }
  check(0,9)
  for(const q of queue){
    const {i,j,x,z}=q
    for(const s of seats){
      if(accessible.has(s)||Math.abs(x-s.x)>s.radius||Math.abs(z-s.z)>s.radius)continue
      const a=Math.atan2(x-s.x,z-s.z)
      const probe=new Walker()
      probe.teleport(x,world.height(x,z),z,a)
      cam.place(a,.044)
      if(life.offer(probe,cam,rooms,site,quiet)?.point===s)accessible.set(s,q)
    }
    if(accessible.size===seats.length)break
    check(i-1,j,q);check(i+1,j,q);check(i,j-1,q);check(i,j+1,q)
  }
  assert.equal(accessible.size,36)
  const [[seat,target]]=accessible
  const path=[]
  for(let q=target;q;q=q.from)path.unshift(q)
  for(const q of path)to(q.i*step,q.j*step)
  cam.place(Math.atan2(p.x-seat.x,p.z-seat.z),.044)
  act()
  assert.ok(life.seat)
  act()
  assert.equal(life.motion,'eat')
  for(let i=0;i<96;i++)tick()
  const previous=life.portions
  tick(1)
  assert.equal(life.seat,undefined)
  assert.equal(life.portions,previous)
  assert.ok(!world.blocked(p.x,p.y+.11,p.z))
})

test('hinged and telescoping doors draw one flat pane per leaf from either side',()=>{
  const a=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
  for(const [type,n] of [[{single:true},1],[{},2],[{telescoping:true},4]]){
    const parts=a.closedLeaves({center:[0,0],y:0,yaw:0,width:n===1?1:2.6,height:2.74,open:0,...type})
    assert.equal(parts.length,n)
    for(const leaf of parts){
      const panes=leaf.children.filter(m=>m.material===a.doorGlass)
      assert.equal(panes.length,1)
      const [{geometry,material}]=panes
      assert.ok(geometry instanceof PlaneGeometry)
      assert.equal(geometry.index.count,6)
      assert.equal(material.side,DoubleSide)
      assert.ok(material.transparent&&material.forceSinglePass&&!material.depthWrite)
      for(const m of leaf.children)m.geometry.dispose()
    }
  }
})

test('shops · every pane is in its own storefront, including distant views',()=>{
  const architecture=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
  const paneMaterials=new Set([architecture.glazing,architecture.displayGlass,architecture.shopGlass.material])
  const misplaced=[]
  for(const l of shops)for(const near of [true,false]){
    const {group}=architecture.make(l,near)
    const glazing=group.children.filter(mesh=>paneMaterials.has(mesh.material))
    const projected=new Set()
    for(const mesh of glazing){
      const p=mesh.geometry.attributes.position
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
        const outside=Math.sqrt(Math.min(...l.edges.map(e=>distSq(x,z,e.a,e.b))))
        if(y<l.b.base-.1||y>l.b.base+l.b.h+.12||outside>4.625)misplaced.push([l.b.shop,near,[x,y,z],outside])
        for(const d of l.doors){
          const e=l.edges[d.edge]
          if(distSq(x,z,e.a,e.b)<.026)projected.add(d)
        }
      }
    }
    if(near||glazing.length)for(const d of l.doors)if(!projected.has(d))misplaced.push([l.b.shop,near,d.edge,'missing glazing'])
    for(const mesh of group.children)mesh.geometry?.dispose()
  }
  assert.deepEqual(misplaced.slice(0,10),[])
})

test('Westmount · the entrance and every service point are inside the playable boundary',()=>{
  const inRange=(x,z)=>Math.hypot(x-CENTER[0],z-CENTER[1])<RADIUS
  for(const t of westEnd){
    const l=where(t.id),r=interior(l)
    assert.equal(l.b.shop,t.name)
    for(const d of l.doors)assert.ok(inRange(d.x,d.z),t.name+' doors')
    const points=actions(r)
    for(const p of points)assert.ok(inRange(p.x,p.z),t.name+' '+p.label)
    for(const {point,positions} of approaches(r))assert.ok(positions.some(([x,z])=>inRange(x,z)),t.name+' '+point.label)
  }
  assert.ok(actions(interior(where(AGHA))).filter(a=>a.seat!==undefined).length>=70)
})

test('Westmount · both T&T doors serve one market with nine lanes and the filmed departments',()=>{
  const l=where(MARKET),{r,signs}=surveyRoom(l,plan),n=navigation(r,.173)
  assert.equal(l.doors.length,2)
  assert.ok(n.targets.every(p=>n.component(p,.211)===n.main))
  assert.equal(r.items.entries.get('register').length,9)
  const facing=signs.filter(q=>q.title==='KITCHEN')
  assert.equal(facing.length,1)
  assert.ok(facing[0].x< -30)
  for(const [label,x,z] of [['SEAFOOD',-32,-9],['BAKERY',-28,-22],['DAIRY',-18,-22],['MEAT',-7,-22],['PRODUCE',6,-22]]){
    assert.ok(signs.some(p=>p.title===label&&Math.abs(p.x-x)<1&&Math.abs(p.z-z)<1),label)
  }
  const routes=approaches(r)
  assert.ok(routes.length>=9)
  assert.ok(routes.every(q=>q.positions.length>24))
})

test('Westmount · the dice settle level on the tabletop and report the upper faces',()=>{
  const r=interior(where(PPX))
  const dice=r.group.children.filter(o=>o.name==='Board die')
  const roll=actions(r).find(p=>p.label==='Roll dice')
  assert.equal(dice.length,2)
  const normals=[[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]]
  for(const dt of [1/120,1/30,.19]){
    roll.run(()=>{})
    let apex=0
    for(let time=0;time<1;time+=dt){
      r.activity.tick(dt,new Walker())
      for(const d of dice){
        apex=Math.max(apex,d.position.y)
        const q=d.quaternion
        const clearance=.067*(Math.abs(2*(q.x*q.y+q.w*q.z))+Math.abs(1-2*(q.x*q.x+q.z*q.z))+Math.abs(2*(q.y*q.z-q.w*q.x)))
        assert.ok(d.position.y-clearance>.7749)
      }
    }
    assert.ok(apex>1.2)
    const faces=dice.map(d=>{
      assert.ok(near(d.position.y,.842,.00001))
      return normals.findIndex(n=>d.position.clone().set(...n).applyQuaternion(d.quaternion).y>.99999)+1
    })
    assert.ok(faces.every(n=>n>0))
    assert.equal(roll.label,'Roll again ('+faces.join(' + ')+')')
  }
  r.cleanup.forEach(f=>f())
})
