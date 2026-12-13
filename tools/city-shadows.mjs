// Estimate the sunlight direction from campus buildings and low rises.
// Measure the brightness step on either side of the predicted roof shadows,
// including under shadows outside the playable circle. Every tower contributes
// equally regardless of footprint size or the number of facades.
import {midpoint,bounds,clamp,segments,winding,Grid,inRing} from '../src/geo.ts'
import {center} from './elevation.mjs'
import {frame} from './streets-source.mjs'

const avg=a=>a.reduce((s,v)=>s+v,0)/(a.length||1)
const round=n=>+n.toFixed(3)
function cast(p){
  const samples=[]
  const ring=winding(p)>0?[...p].reverse():p
  for(const [a,b,d,yaw] of segments(ring,true)){
    if(d<1.14)continue
    const count=Math.ceil(d/1.29)
    for(let i=0;i<count;i++){
      const t=(i+.5)/count
      samples.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.sin(yaw),Math.cos(yaw)])
    }
  }
  return samples
}
function curve(sample,dir,len,factor=1){
  const {p,h,get}=sample,s=Math.sin(dir),c=Math.cos(dir)
  const depth=h*len*factor
  let steps=0,weight=0
  for(const [x,z,ux,uz] of p){
    const facing=s*ux+c*uz
    if(facing<.3)continue
    const dt=clamp(depth*.111,2.24,6.44)
    const inside=get(x+(depth-dt)*s,z+(depth-dt)*c)
    const outside=get(x+(depth+dt)*s,z+(depth+dt)*c)
    if(inside<0||outside<0)continue
    weight+=facing
    steps+=(inside-outside)*facing
  }
  return weight<3?0:steps/weight
}
function fit(calibration,base){
  let best={score:-Infinity}
  const dir=base?.dir??Math.PI,len=base?.len??.897
  const step=base?.012:.045,span=base?.07:1.3
  for(let a=dir-span;a<=dir+span;a+=step)for(let b=len-(base?.045:.505);b<=len+(base?.045:.505);b+=base?.006:.04){
    const score=avg(calibration.map(q=>curve(q,a,b)))
    if(score>best.score)best={dir:a,len:b,score}
  }
  return best
}
export async function shadowCheck(atlas,blocks){
  const grid=new Grid(21),calibration=[],test=[]
  for(const b of blocks)if(!b.lifted)grid.addBox(b,bounds(b.p))
  const targets=[]
  for(const b of blocks){
    const [x,z]=midpoint(b.p),d=Math.hypot(x-center[0],z-center[1])
    if(b.lifted&&!b.city||d>1030||b.h<12||b.kind==='construction'||b.holes?.length||b.city?.form)continue
    const [u,v]=frame(x,z)(0,0)
    targets.push({b,tile:Math.floor(u/3840)+12*Math.floor(v/3840)})
  }
  for(const {b} of targets.sort((a,b)=>a.tile-b.tile)){
    const tops=b.city?.parts?.filter(q=>q.style!=='plant')||[b]
    for(const t of tops){
      const [x,z]=midpoint(t.p),[x0,z0,x1,z1]=bounds(t.p)
      const w=x1-x0+2.71*t.h+6,h=z1-z0+2.71*t.h+6
      const scale=2,{data,width,height}=await atlas.crop(x,z,w,h,0,scale)
      const tone=new Float32Array(width*height)
      for(let i=0;i<tone.length;i++){
        const r=data[4*i],g=data[4*i+1],b=data[4*i+2],l=.28*r+.57*g+.15*b
        tone[i]=l===0?-1:clamp((106-l)*.019,0,1)
      }
      // An adjacent roof can cover a ground shadow. Mask actual occupied
      // cells instead of measuring the colour of that roof.
      for(const near of new Set(grid.around(x,z,Math.max(w,h)*.5))){
        const [a,u,c,v]=bounds(near.p)
        const minI=Math.max(0,Math.floor((a-x)*scale+width/2)),maxI=Math.min(width,Math.ceil((c-x)*scale+width/2))
        const minJ=Math.max(0,Math.floor((u-z)*scale+height/2)),maxJ=Math.min(height,Math.ceil((v-z)*scale+height/2))
        for(let j=minJ;j<maxJ;j++)for(let i=minI;i<maxI;i++){
          const k=x+(i+.5-width/2)/scale,l=z+(j+.5-height/2)/scale
          if(inRing(k,l,near.p)&&!near.holes?.some(q=>inRing(k,l,q)))tone[j*width+i]=-1
        }
      }
      const get=(u,v)=>{
        const i=Math.floor((u-x)*scale+width*.5),j=Math.floor((v-z)*scale+height*.5)
        return i<0||j<0||i>=width||j>=height?-1:tone[j*width+i]
      }
      const sample={p:cast(t.p),h:t.h,get,id:b.id,position:[Math.round(x),Math.round(z)]}
      if(b.city&&b.h>=26)test.push(sample)
      else calibration.push(sample)
    }
  }
  const rough=fit(calibration),{dir,len,score}=fit(calibration,rough)
  const result=test.map(q=>({
    id:q.id,position:q.position,h:q.h,step:round(curve(q,dir,len)),
    closer:round(curve(q,dir,len,.56)),farther:round(curve(q,dir,len,1.43))
  }))
  const mean=k=>round(avg(result.map(row=>row[k])))
  return {
    calibratedOn:calibration.length,vector:[round(len*Math.sin(dir)),round(len*Math.cos(dir))],
    calibrationStep:round(score),tested:result.length,
    predicted:mean('step'),at56percent:mean('closer'),at143percent:mean('farther'),
    positive:result.filter(q=>q.step>0).length,result
  }
}
