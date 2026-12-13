// Spatial join of the City's storey register against OSM outlines, and roof
// colours from the spring orthophoto. Both source layers stay independently
// refreshable. No dependency on the already-generated game map.
// node tools/city-survey.mjs <raw campus.json> <building cache> <image cache> <survey.json> [flight]
import {readFileSync,writeFileSync} from 'node:fs'
import {bounds,inRing,midpoint,winding,Grid,clamp} from '../src/geo.ts'
import {buildings} from './city-source.mjs'
import {Atlas,frame} from './streets-source.mjs'
import {point,center} from './elevation.mjs'

export function footprintSources(file){
  const raw=JSON.parse(readFileSync(file)),nodes=new Map(),found=new Map()
  for(const e of raw.elements)if(e.type==='node')nodes.set(e.id,point(e.lon,e.lat))
  for(const e of raw.elements){
    if(e.type!=='way'||!e.tags?.building||found.has(e.id))continue
    const p=e.nodes.map(i=>nodes.get(i)).filter(Boolean)
    if(p.length<3||Math.abs(winding(p))<4)continue
    const [x,z]=midpoint(p)
    if(Math.hypot(x-center[0],z-center[1])>1420)continue
    found.set(e.id,{p,id:e.id,x,z,t:e.tags})
  }
  return [...found.values()]
}
export function matchStoreys(footprints,register){
  const lookup=new Grid(32),matched=new Map()
  for(const q of footprints)lookup.addBox(q,bounds(q.p))
  for(const {p,holes,t} of register){
    const storeys=Number(t.FIRE_STOREYS)||Number(t.FULL_STOREYS_MPAC)
    if(!storeys||storeys<1)continue
    const [x0,z0,x1,z1]=bounds(p),covered=new Map()
    let area=0
    for(let x=x0+.5;x<x1;x++)for(let z=z0+.5;z<z1;z++){
      if(!inRing(x,z,p)||holes.some(h=>inRing(x,z,h)))continue
      area++
      for(const q of lookup.at(x,z)||[])if(inRing(x,z,q.p))
        covered.set(q,(covered.get(q)||0)+1)
    }
    for(const [q,n] of covered){
      // A tower can occupy just a small part of a common podium.
      if(n<60||n<.66*area&&n<.69*Math.abs(winding(q.p)))continue
      const values=matched.get(q.id)||[]
      values.push({storeys,id:t.OBJECTID,area:n,p})
      matched.set(q.id,values)
    }
  }
  for(const v of matched.values())v.sort((a,b)=>b.storeys-a.storeys||b.area-a.area)
  return matched
}

export async function roofTone(atlas,p){
  const [x0,z0,x1,z1]=bounds(p),x=(x0+x1)*.5,z=(z0+z1)*.5
  if(Math.hypot(x-center[0],z-center[1])>1140)return 0
  const scale=2,{width,height,data}=await atlas.crop(x,z,x1-x0,z1-z0,0,scale)
  // Avoid the trees that overhang so many of the low roofs. Favour the
  // interior, keep neutral pixels, ignore deep shadow and specular glints.
  const samples=[],bins=new Float32Array(32)
  for(let i=0;i<width;i++)for(let j=0;j<height;j++){
    const pos=(j*width+i)*4,r=data[pos],g=data[pos+1],b=data[pos+2]
    const l=.24*r+.64*g+.12*b
    if(l<38||l>224||g>r*1.04+5||b>r*1.25+6||Math.max(r,g,b)-Math.min(r,g,b)>54)continue
    const u=x+(i+.5-width/2)/scale,v=z+(j+.5-height/2)/scale
    if(!inRing(u,v,p)||!inRing(u-1,v-1,p)||!inRing(u+1,v+1,p))continue
    const k=Math.floor(l/8)
    bins[k]++
    bins[k-1]+=.63
    bins[k+1]+=.63
    samples.push([k,r,g,b])
  }
  const mode=bins.indexOf(Math.max(...bins))
  let n=0,r=0,g=0,b=0
  for(const [k,a,d,c] of samples)if(Math.abs(k-mode)<=2){n++;r+=a;g+=d;b+=c}
  if(n<12)return 0
  const rounded=t=>clamp(Math.round(t/n/4)*4,44,208)
  return rounded(r)*65536+rounded(g)*256+rounded(b)
}
export async function survey(file,dir,images,out,flight=42){
  const records=footprintSources(file)
  const matches=matchStoreys(records,buildings(dir)),atlas=new Atlas(images,flight,4)
  const snapshot={}
  for(const q of records){
    const [x,z]=frame(q.x,q.z)(0,0)
    q.tile=Math.floor(x/3840)+20*Math.floor(z/3840)
  }
  let measured=0
  for(const {id,t,p} of records.sort((a,b)=>a.tile-b.tile)){
    if(['university','roof','bridge'].includes(t.building))continue
    const n=matches.get(id)?.[0].storeys||0
    const roof=await roofTone(atlas,p)
    if(roof)measured++
    if(n||roof)snapshot[id]=[n,roof]
  }
  const items=Object.entries(snapshot).map(([id,v])=>'  "'+id+'":'+JSON.stringify(v))
  writeFileSync(out,'{\n'+items.join(',\n')+'\n}\n')
  console.log({records:records.length,matched:matches.size,measured,flight})
}
if(import.meta.main){
  const [file,dir,images,out,flight]=process.argv.slice(2)
  if(!out)throw Error('Pass raw campus.json, the building and orthophoto directories and an output path')
  await survey(file,dir,images,out,Number(flight||42))
}
