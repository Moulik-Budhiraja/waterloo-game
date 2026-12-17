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
