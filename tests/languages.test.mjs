import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Box3,Vector3} from 'three'
import {Life} from '../src/life.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {where,phys,site} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {mlRamp,mlBase,mlTop,mlPoint,mlCentre} from '../src/languages-plan.ts'
import {tofaPresentation,wingSteps} from '../src/playhouse.ts'
import {radialPoint} from '../src/fan.ts'
import {walkFlights,walkReturns} from '../tools/survey/walk.mjs'
import {geometry,shell,sightlines} from '../tools/survey/sight.mjs'

const l=where('ML'),rs=[1,2,3].map(n=>floor(l,n)),r=rs[1]
const fan=tofaPresentation(r),p=(u,v,n=2)=>[u,v,'ML',n]
function both(path){
  for(const q of [path,path.slice().reverse()]){
    walk(q,q.find(p=>p[2])[3],w=>w.outdoor=phys.outdoor)
  }
}
test('Modern Languages has a raised forecourt and a separate terrace below the teaching wing',()=>{
  assert.equal(l.doors.length,5)
  const lower=l.doors.map(e=>rs[0].toRoom([e.x,e.z]))
  for(const [u,v] of [[-30.216,24.497],[-5.749,13.212],[3.829,13.212],[-20.023,16.104],[18.126,16.104]]){
    assert.ok(lower.some(([x,z])=>Math.hypot(x-u,z-v)<.035))
  }
  assert.ok(Math.abs(phys.height(...mlPoint(mlCentre,38))-mlTop)<.021)
  assert.ok(Math.abs(phys.height(...mlPoint(-20.023,15.92))-mlBase)<.121)
  for(const side of [-.254,0,.254]){
    both([[3.515+side,45.041],...mlRamp.slice().reverse().map(([x,z])=>[x+side,z+side]),[mlCentre,38.746],p(mlCentre,30.42)])
    both([[mlCentre+side,45.174],p(mlCentre+side,30.42)])
  }
  both([p(mlCentre,30.42),p(1.883,22.401),p(1.633,-5.308)])
})
test('Both stairwells and the short backstage stairs work uphill and down at the edges',()=>{
  for(const d of [-.214,0,.214]){
    const regular=walkReturns('ML',.541,d),back=walkFlights('ML',.541,d)
    assert.equal(regular.length,12)
    assert.equal(back.length,4)
    assert.deepEqual([...regular,...back].filter(q=>q.error),[])
  }
})
test('Walk the four curved banks and continue from the crossover onto the stage',()=>{
  for(const angle of fan.aisles){
    both([16.306,14.6,9.58,4.31].map(d=>p(...radialPoint(fan,d,angle))))
  }
  for(const [i,x] of wingSteps.entries()){
    const a=fan.aisles[i+1]
    both([p(x,-28.264,1),p(x,-24.65),p(-.958,-23.38),p(-.958,-19.228),
      p(...radialPoint(fan,4.052,a*.5)),p(...radialPoint(fan,4.109,a)),p(...radialPoint(fan,16.306,a))])
  }
})
test('Seats follow the published row counts with clear views to three points on stage',()=>{
  const seats=r.items.entries.get('auditorium').map(o=>new Vector3().setFromMatrixPosition(o).add(new Vector3(0,r.y+1.206,0)))
  assert.equal(seats.length,402)
  const trace=geometry([...rs,...shell(r)],new Box3(new Vector3(-17,1.8,-25.5),new Vector3(15,7,-6)))
  const rows=Array(11).fill(0)
  for(const seat of seats){
    const d=Math.hypot(seat.x+.958,seat.z+23.15)
    const i=fan.radii.findIndex(v=>Math.abs(v-d)<.07)
    assert.ok(i>=0)
    rows[i]++
    for(const x of [-2,-.958,.32])assert.ok(!trace(seat,new Vector3(x,mlBase+.884+1.026,-22.5)))
  }
  assert.deepEqual(rows,[20,28,32,38,42,44,48,52,42,36,20])
  const classes=sightlines('ML')
  assert.deepEqual(classes.map(s=>s.seats).sort((a,b)=>a-b),[32,40,48,52])
  assert.equal(classes.reduce((s,q)=>s+q.obscured,0),0)
})
test('Cues at the control desk illuminate the stage, change colour, move and black out',()=>{
  const [u,v]=r.world(3.077,-24.134)
  const q=r.activity.points.at(u,v).find(q=>q.label.includes('stage lights'))
  const notes=[]
  for(const expected of ['Try the blue wash','Run the moving lights','Blackout','Bring up the stage lights']){
    q.run(f=>notes.push(f))
    r.activity.tick(.03,{elapsed:1.592})
    assert.equal(q.label,expected)
    const rig=r.group.children.at(-1)
    assert.equal(rig.children.length,6)
    assert.equal(rig.visible,notes.length!==4)
  }
  assert.deepEqual(notes,[523,523,523,311])
})

test('The ramp and the steps both give access to the polished snout without intersecting the railing',()=>{
  for(const pt of [[3.81,43.54],[3.74,41.84],[4.02,43.96]]){
    const [x,z]=mlPoint(...pt)
    const p=new Walker(),life=new Life(),cam=new Chase()
    p.teleport(x,phys.height(x,z),z,1.03)
    cam.place(1.03,.173)
    const crowd={selected:[]},rooms={phys}
    assert.equal(life.offer(p,cam,rooms,site,crowd)?.point.motion,'rub')
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.motion,'rub')
    assert.equal(phys.blocked(p.x,p.y+.151,p.z,.298,1.625),false)
    assert.ok(Math.abs(phys.height(p.x,p.z)-p.y)<.013)
    for(let i=0;i<97;i++)life.step(1/60,p,{forward:0,right:0,jump:false,run:false},cam,phys)
    assert.equal(life.motion,undefined)
  }
})
