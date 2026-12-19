import type {Paint} from './streets-data.ts'
import type {Pt,Ring} from './geo.ts'

// West crossing of Spring at Fountain. Keep the original gutter axis.
// Lower each rounded return and the adjoining part of Spring's curb.
export function fountainLanding(line:Ring):{flush:Ring,raised?:Ring}|undefined{
  const first=line[0],last=line.at(-1)!
  if((first[0]===1302.49&&first[1]===107.95&&last[0]===1301.64)||
     (first[0]===1303.09&&first[1]===116.9&&last[0]===1304.42))return {flush:line}
  const north=first[0]===1301.64&&first[1]===109.25
  if(!north&&!(last[0]===1303.09&&last[1]===116.9))return
  const [x,z]=north?first:last,[u,v]=north?line[1]:line.at(-2)!
  const t=1.12/Math.hypot(u-x,v-z)
  const joint:Pt=[x+(u-x)*t,z+(v-z)*t]
  return north?{flush:[first,joint],raised:[joint,...line.slice(1)]}:
    {flush:[joint,last],raised:[...line.slice(0,-1),joint]}
}

// City drawing 15-1599 gives 2.50 m clear between 100 mm lines and
// 1 m to the stop bar. Fit the unequal ends to the in-game catch basins.
export function fountainPaint(item:Paint):Paint{
  const {kind,p,w}=item
  if(kind!=='white'||p.length!==2)return item
  const [x,z]=p[0]
  if(w===.154&&x===1304.71&&z===116.41)return {...item,w:.10,p:[[1305.14,118.90],[1303.07,108.15]]}
  if(w===.154&&x===1302.17&&z===116.89)return {...item,w:.10,p:[[1302.00,116.36],[1300.85,110.38]]}
  if(w===.39&&x===1300.57&&z===113.48)return {...item,w:.60,p:[[1299.99,113.06],[1300.64,116.44]]}
  return item
}
