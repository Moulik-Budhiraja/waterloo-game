import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {floor,walk,SimulatedRooms} from './routes.mjs'
import {interior,labels,plan,navigation,where,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'
import {porterSite,porterSkin} from '../src/porter-skin.ts'
import {Life} from '../src/life.ts'
import {Chase} from '../src/camera.ts'
import {storeys} from '../src/levels.ts'
import {Batch,LIGHT,PANEL,PLANK,PLASTER,STEEL,STONE} from '../src/mesh.ts'
import {Walker,Physics,onStair,stairLength} from '../src/physics.ts'
import {headroom} from '../tools/survey/clearance.mjs'
import {crown,lowered,loungeGroups,loungeHeight,soffit} from '../src/porter-lounge.ts'
import {walkReturns} from '../tools/survey/walk.mjs'

const l=where('LIB')
test('The library front steps and both arms of the ramp lead through the vestibule without a height jump',()=>{
  const outside=world=>porterSite({physics:world,seat(){}})
  for(const route of [
    [[-1.51,38],[-1.51,26],[-1.51,19.02],[-1.51,14,'LIB',2],[-1.51,10.75,'LIB',2]],
    [[13.88,36.41],[13.88,27.04],[1.51,27.04],[1.51,19.02],[1.51,14,'LIB',2],[1.51,10.75,'LIB',2]]
  ]){
    walk(route,2,outside)
    walk(route.reverse(),2,outside)
  }
})
test('Every public stack floor connects to its lift and its stair landings',()=>{
  assert.deepEqual(storeys(l),[1,2,3,6,7,8,9,10])
  for(const n of storeys(l)){
    const r=floor(l,n),nav=navigation(r,.137)
    assert.deepEqual(r.lift.stops,storeys(l))
    assert.ok(nav.main>0)
    for(const t of r.stairs){
      if(t.level!==n||!t.rise)continue
      const p=r.toRoom(onStair(t,t.lower===n?-.541:stairLength(t)+.541))
      assert.equal(nav.component(p,.134),nav.main,'LIB '+n+' landing at '+p)
    }
    for(const p of nav.targets)assert.equal(nav.component(p,.16),nav.main)
  }
  const {lines,hits}=headroom('LIB')
  assert.equal(lines,28*3)
  assert.deepEqual(hits,[])
})
test('Walk both directions of the folded stairs including the space beneath the Coutts entry recesses',()=>{
  for(const [key,count] of [['RCH',4],['LIB',28],['QNC',6]]){
    for(const u of [-.126,0,.126]){
      const results=walkReturns(key,.541,u)
      assert.equal(results.length,count,key)
      assert.deepEqual(results.filter(q=>q.error),[])
    }
  }
})
test('Borrow a book, read at a chair, turn both pages, walk away and return it to a different library',()=>{
  const p=new Walker(),life=new Life(),cam=new Chase(),crowd={selected:[]}
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const offer=()=>life.offer(p,cam,rooms,site,crowd)
  const press=()=>life.act(p,cam,rooms,site,crowd,{})
  const advance=()=>{p.elapsed+=1}
  const go=(r,position)=>{
    rooms.enter(r)
    const [a,b,yaw]=position,[x,z]=r.world(a,b)
    p.teleport(x,r.y,z,yaw)
    cam.place(yaw,.153)
  }
  const shelf=(key,n)=>{
    const r=floor(where(key),n)
    const points=actions(r).filter(q=>q.book!==undefined)
    const found=approaches(r,points.slice(0,8),.18).find(q=>q.positions.length>2)
    assert.ok(found,key+' '+n)
    go(r,found.positions[found.positions.length>>1])
  }
  for(const n of [1,2,3,6,7,8,9,10]){
    shelf('LIB',n)
    assert.equal(offer().label,'Take a book')
  }
  press()
  assert.equal(life.reading.spread,0)
  assert.ok(life.reading.opened!==undefined)
  for(let n=1;n<=2;n++){
    advance()
    assert.equal(offer().label,'Turn page')
    press()
    assert.equal(life.reading.spread,n)
  }
  advance()
  assert.equal(offer().label,'Close book')
  press()
  assert.equal(life.reading.opened,undefined)
  const r=floor(l,2)
  const seats=approaches(r,actions(r).filter(a=>a.seat!==undefined).slice(0,15),.22)
  const option=seats.find(a=>a.positions.length)
  go(r,option.positions[0])
  press()
  assert.ok(life.seat)
  assert.equal(offer().label,'Read book')
  press()
  assert.ok(life.reading.opened!==undefined)
  life.step(1/60,p,{forward:1,right:0,jump:false,run:false},cam,world)
  assert.equal(life.seat,undefined)
  assert.equal(life.reading.opened,undefined)
  shelf('DC',1)
  assert.equal(offer().label,'Return book')
  press()
  assert.equal(life.reading,undefined)
})

// Boxes as they come out of the room mesh: 24 vertices of one material, 8 corners.
function boxes({positions,kinds}){
  const found=[]
  for(let i=0;i+24<=kinds.length;i++){
    const a=[9e9,9e9,9e9],b=[-9e9,-9e9,-9e9],corners=new Set()
    let j=i
    for(;j<i+24&&kinds[j]===kinds[i]&&corners.size<9;j++){
      const p=positions.slice(j*3,j*3+3)
      corners.add(p.map(v=>v.toFixed(5)).join())
      p.forEach((v,k)=>{a[k]=Math.min(a[k],v);b[k]=Math.max(b[k],v)})
    }
    if(j<i+24||corners.size!==8)continue
    found.push({kind:kinds[i],a,b,size:b.map((v,k)=>v-a[k]),x:(a[0]+b[0])/2,z:(a[2]+b[2])/2})
    i+=23
  }
  return found
}
const like=(q,kind,size)=>q.kind===kind&&size.every((v,k)=>v===undefined||Math.abs(q.size[k]-v)<.001)

test('No ceiling light runs into the lift shaft on any floor, and the lift lobby keeps its light',()=>{
  const hits=[]
  for(const n of storeys(l)){
    const r=interior(l,n),all=boxes(r.m)
    const shafts=all.filter(q=>like(q,STONE,[2.23,r.h,5.6]))
    assert.equal(shafts.length,1,'floor '+n)
    const [shaft]=shafts,[back,,south]=shaft.a,[front,,north]=shaft.b
    assert.ok(Math.abs((south+north)/2-(n===1?1.617:1.435))<.001)
    const housings=all.filter(q=>like(q,STEEL,[undefined,.087,.102]))
    const glows=all.filter(q=>like(q,LIGHT,[undefined,.046,.084]))
    assert.equal(housings.length,glows.length)
    assert.ok(housings.length>(n===2?90:100))
    const across=q=>q.b[2]>south&&q.a[2]<north
    for(const q of [...housings,...glows])
      if(across(q)&&q.b[0]>back&&q.a[0]<front)
        hits.push([n,q.kind===LIGHT?'glow':'housing',q.x.toFixed(3),q.z.toFixed(3),((Math.min(q.b[0],front)-Math.max(q.a[0],back))*1000).toFixed(1)+' mm'].join(' '))
    // Two fixtures sit in front of the doors, clear of the stone and everything else.
    const lobby=housings.filter(q=>across(q)&&q.a[0]>=front&&q.x<front+2)
    assert.ok(hits.length||lobby.length===2,'floor '+n+' lobby has '+lobby.length)
    for(const q of hits.length?[]:lobby){
      assert.ok(Math.abs(q.a[0]-front-.1035)<.001)
      const glow=glows.filter(g=>g.x===q.x&&g.z===q.z)
      assert.equal(glow.length,1)
      const touching=all.filter(o=>o!==q&&o!==glow[0]&&[0,1,2].every(k=>Math.min(o.b[k],q.b[k])-Math.max(o.a[k],glow[0].a[k],k===1?-9:q.a[k])>.001))
      assert.deepEqual(touching,[],'floor '+n)
    }
    // The grid either side of the bank and the fixtures over the stairs stay put.
    const column={1:-5.655,2:-6.238,3:-6.1378}[n]??-4.8822,row=n>5?2.91:3.229
    // Level 2 has the lounge bands overhead there, so read its rows at the doors.
    const rows=housings.filter(q=>across(q)&&(n===2?Math.abs(q.x+4.69)<.001:q.x> -3&&q.x<0)).map(q=>q.z)
    assert.equal(rows.length,2)
    // On level 1 the next fixture stood in a partition, so it sits past the wall's end.
    for(const z of [Math.min(...rows)-row,Math.max(...rows)+row+(n===1?.6:0)])
      // On level 2 the closed edge of the lounge ceiling moved one 0.4 m west.
      assert.ok(housings.some(q=>Math.abs(q.x-column)<(n===2?.41:.001)&&Math.abs(q.z-z)<.001),'floor '+n+' row '+z)
    assert.equal(housings.filter(q=>Math.abs(q.size[0]-2.555)<.001).length,n>5?2:3)
  }
  assert.deepEqual(hits,[])
})

test('Every Porter ceiling light is fixed to the panels and clear of the walls',()=>{
  const loose=[],buried=[],count={}
  for(const n of storeys(l)){
    const r=interior(l,n),all=boxes(r.m),{positions,indices,kinds}=r.m
    const panels=new BufferGeometry()
    panels.setAttribute('position',new Float32BufferAttribute(positions,3))
    const faces=[]
    const flat=i=>positions[indices[i]*3+1]
    // On level 2 the lounge soffit hangs below the panels.
    for(let i=0;i<indices.length;i+=3)if(kinds[indices[i]]===PANEL||n===2&&kinds[indices[i]]===PLASTER&&[0,1,2].every(k=>Math.abs(flat(i+k)-soffit)<1e-6))faces.push(...indices.slice(i,i+3))
    assert.ok(faces.length)
    panels.setIndex(faces)
    // Front faces only, so a ray has to meet the side people see.
    const ceiling=new Mesh(panels,new MeshBasicMaterial())
    const strip=(q,kind,h,w)=>like(q,kind,[undefined,h,w])||like(q,kind,[w,h,undefined])
    const housings=all.filter(q=>strip(q,STEEL,.087,.102))
    const glows=all.filter(q=>strip(q,LIGHT,.046,.084))
    const solid=all.filter(q=>!housings.includes(q)&&!glows.includes(q)&&q.b[1]>r.h-.2)
    count[n]=housings.length
    for(const q of housings){
      const at=[n,q.x.toFixed(3),q.z.toFixed(3)].join(' ')
      const ends=q.size[0]>q.size[2]?[[q.a[0]+.005,q.z],[q.x,q.z],[q.b[0]-.005,q.z]]:[[q.x,q.a[2]+.005],[q.x,q.z],[q.x,q.b[2]-.005]]
      for(const [x,z] of ends){
        const hit=new Raycaster(new Vector3(x,q.b[1]-.05,z),new Vector3(0,1,0)).intersectObject(ceiling)[0]
        const gap=hit?hit.distance-.05:NaN
        if(!(Math.abs(gap)<.001))loose.push(at+' gap '+(gap*1000).toFixed(1)+' mm')
      }
      const glow=glows.filter(g=>Math.abs(g.x-q.x)<.001&&Math.abs(g.z-q.z)<.001)
      assert.equal(glow.length,1,at)
      assert.ok(glow[0].b[1]>=q.a[1]&&glow[0].a[1]<q.a[1]-.02,at+' tube is off its housing')
      for(const o of solid)
        if([0,1,2].every(k=>Math.min(o.b[k],q.b[k])-Math.max(o.a[k],glow[0].a[k],k===1?-9:q.a[k])>.002))buried.push(at)
    }
    // Two fixtures never share a spot after one slides clear of a wall.
    housings.forEach((q,i)=>{for(const o of housings.slice(i+1))
      assert.ok(Math.abs(q.x-o.x)>(q.size[0]+o.size[0])/2||Math.abs(q.z-o.z)>(q.size[2]+o.size[2])/2,n+' '+q.x+' '+q.z)})
  }
  assert.deepEqual({loose,buried:[...new Set(buried)]},{loose:[],buried:[]})
  // Ten strips over the level 2 lounge gave way to its bands and downlights.
  assert.deepEqual(count,{1:178,2:97,3:177,6:107,7:104,8:104,9:104,10:104})
})

test('The roof over level 10 stays above its ceiling panels',()=>{
  const r=interior(l,10),roof=new Batch()
  porterSkin(roof,new Batch(),{b:{base:l.b.base}},{poster:{sign(){}}},true)
  const shell=new Mesh(roof.geometry(),new MeshBasicMaterial({side:DoubleSide}))
  for(const p of [[-4.3,6],[-4.3,-3.5],[0,9],[9,9],[-12,-12]]){
    const [x,z]=r.world(...p)
    const hit=new Raycaster(new Vector3(x,r.y+2,z),new Vector3(0,1,0)).intersectObject(shell)[0]
    assert.ok(hit.point.y-r.y-r.h>.02,p+' roof is '+(hit.point.y-r.y-r.h)+' above the ceiling')
  }
})

// Gap between the back of a sign and the stone behind it, read from triangles
// at the centre and both ends, along the top, middle and bottom.
function mounts(r,sign,wallward){
  const {positions,indices,kinds}=r.m,g=new BufferGeometry(),faces=[]
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  for(let i=0;i<indices.length;i+=3)if(kinds[indices[i]]===STONE)faces.push(...indices.slice(i,i+3))
  g.setIndex(faces)
  const stone=new Mesh(g,new MeshBasicMaterial({side:DoubleSide}))
  const n=wallward.findIndex(v=>v),s=wallward[n],u=n?0:2,back=s<0?sign.a[n]:sign.b[n],gaps=[]
  for(const at of [sign.a[u]+.01,(sign.a[u]+sign.b[u])/2,sign.b[u]-.01])for(const y of [sign.a[1]+.01,(sign.a[1]+sign.b[1])/2,sign.b[1]-.01]){
    const from=new Vector3();from.setComponent(n,back-s*.5);from.setComponent(u,at);from.y=y
    const hit=new Raycaster(from,new Vector3(...wallward)).intersectObject(stone)[0]
    assert.ok(hit,'no stone behind the sign')
    gaps.push(hit.distance-.5)
  }
  return gaps
}
const only=(all,size)=>all.filter(q=>size.every((v,k)=>v===undefined||Math.abs(q.size[k]-v)<.001))

test('Both floor indicators and the board between the Porter lifts are fixed to the stone on every floor',()=>{
  const loose=[]
  for(const n of storeys(l)){
    const r=interior(l,n),all=boxes(r.m).filter(q=>Math.abs(q.x+5.55)<.2)
    const indicators=only(all,[undefined,.224,.53]),boards=only(all,[undefined,2.14,.453])
    const [header]=only(all,[.33,.39,5.6])
    assert.equal(indicators.length,2);assert.equal(boards.length,1)
    for(const q of [...indicators,...boards]){
      mounts(r,q,[-1,0,0]).forEach((gap,i)=>{if(gap>.001)loose.push(n+' '+q.z.toFixed(3)+' '+i+' '+(gap*1000).toFixed(1)+' mm')})
      // The faces people read stay where they were.
      assert.ok(Math.abs(q.b[0]-(q.size[1]>1?-5.459:-5.521))<.001)
    }
    for(const q of indicators)assert.ok(Math.abs(header.a[1]-q.b[1]-.034)<.001)
    assert.ok(Math.abs(header.a[1]-boards[0].b[1]-.13)<.001)
  }
  assert.deepEqual(loose,[])
})

test('The shared floor indicator also meets the wall at a single lift and at offset lifts',()=>{
  for(const [key,n,count] of [['E2',2,1],['M3',2,2]]){
    const r=interior(where(key),n),signs=only(boxes(r.m),[.53,.224,undefined])
    assert.equal(signs.length,count,key)
    for(const q of signs)for(const gap of mounts(r,q,[0,0,-1]))assert.ok(gap<=.001,key+' '+gap)
  }
})

test('The Porter lounge follows the photographed layout and leaves a way to every chair',()=>{
  const r=interior(l,2),nav=navigation(r,.137)
  const chairs=r.items.entries.get('seat-tub'),tables=r.items.entries.get('table-lounge')
  assert.equal(chairs.length,loungeGroups.reduce((n,g)=>n+g[2].length,0))
  assert.equal(tables.length,loungeGroups.length)
  const at=chairs.map(m=>[m.elements[12],m.elements[14]])
  at.forEach(([x,z],i)=>{
    for(const [u,v] of at.slice(i+1))assert.ok(Math.hypot(x-u,z-v)>.85,[x,z,u,v].join())
    // Seats face their own table, and some way in is open on foot.
    const e=chairs[i].elements,table=tables.map(m=>[m.elements[12],m.elements[14]]).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0]
    const d=Math.hypot(table[0]-x,table[1]-z)
    assert.ok((e[8]*(table[0]-x)+e[10]*(table[1]-z))/d>.99)
    const open=[0,1,2,3,4,5,6,7].some(k=>nav.component([x+.62*Math.sin(k*Math.PI/4),z+.62*Math.cos(k*Math.PI/4)],.137)===nav.main)
    assert.ok(open,'blocked chair '+[x,z])
  })
  // A wheelchair's width stays clear along the lifts and past the chairs.
  for(const x of [-4.75,-4.2])for(let z=-3;z<4;z+=.25)assert.ok(at.every(([u,v])=>Math.hypot(x-u,z-v)>.34+.45),[x,z].join())
  const all=boxes(r.m),bands=all.filter(q=>q.kind===LIGHT&&q.size[2]>12)
  assert.deepEqual(bands.map(q=>q.x.toFixed(2)).sort(),['-3.47','0.00','3.47'])
  // No band or downlight cuts the columns, the lift sign or the old strips.
  const columns=all.filter(q=>q.kind===PLASTER&&Math.abs(Math.abs(q.x)-4.115)<.01&&Math.abs(q.z+4.115)<.01&&q.size[1]>4&&q.size[0]>.6)
  assert.equal(columns.length,2)
  for(const b of bands)for(const c of columns)assert.ok(b.b[0]<c.a[0]||b.a[0]>c.b[0])
  const [header]=all.filter(q=>like(q,0,[.33,.39,5.6]))
  assert.ok(soffit-header.b[1]>.02)
  assert.equal(r.headroom(0,0),loungeHeight(0))
  assert.ok(loungeHeight(0)>2.6&&lowered(0,0)&&!lowered(0,6))
  assert.ok(r.m.kinds.includes(PLANK))
})

