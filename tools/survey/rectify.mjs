// Orthophoto on a surveyed surface. Work in metres along two edges, never
// align a whole view with a flat homography when it contains several depths.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {frame} from './pose.mjs'
import {join} from 'node:path'

const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z
export async function sensorView(pose,path) {
  const img=await loadImage(path)
  const {width:w,height:h}=img
  if(w!==pose.width||h!==pose.height)throw Error('Re-extract the frame at its calibrated resolution')
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(img,0,0)
  const {data}=ctx.getImageData(0,0,w,h)
  const [right,down,forward]=frame(pose)
  const {focal:f,k1=0,eye:[x0,y0,z0]}=pose
  return function sample(x,y,z,pixel) {
    x-=x0;y-=y0;z-=z0
    const depth=dot(forward,x,y,z)
    if(depth<=.001)return false
    const a=dot(right,x,y,z)/depth,b=dot(down,x,y,z)/depth
    const r=f*(1+k1*(a*a+b*b))
    const u=a*r+w*.5-.5,v=b*r+h*.5-.5
    if(u<0||u>=w-1||v<0||v>=h-1)return false
    const i=Math.floor(u),j=Math.floor(v),dx=u-i,dy=v-j,k=4*(j*w+i)
    for(let c=0;c<3;c++){
      const t=k+c,s=t+w*4
      pixel[c]=(1-dy)*((1-dx)*data[t]+dx*data[t+4])+dy*((1-dx)*data[s]+dx*data[s+4])
    }
    return true
  }
}

export function rectify(sensors,{origin,right,down,width,height,ppm=16,min=1}) {
  const w=Math.round(width*ppm),h=Math.round(height*ppm)
  const image=createCanvas(w,h),ctx=image.getContext('2d'),data=ctx.createImageData(w,h)
  const values=new Float32Array(w*h),coverage=new Uint16Array(w*h)
  const rgb=Array.from({length:sensors.length},()=>[0,0,0])
  const compare=(a,b)=>a[1]-b[1]
  const samples=[]
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=(i+.5)/ppm,v=(j+.5)/ppm,k=j*w+i
    const x=origin[0]+u*right[0]+v*down[0],y=origin[1]+u*right[1]+v*down[1],z=origin[2]+u*right[2]+v*down[2]
    samples.length=0
    for(let s=0;s<sensors.length;s++)if(sensors[s](x,y,z,rgb[s]))samples.push(rgb[s])
    coverage[k]=samples.length
    if(samples.length<min){values[k]=NaN;continue}
    // Channel-consistent median. Reduce transient occluders such as passing
    // pedestrians without changing the shape of the stationary edges.
    const pixel=samples.sort(compare)[samples.length>>1]
    data.data.set(pixel,k*4);data.data[k*4+3]=255
    values[k]=pixel[0]*.2126+pixel[1]*.7152+pixel[2]*.0722
  }
  ctx.putImageData(data,0,0)
  return {image,values,coverage,w,h,ppm}
}

export async function surface(path,poses,options,ids=Object.keys(poses)){
  const sensors=await Promise.all(ids.map(i=>sensorView(poses[i],join(path,String(i).padStart(8,'0')+'.jpg'))))
  return rectify(sensors,options)
}

// Robust intensity and edge profiles. A parallel band may contain flat
// spandrels, reflected sky or trees, so keep coverage alongside strength.
export function profile({values,w,h,ppm},across,from=0,to=Infinity){
  const size=across?w:h,other=across?h:w,stride=across?1:w,step=across?w:1
  const rows=[]
  for(let u=1;u<size-1;u++){
    let value=0,rise=0,power=0,n=0
    for(let v=Math.max(0,Math.round(from*ppm));v<Math.min(other,Math.round(to*ppm));v++){
      const k=u*stride+v*step,d=(values[k+stride]-values[k-stride])*.5
      if(!Number.isFinite(d+values[k]))continue
      n++;value+=values[k];rise+=d;power+=Math.min(52,Math.abs(d))
    }
    if(n)rows.push({at:(u+.5)/ppm,n,value:value/n,rise:rise/n,power:power/n})
  }
  return rows
}

export function peaks(rows,{field='power',gap=.3,n=24}={}){
  const found=[]
  for(const r of rows.toSorted((a,b)=>b[field]-a[field])){
    if(found.every(q=>Math.abs(q.at-r.at)>gap))found.push(r)
    if(found.length===n)break
  }
  return found.sort((a,b)=>a.at-b.at)
}
