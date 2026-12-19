import {porterLocal,porterPoint,porterYaw} from '../src/porter-plan.ts'
import {artsLamps,artsLawn,beds,courtTrees,pride,treeSize} from '../src/arts-quad.ts'
import {clamp,local} from '../src/geo.ts'
import {inset,pathPoint} from '../src/two-row-path.ts'

// The dark, oblong patch east of the library is a paved terrace.
// Its heights and layout follow the two flyovers and the ground approach.
export const youngTrees=()=>courtTrees.map(([u,v],i)=>{
  const [x,z]=porterPoint(...local(...pride.p,pride.a,u,v)),s=treeSize.spread*(1+.06*(i%3-1))
  return [+x.toFixed(2),+z.toFixed(2),+(treeSize.h*(1+.05*(i%4-1.5))).toFixed(2),0,s,s]
})

export function commons(field,ix,trees,props){
  const remove=(a,match)=>{
    for(let i=a.length-1;i>=0;i--){
      const [x,z]=porterLocal(a[i][0],a[i][1])
      if(match(x,z,a[i][2]))a.splice(i,1)
    }
  }
  remove(trees,(x,z)=>x>8.94&&x<55.6&&z>36&&z<60)
  trees.push(...youngTrees())
  remove(props,(x,z,t)=>t==='bench'&&x>20&&x<56.9&&z>32.7&&z<61||
    x>7&&x<31&&z>42&&z<70&&(t==='table'||t==='rack')||
    t==='bench'&&Math.abs(x)<7&&z>30&&z<33.7||
    t==='lamp'&&(x>-19&&x<57&&z>24&&z<60||artsLamps.some(([a,b])=>Math.hypot(x-a,z-b)<2.7)))
  for(const [x,z] of artsLamps)props.push([...porterPoint(x,z),'lamp',porterYaw])
  for(let i=-4;i<=39;i++)for(let j=9;j<=47;j++){
    const [x,z]=porterLocal(2*i,2*j)
    const d=Math.max(23.1-x,x-58.1,33.5-z,z-61.14)
    if(d>=4.8)continue
    // The paved terrace is almost level. The strip of turf and the
    // diagonal walkway fall independently along the base of the letters.
    const terrace=5.658-.002*(x-36)
    const walk=5.29-.0177*(z-50)+.011*(x-52)
    const t=clamp((x-48.46+.338*(z-39))*.72,0,1)
    const f=clamp(1-d/4.8,0,1)
    const k=ix(i,j)
    field[k]+=f*f*(3-2*f)*(terrace+t*(walk-terrace)-field[k])
  }
}

// Edges of the Two Row Path beside the letters, from the spring 2026 aerial.
// The walk is 6.3 m wide. The mapped lawn to the east began 1.5 to 2 m too far
// back, so it is carried in to the edge of the route. The west edge runs from
// the wedge seat to the end of the bench wall.
// See tools/world/findings/fix-model-campus-lamp-1/README.md.
const walkWest=[[26.64,21.9],[39.95,39.42],[41.5,38.5],[28.5,21.3]]
const walkEast=[[23.15,4.29],[23.1,5.9],[23.81,7.72],[45.59,36.39],[66.87,62.02],[67.6,61.9],[48.5,35.2],[36.7,19.8],[28,8.8],[23.8,3.9]]

// The east cross walk meets the path 1.2 m further south than it was mapped.
// Its north edge runs from z 63.1 to 63.6 in the spring 2026 aerial, not 62.0,
// so lawn is carried down to it from the narrower east edge of the path.
// Distances are along and across the fitted line of src/two-row-path.ts.
const lawnEdge=inset-3.08
export const crossLawn=[pathPoint(56.8,lawnEdge),pathPoint(58.5,lawnEdge),[82.3,63.5],[83.4,61.5]]

export function commonsSurfaces(g,{fill,stroke,colors}){
  const area=(polygon,c=colors.paved)=>fill(g,polygon.map(([x,z])=>porterPoint(x,z)),null,c)
  const path=(points,w)=>stroke(g,points.map(([x,z])=>porterPoint(x,z)),w,colors.paved)
  area([[-4.632,24.41],[4.493,24.41],[4.597,34.324],[15,34.343],
    [14.61,31.426],[23.235,31.347],[25.453,34.067],[51.59,33.93],[55.318,39.452],
    [58.044,62.931],[52.436,63.138],[49.372,60.31],[41.427,60.436],
    [30.222,54.099],[25.346,72.194],[-8.263,69.18],[-8.681,58.017],[-7.839,43.815],
    [-8.98,40.508],[-9.778,34.508],[-4.591,34.509]])
  path([[-29,37.602],[21.908,37.582],[34.136,37.501]],6.147)
  path([[24.45,65.75],[29.399,49.35],[37.402,22.21]],5.565)
  // Starts past the bench wall. Further north its round end cut into the bed
  // and ran under the lamp there.
  path([[54.5,38.07],[55.259,41.164],[59.222,63.291],[60.884,72.436]],5.949)
  fill(g,walkWest,null,colors.paved)
  fill(g,walkEast,null,colors.grass)
  fill(g,crossLawn,null,colors.grass)
  area([[3.49,46.12],[7.375,40.337],[11.957,40.541],[10.522,44.26],[5.382,49.921]],colors.garden)
  area([[26.544,50.362],[30.614,52.072],[27.144,64.114],[23.22,62.463]],colors.garden)
  area([[26.024,31.319],[25.306,34.017],[23.162,34.071],[23.736,31.044]],colors.garden)
  for(const p of beds)area(p,colors.garden)
  area(artsLawn,colors.grass)
}
