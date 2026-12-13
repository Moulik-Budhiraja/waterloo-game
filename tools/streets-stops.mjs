// A bus platform can be a line, a node, or both. Keep one roadside sign
// per stop. The roof centre often sits several metres before the pole.
// Figures are guide station and offset from the outer curb. OSM platforms
// are checked against both the 2025 and 2026 Waterloo spring flights.
import {shelterSize} from '../src/streets-data.ts'
import {local} from '../src/geo.ts'

const stops={
  columbia:[
    [3899,1,831.29,.71,828.62,4.824,'long'],
    [2531,-1,808.17,.75,811.81,4.949,'long'],
    [1094,-1,1023.5,.71],
    [2520,1,1051.4,.68],
    [1093,-1,1402.82,.72,1405.7,4.075,'long']
  ],
  hagey:[
    [4074,1,125.7,.76,122.8,5.932,'long'],
    [3872,-1,193.51,.68]
  ],
  phillip:[[3889,1,390.19,4.28,387.37,5.09,'long']],
  university:[
    [2780,1,699.25,.83,695.87,5.27],
    [1090,1,1061.28,.85,1034.9,6.06,'double'],
    [2676,-1,954.67,.83,960.32,4.78,'double'],
    [2675,-1,1495.4,3.506,1500.57,3.389,'long'],
    // The shorter east shelter shares stop 2675 with its larger neighbour.
    [null,-1,0,0,1513.16,3.372],
    [3943,1,1498.68,.89,1492.82,5.819,'long'],
    [2674,-1,1723.96,3.88,1728.43,4.21,'long'],
    [3945,1,1786.01,1.42,1785.24,4.35,'long'],
    [2673,-1,1976.92,.52,1979.74,4.86,'standing']
  ],
  westmount:[[2778,-1,1670.65,.772,1680.23,3.97,'long'],[4053,-1,2012.54,.78,2010.364,6.139,'long']]
}

export function stationStops(key,c,plan){
  const angle=(s,side)=>+c.forward(s,side).toFixed(4)
  const place=(s,side,v)=>c.pos(s,c.edge(s,side)+side*v)
  for(const [ref,side,s,sign,centre,v,label] of stops[key]||[]){
    if(s<c.start||s>c.end)continue
    if(ref!==null)plan.posts.push([...place(s,side,sign),angle(s,side),'bus',String(ref)])
    if(!centre)continue
    const p=place(centre,side,v),a=angle(centre,side)
    const {half,d}=shelterSize(label)
    const w=half+.417
    const q=(u,v)=>local(...p,a,u,v).map(x=>+x.toFixed(2))
    plan.posts.push([...p,a,'shelter',label])
    const pad=(l,r,back,front)=>plan.patches.push({surface:'concrete',p:[q(l,front),q(r,front),q(r,back),q(l,back)]})
    pad(-w,w,d+.25,-d-1.012)
    if(key!=='columbia'||ref===1093){
      const width=key==='university'&&v<4.51?1.512:4.12
      if(v>3.251)pad(-width,width,-d+.051,-v+.226)
    }
  }
}
