// Two circular junctions where a centre line alone cuts across the island.
// The local +z axis at Frank Tompa points back towards Columbia.
import {local} from '../src/geo.ts'
export const tompa=(u,v)=>local(-495,-814,.45,u,v).map(x=>+x.toFixed(2))
export const endCircle=(u,v)=>[+(809.11+u).toFixed(2),+(-289.08+v).toFixed(2)]
export const rotary=([x,z])=>Math.hypot(x+495,z+814)<38.65||Math.hypot(x-809.11,z+289.08)<14.4
const pi=Math.PI
const arc=(project,r,start=0,end=pi*2,n=54)=>Array.from({length:n+1},(_,i)=>{
  const a=start+(end-start)*i/n
  return project(r*Math.cos(a),r*Math.sin(a))
})

export function circles(plan,paint,zebra){
  const patch=(p,surface)=>plan.patches.push({p,surface})
  const curb=p=>plan.curbs.push(p)
  const island=(p,surface)=>{
    patch(p,surface)
    curb([...p,p[0]])
  }
  const endView=(x,z)=>endCircle(...local(0,0,-.874,x,z))
  patch(arc(endCircle,11.21),'parking')
  island(arc(endCircle,5.56).slice(0,-1),'grass')
  // Driveway on the upper side of Sunview's loop and a break for the path.
  curb(arc(endView,11.21,2.261,.21,26))
  curb(arc(endView,11.21,-.121,-1.58,18))
  patch([[-15,4.13],[-8,8.06],[-7,-8.12],[-15,-4.11]].map(p=>endView(...p)),'parking')

  patch(arc(tompa,18.39),'parking')
  for(const side of [-1,1]){
    const localPoints=list=>list.map(([x,z])=>tompa(x*side,z*side))
    patch(localPoints([[12.56,11.5],[11.82,15.08],[10.31,18.38],[9.18,24],[9.02,32],[-9.15,32],[-9.27,24],[-10.39,18.38],[-11.91,15.08],[-12.56,11.5]]),'parking')
    patch(localPoints([[10,-13],[17,-8],[25,-5.8],[39,-5.8],[39,5.42],[25,5.42],[17,8],[10,13]]),'parking')
    island(localPoints([[18.91,-1.59],[20.15,-1.73],[25.84,-.52],[26.21,.474],[20.32,1.41],[18.92,1.37],[18.56,0]]),'concrete')
    island(localPoints([[-2.97,-19.34],[-2.08,-25.63],[1.99,-25.63],[2.97,-19.34],[2.74,-18.65],[-2.63,-18.65]]),'grass')
    // The walk crosses each direction separately on Hagey and continues
    // through a refuge in the median. Tompa has a single crossing.
    for(const lane of [-1,1]){
      zebra(plan,tompa(lane*2.41,27.51*side),tompa(lane*9.13,27.51*side),.45+pi/2,'ladder')
      const pts=[[26.12,-5.41],[22.49,-6.19],[19.26,-7.66],[16.82,-9.25],[14.21,-11.42],[11.83,-14.56],[10.12,-18.13],[9.25,-21.17],[9.09,-25.64]]
        .map(([x,z])=>tompa(x*lane,z*side))
      curb(lane===side?pts:pts.reverse())
    }
    zebra(plan,tompa(28.43*side,-5.62),tompa(28.43*side,5.14),.45,'ladder')
    // White yield triangles on the four entries point towards the driver.
    for(let i=0;i<8;i++){
      const p=(z,u)=>tompa(side*(4.24+.726*i+u),side*(20.55-.223*i+z))
      paint(plan,[p(-.24,-.172),p(.27,0),p(-.24,.172)],.132)
    }
    for(let i=0;i<6;i++){
      const p=(x,z)=>tompa(-side*(18.87-.274*i+x),side*(1.95+.749*i+z))
      paint(plan,[p(-.26,-.185),p(.289,0),p(-.26,.185)],.136)
    }
  }
  // Annular truck apron around the grass island. The two through paths use
  // different radii and stay outside the raised core.
  patch(arc(tompa,11.29),'concrete')
  island(arc(tompa,8.04).slice(0,-1),'garden')
  for(let i=0;i<4;i++){
    const a=pi*i/2
    paint(plan,arc(tompa,18.32,a+.628,a+1.015,9),.132,'white',[.91,.76,0])
  }
  // The outbound north leg is composed of two separate OSM ways.
  island([[-2.02,-29.23],[-2.12,-51.62],[2.36,-51.62],[2.14,-29.23]].map(q=>tompa(...q)),'grass')
  for(const side of [-1,1]){
    patch([[10.61,-53],[9.64,-27],[2.34,-27],[2.32,-52]].map(([x,z])=>tompa(x*side,z)),'parking')
  }
}
