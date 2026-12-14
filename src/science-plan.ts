import {stc} from './stc-plan.ts'
import {needles} from './needles-plan.ts'
import type {EastSection} from './eng-east-plan.ts'
import type {Block} from './data.ts'
import {clamp,type Ring} from './geo.ts'

// Shared plan grid for Chemistry, the two Biology wings and STC. The
// plates describe the occupied volume on each storey. Low roofs, exterior
// stairs and the walkways on piers are separate from the ground plate.
type Section=Omit<EastSection,'origin'>
const chemlower:Ring=[
  [-90.38,-15.792],[-90.38,-1.519],[-97.613,-1.519],[-97.613,20.425],
  [-86.427,20.425],[-86.427,19.204],[-84.261,19.204],[-84.261,20.425],
  [-70.114,20.425],[-70.114,19.477],[-63.197,19.477],[-63.197,20.425],
  [-60,20.425],[-60,16.811],[-41.421,16.811],[-41.421,14.399],[-36.693,14.399],
  [-36.693,11.005],[-29.217,11.005],[-29.217,-12.662],[-39.23,-12.662],
  [-39.23,-18.406],[-48.293,-18.406],[-48.293,-17.267],[-54.498,-17.267],
  [-54.498,-18.309],[-86.43,-18.309],[-86.43,-15.79]
]
const cellar:Ring=[[-90.38,-18.31],[-90.38,20.425],[-60.117,20.425],[-60.117,16.812],[-39.953,16.812],[-39.953,-18.31]]
const chemUpper:Ring=[
  [-90.438,-18.471],[-90.438,-1.672],[-97.774,-1.672],[-97.774,10.918],[-99.456,10.918],
  [-99.456,20.58],[-86.697,20.58],[-86.697,20.733],[-83.527,20.733],[-83.527,20.58],
  [-73.027,20.58],[-73.027,16.815],[-33.637,16.815],[-33.637,-12.66],
  [-39.614,-12.66],[-39.614,-18.471]
]
const chemTop:Ring=[chemUpper[0],[-90.438,-1.672],[-93.431,-1.672],[-93.431,10.918],[-95.536,10.918],[-95.536,20.58],
  ...chemUpper.slice(6,15),[-39.614,-15.964],[-46.745,-15.964],[-46.745,-18.471]]
export const chemistry:Section={
  ref:'C2',grade:chemlower,first:0,base:1.13,roof:13.72,
  stops:[-3.941,0,4.345,8.123,12.511],
  doors:[[-85.299,19.204,1.673,1],[-86.43,-17.045,1.72,1],[-50.28,-17.267,1.831,1],
    [-36.693,12.095,1.716,1,.573],[-37.655,-12.662,1.701,1,1.48],[-41.421,15.567,1.718,1,.573]],
  outline:n=>n===0?cellar:n===1?chemlower:n===2?chemUpper:chemTop
}

// The service lane climbs independently of the north entrance next to
// it. Corridor 1020 joins the two grades. At 1014 a short ramp returns
// to the east-west corridor beside stair A.
export function chemistryRise(x:number,z:number){
  if(x< -48.02)return 0
  if(z>=13.567&&x< -41.409)return x> -44.111?.573:0
  if(z>=10.92)return .573*clamp((x+47.159)/5.712,0,1)
  if(x>=-39.341){
    // Each enclosed bay has a level slab. Match the corridor at its
    // doorway, so a walk into a store doesn't continue climbing in air.
    if(z>8.336&&x> -37.535)z=8.898
    else if(x> -36.441)z=z< -1.16?-2.785:3.602
    return .573+.907*clamp((9.572-z)/19.921,0,1)
  }
  return 0
}

const north:Ring=[
  [-147.413,80.357],[-147.413,91.17],[-154.71,91.17],[-154.71,107.60],
  [-147.413,107.60],[-147.413,110.753],[-147.49,110.753],[-147.49,155.119]
]
const south:Ring=[
  [-141.013,155.119],[-141.013,166.143],[-147.704,168.851],[-147.704,180.43],
  [-144.76,181.904],[-141.414,180.3],[-138.09,181.9],[-134.784,180.282],
  [-131.438,181.9],[-128.118,180.3],[-124.815,181.91],[-121.496,180.349],
  [-121.496,177.687],[-119.938,177.687],[-119.938,172.554],[-121.496,172.554],
  [-121.496,168.881],[-128.031,165.812],[-128.031,157.839],[-130.06,157.839],
  [-130.06,155.119]
]
const east:Ring=[[-122.08,155.119],[-122.08,80.357]]
const b1lower:Ring=[...north,...south,east[0],
  [-122.08,110.709],[-123.31,110.709],[-123.31,107.609],[-122.08,107.609],
  [-122.08,91.18],[-123.31,91.18],[-123.31,87.991],[-122.08,87.991],east[1]]
const b1second:Ring=[...north,...south.slice(0,12),[-121.496,168.881],[-128.031,165.812],[-128.031,155.119],...east]
const b1third:Ring=[north[0],[-147.413,87.934],[-145.925,87.934],[-145.925,91.17],...north.slice(2),...east]
const scienceHeight=[0,4.157,7.935,11.72]
export const biology1:Section={
  ref:'B1',grade:b1lower,first:1,base:1.318,roof:13.146,stops:scienceHeight,
  doors:[[-123.31,89.642,1.531,1],[-123.31,108.958,1.529,1],[-130.06,156.611,1.701,1]],
  outline:n=>n===1?b1lower:n===2?b1second:b1third
}
const b2upper:Ring=[
  [-220.586,84.975],[-220.586,110.753],[-147.413,110.753],[-147.413,107.6],
  [-154.71,107.6],[-154.71,91.17],[-147.413,91.17],[-147.413,87.934],
  [-158.239,87.934],[-158.239,84.975]
]
const b2lower:Ring=[b2upper[0],[-220.586,96.44],[-219.369,96.44],[-219.369,99.154],[-220.586,99.154],...b2upper.slice(1)]
const b2third:Ring=[...b2upper.slice(0,6),[-145.925,91.17],[-145.925,87.934],...b2upper.slice(8)]
export const biology2:Section={
  ref:'B2',grade:b2lower,first:1,base:1.318,roof:13.152,stops:scienceHeight,
  doors:[[-219.369,97.769,1.551,1],[-152.697,87.934,1.54,1]],
  outline:n=>n===1?b2lower:n===2?b2upper:b2third
}

export const scienceSections=[chemistry,biology1,biology2,stc,needles]
export const scienceSection=(b:Block)=>b.survey?scienceSections.find(s=>s.ref===b.ref&&s.grade.length===b.p.length):undefined
