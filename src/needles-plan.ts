import type {EastSection} from './eng-east-plan.ts'
import {clamp,local,type Pt,type Ring} from './geo.ts'

// The north addition has a separate grid turned exactly 35 degrees
// on NH-03. The highest part is the plant room over the Senate chamber.
export const needlesTurn=-35*Math.PI/180
export const senate=(u:number,v:number)=>local(-229.564,138.639,needlesTurn,u,v)
export const senateLocal=(x:number,z:number)=>local(0,0,-needlesTurn,x+229.564,z-138.639)
const north:Ring=[senate(0,0),senate(0,28.91),senate(3.786,28.91),senate(3.786,34.711)]
const link:Ring=[[-232.437,182.883],[-232.437,187.098],[-245.847,187.098],[-245.847,211.786]]
const corner:Ring=[
  [-245.847,212.09],[-244.452,213.011],[-238.395,213.011],[-238.395,216.34],
  [-244.452,216.34],[-248.433,221.105],[-248.433,224.216]
]
const front:Ring=[
  [-249.681,224.216],[-249.681,242.021],[-248.382,242.021],[-248.382,244.685],
  [-198.923,244.685],[-198.923,233.291]
]
const east:Ring=[
  [-192.741,233.291],[-189.73,230.321],[-189.73,226.635],[-195.779,226.635],
  [-195.779,223.776],[-201.813,223.776],[-201.813,226.635],[-208.058,226.635],[-208.058,211.264]
]
const returnWall:Ring=[[-226.676,192.621],[-226.676,177.187]]
const extension:Ring=[senate(23.42,29.815),senate(23.42,23.871),senate(33.66,23.871),senate(33.66,0)]

const lower:Ring=[
  ...north,senate(17.214,34.711),[-234.932,187.098],...link.slice(1),
  [-245.847,217.658],[-244.852,217.658],[-248.433,221.105],[-248.433,224.216],
  ...front,...east.slice(0,2),[-189.73,212.658],[-192.784,209.559],[-206.147,209.559],
  [-226.676,192.621],[-226.676,179.879],...extension
]
const first:Ring=[
  ...north,senate(8.429,34.711),[-244.215,177.652],...link,...corner,...front,...east,...returnWall,...extension
]
const second:Ring=[
  ...north,senate(19.92,34.711),...link.slice(1),[-245.847,217.298],[-244.852,217.298],
  [-248.433,221.105],[-248.433,224.216],...front.slice(0,5),[-198.923,232.82],
  [-200.335,230.735],[-200.335,226.635],[-192.901,226.635],[-192.901,223.61],
  [-201.813,223.61],[-201.813,217.402],...returnWall,[-215.715,177.187],...extension.slice(2)
]

// The glazed walk is part of level 3 only. STC's south landing is a
// little over a metre higher. The street and service lane stay open below.
export const nhBridge:Ring=[
  senate(24.079,-.03),[-198.951,138.965],[-198.951,136.26],[-201.867,136.26],[-201.867,137.846],senate(21.423,-.03)
]
export const nhDoor:Pt=[-200.409,136.26]
export const nhMain=second
const third:Ring=[...nhMain,...nhBridge]
export const nhLandingY=11.04
export const nhChamber:Ring=[senate(.307,.272),senate(.307,20.539),senate(18.04,20.539),
  senate(21.125,18.377),senate(21.125,.272)]
export const nhPatio:Ring=[[-229.97,211.743],[-229.97,227.427],[-214.197,227.427],[-214.197,220.808],[-223.233,211.743]]
export const nhBase=2.09,nhThird=9.635,nhSecond=5.86
export const bridgeRise=(x:number,z:number)=>{
  if(z>153.395||x< -213.32)return 0
  const [u,v]=senateLocal(x,z)
  return u<20.971||u>25.963?0:(nhLandingY-nhThird)*clamp(-v/16.211,0,1)
}
export const needles:Omit<EastSection,'origin'>={
  ref:'NH',grade:first,base:nhBase,roof:20.862,first:0,
  stops:[-3.455,0,nhSecond-nhBase,nhThird-nhBase,13.459-nhBase],
  doors:[[-238.395,214.871,1.786,1],[-197.398,233.291,1.864,1],[-232.437,183.707,1.023,1],
    [-239.79,179.617,1.06,1],[-243.399,174.804,1.884,1],[-226.676,185.48,2.228,0]],
  outline:n=>[lower,first,second,third][n]
}
