import {Box3,Matrix4,Vector4,type Camera} from 'three'

export type View={camera:Camera,width:number,height:number,profile:string,pass:string,signature:string}
export type Cost={draws:number,triangles:number,bytes:number,missing:number}
export type Option=Cost & {level:number,limit:number,qualified:boolean}
export function pixels(x:number,y:number,width:number,height:number){
  return Math.ceil(Math.max(x*width,y*height)/2)
}
export function project(box:Box3,v:View,clip?:Matrix4,p=new Vector4()){
  if(!box||box.isEmpty()||!(v.width>0&&v.height>0))return Infinity
  const m=clip??new Matrix4().multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse)
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
  for(let i=0;i<8;i++){
    p.set((i&1?box.max:box.min).x,(i&2?box.max:box.min).y,(i&4?box.max:box.min).z,1).applyMatrix4(m)
    if(!(p.w>0&&p.z> -p.w)||!Number.isFinite(p.w+p.x+p.y+p.z))return Infinity
    const x=p.x/p.w,y=p.y/p.w
    left=Math.min(left,x);right=Math.max(right,x)
    bottom=Math.min(bottom,y);top=Math.max(top,y)
  }
  return pixels(right-left,top-bottom,v.width,v.height)
}
export function choose(options:Option[],extent:number,profile:string,previous?:number,budget:Partial<Cost>={}){
  const order:(keyof Cost)[]=profile==='touch'?['missing','bytes','triangles','draws']:['missing','draws','triangles','bytes']
  const candidates=options.filter(o=>!o.level||o.qualified&&Number.isFinite(extent)&&extent>=0&&
    extent<=(previous!==undefined&&o.level>previous?Math.floor(o.limit*.9):o.limit))
  const fits=candidates.filter(o=>order.every(k=>o[k]<=(budget[k]??Infinity)))
  const winner=(fits.length?fits:candidates).sort((a,b)=>{
    for(const k of order)if(a[k]!==b[k])return a[k]-b[k]
    return a.level-b.level
  })[0]
  return {winner,overrun:!fits.length}
}
