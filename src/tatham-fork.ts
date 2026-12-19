import type {Pt,Ring} from './geo.ts'
import {lotUv} from './tatham-lot.ts'

// The fork south-west of Tatham Centre, where the drive from Ring Road opens
// into the Hagey Hall service yard and a second arm runs south. Also the
// south side of the loop walk east of the drive, which the map had broken off.
// World metres, read from the city's spring 2026 aerial and checked against
// summer 2025. Exported in the lot's axes, like the rest of the drive.
// Survey: tools/world/findings/fix-model-campus-bin-1.
const lot=(...line:Pt[]):Ring=>line.map(p=>lotUv(...p))

// Kerb faces, lawn on the right-hand side of the line.
// From the side path round the end of the lawn and up the yard. The first
// point is the end of the flush run in tatham-drive.ts.
export const northReturn:Ring=[[-30.6,82.65],...lot([93.14,219.18],[92.55,219.77],[91.96,220.28],[91.38,220.79],[90.17,221.64],[88.98,222.15],[87.76,222.32],[86.24,222.14],[84.98,221.48],[84.13,220.62],[83.36,219.56],[82.27,217.65],[81.8,216.84],[81.22,215.55])]
// Under the trees in both aerials: the same line carried on.
export const yardEdge:Ring=lot([81.22,215.55],[79.7,212.6],[78.2,209.6])
// Round the lawn between the two arms, from the wall to the mapped road.
const tipWest:Pt[]=[[71.6,234.42],[75.36,233.52],[77.89,232.19],[78.89,231.69],[79.89,231.19],[80.79,230.74],[81.62,230.31],[82.55,229.93],[83.65,229.89],[85.08,230.56],[85.93,231.4],[86.39,232.58],[86.32,233.96],[86.08,234.73],[85.75,235.49],[85.32,236.54],[84.86,237.58],[84.16,239.11],[83.81,239.88],[83.35,240.86]]
// Both kerbs of the south arm, on to the next fork and past it. Each point is
// the bright kerb line in the spring 2026 aerial, moved 0.1 m to its face, and
// agrees with summer 2025 within 0.1 m wherever that shows it. The arm is
// 6.2 m between faces at the top, 5.5 m at its narrowest and opens into the fork.
// The west kerb turns along the north side of the road to the west.
const armWest:Pt[]=[[82.8,242.11],[81.29,244.96],[80.03,247.13],[78.84,248.93],[77.58,250.92],[75.87,253.25],[73.88,255.65],[71.84,257.82],[70.15,259.35],[68.63,260.65],[66.88,261.76],[65,262.6],[63,263.15],[61,263.4],
  // Under a tree in spring. Summer 2025 shows the edge of the road along this line.
  [59,264.6],[57,265.95],[55,267.35],
  // The mapped edge, 0.2 m away here.
  [53.6,268.2]]
// The east kerb, from the mapped edge of the road south of the fork. Trees
// cover it from z=255 to 263 in both aerials. One faint point shows there in
// spring 2026, at z=259.6, 0.25 m from the straight line between the clear ends.
const armEast:Pt[]=[[63.8,281.2],[64.45,279.9],[65.25,277.6],[66.6,275],[67.4,273.5],[70,269.75],[72.39,266.6],[73.76,265.17],[75.1,263.7],[78.15,259.41],[81.81,254.36],[85.23,249.72],[86.45,247.71],[88.05,244.91]]
const eastSide:Pt[]=[[90.92,239.17],[91.33,238.18],[91.75,237.2],[92.65,235.26],[93.03,234.36],[93.79,232.56],[94.59,230.82],[95.47,229],[96.47,227.13],[97.47,225.28],[98.46,223.46]]
export const southReturn:Ring=lot(...tipWest,...armWest)
export const eastReturn:Ring=lot(...armEast,...eastSide)

