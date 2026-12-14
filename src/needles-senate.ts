import {half,ivory,pi} from './furniture.ts'
import {inRing,local,type Pt} from './geo.ts'
import {presentation} from './lecture.ts'
import {stripLight} from './measured.ts'
import {CARPET,LIGHT,PANEL,STEEL,WOOD} from './mesh.ts'
import {needlesTurn as a,nhChamber,senate} from './needles-plan.ts'
import type {Room} from './room.ts'

const furniture=0x754834,walnut=0x995d3d,oak=0xc78755,dark=0x303439
const origin=senate(0,0)
const room='NH 3407'
const seat='dc-swivel'
const boardY=.159
const platform=[senate(7.6,.478),senate(7.6,4.558),senate(14.76,4.558),senate(14.76,.478)]

function chamber(r:Room){
  const {m}=r
  r.zone('Board and Senate Chamber  •  3407',...senate(10.807,10.061),21.327,20.853,a)
  r.decks.push((x,z)=>inRing(x,z,platform)?boardY:undefined)
  m.slab(nhChamber,.013,0x807e78,CARPET,[],false,a)
  r.block(...senate(10.364,.625),6.978,.713,a,4.871)
  r.block(...senate(10.251,20.553),15.766,.384,a,5.015)
  r.block(...senate(21.152,10.991),.388,14.51,a,5.049)
  m.frame(origin[0],0,origin[1],a,()=>{
    for(let v=1;v<20;v+=1.4)for(let u=1;u<20;u+=1.4){
      const col=((u+v)/2.8)%1<.5?0x817f79:0x8a8880
      m.horizontal(u,.016,v,1.363,1.368,col,CARPET)
    }
    m.box(11.18,boardY*.5,2.518,7.16,boardY,4.08,furniture,WOOD)
    m.horizontal(11.18,boardY+.002,2.518,7.134,4.055,0x626b6a,CARPET)
    // The high wood ceiling carries two lines of projectors and
    // transverse strip lights. The outer flanks are plain plaster.
    m.box(10.708,5.634,10.406,21.36,.163,20.756,0xe8e6df,PANEL)
    m.box(10.76,5.376,10.358,10.689,.168,20.487,walnut,WOOD)
    for(const x of [5.417,16.132])m.box(x,5.446,10.34,.163,.331,20.516,dark,STEEL)
    for(const u of [.294,21.169])m.box(u,4.453,10.473,.14,2.247,20.404,0xd9c7ac,PANEL)
    for(const v of [.257,20.614])m.box(10.706,4.497,v,21.397,2.27,.164,0xdfd4bf,PANEL)
    for(let i=0;i<11;i++){
      const v=1.243+i*1.768
      for(const u of [1.545,3.992,7.278,10.851,14.104,17.77,20.061])
        m.box(u,u<5||u>16?5.517:5.268,v,u<5||u>16?1.737:2.492,.067,.09,0xfff6e3,LIGHT)
    }
    for(const v of [6.023,12.163]){
      m.box(10.648,5.249,v,10.487,.091,.231,dark,STEEL)
      for(const u of [7.411,13.88]){
        m.box(u,5.082,v,.368,.174,.528,0x3e403e,STEEL)
        m.face(u,5.094,v-.265,.147,.104,0xa2acbc,STEEL,pi)
      }
    }
    // Panelled walls between the paired exits, roll-down screen on the north wall.
    m.box(21.143,2.523,10.991,.094,5.049,14.51,oak,WOOD)
    m.box(10.251,2.572,20.537,15.743,5.171,.094,oak,WOOD)
    for(const x of [3.356,6.304,14.212,16.858])m.box(x,2.49,20.414,.227,4.978,.192,walnut,WOOD)
    m.box(10.26,2.644,20.468,7.693,4.911,.132,walnut,WOOD)
    for(let i=0;i<10;i++)m.box(10.267,.258+i*.472,20.396,7.711,.015,.035,furniture,WOOD)
    for(const v of [6.674,13.76]){
      m.box(21.085,1.915,v,.088,2.527,5.517,walnut,WOOD)
      m.box(20.959,3.327,v,.196,.126,5.561,furniture,WOOD)
      m.box(20.887,3.246,v,.078,.044,5.375,0xffcf7c,LIGHT)
    }
    for(const x of [4.823,15.699]){
      m.box(x,1.965,20.423,1.115,1.294,.08,furniture,WOOD)
      m.box(x,1.965,20.373,1.019,1.182,.042,ivory)
      for(let i=0;i<4;i++)m.box(x-.36+.241*i,1.99,20.342,.219,.819-i*.069,.014,[0x354c54,0x7e896f,0xb06c43,0x896646][i])
    }
    m.box(10.364,2.876,.855,6.971,3.662,.138,0x343637,STEEL)
    m.face(10.364,2.876,.927,6.835,3.559,ivory)
    m.box(10.364,4.771,.861,7.044,.203,.323,0xe1ded6,STEEL)
  })
  // The Facilities furniture layer places three table banks on each
  // side and two across the back of the U. Keep both end aisles free.
  function row(u:number,v:number,angle:number,width:number,count:number,y=0){
    const [x,z]=senate(u,v),turn=a+angle
    r.block(x,z,width,.549,turn,y+.769,false)
    m.frame(x,y,z,turn,()=>{
      m.box(0,.733,0,width,.058,.613,walnut,WOOD)
      for(const s of [-1,1])m.box((width*.5-.043)*s,.363,0,.074,.728,.586,furniture,WOOD)
      m.box(0,.482,.23,width,.454,.066,furniture,WOOD)
      for(let j=1;j<=3;j++)m.box(0,.37+j*.091,.268,width,.014,.017,0xb47954,WOOD)
      for(let i=0;i<count;i++){
        const q=width*((i+.5)/count-.5)
        m.box(q,.773,.093,.121,.02,.12,dark,STEEL)
        m.tube([q,.783,.093],[q,.941,-.019],.012,.011,dark,5,STEEL)
        m.box(q,.952,-.013,.032,.041,.087,dark)
      }
    })
    r.row(()=>{
      for(let i=0;i<count;i++){
        const p=local(x,z,turn,width*((i+.5)/count-.5),-.632)
        r.prop(seat,...p,turn,y,1,room)
        r.seat(...p,turn,y)
      }
    })
  }
  for(let i=0;i<3;i++){
    row(3.18+1.511*i,10.847,half,9.548,13)
    row(18.091-1.511*i,10.847,-half,9.548,13)
  }
  for(let i=0;i<2;i++)row(10.642,16.014+i*1.531,pi,9.314,9)
  row(11.396,3.325,0,3.414,4,boardY)
  const [x,z]=senate(5.871,3.302),turn=a+.637
  r.block(x,z,2.48,.841,turn,1.044)
  m.frame(x,0,z,turn,()=>{
    m.box(0,.483,0,2.55,.947,.849,furniture,WOOD)
    m.box(0,.961,0,2.603,.053,.886,walnut,WOOD)
    for(const u of [-.633,.272]){
      m.box(u,1.028,0,.066,.118,.17,dark,STEEL)
      m.quad([u-.359,1.024,-.243],[u+.359,1.024,-.243],[u+.359,1.209,.163],[u-.359,1.209,.163],dark,STEEL)
      m.quad([u-.359,1.024,-.243],[u-.359,1.209,.163],[u+.359,1.209,.163],[u+.359,1.024,-.243],dark,STEEL)
      m.quad([u-.334,1.038,-.221],[u-.334,1.201,.141],[u+.334,1.201,.141],[u+.334,1.038,-.221],0x346b82)
    }
  })
  presentation(r,...senate(10.364,.866),a,6.821,2.876,3.551,local(x,z,turn,0,-.691))
  r.screens[r.screens.length-1].owner=room
}

