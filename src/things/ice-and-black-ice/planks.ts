import {boardwalkSpans} from '../../park-boardwalk.ts'
import {lakeCrossings} from '../../park-lake-plan.ts'
import {area,index,key,size} from './water.ts'

type Vertex=number[]
type Portion={area:number,largest:number,x:number,z:number}
const sheets=new Map<string,Map<string,Portion>>()

// A receiver cell can straddle several narrow planks, with its centre
// in air. Integrate just the supported footprint. Use the centroid of
// the largest clipped triangle as a guaranteed interior sample.
function clipped(vertices:Vertex[],i:number,j:number){
  let points=vertices
  for(const [axis,edge,sign] of [[0,i,1],[0,i+1,-1],[2,j,1],[2,j+1,-1]]){
    const out:Vertex[]=[]
    for(const [n,p] of points.entries()){
      const q=points[(n+1)%points.length]
      const a=sign*(p[axis]-edge*size),b=sign*(q[axis]-edge*size)
      if(a>=0)out.push(p)
      if(a*b<0)out.push(p.map((v,k)=>v+(q[k]-v)*a/(a-b)))
    }
    points=out
  }
  const p=points[0]
  let x=0,z=0,m=0
  for(let n=2;n<points.length;n++){
    const a=points[n-1],b=points[n]
    const w=Math.abs((a[0]-p[0])*(b[2]-p[2])-(a[2]-p[2])*(b[0]-p[0]))/2
    m+=w;x+=w*(p[0]+a[0]+b[0])/3;z+=w*(p[2]+a[2]+b[2])/3
  }
  if(m>1e-10)return {x:x/m,z:z/m,area:m}
}

export function plank(x:number,z:number,level:string){
  const row=lakeCrossings[Number(level.slice(5))]
  if(!row)return
  let sheet=sheets.get(level)
  if(!sheet){
    sheet=new Map()
    for(const span of boardwalkSpans(row))for(let n=0;n<span.count;n++){
      const [a,b,c,d]=span.panel(n)
      for(const v of [[a,b,c],[a,c,d]]){
        const u=v.map(p=>index(p[0])),w=v.map(p=>index(p[2]))
        for(let i=Math.min(...u);i<=Math.max(...u);i++)for(let j=Math.min(...w);j<=Math.max(...w);j++){
          const f=clipped(v,i,j)
          if(!f)continue
          const id=key(f.x,f.z,level),old=sheet.get(id)
          if(!old)sheet.set(id,{...f,largest:f.area})
          else{
            old.area=Math.min(area,old.area+f.area)
            if(f.area>old.largest)Object.assign(old,{largest:f.area,x:f.x,z:f.z})
          }
        }
      }
    }
    sheets.set(level,sheet)
  }
  return sheet.get(key(x,z,level))
}
