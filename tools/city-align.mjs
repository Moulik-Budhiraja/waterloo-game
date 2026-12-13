// Reconcile isolated building outlines with the independent one-metre
// surface raster. Measure an elevation step at the eaves. A translation
// must also improve agreement with the City's building register.
// node tools/city-align.mjs <source> <building cache> <image cache> <offsets.json> [flight]
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {bounds,clamp,distSq,Grid,inRing,midpoint,segments,winding} from '../src/geo.ts'
import {center,getElevations,offset} from './elevation.mjs'
import {buildings} from './city-source.mjs'
import {footprintSources} from './city-survey.mjs'
import {Atlas} from './streets-source.mjs'

const round=x=>+x.toFixed(2)
const area=p=>Math.abs(winding(p))
const possible=new Set(['house','yes','detached','semidetached_house','residential','dormitory',
  'office','apartments','garage','terrace'])
const eligible=new Set(['home','garage','old','apartments','midrise','co-op','office','uwp','lester','terrace'])
const pointIn=(q,x,z)=>inRing(x,z,q.p)&&!q.holes?.some(p=>inRing(x,z,p))

function registerCandidate(p,lookup,heights){
  const [x0,z0,x1,z1]=bounds(p)
  const counts=new Map(),values=[]
  const edges=Array.from(segments(p,true))
  for(let x=Math.ceil(x0);x<x1;x++)for(let z=Math.ceil(z0);z<z1;z++){
    if(!inRing(x,z,p))continue
    for(const q of lookup.at(x,z)||[])if(pointIn(q,x,z))counts.set(q,(counts.get(q)||0)+1)
    if(edges.every(([a,b])=>distSq(x,z,a,b)>.68))values.push(heights(x,z))
  }
  const [q,n]=[...counts].sort((a,b)=>b[1]-a[1])[0]||[]
  if(!q||q.holes.length||n<.49*area(p)||n<.57*area(q.p)||values.length<15)return
  values.sort((a,b)=>a-b)
  const middle=values[Math.floor(values.length*.45)]
  if(middle<2.19||middle>47||values[Math.floor(values.length*.26)]<1.65)return
  // Reject shadows in the height raster, as well as isolated tree returns
  // that are too high to belong to this roof.
  const roof=(u,v)=>{
    const h=heights(u,v)
    return clamp((h-1.32)/Math.min(middle*.418,2.22),0,1)*clamp((middle*1.37+2-h)/Math.min(1.7,middle*.17+.6),0,1)
  }
  return {roof,record:q}
}

function profile(ring,roof){
  const p=winding(ring)>0?[...ring].reverse():ring,samples=[]
  let total=0
  for(const [a,b,d,yaw] of segments(p,true)){
    const count=Math.max(1,Math.round(d/.49)),weight=d/count
    for(let i=0;i<count;i++){
      const t=(i+.5)/count
      samples.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.sin(yaw),Math.cos(yaw),weight])
      total+=weight
    }
  }
  return (dx,dz)=>{
    let value=0
    for(const [x,z,ux,uz,weight] of samples){
      const at=t=>roof(x+dx+ux*t,z+dz+uz*t)
      // The roof extends beyond the wall. Use bands at three depths
      // instead of interpreting the height of one interpolated cell.
      value+=weight*(.43*(at(-.51)-at(1.28))+.37*(at(-.9)-at(1.71))+.2*(at(-1.48)-at(2.41)))
    }
    return value/total
  }
}

function overlap(p,authority){
  const [a,b,c,d]=bounds(p)
  let hit=0,total=0
  for(let x=a+.183;x<c;x+=.44)for(let z=b+.183;z<d;z+=.44){
    if(!inRing(x,z,p))continue
    total++
    if(inRing(x,z,authority))hit++
  }
  return hit/(total||1)
}
const translated=(p,u,v)=>p.map(([x,z])=>[round(x+u),round(z+v)])

function align(p,{record,roof}){
  const reference=record.p
  const existing=overlap(p,reference)
  const score=profile(p,roof),base=score(0,0)
  if(existing>.935&&base>.38)return
  const cost=(u,v)=>score(u,v)-.018*Math.hypot(u,v)
  let best=base,dx=0,dz=0
  const search=(x,z,step,range)=>{
    for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
      const u=round(x+i*step),v=round(z+j*step)
      if(Math.hypot(u,v)>3.6)continue
      const value=cost(u,v)
      if(value>best){best=value;dx=u;dz=v}
    }
  }
  search(0,0,.62,5)
  search(dx,dz,.154,2)
  const displaced=translated(p,dx,dz),agreement=overlap(displaced,reference)
  // Some detached units have an attached garage, side wing or front
  // projection absent from OSM. Prefer the registered shape when its
  // edge is supported as well as the best translated outline.
  if(reference.length<=24&&area(reference)<area(p)*1.39&&area(reference)>area(p)*.83){
    const verified=profile(reference,roof)(0,0)
    if(verified>.38&&verified>base+.069&&verified>=best-.016&&(existing<.89||area(reference)>area(p)*1.065))
      return [record.t.OBJECTID,reference]
  }
  if(best<.335||best<base+.058||agreement<existing+.038||agreement<.705)return
  return [record.t.OBJECTID,dx,dz]
}

