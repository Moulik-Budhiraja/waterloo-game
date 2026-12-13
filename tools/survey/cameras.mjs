// Sweep the chase camera from the walkable area. The comparison is to
// geometry submitted for drawing, independent of the collision proxies.
import {fileURLToPath} from 'node:url'
import {Vector3} from 'three'
import {geometry,shell} from './sight.mjs'
import {where,plan,labels,navigation} from '../../tests/world.mjs'
import {fullStack} from '../../src/interiors.ts'
import {SimulatedRooms,floor} from '../../tests/routes.mjs'
import {storeys} from '../../src/levels.ts'
import {Physics,Walker} from '../../src/physics.ts'
import {CameraMesh} from '../../src/camera-mesh.ts'
import {Chase} from '../../src/camera.ts'

const round=v=>Math.round(v*100)/100
export function sweep(name,params={}){
  const {stride=7,angles=6,step=.293,match,pitch=.143,aspect=1.65}=params
  const [key,level]=name.split(':'),l=where(key)||where(+key)
  const layers=storeys(l).map(n=>floor(l,n))
  if(fullStack(l))for(const r of layers)r.layers=layers
  const world=new Physics(plan),rooms=new SimulatedRooms(world,labels)
  const p=new Walker(),cam=new Chase()
  cam.camera.aspect=aspect
  const exterior=shell(layers[0],true)
  const panels=r=>r.glass.indices.length?[r,{m:r.glass,y:r.y,level:r.level+' glass'}]:[r]
  const scan=fullStack(l)?geometry([...layers.flatMap(panels),...exterior]):null
  if(exterior.length){
    const meshes=exterior.map(({m})=>new CameraMesh(m.positions,m.indices))
    world.shellCast=(_,x,y,z,u,v,w)=>{
      const [a,b]=layers[0].toRoom([x,z]),[c,d]=layers[0].toRoom([u,w])
      return meshes.reduce((t,mesh)=>mesh.cast(a,y,b,c,v,d,t),1)
    }
  }
  const result=[]
  for(const r of layers){
    if(level&&r.level!==+level)continue
    rooms.enter(r)
    const trace=scan||geometry([...panels(r),...exterior])
    const nav=navigation(r,step)
    const focus=new Set(nav.targets.map(q=>nav.component(q,.26)).filter(n=>n>0))
    if(!focus.size)focus.add(nav.components.indexOf(Math.max(...nav.components)))
    const issues=[],tagged=new Map()
    let tries=0,samples=0,trapped=0
    const inspect=(u,v,yaw,tilt)=>{
      const [x,z]=r.world(u,v),y=world.height(x,z)
      if(!match&&(world.blocked(x,y+.03,z,.27,1.652)||Math.abs(y-r.y)>2.292))return
      world.ceiling=r.y+r.headroom(u,v)
      const facing=r.yaw+yaw
      p.teleport(x,y,z,facing)
      cam.place(facing,tilt)
      cam.tick(0,p,world,true)
      tries++
      const eye=cam.camera.position
      const [U,V]=r.toRoom([eye.x,eye.z])
      const pos=new Vector3(U,eye.y,V),aim=new Vector3(u,y+1.374,v)
      const ray=trace(pos,aim,.04)
      if(!ray)return
      const {p:hit,triangle:t}=ray
      const id=[t.level,t.kind,...t.mid.toArray().map((q,i)=>round(q-(i===1?r.y:0)))].join('/')
      tagged.set(id,(tagged.get(id)||0)+1)
      const distance=hit.distanceTo(pos)
      if(distance<.69)trapped++
      issues.push({start:[u,v,yaw,tilt].map(round),arm:round(cam.arm),hit:round(distance),id})
    }
    if(match){inspect(...match);samples++}
    else for(let j=2;j<nav.h;j+=stride)for(let i=2;i<nav.w;i+=stride){
      const at=j*nav.w+i
      if(!focus.has(nav.mask[at]))continue
      const [u,v]=nav.point(at)
      samples++
      for(let k=0;k<angles;k++)inspect(u,v,(k+.152*(i%3))*Math.PI*2/angles,pitch)
    }
    const snags=[...tagged].sort((a,b)=>b[1]-a[1]).slice(0,8)
    result.push({name:key+':'+r.level,samples,tries,issues,trapped,snags})
  }
  return result
}
if(process.argv[1]===fileURLToPath(import.meta.url))for(const id of process.argv.slice(2)){
  const match=process.env.MATCH?.split(',').map(Number)
  for(const q of sweep(id,{match,stride:+process.env.STRIDE||7,angles:+process.env.ANGLES||6})){
    const {name,samples,tries,issues,trapped,snags}=q
    if(process.env.JSON){console.log(JSON.stringify(q));continue}
    console.log(name,samples,'stations',issues.length+'/'+tries,'clipped',trapped,'near')
    if(process.env.ALL||match){
      console.log(snags.slice(0,4).map(([a,b])=>b+'x '+a).join('   '))
      for(const a of issues.slice(0,+process.env.ALL||1))console.log(' at',a.start.join(),a.arm,a.hit,'>',a.id)
    }
  }
}
