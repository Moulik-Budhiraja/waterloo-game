import type {Pt,Ring} from './geo.ts'
import type {Drive,Paint} from './streets-data.ts'

// Waterloo archive 44 (spring 2026), checked against 43 for the tower
// shadow. The south zebra is behind the crossride, ahead of the bike box.
const rear:Pt=[851.09,-393.14],edge:Pt=[857.65,-398.39]
export const leftArrows:Pt[]=[[856.27,-389.27],[876.38,-364.42]]
export const southBox:Paint[]=[
  {kind:'green',w:4.08,p:[[849.70,-394.88],[856.26,-400.13]]},
  {kind:'white',w:.16,p:[[848.37,-396.54],[854.93,-401.79]]},
  {kind:'green',w:1.52,p:[[834.78,-403.53],[848.08,-410.47]]}
]
export function universityPaint(item:Paint):Paint|undefined{
  const {p,w,kind}=item
  const [x,z]=p[0]
  // Keep the west approach centreline clear of the road mesh without
  // cutting through a planted sole beside the left-turn queue.
  if(kind==='yellow'&&x===660.14&&z===-323.7)return {...item,rise:.00024}
  if(x===803.01&&z===-394.14)return {...item,p:[...p.slice(0,-1),[820.03,-403.51]]}
  if(x<818||x>854||z< -433||z> -396)return item
  // The two far bars cross the southwest curb onto the concrete apron.
  if(kind==='cross'&&w===.439&&x>=827.72&&x<=828.39&&z> -403)return
  if(x===835.45&&z===-432.01)return
  if(kind==='cross'&&w===.445&&x>=836.8&&x<=846.13&&z>=-411.91&&z<=-403.11){
    const i=Math.round((x-836.8)/.6665)
    const a=841.69+.765*i,b=-398.03-.43*i
    return {...item,p:[[a,b],[a+1.16,b+2.06]]}
  }
  if(x===845.68&&z===-404.76)return {...item,p:[rear,edge]}
  // Keep the approach lines out of the crossing and the bike box.
  // The generated yellow centre line sat on top of the white divider,
  // hiding the northbound left turn pocket. Carry it one lane west
  // then taper back alongside the dashed divider and the cycle lane.
  if(x===845.53&&z===-404.64){
    const shifted=p.slice(5).map(([u,v],i):Pt=>{
      const f=Math.max(0,Math.min(1,(23-i)/11))
      return [u-2.37*f,v+1.90*f]
    })
    return {...item,p:[rear,...shifted]}
  }
  if(x===845.76&&z===-404.82)return {...item,p:[[853.59,-395.14],...p.slice(5)]}
  if(x===850.4&&z===-404.83)return {...item,p:[[856.47,-397.45],...p.slice(4)]}
  if(x===842.16&&z===-398.22||x===842.66&&z===-398.62)return {...item,p:p.slice(2)}
  if(x===843.02&&z===-397.25)return
  return item
}

// Leave the north ramp mouths open instead of running the raised returns
// across the last bars. Preserve the adjoining curve and its tangent.
export function universityCurb(line:Ring){
  const [x,z]=line[0]
  if(x===844.32&&z===-429.73)return [[841.95,-429.49],[840.12,-429.34],[837.95,-430.05],[837.40,-430.84]] as Ring
  if(x===825.88&&z===-402.91)return [[828.53,-403.19],...line.slice(3)] as Ring
  if(x===848.98&&z===-410.09)return line.slice(0,-1)
  if(x===820.66&&z===-423.93)return [[820.45,-421.12],[820.66,-419.83],[820.63,-418.62],...line.slice(5)] as Ring
}

export function universityDrive(line:Drive):Drive{
  if(line.name!=='Albert Street'||!line.stops.some(([s])=>s===1238.82))return line
  // Northbound front bumper at the rear edge of the advance bike box.
  return {...line,stops:line.stops.map(([s,g,o])=>[s===1238.82?s-12.62:s,g,o])}
}
