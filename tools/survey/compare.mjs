// Inspect two images in the same camera. Lighting, seasons, people and small
// timing offsets make raw RGB error unhelpful. Compare oriented local edges
// in both directions, within a marked visible part of the source photograph.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {inRing} from '../../src/geo.ts'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {records} from './registration-3d.mjs'

export async function readPixels(name){
  const img=await loadImage(name)
  const {width:w,height:h}=img
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,w,h)
}

function gradient({width:w,height:h,data},radius){
  const size=w*h
  const a=new Float32Array(size),tmp=a.slice(),gx=tmp.slice(),gy=tmp.slice(),mag=tmp.slice()
  for(let i=0;i<size;i++)a[i]=data[4*i]*.213+data[4*i+1]*.715+data[4*i+2]*.072
  const bound=2*radius+2
  for(let i=0;i<radius;i++){
    for(let k=1;k<size-1;k++)tmp[k]=(a[k-1]+a[k]*2+a[k+1])*.25
    for(let k=w;k<size-w;k++)a[k]=(tmp[k-w]+tmp[k]*2+tmp[k+w])*.25
  }
  for(let k=w;k<size-w;k++){
    const dx=a[k+1]-a[k-1],dy=a[k+w]-a[k-w]
    const d=Math.sqrt(dx*dx+dy*dy)
    if(d<8.5)continue
    gx[k]=dx/d;gy[k]=dy/d;mag[k]=d
  }
  const edges=[]
  for(let v=bound;v<h-bound;v++)for(let u=bound;u<w-bound;u++){
    const k=v*w+u
    if(!mag[k])continue
    const j=Math.round(gx[k])+w*Math.round(gy[k])
    if(mag[k]>mag[k-j]&&mag[k]>=mag[k+j])edges.push(k)
  }
  return {w,gx,gy,mag,edges}
}

export function compare(real,model,{mask,ignore=[],tolerance=5,blur=3}={}){
  const {width:w,height:h}=real
  if(w!==model.width||h!==model.height)throw Error('Use the calibrated image size')
  const a=gradient(real,blur),b=gradient(model,blur)
  const inside=(x,y)=>(!mask||inRing(x,y,mask))&&!ignore.some(p=>inRing(x,y,p))
  const out=createCanvas(w,h),ctx=out.getContext('2d')
  const overlay=ctx.createImageData(w,h)
  for(let i=0;i<w*h;i++){
    const l=(real.data[i*4]+real.data[i*4+1]+real.data[i*4+2])*.115
    overlay.data.set([l,l,l,255],4*i)
  }
  const side=(from,to,missing)=>{
    let sum=0,n=0,weight=0
    const visible=new Uint8Array(w*h)
    for(const k of to.edges)visible[k]=1
    const r=Math.ceil(tolerance)
    for(const k of from.edges){
      const x=k%w,y=Math.floor(k/w)
      if(!inside(x,y))continue
      n++
      let best=0
      for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
        const j=k+u+v*w
        if(!visible[j]||x+u<0||x+u>=w)continue
        const d=(u*u+v*v)/(tolerance*tolerance)
        if(d>1)continue
        const dot=from.gx[k]*to.gx[j]+from.gy[k]*to.gy[j]
        best=Math.max(best,dot**4*(1-.53*d))
      }
      const importance=Math.min(2,Math.sqrt(from.mag[k]/19))
      sum+=importance*best
      weight+=importance
      overlay.data.set(best>.5?[154,232,205,255]:missing,4*k)
    }
    return {n,score:weight?sum/weight:0}
  }
  const source=side(a,b,[255,121,83,255]),generated=side(b,a,[77,160,255,255])
  ctx.putImageData(overlay,0,0)
  const score=2*source.score*generated.score/(source.score+generated.score||1)
  return {score,source,generated,overlay:out}
}

export async function compareShots(root,shots,sites=records){
  const scores={}
  for(const site of sites)for(const [id,options] of Object.entries(site.comparisons??{})){
    const key=site.tag+'-'+id
    const src=join(root,site.rig??site.tag,'images',id.padStart(8,'0')+'.jpg')
    const {overlay,...data}=compare(await readPixels(src),await readPixels(join(shots,key+'.png')),options)
    writeFileSync(join(shots,key+'-edges.png'),overlay.toBuffer('image/png'))
    scores[key]=data
  }
  return scores
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, ,root,shots,...select]=process.argv
  const results=await compareShots(root,shots,records.filter(r=>!select.length||select.includes(r.tag)))
  writeFileSync(join(shots,'comparison.json'),JSON.stringify(results,null,2)+'\n')
  console.table(Object.fromEntries(Object.entries(results).map(([name,{score,source,generated}])=>[name,
    {agreement:+score.toFixed(3),recall:+source.score.toFixed(3),precision:+generated.score.toFixed(3),sourcePixels:source.n,renderPixels:generated.n}])))
}
