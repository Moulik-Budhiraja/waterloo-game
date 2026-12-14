import {distSq,local,segments,type Pt,type Ring} from './geo.ts'
import type {Layout} from './layout.ts'
import type {EastSection} from './eng-east-plan.ts'

// The north and east galleries sit BETWEEN the historic wings and the
// lecture rooms. Above them the teaching labs step back at each parapet.
const west:Ring=[
  [-212.674,110.753],[-212.674,113.842],[-212.674,116.33],[-214.178,116.33],
  [-214.178,121.915],[-212.462,121.915]
]
const entrance:Ring=[
  [-171.055,159.744],[-160.211,159.744],[-160.211,166.573],[-153.43,166.573],
  [-153.43,163.96],[-147.49,163.96],[-147.49,158.742],[-141.013,158.742],
  [-141.013,155.119],[-147.49,155.119],[-147.49,110.753]
]
const ground:Ring=[...west,[-212.462,131.461],[-184.176,150.522],[-171.055,150.522],...entrance]
const lower:Ring=[
  [-220.146,110.753],[-220.146,121.839],[-212.021,121.839],[-212.021,131.068],
  [-174.474,156.342],[-171.034,156.342],[-171.034,159.313],[-160.346,159.313],
  [-160.346,165.942],[-148.01,165.942],[-148.01,117.033],[-147.49,117.033],[-147.49,110.753]
]
const second:Ring=[
  [-212.462,110.753],[-212.462,116.33],...west.slice(3,6),[-212.462,131.881],[-175.558,156.779],[-160.211,156.779],
  [-160.211,163.211],[-153.434,163.211],[-153.434,164.133],[-141.013,164.133],...entrance.slice(-3)
]
const upper:Ring=[
  [-214.193,116.341],[-214.193,121.923],[-212.462,121.923],[-212.462,132.04],
  [-202.963,132.04],[-202.963,136.26],[-193.507,136.26],[-193.507,142.775],[-184.101,142.775],
  [-184.101,149.187],[-174.622,149.187],[-174.622,155.431],[-165.16,155.431],[-165.16,157.027],
  [-160.211,157.027],[-160.211,163.211],[-153.434,163.211],[-153.434,116.341]
]
const third:Ring=[
  ...upper.slice(0,7),[-193.507,142.775],[-184.101,142.775],[-184.101,149.187],[-174.622,149.187],
  [-174.622,156.478],[-160.211,156.478],[-160.211,163.211],[-153.434,163.211],[-153.434,116.43],[-147.49,116.43],[-147.49,110.753],
  [-165.16,110.753],[-165.16,116.341]
]
const fifth:Ring=[...upper.slice(0,3),[-212.462,129.653],[-193.507,129.653],[-193.507,135.427],[-183.986,135.427],
  [-183.986,140.63],[-174.622,140.63],...upper.slice(11)]
export const stc:Omit<EastSection,'origin'>={
  ref:'STC',grade:ground,first:-1,base:1.318,roof:25.124,
  stops:[-6.439,-3.486,0,5.244,9.722,14.181,18.874,23.697],
  outline:n=>n<1?lower:n===1?ground:n===2?second:n===3?third:n===4?upper:fifth,
  doors:[[-212.674,112.655,1.946,1],[-212.674,115.035,1.946,1],[-150.364,163.96,1.963,1],[-176.766,150.522,1.956,1],
    [-160.211,160.464,1.063,1],[-160.211,162.536,1.954,1],[-160.211,165.038,1.954,1]]
}
export const stcMezz=(n:number)=>n===2? -1.087:n===3?-1.787:0
export function stcLanding(x:number,z:number,n:number){
  if(!stcMezz(n)||x< -165.136||x> -153.371)return 0
  const from=n===2?115.481:116.47,to=n===2?117.074:119.135
  if(z<from)return stcMezz(n)
  if(z>=to||x< -164.724||x> -162.816)return 0
  return stcMezz(n)*(to-z)/(to-from)
}


// CAD 1824, 1823 and 1826 reach three adjacent doors in a single
// straight elevation. Give each return its own jambs before attaching
// the entrances. The surveyed footprint itself stays unchanged.
export function stcBays(l:Layout){
  const project=(x:number,z:number)=>local(...l.origin,l.yaw,x,z)
  const at=project(-160.211,163.375)
  const i=l.edges.findIndex(e=>e.length>6.512&&distSq(...at,e.a,e.b)<.014)
  if(i<0)return
  const {a,b}=l.edges[i],p:Pt[]=[a,project(-160.211,161.328),project(-160.211,163.727),b]
  l.edges.splice(i,1,...Array.from(segments(p),([a,b,length,yaw])=>({a,b,length,yaw,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2})))
}
