import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {where,phys,ground,data} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {local} from '../src/geo.ts'
import {Terrain} from '../src/terrain.ts'
import {west,south,landing} from '../src/needles-walk.ts'

const hall=where('NH'),room=floor(hall,1)
const mesh=new Mesh(new Terrain(data,ground,{}).shape(-256,0),new MeshBasicMaterial({side:DoubleSide}))
function bothWays(path,index){
  const d=hall.doors[index]
  const route=[...path,...[1.3,.55,-.85].map(v=>local(d.x,d.z,d.yaw,0,v))]
  const points=route.map(p=>[...room.toRoom(p),...p===route.at(-1)?['NH',1]:[]])
  for(const seq of [points,points.toReversed()])walk(seq,1,w=>w.outdoor=phys.outdoor)
}
for(const [name,path,start] of [['west',west,[-158.12,33.79]],['south',south,[-151.21,65.12]]]){
  test('Needles Hall '+name+' stairs meet the recessed entrance in both directions',()=>{
    const line=[...path,...landing.slice(1)]
    for(const [i,a] of line.slice(0,-1).entries()){
      const b=line[i+1],length=Math.hypot(b[0]-a[0],b[1]-a[1])
      assert.ok(data.streets.some(s=>s.p.some((p,j)=>p[0]===a[0]&&p[1]===a[1]&&s.p[j+1]?.[0]===b[0]&&s.p[j+1][1]===b[1])))
      let prev
      const count=Math.ceil(length*10)
      for(let j=0;j<=count;j++){
        const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count
        const y=new Raycaster(new Vector3(x,30,z),new Vector3(0,-1,0)).intersectObject(mesh)[0].point.y
        assert.ok(Math.abs(phys.height(x,z)-y)<.035,'lip at '+[x,z,y,phys.height(x,z)])
        if(j)assert.ok(Math.abs(prev-y)<.24*length/count,'rise at '+[x,z,y,prev])
        prev=y
        assert.ok(!phys.blocked(x,y+.14,z,.29,1.56),'blocked at '+[x,z])
        if(x< -137)assert.ok([3,4].includes(ground.surface(x,z)),'surface at '+[x,z,ground.surface(x,z)])
      }
    }
    bothWays([start,...line.slice(0,-1)],0)
  })
}
test('Needles Hall wall remains solid and east approach stays open',()=>{
  assert.ok(phys.blocked(-145,phys.height(-145,37.22)+.14,37.22,.29,1.56))
  bothWays([[-85.78,47.89],[-89.1,42.98]],1)
})

test('the service lane keeps its surveyed level beside both approaches',()=>{
  for(const [x,z] of [[-159.24,39.9],[-157.27,45.24],[-155.85,52.2]])
    assert.equal(ground.at(x,z),ground.raw(x,z))
})

test('the BUS ONLY curb and full brick walk keep their surveyed crossfall',()=>{
  const section=[[-157.03,42],[-156.54,42.94],[-155.57,42.70],[-157.24,39.9],[-153.85,52.2]]
  // Include the widened paving between the approaches, beyond the path centreline.
  for(let z=34.25;z<57;z+=.5)for(let x=-159.75;x< -150;x+=.5){
    if(ground.surface(x,z)===4)section.push([x,z])
  }
  for(const [x,z] of section){
    const survey=ground.raw(x,z)
    const drawn=new Raycaster(new Vector3(x,30,z),new Vector3(0,-1,0)).intersectObject(mesh)[0].point.y
    assert.ok(Math.abs(drawn-survey)<.002,'mesh at '+[x,z,drawn,survey])
    assert.ok(Math.abs(phys.height(x,z)-survey)<.002,'walker at '+[x,z])
  }
})
