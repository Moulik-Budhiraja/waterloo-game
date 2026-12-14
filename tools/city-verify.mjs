// Cross-check against the building register, national surface raster and
// another flight's colours and cast shadows. No rendered screenshots or
// per-observation pass/fail lists are needed to regenerate these results.
// node tools/city-verify.mjs <source> <building cache> <image cache> <built campus.json> <report.json> [flight ...]
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {insideWorld,bounds,inRing,midpoint,Grid,segments,winding,distSq} from '../src/geo.ts'
import {galleryTop} from './city-gallery-verify.mjs'
import {galleryPublic} from '../src/city-gallery-plan.ts'
import {roofLift} from '../src/city-roofs.ts'
import {revLanternCut,revPublic,revRoof,revLocal} from '../src/city-rev-plan.ts'
import {mkvCanopies,mkvCentre,mkvLocal} from '../src/city-mkv-plan.ts'
import {getElevations} from './elevation.mjs'
import {sampleRoof} from './city-roofs.mjs'
import {buildings} from './city-source.mjs'
import {footprintSources,matchStoreys,roofTone} from './city-survey.mjs'
import {Atlas,frame} from './streets-source.mjs'
import {shadowCheck} from './city-shadows.mjs'
import {edgeAgreement} from './city-align.mjs'
import offsets from './city-offsets.json' with {type:'json'}

const avg=a=>a.reduce((sum,n)=>sum+n,0)/(a.length||1)
const round=n=>+n.toFixed(3)
const q=(v,p)=>v[Math.floor(v.length*p)]??0
const sorted=a=>a.sort((x,y)=>x-y)
const details=v=>({count:v.length,median:round(q(sorted(v),.5)),p90:round(q(v,.9)),mean:round(avg(v))})
const nearby=b=>insideWorld(...midpoint(b.p))
const contains=(b,x,z)=>inRing(x,z,b.p)&&!b.holes?.some(q=>inRing(x,z,q))

