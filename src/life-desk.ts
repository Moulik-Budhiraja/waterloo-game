import {local} from './geo.ts'
import {LIGHT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {half,ink,ivory} from './furniture.ts'
import {east,expansionAngle} from './union-plan.ts'
import {deskOrigin,deskAngle,deskFoot,deskEnd,deskRail,deskRamp,deskLeft,deskRight,deskRise,pacLanding} from './life-rises.ts'
import type {Room} from './room.ts'

const paint=0xe3e0d9,silver=0xa4a5a7,cap=0x4e5154
const origin=east(...deskOrigin),a=expansionAngle+deskAngle
export const athletics=(x:number,distance:number)=>local(...origin,a,x,-distance)

// Vertex ranges for the existing light faces, in room batch order.
export const pacLamps=new WeakMap<Room,[number,number][]>()

// The high desk and the entrance gates share one raised landing. A run of
// stainless steel rails separates it from the longer approach beside it.
export function athleticDesk(r:Room){
  const {m}=r
  const stairWidth=deskRail-deskLeft,w=stairWidth,x=.5*(deskRail+deskLeft)
  const tread=(deskEnd-deskFoot)/5
  const wall=(u:number,s:number,e:number)=>r.wall(athletics(u,s),athletics(u,e),.033,pacLanding+deskRise+.946,false)
  m.frame(origin[0],pacLanding,origin[1],a,()=>{
    for(let i=0;i<5;i++){
      const y=deskRise*(i+1)/5,z=-(deskFoot+(i+.5)*tread)
      m.box(x,y-.089,z,w,.184,tread+.004,0xe2e0de,PLASTER)
      m.box(x,y-.007,z+tread/2-.021,w+.008,.018,.044,silver,STEEL)
    }
    m.horizontal(x,.013,-deskFoot+.184,w+.044,.354,0xedcf98,STONE)
    for(let j=0;j<=3;j++){
      const u=deskLeft+w*j/3
      const A=deskFoot-.169,B=deskEnd-.169
      m.tube([u,.882,-A],[u,deskRise+.882,-B],.023,.023,silver,8,STEEL)
      for(const [d,h,s] of [[A,0,-1],[B,deskRise,1]]){
        m.post(u,h-.022,-d,.904,.025,silver,8,.025,STEEL)
        m.post(u,h-.022,-d-.353*s,.904,.022,silver,8,.022,STEEL)
        m.box(u,h+.883,-d-.176*s,.048,.043,.359,silver,STEEL)
      }
      if(j&&j!==3)wall(u,A-.35,B+.35)
    }
    m.box(deskLeft,.444,-2.757,.156,1.02,5.516,paint,PLASTER)
    wall(deskLeft,-.28,5.53)
    for(const v of [.466,.917]){
      m.tube([deskRail,v,0],[deskRail,v+deskRise,-deskRamp],.018,.018,silver,7,STEEL)
      m.tube([deskRight,v,0],[deskRight,v+deskRise,-deskRamp],.018,.018,silver,7,STEEL)
    }
    for(const u of [deskRail,deskRight]){
      for(let j=0;j<=7;j++){
        const t=j/7,h=deskRise*t
        m.post(u,h-.035,-deskRamp*t,.967,.023,silver,8,.023,STEEL)
      }
      wall(u,0,deskRamp)
      const h=deskRise+.079
      const p:[number,number,number]=[u,h,-deskEnd],q:[number,number,number]=[u,h,-deskRamp]
      m.tri(p,q,[u,-.045,-deskEnd],paint,PLASTER)
      m.tri(q,p,[u,-.045,-deskEnd],paint,PLASTER)
    }
    m.box(deskRail,deskRise+.24,-6.147,.129,.493,8.372,paint,PLASTER)
    m.box(deskRail,deskRise+.476,-6.147,.153,.032,8.39,cap,STEEL)
    const left=deskLeft-.06
    m.box(left,1.534,-3.048,.121,3.483,4.579,paint,PLASTER)
    m.box(left+.073,1.914,-3.135,.027,.643,.563,ink)
    r.label('W',left+.094,1.928,-3.135,.446,.465,half,0x141514,0xffc424,'uw')
    m.box(x,3.202,-4.749,4.06,.213,6.113,0xb97947,WOOD)
    for(let j=0;j<3;j++)m.box(x,3.077,-2.094-j*1.947,3.795,.052,.057,0xfff9e3,LIGHT)
    m.box(x,2.884,-1.663,3.773,.372,.132,0x1c1c1f)
    r.label('PHYSICAL ACTIVITIES COMPLEX',x,2.888,-1.587,3.347,.257,0,ink,0xffd66a)
    m.frame(0,0,-1.128,0,()=>{
    m.box(-.197,1.308,-4.798,.513,.969,4.116,paint,PLASTER)
    m.box(-.237,1.841,-4.798,.648,.106,4.197,ivory,PLASTER)
    m.box(-.869,1.34,-3.136,1.421,1.047,.562,paint,PLASTER)
    m.box(-.869,1.872,-3.116,1.486,.081,.695,ivory,PLASTER)
    m.box(-.993,2.054,-3.127,.458,.329,.041,ink)
    m.box(-.991,1.939,-3.152,.088,.272,.059,cap,STEEL)
    m.box(-1.532,1.343,-2.546,.064,.992,.064,ink,STEEL)
    m.box(-1.532,2.072,-2.546,.506,.829,.047,0x36373a)
    r.label('WatCard',-1.532,2.31,-2.515,.429,.159,0,0x232323,0xf6d378)
    for(let i=0;i<5;i++)m.box(-1.534,2.142-i*.074,-2.515,.341-.035*(i%2),.026,.009,ivory)
    })
    const lights:[number,number][]=[]
    pacLamps.set(r,lights)
    for(let j=0;j<=2;j++){
      const u=-3.707+1.349*j
      m.box(u,deskRise+.49,-5.842,.177,.981,1.036,0x383e40,STEEL)
      m.box(u,deskRise+.953,-5.842,.183,.177,1.053,0x25282a)
      const first=m.kinds.length
      m.box(u,deskRise+1.047,-5.429,.109,.041,.073,0x73d0ab,LIGHT)
      lights.push([first,m.kinds.length])
      r.block(...athletics(u,5.842),.18,1.067,a,pacLanding+deskRise+1.072,false)
    }
  })
  r.block(...athletics(-.214,5.926),.654,4.216,a,pacLanding+1.912)
  r.block(...athletics(-.884,4.258),1.541,.73,a,pacLanding+1.929)
  r.block(...athletics(-1.532,3.674),.493,.121,a,pacLanding+2.39)
  r.zone('Warrior Recreation',...athletics(-1.892,3.029),7.417,7.822,a)
}
