// Run with --live to extract roof centres and riser marker bands from
// the public 10 cm orthophoto. The oblique view is from BEGA's Waterloo
// Park photo, measured after scaling the complete image to 1200 × 800.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {fitPose,ray} from './survey/pose.mjs'
import {beach,fountain,lowerFlights,lowerPool,lot,parkingFlight,plaza,quay,terrace,upperFlights,upperPool} from '../src/park-lake-plan.ts'
import {visitor,visitorGable,visitorOpening,visitorRoof,visitorY} from '../src/park-lake-plan.ts'
import {parasols} from '../src/park-beaches.ts'
import {gazebo,gazeboHeight,gazeboY,gazeboYaw,gazeboEave,pavilion,
  trailY,trailYaw,trailHeight,trailHalf} from '../src/park-pavilion-plan.ts'

export const photo='https://images.ctfassets.net/w2xcep4i3dcd/1IJ5gtozt4XmrvuBTGzlpd/385c2c0e6151aced049b0739a57174e0/Waterloo-Park_Kanada_HERO.jpg'
export const stationPhoto='https://excavatorscoop.carrd.co/assets/images/image13.jpg?v=704e702b'
const service='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Current/MapServer'
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const metres=(u,v)=>{
  const [x,z]=fountain(u,v)
  return utm.forward([-80.542+x/80920,43.47-z/111110])
}

const tactile=[
  [692,54,732,63],[641,135,688,144],[622,165,670,175],[603,198,652,209],
  [506,287,621,316],[482,326,596,358],[457,367,574,399]
]
const roofs=[[67,266],[92,301],[108,343],[157,375],[176,414],[228,440],[281,474],
  [572,555],[642,559],[740,568],[895,587],[997,617]]
const stairs=[...parkingFlight,...upperFlights,...lowerFlights].map(v=>v-.38)
function point([u,v],h,[a,b]){
  const [x,z]=fountain(u,v)
  return [x,h,z,a,b]
}

export function lakeReference(){
  // The only two beach controls are on opposite banks of the cascade.
  // Every other canopy is held out, including one beyond each control.
  const poles=parasols.map((q,i)=>point(q,beach+2.173,roofs[i]))
  const markers=stairs.flatMap((v,i)=>{
    const w=i===0?2.48:i<4?2.509:5.52
    const y=i===0?lot:i<4?terrace-.6*(i-1):plaza-.6*(i-4)
    return [point([.17-w,v],y,tactile[i]),point([.17+w,v],y,tactile[i].slice(2))]
  })
  const points=[...markers,point(upperPool,plaza+.471,[593,255]),point(lowerPool,quay+.471,[400,560]),
    point([-50.934,-2.761],quay+2.59,[130,119]),point([-53.998,.946],quay+2.59,[81,128]),
    point([-47.182,6.567],quay+2.59,[102,174]),point([-44.113,2.851],quay+2.59,[156,163]),
    poles[1],poles[10]]
  return {width:1200,height:800,points,heldOut:poles.filter((_,i)=>i!==1&&i!==10)}
}
export function lakeCheck(){
  const controls=lakeReference(),pose=fitPose(controls)
  const misses=controls.heldOut.map(([x,y,z,u,v])=>{
    const [a,b,c]=ray(pose,[u,v])
    const d=(y-pose.eye[1])/b
    return Math.hypot(pose.eye[0]+d*a-x,pose.eye[2]+d*c-z)
  })
  return {pose,misses}
}

// Excavator Arts Collective, photographed from the south lawn. Use the
// surveyed roof, eave intersections and door sill to recover the eye point.
// Do not include either casement, the transom centres or the door head in
// the solve. These remain independent tests of the facade dimensions.
export function stationReference(){
  const {u,w,d,eave:h,rise}=visitorRoof
  const {west:x,front:z,door,westWindow:a,southWindow:b,h:height}=visitorOpening
  const {u:g,w:span,eave:edge,front:v,rise:pitch}=visitorGable
  const point=(u,y,v,a,b)=>{
    const [x,z]=visitor(u,v)
    return [x,y+visitorY,z,a,b]
  }
  return {width:980,height:628,points:[
    point(u-w/2,h,d/2,746,214),point(u-(w-d)/2,h+rise,0,636,99),
    point(u-w/2,h,-.0315,533,231),point(x,0,door,505,395),point(x,3.17,z,712,222),
    point(g-span/2,edge,v,851,249),point(g,edge+pitch,v,874,181),point(g+span/2,edge,v,896,258),
    point(u+w/2,h,d/2,978,284),point(u+(w-d)/2,h+rise,0,803,178)
  ],heldOut:[
    point(x,1.2785,a,632,329),point(b,1.2785,z,745,324),
    point(x,2.56,a,633,264),point(b,2.56,z,745,266),point(x,height,door,505,293)
  ]}
}

