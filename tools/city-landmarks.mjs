// Separate the upper floors of multi-tower buildings from their shared
// bases. East/south metres in the street frame, registered to the City
// building register and the 2025 and 2026 orthophotos. The street frame
// keeps small parts such as the setbacks along Phillip legible.
import {local,winding} from '../src/geo.ts'

function plane(x,z,a){
  return points=>{
    const p=points.map(([u,v])=>local(x,z,a,u,v).map(n=>+n.toFixed(2)))
    return winding(p)>0?p.reverse():p
  }
}
const columbia=plane(297.43,-750.2,.48)
const north=[[12.08,-27.94],[12,-56.72],[-11.64,-56.66],[-11.56,-27.88]]
const south=[[12.84,28.42],[-13.13,28.59],[-12.93,58.51],[13.03,58.34]]
export function surveyOutline(id){
  if(id===957225261)return columbia([...north,[-6.97,-27.89],[-6.21,28.55],...south.slice(1),south[0]])
}

// Albert Street and the rear entrances on Batavia Place. The 316 outline
// comes from the building register (39701), the north neighbour from the
// following spring's flight. The latter had no matching OSM outline.
export function batavia(){
  const first=plane(575.94,-788.72,.49),second=plane(570,-780,.49)
  return [
    {id:218039701,name:'316 Batavia Place',p:first([
      [-10.33,21.13],[-9.32,-.68],[33.88,1.27],[34.58,-18.88],[-28.74,-21.13],[-28.69,-15.66],
      [-31.91,-15.63],[-32.03,-7.81],[-33.74,-8.14],[-34.58,3.93],[-26.56,15.01],[-20.95,15.18],[-21.13,20.8]
    ])},
    {id:218039702,name:'333 Albert Street',p:second([
      [-26,-49],[-25,-31],[-6,-30],[-6,-28],[38,-27],[38,-32],[44,-32],[46,-61],
      [29,-62],[28,-45],[17,-45],[17,-47],[-6,-48],[-6,-50],[-17,-50],[-17,-48]
    ])}
  ]
}

