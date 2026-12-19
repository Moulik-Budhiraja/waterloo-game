import {bounds,type Pt,type Ring} from './geo.ts'
import {mathWorld} from './math-plan.ts'
import {mcServiceCut} from './math-theatres.ts'
import {davisPit,davisWorld} from './davis-plan.ts'

// Subtract a convex opening from each affected triangle. Interpolate on
// its original plane so no terrain moves even at a diagonal foundation.
type Vertex=[number,number,number,number,number,number,number,number]
export function excavation(p:Ring){
  const [x,z,u,v]=bounds(p)
  const mid=p.reduce<Pt>((q,r)=>[q[0]+r[0]/p.length,q[1]+r[1]/p.length],[0,0])
  const walls=p.map(([a,b],i)=>{
    const [c,d]=p[(i+1)%p.length]
    const dist=(x:number,z:number)=>(x-a)*(d-b)-(z-b)*(c-a)
    const sign=Math.sign(dist(...mid))
    return (q:Vertex)=>sign*dist(q[0],q[2])
  })
  return {x,z,u,v,walls}
}
export const pits=[-1,1].map(s=>excavation(davisPit(s).map(p=>davisWorld(...p))))
pits.push(excavation(mcServiceCut.map(p=>mathWorld(...p))))
function subtract(poly:Vertex[],cut:typeof pits[number]){
  const out:Vertex[][]=[]
  for(const dist of cut.walls){
    const keep:Vertex[]=[],rest:Vertex[]=[]
    let p=poly.at(-1)!,d=dist(p)
    for(const q of poly){
      const e=dist(q)
      if((d>0&&e<0)||(d<0&&e>0)){
        const t=d/(d-e)
        const hit=p.map((v,k)=>v+t*(q[k]-v)) as Vertex
        keep.push(hit);rest.push(hit)
      }
      if(e>=0)rest.push(q)
      if(e<=0)keep.push(q)
      p=q;d=e
    }
    if(keep.length>=3)out.push(keep)
    if(rest.length<3)break
    poly=rest
  }
  return out
}
export function excavate(xs:Float32Array,ns:Float32Array,uv:Float32Array,indices:number[],size:number,cuts=pits){
  const pos:number[]=[],normal:number[]=[],tex:number[]=[]
  const first=xs.length/3
  for(let i=indices.length-3;i>=0;i-=3){
    const k=indices[i]*3,x=xs[k],z=xs[k+2]
    const cut=cuts.find(p=>x+size>p.x&&x-size<p.u&&z+size>p.z&&z-size<p.v)
    if(!cut)continue
    const triangle=indices.slice(i,i+3).map(id=>{
      const at=id*3,t=id*2
      return [xs[at],xs[at+1],xs[at+2],ns[at],ns[at+1],ns[at+2],uv[t],uv[t+1]] as Vertex
    })
    indices[i]=indices.at(-3)!;indices[i+1]=indices.at(-2)!;indices[i+2]=indices.at(-1)!
    indices.length-=3
    for(const part of subtract(triangle,cut)){
      const a=first+pos.length/3
      for(const [x,y,z,n,m,p,u,v] of part){
        pos.push(x,y,z);normal.push(n,m,p);tex.push(u,v)
      }
      for(let j=2;j<part.length;j++)indices.push(a,a+j-1,a+j)
    }
  }
  const join=(vec:Float32Array,extra:number[])=>{
    if(!extra.length)return vec
    const out=new Float32Array(vec.length+extra.length)
    out.set(vec);out.set(extra,vec.length)
    return out
  }
  return [join(xs,pos),join(ns,normal),join(uv,tex)]
}
