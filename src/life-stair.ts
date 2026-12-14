import {boxRing,local} from './geo.ts'
import {STEEL,PLASTER,LIGHT} from './mesh.ts'
import type {Room} from './room.ts'
import {returnStair} from './stairs.ts'
import {expansionAngle,east,studentHeights} from './union-plan.ts'
import {midLanding,pacLanding} from './life-rises.ts'
import {onLanding} from './life-plates.ts'

const w=1.348,run=3.448,turn=1.544,a=expansionAngle+.807
const origin=east(-19.348,-5.192)
const step=(x:number,z:number)=>local(...origin,a,x,z)
export const pacStairCut=boxRing(...step(0,-(run+turn)/2),2*w+.051,run+turn,a)
export function pacLobbyStair(r:Room){
  const n=r.level
  if(n<1||n>3)return
  const h=n===1?midLanding:pacLanding
  onLanding(r,h,()=>{
    for(const floor of [1,2]){
      const rise=studentHeights[floor+1]-studentHeights[floor]+(floor===1?midLanding:0)
      returnStair(r,...origin,a,w,run,turn,rise,floor)
    }
    const height=r.h+(n===1?midLanding:0)
    r.m.frame(origin[0],0,origin[1],a,()=>{
      for(const side of [-1,1]){
        const u=side*(w+.061)
        if(side===1&&n<3){
          const glass=3.221,head=2.736
          const [x,z]=step(u,-glass/2)
          r.glass.face(x,h+head/2,z,glass,head,0xb1babc,0,a+Math.PI/2)
          r.m.box(u,(height+head)/2,-glass/2,.137,height-head+.431,glass,0xdbd9d4,PLASTER)
          r.m.box(u,height/2,-(run+turn+glass)/2,.137,height+.432,run+turn-glass,0xd9d8d2,PLASTER)
          for(const d of [.032,.996,1.947,glass-.073])r.m.box(u,head/2,-d,.171,head,.072,0x8b9090,STEEL)
          for(const y of [.108,1.131,2.496])r.m.box(u,y,-glass/2,.173,y===.108?.206:.068,glass,0x8d9392,STEEL)
          r.m.box(u+.127,2.771,-1.129,.116,.216,.467,0x1c6050)
          r.label('EXIT',u+.194,2.771,-1.129,.387,.159,Math.PI/2,0x1c6050,0xeeefdf)
        }else r.m.box(u,height/2,-(run+turn)/2,.117,height+.439,run+turn,0xd1cfc9,PLASTER)
        r.wall(step(u,0),step(u,-run-turn),.062,height+.24)
        r.m.box(u-side*.071,1.127,-run*.5,.041,.102,run,0xaaaaa5,STEEL)
      }
      r.m.box(0,height/2,-run-turn,2*w+.184,height+.439,.133,0xbcbeba,PLASTER)
      r.m.box(0,height-.176,-.01,2*w+.185,.472,.219,0xb79465,PLASTER)
      r.m.box(0,height-.421,.03,2*w-.147,.023,.062,0xfffde2,LIGHT)
      r.label(n===1?'2     ↑':n===2?'3   ↑       ↓   1':'↓      2',0,height-.191,.106,1.825,.333,0,0x222325,0xf8e6d2)
    })
    // On the first and last floors one run finishes above or below the landing.
    if(n!==2){
      const side=n===1?1:-1
      const [x,z]=step(side*w/2,0)
      r.m.box(x,.538,z,w,1.142,.076,0x828689,STEEL,a)
      r.wall(step(0,0),step(side*w,0),.074,1.12)
    }
  })
}
