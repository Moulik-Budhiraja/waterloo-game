import type {Ring} from './geo.ts'

// West Connector at Clair Lake. Trace the yellow line on Waterloo's spring
// 2026 orthophoto (layer 44). Blend back to the existing path at both ends.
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

// Ease the gravel into the aerial tangent while retaining the Craigleith end.
export const westTie=roundBend(roundBend([
  [-1031,745.33],[-1029.5,746.35],[-1027.5,747.33],[-1024,748.90],[-1021.55,750.08],trace[0]
]))