// Walk under the lowered lounge ceiling with the camera raised. Every frame
// compares the lens and the line back to the player's head with the ceiling
// over each point, not with the ceiling over the player.
function loungeCrossing(x,from,to,pitch,hz=60){
  const r=floor(l,2),w=new Physics(plan),scene=new SimulatedRooms(w,labels),p=new Walker(),cam=new Chase()
  scene.enter(r)
  const [a,b]=r.world(x,from),[u,v]=r.world(x,to),yaw=Math.atan2(a-u,b-v)
  p.teleport(a,r.y,b,yaw)
  scene.scan(p)
  cam.camera.aspect=1280/860
  cam.camera.updateProjectionMatrix()
  cam.place(yaw,pitch)
  cam.tick(0,p,w,true)
  const out={lens:-Infinity,sight:-Infinity,arm:Infinity,grow:0,frames:0,top:0,at:''}
  for(let i=0;i<hz*14;i++){
    const before=cam.arm
    p.tick(1/hz,{right:0,forward:1,jump:false,run:false},yaw,w)
    scene.scan(p)
    cam.tick(1/hz,p,w)
    const c=cam.camera.position,[cx,cz]=r.toRoom([c.x,c.z]),[px,pz]=r.toRoom([p.x,p.z])
    const over=c.y-r.y-r.headroom(cx,cz)
    if(over>out.lens){out.lens=over;out.at=[px,pz,cx,cz,c.y-r.y].map(v=>v.toFixed(3)).join(' ')}
    for(let k=1;k<32;k++){
      const t=k/32
      out.sight=Math.max(out.sight,c.y-r.y+(p.y+1.37-c.y)*t-r.headroom(cx+(px-cx)*t,cz+(pz-cz)*t))
    }
    out.arm=Math.min(out.arm,cam.arm)
    out.grow=Math.max(out.grow,(cam.arm-before)*hz/60)
    out.frames++
    out.top=c.y-r.y
    if((pz-to)*Math.sign(to-from)>=0)break
  }
  out.end=cam.arm
  out.room=scene.active===r
  return out
}
test('The raised camera stays below the lounge ceiling and its light recesses while walking out and back',()=>{
  // Southbound to the exit, as in the audit: the centre band at pitch 0.48 and
  // the west band at 0.92. Then the east side, the return and both frame rates.
  for(const [x,from,to,pitch] of [[0,3.2,7.9,.48],[-3.1,3.2,7.9,.92],[3.1,3.2,7.9,.92],[1.2,3.2,7.9,.66],[-1.2,3.2,7.9,.66],
    [0,8,3.2,.48],[-3.1,8,3.2,.92],[3.1,8,3.2,.92],[0,3.2,7.9,1.2],[-4.3,-2.5,7.9,.7]])for(const hz of [30,60]){
    const q=loungeCrossing(x,from,to,pitch,hz),name=JSON.stringify({x,from,to,pitch,hz,...q})
    assert.ok(q.room&&q.frames>60,name)
    assert.ok(q.lens<=-.1,'lens in the ceiling '+name)
    assert.ok(q.sight<=-.02,'ceiling between lens and player '+name)
    // The view returns gradually once the lens is clear.
    assert.ok(q.grow<.09,'camera jumped back '+name)
    // Past the lounge only the main ceiling limits the view again.
    if(to>from)assert.ok(q.end>Math.min(3,(4.143-.2-1.38)/Math.sin(pitch)-.15)&&q.top>crown,'camera stayed low after the lounge '+name)
  }
  // A level view keeps its full distance the whole way, in both directions.
  for(const [from,to] of [[3.2,7.9],[8,3.2]])for(const x of [0,-3.1,3.1]){
    const q=loungeCrossing(x,from,to,.2)
    assert.ok(q.arm>3.3&&q.lens<=-.1&&q.sight<=-.02,JSON.stringify({x,from,to,...q}))
  }
  // Only this floor asks for the local ceiling, and leaving clears it.
  const w=new Physics(plan),scene=new SimulatedRooms(w,labels),r=floor(l,2)
  scene.enter(r)
  const [a,b]=r.world(0,0),[u,v]=r.world(0,6)
  assert.ok(Math.abs(w.soffit(a,b,r.y)-r.y-crown)<1e-9&&Math.abs(w.soffit(u,v,r.y)-r.y-r.h)<1e-9)
  // The stair openings keep their taller clearance.
  const open=r.holes.map(h=>[(Math.min(...h.map(p=>p[0]))+Math.max(...h.map(p=>p[0])))/2,(Math.min(...h.map(p=>p[1]))+Math.max(...h.map(p=>p[1])))/2])
  assert.ok(open.length)
  for(const [x,z] of open)assert.ok(r.headroom(x,z)>r.h+3&&w.soffit(...r.world(x,z),r.y)-r.y>r.h+3,[x,z].join())
  scene.enter(floor(l,3))
  assert.equal(w.soffit,undefined)
  scene.enter(r)
  assert.ok(w.soffit)
  scene.enter()
  assert.equal(w.soffit,undefined)
})

