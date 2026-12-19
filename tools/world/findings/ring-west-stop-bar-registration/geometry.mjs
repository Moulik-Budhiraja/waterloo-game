import {Batch,STONE} from '../../../../src/mesh.ts'
import {stripe,white,paint} from '../../../../src/streets-paint.ts'
import {site,ground,data} from '../../../../tests/world.mjs'
import {Color} from 'three'
import {sub,add,norm,dot,station,lane,at,fits,unit,right,bend,road,forward} from './register.mjs'
import {lengths,widths} from '../../../../src/road-contact.ts'

const cross=([x,z],[a,b])=>x*b-z*a

// Recover the curb points independently of the image. Follow the crossing
// centreline just beyond its endpoints when the kerb falls outside the path.
export function landings(){
  return [-3.76,11.64].map(x=>{
    const [a,b]=data.streets.find(s=>s.cross&&s.p[0][0]===x&&s.p[0][1]<-390).p
    const v=sub(b,a),hits=[]
    for(const line of data.streetPlan.curbs)for(let i=1;i<line.length;i++){
      const w=sub(line[i],line[i-1]),u=sub(line[i-1],a),den=cross(v,w)
      if(!den)continue
      const t=cross(u,w)/den,k=cross(u,v)/den
      if(k>=0&&k<=1&&t>-.1&&t<1.1)hits.push(t)
    }
    return hits.sort((a,b)=>a-b).map(t=>add(a,v,t))
  })
}
const det=(a,b,c)=>cross(sub(b,a),sub(c,a))
export const area=p=>p.slice(2).reduce((a,q,i)=>a+Math.abs(det(p[0],p[i+1],q))/2,0)
function clip(poly,fn){
  const out=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],u=fn(a),v=fn(b)
    if(u>=0)out.push(a)
    if((u>=0)!==(v>=0))out.push(add(a,sub(b,a),u/(u-v)))
  }
  return out
}
export function intersect(poly,q){
  const sign=Math.sign(det(...q))
  for(let i=0;i<q.length;i++)poly=clip(poly,p=>sign*det(q[i],q[(i+1)%q.length],p))
  return poly
}
function height([a,b,c],p){
  return (a[2]*det(p,b,c)+b[2]*det(a,p,c)+c[2]*det(a,b,p))/det(a,b,c)
}
function triangles(batch,start=0){
  const faces=[]
  for(let i=start;i<batch.indices.length;i+=3){
    const indices=batch.indices.slice(i,i+3),id=indices[0],kind=batch.kinds[id]
    if(kind!==STONE&&kind!==stripe)continue
    const tri=indices.map(j=>[batch.positions[3*j],batch.positions[3*j+2],batch.positions[3*j+1]])
    if(Math.abs(det(...tri))<1e-10)continue
    const color=new Color().fromArray(batch.colors,id*3).getHex()
    faces.push({tri,kind,color})
  }
  return faces
}
const curbColors=[0xa6a297,0x878478,0xbdb9ae,0xc0bcae,0x97958c]
export const stones=[],marks=[],stripes=[]
// Capture the renderer's actual cell callbacks, including street filters.
for(const cell of site.cells.values())if(Math.hypot(cell.x-4,cell.z+394)<55){
  const b=new Batch()
  for(const draw of cell.work){
    const start=b.indices.length
    draw(b)
    const ink=[]
    for(const {tri,kind,color} of triangles(b,start)){
      if(!tri.some(([x,z])=>Math.hypot(x-3,z+393)<19))continue
      if(kind===STONE&&curbColors.includes(color))stones.push(tri)
      if(kind===stripe){
        stripes.push(tri)
        if(color===white)ink.push(tri)
      }
    }
    if(ink.length)marks.push(ink)
  }
}
export function synthetic([a,b]){
  const m=new Batch()
  paint(m,ground,a,b,.3905,white,.02)
  return triangles(m).map(t=>t.tri)
}
export function overlap(faces){
  let hidden=0,peak=0,stone=0
  for(const tri of faces)for(const curb of stones){
    if(norm(sub(tri[0],curb[0]))>6)continue
    const q=intersect(tri,curb)
    if(!area(q))continue
    stone+=area(q)
    const above=p=>height(curb,p)-height(tri,p)
    hidden+=area(clip(q,above))
    peak=Math.max(peak,...q.map(above))
  }
  return {hidden,peak,stone}
}

