import {wrightAudit} from '../tools/survey/desk-rows.mjs'
import {earthWorld} from '../src/eng-east-plan.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local} from '../src/geo.ts'
import {openings} from '../src/joints.ts'
import {storeys} from '../src/levels.ts'
import {Life} from '../src/life.ts'
import {wrightStairs,pollockStairs} from '../src/eng-south-interior.ts'
import {ground,where,phys,site} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {headroom} from '../tools/survey/clearance.mjs'
import {facades} from '../tools/survey/facades.mjs'
import {geometry,shell,sightlines} from '../tools/survey/sight.mjs'
import {pathClearance} from '../tools/survey/path-clearance.mjs'
import {deckSteps} from '../tools/survey/deck-steps.mjs'
import {poetsRoute} from '../tools/survey/egress.mjs'

const route=(ref,n,...pts)=>pts.map(p=>[...p,ref,n])
const A=(...pts)=>route('CPH',1,...pts)
const D=(...pts)=>route('DWE',1,...pts)
const outside=w=>w.outdoor=phys.outdoor
function both(path,start,setup){
  walk(path,start,setup)
  walk(path.toReversed(),start,setup)
}

test('Pollock and Wright entrances, including the upper west landing, can be used in both directions',()=>{
  for(const ref of ['DWE','CPH']){
    const l=where(ref),doors=[...l.doors,...l.outlets||[]]
    assert.ok(doors.length>=2)
    if(ref==='DWE')assert.equal(l.outlets.filter(d=>d.level===2).length,1)
    for(const door of doors){
      const n=door.level??1,r=floor(l,n)
      const p=k=>r.toRoom(local(door.x,door.z,door.yaw,0,k))
      both([p(1.15),[...p(-2.104),ref,n]],n,outside)
    }
  }
})

test('The three E2 galleries, two stair lobbies, Wright overpass and Coutts passage all cross at their own elevations',()=>{
  const joints=[]
  for(const ref of ['DWE','CPH']){
    const l=where(ref)
    for(const j of l.joints){
      if(ref==='CPH'&&j.peer.b.ref==='DWE')continue
      joints.push([ref,j.level,j.peer.b.ref,j.to].join(' '))
      const r=floor(l,j.level),s=floor(j.peer,j.to)
      const d=j.peer.b.ref==='CPH'?1.034:1.621
      for(const u of [-.154,0,.154])for(const start of [r,s]){
        // RCH uses its own rotated survey. Routes start in the local
        // coordinates of whichever building the player is leaving.
        const p=(room,w)=>[...start.toRoom(local(j.x,j.z,j.yaw,u,w)),room.l.b.ref,room.level]
        walk(start===r?[p(r,-d),p(s,d)]:[p(s,d),p(r,-d)])
      }
    }
  }
  assert.deepEqual(joints.sort(),['CPH 1 E2 1','CPH 2 E2 2','CPH 3 E2 3','DWE 1 CPH 1','DWE 1 RCH 2','DWE 2 CPH 2','DWE 3 E2 3'])
  both(D([-1.156,288.281],[-1.209,306.599],[4.668,306.642],[4.665,310.302],[17.594,310.283],[17.575,315.754],[41.605,315.754]))
  both(D([3.518,315.613],[3.519,318.986],[3.523,324.951]))
})

test('The two Wright stair systems include the annex and its shared Pollock core',()=>{
  for(const [ref,cores] of [['DWE',wrightStairs],['CPH',pollockStairs]]){
    assert.deepEqual(headroom(ref).hits,[])
    for(const c of cores)for(let n=1;n<c.top;n++){
      const k=c.s*.5*(c.w+c.well),depth=-c.d-c.rest*.5
      const p=(x,z,level)=>[...local(c.x,c.z,c.a,x,z),ref,level]
      both([p(-k,.541,n),p(-k,depth,n),p(k,depth,n+1),p(k,.541,n+1)])
    }
  }
})

