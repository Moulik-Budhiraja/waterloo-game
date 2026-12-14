// Independent terminal checks. Run with node tools/stations-photos.mjs
// [directory from tools/streets-source.mjs]. The optional raster check
// reads the three flights with the clearest views of the boarding bands.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {platforms} from '../src/rail-line.ts'
import {station} from '../src/stations.ts'
import {Batch,STEEL} from '../src/mesh.ts'
import {cars} from '../src/light-rail.ts'
import {Atlas} from './streets-source.mjs'
import {ionStations} from './survey/photos/stations.mjs'
import {align,refine} from './survey/bundle.mjs'
import {archive} from './survey/registration-3d.mjs'
import {project} from './survey/pose.mjs'

// The four outside corners of the display frame in sensor coordinates,
// upper then lower corner for each end. The final view on each walk is
// reserved. No display observations enter the camera solve.
const marks=[
  [
    [149699,[665,258],[665,280],[757,256],[757,278]],
    [151701,[663,229],[663,255],[779,226],[779,251]],
    [153703,[640,184],[640,219],[792,180],[792,215]],
    [155705,[624,122],[624,169],[829,113],[829,161]]
  ],[
    [922500,[623,254],[623,270],[687,254],[687,270]],
    [927000,[662,211],[662,236],[765,208],[765,234]],
    [934500,[663,154],[663,192],[825,146],[825,185]]
  ]
]
const round=x=>+x.toFixed(3)
const rms=r=>round(Math.sqrt(r.reduce((n,[x,y])=>n+x*x+y*y,0)/r.length))
function housing(s,i){
  const mesh=new Batch(),signs={poster:{sign(){}}}
  station(null,signs,s,mesh)
  const {u,v,h}=s.displays[i],{width,height,depth}=s.screen
  const side=i?1:-1
  return Array.from({length:4},(_,j)=>{
    const x=u+side*depth/2,y=s.deck(u)+h+(j%2?-1:1)*height/2,z=v+side*(j<2?1:-1)*width/2
    const [a,b]=s.world(x,z)
    const p=mesh.positions
    for(let k=0;k<mesh.kinds.length;k++)if(mesh.kinds[k]===STEEL){
      if(Math.abs(p[k*3]-a)+Math.abs(p[k*3+1]-y)+Math.abs(p[k*3+2]-b)<.001)return [x,y,z]
    }
    throw Error('Missing rendered housing corner at '+[a,y,b])
  })
}
export function checkDisplays(){
  const rigs=JSON.parse(readFileSync(archive))
  const cams=ionStations.map(r=>align(rigs[r.tag],r).poses)
  const rendered=platforms.map(housing)
  const errors=(dims,held=false)=>marks.flatMap((observations,i)=>{
    const s=platforms[i],sign=i?1:-1
    const [a,b,h,z,width,height]=dims??[],u=s.wall+(i?b:a)
    return (held?observations.slice(-1):observations.slice(0,-1)).flatMap(([t,...pairs])=>
      pairs.map(([x,y],k)=>{
        const world=dims?[u+sign*.0835,s.deck(u)+h+(k%2?-1:1)*height*.5,
          sign*(z+(k<2?1:-1)*width*.5)]:rendered[i][k]
        const [px,py]=project(cams[i][t],world)
        return [px-x,py-y]
      }))
  })
  const fit=refine([5.1,13.1,2.6,1.17,1.25,.32],v=>errors(v))
  return {fit:fit.map(round),rms:rms(errors()),heldRms:rms(errors(null,true))}
}

// Locate the dark sections between yellow warning tiles, without using
// the train geometry to select candidates. A train can eclipse an entire
// side of the island in any single pass.
export async function checkBands(dir){
  const results=[]
  for(const [index,layer,side] of [[0,42,1],[0,43,-1],[0,44,1],[1,42,1],[1,44,1]]){
    const s=platforms[index],scale=18
    const {ctx,width}=await new Atlas(dir,layer).crop(s.cx,s.cz,84,6,s.theta,scale)
    const data=ctx.getImageData(0,(3+side*1.956)*scale-3,width,6).data
    const yellow=[]
    for(let x=0;x<width;x++){
      let tone=0
      for(let y=0;y<6;y++){
        const j=4*(y*width+x)
        tone+=data[j]-data[j+2]
      }
      yellow.push(tone/6>29)
    }
    const bands=[]
    for(let e=0;e<width;){
      const q=e++
      while(e<width&&yellow[e]===yellow[q])e++
      const u=(e+q)*.5/scale-42,d=(e-q)/scale
      if(!yellow[q]&&d>.82&&d<2.48&&Math.abs(u)<s.half-4)bands.push(u)
    }
    if(bands.length!==4)throw Error('Unexpected band count at '+[s.name,layer,side,bands.length])
    const errors=cars.filter(c=>c.gap).map((c,j)=>s.stop+c.offset+c.door-bands[j])
    results.push({station:s.name,layer,side,bands:bands.map(round),error:errors.map(round)})
  }
  return results
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const result=checkDisplays()
  console.log('Display cases',result)
  if(result.rms>4.5||result.heldRms>7)throw Error('Departure board error')
  if(process.argv[2]){
    const bands=await checkBands(process.argv[2])
    console.table(bands)
    if(bands.some(r=>r.error.some(e=>Math.abs(e)>.27)))throw Error('Door alignment error')
  }
}
