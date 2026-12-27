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
  const edges:string[]=[],rings:string[]=[]
  const areas:{test:string,point:string,first:number,end:number}[]=[]
  function pavingArea(test:string,point='p'){
    const area={test,point,first:-1,end:-1}
    function distance(points:Ring){
      if(area.first===-1){
        area.first=rings.length
        areas.push(area)
      }else if(area.end!==rings.length)throw Error('Keep each paving survey together')
      const index=rings.length
      rings.push(`ivec2(${edges.length},${points.length})`)
      for(const [x,z] of points)edges.push(`vec2(${f(x)},${f(z)})`)
      area.end=rings.length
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
  if(!rings.length)return markings
  const count=rings.length,n=edges.length
  // Overlapping areas share one traversal. Only the original area tests
  // below can read the distances, even when the range spans another area.
  const ranges=areas.map(({test,first,end})=>
    `if(${test}){beginPlot=min(beginPlot,${first});endPlot=${end};}`).join('\n')
  const points=areas.filter(a=>a.point!=='p').map(({point,first,end})=>
    `if(plot>=${first}&&plot<${end})localP=${point};`).join('\n')
  return `
const vec2 pavingVertices[${n}]=vec2[${n}](${edges.join(',')});
const ivec2 pavingBounds[${count}]=ivec2[${count}](${rings.join(',')});
float pavingDistance[${count}];
int beginPlot=${count},endPlot=0;
${ranges}
for(int plot=beginPlot;plot<endPlot;plot++){
  vec2 localP=p;
  ${points}
  ivec2 bounds=pavingBounds[plot];
  vec2 previous=pavingVertices[bounds.x+bounds.y-1];
  float reach=1e6,side=1.;
  for(int i=0;i<bounds.y;i++){
    vec2 a=pavingVertices[bounds.x+i],e=previous-a,w=localP-a;
    vec2 q=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
    reach=min(reach,dot(q,q));
    bvec3 c=bvec3(localP.y>=a.y,localP.y<previous.y,e.x*w.y>e.y*w.x);
    if(all(c)||all(not(c)))side=-side;
    previous=a;
  }
  pavingDistance[plot]=-side*sqrt(reach);
}
`+markings
}
