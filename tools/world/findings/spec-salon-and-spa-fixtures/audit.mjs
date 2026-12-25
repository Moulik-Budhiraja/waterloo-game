// Node 24, from the claimed source. Based on spec-service-shop-interiors/audit.mjs.
import {Ray,Vector3} from 'three'
import {load} from '../../wishlist.mjs'
import {where,interior,data} from '../../../../tests/world.mjs'
import {actions,approaches} from '../../../../tests/activity.mjs'
export const sites=[
  ['chair',2100330008,2.629,-.276],
  ['nails',8034219416,.987,.2705],
  ['bath',8034219416,-3.89,-.2],
  ['pole',2100330008,.997,5.192],
  ['lights',2100280101,3.857,2.281],
  ['studio',2100203001,4.118,-15.197]
]
export function sample([key,id,u,v]){
  const r=interior(where(id),key==='studio'?2:1)
  const points=actions(r).filter(p=>{
    const [x,z]=r.toRoom([p.x,p.z])
    return Math.hypot(x-u,z-v)<.003
  })
  if(points.length!==1)throw Error(key+' has '+points.length+' targets')
  const [{point,centre,positions}]=approaches(r,points)
  const aim=new Vector3(centre[0],point.seat===undefined ? .922 : .616,centre[1])
  const {positions:verts,indices}=r.m
  const a=new Vector3(),b=a.clone(),c=a.clone(),hit=a.clone()
  const trials=positions.map(([x,z,yaw,pitch])=>{
    const eye=new Vector3(x,1.374,z)
    const ray=new Ray(eye,aim.clone().sub(eye).normalize())
    let dist=eye.distanceTo(aim),first=null
    for(let i=0;i<indices.length;i+=3){
      a.fromArray(verts,3*indices[i])
      b.fromArray(verts,3*indices[i+1])
      c.fromArray(verts,3*indices[i+2])
      if(ray.intersectTriangle(a,b,c,false,hit)&&eye.distanceTo(hit)<dist){
        dist=eye.distanceTo(hit)
        first=hit.toArray()
      }
    }
    return {pose:[...r.world(x,z),yaw,pitch],local:[x,z],first}
  })
  return {key,id,label:point.label,aim:aim.toArray(),level:r.level,y:r.y,trials}
}
if(import.meta.main){
  console.log(data.shops.length,load().filter(i=>i.deps.includes('salon-and-spa-fixtures')).map(i=>i.id))
  // Include patron-only supports. Restrict the scan to the actual station rows.
  for(const [id,level,inRow] of [
    [2100330008,1,([x,z])=>Math.abs(Math.abs(x)-2.629)<.001&&z<2.1],
    [2100203001,2,([x,z])=>x>-.5&&Math.abs(z+15.197)<.001],
    [8034219416,1,([x,z])=>Math.abs(x-.987)<.001&&z<5.2],
    [8034219416,1,([x,z])=>x< -3.8&&z<5]
  ]){
    const r=interior(where(id),level)
    const empty=actions(r).filter(a=>a.seat!==undefined&&inRow(r.toRoom([a.x,a.z]))).length
    const patrons=r.patrons.filter(p=>inRow(r.toRoom(p.p))).length
    console.log({id,level,empty,patrons})
  }
  for(const site of sites){
    const {trials,...row}=sample(site)
    const hits=trials.filter(t=>t.first)
    console.log(JSON.stringify({...row,sampled:trials.length,blocked:hits.length,firstHit:hits[0],clear:trials.find(t=>!t.first)}))
  }
}

// Optional saved Kitchener directory response. The name scan is a lead list only.
if(process.argv[2]&&import.meta.main){
  const {readFileSync}=await import('node:fs')
  const result=JSON.parse(readFileSync(process.argv[2],'utf8'))
  const rows=result.features.map(f=>f.attributes)
  if(result.exceededTransferLimit||new Set(rows.map(r=>r.ID)).size!==rows.length)throw Error('incomplete or duplicate data')
  const leads=rows.filter(r=>/salon|barber|hair|nail|tattoo|massage|\bspa\b/i.test(r.COMPANY_NAME))
  console.log(rows.length,leads.length,leads.map(r=>r.ID).sort((a,b)=>a-b))
}
