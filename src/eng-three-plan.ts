import type {EastSection} from './eng-east-plan.ts'
import type {Pt,Ring} from './geo.ts'

// E3 has two entrance elevations and a ramp between them. The large
// machine-shop floor starts level with the low landing of E2's north
// stair. The internal floor numbers follow the Facilities sheets.
export const northEntry=3.107,machineShop=4.702,offices=9.113,topOffice=13.341,overpass=14.93
export const cimEntry=3.951,cimUpper=7.811
export function threeHeight(x:number,z:number){
  return z>=83.271||z>76.291&&x>66.27||x>=101.799&&z>=73.697?machineShop:northEntry
}
export const e3Gate:Pt=[104.215,104.074]
export const e3Office:Ring=[
  [62.684,57.412],[62.684,76.291],[104.073,76.291],[104.073,62.633],
  [99.677,62.633],[99.677,57.837],[72.929,57.837],[72.929,57.412]
]
export const crossingStair:Ring=[
  [94.436,104.074],[94.436,109.359],[109.835,109.359],[109.835,104.074]
]
const vestibule:Ring=[
  e3Office[0],[62.684,83.463],[66.27,83.463],[66.27,76.291],...e3Office.slice(2)
]
const workshops:Ring=[
  [62.684,81.117],[55.014,81.117],[55.014,86.117],[62.684,86.117],
  [62.684,88.76],[55.014,88.76],[55.014,89.476],[46.742,89.476],
  [46.742,94.399],[12.521,94.399],[12.521,129.281],[21.751,129.281],
  [21.751,140.682],[30.727,140.682],[30.727,146.054],[17.603,146.054],
  [17.603,152.527],[9.024,152.527],[9.024,179.616],[58.371,179.616],
  [58.371,161.988],[78.131,161.988],[78.131,166.137],[91.174,166.137],
  [91.174,169.454],[108.58,169.454],[108.58,152.92],[114.359,152.92],
  [114.359,159.894],[135.648,159.894],[135.648,149.498],[129.575,149.498],
  [129.575,136.517],[125.509,136.517],[125.509,131.213],[116.976,131.213],
  [116.976,112.941],[107.958,112.941],[107.958,107.004],[109.564,107.004],
  [109.564,103.924],[113.413,103.924],[113.413,90.097],[112.831,90.097],
  [112.831,85.271],[107.966,85.271],[107.966,76.291]
]
const grade:Ring=[e3Office[0],...workshops,...e3Office.slice(2)]
// The low bridge is shared with 1846 on the E2 side of the court.
const second:Ring=[
  [62.684,71.353],...workshops,[66.27,76.291],[66.27,71.353]
]
const third:Ring=[
  e3Office[0],...workshops.slice(0,4),[62.684,107.93],[67.017,107.93],
  [67.017,112.626],[94.433,112.626],...crossingStair.slice(1),
  [104.073,104.074],...e3Office.slice(3)
]
export const three:Omit<EastSection,'origin'>={
  ref:'E3',grade,first:1,base:northEntry,roof:19.474,
  stops:[0,machineShop-northEntry,offices-northEntry,topOffice-northEntry,17.958-northEntry],
  doors:[[64.617,57.412,1.801,1],[104.073,75.625,1.011,1,machineShop-northEntry],
    [107.958,107.79,1.027,2],[116.976,130.039,1.856,2]],
  outline:n=>n===1?vestibule:n===2?second:n===3?third:e3Office
}

// The public south entrance opens into corridor 1832. Two fire stairs
// lead to the upper galleries. The large room west of 1830 is a lab.
const corners:Ring=[
  [21.035,58.615],[21.035,88.75],[21.262,89.241],[21.804,89.476],
  [54.206,89.476],[54.764,89.247],[55.014,88.76],[55.014,58.614],
  [54.772,58.083],[54.206,57.837],[21.812,57.837],[21.262,58.083]
]
const first:Ring=[
  ...corners.slice(0,6),[55.014,88.76],[62.684,88.76],[62.684,86.117],
  [55.014,86.117],...corners.slice(7)
]
export const cim:Omit<EastSection,'origin'>={
  ref:'CIM',grade:first,first:1,base:cimEntry,roof:21.518,
  stops:[0,cimUpper-cimEntry,11.479-cimEntry,15.187-cimEntry],
  doors:[[39.162,89.476,1.713,1]],
  outline:n=>n===1?first:corners
}