test('All three lounge light recesses are closed at the mural wall and at the south face',()=>{
  const r=interior(l,2),{positions,indices}=r.m,g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(positions,3))
  g.setIndex([...indices])
  // Front faces only, as drawn.
  const mesh=new Mesh(g,new MeshBasicMaterial()),open=[]
  let rays=0
  for(const [x,w,lip] of [[-3.47,.5,soffit],[0,.7,crown],[3.47,.5,soffit]])
    for(const z of [-9.9,-9.89,-9.875,-9.86,-9.845,-9.83,-9.8,-5,0,4.3,4.39,4.405,4.42,4.44,4.455,4.465])
      for(const u of [-.49,-.4,-.2,0,.2,.4,.49]){
        const at=[x+u*w,z],hit=new Raycaster(new Vector3(at[0],lip-.1,at[1]),new Vector3(0,1,0)).intersectObject(mesh)[0]
        rays++
        // Either the lit panel 0.3 m up or the underside of an end cap.
        if(!hit||hit.point.y>lip+.305||hit.point.y<lip-.001)open.push(at.join()+' '+hit?.point.y.toFixed(3))
      }
  assert.equal(rays,336)
  assert.deepEqual(open,[])
})

test('Both approaches to each Porter stack floor show its Library study zone',t=>{
  // https://uwaterloo.ca/lib/services/study-zones-dana-porter-library
  const faces=[]
  t.mock.method(labels.poster,'sign',(batch,title,x,y,z,w,h,yaw,bg,fg,style,sub)=>{
    if(!/^(Quiet|Silent|Group) study$/.test(title))return
    faces.push({title,yaw,key:[title,bg,fg,style,sub].join('|')})
  })
  const atlas=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
  for(const [n,zone] of [[6,'Quiet'],[7,'Silent'],[8,'Silent'],[9,'Quiet'],[10,'Group']]){
    faces.length=0
    interior(l,n)
    assert.deepEqual(faces.map(f=>f.title),Array(2).fill(zone+' study'),'floor '+n)
    assert.ok(Math.cos(faces[0].yaw-faces[1].yaw)<-.999)
    for(const f of faces)assert.ok(atlas[f.key],f.key)
  }
})
