// Compare the full length of a desk with an overhead view. Don't mistake an
// unscanned part of the room for a bank of intentionally empty floor space.
import {pathToFileURL} from 'node:url'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {join} from 'node:path'
import {m3Banks} from '../../src/m3-banks.ts'

export const m3View={
  image:'m3Wide0.jpg',width:839,
  // Corresponding pairs on the east, north and west walls. The horizontal
  // and vertical pixel scales vary slightly in the overhead reconstruction.
  anchors:[
    [-1.555,-16.94,149.1,429.2],[-1.555,16.997,689.3,429.6],
    [22.9,-10.41,253,39.9],[22.9,10.47,585.5,40.1],
    [12.38,-14.11,192.1,207.6],[12.38,14.16,645.5,208.5]
  ]
}
export function projection({anchors,width},pixels=width){
  const mean=i=>anchors.reduce((t,p)=>t+p[i],0)/anchors.length
  const x=mean(0),z=mean(1),scale=pixels/width
  const sum=(i,j)=>anchors.reduce((t,p)=>t+(p[i]-mean(i))*(p[j]-mean(j)),0)
  const a=sum(0,0),b=sum(0,1),c=sum(1,1),det=a*c-b*b
  if(Math.abs(det)<1e-6)throw Error('Need non-collinear room references')
  const row=k=>{
    const u=sum(0,k),v=sum(1,k),m=mean(k)
    const i=(u*c-v*b)/det,j=(v*a-u*b)/det
    return (X,Z)=>scale*(m+(X-x)*i+(Z-z)*j)
  }
  const U=row(2),V=row(3)
  return (x,z)=>[U(x,z),V(x,z)]
}
export function deskSupport(ctx,map,banks){
  const {width,height}=ctx.canvas,buf=ctx.getImageData(0,0,width,height).data
  function value(x,z){
    const [u,v]=map(x,z)
    if(u<0||v<0||u>=width-.5||v>=height-.5)return 0
    const i=(Math.round(u)+width*Math.round(v))*4
    // White laminate gets lighter and less yellow than the adjacent carpet.
    return (.8*buf[i+2]+.2*buf[i+1])-.32*Math.max(0,buf[i]-buf[i+2])
  }
  return banks.map(({i,side,x,z,w,a})=>{
    const c=Math.cos(a),s=Math.sin(a)
    const samples=Math.ceil(w*10)
    const line=(x,z,t,u)=>value(x+t*c+u*s,z-t*s+u*c)
    const scores=[]
    for(let j=-25;j<=25;j++){
      const u=j*.025
      let sum=0,hits=0
      for(let l=0;l<samples;l++){
        const t=(w-.19)*((l+.5)/samples-.5)
        const top=(line(x,z,t,u-.121)+line(x,z,t,u)+line(x,z,t,u+.121))/3
        const before=line(x,z,t,u-.354),after=line(x,z,t,u+.354)
        const contrast=Math.min(55,top-.5*(before+after),top-148)
        if(contrast>9)hits++
        sum+=Math.max(0,contrast)
      }
      scores.push({shift:+u.toFixed(3),edge:+(sum/samples).toFixed(2),visible:+(hits/samples).toFixed(3)})
    }
    const peak=scores.reduce((p,q)=>q.edge>p.edge?q:p)
    // The laminated top can be wider than the sampling strip, producing
    // several equally good offsets. Use the centre of that peak, rather
    // than whichever side happened to be sampled first.
    const ridge=scores.filter(q=>Math.abs(q.shift-peak.shift)<=.282&&q.edge>=peak.edge*.98)
    const shift=peak.edge>0?ridge.reduce((a,q)=>a+q.shift,0)/ridge.length:0
    const best={...peak,shift:+shift.toFixed(3)}
    return {i,side,...best,review:best.visible<.47||Math.abs(best.shift)>.22}
  })
}

export async function measure(dir,view=m3View,banks=m3Banks){
  const photo=await loadImage(join(dir,view.image))
  const ctx=createCanvas(photo.width,photo.height).getContext('2d')
  ctx.drawImage(photo,0,0)
  return deskSupport(ctx,projection(view,photo.width),banks)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const measurements=await measure(process.argv[2])
  for(const b of measurements)console.log([b.i,b.side,b.shift,b.edge,b.visible,b.review?'check':'ok'].join('\t'))
}
