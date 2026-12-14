import {createCanvas,loadImage} from '@napi-rs/canvas'
import {pathToFileURL} from 'node:url'

// Estimate the radii of curved tabletops in a registered overhead image.
// Accumulate radial profiles at quarter-pixel spacing. The colour filter
// suppresses ductwork, carpet and concrete. Reserve the opposite side of
// each aisle for the independent fit check.
export function deskProfile(image,camera,{start=3,end=19,step=.02}={}){
  const g=createCanvas(image.width,image.height).getContext('2d')
  g.drawImage(image,0,0)
  const buf=g.getImageData(0,0,image.width,image.height).data
  const {pole:[u,v],sx,sy,clear=.78,stop=10.62}=camera
  const white=(x,z)=>{
    const i=(Math.round(x)+Math.round(z)*image.width)*4,r=buf[i],b=buf[i+2],g=buf[i+1]
    return Math.max(0,Math.min(1,(Math.min(r,b,g)-155)/54))*Math.max(0,Math.min(1,(42-Math.abs(r-b))*.04))
  }
  const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length)
  function trace(radius,a){
    const p=[]
    for(let d=radius*Math.asin(clear/radius);d<radius*Math.asin(Math.min(stop/radius,.962));d+=.065){
      const t=d/radius,c=Math.cos(t),s=Math.sin(t)
      const z=s*radius
      if(camera.mask?.some(([l,r])=>z>=l&&z<=r))continue
      p.push([z,mean([-.103,0,.103].map(k=>white(u-(radius+k)*c*sx,v+(radius+k)*s*sy*a)))])
    }
    return p
  }
  function scan(a){
    const profile=[]
    for(let r=start;r<end;r+=step){
      const p=trace(r,a)
      profile.push({r:+r.toFixed(3),strength:mean(p.map(q=>q[1]))})
    }
    const rows=[]
    for(const q of profile.sort((a,b)=>b.strength-a.strength)){
      if(q.strength<.205||rows.some(w=>Math.abs(w.r-q.r)<.856))continue
      const ray=trace(q.r,a)
      // Last point with at least 30 cm of support on a 60 cm interval.
      const e=ray.findLastIndex((p,i)=>p[1]>.264&&mean(ray.slice(Math.max(0,i-10),i+1).map(v=>v[1]))>.48)
      if(e>=0)rows.push({...q,edge:+ray[e][0].toFixed(2)})
    }
    return rows.sort((a,b)=>a.r-b.r)
  }
  return [scan(-1),scan(1)]
}

// Each scene has its own scale in the tour overview. The front teaching
// wall, two rear corners and the end stair fix orientation and scale.
export const halls=[
  {pole:[2052,870],sx:17.691,sy:17.56,mask:[[4.08,5.025]]},
  {pole:[505,873],sx:-17.705,sy:17.56,mask:[[4.08,5.025]]}
]
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const image=await loadImage(process.argv[2])
  for(const camera of halls){
    const profiles=deskProfile(image,camera,{start:5,end:17.29})
    console.log(profiles.map(a=>a.map(q=>q.r+'/'+q.edge+'/'+Math.round(100*q.strength)).join(' ')).join('\n'))
  }
}