const sum=polys=>polys.reduce((s,p)=>s+area(p),0)
export const control=fits[0].walk
export const proposal=[at(-3.55,-1.65),at(-3.55,1.35)]
// Check a rectangular passenger vehicle with its front centred on the line.
// Keep the complete ladder, including gaps between stripes, reserved.
export function vehicle(s,walk=control,body=1,direction=forward){
  const lateral=right(direction)
  const at=(t,v)=>add(add(bend,direction,t),lateral,v+1.95)
  const lane=p=>dot(sub(p,bend),lateral)-1.95
  const station=p=>dot(sub(p,bend),direction)
  const w=widths[body],rear=s-2*lengths[body]
  const box=[at(s,-w),at(s,w),at(rear,w),at(rear,-w)]
  const inLane=clip(clip(walk,p=>lane(p)+w),p=>w-lane(p))
  const overlap=intersect(box,walk)
  return {area:area(overlap),advance:s-Math.min(...inLane.map(station)),
    occupied:overlap.length?Math.max(...overlap.map(station))-Math.min(...overlap.map(station)):0}
}
function distance(p,[a,b]){
  const v=sub(b,a)
  return norm(sub(p,add(a,v,Math.max(0,Math.min(1,dot(sub(p,a),v)/dot(v,v))))))
}
const edges=tris=>tris.flatMap(t=>t.map((p,i)=>[p,t[(i+1)%t.length]]))
function margin(faces,other){
  const a=edges(faces),b=edges(other)
  let min=Infinity
  for(const [p,q] of a)for(const [r,s] of b){
    if(norm(sub(p,r))>6)continue
    min=Math.min(min,distance(p,[r,s]),distance(r,[p,q]))
  }
  return min
}

const range=values=>[Math.min(...values),Math.max(...values)]
// Clip to every intersected half-metre cover cell, then split at the
// terrain grid diagonals. Linear height extrema occur at polygon vertices.
function surface(faces){
  const cover={},lifts=[]
  for(const t of faces){
    const [x0,x1]=range(t.map(p=>p[0])),[z0,z1]=range(t.map(p=>p[1]))
    for(let x=Math.floor(2*x0)/2;x<x1;x+=.5)for(let z=Math.floor(2*z0)/2;z<z1;z+=.5){
      const q=intersect(t,[[x,z],[x+.5,z],[x+.5,z+.5],[x,z+.5]])
      if(area(q)<1e-10)continue
      const cell=Math.floor(z/2+ground.half)*ground.width+Math.floor(x/2+ground.half)
      if(ground.fine?.[cell])throw Error('Recheck terrain subdivision at '+[x,z])
      const key=ground.surface(x+.25,z+.25)
      cover[key]=(cover[key]??0)+area(q)
      const cut=2*(Math.floor(x/2)+Math.floor(z/2)+1)
      for(const d of [-1,1])for(const p of clip(q,([u,v])=>d*(u+v-cut)))
        lifts.push(height(t,p)-ground.at(p[0],p[1]))
    }
  }
  return {cover,lift:range(lifts)}
}
export function measure(faces,walk=control){
  const points=faces.flat(),s=range(points.map(station)),v=range(points.map(lane))
  // Use the tangent at the stop and intersect its lane centre with the
  // centre of the stripe, allowing the stripe to be slightly skewed.
  const direction=s[0]>0?unit(sub(road,bend)):forward
  const across=p=>dot(sub(p,bend),right(direction))-1.95
  const offsets=range(points.map(across))
  const slices=faces.map(t=>clip(t,across)).flat().filter(p=>Math.abs(across(p))<1e-8)
  const [lo,hi]=range(slices.map(p=>dot(sub(p,bend),direction)))
  const stop=slices.length?(lo+hi)/2:(s[0]+s[1])/2
  const curb=overlap(faces)
  return {area:sum(faces),...curb,gutterGap:curb.stone?0:margin(faces,stones),...surface(faces),s,v,
    offsets,laneOffset:(offsets[0]+offsets[1])/2,walkGap:Math.min(...walk.map(station))-s[1],
    walkOverlap:sum(faces.map(t=>intersect(t,walk))),vehicle:vehicle(stop,walk,1,direction),setback:vehicle(stop-.59,walk,1,direction)}
}
export function check(bars,walk=control){
  if(bars.length!==1)return ['count']
  const m=measure(bars[0],walk),issues=[]
  if(m.hidden>1e-7||m.stone>1e-7)issues.push('curb')
  if(m.walkGap<=0||m.vehicle.area>0)issues.push('approach')
  if(m.offsets[0]<-1.95||m.offsets[1]>1.95||m.offsets[0]>-.965||m.offsets[1]<.965)issues.push('lane')
  if(m.lift[0]<=0||Math.abs((m.cover[5]??0)-m.area)>1e-7)issues.push('surface')
  return issues
}
export const westBars=marks.filter(group=>{
  const p=group.flat(),s=range(p.map(station)),v=range(p.map(lane))
  return s[0]>-9&&s[1]<8&&v[1]>-.5&&v[0]<.5&&s[1]-s[0]<1&&v[1]-v[0]>1.8
})
const walkPaint=stripes.filter(t=>area(intersect(t,control))>1e-7)
export const drawnWalkArea=sum(walkPaint.map(t=>intersect(t,control)))
export const drawnNearEdge=walkPaint.length?Math.min(...walkPaint.flat().map(station)):null
if(import.meta.main){
  console.log(JSON.stringify({fits,proposal,drawnWalkArea,drawnNearEdge,live:westBars.map(bar=>measure(bar)),
    original:measure(synthetic([[1.99,-393.37],[3.66,-390.21]])),
    nominal:measure(synthetic(fits[0].nominal)),registered:fits.map(f=>measure(synthetic(f.bar),f.walk)),
    candidate:fits.map(f=>measure(synthetic(proposal),f.walk))},null,2))
}
