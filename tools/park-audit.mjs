// Offline regression samples are extracted from the orthophoto, without
// using game polygons to choose the surface. Use --live to independently
// resample the current public imagery and municipal recreational paths.
// --snapshot emits just the newly measured sample grid for review.
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {Ground} from '../src/height.ts'
import {distSq,inRing,local,midpoint,segments} from '../src/geo.ts'
import {meadowTables,parkLocators,westGate} from '../src/park-plan.ts'
import {juniorCorners,markers,observations} from './park-control.mjs'

const service='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer'
const cityParkMap='https://www.google.com/maps/d/kml?mid=1syMCp5hY21JmPpGRrCQK4HfJWwrpmPQ&forcekml=1'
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

// The spring orthophoto shows goal frames stacked beside the west lawn.
// In the summer archive the four touchlines and both pairs of goal lines
// can be measured as bright narrow ridges in a rectified 100 m square.
export async function juniorSurvey(){
  const archive=service.replace('_Current','_Archive')
  const layer=(await (await download(archive+'?f=json')).json()).layers.find(l=>l.id===43)
  if(!layer?.name.includes('2025'))throw Error('Missing summer imagery')
  const [e,n]=metres(255,500),size=1000
  const query=new URLSearchParams({bbox:[e-50,n-50,e+50,n+50].join(','),bboxSR:'26917',imageSR:'26917',
    size:size+','+size,layers:'show:'+layer.id,format:'jpg',f:'image'})
  const source=await download(archive+'/export?'+query)
  const img=await loadImage(Buffer.from(await source.arrayBuffer()))
  const g=createCanvas(size,size).getContext('2d')
  g.drawImage(img,0,0)
  const rgba=g.getImageData(0,0,size,size).data
  const azimuth=.427
  const at=(x,z)=>local(255,500,azimuth,x,z)
  const [ax,az]=metres(...at(20,0)),[bx,bz]=metres(...at(0,20))
  const brightness=(x,z)=>{
    const px=Math.floor(500+((ax-e)*x+(bx-e)*z)*.5)
    const py=Math.floor(500-((az-n)*x+(bz-n)*z)*.5)
    const i=(px+py*size)*4
    return (rgba[i]+rgba[i+1]+rgba[i+2])/3
  }
  function stripe(x,z,length,along){
    const lum=(u,v)=>along?brightness(x+u,z+v):brightness(x+v,z+u)
    let contrast=-Infinity,offset=0
    for(let i=-30;i<=30;i++){
      const v=i*.05
      let sum=0
      for(let j=-90;j<=90;j++){
        const u=j*length/180
        sum+=lum(u,v)-(lum(u,v-.37)+lum(u,v+.37))*.5
      }
      if(sum/181>contrast){contrast=sum/181;offset=v}
    }
    if(contrast<10)throw Error('Missing stripe near '+[x,z]+', contrast '+contrast)
    return (along?z:x)+offset
  }
  return [-20,18].map(z=>{
    const l=stripe(-21,z,26,false),r=stripe(24,z,26,false)
    const t=stripe(1,z-15,41,true),b=stripe(1,z+15,41,true)
    return [[l,t],[r,t],[r,b],[l,b]].map(q=>at(...q).map(x=>+x.toFixed(2)))
  })
}
export function juniorError(campus,corners=juniorCorners){
  return corners.map((p,i)=>{
    const field=campus.areas.find(a=>a.type==='pitch'&&a.sport==='soccer'&&a.name==='Soccer Field '+(i+1))
    if(!field||field.p.length!==4)return Infinity
    return Math.max(...p.map(([u,v])=>Math.min(...field.p.map(([x,z])=>Math.hypot(x-u,z-v)))))
  })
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

// Cross-check the visitor map independently of the sports survey. Google
// My Maps exports the City of Waterloo's markers as a KML document.
export async function visitMap(){
  const kml=await (await download(cityParkMap)).text()
  const points=new Map()
  for(const match of kml.matchAll(/<Placemark>([\s\S]*?)<\/Placemark>/g)){
    const body=match[1]
    const name=body.match(/<name>([^<]+)<\/name>/)?.[1]
    const coords=body.match(/<coordinates>([\s\S]*?)<\/coordinates>/)?.[1]
    if(!name||!coords)continue
    const p=coords.trim().split(/\s+/).map(c=>world(c.split(',').map(Number)))
    const average=i=>p.reduce((s,q)=>s+q[i],0)/p.length
    points.set(name,[average(0),average(1)])
  }
  return points
}
export function compareMarkers(campus,live){
  const sites={tables:meadowTables,locators:parkLocators,gate:westGate}
  const failures=[]
  let exact=0,matched=0
  for(const [label,u,v,feature,max=.5] of markers){
    const [x,z]=live?live.get(label)||[]:[u,v]
    if(x===undefined){failures.push([label,'missing visitor map marker']);continue}
    const targets=sites[feature]
    const nearby=feature!=='parking'?
      [...campus.areas,...campus.blocks].filter(q=>q.name===feature||q.id===feature):
      campus.areas.filter(q=>q.type==='parking')
    const dist=targets?Math.min(...targets.map(([a,b])=>Math.hypot(a-x,b-z))):
      Math.min(...nearby.map(q=>inRing(x,z,q.p)?0:
        Math.min(...[...segments(q.p,true)].map(([a,b])=>Math.sqrt(distSq(x,z,a,b))))))
    if(dist<=.5)exact++
    if(dist<=max)matched++
    else failures.push([label,feature,+dist.toFixed(2),max])
  }
  return {count:markers.length,exact,matched,failures}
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
  if(process.argv.includes('--snapshot'))console.log(JSON.stringify({...data,juniorCorners:await juniorSurvey()}))
  else{
    const read=name=>readFileSync(new URL('../public/assets/'+name,import.meta.url))
    const ground=new Ground(read('ground.bin').buffer,read('cover.bin').buffer)
    const fields=compare(ground,data.grids)
    console.log(data.imagery)
    console.table(fields.map(({misses,...f})=>({...f,matched:(100*f.correct/f.count).toFixed(1)+'%'})))
    if(fields.some(f=>f.count<120||f.correct<.94*f.count))process.exitCode=1
    const campus=JSON.parse(read('campus.json'))
    const residuals=juniorError(campus,live?await juniorSurvey():undefined)
    console.log('Greatest junior pitch corner errors in metres',residuals.map(n=>n.toFixed(3)))
    if(residuals.some(n=>n>.3))process.exitCode=1
    const pins=compareMarkers(campus,live?await visitMap():undefined)
    console.log('Visitor map',pins)
    if(pins.failures.length)process.exitCode=1
    if(live)console.log(await compareTrails(campus))
  }
}
