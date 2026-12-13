import {couttsWorld} from './coutts-plan.ts'
import {dcLocal} from './davis-plan.ts'
import {e2Wall} from './eng-physics-plan.ts'
import type {Pt,Ring} from './geo.ts'
import type {EastSection} from './eng-east-plan.ts'

// E2 steps uphill towards Physics. The RCH access lift serves a short
// lower passage. Its public stop ends at the stair and the lift lobby.
const wall=e2Wall
export const westLanding=1.554,tunnelDrop=1.497
export const twoCasements=[6.135,9.785,13.455,17.125,20.795,24.465,28.135]
export const basins:[[number,number],[number,number]]=[[228.212,232.502],[236.117,254.118]]
export const courtHeight=(x:number)=>1.882+.159*Math.max(0,Math.min(1,(x-56.37)/9.288))
export const vestibule=(x:number,z:number)=>x<7.757&&z>219.511&&z<224.211?westLanding:0
export function atCoutts(x:number):Pt{
  const [u,v]=dcLocal(...couttsWorld(x,-19.622))
  return [u-.43,v-.177]
}
export const tunnelLeft=atCoutts(-2.23),tunnelRight=atCoutts(1.23)
const tunnel:Ring=[
  [7.771,218.949],[7.771,224.906],[4.281,228.695],tunnelLeft,
  tunnelRight,[7.627,229.96],[11.636,224.906],[11.636,218.949]
]
const yard:Ring=[
  [121.795,203.034],[120.721,203.034],[120.721,198.982],
  [122.201,198.982],[122.201,172.878],[99.049,172.878],[99.049,173.403],
  [91.423,173.403],[91.423,176.644],[92.092,176.644],[92.092,198.941],
  [93.49,198.941],[93.49,203.034]
]
const north:Ring=[
  [78.131,203.034],[78.131,184.152],[76.896,184.152],[76.896,180.835],
  [78.131,180.835],[78.131,161.988],[58.371,161.988],[58.371,203.034]
]
const south:Ring=[
  [65.66,224.841],[65.66,295.089],[72.246,295.089],[72.246,294.07],
  [74.116,294.07],[74.116,295.089],[75.051,295.089],[75.051,224.841]
]
const grade:Ring=[
  [wall,203.034],[wall,221.513],[4.925,221.513],[4.925,224.122],[wall,224.122],
  [wall,224.841],[7.69,224.841],[11.747,224.841],...south,[121.795,224.841],...yard,...north
]
const second:Ring=[
  [wall,203.034],[wall,224.841],[66.2,224.841],[66.2,227.08],
  [64.026,227.08],[64.026,296.936],[76.591,296.936],[76.591,227.08],
  [74.762,227.08],[74.762,224.841],[121.795,224.841],[121.795,203.034],
  [78.131,203.034],[78.131,161.988],[58.371,161.988],[58.371,203.034]
]
export const dweLip:Ring=[[69.61,296.936],[69.61,305.12],[73.68,305.12],[73.68,296.936]]
const third:Ring=[...second.slice(0,6),...dweLip,...second.slice(6,12)]
export const headhouse:Ring=[
  [55.588,211.16],[55.588,219.016],[85.447,219.016],[85.447,210.456],
  [59.236,210.456],[59.236,211.16]
]
export const two:Omit<EastSection,'origin'>={
  ref:'E2',grade,first:0,base:2.042,roof:16.776,
  stops:[-tunnelDrop,0,3.818,7.638,11.469],
  doors:[[4.925,222.895,1.786,1,westLanding],[73.173,294.07,1.534,1],[76.896,182.432,1.438,1],
    [65.66,234.318,1.732,1],[75.051,234.318,1.731,1]],
  outline:n=>n<=0?tunnel:n===1?grade:n===2?second:third
}
