import {local,type Pt,type Ring} from './geo.ts'

// The map combines 139 and 141 Father David Bauer. The ground plan has
// three distinct parts. A low connecting hall and chapel sit between an
// angled five-storey apartment block and the long east residence.
export const luther=156065044
export const villageOrigin:Pt=[555.836,683.688]
export const villageYaw=.534413
export const vPoint=(u:number,v:number)=>local(...villageOrigin,villageYaw,u,v)
export const vLocal=(x:number,z:number)=>local(0,0,-villageYaw,x-villageOrigin[0],z-villageOrigin[1])
export const northTurn=-.176994,southTurn=.176006
export const northPoint=(x:number,z:number)=>local(0,0,northTurn,x,z)
export const southPoint=(x:number,z:number)=>local(0,0,southTurn,x,z)
const N=northPoint,S=southPoint

export const atriumFloor=-1.826,atriumEave=12.493,atriumTop=16.344
export const sunFloor=-1.807,sunEave=12.727,commonsRoof=1.964

// Begin at the northeast end, proceeding around the entrance court.
// The long north and south runs are ten degrees either side of the
// bearings of the central wing and the Sunshine Centre.
export const atriumOutline:Ring=[
  N(-12.586,-55.46),N(-74.19,-55.46),N(-74.19,-34.607),N(-60.379,-34.607),
  N(-60.379,-31.77),N(-49.344,-31.77),N(-49.344,-34.607),N(-28.73,-34.607),
  [-22.338,-23.32],[-25.712,-23.32],[-25.712,-19.754],[-28.325,-19.754],
  [-28.325,-3.316],[-25.712,-3.316],[-25.712,.629],[-22.338,.629],
  S(-25.212,12.323),S(-46.249,12.323),S(-46.249,9.428),S(-57.328,9.428),
  S(-57.328,12.323),S(-69.785,12.323),S(-69.785,33.041),S(-6.867,33.041),
  [-1.946,28.876],[-1.946,3.172],[-1.946,.608],[3.247,.608],
  [3.247,-2.716],[4.043,-2.716],[4.043,-19.397],[3.247,-19.397],
  [3.247,-23.496],[.113,-23.496],[.113,-44.794],[-4.469,-44.794]
]
export const sunOutline:Ring=[
  [45.234,-25.173],[45.234,-9.124],[47.514,-9.124],[47.514,5.887],
  [38.153,5.887],[38.153,24.982],[46.31,24.982],[48.387,26.667],
  [48.387,41.876],[46.401,41.876],[46.401,49.738],[44.169,49.738],
  [44.169,62.847],[50.378,62.847],[50.378,64.856],[57.738,64.856],
  [57.738,62.847],[65.797,62.847],[65.797,49.738],[65.294,49.738],
  [65.294,41.876],[63.77,41.876],[63.77,26.16],[65.703,25.036],
  [65.703,-25.173]
]
export const hallOutline:Ring=[
  [-1.946,3.172],[-1.946,28.876],[2.579,28.876],[2.579,47.843],
  [16.33,47.843],[16.33,51.864],[21.39,51.864],[23.481,54.051],
  [27.632,54.051],[29.697,51.864],[36.926,51.864],[36.926,44.046],
  [34.121,41.232],[34.121,37.173],[36.926,34.361],[36.926,24.982],
  sunOutline[5],sunOutline[4],[38.153,.467],[12.567,.467],
  [10.621,-1.502],[8.516,-1.502],[3.714,3.172]
]
export const lutherOutline:Ring=[
  ...atriumOutline.slice(0,25),...hallOutline.slice(2,16),
  ...sunOutline.slice(6),...sunOutline.slice(0,5),...hallOutline.slice(18),hallOutline[0],
  ...atriumOutline.slice(26)
]

export const portico:Pt=[-28.325,-11.535]
export const foyer:Pt=[25.557,54.051]
export const rotunda:Pt=[25.845,14.694]

// The entrance loop encloses a long garden, crossed by the walkway
// between the visitor stalls and the east side of the residence.
export const sunBeds:Ring[]=[
  [[16.503,71.362],[16.854,69.886],[17.836,68.248],[19.461,67.046],[21.538,66.253],[23.744,66.264],[23.702,71.311]],
  [[27.964,71.288],[28.006,66.298],[30.318,66.531],[32.377,67.564],[33.958,69.283],[34.662,71.229]],
  [[16.48,74.085],[23.724,74.065],[23.607,82.315],[26.066,82.311],[26.743,86.81],[21.262,86.047],[18.624,84.746],[16.988,82.368],[16.488,80.173]],
  [[28.191,74.093],[34.651,74.062],[34.576,81.957],[33.707,84.011],[31.815,85.376],[28.369,86.891]],
  [[34.581,55.92],[39.966,55.976],[39.946,59.811],[38.693,58.117],[37.135,57.635],[34.493,57.385]],
  [[29.848,51.723],[36.915,51.671],[36.974,45.512],[40.397,45.717],[40.312,54.147],[27.911,54.057]]
]
export const sunTerrace={x:11.892,z:47.843,w:7.954,d:3.866}
