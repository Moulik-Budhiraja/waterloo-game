import {createCanvas,loadImage} from '@napi-rs/canvas'

export async function decodeImage(png){
  const image=await loadImage(Buffer.from(png,'base64')),{width,height}=image
  const g=createCanvas(width,height).getContext('2d')
  g.drawImage(image,0,0)
  return {width,height,data:g.getImageData(0,0,width,height).data}
}
// One 8-bit step in each channel is the limit. Alpha has to be identical.
// The box holds every pixel over that limit.
export function difference(a,b){
  if(a.width!==b.width||a.height!==b.height)throw Error('Different sizes')
  const r={changed:0,over:0,worst:0,alpha:0,box:null}
  for(let i=0;i<a.data.length;i+=4){
    const d=Math.max(Math.abs(a.data[i]-b.data[i]),Math.abs(a.data[i+1]-b.data[i+1]),Math.abs(a.data[i+2]-b.data[i+2]))
    if(a.data[i+3]!==b.data[i+3])r.alpha++
    if(!d)continue
    const x=i/4%a.width,y=Math.floor(i/4/a.width)
    r.changed++;r.worst=Math.max(r.worst,d)
    if(d<2)continue
    r.over++
    r.box=r.box?[Math.min(r.box[0],x),Math.min(r.box[1],y),Math.max(r.box[2],x),Math.max(r.box[3],y)]:[x,y,x,y]
  }
  return r
}
export const same=d=>d.worst<=1&&!d.alpha
// The covered pixels of a pass that was cleared to transparent black.
export function coverage(a,b){
  let covered=0,wrong=0
  for(let i=3;i<a.data.length;i+=4){
    if(a.data[i])covered++
    if(!a.data[i]!==!b.data[i])wrong++
  }
  return {covered,wrong}
}
export function paint(image,draw){
  const copy={...image,data:image.data.slice()}
  draw(copy.data)
  return copy
}
// How far the fixtures moved between two scenes, each drawn with and without
// them. Only pixels with the same picture behind them count. The exposure is
// the median step of everything else.
export function kept(a,emptyA,b,emptyB){
  const gap=(p,q,i)=>Math.max(...[0,1,2].map(k=>Math.abs(p.data[i+k]-q.data[i+k]))),steps=new Array(256).fill(0)
  let pixels=0,worst=0,rest=0
  for(let i=0;i<a.data.length;i+=4){
    const behind=gap(emptyA,emptyB,i)
    if(gap(a,emptyA,i)<2){steps[behind]++;rest++}
    else if(behind<2){pixels++;worst=Math.max(worst,gap(a,b,i))}
  }
  let exposure=0
  for(let n=steps[0];n<rest/2;n+=steps[++exposure]);
  return {pixels,worst,exposure}
}
