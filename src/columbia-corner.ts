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

// Southeast landing. Follow the existing curb and blend into the two
// path strokes. The signal stands on the Columbia side of the ladder.
export const crossingApron:Ring=[
  [-1278.17,-58.54],[-1276.66,-59.35],[-1274,-60.6],[-1270.8,-62.11],
  [-1265.8,-61.53],[-1265.2,-60.1],[-1266.65,-57.88],[-1267.35,-55.6],
  [-1267.68,-53.8],[-1267.76,-51.7],[-1267.44,-50.12],[-1270.5,-49.32],
  [-1272.16,-50.29],[-1274.1,-51.01],[-1276.21,-51.32],[-1278.8,-51.3]
]
