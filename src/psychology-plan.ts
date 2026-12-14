import {local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {entry,exteriorOpening} from './west-openings.ts'

export const pasOrigin:Pt=[-34.5170325527246,299.37224421740643],pasYaw=-1.096926364857784
export const pasPoint=(u:number,v:number)=>local(...pasOrigin,pasYaw,u,v)
export const pasLocal=(x:number,z:number)=>local(0,0,-pasYaw,x-pasOrigin[0],z-pasOrigin[1])
export const pasGrade=2.118,pasStops=[0,4.054,7.932,11.806,15.734]
export const pasY=(n:number)=>pasGrade+pasStops[n-1]+.025
export const pasWingEnd=-58.881,pasBridge:Pt=[pasWingEnd,-1.994]
export const pasLower:[number,number,number][]=[
  [-8.38,14.296,2.306],[21.994,32.902,1.801],[44.82,23.302,1.247],[47.906,20.216,1.238],
  [-57.09,9.726,.963]
]
export const pasUpper:[number,number,number][]=[[-9.621,-34.352,1.205],[39.259,-20.891,2.288]]
// Two exposures of the lowest storey meet outdoor paths. On the uphill
// side the accessible forecourt and the small diagonal stair entrance
// have their thresholds on the next storey.
const north:Ring=[
  [43.978,-24.293],[42.15,-24.293],[40.604,-22.742],[40.604,-20.891],[37.918,-20.891],
  [37.918,-26.414],[34.3,-30.071],[.02,-30.071],[.02,-31.693],[-3.316,-35.029],
  [-8.944,-35.029],[-10.87,-33.103],[-10.87,-28.691],[-7.101,-24.927],[-3.41,-24.927],
  [-3.41,-23.746],[-5.141,-23.746]
]
// Each side of stair B meets a recessed entrance. The projecting
// stair enclosure steps back with the outside wall on each floor.
export const bAxis=(u:number,v:number)=>local(45.786,19.638,-Math.PI*.75,u,v)
const headB=(v:number,d:number)=>[
  bAxis(2.427,v),bAxis(2.427,d+.419),bAxis(2.016,d),bAxis(.107,d),bAxis(-.325,d+.419),bAxis(-.325,v)
]
const mouth:Ring=[[-5.141,-10.878],[-9.77,-10.878],[-9.77,-13.732],[pasWingEnd,-13.732],[pasWingEnd,9.726]]
const base:Ring=[...mouth,[-10.028,9.726],[-10.028,12.834],[-8.38,12.834],[-8.38,15.817],
  [-27.114,15.817],[-27.114,21.137],[-30.161,21.137],[-30.161,33.045],
  [-25.339,33.045],[-25.339,38.977],[12.573,38.977],[12.573,32.902],
  [36.51,32.902],[42.719,26.693],[42.072,26.046],...headB(-1.906,-5.97),[49.45,18.672],[50.1,19.324],
  [57.735,11.69],[57.735,-39.424],[46.949,-39.424],[46.949,-24.293],...north]
const podium:Ring=[...mouth,[-10.028,9.726],[-10.028,15.645],[-.958,15.645],[-.958,18.202],
  [-5.77,18.202],[-5.77,31.683],[36.123,31.683],...headB(-1.684,-4.51),[56.861,10.942],[56.861,-17.316],
  [52.567,-17.316],[52.567,-19.205],[45.998,-19.205],[45.998,-24.293],...north]
const high:Ring=[[-5.114,-23.746],[-5.114,10.113],[-1.697,13.571],[1.895,13.571],[1.895,18.796],
  [.111,18.796],[.111,23.007],[-1.881,23.007],[-1.881,27.924],[.111,27.924],[.111,29.84],
  [35.567,29.84],[55.037,10.37],[55.037,-18.308],[51.081,-18.308],[51.081,-20.382],
  [45.993,-20.382],[45.993,-24.293],...north.slice(0,3),[37.918,-22.742],...north.slice(5,-1)]
// The third level is open to the sky between the two eight-sided
// skylights. The fourth level has no slab over this courtyard.
export const pasCourt:Ring=[[15.08,.33],[17.41,.33],[26.639,-8.905],[28.736,-8.905],[28.736,-9.59],
  [37.868,-9.59],[37.868,-12.487],[40.286,-12.487],[40.286,-8.015],[42.238,-8.015],[42.238,5.202],[30.095,17.346],
  [12.46,17.346],[12.46,13.19],[15.08,13.19]]
export const pasCourtDoors:Pt[]=[[12.46,14.631],[38.57,-12.487]]
export const pasWell:Ring=[[15.079,-9.527],[41.921,-9.527],[41.921,5.89],[29.984,17.822],[12.259,17.822],[12.259,12.925],[15.079,12.925]]
export function pasPlate(n:number):Ring{
  if(n<3)return (n===1?base:podium).slice()
  if(n===4)return [...high.slice(0,12),...headB(.014,-2.871),...high.slice(12)]
  return [...high.slice(0,10),[.111,31.02],[35.931,31.02],...headB(-1.079,-3.269),[56.219,10.732],[56.219,-18.308],...high.slice(14)]
}

export function pasEntries(l:Layout,plan:Plan){
  l.shellLimits=(e)=>{
    const [u,v]=pasLocal(e.x,e.z)
    const block=u< -9.55&&v<10,high=u< -8.3&&v< -27||u>37&&u<46&&v<=-20.84
    return [pasGrade-8,high?pasY(3)-.161:block?10.27:pasY(2)-.193]
  }
  for(const [u,v,w] of pasLower){
    const d=entry(l,plan,pasPoint(u,v),w)
    if(!d)throw Error('No PAS doorway at '+[u,v])
    Object.assign(d,{height:2.244})
  }
  for(const [u,v,w] of pasUpper){
    const d=exteriorOpening(l,plan,pasPoint(u,v),w,2,pasY(2))
    if(!d)throw Error('No PAS upper doorway at '+[u,v])
    d.height=2.244
  }
}