test('Pollock’s east stair leads to the second-floor hall and both open courts reach the first floor',()=>{
  const tower=[
    [167.485,280.261],...A([167.485,275.645],[171.261,275.645]),
    ...route('CPH',2,[171.261,274.285],[164.183,274.285],[149.734,274.233])
  ]
  walk(tower,1,outside)
  walk(tower.toReversed(),2,outside)
  both([[122.54,207.781],...A([122.54,212.834],[124.629,212.834],[124.629,215.627])],1,outside)
  both([[120.717,267.343],...A([137.334,267.343],[137.299,272.612])],1,outside)
})

test('The public terrace, inside corner steps and ramp reach POETS, the C&D and EngSoc',()=>{
  const entry=A([143.533,286.35],[143.515,282.156],[141.663,280.441])
  const ramp=A([139.686,280.392],[139.699,274.195],[136.908,274.232],[136.887,272.663])
  const steps=A([141.59,272.713],[136.994,272.713])
  const lounge=A([134.778,272.717],[131.064,272.681],[131.088,275.913],[130.437,275.912])
  for(const path of [ramp,steps])both([...entry,...path,...lounge])
  both([[143.502,292.715],...A([143.521,283.682])],1,outside)
  for(const x of [119.83,125.539]){
    both([[x,287.166],[x,277.021],[128.823,276.564],[129.114,275.874],...A([131.207,275.901],[131.218,272.875])],1,outside)
  }
  both([[112.653,280.413],[119.091,280.414],[119.093,276.713],[128.823,276.564],
    [129.114,275.874],...A([131.207,275.901],[131.218,272.875])],1,outside)
  both([[122.916,282.571],[122.916,279.879],[125.457,279.873],[125.457,284.91],
    [126.565,287.414],[132.966,289.413],[143.531,290.518],...A([143.532,284.19])],1,outside)
  both([[114.142,268.897],[118.678,268.897],[118.507,276.669],[124.66,276.684],[128.883,275.938],...A([131.213,275.891])],1,outside)
  both(A([143.508,286.386],[143.572,283.856],[140.134,283.818],[134.039,283.546],[136.494,283.929]))
  both(A([136.936,232.713],[133.869,232.783],[134.421,232.091]))
  both(A([133.663,272.76],[126.516,272.482],[124.717,272.693],[124.189,271.159]))
})

test('The 120 computer and 40 laptop stations in Pollock and 673 Wright seats have a clear presentation surface',()=>{
  const r=floor(where('CPH'),1)
  assert.equal(r.items.entries.get('display').filter(m=>m.elements[14]>235&&m.elements[14]<256&&m.elements[12]<132).length,120)
  both(A([136.544,236.811],[133.433,236.839],[131.812,236.732],[131.812,240.247],[115.435,240.238],[115.364,250.771],[131.938,250.736]))
  for(const [ref,counts] of [['CPH',[160]],['DWE',[121,40,48,96,72,48,60,38,102,48]]]){
    const views=sightlines(ref)
    assert.deepEqual(views.map(q=>q.seats),counts)
    for(const q of views)assert.equal(q.obscured,0)
  }
})

test('Both lab side aisles stay on the tiers, and the return by 1346A meets the booth sill',()=>{
  const path=A([136.971,254.218],[133.282,254.212],[132.053,254.747],
    [115.543,254.743],[114.941,254.743],[112.625,254.743],[112.625,251.322])
  const {p}=walk(path)
  assert.ok(Math.abs(p.y-floor(where('CPH'),2).y)<.015)
  walk([...path,...path.slice(0,-1).reverse()])
  assert.deepEqual(pathClearance('CPH',[path,path.toReversed()]),[])
  const north=A([133.436,236.853],[131.769,236.111],[115.537,236.084],[115.495,240.23])
  both(north)
  assert.deepEqual(pathClearance('CPH',[north,north.toReversed()]),[])
  for(const n of [1,2]){
    const r=floor(where('CPH'),n)
    assert.deepEqual(deckSteps(r,{area:[111.42,234.98,140.11,287.5],step:.127}).hits,[])
  }
})

