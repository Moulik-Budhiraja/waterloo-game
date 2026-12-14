// A small image residual alone cannot tell if an observed door is now
// hidden behind an extruded wall. Trace the archived film observations
// against the final meshes, including other buildings along the view.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Ray,Box3,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {records,archive,bindPose} from './registration-3d.mjs'
import {align} from './bundle.mjs'
import {Architecture} from '../../src/buildings.ts'
import {Terrain} from '../../src/terrain.ts'
import {stopHeight,storeys,entranceLevel} from '../../src/levels.ts'
import {GLASS} from '../../src/mesh.ts'
import {local} from '../../src/geo.ts'

const round=n=>Math.round(n*1000)/1000
export function witnesses(sites,rigs){
  const result=[]
  for(const r of sites){
    const {poses}=align(rigs[r.tag],r)
    for(const [test,observations,hidden] of [[false,r.controls],[true,r.held],[false,r.hidden??[],r.ref]]){
      for(const [id,x,y,z,u,v,key] of observations){
        const {eye,width,height,focal}=bindPose(r,poses[id])
        if(u<0||v<0||u>width||v>height)continue
        const [a,b]=local(r.origin[0],r.origin[2],r.yaw,x,z)
        const replay={...r.replay,...r.replays?.[id]}
        const target=r.targets?.[key]
        result.push({tag:r.tag,id,key,u,v,test,hidden,eye,focal,inside:replay.inside,
          floor:replay.floor?.[1],level:replay.level,point:[a,r.origin[1]+y,b],
          target:target&&{...target,yaw:r.yaw}})
      }
    }
  }
  return result
}

function sample(mark,index){
  const a=new Vector3(...mark.eye),b=new Vector3(...mark.point)
  const length=a.distanceTo(b)
  const ray=new Ray(a,b.clone().sub(a).normalize())
  const lower=a.clone().min(b),upper=a.clone().max(b)
  return {mark,index,ray,length,lower,upper,seen:0,limit:length}
}

function hit(r,dist,p,who,material){
  // Ignore the feature's own thickness, camera calibration uncertainty
  // at long range, and the near clip plane of the walkthrough.
  if(dist<=.094||dist>=r.limit||dist>r.length-Math.max(.48,r.length*.0065))return
  r.hit={who,material,xyz:p.toArray().map(round),from:round(dist),gap:round(r.length-dist)}
  r.limit=dist
}

const cell=v=>Math.floor(v/8)
const hash=(x,z)=>x*4096+z
// Index the short, sparse measurement rays instead of retaining every
// triangle in the city. Include both cells when crossing a grid corner.
export function observer(marks){
  const rays=marks.map(sample),grid=new Map()
  const p=new Vector3(),box=new Box3()
  for(const r of rays){
    const {ray,length,lower,upper}=r
    for(let x=cell(lower.x);x<=cell(upper.x);x++)for(let z=cell(lower.z);z<=cell(upper.z);z++){
      box.min.set(x*8-.005,lower.y-.005,z*8-.005)
      box.max.set(x*8+8.005,upper.y+.005,z*8+8.005)
      if(!box.containsPoint(ray.origin)&&(!ray.intersectBox(box,p)||ray.origin.distanceTo(p)>length+.01))continue
      const key=hash(x,z)
      if(!grid.has(key))grid.set(key,[])
      grid.get(key).push(r)
    }
  }
  let ticket=0
  function mesh(group,who,applies){
    group.updateMatrixWorld(true)
    const a=new Vector3(),b=new Vector3(),c=new Vector3()
    group.traverseVisible(m=>{
      if(!m.isMesh||m.isInstancedMesh||m.material.transparent&&m.material.opacity<.5)return
      const g=m.geometry,attr=g.attributes.position,kind=g.attributes.surface,I=g.index?.array
      if(!attr)return
      const read=(v,i)=>v.fromBufferAttribute(attr,I?I[i]:i).applyMatrix4(m.matrixWorld)
      const start=g.drawRange.start,end=Math.min(I?I.length:attr.count,start+g.drawRange.count)
      for(let i=start;i<end;i+=3){
        const surface=kind?.getX(I?I[i]:i)
        if(surface===GLASS)continue
        read(a,i);read(b,i+1);read(c,i+2)
        const x0=Math.min(a.x,b.x,c.x),x1=Math.max(a.x,b.x,c.x)
        const z0=Math.min(a.z,b.z,c.z),z1=Math.max(a.z,b.z,c.z)
        const y0=Math.min(a.y,b.y,c.y),y1=Math.max(a.y,b.y,c.y)
        ticket++
        for(let x=cell(x0);x<=cell(x1);x++)for(let z=cell(z0);z<=cell(z1);z++){
          const bucket=grid.get(hash(x,z))
          if(!bucket)continue
          for(const r of bucket){
            if(r.seen===ticket||applies&&!applies(r.mark))continue
            r.seen=ticket
            if(r.upper.x<x0||r.lower.x>x1||r.upper.z<z0||r.lower.z>z1||r.upper.y<y0||r.lower.y>y1)continue
            const {ray}=r
            if(ray.intersectTriangle(a,b,c,false,p))hit(r,ray.origin.distanceTo(p),p,who,surface)
          }
        }
      }
    })
  }
  function nearby(x,z,w,d){
    for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++)if(grid.has(hash(i,j)))return true
    return false
  }
  return {mesh,nearby,result:()=>rays.map(({mark,hit})=>({...mark,hit}))}
}

