import type {Pt,Ring} from './geo.ts'
import type {EastSection} from './eng-east-plan.ts'
import {couttsWorld} from './coutts-plan.ts'
import {dcLocal} from './davis-plan.ts'
import {dweLip} from './eng-two-plan.ts'

// The Pollock and Douglas Wright sheets overlap at the University Avenue
// stair. On the two lower levels it opens into Wright's east gallery.
// On the next two the same landing is reached from Pollock.
export const pollockStair:Ring=[
  [150.554,300.127],[150.554,304.706],[164.232,304.706],
  [160.096,301.137],[159.41,300.623],[158.46,300.251],[157.687,300.127]
]
const coil=(x:number,z:number,r:number,left:boolean):Ring=>
  Array.from({length:15},(_,j)=>{
    const a=Math.PI*(j/14-.5)*(left?1:-1)
    return [x+(left?-1:1)*r*Math.cos(a),z+r*Math.sin(a)]
  })
const north:Ring=[
  [121.795,209.541],[121.795,224.673],[125.808,224.673],
  [125.808,230.693],[123.86,230.693],[123.86,235.062]
]
const labs:Ring=[
  [111.504,235.062],[111.504,240.342],[109.315,240.342],[109.315,250.545],
  [111.504,250.545],[111.504,255.853],[135.029,255.853],[135.029,262.736],
  [129.473,262.736],[129.473,266.119]
]
const poets:Ring=[
  [135.328,266.119],[135.328,268.723],[131.014,268.723],[131.014,268.11],
  [128.707,268.11],[128.707,268.737],[124.474,268.737],[124.474,269.743],
  [120.942,269.743],[120.942,275.164],[124.331,275.164],[124.331,274.048],
  [128.879,274.048],[128.879,274.953],[130.174,274.953],[130.174,276.872],
  ...coil(129.617,278.917,2.045,true)
]
const lower:Ring=[
  [132.018,280.962],[132.018,286.247],[135.051,286.247],[135.051,287.299],
  [140.09,287.299],[140.09,285.051],[141.389,285.051],[141.389,287.082],
  [145.541,287.082],[145.541,285.061],[146.388,285.061],[146.388,285.628],
  [162.678,285.628],[162.678,285.009],[164.368,285.009],[164.368,284.427],
  [165.81,284.427],[165.81,276.735],...coil(170.866,274.966,1.769,false),
  [165.81,273.197],[165.81,238.507],[168.329,238.507],[168.329,233.949],
  [165.429,233.949],[165.429,235.143],[163.162,235.143],[163.162,238.196],
  [160.134,238.196],[160.134,235.143]
]
const spine:Ring=[
  [154.62,235.143],[154.62,228.635],[151.794,228.635],[151.794,195.523],
  [153.101,195.523],[153.101,188.924],[141.824,188.924],[141.824,180.205],
  [138.569,180.205],[138.569,182.884],[128.554,182.884],[128.554,208.074],
  [126.55,208.074],[126.55,207.629],[123.147,207.629],[123.147,209.541]
]
const grade:Ring=[...north,...labs,...poets,...lower,...spine]
const second:Ring=[
  [121.795,203.041],...north.slice(1),...labs,...poets,...lower.slice(0,4),
  [139.606,287.299],[139.606,285.059],...lower.slice(10,lower.length-9),
  [165.81,261.952],[167.704,261.952],[167.704,258.264],[165.81,258.264],
  ...lower.slice(-9),...spine.slice(0,-1),[123.147,203.041]
]
const southHall:Ring=[
  [145.95,297.312],[145.95,302.926],[150.554,302.926],...pollockStair.slice(1),
  [150.919,300.127],[150.919,299.389],[154.05,299.389],[154.05,296.327],
  [150.908,296.327],[150.908,296.259]
]
const third:Ring=[
  ...second.slice(0,north.length),...labs.slice(0,2),[109.315,240.342],[109.315,250.58],
  ...labs.slice(4),...poets,[135.503,280.962],[135.503,287.311],[145.95,287.311],
  ...southHall,[150.908,287.311],[153.799,287.311],[153.799,250.789],[165.81,250.789],
  [165.81,235.143],...spine.slice(0,-1),[123.147,203.041]
]
const fourth:Ring=[
  [134.225,228.638],[134.225,235.156],[133.811,235.156],[133.811,262.728],
  ...labs.slice(-2),...poets.slice(0,16),[133.811,276.872],[133.811,300.756],[145.263,300.756],
  [145.263,302.926],...southHall.slice(2),[155.612,296.259],[155.612,250.789],
  [165.81,250.789],[165.81,235.143],...spine.slice(0,2)
]