test('The thirteen POETS steps reach both study rooms and the open balcony, including every chair',()=>{
  const r=floor(where('CPH'),2),stairs=poetsRoute()
  const to=(...points)=>route('CPH',2,...points)
  const west=to([131.664,280.074],[130.435,279.016])
  const east=to([137.505,280.122],[137.505,282.137])
  const terrace=[...east,...to([134.521,282.137],[134.521,284.34])]
  for(const target of [west,terrace]){
    const path=[...stairs,...target]
    const {p}=walk(path)
    assert.ok(Math.abs(p.y-5.224)<.017)
    walk(path.toReversed())
    assert.deepEqual(pathClearance('CPH',[path,path.toReversed()]),[])
  }
  const chairs=actions(r).filter(q=>q.seat!==undefined&&r.toRoom([q.x,q.z])[1]>276)
  assert.equal(chairs.length,12)
  for(const {point,positions,centre:[x,z]} of approaches(r,chairs)){
    const aisle=x<131?west:x<136?[...terrace.slice(0,3),...to([134.506,z])]:
      to([137.505,280.122],[137.505,z])
    const [u,v]=aisle.at(-1),distance=([a,b])=>Math.hypot(u-a,v-b)
    assert.ok(positions.length>0)
    const [a,b,angle]=positions.sort((p,q)=>distance(p)-distance(q))[0]
    const {p,cam,scene,world}=walk([...stairs,...aisle,...to([a,b])])
    assert.ok(Math.abs(p.y-point.y)<.018)
    // When the boom retracts, the seat can fall below the prompt area.
    // Aim from the standing player's eye to the actual seat.
    cam.place(angle,Math.atan2(p.y+1.38-point.y-.616,Math.hypot(p.x-point.x,p.z-point.z)))
    cam.tick(0,p,world,true)
    const life=new Life()
    life.act(p,cam,scene,site,{selected:[]},{})
    assert.ok(life.seat?.point===point,'Cannot sit at '+[x,z])
  }
})

test('The Pollock portico stays open under the fourth floor between its two supporting piers',()=>{
  const r=floor(where('CPH'),1)
  for(const [x,z,closed] of [[136.562,287.963,true],[136.361,300.099,true],[132.341,298.411,true],
    [135.384,288.714,false],[136.123,294.458,false],[134.732,298.188,false]]){
    const [u,v]=r.world(x,z)
    assert.equal(phys.blocked(u,1.83,v,.208,1.45),closed,x+' '+z)
  }
  const trace=geometry(shell(r))
  const hit=trace(new Vector3(139.219,3,292.381),new Vector3(139.219,20,292.381))
  assert.ok(hit&&Math.abs(hit.p.y-12.44)<.135)
})

test('Students can reach a public study seat in each listed room, as well as all open chairs and service points',()=>{
  const rooms=new Set()
  for(const ref of ['CPH','DWE','E2']){
    const l=where(ref)
    for(const n of storeys(l)){
      if(ref==='E2'&&n!==1)continue
      const r=floor(l,n)
      const seats=actions(r).filter(t=>t.seat!==undefined)
      if(!seats.length)continue
      for(const a of approaches(r))assert.ok(a.positions.length,a.point.label)
      for(const a of rowRoutes(r,seats)){
        const name=r.at(a.point.x,a.point.z)
        assert.ok(a.positions.length,ref+' '+n+' '+name+' '+a.centre)
        if(name&&/study/i.test(name)&&/^\d/.test(name))rooms.add(name.split(' ')[0])
      }
    }
  }
  assert.deepEqual([...rooms].sort(),['1324','1326','1719','1784','2374C','2374D','2374E','3520B','3520C','3520D'])
})

