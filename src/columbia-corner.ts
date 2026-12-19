import type {Paint} from './streets-data.ts'
import type {Ring} from './geo.ts'

// Columbia and Westmount, lake side. Spring 2026 Waterloo orthophoto,
// layer 44. Stop the raised section short of both ladder crossings.
export const lakeCurb:Ring=[
  [-1292.91,-75.2],[-1294.51,-74.51],[-1296.32,-74.02],[-1298.02,-73.73],
  [-1299.82,-73.64],[-1301.72,-73.75],[-1303.52,-74.16],[-1305.22,-74.87]
]
export const lakeWalk:Ring=[
  ...lakeCurb,[-1307.5,-76.8],[-1305.94,-78.86],[-1300,-76.31],
  [-1297.6,-76.44],[-1295.2,-77.05],[-1291.1,-79.03],[-1289.9,-76.68]
]

// Southeast return, traced from the same image. The two ramps meet
// on the bend. Tie back into the surveyed approaches beyond the curve.
const westmount:Ring=[
  [-1256.61,-30.68],[-1261.4,-35.06],[-1265.25,-38.86],[-1267.63,-41.88],
  [-1269.13,-44.55],[-1270.16,-47.18],[-1270.73,-49.68]
]
export const cornerDrop:Ring=[
  westmount.at(-1)!,[-1270.92,-51.25],[-1270.94,-52.75],[-1270.57,-54.25],
  [-1270.12,-55.73],[-1269.55,-57.2]
]
const columbia:Ring=[
  cornerDrop.at(-1)!,[-1268.82,-59.37],[-1267.27,-61.32],[-1265.28,-63.09],
  [-1262.9,-64.62],[-1259.78,-66.17],[-1255.95,-69.11]
]
const edge=[...westmount.slice(0,-1),...cornerDrop,...columbia.slice(1)]
export const cornerRoad:Ring=[
  ...edge,[-1263,-68],[-1284,-61],[-1285,-49],[-1276,-43],[-1263,-32]
]
export const crossingApron:Ring=[
  ...edge.slice(1,-3),[-1265.8,-61.53],[-1265.2,-60.1],[-1266.65,-57.88],
  [-1267.35,-55.6],[-1267.68,-53.8],[-1267.76,-51.7],[-1267.44,-50.12],
  [-1266.72,-47.3],[-1265.3,-44.32],[-1263.5,-41.7],[-1260.25,-37.48]
]
export function southeastCurb(line:Ring):Ring|undefined{
  const [x,z]=line[0],[u,v]=line.at(-1)!
  if(x===-1279.52&&z===-50.3)return []
  if(x===-1274&&z===-60.6)return [...columbia,...line.slice(5)]
  if(u===-1278.28&&v===-48.98)return [...line.slice(0,-8),...westmount]
}

// Continue the existing ladders on their respective axes to the new lip.
export const cornerBars:Paint[]=[]
for(let i=1;i<=5;i++){
  const x=.76*i,z=.82*i
  cornerBars.push({kind:'cross',w:.52,p:[[-1274.59+x,-60.03+z],[-1276.6+x,-58.39+z]]})
  const u=1.17*i,v=-.624*i
  cornerBars.push({kind:'cross',w:.52,p:[[-1277.48+u,-47.68+v],[-1278.85+u,-49.89+v]]})
}

// Southwest end of the same crossing. Flare the two-metre walk to
// the full stripe width and carry the asphalt under the last stripe.
const lip:Ring=[[-1296.61,-40.8],[-1294.79,-37.86]]
export const southwestRoad:Ring=[...lip,[-1292.25,-39.3],[-1294.1,-42.22]]
export const southwestWalk:Ring=[
  ...lip,[-1297.48,-36.54],[-1298.41,-36.59],[-1300.6,-37.27],
  [-1300.01,-39.16],[-1298.43,-38.92]
]