function meeting(r:Room,small:boolean){
  const name=small?'NH 3308':'NH 3318'
  const count=small?5:8,angle=a+(small?0:half)
  const [x,z]=senate(28.937,small?19.641:9.872)
  const p=(u:number,v:number)=>local(x,z,angle,u,v)
  r.zone(name,x,z,small?9.009:11.945,small?6.373:8.274,angle)
  r.carpet(x,z,small?7.813:11.136,small?5.916:8.136,0x75746e,angle)
  for(const side of [-1,1]){
    const offset=(small?1.294:1.766)*side
    const [u,v]=p(0,offset),w=count*(small?.951:1.072)
    r.block(u,v,w,.930,angle,.771,false)
    r.m.frame(u,0,v,angle,()=>{
      r.m.box(0,.732,0,w,.063,.996,walnut,WOOD)
      for(const end of [-1,0,1])r.m.box(end*(w*.5-.272),.374,0,.119,.677,.812,dark,STEEL)
      for(let i=1;i<count;i++)r.m.box(w*(i/count-.5),.764,0,.012,.011,.981,furniture,WOOD)
    })
    for(const s of [-1,1])r.row(()=>{
      for(let i=0;i<count;i++){
        const q=p(w*((i+.5)/count-.5),offset+s*.828),turn=angle+(s>0?pi:0)
        r.prop(seat,...q,turn,0,1,name)
        r.seat(...q,turn)
      }
    })
  }
  const [u,v]=p(small?-4.319:-5.907,0),turn=angle+half
  r.block(u,v,3.129,.131,turn,2.871)
  r.m.box(u,1.967,v,3.103,1.686,.087,dark,STEEL,turn)
  const [X,Z]=local(u,v,turn,0,.046)
  r.m.face(X,1.967,Z,3.01,1.606,ivory,0,turn)
  presentation(r,u,v,turn,3.007,1.967,1.598,p(small?-3.291:-5.193,.971))
  r.screens[r.screens.length-1].owner=name
  for(const pos of [-2.388,0,2.388])stripLight(r,...p(pos,0),2.031,angle+half)
}

export function senateRooms(r:Room){
  chamber(r)
  // NH-03 shows a folding partition across the full shared edge. Its
  // paired tracks are on the furniture layer, outside wall extraction.
  const [x,z]=senate(28.898,16.074)
  r.block(x,z,8.731,.162,a,r.h)
  r.m.frame(x,0,z,a,()=>{
    for(let i=0;i<9;i++)r.m.box((i-4)*.966,r.h/2,0,.955,r.h-.122,.164,0xb4ada3,PANEL)
    for(const y of [.052,r.h-.052])r.m.box(0,y,0,8.729,.117,.192,0x7e7a72,STEEL)
  })
  meeting(r,true)
  meeting(r,false)
}

export const inChamber=(x:number,z:number)=>inRing(x,z,nhChamber)