test('Roof setbacks and service penthouses follow the measured elevations and occupied windows have unobstructed glazing',()=>{
  const samples={
    CPH:[[140,208,13.58],[145,256,18.41],[141,234,18.28],[119,241,14.24],[124,272,17.18],[153,302,18.28],[149,290,18.26],[159,247,18.24],[129.88,279.49,14.536]],
    DWE:[[16,309,13.06],[44,312,13.05],[85,339,13.06],[91,360,13.09],[122,318,11.84],[144,309,9.36],[109,328,15.28],[111,315,15.29],[128.33,312.64,13.09],[134.291,312.4,13.08]]
  }
  for(const [ref,pts] of Object.entries(samples)){
    const {panes,blocked}=facades(ref)
    assert.ok(panes.length>350)
    assert.deepEqual(blocked,[])
    const trace=geometry(shell(floor(where(ref),1)))
    for(const [x,z,h] of pts){
      const hit=trace(new Vector3(x,26,z),new Vector3(x,6,z))
      assert.ok(hit&&Math.abs(hit.p.y-h)<.237,[x,z,hit?.p.y,h].join(' '))
    }
  }
})

test('The entire doorway stays clear at both shared stair landings, from Pollock Hall to the lower Wright floors',()=>{
  for(const ref of ['CPH','DWE']){
    const l=where(ref),rooms=storeys(l).map(n=>floor(l,n))
    const trace=geometry([...rooms,...shell(rooms[0],true)])
    for(const r of rooms)for(const gate of openings(l,r.level)){
      const into=(x,h,z)=>{
        const [u,v]=r.toRoom(local(gate.x,gate.z,gate.yaw,x,z))
        return new Vector3(u,h+gate.y,v)
      }
      for(let y=.114;y<2.016;y+=.081)for(const x of [-.217,0,.217]){
        const hit=trace(into(x,y,-.599),into(x,y,.518),.003)
        assert.ok(!hit,[ref,r.level,gate.label,hit?.p.toArray()].join(' '))
      }
    }
  }
})


test('Wright desks agree with the classroom tours on all three floors',()=>{
  const rows=wrightAudit()
  assert.equal(rows.length,10)
  assert.equal(rows.reduce((n,r)=>n+r.drawn.length,0),61)
  for(const r of rows){
    assert.equal(r.drawn.length,r.observed.length,'Room '+r.id)
    assert.ok(r.worst<3.6,'Desk displaced in '+r.id)
  }
})

test('The low end of 1501 connects to both the vestibule and the elevated rear doors',()=>{
  const r=floor(where('DWE'),1)
  const front=D([-1.22,306.648],[4.665,306.642],[4.658,310.206])
  const back=D([17.589,310.204],[17.581,315.517])
  const path=[...front,...back]
  both(path)
  assert.deepEqual(pathClearance('DWE',[path,path.toReversed()]),[])
  assert.deepEqual(deckSteps(r,{area:[.25,304.998,19.216,315.304],step:.093}).hits,[])
  const {p,cam,scene,world}=walk([...front,...D([3.633,310.209],[3.646,312.696])])
  assert.ok(Math.abs(p.y-r.y+.524)<.015)
  // From the low end the player is less than 30 cm from the control.
  cam.place(-Math.PI/2+r.yaw,1.02)
  cam.tick(0,p,world,true)
  const life=new Life(),crowd={selected:[]}
  const point=life.offer(p,cam,scene,site,crowd)?.point
  assert.equal(point?.label,'Start presentation')
  life.act(p,cam,scene,site,crowd,{})
  assert.equal(point.label,'Next slide')
})

test('The Pollock drive reaches the measured bases of the two front piers',()=>{
  for(const [x,z,y]of [[132.018,286.247,1.56],[134.318,287.21,1.58],[134.318,288.105,1.58]]){
    const p=earthWorld(x,z)
    assert.ok(Math.abs(ground.at(...p)-y)<.061)
  }
})
