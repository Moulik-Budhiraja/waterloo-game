import {floor,walk} from './routes.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {local} from '../src/geo.ts'
import {Mesh,Raycaster,Vector3} from 'three'
import {Terrain} from '../src/terrain.ts'
import {Walker} from '../src/physics.ts'
import {data,ground,phys,where} from './world.mjs'

const terrain=new Terrain(data,ground,{})
const paving=new Mesh(terrain.shape(-256,-256))
function checkPaving(x,y,z){
  const ray=new Raycaster(new Vector3(x,10,z),new Vector3(0,-1,0))
  const gap=y-ray.intersectObject(paving)[0].point.y
  assert.ok(Math.abs(gap)<.001,'gap '+gap+' m at '+[x,z])
}
const tiles=new Map()
for(const j of [-1,-2]){
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadImage('public/assets/land/-1_'+j+'.png'),0,0)
  tiles.set(j,g.getImageData(0,0,1540,1540).data)
}

for(const [ref,index,length] of [['ESC',2,2.8],['C2',0,1.8],['EIT',0,1.9],['C2',4,11]]){
  test(ref+' entrance '+(index+1)+' has a continuous graded concrete approach',()=>{
    const d=where(ref).doors[index]
    for(const u of [-.3,0,.3]){
      for(let i=1;i<=length*10;i++){
        const [x,z]=local(d.x,d.z,d.yaw,u,i/10),j=Math.floor(z/256)
        const pixel=1540*(2+Math.floor((z-j*256)*6))+2+Math.floor((x+256)*6)
        const mask=tiles.get(j),y=phys.height(x,z)
        assert.ok(mask[4*pixel+2]>200||mask[4*pixel+3]<185,'missing paving at '+[x,z])
        assert.notEqual(ground.surface(x,z),1,'grass at '+[x,z])
        assert.ok(!phys.blocked(x,y+.16,z,.29,1.58),'blocked at '+[x,z])
        if(i===1||i===12)checkPaving(x,y,z)
        assert.ok(Math.abs(y-ground.at(x,z))<.001,'floating above grade at '+[x,z])
      }
    }
  })
  test(ref+' entrance '+(index+1)+' supports walkers on the rendered slope both ways',()=>{
    const d=where(ref).doors[index]
    for(const direction of [-1,1]){
      const p=new Walker(),yaw=d.yaw+(direction===1?Math.PI:0)
      const [x,z]=local(d.x,d.z,d.yaw,0,direction===1?.2:1.7)
      p.teleport(x,phys.height(x,z),z,yaw)
      // Stay outside the indoor slab and on the same terrain tile.
      for(const target of direction===1?[.5,1.2,1.5]:[1.5,1.2,.5]){
        const [a,b]=local(d.x,d.z,d.yaw,0,target)
        for(let i=0;i<90&&Math.hypot(p.x-a,p.z-b)>.025;i++)
          p.tick(1/90,{right:0,forward:1,run:false,jump:false},yaw,phys)
        assert.ok(p.grounded&&Math.hypot(p.x-a,p.z-b)<.025,'failed to reach '+target)
        checkPaving(p.x,p.y,p.z)
      }
    }
  })
}

test('CIM service lane climbs evenly across a walking width and rejoins the survey',()=>{
  for(const side of [-.65,0,.65]){
    const height=run=>ground.at(...local(29.37,-181.15,.463022,run,side))
    for(let i=0;i<=305;i++){
      const run=i/10
      assert.ok(Math.abs(height(run+1)-height(run))<.056,'steep lane at '+[run,side])
    }
    for(const run of [0,31])assert.equal(height(run),ground.raw(...local(29.37,-181.15,.463022,run,side)))
  }
})

test('north walk reaches the C2 service door around the corner in both directions',()=>{
  const l=where('C2'),d=l.doors[4],room=floor(l,1)
  const path=[[-52.18,-277.05],[-51,-270.7],[-63.2,-265.1],local(d.x,d.z,d.yaw,0,1)]
    .map(p=>room.toRoom(p))
  path.push([...room.toRoom(local(d.x,d.z,d.yaw,0,-.9)),'C2',1])
  for(const route of [path,path.toReversed()])walk(route,1,w=>{w.outdoor=phys.outdoor})
})

test('EIT walkers round the rack end and cross the doorway both ways',()=>{
  const l=where('EIT'),room=floor(l,1),d=l.doors[0]
  const point=(a,b)=>room.toRoom(local(d.x,d.z,d.yaw,a,b))
  const [x,z]=local(d.x,d.z,d.yaw,-1.5,1.94)
  assert.ok(phys.outdoor.blocked(x,ground.at(x,z)+.16,z,.29,1.58),'near hoop still blocks a direct shortcut')
  for(const u of [-.3,0,.3])for(const v of [.8,3]){
    const path=[point(-4,v),point(u,v),point(u,.7),[...point(u,-1),'EIT',1]]
    for(const route of [path,path.toReversed()])walk(route,1,w=>{w.outdoor=phys.outdoor})
  }
})
