import {clamp,inRing,local,nearLine,segments,type Pt,type Ring} from './geo.ts'
import {STONE,TILE,PANEL,STEEL,WOOD,PLASTER} from './mesh.ts'
import {pasY} from './psychology-plan.ts'
import type {Room} from './room.ts'

// The floor selector calls the whole lecture hall "Floor 2". In section,
// the board and central vestibule are six risers below the side doors.
// Use a single frame for both doors, the octagon and the desk rows.
export const star:Pt=[31.953,7.191]
export const angle=Math.PI/4
export const hall=(u:number,v:number)=>local(...star,angle,u,v)
export const toHall=(x:number,z:number)=>local(0,0,-angle,x-star[0],z-star[1])
export const armPoint=(a:number,length:number,d=0)=>local(...star,-a,length,d)
export const hub=1.392,low=3.449,high=2.846
export const lowHeight=1.763,sill=-1.026,stage=pasY(2)-pasY(1)+sill
export const lowerArms=[0,angle*2,-angle*3],upperArms=[-angle,angle*3,angle*4,-angle*2]
export const starCut=Array.from({length:8},(_,j)=>armPoint(j*angle,high,-high*Math.tan(angle/2)))

// Where the CAD transverse lines coincide with the nosings in the tour.
export const tiers=[7.329,8.963,10.017,11.092,12.146,13.221,14.275,15.35,16.403,17.468,19.25]
export const deskY=(i:number)=>sill+i*.171
const front:Ring=[[-6.817,-11.04],[-5.917,-11.04],[-3.123,-8.239],[-3.123,-3.399],
  [-6.068,-.462],[-6.068,1.307],[-5.195,1.307],[-5.195,3.018],[5.195,3.018],[5.195,1.307],
  [6.068,1.307],[6.068,-.462],[3.123,-3.399],[3.123,-8.239],[5.917,-11.04],[6.817,-11.04]]
const rear:Ring=[[6.817,-16.955],[4.405,-19.337],[-4.405,-19.337],[-6.817,-16.955]]
const outline=[...front,...rear]
export const recess=outline.map(p=>hall(...p))
export const lowered=(x:number,z:number,margin=.192)=>inRing(x,z,recess)||nearLine(x,z,[...recess,recess[0]],margin)
export const splitRise=(u:number,v:number)=>{
  if(v>1.243&&Math.abs(u)>2.877)return sill*(1-clamp((v-1.243)/1.701,0,1))
  if(v< -15.35)return .513*clamp((-v-15.35)/2.757,0,1)
  return sill*(1-clamp((-v-8.456)/(14.275-8.456),0,1))
}
export function pasFloor(x:number,z:number){
  if(!inRing(x,z,recess))return
  return splitRise(...toHall(x,z))
}

function slice(o:Ring,v:number,before:boolean){
  const p:Ring=[]
  for(const [a,b] of segments(o,true)){
    const keep=(z:number)=>before?z<v:z>=v
    if(keep(a[1]))p.push(a)
    if(keep(a[1])!==keep(b[1])){
      const f=(v-a[1])/(b[1]-a[1])
      p.push([a[0]+f*(b[0]-a[0]),v])
    }
  }
  return p.map(t=>hall(...t))
}

export function lecturePlates(r:Room){
  const {m}=r
  const bottom=stage-.188
  if(r.level===1){
    m.slab(recess,bottom,0xe5e1d5,PANEL,[starCut],true,angle)
    for(const [a,b,w,t] of segments(recess,true)){
      m.box((a[0]+b[0])/2,r.h+sill/2,(a[1]+b[1])/2,w+.035,-sill,.095,0xcecbc0,PLASTER,t)
    }
    return
  }
  r.decks.push(pasFloor)
  m.slab(slice(outline,-tiers[1],false),sill,0xa29684,TILE,[starCut],false,angle)
  for(let i=1;i<tiers.length-1;i++){
    const cut=slice(outline,-tiers[i],true).map(p=>toHall(...p))
    const floor=slice(cut,-tiers[i+1],false)
    const w=Math.max(...floor.map(p=>Math.abs(toHall(...p)[0])))
    m.slab(floor,deskY(i),0xa29684,TILE,[],false,angle)
    const width=tiers[i]<11.04?3.123+tiers[i]-8.239:tiers[i]>16.955?6.817-(tiers[i]-16.955):w
    m.frame(...frame(0,deskY(i),-tiers[i]),()=>{
      m.box(0,-.085,0,width*2,.175,.044,0x726d63,STONE)
      m.box(0,.003,-.024,width*2,.007,.055,0x423d35,STEEL)
    })
  }
  for(const s of [-1,1]){
    m.frame(...frame(s*4.019,sill,1.243),()=>{
      for(let j=0;j<6;j++){
        const y=(j+1)*.171
        m.box(0,y/2,j*.284+.142,2.255,y,.285,0x928d82,STONE)
        m.box(0,y-.006,j*.284+.014,2.26,.013,.042,0x3d3b33,STEEL)
      }
    })
    for(const k of [2.884,5.152]){
      const x=s*k
      const a=hall(x,1.222),b=hall(x,3.015)
      r.wall(a,b,.08,1.184)
      const rail=(u:number,v:number):[number,number,number]=>{const [x1,z]=hall(x,u);return [x1,v,z]}
      m.tube(rail(1.219,sill+.917),rail(2.971,.917),.038,.038,0xb78353,9,WOOD)
    }
  }
}

function frame(u:number,y:number,v:number):[number,number,number,number]{
  const [x,z]=hall(u,v)
  return [x,y,z,angle]
}
