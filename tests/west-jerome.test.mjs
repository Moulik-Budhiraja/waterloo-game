import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {data,labels,navigation,phys,where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {actions,approaches,rowRoutes} from './activity.mjs'
import {clearFloor} from './park-structure.mjs'
import {slabAudit} from '../tools/survey/slabs.mjs'
import {walkReturns} from '../tools/survey/walk.mjs'
import {compareRoof,roofHeight} from '../tools/west-roofs.mjs'
import {academicPhoto,courtPhoto,jeromeCamera,jeromeSurvey} from '../tools/west-jerome-survey.mjs'
import {bounds,inRing,local,segments} from '../src/geo.ts'
import {Batch} from '../src/mesh.ts'
import {stepPoint} from '../src/site-stairs.ts'
import {westLevels} from '../src/west-plan.ts'
import {sjWorld,sjLocal,sjSurvey,sjYaw,sjSteps,chapelOutline} from '../src/west-jerome-plan.ts'
import {rim,stripe} from '../src/west-jerome-gym.ts'

const buildings=Object.values(sjSurvey)
test('the Academic Centre and Ryan and Siegfried Halls match independent photo corners',()=>{
  for(const photo of [academicPhoto,courtPhoto]){
    const {rms,heldRms}=jeromeCamera(photo)
    assert.ok(rms<5.4&&heldRms<8.6,[rms,heldRms].join())
    assert.ok(photo.heldOut.length>=5)
  }
})

test('the seven St. Jerome’s roofs match laser measurements and close up at both distances',()=>{
  let n=0
  for(const q of buildings){
    const job=jeromeSurvey(where(q.ref),labels)
    for(const {x,z,abs} of compareRoof(job)){
      assert.ok(abs<.18,[q.ref,x,z,abs].join())
      n++
    }
    for(const near of [true,false]){
      const cast=roofHeight(job,near)
      const [a,b,c,d]=bounds(q.p)
      for(let x=a+.2;x<c;x+=.4)for(let z=b+.2;z<d;z+=.4){
        if(!inRing(x,z,q.p))continue
        assert.ok(cast(x,z)>q.base+2.68,[q.ref,x,z,cast(x,z)].join())
      }
    }
  }
  assert.equal(n,64)
})

test('the gym has a full-height end wall below the high roof',()=>{
  const job=jeromeSurvey(where('RSH'),labels)
  for(const near of [true,false]){
    const m=new Batch()
    job.build(m,near)
    const shell=new T.Mesh(m.geometry(),new T.MeshBasicMaterial({side:T.DoubleSide}))
    for(const z of [35.47,40.549,46.29]){
      const [x,w]=sjWorld(-21.67,z)
      const ray=new T.Raycaster(new T.Vector3(x,10,w),new T.Vector3(Math.cos(sjYaw),0,-Math.sin(sjYaw)))
      const hit=ray.intersectObject(shell)[0]
      assert.ok(hit&&hit.distance<11.79,[near,z,hit?.distance].join())
    }
    shell.geometry.dispose()
    shell.material.dispose()
  }
})

function bothWays(line){
  const route=line.map(([x,z,ref,n])=>ref?[x,z,ref,n??1]:[x,z])
  for(const path of [route,route.toReversed()]){
    walk(path,path[0][3]??1,world=>{world.outdoor=phys.outdoor})
  }
}

test('all fourteen doors, covered walks, terrace stairs and the bridge approach work in both directions',()=>{
  let count=0
  for(const q of buildings){
    for(const d of where(q.ref).doors){
      const point=t=>sjLocal(...local(d.x,d.z,d.yaw,0,t))
      bothWays([point(1.31),[...point(-1.323),q.ref]])
      count++
    }
  }
  assert.equal(count,14)
  const arc=[[16.768,-77.091],[16.768,-65.88,'SJ2'],[16.768,-53.884,'SJ2'],[16.768,-43.318,'SJ2'],[16.768,-39.17],[16.768,-26.276]]
  bothWays([...arc,[24.116,-26.298],[25.642,-24.623],[29.27,-24.623,'DLR']])
  bothWays([...arc,[11.44,-26.314],[8.648,-26.261,'SWH']])
  bothWays([[30.018,-24.654,'DLR'],[26.263,-24.654],[26.313,12.489],[26.569,18.249],[27.44,38.735],[23.869,38.652,'SJ1']])
  const entry=[[5.42,12.464,'SWH'],[8.761,12.464],[26.3,12.464],[26.632,18.157]]
  for(const k of [0,.824,-.824]){
    const steps=[-.75,1.839,3.419,4.152,5.339,7.675].map(d=>sjLocal(...stepPoint(sjSteps[0],k,d)))
    bothWays([...entry,...steps,[44.89,37.27],[52.46,45.52],[47.76,51.18],[39.03,53.4],[41.077,56.731],[41.077,60.067,'SJ1']])
  }
  bothWays([[-76.158,-10.597,'RSH'],[-72.476,-10.587],[-71.72,1.34],[-66.541,1.093],[-66.548,5.256,'RSH']])
  bothWays([[-40.786,7.547,'SWH'],[-43.224,7.543],[-44.673,.325],[-66.541,1.023],[-66.548,5.256,'RSH']])
  bothWays([[60.969,14.732,'JRF'],[60.969,18.713],[56.377,21.59],[56.177,27.41],[57.931,31.44],[60.943,31.44,'LOU']])
})

test('St. Jerome’s paths stay clear, with steep slopes confined to the flights at the bridge',()=>{
  let length=0,stairs=0
  for(const path of data.streets){
    if(!['foot','approach','steps','service','aisle'].includes(path.type))continue
    for(const [a,,d,t] of segments(path.p))for(let s=.048;s<d;s+=.216){
      const at=o=>local(...a,t,s+o,0)
      const p=at(0),[u,v]=sjLocal(...p)
      if(u< -105||u>84||v< -74||v>83)continue
      length+=.216
      assert.ok(!phys.blocked(p[0],phys.height(...p)+.149,p[1],.295,1.683),p.join())
      const grade=Math.abs(phys.height(...at(.58))-phys.height(...at(-.58)))/1.16
      if(grade>.171){
        assert.ok(path.type==='steps'&&Math.hypot(u-35.75,v-28.4)<7,p.join())
        stairs++
      }
    }
  }
  assert.ok(length>1490&&stairs>=9)
})

test('the lecture theatre, chapel, library and lounges have accessible seats and working public stairs',()=>{
  assert.deepEqual(slabAudit(buildings.map(q=>q.ref)).errors,[])
  for(const [id,count] of [['SJ1',8],['SWH',4]])for(const side of [0,.167,-.167]){
    const walks=walkReturns(id,.54,side)
    assert.equal(walks.length,count)
    for(const path of walks)assert.ok(!path.error,path.error)
  }
  for(const x of [13.159,20.214])for(const t of [-.312,0,.312]){
    bothWays([[x+t,-59.979,'SJ2',1],[x+t,-68.282,'SJ2',2]])
  }
  let seats=0,books=0,uses=0
  for(const {ref} of buildings){
    const l=where(ref)
    for(const n of westLevels(l.b.id)){
      const r=floor(l,n),all=actions(r),chairs=all.filter(q=>q.seat!==undefined)
      const shelves=all.filter(q=>q.book!==undefined)
      const work=approaches(r,undefined,.185)
      for(const a of [...work,...approaches(r,shelves,.196),...rowRoutes(r,chairs,.218)]){
        assert.ok(a.positions.length,[ref,n,a.point.label,a.centre].join())
      }
      assert.deepEqual(clearFloor(r,navigation(r,.174)),[])
      const capacity=zone=>chairs.filter(a=>zone(r.toRoom([a.x,a.z]))).length+
        r.patrons.filter(p=>p.type==='seated'&&zone(r.toRoom(p.p))).length
      if(ref==='SJ2'&&n===1)assert.equal(capacity(([x,z])=>x<5.862&&z> -60.047&&z< -43.063),285)
      if(ref==='SJ1'&&n===1)assert.equal(capacity(p=>inRing(...p,chapelOutline)),128)
      seats+=chairs.length
      books+=shelves.length
      uses+=work.length
    }
  }
  assert.ok(seats>1250&&uses>=40)
  assert.equal(books,148)
})

test('both residence baskets score at the measured rim and all four TV sets change channel',()=>{
  const r=floor(where('RSH'),1)
  const throws=actions(r).filter(a=>a.label==='Shoot a free throw')
  const balls=r.group.children.filter(b=>b.name==='basketball ball')
  assert.equal(throws.length,2)
  assert.equal(balls.length,2)
  for(const {point:p,centre} of approaches(r,throws,.226)){
    const [x,z]=local(...centre,p.yaw-r.yaw,0,rim-stripe)
    const ball=balls.find(b=>Math.hypot(b.position.x-centre[0],b.position.z-centre[1])<.5)
    const start=ball.position.clone()
    p.run()
    r.activity.tick(.25)
    assert.ok(Math.abs(ball.position.y-1.901)<.001)
    r.activity.tick(1.067)
    assert.ok(Math.hypot(ball.position.x-x,ball.position.z-z,ball.position.y-3.05)<.001)
    r.activity.tick(3.5)
    assert.ok(ball.position.distanceTo(start)<.001)
  }
  const controls=[...actions(r),...actions(floor(where('LOU'),1))].filter(q=>q.label==='Turn on the TV')
  assert.equal(controls.length,4)
  for(const p of controls)for(const label of ['Change the channel','Turn off the TV','Turn on the TV']){
    p.run(()=>{})
    assert.equal(p.label,label)
  }
})

test('the narrow Louis roof reaches Finn at both distances without closing the side gaps',()=>{
  const job=jeromeSurvey(where('LOU'),labels)
  for(const near of [true,false]){
    const cast=roofHeight(job,near)
    for(const v of [16.2,17.3,18.55,19.95]){
      for(const u of [69.55,70.95,72.35]){
        const y=cast(u,v)
        assert.ok(y>=4.82&&y<=4.88,[near,u,v,y].join())
      }
      for(const u of [69.15,72.75])assert.equal(cast(u,v),-Infinity)
    }
  }
  for(const v of [17.75,18.55,19.45])
    bothWays([[60.969,14.732,'JRF'],[60.969,v],[71,v],[85,v]])
})
