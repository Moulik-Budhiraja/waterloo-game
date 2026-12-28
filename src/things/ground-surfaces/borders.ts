import type {Columns} from './columns.ts'
import type {BufferGeometry} from 'three'
import type {Faces} from './faces.ts'

// Clockwise from north. Store distances along world X or Z in increasing
// order on both copies, so the opposite side has no reversed subtraction.
export type Splits=number[][]
export function borders(g:BufferGeometry,x:number,z:number){
 const pos=g.attributes.position,ix=g.index!.array
 const limits=[new Set<number>(),new Set<number>(),new Set<number>(),new Set<number>()]
 for(let k=0;k<ix.length;k++){
  if(g.userData.sides.has(Math.floor(k/3)))continue
  const u=pos.getX(ix[k])-x,v=pos.getZ(ix[k])-z
  if(!v)limits[0].add(u)
  if(u===256)limits[1].add(v)
  if(v===256)limits[2].add(u)
  if(!u)limits[3].add(v)
 }
 return limits
}

// A temporary cut used to resolve the interior of one page can reach a
// shared edge. Split the neighbour there without changing its plane or UVs.
export function joinBorders(splits:Splits,x:number,z:number,faces:Faces,data:Columns){
 const out=data.triangles
 let pos=data.pos
 const f=Math.fround
 for(let side=0;side<4;side++){
  const axis=side%2?2:0,other=2-axis,base=axis?z:x
  const fixed=[z,x+256,z+256,x][side]
  for(const n of splits[side]){
   const u=axis?(side===1?x+254:x):x+n,w=axis?z+n:(side===2?z+254:z)
   const bucket=faces.buckets.get(Math.floor(u/2)+256*Math.floor(w/2))
   if(!bucket)continue
   const at=base+n
   for(const id of [...bucket]){
    for(let i=0;i<3;i++){
     const ix=out.values,k=3*id,a=ix[k+i],b=ix[k+(i+1)%3],c=ix[k+(i+2)%3]
     if(f(pos[3*a+other])!==fixed||f(pos[3*b+other])!==fixed)continue
     const s=f(pos[3*a+axis]),e=f(pos[3*b+axis])
     if((s-at)*(e-at)>=0)continue
     const t=(at-s)/(e-s),p=data.count
     data.ensure(p+1)
     pos=data.pos
     const tex=data.uv
     for(const values of [pos,data.nor,tex]){
      const d=values===tex?2:3
      for(let j=0;j<d;j++)values[p*d+j]=values[a*d+j]*(1-t)+values[b*d+j]*t
     }
     pos[3*p+axis]=at;pos[3*p+other]=fixed;data.codes[data.count++]=data.codes[a]
     ix[k]=a;ix[k+1]=p;ix[k+2]=c
     const newId=out.length/3
     out.push(p,b,c)
     const xs=[p,b,c].map(j=>Math.floor(f(pos[3*j])/2)),zs=[p,b,c].map(j=>Math.floor(f(pos[3*j+2])/2))
     for(let u=Math.min(...xs);u<=Math.max(...xs);u++)for(let v=Math.min(...zs);v<=Math.max(...zs);v++)
      faces.duplicate(u+256*v,id,newId)
     break
    }
   }
  }
 }
}
