import type {Ring} from './geo.ts'
import type {EastSection} from './eng-east-plan.ts'

// Both sets of construction sheets show this landing. The sloping
// runs stay with the museum. The strip behind its lift belongs to PHY.
const landing:Ring=[[-35.324,114.58],[-35.324,112.531],[-19.433,112.531],[-19.433,114.58]]
export function setback(p:Ring):Ring{
  const i=p.findIndex(([x,z])=>x===-42.5&&z===114.58)
  return i<0?p:[...p.slice(0,i+1),...landing,...p.slice(i+1)]
}
const lower:Ring=[
  [-38.56,114.58],[-38.56,194.041],[-52.53,194.041],[-52.53,186.829],
  [-52.09,186.721],[-51.537,186.249],[-51.185,185.644],[-51.169,171.776],
  [-51.37,171.152],[-51.786,170.711],[-52.437,170.5],[-65.155,170.5],
  [-65.83,170.711],[-66.281,171.152],[-66.47,171.776],[-66.455,185.644],
  [-66.103,186.249],[-65.55,186.721],[-65.097,186.829],[-65.097,194.041],
  [-84.51,194.041],[-84.51,203.21],[-38.56,203.21],[-38.56,232.47],
  [-16.78,232.47],[-16.78,221.411],[-1.849,221.411],[-1.849,188.61],
  [-16.78,188.61],[-16.78,181.647],[-3.25,181.647],[-3.25,170.349],
  [-10.04,170.349],[-10.04,174.02],[-16.78,174.02],[-16.78,151.523],
  [-10.914,151.523],[-10.914,136.977],[-2.909,136.977],[-2.909,118.26],
  [-16.78,118.26],[-16.78,114.58],...landing.slice().reverse()
]
const west:Ring=[
  [-38.56,114.58],[-38.56,194.086],[-42.292,194.086],[-42.292,192.098],
  [-86.54,192.098],[-86.54,205.215],[-42.292,205.215],[-42.292,203.195],
  [-38.56,203.195],[-38.56,232.47],[-16.78,232.47],[-16.78,224.359],
  [-13.113,224.359],[-13.113,225.802],[-1.849,225.802]
]
const spine:Ring=[
  [-1.849,188.61],[-13.113,188.61],[-13.113,213.913],[-16.78,213.913],
  [-16.78,114.58],...landing.slice().reverse()
]
export const e2Wall=4.009
export const bridgePiers:Ring=[[3.226,213.993],[3.226,215.987]]
export const annex:Ring=[[-1.849,216.261],[e2Wall,216.261],[e2Wall,213.719],[-1.849,213.719]]
const second:Ring=[...west,...spine]
const third:Ring=[...west,...annex,...spine]
const high:Ring=[[-32.661,176.942],[-32.661,206.756],[-23.989,206.756],[-23.989,176.942]]
export const optics:Omit<EastSection,'origin'>={
  ref:'PHY',grade:lower,first:1,base:3.435,roof:22.94,
  stops:[0,3.82,7.64,11.484,14.724],
  doors:[[-49.631,203.21,3.267,1],[-16.78,153.22,1.552,1],[-84.51,201.73,1.024,1],
    [-7.255,188.61,1.024,1],[-16.78,222.968,1.555,1]],
  outline:n=>n===1?lower:n===2?second:n===3?third:high
}

// The passage falls from the third Physics floor to the Engineering 2
// landing. The narrow centre roof follows the ramp, while both outer
// parapets above the glass stay at one level.
export const e2Landing=9.68
export function linkRise(x:number){
  return (e2Landing-optics.base-optics.stops[2])*Math.max(0,Math.min(1,(x+1.691)/(e2Wall+1.573)))
}
export const domeCentre:[number,number]=[-28.841,201.112]
export const roofLift=3.369
export const roofExit:[number,number]=[-28.745,206.756]
export const roofApron:Ring=[[-30.107,206.756],[-30.107,212.154],[-26.376,212.154],[-26.376,206.756]]
// The south piers stand in the line of the glass, with the doors filling one
// bay between two of them: bike rack inventory 65 and 70, photographs of 18
// and 19 November 2026. The north row keeps its older position.
export const southPier={z:203.21,w:.325,d:.31,top:6.28,ridge:7.03} as const
export const porchPiers:Ring=[]
for(const z of [192.274,southPier.z])for(let j=0;j<12;j++){
  const x=-84.612+3.668*j+(z>200?.135:0)
  if(z<200&&x> -65.42&&x< -52.13)continue
  porchPiers.push([x,z])
}
