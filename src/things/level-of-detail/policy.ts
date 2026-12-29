import {Box3,Matrix4,Vector4,type Camera} from 'three'

export type View={camera:Camera,width:number,height:number,profile:string,pass:string,signature:string}
export type Cost={draws:number,triangles:number,bytes:number,missing:number}
export type Option=Cost & {level:number,limit:number,qualified:boolean}
export function pixels(x:number,y:number,width:number,height:number){
  return Math.ceil(Math.max(x*width,y*height)/2)
}
const corner=new Vector4()
export function project(box:Box3,v:View,projection?:Matrix4){
  if(!box||box.isEmpty()||!(v.width>0&&v.height>0))return Infinity
  const m=projection??new Matrix4().multiplyMatrices(v.camera.projectionMatrix,v.camera.matrixWorldInverse)
  let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
  for(let i=0;i<8;i++){
    const p=corner.set((i&1?box.max:box.min).x,(i&2?box.max:box.min).y,(i&4?box.max:box.min).z,1).applyMatrix4(m)
    if(!(p.w>0&&p.z> -p.w)||!Number.isFinite(p.w+p.x+p.y+p.z))return Infinity
    const x=p.x/p.w,y=p.y/p.w
    left=Math.min(left,x);right=Math.max(right,x)
    bottom=Math.min(bottom,y);top=Math.max(top,y)
  }
  return pixels(right-left,top-bottom,v.width,v.height)
}
const touch:(keyof Cost)[]=['missing','bytes','triangles','draws']
const fine:(keyof Cost)[]=['missing','draws','triangles','bytes']
type Candidate=Omit<Option,'qualified'>&{qualified?:boolean}
function cheaper(a:Candidate,b:Candidate,order:(keyof Cost)[]){
  for(const k of order)if(a[k]!==b[k])return a[k]<b[k]
  return a.level<b.level
}
export function choose<T extends Candidate>(options:T[],extent:number,profile:string,previous?:number,budget:Partial<Cost>={},qualified?:boolean[]){
  const order=profile==='touch'?touch:fine
  let winner:T|undefined,winnerFits=false
  for(let i=0;i<options.length;i++){
    const o=options[i]
    if(o.level){
      const limit=previous!==undefined&&o.level>previous?Math.floor(o.limit*.9):o.limit
      if(!(qualified?.[i]??o.qualified)||!Number.isFinite(extent)||!(extent>=0&&extent<=limit))continue
    }
    const fits=o.missing<=(budget.missing??Infinity)&&o.draws<=(budget.draws??Infinity)&&
      o.triangles<=(budget.triangles??Infinity)&&o.bytes<=(budget.bytes??Infinity)
    if(!winner||(fits===winnerFits?cheaper(o,winner,order):fits)){
      winner=o;winnerFits=fits
    }
  }
  return {winner:winner!,overrun:!winnerFits}
}
