import {ALBERT_203,ALBERT_222,ALBERT_228,ALBERT_239,UNIVERSITY_131,BOWL,IN_OUT,DEPOT,GLADIATOR,ROYALE} from '../src/city-albert-plan.ts'

// Reuse the upper perimeter as the control line for each row. Commercial
// openings are reconstructed from address points, operator photos and the
// regional food premises registry. The internal demising walls are estimates.
export function albertShops(blocks,shops,tenant,areas,floor,apron){
  const carve=(id,rise,...rows)=>floor(blocks,shops,tenant,id,rise,rows)
  const panel=(from,to,inset=0)=>({from,to,inset,units:[]})
  const walk=(level,n,d,beds=[])=>{
    if(level)apron(areas,{rows:[level.rows[n]]},d,beds)
  }
  // 131 University. On the landlord's photo there are two twin doors
  // separated by the metal sculpture. The left one leads to Pizza Depot.
  // A recessed wall behind the piers runs under the west balconies.
  const u=carve(UNIVERSITY_131,4.986,
    {from:7,to:2,inset:1.01,units:[[DEPOT,-3.978,4.062,13.692,9.21]]},
    panel(3,4),panel(4,5,3.89))
  walk(u,0,9.39,[[2.95,5.007,2.841,5.278]])
  walk(u,1,8.06,[[-4.403,-2.475,1.463,3.90]])
  walk(u,2,5.721)
  // 203 Albert has a chamfer and separate entrances on both streets.
  // Unit 2 is on the east frontage, beside the five metre corner bay.
  const a=carve(ALBERT_203,4.835,
    {from:3,to:4,units:[[ROYALE,-6.147,11.992,10.402,10.374]]},
    panel(4,5),panel(7,8))
  walk(a,0,6.61,[[-10.73,-7.624,2.282,4.31],[6.213,10.736,2.267,4.31]])
  walk(a,1,6.99)
  walk(a,2,6.78,[[-11.437,-7.186,2.23,4.308],[-1.907,1.696,2.23,4.308],[8.75,11.932,2.23,4.308]])
  // Both east-side properties have their backs at the edge of the world.
  // The entrances face the public walk or the parking apron. Keep all of
  // each public room, including the service wall, inside the playable circle.
  const g=carve(ALBERT_222,4.536,
    {from:5,to:6,units:[[GLADIATOR,-9.762,3.539,16.11,10.516]]},
    panel(0,1))
  walk(g,0,3.544)
  walk(g,1,4.192)
  const b=carve(ALBERT_228,3.779,
    {from:0,to:1,units:[[BOWL,3.03,13.982,12.082,12.392]]})
  walk(b,0,4.319)
  const c=carve(ALBERT_239,4.186,
    {from:9,to:10,units:[[IN_OUT,-9.815,5.923,9.95,11.908]]},
    panel(11,12),panel(13,14))
  walk(c,0,4.925)
  walk(c,1,6.69)
  walk(c,2,4.95)
}