export const lounge=.818
export const rampLevel=.651
export function poetsRise(x:number,z:number){
  if(z<268.53||z>279.636||x>140.402||x<120.721)return 0
  if(x<135.964)return z<276.94||z<279.223&&x>130.133&&(z<277.072||x>131.936||x-z> -146.216)?lounge:0
  if(z<273.423){
    const d=Math.min(139.245-x,z-269.793)
    return lounge*Math.max(0,Math.min(1,d/1.524))
  }
  // The ramp runs north then bends to the west, reaching the same
  // landing as the five risers. The store room shares its upper slab.
  if(x<137.699||x<138.991&&z>275.031)return lounge
  if(z<274.951)return rampLevel+(lounge-rampLevel)*Math.max(0,(139.061-x)/1.362)
  return rampLevel*(279.636-z)/4.685
}
export const pollock:Omit<EastSection,'origin'>={
  ref:'CPH',grade,first:1,base:2.042,roof:18.286,stops:[0,3.818,7.638,11.602,16.244],
  outline:n=>[grade,second,third,fourth][n-1],
  doors:[[143.55,287.082,1.872,1],[130.174,275.906,.997,1,.818],
    [122.54,209.541,.91,1],[135.328,267.343,.988,1],[167.485,276.735,.982,1]]
}

// The 200s at Coutts share their southern landing with a public
// passage to room 1501. The raised approach from Grad House is above it.
const landing=(x:number):Pt=>{
  const [u,v]=dcLocal(...couttsWorld(x,20.804))
  return [u-.43,v-.177]
}
export const passageEnd=[landing(-9.359),landing(-6.149)]
const foot:Ring=[
  [-2.829,305.29],[-2.829,325.966],[70.529,325.966],[70.529,369.36],
  [80.952,369.36],[80.952,370.533],[80.041,370.533],[80.041,373.751],
  [88.111,373.751],[88.111,370.525],[85.931,370.525],[85.931,369.36],
  [94.127,369.36],[94.127,321.334],[92.688,321.334],[92.688,317.491]
]
const east:Ring=[
  [99.525,317.491],[99.525,334.355],[103.88,334.355],[103.88,332.985],
  [106.568,332.985],[106.568,338.311],[146.165,338.311],[146.165,335.502],
  [152.684,335.502],[152.684,316.563],[149.319,316.563],[149.319,304.706],
  [150.554,304.706],[150.554,300.127],[154.035,300.127],[154.035,296.725],
  [146.278,296.725],[146.278,297.402],[144.36,297.402],[144.36,300.76],
  [146.348,300.76],[146.348,304.469]
]
const gallery:Ring=[
  [103.548,304.469],[103.548,299.958],[102.556,299.958],[102.556,297.845],
  [102.262,297.041],[101.647,296.525],[101.004,296.427],[100.184,296.561],
  [99.646,297.041],[99.371,297.866],[99.371,300.724],[94.632,300.724],
  [94.632,304.631],[89.764,304.631],[89.764,313.712]
]
const turret:Ring=[
  [84.042,313.712],[84.042,309.348],[76.672,309.348],[76.672,310.052],
  [76.051,310.052],[76.051,307.955],[72.648,307.955],[72.648,310.089],
  [70.516,310.089],[70.516,305.29]
]
const yard:Ring=[...foot,...east.slice(0,12),...pollockStair.slice(1),...east.slice(14),...gallery,...turret,[.366,305.29]]
const first:Ring=[...foot,...east,...gallery,...turret,[.366,305.29],passageEnd[1],passageEnd[0]]
const middle:Ring=[
  ...foot,...east.slice(0,17),[146.278,304.469],[103.953,304.469],[103.953,298.431],
  [89.757,298.431],[89.757,313.712],...turret
]
const upper:Ring=[
  ...foot.slice(0,13),[94.127,320.918],[84.276,320.918],[84.276,317.49],
  ...turret.slice(0,6),[73.68,307.955],dweLip[2],dweLip[1],[69.61,305.29]
]
export const wrightEast:Ring=[
  [99.534,317.114],[99.534,328.022],[103.491,328.022],[103.491,330.774],
  [116.159,330.774],[116.159,320.451],[146.318,320.451],[146.318,335.5],
  [152.693,335.5],[152.693,316.563],[146.318,316.563],[146.318,317.114],
  [116.159,317.114],[116.159,307.025],[103.491,307.025],[103.491,317.114]
]
export const wright:Omit<EastSection,'origin'>={
  ref:'DWE',grade:yard,first:1,base:1.691,roof:13.127,stops:[0,3.784,7.562,11.436],
  doors:[[-2.829,314.823,2.963,2],[71.71,310.089,1.68,1],[87.168,313.712,1.764,1],
    [144.36,298.945,1.694,1],[80.952,369.936,.859,1],[85.931,369.933,.858,1]],
  outline:n=>n===1?first:n===2?middle:upper
}

