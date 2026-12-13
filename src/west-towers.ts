// Tall stair and service cores separated from the low roofs. The laser
// cloud catches their flat parapets even where a path continues below.
// Local bounding edges (west, north, east, south), sill and roof in metres.
export const villageTowers:[number,number,number,number,number,number][]=[
  [30.614,-89.61,33.898,-83.706,12.754,24.094],
  [6.393,-53.268,12.338,-50.025,9.661,21.635],
  [86.484,46.178,90.503,52.574,7.49,18.609],
  [-40.067,-23.038,-36.357,-17.186,9.849,20.49],
  [-45.013,19.341,-42.221,25.093,8.973,19.231],
  [40.931,-34.341,44.069,-28.499,9.798,21.634],
  [-42.386,65.687,-39.18,71.477,7.088,18.619],
  [-55.082,-84.518,-51.891,-78.454,10.604,22.91],
  [77.05,24.727,80.933,31.084,8.116,19.221]
]
export const firstTower=2146361010
export const villageTower=(id:number)=>id>=firstTower&&id<firstTower+villageTowers.length
