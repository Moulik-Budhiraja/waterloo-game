import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MeshBasicMaterial} from 'three'
import {phys,plan,site} from './world.mjs'
import {platforms} from '../src/rail-line.ts'
import {cars,joints} from '../src/light-rail.ts'
import {Lrv,positionAt} from '../src/transit.ts'
import {nextArrivals} from '../src/park-crossings.ts'
import {checkDisplays} from '../tools/stations-photos.mjs'
import {stationTop} from '../tools/stations-verify.mjs'
import {local} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'

// Independent returns around the two station islands. Global easting,
// elevation and southing keep an accidental shift of the whole frame visible.
const scans=[
  {
    deck:[[61.68,6.15,-366.24],[73.28,6.07,-354.16],[79.37,6.07,-341.21]],
    roof:[[52.39,9.29,-384.05],[53.7,9.26,-382.41],[53.41,9.28,-377.07],
      [59.07,9.22,-374.84],[58.72,9.24,-369.82],[64.81,9.27,-366.43],[63.59,9.23,-363.44]]
  },{
    deck:[[607.83,.28,123.39],[622.79,.06,131.68],[632.23,-.02,142.55]],
    roof:[[591.45,3.48,110.54],[593.2,3.51,112.03],[598.7,3.5,113.22],
      [600.13,3.51,117.7],[603.35,3.43,120.2],[610.33,3.53,121.68],[609.35,3.53,124.75]]
  }
]

test('the ION islands have surveyed deck levels, raked roof glass and opposite extensions',()=>{
  for(const [i,s]of platforms.entries()){
    const top=stationTop(s)
    for(const [x,y,z]of scans[i].deck)assert.ok(Math.abs(plan.floor(x,z)-y)<.047,s.name+' deck '+[x,z])
    for(const [x,y,z]of scans[i].roof)assert.ok(Math.abs(top(x,z)-y)<.091,s.name+' roof '+[x,z])
    const u=s.wall-3.65,v=i?1.51:-1.51
    assert.ok(top(...s.world(u,v))-s.deck(u)>3)
    assert.ok(top(...s.world(u,-v))-s.deck(u)<.11)
    for(const side of [-1,1]){
      const u=s.wall+11.18
      const dy=top(...s.world(u,1.663*side))-top(...s.world(u,.524*side))
      assert.ok(dy>.121&&dy<.191,'glass pitch '+dy)
    }
  }
})

test('boarding gap stays narrow the full length of each stopped tram',()=>{
  for(const line of site.tracks)for(const [i,s]of platforms.entries()){
    const target=i?[601.78,116.96]:[58.11,-373.22]
    const stop=line.sample(line.stations[i]),centre=s.world(s.uv(stop.x,stop.z)[0],0)
    assert.ok(Math.hypot(target[0]-centre[0],target[1]-centre[1])<.15)
    for(let j=-15.1;j<=15.1;j+=.063){
      const q=line.sample(line.stations[i]+j)
      const [u,v]=s.uv(q.x,q.z)
      const gap=Math.abs(v)-s.width(u)-1.316
      assert.ok(gap>.066&&gap<.17,s.name+' boarding gap '+[u,gap])
      assert.ok(Math.abs(q.y+.31-s.deck(u))<.028)
    }
  }
})

// A free seat approach is only useful if it can be reached from a ramp.
// Flood across the actual character collisions, staying on the island
// (sidestepping via a track could hide a blocked vestibule).
function accessible(s){
  const seen=new Set(),queue=[],step=.106
  const index=(i,j)=>i*54+j
  function visit(i,j){
    const id=index(i,j),u=i*step,v=j*step
    if(Math.abs(u)>s.half||seen.has(id)||Math.abs(v)>s.width(u)-.252)return
    const [x,z]=s.world(u,v)
    if(phys.blocked(x,plan.floor(x,z)+.083,z,.303,1.631))return
    seen.add(id)
    queue.push([i,j])
  }
  visit(-Math.floor((s.half-.24)/step),0)
  for(let k=0;k<queue.length;k++){
    const [i,j]=queue[k]
    visit(i-1,j);visit(i+1,j);visit(i,j-1);visit(i,j+1)
  }
  return (x,z)=>{
    const [i,j]=s.uv(x,z).map(q=>Math.round(q/step))
    return seen.has(index(i,j))
  }
}

