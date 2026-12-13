import {clamp,type Ring} from './geo.ts'
import {silver,pi,ink,ivory} from './furniture.ts'
import {TILE,PLASTER,LIGHT,STEEL,STONE,type V} from './mesh.ts'
import {flight,guard} from './stairs.ts'
import {two} from './eng-two-plan.ts'
import {stopHeight} from './levels.ts'
import type {Room} from './room.ts'

// The F2 drawing shows a common low landing, a ramp down from 2420,
// a second stair down from 2414 and the long flight up from 1833.
export const northLevel=4.702
const low=northLevel-(two.base+two.stops[2])
const ramp=(z:number)=>low*clamp((177.434-z)/12.23,0,1)
const south=(z:number)=>-.427*clamp((z-296.936)/8.184,0,1)

function deck(r:Room,x:number,u:number,z:number,v:number,f:(z:number)=>number){
  const {m}=r
  const p=(a:number,b:number,y:number):V=>[a,f(b)+y,b]
  m.quad(p(x,z,0),p(x,v,0),p(u,v,0),p(u,z,0),0xc2bdb0,TILE)
  m.quad(p(u,z,-.193),p(u,v,-.193),p(x,v,-.193),p(x,z,-.193),0xe7e4df,PLASTER)
  for(const s of [x,u]){
    const a=s===x?z:v,b=s===x?v:z
    m.quad(p(s,a,-.193),p(s,b,-.193),p(s,b,0),p(s,a,0),0xcac5ba,STONE)
  }
}

export function northStair(r:Room){
  const {m,level:n}=r
  if(n!==1&&n!==2)return
  const y=stopHeight(r.l,1)-stopHeight(r.l,n)
  flight(r,{from:[62.416,171.442],to:[62.416,166.379],width:2.07,y,
    rise:northLevel-two.base,steps:7,landing:1.482,lower:1,draw:n===1,brushed:true,edge:0x777e7c})
  if(n===1){
    r.zone('Stair 1833',62.41,173.115,2.377,7.913)
    return
  }
  // The ramp runs beside the open well, not across the staircase.
  deck(r,58.371,66.31,161.988,165.202,()=>low)
  deck(r,61.263,63.586,165.202,166.393,()=>low)
  deck(r,58.371,61.263,165.202,177.436,ramp)
  deck(r,61.263,63.586,171.451,177.436,()=>0)
  deck(r,63.586,66.31,166.987,177.436,()=>0)
  flight(r,{from:[64.903,165.204],to:[64.903,166.992],width:2.466,y:low,rise:-low,steps:4,
    landing:0,level:2,lower:2,edge:0x777f7b,brushed:true})
  r.decks.push((u,v)=>{
    if(u<58.12||u>66.367||v>177.45)return
    if(v<165.204||v<166.397&&u<63.638&&u>61.194)return low
    if(u<61.298)return ramp(v)
  })
  for(const x of [58.831,61.236]){
    const high=x>60
    const a=(z:number,h:number):V=>[x,ramp(z)+h,z]
    const t=165.22,b=177.436
    m.tube(a(t,.973),a(b,.973),.034,.034,silver,8,STEEL)
    m.tube(a(t,.052),a(b,.052),.078,.078,0x878d8d,6,STEEL)
    r.wall([x,t],[x,b],.074,1.032)
    for(let j=0;j<=12;j++){
      const z=t+j*(b-t)/12
      m.box(x,ramp(z)+.509,z,.049,.938,.048,ink,STEEL)
    }
    if(high){
      m.quad(a(t,.057),a(b,.057),a(b,.94),a(t,.94),0xafa99d,STONE)
      m.quad(a(b,.057),a(t,.057),a(t,.94),a(b,.94),0xafa99d,STONE)
    }
  }
  guard(r,62.425,0,171.475,2.317,0,0x918e82,.122)
  guard(r,63.543,0,169.221,4.572,Math.PI/2,0x918e82,.121)
  m.box(62.428,-.313,171.475,2.317,.748,.126,0xc2baad,STONE)
  m.box(64.911,2.764,168.179,2.133,.327,.087,ink)
  r.label('ENGINEERING 3',64.911,2.764,168.226,1.968,.241,0,ink,ivory)
  r.zone('Engineering 3 ramp',59.973,171.144,2.601,12.342)
}

export function wrightBridge(r:Room){
  if(r.level!==3)return
  const {m}=r
  deck(r,69.61,73.68,296.936,305.12,south)
  r.decks.push((x,z)=>z>=296.927?south(z):undefined)
  for(const x of [69.912,73.382]){
    const a=(z:number):V=>[x,south(z)+.946,z]
    m.tube(a(297.16),a(304.986),.031,.031,silver,9,STEEL)
    for(let j=0;j<=6;j++){
      const z=297.16+1.304*j
      m.tube(a(z),[x+(x>72?.176:-.176),south(z)+.784,z],.018,.018,silver,7,STEEL)
    }
  }
  // The connector has its own low, level roof over the descending floor.
  m.box(71.645,3.068,301.028,4.07,.157,8.186,0xe7e4dc,PLASTER)
  for(const z of [298.313,301.088,303.863])m.box(71.645,2.967,z,1.416,.067,.335,0xfff5e4,LIGHT)
  m.box(71.598,2.607,298.208,1.943,.344,.089,ink)
  r.label('DOUGLAS WRIGHT',71.598,2.607,298.157,1.841,.244,pi,ink,ivory)
  r.zone('Douglas Wright link',71.645,301.029,4.133,8.199)
}

// Cut open wells as notches in the slab whenever they reach a perimeter.
// A triangulator cannot treat a hole touching the outer edge as a void.
export function twoPlate(r:Room,overhead:boolean):Ring{
  const {level:n}=r
  if(!overhead&&n===1)return [...r.outer.slice(0,7),[7.69,218.942],[11.747,218.942],...r.outer.slice(7)]
  if(n===1&&overhead||n===2&&!overhead)return [
    r.outer[0],[4.009,216.533],[7.768,216.533],[7.768,224.346],[4.009,224.346],
    ...r.outer.slice(n===1?5:1,-2),[66.31,161.988],[66.31,177.436],[58.371,177.436],r.outer.at(-1)!
  ]
  if(n===3)return [...r.outer.slice(0,6),...r.outer.slice(10)]
  return r.outer
}