export function atPoint(b,x,z){
  if(galleryPublic(b)){
    const y=galleryTop(b,x,z)
    return [Number.isFinite(y)?y-b.base:b.h,b.levels]
  }
  if(revPublic(b)){
    const p=revLocal(x,z)
    if(inRing(...p,revRoof.lantern.p)&&!inRing(...p,revLanternCut))return [revRoof.lantern.y-b.base,2]
    for(const {y,p:ring} of [revRoof.chiller,revRoof.office,revRoof.hall,revRoof.kitchen]){
      if(inRing(...p,ring))return [y-b.base,y>10?2:1]
    }
    return [(p[1]>33.999?revRoof.porch:revRoof.service).y-b.base,1]
  }
  if(b.id===mkvCentre&&b.visit){
    const roof=mkvCanopies.find(q=>inRing(...mkvLocal(x,z),q.p))
    if(roof)return [roof.y-b.base,1]
  }
  const c=b.city
  if(!c)return [b.h,b.levels]
  if(c.wing&&inRing(x,z,c.wing.p)){
    const {form,h,levels}=c.wing
    return [form?h-form.rise+roofLift(x,z,form):h,levels]
  }
  if(c.form)return [b.h-c.form.rise+roofLift(x,z,c.form),b.levels]
  if(!c.podium)return [b.h,b.levels]
  let [levels,h]=c.podium
  for(const part of c.parts)if(inRing(x,z,part.p)){
    h=Math.max(h,part.h)
    levels+=part.levels
  }
  return [h,levels]
}
function registration(register,blocks,all=false){
  const grid=new Grid(28)
  for(const b of blocks)grid.addBox(b,bounds(b.p),2)
  const pairs=new Map(),notes=[]
  let cells=0,hits=0,near=0,sites=0,matched=0
  for(const {p,holes,t} of register){
    if(!insideWorld(...midpoint(p))||Math.abs(winding(p))<40)continue
    const [x0,z0,x1,z1]=bounds(p)
    let count=0
    const covered=new Map(),samples=[]
    for(let x=x0+.41;x<x1;x+=.8)for(let z=z0+.41;z<z1;z+=.8){
      if(!contains({p,holes},x,z))continue
      count++
      const options=grid.at(x,z)||[]
      const b=options.find(item=>contains(item,x,z))
      if(b)covered.set(b,(covered.get(b)||0)+1)
      samples.push({x,z,b})
    }
    const [b,n]=[...covered].sort((a,b)=>b[1]-a[1])[0]||[]
    const occupied=all?[...covered.values()].reduce((sum,v)=>sum+v,0):n
    if(!b||occupied<.38*count){
      if(!all)continue
      const [x,z]=midpoint(p)
      notes.push({id:t.OBJECTID,x:Math.round(x),z:Math.round(z),area:Math.round(.64*count),name:t.BLDG_NAME})
    }else matched++
    const floors=[]
    for(const {x,z,b:hit} of samples){
      if(hit){
        if(!all)floors.push(atPoint(hit,x,z)[1])
        hits++;near++
      }else if(grid.at(x,z)?.some(q=>Array.from(segments(q.p,true)).some(([a,c])=>distSq(x,z,a,c)<=4)))near++
    }
    sites++;cells+=count
    if(all)continue
    const actual=Number(t.FIRE_STOREYS)||Number(t.FULL_STOREYS_MPAC)
    if(!actual)continue
    const predicted=q(sorted(floors),.84)
    const row={id:t.OBJECTID,osm:b.id,actual,predicted}
    pairs.set(t.OBJECTID,row)
    if(Math.abs(actual-predicted)>1)notes.push(row)
  }
  if(all)return {sites,matched,areaMetresSquared:Math.round(cells*.64),overlap:round(hits/cells),within2m:round(near/cells),
    unmatched:notes}
  const rows=[...pairs.values()]
  return {sites,areaMetresSquared:Math.round(cells*.64),overlap:round(hits/cells),within2m:round(near/cells),storeyPairs:rows.length,
    withinOneStorey:rows.filter(q=>Math.abs(q.actual-q.predicted)<=1).length,disagreements:notes}
}
async function outlineReport(atlas,city,sourceById){
  const samples=[]
  for(const b of city){
    const entry=offsets[b.id],source=sourceById.get(b.id)
    if(!entry||!source||!nearby(b))continue
    const [,dx,dz]=entry
    const first=Array.isArray(dx)?dx[0]:[source.p[0][0]+dx,source.p[0][1]+dz]
    if(!b.p.some(([u,v])=>Math.hypot(u-first[0],v-first[1])<.019))continue
    const sourceRing=source.p.slice()
    if(sourceRing[0].every((v,i)=>v===sourceRing.at(-1)[i]))sourceRing.pop()
    const {before,after}=await edgeAgreement(atlas,sourceRing,b.p)
    samples.push({id:b.id,before,after})
  }
  return {count:samples.length,before:round(avg(samples.map(q=>q.before))),after:round(avg(samples.map(q=>q.after))),
    improved:samples.filter(q=>q.after>q.before).length,samples}
}
function elevationReport(blocks,dsm){
  const all=[],stable=[],field=[],disagreements=[]
  for(const b of blocks){
    if(!nearby(b)||b.lifted)continue
    const samples=sampleRoof(b,dsm)
    if(samples.length<16)continue
    const gaps=samples.map(({x,z,h})=>Math.abs(atPoint(b,x,z)[0]-h))
    const median=q(sorted(gaps),.5)
    all.push(median)
    // Independently select surfaces that are consistently above ground
    // and have little vertical spread. Keep the full set as a separate
    // diagnostic, including trees and buildings built after the LiDAR.
    if(q(samples,.15).h>=2.32&&q(samples,.8).h-q(samples,.2).h<2.18){
      stable.push(median)
      field.push(...gaps)
      if(median>2.5)disagreements.push({id:b.id,model:b.h,medianDSM:round(q(samples,.5).h)})
    }
  }
  return {allBuildings:details(all),stableBuildings:details(stable),stableMetreSamples:details(field),disagreements}
}
const colorError=(a,b)=>avg([0,8,16].map(n=>Math.abs(((a>>n)&255)-((b>>n)&255))))
async function palette(atlas,blocks){
  const samples=[]
  const key=p=>{
    const [u,v]=frame(...midpoint(p))(0,0)
    return Math.floor(u/3840)+Math.floor(v/3840)*12
  }
  const sites=blocks.filter(b=>nearby(b)).map(b=>[b,key(b.p)]).sort((a,b)=>a[1]-b[1])
  for(const [b] of sites){
    const observed=await roofTone(atlas,b.p)
    if(observed)samples.push({observed,model:b.city.roof})
  }
  const delta=details(samples.map(q=>colorError(q.observed,q.model)))
  const shift=details(samples.map((q,i)=>colorError(q.observed,samples[(i+191)%samples.length].model)))
  const fixed=details(samples.map(q=>colorError(q.observed,0x817f77)))
  return {rgbError:delta,rotatedLabels:shift,uniformGrey:fixed}
}

export async function verify(source,registry,images,file,flights){
  const data=JSON.parse(readFileSync(file)),city=data.blocks.filter(b=>b.city)
  const register=buildings(registry),dsm=await getElevations(source,'dsm')
  const raw=footprintSources(join(source,'campus.json')),matched=matchStoreys(raw,register)
  const stats={
    cityShells:city.length,inRadius:city.filter(q=>nearby(q)).length,
    suppliedStoreys:city.filter(b=>matched.has(b.id)).length,
    registration:registration(register,city),roofMetres:elevationReport(city,dsm),
    allRegisteredOutlines:registration(register,data.blocks,true),flights:{}
  }
  for(const layer of flights){
    const atlas=new Atlas(images,layer,5)
    const tones=await palette(atlas,city)
    const shadows=await shadowCheck(atlas,data.blocks)
    const outlines=await outlineReport(atlas,city,new Map(raw.map(q=>[q.id,q])))
    stats.flights[layer]={tones,shadows,outlines}
    atlas.cache.clear()
  }
  return stats
}
if(import.meta.main){
  const [source,registry,images,file,out,...dates]=process.argv.slice(2)
  if(!out)throw Error('Expected source, register cache, image cache, built campus.json and output file')
  const stats=await verify(source,registry,images,file,dates.length?dates.map(Number):[44])
  writeFileSync(out,JSON.stringify(stats,null,2)+'\n')
  console.log(JSON.stringify(stats,(k,v)=>['result','samples','unmatched','disagreements'].includes(k)?v.length:v,2))
}
