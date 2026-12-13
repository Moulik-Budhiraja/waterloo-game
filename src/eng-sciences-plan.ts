import type {EastSection} from './eng-east-plan.ts'
import type {Ring} from './geo.ts'

// The 1st storey is recessed under the overpass to Biology. The north
// connector is two full levels above a lower entrance canopy.
const lower:Ring=[
  [-98.412,31.121],[-98.412,53.792],[-96.945,53.792],[-96.945,59.565],
  [-98.412,59.565],[-98.412,104.214],[-97.028,104.214],[-97.028,111.036],
  [-98.412,111.036],[-98.412,123.219],[-71.92,123.219],[-71.92,31.121],
  [-84.014,31.121],[-84.014,32.349],[-86.204,32.349],[-86.204,31.121]
]
const arm:Ring=[
  ...lower.slice(0,5),[-98.412,98.621],[-122.08,98.621],[-122.08,116.193],
  [-98.412,116.193],lower[9],lower[10]
]
const north:Ring=[lower[11],[-83.527,31.121],[-83.527,20.733],[-86.697,20.733],[-86.697,31.121]]
const upper:Ring=[...arm,...north]
const recess:Ring=[[-71.92,110.996],[-73.489,110.996],[-73.489,107.816],[-71.92,107.816]]
const grade:Ring=[...lower.slice(0,11),...recess,...lower.slice(11)]
const second:Ring=[...arm,...recess,...north]

export const geology:Omit<EastSection,'origin'>={
  ref:'ESC',grade,first:1,base:1.32,roof:14.701,
  stops:[0,4.155,7.933,11.768],
  doors:[[-85.111,32.349,1.554,1],[-96.945,58.515,1.548,1],[-97.028,109.32,1.551,1],
    [-73.489,109.433,1.546,2]],
  outline:n=>n===1?lower:n===2?second:upper
}

export const escPiers:Ring=[-117.898,-112.682,-107.463,-102.245].flatMap(x=>[[x,103.922],[x,111.292]] as Ring)
export const escCanopy:Ring=[-88.117,-82.094].flatMap(x=>[[x,23.103],[x,29.749]] as Ring)
