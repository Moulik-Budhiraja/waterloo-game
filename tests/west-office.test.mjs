import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {officeAerial,officeFront} from '../tools/west-office-survey.mjs'
import {geometry} from '../tools/survey/sight.mjs'
import {approaches,seats} from '../tools/survey/seat-check.mjs'
import {Air} from '../src/horizon.ts'
import {Batch} from '../src/mesh.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Interiors} from '../src/interiors.ts'
import {Life} from '../src/life.ts'
import {officeId,officeLocal,officePoint as at,gateZ,gateX,accessX,officeSill} from '../src/west-office-plan.ts'
import {lobbyWeather} from '../src/west-office-screen.ts'
import {officeTower} from '../src/west-office-tower.ts'
import {site,plan,labels,phys} from './world.mjs'

test('the Westmount corner, windbreak and two rooflines project into separate parking lot photographs',()=>{
  const aerial=officeAerial(),front=officeFront()
  assert.ok(aerial.camera.rms<4.6&&aerial.camera.heldRms<6.4)
  assert.ok(front.camera.rms<2.6&&front.camera.heldRms<10.5)
  for(const p of [aerial,front]){
    assert.ok(p.heldOut.length>=6)
    assert.ok(p.heldOut.every(q=>!p.points.some(a=>a[3]===q[3]&&a[4]===q[4])))
  }
})

test('all six roof heights at Westmount agree with independent 2018 laser returns in all three render passes',()=>{
  const l=plan.layouts.find(l=>l.b.id===officeId)
  assert.equal(l.b.city.number,'50')
  assert.equal(l.b.levels,4)
  const sample=[
    [365.22,978.03,20.13],[398.71,963.75,20.17],[394.06,1015.16,20.14],[398.92,995.76,20.07],
    [411.51,963.66,15.36],[427.85,977.45,15.27],[422.81,971.24,23.5],[416.11,974.09,23.5],
    [437.11,984.1,10.48],[429.39,928.55,4.52],[435.19,954.75,4.47],[462.38,980.34,4.45],
    [404.67,899.67,3.63]
  ]
  for(const detail of [0,1,2]){
    const m=new Batch()
    officeTower(m,l,detail,labels)
    const ray=geometry([{m,y:0}])
    for(const [x,z,y] of sample){
      const h=ray(new Vector3(x,30,z),new Vector3(x,-3,z),0)?.p.y
      assert.ok(Math.abs(h-y)<.175,[detail,x,z,h,y].join(' '))
    }
  }
})

function walker(u,v){
  const p=new Walker(),[x,z]=at(u,v)
  phys.walkY=officeSill
  p.teleport(x,phys.height(x,z),z,0)
  return p
}
function walk(p,u,v,run=false,check=()=>{}){
  const [x,z]=at(u,v)
  const steps=162+Math.ceil(43*Math.hypot(x-p.x,z-p.z))
  for(let i=0;i<steps;i++){
    if(Math.hypot(p.x-x,p.z-z)<(run?.138:.06))return
    const old=p.y
    p.tick(1/60,{right:0,forward:1,run,jump:false},Math.atan2(p.x-x,p.z-z),phys)
    site.tick(1/60,p)
    assert.ok(Math.abs(p.y-old)<.071,'Walkway step by '+officeLocal(p.x,p.z))
    check(...officeLocal(p.x,p.z))
  }
  assert.fail('Stopped at '+officeLocal(p.x,p.z)+' heading to '+[u,v])
}

test('walk or run under both canopies and through the sliding leaf and both sides of the revolving drum',()=>{
  const drum=site.group.getObjectByName('Revolving door')
  const door=site.group.getObjectByName('Accessible door')
  for(const fast of [false,true]){
    for(const u of [gateX-.612,gateX+.612,accessX]){
      const p=walker(u,13.284)
      for(let j=0;j<48;j++)site.tick(1/60,p)
      const closed=door.position.x
      for(const end of [-1.168,13.284]){
        let checked=0
        walk(p,u,end,fast,(x,z)=>{
          if(Math.abs(z-gateZ)>.922)return
          checked++
          if(u===accessX)assert.ok(door.position.x-closed>1.22)
          else{
            const offset=Math.atan2(x-gateX,z-gateZ)-drum.rotation.y-Math.PI/2
            assert.ok(Math.cos(offset*3)<-.993,'Glass wing crossing walker')
          }
        })
        assert.ok(checked>8)
      }
      for(let j=0;j<48;j++)site.tick(1/60,p)
      assert.equal(door.position.x,closed)
    }
  }
  const p=walker(-29.971,13.265)
  walk(p,11.858,13.265)
  walk(p,11.858,7.046)
  walk(p,31.658,7.046)
})

test('the desk shelf and both door heads stop jumping without trapping the visitor',()=>{
  for(const [u,v] of [[gateX+.604,gateZ],[accessX,gateZ],[11.905,2.226]]){
    const p=walker(u,v),h=phys.roof(p.x,p.z,p.y)
    assert.ok(h-p.y>2.153&&h-p.y<2.626)
    for(let i=0;i<70;i++){
      p.tick(1/60,{forward:0,right:0,jump:i===0,run:false},0,phys)
      assert.ok(p.y+1.85<=h+.001)
    }
    assert.ok(p.grounded)
  }
})

test('the five waiting chairs and television are reachable and the forecast follows the simulation',()=>{
  const cluster=seats.filter(p=>{
    const [x,z]=officeLocal(p.x,p.z)
    return Math.abs(x-7.574)<5&&z> -4&&z<4
  })
  assert.equal(cluster.length,5)
  for(const q of approaches(cluster))assert.ok(q.approach)
  const points=[...new Set([...site.points.cells.values()].flat())]
  const tv=points.find(q=>q.label==='Check the weather')
  const cam=new Chase(),life=new Life(),rooms=new Interiors(phys,labels),crowd={selected:[]}
  const p=walker(11.324,-1.159),view=tv.inspect
  cam.place(Math.atan2(p.x-view.x,p.z-view.z),-.201)
  assert.equal(life.offer(p,cam,rooms,site,crowd)?.label,tv.label)
  const sky=new Air()
  sky.localDate={year:2026,month:11,day:2,hour:19.55}
  sky.twilight.value=.85
  sky.cloudiness.value=.838
  assert.deepEqual(lobbyWeather(sky),{clock:'19:33',date:'Nov 2, 2026',night:true,skyText:'Overcast'})
  sky.wetness.value=.4
  assert.equal(lobbyWeather(sky).skyText,'Rain')
  sky.snowpack.value=.58
  assert.equal(lobbyWeather(sky).skyText,'Snow')
})
