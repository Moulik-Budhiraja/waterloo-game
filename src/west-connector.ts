import type {Ring} from './geo.ts'

// West Connector at Clair Lake. Trace the yellow line on Waterloo's spring
// 2026 orthophoto (layer 44).
const trace:Ring=[
  [-1020.05,751.14],[-1016,754],[-1011,757.75],[-1006,761.60],
  [-1003.85,763.13],[-1001.35,764.31],[-999.86,765.22],[-998.36,765.73],
  [-996.86,765.94],[-994.86,765.85],[-992.86,765.46],[-990.85,764.77],
  [-988.85,763.88],[-986.84,762.69],[-983.83,760.71],[-980.82,758.62],[-978,756.2]
]
export const connectorWidth=3.2

// Round each chord junction for the eye-level stripe and the asphalt alike.
function roundBend(points:Ring){
  const result:Ring=[points[0]]
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    for(const t of [.25,.75])result.push([x+(u-x)*t,z+(v-z)*t])
  }
  result.push(points[points.length-1])
  return result
}
export const connectorBend=roundBend(roundBend(trace))

// Spring 2026 layer 44, trail records 630 and 556. The visible yellow
// starts inside the Craigleith sidewalk and ends short of the lake fork.
// Keep the surveyed bend intact, including its two endpoint tangents.
export const westTie=roundBend(roundBend([
  [-1027.32,746.43],[-1024,748.46],[-1021.55,750.08],trace[0]
]))
const lakeSide=roundBend(roundBend([
  trace[trace.length-1],[-976.9,755.30],[-963,745.29],[-953,737.99],
  [-943,731.55],[-933,725.56],[-922.55,720.65],[-917.53,718.73],
  [-912.52,717.13],[-907.52,716.04],[-902.51,715.86],[-897.51,716.20],
  [-892.52,717.25],[-887.52,719.00],[-882.53,720.98],[-872.55,725.25],
  [-867.57,727.70],[-862.58,731.37],[-857.61,736.01],[-852.64,741.75],
  [-847.67,748.58],[-842.51,755.61]
]))
export const connectorStripe:Ring=[...westTie,...connectorBend.slice(1),...lakeSide.slice(1)]
export const connectorPavement:Ring=[
  [-1035.63,741.42],[-1033.17,742.94],...connectorStripe,[-839.39,760.27],[-836.94,762.3]
]
export const approachWidth=2.9