// Small outbuildings missing from the original outlines. Each was checked
// against both spring flights. The front faces the access drive or pool.
// Use the register's object number in a separate range from OSM relations.
export function outbuildings(){
  const garages=[
    [28714,900.1,-233.1,.6817,19.41,6.86],
    [24016,927.6,-244.03,2.218,6.41,7.96],
    [29516,615.65,-522.49,2.012,4.81,13.12],
    [29515,621.76,-518.75,2.022,5.21,9.57],
    [34588,643.7,-636.33,-1.067,7.49,6.99],
    [32217,455.37,-772.23,-1.108,4.33,8.02],
    [21242,-392.32,871.07,2.257,9.92,4.35,'shed'],
    [40346,-731.19,546.14,.074,6.85,3.23,'shed']
  ]
  return garages.map(([id,x,z,yaw,w,d,kind='garage'])=>{
    const frame=plane(x,z,yaw)
    return {id:-90000000-id,p:frame([[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]),
      entries:frame([[0,d/2]]),kind}
  })
}

// Common podium plus upper storeys. The 2020 Regional Building Permit
// Activity report gives 25 storeys for 203 Albert with a four-storey base.
// For Society 145 the owner's 20/23 split agrees with the visible rows of
// windows. Here the register alone would understate both towers.
function phases(levels,height,volumes){
  return {
    podium:[levels,height],
    parts:volumes.map(([p,n,h,style])=>({p,from:height,h,levels:n-levels,style}))
  }
}
const rect=(frame,x0,z0,x1,z1)=>frame([[x0,z0],[x0,z1],[x1,z1],[x1,z0]])
export function towers(id){
  if(id===553423731){
    const icon=plane(269.85,-688.08,.498)
    return phases(6,19.65,[
      [rect(icon,-31.69,-64.03,1.85,-41.47),25,76.92],
      [rect(icon,-30.44,41.39,1.1,64.05),25,76.92]
    ])
  }
  if(id===957225261)return phases(6,19.98,[
    [columbia(north),20,61.94],[columbia(south),23,70.97]
  ])
  if(id===1173519103){
    const albert=plane(761.36,-490.62,.48)
    return phases(6,20.23,[
      [rect(albert,-11.1,-35.82,12.11,-16.73),13,41.92],
      [rect(albert,-10.66,17.18,12.78,32.09),13,41.92]
    ])
  }
  if(id===1086329663){
    const albert=plane(828.48,-369.08,.678)
    return phases(4,14.82,[[rect(albert,-9.59,-6.34,12.06,18.54),25,77.79]])
  }
  if(id===741764664||id===741764665){
    const sun=id===741764664?plane(695.73,-507.89,.48):plane(726.03,-453.7,.48)
    const offset=id===741764664?0:-1.14
    const p=sun([[-9.36+offset,-16.92],[-9.36+offset,7.19],[-5.24+offset,7.19],[-5.24+offset,15.86],[8.72+offset,15.86],[8.72+offset,-16.92]])
    return phases(6,19.85,[[p,13,41.18]])
  }
  // 2018 class-6 returns distinguish two narrower tower plates from
  // the low roofs facing Albert. The first has a clipped southwest corner.
  if(id===438272087){
    const albert=plane(840.82,-457.94,.49)
    const p=albert([[-11.42,-13.527],[-11.42,11.36],[-10.964,11.36],
      [-10.964,12.987],[-7.898,12.987],[-7.898,14.58],[9.556,14.58],[9.556,-13.527]])
    return phases(3,10.968,[[p,12,39.701]])
  }
  if(id===438272086){
    const albert=plane(812.21,-504.64,.49)
    return phases(4,13.419,[[rect(albert,-9.35,-16.268,11.531,8.033),12,39.177]])
  }
  if(id===760090114){
    const lester=plane(638.46,-396.9,.49)
    return phases(6,19.7,[[rect(lester,-9.88,-11.37,13.85,10.89),12,38.44]])
  }
  if(id===204016365){
    const lester=plane(661.67,-267.56,.644)
    return phases(2,7.97,[[rect(lester,-9.68,-13.46,9.91,31.73),16,48.52]])
  }
}

// Measured palette and window arrangement of distinct buildings. Storey
// overrides here are for photographed split levels and conflicting records.
// Ordinary housing elsewhere uses the independent roof and storey survey.
const sites=[
  ['icon',0x303946,[553423731]],
  ['society',0x45484c,[957225261]],
  ['phillip',0xd1cabb,[466403500,1061535234,718222610,760268547]],
  ['suites',0x354459,[741764663,741764664,741764665]],
  ['albert',0x929ba4,[1173519103]],
  ['corner',0x585b66,[1086329663]],
  ['red',0xb34835,[438272086]],
  ['yellow',0xcba545,[741767824]],
  ['sage',0x68554f,[553423729]],
  ['sage6',0x706968,[563363874]],
  ['lester',0xc4b7aa,[204014208]],
  ['lester',0xbd9588,[204016364]],
  ['lester',0xc7ab97,[204016365]],
  ['lester',0xad9b90,[760090114]],
  ['myrez',0xccc8ba,[421343149]],
  ['uwp',0xa38a6b,[45845764,143668849]],
  ['court',0x975e46,[145078340,145078401,145078448,145078454]],
  ['jerome',0xa65b46,[440380006]],
  ['king',0xa56240,[148285604,270412928]],
  ['rev',0x915d41,[43250588,43250589]],
  ['minota',0x92725c,[43250609]],
  ['campus',0x9b6e53,[43250613,193324874]],
  ['fenwick',0x8d8173,[718222524]],
  ['co-op',0xa06748,[133945832,133945830,133945831,102752691,43250648,43250649,742358011,742358012]],
  ['beechmount',0xbe826d,[67691634]],
  ['keats',0xd8d4c9,[143669021]],
  ['old',0x8a533e,[67691550,67691689,67691615]],
  ['old',0xc09570,[43352674]],
  ['old',0xaf7c5d,[145388258,67691587,43325843]],
  ['onyx',0x585f64,[740014902,740014903]],
  ['cooperage',0xb8b3a7,[740014905,308512469,990647552,1289437892]],
  ['hub',0x485f76,[693974815,693974816,693974817,693974818,693974819,693974820,693974821,693974822,710344442,710344443,710344444]],
  ['office',0xc5c1b2,[133938872,133938873,170098021]],
  ['office',0xabaeaf,[28196791,170097693]],
  ['office',0x947f72,[67691661]],
  ['civic',0x956d52,[156064984]],
  ['courtyard',0x954c39,[155037254]],
  ['midrise',0x9fa29b,[218039701]],
  ['midrise',0x829d96,[218039702]]
]
export const finishes=new Map(sites.flatMap(([style,wall,ids])=>ids.map(id=>[id,{style,wall}])))