// From the service drive, the lower steps lead onto a second landing
// before the patio. The two stair runs have different widths and rises.
export const terrace=pollock.base+lounge
export const lowTerrace=2.231
export const roundLanding={x:122.908,z:282.367,r:1.574,y:2.352}
export const driveGrade=1.536
export const pergola=2.291
export const plazaFlight=[141.063,145.936,288.346,289.532,pollock.base,driveGrade,4]
// Unlike the direct entrance to POETS, the other patio entrance reaches
// the atrium at its lower level. The flight runs east in the narrow court.
export const courtFlight=[266.121,268.705,131.047,132.571,terrace,pollock.base,5]
export const loungeFlights=[
  [117.59,127.398,278.303,279.293,terrace,lowTerrace,3],
  [117.59,126.781,281.762,283.288,lowTerrace,driveGrade,5]
]
// Sighted tread noses from CPH-01. Two returns follow the curved
// stair enclosure and the inner corner meets the wall of room 1345.
export const apron:Ring[]=[
  [[117.343,281.917],[125.813,282.011],[127.09,281.546],[128.009,280.63]],
  [[117.038,282.222],[125.945,282.302],[127.28,281.796],[128.242,280.827]],
  [[116.733,282.526],[126.051,282.608],[127.484,282.051],[128.507,280.993]],
  [[116.428,282.831],[126.136,282.929],[127.707,282.306],[128.734,281.271]],
  [[116.124,283.136],[126.2,283.267],[127.949,282.562],[128.972,281.532]]
]
function apronFront(x:number,i:number){
  const a=apron[i]
  if(x<124.416)return a[0][1]
  const [u,v]=a[x<a[1][0]?0:x<a[2][0]?1:2]
  const [s,t]=a[x<a[1][0]?1:x<a[2][0]?2:3]
  return v+(t-v)*Math.max(0,Math.min(1,(x-u)/(s-u)))
}
export function stepY(z:number,flight:number[]){
  const [,,top,bottom,high,low]=flight
  return high+(low-high)*Math.max(0,Math.min(1,(z-top)/(bottom-top)))
}
export function pollockCourt(x:number,z:number,grade:number){
  if(z<260||z>292||x<110||x>150)return grade
  if(x>129.403&&x<135.374&&z>=266.06&&z<268.793)return stepY(x,courtFlight)
  if(z>287.02&&z<290.347&&x>140.453&&x<146.561){
    const a=Math.max(0,Math.min(1,(x-140.453)*1.83,(146.561-x)*1.83,(290.347-z)*1.224))
    return grade+(stepY(z,plazaFlight)-grade)*a
  }
  if(x>130.236||z>284.029)return grade
  const pad=z<278.39?111.59:115.878
  const east=z<278.39?130.236:128.961
  const t=Math.max(0,Math.min(1,(x-pad+.691)/.691,(east+.717-x)/.717,(z-260)/3.778,(284.029-z)*1.281))
  let platform=stepY(z,loungeFlights[z<280?0:1])
  if(z>278.39&&x<118.23){
    const w=Math.min(1,Math.max(0,(x-115.972)/1.524))
    platform=Math.min(platform,driveGrade+(lowTerrace-driveGrade)*w)
    if(z<279.307&&x>117.589)platform=stepY(z,loungeFlights[0])
  }
  if(z>279.293&&x>124.416){
    const a=apronFront(x,0)-.153,b=apronFront(x,4)+.153
    platform=lowTerrace+(driveGrade-lowTerrace)*Math.min(1,Math.max(0,(z-a)/(b-a)))
  }
  const q=roundLanding
  const delta=Math.hypot(q.x-x,q.z-z)
  if(delta<q.r+.18)platform+=(q.y-platform)*Math.min(1,(q.r+.18-delta)/.428)
  const west=Math.max(0,Math.min(1,(117.573-x)/1.552,(273.86-z)*1.341))
  return grade+(platform+(pergola-platform)*west-grade)*t
}