export function exposure(plan,marks,near=true){
  const query=observer(marks),walls=new MeshLambertMaterial()
  const terrain=new Terrain(plan.data,plan.terrain,{})
  const hideGround=new Set()
  // The runtime hides terrain for basement replays. Identify the storey
  // from the replay position before measuring intersections.
  for(const mark of marks){
    if(!mark.inside)continue
    const l=plan.layouts.find(l=>l.b.ref===mark.inside)
    if(!l)continue
    const gap=n=>Math.abs(l.b.base+stopHeight(l,n)+.025-mark.floor)
    const n=mark.level??(mark.floor!=null?storeys(l).sort((a,b)=>gap(a)-gap(b))[0]:entranceLevel(l))
    if(n<2&&n!==entranceLevel(l))hideGround.add(mark)
  }
  const visible=mark=>!hideGround.has(mark)
  for(const tile of terrain.all){
    const [x,z]=tile.split('_').map(i=>i*256)
    if(!query.nearby(x+128,z+128,128,128))continue
    const g=terrain.shape(x,z)
    query.mesh(new Mesh(g,walls),'terrain',visible)
    g.dispose()
  }
  const arch=new Architecture(plan,{walls,poster:{sign(){}}})
  for(const l of plan.layouts){
    const {b,origin:[x,z],size}=l
    const s=Math.hypot(...size)*.54+26
    if(!query.nearby(x,z,s,s))continue
    const {group}=arch.make(l,near)
    query.mesh(group,b.ref||b.shop||b.name||String(b.id))
    group.traverse(p=>p.geometry?.dispose())
  }
  walls.dispose()
  return query.result()
}

// Perturb each blocked line of sight in the camera plane. A lip at a
// surveyed threshold or an edge-on column may hide the exact point while
// leaving its surroundings in view. Keep those cases in the report too.
export function neighbourhood(samples,pixels=5){
  const result=[]
  for(const [index,q] of samples.entries()){
    if(!q.hit)continue
    const dir=new Vector3(...q.point).sub(new Vector3(...q.eye))
    const radius=pixels*dir.length()/q.focal
    const side=new Vector3().crossVectors(dir,new Vector3(0,1,0))
    if(side.length()<1e-5)side.set(1,0,0)
    side.normalize()
    const up=new Vector3().crossVectors(side,dir).normalize()
    for(let j=0;j<8;j++){
      const angle=j*Math.PI/4
      const point=new Vector3(...q.point).addScaledVector(side,radius*Math.cos(angle))
        .addScaledVector(up,radius*Math.sin(angle))
      result.push({...q,index,point:point.toArray()})
    }
  }
  return result
}
export function verifyVisibility(plan,marks,near=true){
  const samples=exposure(plan,marks,near)
  const offsets=neighbourhood(samples)
  if(offsets.length)for(const p of exposure(plan,offsets,near)){
    const q=samples[p.index]
    q.surrounding=(q.surrounding||0)+Number(!!p.hit)
  }
  return samples
}

// Preserve every raw hit. Distinguish a ray reaching the observed
// fixture from the same ray crossing an unrelated surface on its way.
export function onTarget({target:t,point:[u,v,w],hit}){
  if(!t||!hit||hit.material!==t.surface)return false
  const [x,y,z]=hit.xyz
  const [a,b]=local(0,0,-t.yaw,x-u,z-w)
  const fromTop=v+t.top-y
  const pad=.002
  if(fromTop< -pad||fromTop>(t.depth??t.box[1])+pad)return false
  if(t.box)return Math.abs(a)<=t.box[0]/2+pad&&Math.abs(b)<=t.box[2]/2+pad
  return Math.hypot(a,b)<=t.radius+pad
}

export function summarize(samples){
  const tags={}
  for(const q of samples){
    const t=tags[q.tag]??={total:0,reserved:0,missed:0,obstructed:0,solid:0,fixture:0,hidden:0,unexpectedView:0,by:{}}
    t.total++
    if(q.test)t.reserved++
    if(q.hidden){
      t.hidden++
      if(q.hit?.who!==q.hidden||q.surrounding!==8)t.unexpectedView++
      continue
    }
    if(onTarget(q)){t.fixture++;continue}
    if(q.hit){
      const {who}=q.hit
      t.by[who]=(t.by[who]||0)+1
      if(q.surrounding===8)t.solid++
      t.obstructed++
      if(q.test)t.missed++
    }
  }
  return tags
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {plan}=await import('../../tests/world.mjs')
  const [, ,file,...tags]=process.argv
  const sites=records.filter(r=>!tags.length||tags.includes(r.tag))
  const marks=witnesses(sites,JSON.parse(readFileSync(archive)))
  const model=verifyVisibility(plan,marks,process.env.FAR!=='1')
  const totals=summarize(model)
  if(file)writeFileSync(file,JSON.stringify({totals,model})+'\n')
  for(const [k,t] of Object.entries(totals))if(t.obstructed)console.log(k,t.obstructed+'/'+t.total,t.missed+'/'+t.reserved,'held',t.solid,'full',t.by)
  const sum=k=>Object.values(totals).reduce((s,t)=>s+t[k],0)
  console.log(sites.length,'scenes',model.length,'samples',model.filter(q=>q.hit).length,'raw hits,',
    sum('fixture'),'fixture faces,',sum('hidden'),'expected occlusions,',sum('unexpectedView'),'unexpected views,',
    sum('obstructed'),'for review,',sum('solid'),'fully obstructed')
}