test('all platform benches allow sitting down and standing back up in the aisle',()=>{
  const points=[...new Set([...site.points.cells.values()].flat())]
  for(const s of platforms){
    const seats=points.filter(a=>{
      const [u,v]=s.uv(a.x,a.z)
      return a.seat!==undefined&&Math.abs(u)<s.half&&Math.abs(v)<1
    })
    assert.equal(seats.length,9)
    const p=new Walker(),cam=new Chase(),life=new Life(),reaches=accessible(s)
    const act=()=>life.act(p,cam,{phys},site,{selected:[]},{})
    for(const a of seats){
      const [x,z]=local(a.x,a.z,a.seat,0,.69)
      const y=plan.floor(x,z)
      assert.ok(reaches(x,z),'no clear route to '+[x,z])
      p.teleport(x,y,z,a.seat);cam.place(a.seat,.145)
      assert.ok(!phys.blocked(x,y+.093,z,.293,1.645),'approach '+[x,z])
      act()
      assert.ok(life.seat?.point===a,s.name+' seat at '+[a.x,a.z])
      act()
      assert.ok(!life.seat&&Math.hypot(p.x-x,p.z-z)<.003)
    }
  }
})


// Door spacing and stationing come from the spring 2026 regional flight.
// These are dark tile centres on the east edge of each island. The data
// were sampled before inspecting car offsets, so a matched but shifted
// train and painted strip still fails this test.
test('ION stops put the four doors on the independently photographed bands',()=>{
  const rows=[[-28.667,-21.278,-10.972,-3.667],[-30.333,-23.028,-12.667,-5.306]]
  assert.ok(Math.abs(cars[4].offset+cars[4].half-15.1)<.01)
  for(const [i,joint] of joints.entries()){
    const left=joint-cars[i].offset-cars[i].half,right=cars[i+1].offset-cars[i+1].half-joint
    assert.ok(left>.145&&left<.165&&Math.abs(left-right)<.001)
  }
  for(const line of site.tracks)for(const [i,s] of platforms.entries()){
    const train=new Lrv(line,0),poses=train.positions(line.stations[i])
    let j=0
    for(const [k,c] of cars.entries()){
      if(!c.gap)continue
      const p=poses[k],[u]=s.uv(...local(p.x,p.z,p.a,c.door,0))
      assert.ok(Math.abs(u-rows[i][j++])<.202,s.name+' door '+k+' at '+u)
    }
    assert.equal(j,4)
  }
})

test('both platform display cases match the two reserved views',()=>{
  const {rms,heldRms}=checkDisplays()
  assert.ok(rms<4.5&&heldRms<7,'calibration and check in pixels '+[rms,heldRms])
})

test('each departure board shows the next two trams in its own direction',()=>{
  for(const [i,s] of platforms.entries())for(const display of s.displays){
    const {south,id,v}=display
    assert.equal(v>0,south)
    assert.equal(id,south?6004+i:6120-i)
    const make=(direction,offset)=>{
      const t=new Lrv(site.tracks.find(q=>q.south===direction),0)
      t.time=t.schedule.runs.find(r=>r.stop===i).end+offset
      t.state=positionAt(t.schedule,t.time)
      return t
    }
    for(const [offset,status] of [[-64,'2 min'],[-3,'Due'],[0,'Due'],[10,'Boarding'],[21,'Departing']]){
      const fleet=[make(!south,10),make(south,-154),make(south,offset)]
      assert.deepEqual(nextArrivals(fleet,i,south),[status,'3 min'])
    }
  }
})


test('button rings turn green only on the opening platform side and reset on departure',()=>{
  const film=new MeshBasicMaterial(),gfx={walls:film,poster:{sign(){}}}
  for(const line of site.tracks){
    const train=new Lrv(line,0)
    for(const [dt,open] of [[0,false],[1.2,false],[4,true],[17,true],[21,false],[26,false]]){
      train.time=train.schedule.runs[0].end+dt
      train.state=positionAt(train.schedule,train.time)
      train.updateView(gfx,film)
      const leaves=train.modules.flatMap(m=>m.leaves)
      assert.equal(leaves.length,12)
      for(const b of leaves){
        const colors=b.panel.children[0].geometry.attributes.color
        let lit=false
        for(let i=0;i<colors.count;i++)if(colors.getY(i)>.89&&colors.getX(i)<.1)lit=true
        assert.equal(lit,open&&b.side===-train.dir)
      }
    }
    train.group.traverse(p=>p.geometry?.dispose())
  }
  film.dispose()
})
