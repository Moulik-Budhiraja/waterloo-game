import {placement} from './fitments.mjs'
import {bounds} from '../../src/geo.ts'

const round=v=>Math.round(v*1000)/1000
const point=(p,t)=>p[0].map((_,i)=>round((1-t)**3*p[0][i]+3*t*(1-t)**2*p[1][i]+3*t*t*(1-t)*p[2][i]+t**3*p[3][i]))
export function bezier(p,n=8){
  return Array.from({length:n+1},(_,i)=>point(p,i/n))
}

function extrapolate(rows,dir){
  const [p,q]=dir>0?[rows.at(-1),rows.at(-2)]:[rows[0],rows[1]]
  return p.map((v,i)=>v.map((x,j)=>round(2*x-q[i][j])))
}
// On the 101 sheet the first six ranks share a middle. At the elevation
// of the seventh rank, a third radial stair splits the middle bank.
// The 301/302 sheet keeps the aisle up against the shared wall.
export function couttsRows(page,b,n){
  const tr=placement(b)
  const arcs=page.vectors.filter(p=>p[0]===.24&&p.length===9).map(p=>tr(p,1))
    .filter(p=>{const [x,z,u,v]=bounds(p);return x>15.78&&u<31.03&&v-z>1.732&&z>=-16.4&&v<=14.544})
    .map(p=>p[0][1]<p[3][1]?p.reverse():p)
  const group=(filter,count,label)=>{
    const rows=arcs.filter(p=>filter(...p[0],...p[3])).sort((p,q)=>p[0][0]-q[0][0]).map(p=>bezier(p,6))
    if(rows.length!==count)throw Error(label+' expected '+count+' curves and found '+rows.length)
    return rows
  }
  if(n===1){
    const side=group((x,z,u,v)=>x>17.49&&x<24.86&&v>1.67&&z-v>2.44,12,'side bank')
    const front=group((x,z,u,v)=>x<24.02&&z>0&&v< -2.29,6,'centre')
    const middle=group((x,z,u,v)=>x>24.2&&x<28.6&&v>-.49&&v<-.36,6,'rear')
    side.push(extrapolate(side,1));middle.push(extrapolate(middle,1))
    return [side,front,middle]
  }
  if(n===3){
    const tier=group((x,z,u,v)=>z>8&&x>17.56&&x<22.09&&Math.abs(v+.633)<.04,8,'upper bank')
    tier.unshift(extrapolate(tier,-1))
    return [tier]
  }
  return []
}