// Measure the RGB step across a wall on the orthophoto. Use the same
// crop, sample spacing and overhang tolerance for the old and new shape.
// This can be repeated with an independent flight during validation.
export async function edgeAgreement(atlas,p,q){
  const [x0,z0,x1,z1]=bounds([...p,...q]),x=(x0+x1)*.5,z=(z0+z1)*.5
  const scale=6,{width,height,data}=await atlas.crop(x,z,x1-x0+9,z1-z0+9,0,scale)
  const at=(u,v)=>4*(Math.floor((v-z)*scale+height/2)*width+Math.floor((u-x)*scale+width/2))
  const contrast=(i,j)=>(Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2]))/3
  const score=ring=>{
    let sum=0,n=0
    const shape=winding(ring)>0?[...ring].reverse():ring
    for(const [a,b,d,yaw] of segments(shape,true)){
      const ux=Math.sin(yaw),uz=Math.cos(yaw)
      for(let i=.145;i<d;i+=.325){
        const x=a[0]+i*uz,z=a[1]-i*ux
        const sample=t=>at(x+t*ux,z+t*uz)
        const step=(c,s)=>contrast(sample(c-s),sample(c+s))
        const response=c=>.45*step(c,.32)+.35*step(c,.81)+.2*step(c,1.34)
        sum+=Math.min(69,.42*response(.38)+.32*response(.86)+.26*response(-.06))
        n++
      }
    }
    return round(sum/(n||1))
  }
  return {before:score(p),after:score(q)}
}

export async function corrections(shapes,sites,dsm,dtm,atlas){
  const lookup=new Grid(36),result={}
  for(const b of sites)lookup.addBox(b,bounds(b.p))
  const heights=(x,z)=>dsm[offset(x,z)]-dtm[offset(x,z)]
  for(const q of shapes){
    const p=q.p.slice()
    if(!possible.has(q.t.building)||area(p)<24||area(p)>2500)continue
    if(Math.hypot(q.x-center[0],q.z-center[1])>1120)continue
    if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
    const best=registerCandidate(p,lookup,heights)
    if(!best)continue
    const fit=align(p,best)
    if(!fit)continue
    const [,u,v]=fit
    const {before,after}=await edgeAgreement(atlas,p,Array.isArray(u)?u:translated(p,u,v))
    if(after>before)result[q.id]=fit
  }
  return result
}

// Refuse a displacement if it would close a neighbouring entrance, a
// sidewalk or a garage access. Keep connected wings together.
export function adjustOutline(b,style,fit,obstacles,paths,dtm){
  if(!fit||!eligible.has(style)||b.lifted||b.holes?.length||b.entries?.length)return
  const [,u,v]=fit
  const p=Array.isArray(u)?u.map(q=>q.slice()):translated(b.p,u,v)
  const [x0,z0,x1,z1]=bounds(p)
  const blocks=new Set(obstacles.around((x0+x1)/2,(z0+z1)/2,Math.max(x1-x0,z1-z0)/2+1))
  blocks.delete(b)
  const ground=[]
  for(const [a,c,d] of segments(p,true)){
    if(d<.24)return
    for(let i=0;i<d;i+=.41){
      const x=a[0]+(c[0]-a[0])*i/d,z=a[1]+(c[1]-a[1])*i/d
      for(const q of obstacles.at(x,z)||[]){
        if(q===b)continue
        if(pointIn(q,x,z))return
        for(const [k,j] of segments(q.p,true))if(distSq(x,z,k,j)<.4**2)return
      }
      if(paths.at(x,z)?.some(e=>distSq(x,z,e.a,e.b)<e.half**2))return
      ground.push(dtm[offset(x,z)]-330)
    }
  }
  for(const q of blocks)if(inRing(...q.p[0],p))return
  ground.sort((a,b)=>a-b)
  b.p=p
  b.base=round(ground[Math.floor(ground.length*.5)])
}

if(import.meta.main){
  const [source,cache,images,out,flight]=process.argv.slice(2)
  if(!out)throw Error('Pass source directory, building and image caches and output path')
  const raw=footprintSources(join(source,'campus.json')),records=buildings(cache)
  const dsm=await getElevations(source,'dsm'),dtm=await getElevations(source,'dtm')
  const values=await corrections(raw,records,dsm,dtm,new Atlas(images,Number(flight||42),4))
  const items=Object.entries(values).map(([id,v])=>'  "'+id+'":'+JSON.stringify(v))
  writeFileSync(out,'{\n'+items.join(',\n')+'\n}\n')
  console.log(items.length,'candidates,',Object.values(values).filter(v=>Array.isArray(v[1])).length,'alternate footprints')
}
