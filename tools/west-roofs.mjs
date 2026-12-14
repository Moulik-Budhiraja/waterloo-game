// Compare the upward-facing triangles in the actual campus meshes with
// classified roof returns in one-metre cells. Use the output directory of
// tools/survey/laser.py for the full survey. Sampled controls also run offline.
import {pathToFileURL} from 'node:url'
import {Batch} from '../src/mesh.ts'
import {bounds,distSq,inRing,segments} from '../src/geo.ts'
import {Cloud,quantile} from './survey/cloud.mjs'
import {renLocal,renOrigin,renOutline,renYaw,upper} from '../src/west-renison-plan.ts'
import {renRoof} from '../src/west-renison-roof.ts'

export const renisonSurvey={
  outline:renOutline,origin:renOrigin,angle:renYaw,local:renLocal,build:renRoof,
  // The Academic Centre gained another storey in 2019, after the laser
  // flight. Report that change separately from the unchanged roofs.
  newer:(x,z)=>inRing(x,z,upper),
  // World positions, with the median return in each local survey cell.
  controls:[
    [-467.69,59.26,15.37],[-451.59,60.09,15.37],[-445.89,79.39,15.37],
    [-433.79,85.61,14.37],[-419.64,114.54,14.74],[-490.31,112.11,14.67],
    [-488.99,81.88,12.52],[-489.34,83.85,12.33],[-490.04,87.78,12.36],
    [-492.32,100.58,12.24],[-491.62,96.64,12.25],[-467.66,116.14,15.09],
    [-464.99,112.56,14.19],[-456.9,124.16,13.67],[-464.04,130,10.65],
    [-444.45,128.4,13.16],[-449.64,151.86,16.63],[-448.55,157.13,16.58],
    [-426.93,149.81,16.83],[-408.08,169.41,15.81],[-414.75,178.38,15.24],
    [-409.02,180.42,15.93],[-402.24,176.55,15.26],[-394.2,148.52,14.09],
    [-393.28,154.78,14.18],[-390.17,125.88,12.25],[-391.26,120.61,12.5],
    [-400.26,131.19,12.06],[-386.57,156.99,9.77],[-373.33,133.96,10.23],
    [-376.02,154.81,10.22],[-372.65,147.28,11.27]
  ]
}

const key=(x,z)=>x*10000+z
// Index upward faces by local cell. The determinant also detects a roof
// drawn with reversed winding, which will be invisible from above.
export function roofHeight({build,local},near=true){
  const m=new Batch()
  build(m,near)
  const vertices=[],index=new Map()
  for(let i=0;i<m.positions.length;i+=3){
    const [x,z]=local(m.positions[i],m.positions[i+2])
    vertices.push([x,z,m.positions[i+1]])
  }
  for(let k=0;k<m.indices.length;k+=3){
    const a=vertices[m.indices[k]],b=vertices[m.indices[k+1]],c=vertices[m.indices[k+2]]
    const dx=b[0]-a[0],dz=b[1]-a[1],ex=c[0]-a[0],ez=c[1]-a[1],det=dx*ez-dz*ex
    if(det>=-.00001)continue
    const [left,top,right,bottom]=bounds([a,b,c]).map(Math.floor)
    const tri={x:a[0],z:a[1],y:a[2],dx,dz,ex,ez,inv:1/det,up:b[2]-a[2],rise:c[2]-a[2]}
    for(let x=left;x<=right;x++)for(let z=top;z<=bottom;z++){
      const i=key(x,z)
      if(!index.has(i))index.set(i,[])
      index.get(i).push(tri)
    }
  }
  return (x,z)=>{
    const faces=index.get(key(Math.floor(x),Math.floor(z)))
    let high=-Infinity
    if(!faces)return high
    for(const t of faces){
      const u=x-t.x,v=z-t.z,p=(u*t.ez-v*t.ex)*t.inv,q=(t.dx*v-t.dz*u)*t.inv
      if(p<-.0001||q<-.0001||p+q>1.0001)continue
      high=Math.max(high,t.y+p*t.up+q*t.rise)
    }
    return high
  }
}

export function compareRoof(survey,cloud){
  const {outline,origin,angle,local,newer}=survey,cast=roofHeight(survey)
  const rows=[]
  const add=(x,z,measured)=>{
    const rendered=cast(x,z),error=rendered-measured
    rows.push({x,z,measured,rendered,error,abs:Math.abs(error),newer:!!newer?.(x,z)})
  }
  if(!cloud){
    for(const [u,v,y] of survey.controls)add(...local(u,v),y)
    return rows
  }
  const bins=new Map(),sides=Array.from(segments(outline,true))
  const [x0,z0,x1,z1]=bounds(outline)
  const w=2*Math.max(Math.abs(x0),Math.abs(x1))+2,d=2*Math.max(Math.abs(z0),Math.abs(z1))+2
  cloud.strip(...origin,w,d,angle,(u,v,y,t)=>{
    if(t!==6)return
    const i=key(Math.floor(u),Math.floor(v))
    if(!bins.has(i))bins.set(i,{x:Math.floor(u)+.5,z:Math.floor(v)+.5,hits:[]})
    bins.get(i).hits.push(y)
  })
  for(const {x,z,hits} of bins.values()){
    // Ignore mixed cells straddling the building perimeter.
    if(hits.length<4||!inRing(x,z,outline)||sides.some(([a,b])=>distSq(x,z,a,b)<.581**2))continue
    add(x,z,quantile(hits))
  }
  return rows
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const cloud=process.argv[2]?new Cloud(process.argv[2]):undefined
  const data=compareRoof(renisonSurvey,cloud)
  const rows=data.filter(r=>!r.newer),errors=rows.map(q=>q.abs)
  const missing=errors.filter(v=>!Number.isFinite(v)).length
  const median=quantile(errors),p95=quantile(errors,.95)
  console.log({building:'REN',cells:rows.length,changed:data.length-rows.length,missing,median,p95})
  if(!rows.length||missing||!(median<.13&&p95<.433))process.exitCode=1
}
