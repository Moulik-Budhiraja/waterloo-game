import {local,type Ring} from './geo.ts'

// Coordinates follow the long wings and the two parking aisles retained in
// the spring 2026 orthophoto. The south end of the site is still occupied
// by parked vehicles. Only the area inside the temporary gate is aggregate.
export const lotAYaw=-.339
export const lotAWorld=(u:number,v:number)=>local(373,9,lotAYaw,u,v)
const boundary:Ring=[
  [-65.16,-28.04],[-58.71,-28.3],[-54.29,-40.54],[-34.45,-45.88],[-17.89,-45.87],
  [54.47,-24.22],[69.29,-17.11],[67.68,3.67],[60.01,9.89],[57,22.14],
  [14.75,22.42],[14.75,31.12],[-22.29,30.53],[-34.43,29.62],[-34.83,19.17],
  [-52.49,18.75],[-52.72,-3.66],[-65.16,-5.33]
]
export const lotAYard:Ring=boundary.map(([u,v])=>lotAWorld(u,v))
