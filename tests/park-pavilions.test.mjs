import assert from 'node:assert/strict'
import test from 'node:test'
import {Chase} from '../src/camera.ts'
import {silverGuide} from '../src/field-guides.ts'
import {local} from '../src/geo.ts'
import {Life} from '../src/life.ts'
import {Batch} from '../src/mesh.ts'
import {blueRack,cairn,gazebo,gazeboHeight,gazeboY,pavilion,trailHeight,trailY} from '../src/park-pavilion-plan.ts'
import {Walker} from '../src/physics.ts'
import {data,ground,phys,site} from './world.mjs'

const points=[...new Set([...site.points.cells.values()].flat())]
const free=(x,y,z)=>!phys.wet(x,z)&&!phys.blocked(x,y+.143,z,.301,1.621)

// Flood from the approach, rather than teleporting into potential dead
// space between the two benches of a picnic table or behind a map.
function approaches([cx,cz],entry,radius){
  const p=new Walker(),cam=new Chase(),crowd={selected:[]},life=new Life(),rooms={phys}
  const n=49,step=.147,locations=new Map()
  const queue=[entry],visited=new Set()
  const targets=points.filter(q=>Math.hypot(q.x-cx,q.z-cz)<radius)
  while(queue.length){
    const [i,j,from]=queue.shift(),key=(i+n)*128+j+n
    if(Math.abs(i)>n||Math.abs(j)>n||visited.has(key))continue
    const x=cx+i*step,z=cz+j*step,y=phys.height(x,z)
    if(from!==undefined&&Math.abs(from-y)>.095)continue
    visited.add(key)
    if(!free(x,y,z))continue
    for(const q of targets){
      if(locations.has(q))continue
      const distance=Math.hypot(q.x-x,q.z-z)
      if(distance<.57||distance>Math.min(q.radius,1.47))continue
      const yaw=Math.atan2(x-q.x,z-q.z)
      p.teleport(x,y,z,yaw)
      cam.place(yaw,.124)
      if(life.offer(p,cam,rooms,site,crowd)?.point===q)locations.set(q,[x,y,z,yaw])
    }
    if(locations.size===targets.length)break
    queue.push([i+1,j,y],[i-1,j,y],[i,j+1,y],[i,j-1,y])
  }
  assert.equal(locations.size,targets.length,JSON.stringify(targets.filter(q=>!locations.has(q))))
  return locations
}
function activate(q,[x,y,z,yaw]){
  const p=new Walker(),cam=new Chase(),life=new Life()
  p.teleport(x,y,z,yaw)
  cam.place(yaw,.124)
  const use=()=>{
    life.act(p,cam,{phys},site,{selected:[]},{})
    p.elapsed+=1
  }
  use()
  return {life,p,use}
}

test('the lakeside gazebo and map shelter have open access and two distinct measured roof profiles',()=>{
  for(const [point,y,apex,name] of [[gazebo,gazeboY,5.62,'East Gazebo'],[pavilion,trailY,4.48,'Trans Canada Trail Pavilion']]){
    const [x,z]=point(0,0)
    assert.ok(data.areas.some(a=>a.name===name&&a.type==='paved'))
    assert.ok(Math.abs(ground.at(x,z)-y)<.01)
    const cell=site.cells.get(Math.floor(x/56)*256+Math.floor(z/56))
    const mesh=new Batch()
    for(const draw of cell.work)draw(mesh)
    assert.ok(mesh.positions.every(Number.isFinite))
    const centre=[]
    for(let j=0;j<mesh.positions.length;j+=3)if(Math.hypot(mesh.positions[j]-x,mesh.positions[j+2]-z)<.26)
      centre.push(mesh.positions[j+1]-y)
    assert.ok(Math.abs(Math.max(...centre)-apex)<.038)
  }
  // Median heights across the outer courses of the octagon and folded
  // gable. Samples are in local coordinates, independent of the apex.
  assert.ok(Math.abs(gazeboHeight(4.21)-2.72)<.09)
  assert.ok(Math.abs(gazeboHeight(1.46)-4.36)<.09)
  assert.ok(Math.abs(trailHeight(1.76,.02)-3.643)<.08)
  assert.ok(Math.abs(trailHeight(1.77,1.72)-2.608)<.097)
})

test('each of the twelve picnic places can be reached and left from the paved entrance',()=>{
  const locations=approaches(gazebo(0,0),[0,43],4.651)
  assert.equal(locations.size,12)
  for(const [q,pose] of locations){
    const {life,p,use}=activate(q,pose)
    assert.equal(life.seat.point,q)
    assert.equal(p.y,gazeboY)
    use()
    assert.equal(life.seat,undefined)
    assert.ok(free(p.x,p.y,p.z))
    assert.deepEqual([p.x,p.y,p.z],pose.slice(0,3))
  }
})

test('trail maps clip paths and the lake shoreline to each of the four frames',()=>{
  const [x,z]=pavilion(0,0)
  const cell=site.cells.get(Math.floor(x/56)*256+Math.floor(z/56))
  const mesh=new Batch(),boards=new Map()
  const quad=mesh.quad.bind(mesh)
  const layers=new Map([[0x383b44,5],[0x257047,7],[0x719073,3],[0x5584b2,1],[0xbfa388,2],[0x348ab5,6]])
  mesh.quad=(a,b,c,d,color,...args)=>{
    const layer=layers.get(color)
    if(layer&&[a,b,c,d].every(v=>v[2]===.078+layer*.001)){
      const key=mesh.world(0,0,0).join(',')
      if(!boards.has(key))boards.set(key,{colors:new Set(),ends:0})
      const board=boards.get(key)
      board.colors.add(color)
      for(const [p,q] of [[a,d],[b,c]]){
        const u=Math.abs((p[0]+q[0])*.5+.286),v=Math.abs((p[1]+q[1])*.5-1.182)
        assert(u<=.877000001&&v<=.579000001)
        if(Math.abs(u-.877)<1e-9||Math.abs(v-.579)<1e-9)board.ends++
      }
    }
    quad(a,b,c,d,color,...args)
  }
  for(const draw of cell.work)draw(mesh)
  assert.equal(boards.size,4)
  for(const {colors,ends} of boards.values()){
    assert(colors.has(0x719073)&&colors.has(0x257047)&&colors.has(0x348ab5))
    assert(ends>0)
  }
})

test('all four maps issue the lake guide to a walker from the Laurel Trail',()=>{
  const locations=approaches(pavilion(0,0),[0,35],3.132)
  assert.equal(locations.size,4)
  for(const [q,pose] of locations){
    const {life}=activate(q,pose)
    assert.equal(life.reading.id,silverGuide)
    assert.equal(life.reading.spread,0)
    assert.equal(life.reading.opened,0)
  }
})

test('the rack and trail marker are tangible and the three hoops stand on concrete',()=>{
  for(let j=-1;j<=1;j++){
    const [x,z]=local(...blueRack,-.51,j*1.012,0)
    assert.equal(ground.surface(x,z),3)
    assert.ok(!free(x,phys.height(x,z),z))
  }
  assert.ok(!free(cairn[0],phys.height(...cairn),cairn[1]))
})
