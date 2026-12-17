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
import {Batch,LIGHT,PANEL,STEEL,STONE} from '../src/mesh.ts'
import {Walker,Physics,onStair,stairLength} from '../src/physics.ts'
import {headroom} from '../tools/survey/clearance.mjs'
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
    assert.ok(housings.length>100)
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
    const rows=housings.filter(q=>across(q)&&q.x> -3&&q.x<0).map(q=>q.z)
    assert.equal(rows.length,2)
    // On level 1 the next fixture stood in a partition, so it sits past the wall's end.
    for(const z of [Math.min(...rows)-row,Math.max(...rows)+row+(n===1?.6:0)])
      assert.ok(housings.some(q=>Math.abs(q.x-column)<.001&&Math.abs(q.z-z)<.001),'floor '+n+' row '+z)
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
    for(let i=0;i<indices.length;i+=3)if(kinds[indices[i]]===PANEL)faces.push(...indices.slice(i,i+3))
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
  assert.deepEqual(count,{1:178,2:107,3:177,6:107,7:104,8:104,9:104,10:104})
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