// The yard runs to the walls of Hagey Hall and takes in its mapped stalls.
const hall:Pt[]=[[69.9,209.4],[68.3,206.6],[59.7,210.7],[69.1,230.2],[65.6,232.65],[71.3,234.3]]
export const forkAsphalt:Ring=[
  ...northReturn,...yardEdge.slice(1),...lot(...hall,...tipWest,...armWest,
    // Past the survey, inside the mapped roads west and south of the fork.
    [53.2,269.4],[57,269.1],[61,268.9],[65,268.9],[64.9,270.2],[63.9,272.7],[63.3,275],[62.9,277.5],[62.5,279.5],[62.2,282],[63.7,282],...armEast,...eastSide),
  [-27.5,87.6],[-27.5,81.5]
]
// The side path from the north opens into the paved corner. Trees hide its west
// edge, so the mapped line is carried on to where both aerials show it meet the
// kerb. Its asphalt middle stops square here.
export const forkPaving:Ring=lot([92.9,210.8],[90.7,212],[89.2,212.8],[90.3,214.3],[91.4,215.9],[92.5,217.4],[93.7,218.7],[94.8,218],[94.4,213.8])
export const forkSurvey:Ring=lot(
  [96.5,216.5],[94,214],[92.7,211],[90.7,212.1],[88.9,213.1],[89.4,217.9],[89.6,220.3],[88.2,221.1],[86.6,221],[85.3,220],[84.2,218.3],[82.5,215.3],[80.9,212.2],
  [79,208.9],[70.6,208.9],[68.6,205.9],[59.1,210.5],[68.9,230.2],[65.2,232.7],[71.2,234.5],[71.2,235.3],[75.7,234.5],[78.3,233.1],[81.9,231.2],[83.4,231],[84.6,231.6],[85.2,232.8],
  [85.1,234],[84.2,236.5],[82.8,239.5],[81.8,241.6],
  // 1.1 m behind the west kerb, then across the mapped roads at the fork, where
  // the map already has asphalt on both sides of the line, and back behind the east kerb.
  [80.3,244.4],[79.1,246.6],[77.9,248.3],[76.7,250.3],[75,252.6],[73.1,254.9],[71.1,257],[69.4,258.5],[68,259.8],[66.4,260.8],[64.6,261.6],[62.8,262.1],[60.6,262.4],[58.4,263.7],[56.4,265],[54.4,266.4],[53,267.3],
  [53.4,268.9],[55,268.2],[66,268.2],[65.6,270],[64.6,272.5],[64,275],[63.6,277.5],[63.2,279.5],[62.8,281.3],
  [64.8,281.7],[65.5,280.3],[66.3,278],[67.6,275.5],[68.3,274.1],[70.9,270.4],[73.2,267.3],[74.6,265.9],[76,264.4],[79,260.1],[82.7,255],[86.2,250.3],[87.4,248.3],[89,245.4],[91.9,239.7],[92.4,238.5],[93.8,235.6],[95.6,231.3],[97.6,227.4],[99.5,223.8],[100.3,222.5],[98,219])

// The two flights show a roughly 2.5 m walk. Keep the mapped trees and
// garden junction, easing east of the aerial line to clear the root fan.
// Share the bend between the painted west leg and the south survey shader.
const outside:Ring=[
  [114.45,150.5],[113.94,152],[113.28,154],[112.77,156],[112.57,157.5],[112.56,159],[112.74,160.5],[113.13,162],
  [113.62,163.4],[114.15,165],[114.82,166.4],[115.65,167.6],[116.74,168.75]]
const inside:Ring=[[118.76,166.44],[117.81,165.95],[117.08,165.16],[116.53,164.09],[116.04,162.58],
  [115.56,161.17],[115.25,159.98],[115.11,158.85],[115.11,157.68],[115.27,156.51],[115.72,154.75],[116.34,152.85],[117.1,150.5]
]
export const westLoop:Ring=[...outside,[118.07,169.68],[119.4,166.95],...inside]
export const loopWalk:Ring=lot(
  ...outside,[118.07,169.68],[119.16,169.99],[120.27,170.2],[121.38,170.34],[122.5,170.4],[123.6,170.37],[124.71,170.28],[125.89,170.14],[127,169.96],[127.99,169.69],[128.7,169.45],
  [128.5,166.72],[127.84,166.92],[126.9,167.18],[125.78,167.4],[124.6,167.6],[123.51,167.75],[122.5,167.83],[121.61,167.78],[120.8,167.62],[120.07,167.34],[119.4,166.95],...inside)
export const loopSurvey:Ring=lot(
  [112,151.25],[109.8,153.6],[107.4,156.8],[111.6,165.6],[112.35,166.8],[114.5,169],[117.5,170.7],[120,171.2],[123,171.3],[125.5,170.8],[127.6,169.8],[126.8,166.1],[124.5,166],[122,165.3],[119.8,164],[118.2,162.6],[116.8,158],[117.5,151.25])
