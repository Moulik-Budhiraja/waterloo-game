import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,plan,site} from './world.mjs'
import {platforms} from '../src/rail-line.ts'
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
