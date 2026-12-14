import test from 'node:test'
import assert from 'node:assert/strict'
import {where,navigation,plan,ground} from './world.mjs'
import {walk,floor} from './routes.mjs'
import {Terrain} from '../src/terrain.ts'
import {local,inRing,winding} from '../src/geo.ts'
import {actions,rowRoutes} from './activity.mjs'
import {sightlines} from '../tools/survey/sight.mjs'
import {dais,dcWorld,hallX,hallZ,davisPit,davisWorld} from '../src/davis-plan.ts'

function bothWays(points){
  const route=points.map(([x,z])=>[x,z,'DC',1])
  walk(route)
  walk(route.reverse())
}
for(const s of [-1,1])for(const d of [-1,1]){
  for(const side of [false,true])test('DC '+(s<0?'1351':'1350')+' · '+(side?'side ramp':'centre aisle')+' between the concourse and outside stairs '+(d<0?'north':'south'),()=>{
    const via=side?[[47.013,5.61],[47.49,7.072],[47.758,10.885],[51.37,10.621],[56.971,9.45],[60.121,8.71],[61.781,6.755]]
      :[[46.276,3.733],[46.281,0],[60.477,0],[60.53,2.532]]
    const points=[[42.644,7.923],[44.78,7.923],[44.78,5.61],[46.355,5.61],...via,
      [61.838,4.925],[62.8,4.95],[65.086,4.95],[65.086,0],[67.95,0]]
    const route=points.map(([x,z])=>[hallX(x,s),hallZ+z*d,...(x<66?['DC',1]:[])])
    const r=floor(where('DC'),1)
    assert.ok(r.decks.some(f=>f(hallX(61.441,s),hallZ+d*3.65)===-dais.depth))
    walk(route,1)
    walk(route.reverse(),1)
  })
}
test('the DC-to-CIM route uses two distinct elevated decks',()=>{
  const left=plan.paths.filter(p=>p.line.name?.startsWith('DC to CIM')).sort((a,b)=>a.ends[0].level-b.ends[0].level)
  assert.equal(left.length,2)
  for(const i of [0,1]){
    const a=left[0].ends[i],b=left[1].ends[i]
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.01)
    assert.ok(b.y-a.y>3.6)
    assert.deepEqual([a.level,b.level],[2,3])
  }
})
test('CIM ground level connects to the Engineering 3 workshop floor in both directions',()=>{
  const cim=floor(where('CIM'),1),e3=floor(where('E3'),2)
  const route=[[54.812,87.565,'CIM',1],[61.909,87.565,'CIM',1],[64.621,87.565,'E3',2]]
  walk(route)
  walk(route.reverse().map(([x,z,ref,n])=>[...e3.toRoom(cim.world(x,z)),ref,n]))
})
test('library gates, quiet study, lecture seating and the two carrel aisles connect to Ring Road',()=>{
  const r=floor(where('DC'),1),nav=navigation(r,.183)
  for(const p of [[25.23,-40.221],[24.083,-35.943],[29.293,-35.947],[26.608,-23.495],[16.853,-17.911],[2.508,17.131],[6.658,13.227],[54.161,-59.557],[-10.27,-59.557]]){
    assert.equal(nav.component(p),nav.main,'Disconnected at '+p)
  }
})

test('all Davis lecture chairs see the slides and empty places can be selected by the player',()=>{
  const r=floor(where('DC'),1),screens=sightlines('DC')
  assert.deepEqual(screens.map(a=>[a.owner,a.seats]).sort(),[['DC 1350',252],['DC 1351',250]])
  for(const a of screens){
    assert.equal(a.obscured,0)
    assert.equal(a.rays,9*a.seats)
  }
  const inHall=([x,z])=>(x<-.24||x>45.74)&&Math.abs(z-hallZ)<12.124
  const points=actions(r).filter(a=>inHall(r.toRoom([a.x,a.z])))
  const crowd=r.patrons.filter(q=>inHall(r.toRoom(q.p)))
  assert.equal(points.filter(p=>p.seat!==undefined).length+crowd.length,502)
  assert.equal(points.filter(p=>p.label==='Start presentation').length,2)
  for(const q of rowRoutes(r,points))assert.ok(q.positions.length,'No way to reach '+r.toRoom([q.point.x,q.point.z]))
})

test('terrain meets both recessed rooms at the exact perimeter of the excavation',()=>{
  const surface=new Terrain(plan.data,ground,{})
  const pits=[-1,1].map(d=>davisPit(d).map(p=>davisWorld(...p)))
  const keys=new Set(pits.flat().map(([x,z])=>[Math.floor(x/256)*256,Math.floor(z/256)*256].join()))
  let removed=0
  for(const item of keys){
    const g=surface.shape(...item.split(',').map(Number))
    const pos=g.getAttribute('position'),indices=g.index.array
    const vertex=i=>[pos.getX(i),pos.getZ(i)]
    for(let i=0;i<indices.length;i+=3){
      const [a,b,c]=[vertex(indices[i]),vertex(indices[i+1]),vertex(indices[i+2])]
      const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3
      if(Math.abs(x+28)>105||Math.abs(z+318)>66)continue
      for(const pit of pits)assert.equal(inRing(x,z,pit),false,'Soil inside hall at '+[x,z])
    }
    const area=(i,j,k)=>winding([vertex(i),vertex(j),vertex(k)])
    let open=256*256
    for(let i=0;i<indices.length;i+=3)open-=Math.abs(area(indices[i],indices[i+1],indices[i+2]))
    removed+=open
    g.dispose()
  }
  assert.ok(Math.abs(removed-pits.reduce((n,q)=>n+Math.abs(winding(q)),0))<.002)
})
