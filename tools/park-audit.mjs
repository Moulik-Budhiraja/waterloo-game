// Offline regression samples are extracted from the orthophoto, without
// using game polygons to choose the surface. Use --live to independently
// resample the current public imagery and municipal recreational paths.
// --snapshot emits just the newly measured sample grid for review.
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {Ground} from '../src/height.ts'
import {distSq,inRing,local,midpoint,segments} from '../src/geo.ts'
import {observations} from './park-control.mjs'

const service='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer'
const city='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Trails_and_Pathways/FeatureServer/0/query'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const metres=(x,z)=>utm.forward([-80.542+x/80920,43.47-z/111110])
const world=([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]
const cells=[[606,423],[607,352],[752,131],[795,65]]
const download=async url=>{
  const result=await fetch(url,{signal:AbortSignal.timeout(30000)})
  if(!result.ok)throw Error('Reference data '+result.status+' '+result.statusText)
  return result
}
export async function observe(){
  const info=await (await download(service+'?f=json')).json()
  const layer=info.layers.find(l=>l.name.includes('10cm Imagery'))
  if(!layer)throw Error('Missing regional orthophoto')
  const result=[]
  for(const [x,z] of cells){
    const [e,n]=metres(x+16.5,z+22.5)
    const size=640
    const query=new URLSearchParams({bbox:[e-32,n-32,e+32,n+32].join(','),bboxSR:'26917',imageSR:'26917',size:size+','+size,layers:'show:'+layer.id,format:'jpg',f:'image'})
    const photo=await download(service+'/export?'+query)
    const image=await loadImage(Buffer.from(await photo.arrayBuffer()))
    const g=createCanvas(size,size).getContext('2d')
    g.drawImage(image,0,0)
    const rgb=g.getImageData(0,0,size,size).data
    const rows=[]
    for(let j=0;j<16;j++){
      let row=''
      for(let i=0;i<12;i++){
        const [u,v]=metres(x+3*i,z+3*j)
        const px=Math.round(size/2+(u-e)*10),py=Math.round(size/2-(v-n)*10)
        // Average a 90 cm square. Leave locations with inconclusive
        // colour (shadows, bare patches, worn grass) unclassified.
        let r=0,a=0,b=0
        for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++){
          const k=4*(px+dx+(py+dz)*size)
          r+=rgb[k];a+=rgb[k+1];b+=rgb[k+2]
        }
        r/=81;a/=81;b/=81
        row+=a>42&&a-r>2&&a-b>8?'g':r>149&&r-a>4&&a-b>5&&r-a<33?'d':'.'
      }
      rows.push(row)
    }
    result.push({x,z,rows})
  }
  return {imagery:layer.name,grids:result}
}
export function compare(ground,grids=observations.grids){
  return grids.map(({x,z,rows},i)=>{
    let grass=0,dirt=0
    const misses=[]
    for(const [j,row] of rows.entries())for(const [k,t] of [...row].entries()){
      if(t==='.')continue
      const u=x+3*k,v=z+3*j
      if(t==='g')grass++;else dirt++
      if(ground.surface(u,v)!==(t==='g'?7:2))misses.push([u,v])
    }
    return {diamond:i+1,grass,dirt,count:grass+dirt,correct:grass+dirt-misses.length,misses}
  })
}

export async function compareTrails(campus){
  const url=city+'?'+new URLSearchParams({where:"LIFECYCLESTATUS='Active'",f:'json',outFields:'OBJECTID,TRAIL_NAME',outSR:4326,
    geometry:'-80.543,43.462,-80.527,43.471',geometryType:'esriGeometryEnvelope',inSR:4326})
  const source=await (await download(url)).json()
  if(!source.features||source.exceededTransferLimit)throw Error('Incomplete public trail survey')
  const park=campus.areas.find(a=>a.name==='Waterloo Park').p
  const inside=([x,z])=>inRing(x,z,park)&&Math.hypot(x+21.24,z-30.51)<=999
  const pieces=campus.streets.filter(s=>['foot','bike','steps'].includes(s.type)&&!s.sky&&s.p.some(p=>p[0]>50))
    .flatMap(s=>[...segments(s.p)].map(([a,b])=>({a,b,pad:s.w*.5})))
  let trails=0,metres=0,hits=0
  const gaps=[]
  for(const feature of source.features)for(const path of feature.geometry.paths){
    const p=path.map(world)
    if(!inside(midpoint(p)))continue
    trails++
    let misses=0
    for(const [a,,l,yaw] of segments(p))for(let i=0;i<Math.ceil(l);i++){
      const q=local(...a,yaw,l*(i+.5)/Math.ceil(l),0)
      if(!inside(q))continue
      const weight=l/Math.ceil(l)
      metres+=weight
      if(pieces.some(r=>distSq(...q,r.a,r.b)<(r.pad+2)**2))hits+=weight
      else misses+=weight
    }
    if(misses>4)gaps.push([feature.attributes.OBJECTID,Math.round(misses)])
  }
  return {trails,metres:Math.round(metres),matched:Math.round(hits),unmatchedByPath:gaps.sort((a,b)=>b[1]-a[1])}
}
if(import.meta.main){
  const live=process.argv.includes('--live')||process.argv.includes('--snapshot')
  const data=live?await observe():observations
  if(process.argv.includes('--snapshot'))console.log(JSON.stringify(data))
  else{
    const read=name=>readFileSync(new URL('../public/assets/'+name,import.meta.url))
    const ground=new Ground(read('ground.bin').buffer,read('cover.bin').buffer)
    const fields=compare(ground,data.grids)
    console.log(data.imagery)
    console.table(fields.map(({misses,...f})=>({...f,matched:(100*f.correct/f.count).toFixed(1)+'%'})))
    if(fields.some(f=>f.count<120||f.correct<.94*f.count))process.exitCode=1
    if(live)console.log(await compareTrails(JSON.parse(read('campus.json'))))
  }
}