const round=x=>Math.round(x*1000)/1000
const download=async url=>{
  const result=await fetch(url,{signal:AbortSignal.timeout(40000)})
  if(!result.ok)throw Error('Error '+result.status+' downloading '+url)
  return result
}
export async function checkOrtho(){
  const {layers}=await (await download(service+'?f=json')).json()
  const layer=layers.find(l=>l.name.includes('10cm Imagery'))
  if(!layer)throw Error('No 10 cm orthophoto in the regional service')
  const [e,n]=metres(0,0)
  const size=1600,span=size/20
  const query=new URLSearchParams({bbox:[e-span,n-span,e+span,n+span].join(','),bboxSR:'26917',imageSR:'26917',size:size+','+size,layers:'show:'+layer.id,format:'jpg',f:'image'})
  const response=await download(service+'/export?'+query)
  const im=await loadImage(Buffer.from(await response.arrayBuffer()))
  if(im.width!==size||im.height!==size)throw Error('Unexpected survey resolution')
  const g=createCanvas(size,size).getContext('2d')
  g.drawImage(im,0,0)
  const rgb=g.getImageData(0,0,size,size).data
  const pixel=(u,v)=>{
    const [x,z]=metres(u,v)
    return 4*(Math.floor(size*.5+(x-e)*10)+size*Math.floor(size*.5+(n-z)*10))
  }

  // Flood-fill the whole beach strip in local coordinates. Restrict the
  // connected components by colour and area, independently of game props.
  const width=1024,height=245
  const mask=new Uint8Array(width*height),roofs=[]
  const u=i=>(i%width+.5)*.1-51.2,v=i=>(Math.floor(i/width)+.5)*.1+15
  for(let i=0;i<mask.length;i++){
    const k=pixel(u(i),v(i))
    if(rgb[k+2]-rgb[k]>23&&rgb[k+2]-rgb[k+1]>9&&rgb[k+1]>94)mask[i]=1
  }
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue
    mask[i]=0
    let a=0,b=0,count=0
    const queue=[i]
    while(queue.length){
      const j=queue.pop()
      a+=u(j);b+=v(j);count++
      for(const k of [j-width,j+width,j-1,j+1])if(mask[k]){
        mask[k]=0
        queue.push(k)
      }
    }
    if(count>163&&count<491)roofs.push([round(a/count),round(b/count)])
  }
  roofs.sort((a,b)=>a[0]-b[0])
  const errors=roofs.map(([x,z],i)=>parasols[i]?round(Math.hypot(x-parasols[i][0],z-parasols[i][1])):Infinity)

  // Find the centre of each dark tactile strip across a one metre wide
  // section of otherwise pale concrete at the head of the steps.
  const strips=[]
  for(const [u,first,last] of [[1.57,-33,-6],[4.21,6,20]]){
    let run=[]
    for(let i=first*10;i<last*10;i++){
      const v=i*.1+.05
      let luminance=0
      for(let j=-5;j<=5;j++)luminance+=rgb[pixel(u+j*.1,v)]
      if(luminance/11<178)run.push(v)
      else if(run.length){
        if(run.length>=3&&run.length<=9)strips.push(round((run[0]+run.at(-1))*.5))
        run=[]
      }
    }
  }
  return {source:layer.name,roofs,errors,strips,offsets:strips.map((v,i)=>round(v-stairs[i]))}
}

// Run with --laser <survey directory>. Use every return in the roof
// volume, including foliage or the underside of the frame. Do not trim
// residuals to choose inliers before computing the median.
export async function checkShelters(directory){
  const {Cloud,quantile}=await import('./survey/cloud.mjs')
  const cloud=new Cloud(directory)
  const analyse=(centre,yaw,floor,width,edge,shape)=>{
    const errors=[]
    cloud.strip(...centre,width,width,yaw,(u,v,y)=>{
      const height=y-floor
      if(height<2.254||height>5.62||!edge(u,v))return
      errors.push(Math.abs(shape(u,v)-height))
    })
    const samples=errors.length
    if(!samples)throw Error('Missing Waterloo Park laser returns')
    return {samples,median:round(quantile(errors)),within10cm:errors.filter(d=>d<.1).length}
  }
  const radius=(u,v)=>Math.max(Math.abs(u),Math.abs(v),Math.abs(u+v)/Math.SQRT2,Math.abs(u-v)/Math.SQRT2)
  return {
    gazebo:analyse(gazebo(0,0),gazeboYaw,gazeboY,2*gazeboEave,(u,v)=>radius(u,v)<=gazeboEave,
      (u,v)=>gazeboHeight(radius(u,v))),
    pavilion:analyse(pavilion(0,0),trailYaw,trailY,2*trailHalf,()=>true,trailHeight)
  }
}

if(import.meta.main){
  const {pose,misses}=lakeCheck()
  const station=fitPose(stationReference())
  const ortho=process.argv.includes('--live')?await checkOrtho():undefined
  const index=process.argv.indexOf('--laser')
  const shelters=index>=0?await checkShelters(process.argv[index+1]):undefined
  console.log(JSON.stringify({photo,pose,metres:misses.map(round),stationPhoto,station,ortho,shelters},null,2))
  if(shelters&&(shelters.gazebo.samples<500||shelters.pavilion.samples<115||
    Object.values(shelters).some(s=>s.median>.063||s.within10cm<s.samples*.72)))process.exitCode=1
  if(station.rms>5||station.heldRms>6||pose.rms>5||pose.heldRms>7||Math.max(...misses)>1.23||ortho&&(
    ortho.roofs.length!==12||Math.max(...ortho.errors)>.24||
    ortho.strips.length!==7||ortho.offsets.some(d=>Math.abs(d)>.131)))process.exitCode=1
}
