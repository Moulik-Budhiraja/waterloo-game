import {Vector3} from 'three'
import {filtered,incoming,type Incident,type Transport} from './probe.ts'
import type {Point} from './index.ts'

// Lazy reference cube. Generate only the 128² texels actually touched
// by the filter, tracing through the adjoining face at a cube seam.
// Three's +X,-X,+Y,-Y,+Z,-Z order, with the -Y up vector on side faces.
const frames=[
  [[1,0,0],[0,0,-1],[0,-1,0]],[[-1,0,0],[0,0,1],[0,-1,0]],
  [[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,-1]],
  [[0,0,1],[1,0,0],[0,-1,0]],[[0,0,-1],[-1,0,0],[0,-1,0]]
].map(f=>f.map(a=>new Vector3().fromArray(a)))
const side=128
function uv(d:Vector3){
  let face=0
  for(let i=1;i<6;i++)if(d.dot(frames[i][0])>d.dot(frames[face][0]))face=i
  const [n,u,v]=frames[face],k=side*.5/d.dot(n)
  return {face,x:d.dot(u)*k+63.5,y:d.dot(v)*k+63.5}
}
function ray(face:number,x:number,y:number){
  const [n,u,v]=frames[face]
  return n.clone().addScaledVector(u,(x-63.5)/64).addScaledVector(v,(y-63.5)/64).normalize()
}
export function cube(read:(d:Vector3)=>Incident){
  const texels=new Map<number,Incident>()
  function tap(face:number,x:number,y:number):Incident{
    if(x<0||y<0||x>=side||y>=side){
      const q=uv(ray(face,x,y))
      face=q.face
      x=Math.min(127,Math.max(0,Math.round(q.x)));y=Math.min(127,Math.max(0,Math.round(q.y)))
    }
    const id=(face*side+y)*side+x
    let entry=texels.get(id)
    if(!entry)texels.set(id,entry=read(ray(face,x,y)))
    return entry
  }
  return (d:Vector3):Incident=>{
    const {face,x,y}=uv(d)
    const environment:[number,number,number]=[0,0,0],emitter:[number,number,number]=[0,0,0]
    for(let v=Math.floor(y);v<=Math.floor(y)+1;v++)for(let u=Math.floor(x);u<=Math.floor(x)+1;u++){
      const q=tap(face,u,v),w=(1-Math.abs(u-x))*(1-Math.abs(v-y))
      for(let i=0;i<3;i++){
        environment[i]+=q.environment[i]*w
        emitter[i]+=q.emitter[i]*w
      }
    }
    return {environment,emitter}
  }
}
export function referenceCube(p:Point,d:Point,r:number,field:Transport){
  const read=cube(ray=>incoming(p,ray,field))
  const dir=new Vector3().copy(d).normalize()
  const result=filtered(dir,r,read,read(dir),64)
  return result.environment.map((v,i)=>v+result.emitter[i])
}
