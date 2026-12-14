// Compare the walker's support with ceilings and obstructions in rendered
// geometry. An outdoor walk can pass the collision checks and still clip
// through a slab, a stair return, a ramp, or a projecting bay.
import {Vector3,MeshLambertMaterial} from 'three'
import {pathToFileURL} from 'node:url'
import {terminalRoofGeometry} from '../../src/terminal.ts'
import {terminalRoofs} from '../../src/terminal-plan.ts'
import {Batch} from '../../src/mesh.ts'
import {Architecture} from '../../src/buildings.ts'
import {bounds,inRing,insideWorld} from '../../src/geo.ts'
import {parkingDeck,deckWalk} from '../../src/city-deck.ts'
import {footprint,insideDistance} from '../../src/layout.ts'
import {geometry} from './sight.mjs'
import {plan,phys} from '../../tests/world.mjs'

export function meshTrace(group,clip){
  group.updateMatrixWorld(true)
  const layers=[],v=new Vector3()
  group.traverseVisible(p=>{
    if(!p.isMesh||p.isInstancedMesh)return
    const g=p.geometry,a=g.attributes.position
    if(!a)return
    const positions=[]
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(p.matrixWorld)
      positions.push(v.x,v.y,v.z)
    }
    const indices=g.index?.array??Uint32Array.from({length:a.count},(_,i)=>i)
    layers.push({m:{positions,indices,kinds:g.attributes.kind?.array??[]},y:0,level:p.name})
  })
  return geometry(layers,clip)
}
const round=v=>+v.toFixed(3)
export function overhead(step=.343,near=true){
  const walls=new MeshLambertMaterial(),gfx={walls,poster:{sign(){}}},arch=new Architecture(plan,gfx)
  const rows=[]
  for(const l of plan.layouts){
    const b=l.b,deck=b.id===parkingDeck
    if(!deck&&!b.lifted&&!b.city?.ground)continue
    const [u,v,w,d]=bounds(b.p)
    if(!insideWorld((u+w)/2,(v+d)/2,-Math.hypot(w-u,d-v)/2))continue
    const {group}=arch.make(l,near)
    // Platform roofs are part of the scenery cells. Architecture leaves
    // these seven groups empty to avoid covering the waiting areas twice.
    const shelter=terminalRoofs.find(r=>r.id===b.id)
    if(shelter){
      const m=new Batch()
      terminalRoofGeometry(m,gfx,shelter)
      group.add(m.mesh(walls))
    }
    const trace=meshTrace(group)
    let tests=0,over=0,min=9,error=0
    const misses=[],high=new Vector3(),low=new Vector3()
    function check(x,z,y){
      if(phys.blocked(x,y+.14,z,.299,1.56))return
      tests++
      low.set(x,y+.173,z)
      high.set(x,y+8,z)
      const t=trace(low,high,.001)
      if(!t)return
      const head=t.p.y-y
      over++;min=Math.min(head,min)
      if(head>1.872)return
      error++
      if(misses.length<6)misses.push([x,z,y,head,t.triangle.kind??-1].map(round))
    }
    for(let x=u+step*.5;x<w;x+=step)for(let z=v+step*.5;z<d;z+=step){
      if(!insideWorld(x,z)||!inRing(x,z,b.p)||insideDistance(x,z,b.p)<.051||b.holes?.some(p=>inRing(x,z,p)))continue
      if(b.city?.ground&&footprint(b,x,z))continue
      const owner=plan.at(x,z)
      if(owner&&owner!==l&&owner.b.visit)continue
      const ground=plan.floor(x,z)
      if(deck){
        const lower=deckWalk(x,z,ground)??ground
        check(x,z,lower)
        const upper=deckWalk(x,z,19.061)
        if(upper>lower+1.86)check(x,z,upper)
      }else check(x,z,ground)
    }
    if(tests)rows.push({id:b.id,name:b.ref||b.name||String(b.id),tests,over,min:round(min),error,misses})
    group.traverse(p=>p.geometry?.dispose())
  }
  walls.dispose()
  return rows
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const rows=overhead(process.argv[2]?Number(process.argv[2]):undefined,process.argv[3]!=='far')
  console.log('Structures',rows.length,'rays',rows.reduce((n,r)=>n+r.tests,0),'obstructed',rows.reduce((n,r)=>n+r.error,0))
  for(const row of rows.filter(r=>r.error))console.log(row.name,row.error,row.min,JSON.stringify(row.misses))
}
