import type {Ring} from './geo.ts'

// The ground shader paints these surveys in the original order. Keep the
// paint operations in their original branches, but run the common edge
// test in a single loop. Otherwise some drivers inline and unroll it once
// for every path, planting bed and driveway.
const f=(n:number)=>n.toFixed(4)
type Area={
  test:string
  distance:(points:Ring)=>string
  paint:(points:Ring,name:string,boxed?:boolean)=>string
}
export type PavingArea=(test:string,point?:string)=>Area

export function pavingMasks(build:(area:PavingArea)=>string){
  const edges:number[]=[],rings:number[]=[]
  const areas:{test:string,point:string,first:number,end:number}[]=[]
  function pavingArea(test:string,point='p'){
    const area={test,point,first:-1,end:-1}
    function distance(points:Ring){
      if(area.first===-1){
        area.first=rings.length/2
        areas.push(area)
      }else if(area.end!==rings.length/2)throw Error('Keep each paving survey together')
      const index=rings.length/2
      rings.push(edges.length/2,points.length)
      for(const [x,z] of points)edges.push(+f(x),+f(z))
      area.end=index+1
      return `pavingDistance[${index}]`
    }
    function paint(points:Ring,name:string,boxed=false){
      let bound=''
      if(boxed){
        const u=points.map(p=>p[0]),v=points.map(p=>p[1])
        bound=`if(lot.x>${f(Math.min(...u))}-soft&&lot.x<${f(Math.max(...u))}+soft&&lot.y>${f(Math.min(...v))}-soft&&lot.y<${f(Math.max(...v))}+soft)`
      }
      return `
      ${bound}${name}=max(${name},smoothstep(-soft,soft,${distance(points)}));`
    }
    return {test,paint,distance}
  }
  const markings=build(pavingArea)
  if(!rings.length)return {header:'',body:markings,data:new Float32Array()}
  // Literal arrays can turn into hundreds of per-fragment selects on
  // ANGLE. Pack two pairs per std140 row, with the ring spans at the end.
  const count=rings.length/2,n=edges.length/2
  const data=new Float32Array(Math.ceil((n+count)/2)*4)
  if(data.byteLength>16384)throw Error('Paving survey exceeds the WebGL 2 uniform block guarantee')
  data.set(edges)
  data.set(rings,edges.length)
  const header=`
layout(std140) uniform Paving {vec4 pavingPairs[${data.length/4}];};
vec2 pavingPair(int index){
  vec4 row=pavingPairs[index/2];
  return (index&1)==0?row.xy:row.zw;
}
`
  // Overlapping areas share one traversal. Only the original area tests
  // below can read the distances, even when the range spans another area.
  const ranges=areas.map(({test,first,end})=>
    `if(${test}){beginPlot=min(beginPlot,${first});endPlot=${end};}`).join('\n')
  const points=areas.filter(a=>a.point!=='p').map(({point,first,end})=>
    `if(plot>=${first}&&plot<${end})localP=${point};`).join('\n')
  const body=`
float pavingDistance[${count}];
int beginPlot=${count},endPlot=0;
${ranges}
for(int plot=beginPlot;plot<endPlot;plot++){
  vec2 localP=p;
  ${points}
  ivec2 bounds=ivec2(pavingPair(${n}+plot));
  vec2 previous=pavingPair(bounds.x+bounds.y-1);
  float reach=1e6,side=1.;
  for(int i=0;i<bounds.y;i++){
    vec2 a=pavingPair(bounds.x+i),e=previous-a,w=localP-a;
    vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    reach=min(reach,dot(q,q));
    bvec3 c=bvec3(localP.y>=a.y,localP.y<previous.y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c)))side=-side;
    previous=a;
  }
  pavingDistance[plot]=-side*sqrt(reach);
}
`+markings
  return {header,body,data}
}
