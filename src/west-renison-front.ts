import {BRICK,GLASS,STEEL,STONE} from './mesh.ts'
import {band,cap,ribbon} from './west-facade.ts'
import {alabaster,facing} from './west-renison-stone.ts'
import {renRoofs,renY} from './west-renison-plan.ts'
import {iron,trim} from './west-shell.ts'

type Row=Parameters<typeof cap>[0]
const stone=0xa8947d,cream=0xded9cc,frame=0xb9bcb5,slate=0x77675f
// Eight bays across the Link. The metal panels above the sills are
// interrupted by a strip of split stone between each pair of windows.
export function linkFront(s:Row){
  const {m,edge,near}=s,w=edge.length,p=w/8
  const h=renRoofs.link,lo=renY[2]
  band(s,.624,lo,stone)
  const windows=(top:boolean)=>ribbon({colour:cream,kind:STONE,solid:top,
    sill:top?.915:.544,head:top?2.294:1.913,pitch:p,jamb:p-1.665,
    frame,glass:top?0x333e42:0x7c978f,offset:.494,panes:2})
  band(s,lo,12.87,cream,STONE,windows(false))
  band(s,12.87,h,cream,STONE,windows(true))
  m.box(0,9.577,.086,w,.332,.128,stone,BRICK)
  m.box(0,16.784,.137,w,.485,.125,stone,BRICK)
  for(let j=0;j<=8;j++){
    const outside=j===0||j===8
    const x=(j-4)*p+(outside?j===0?.333:-.333:0)
    if(j%2===0){
      m.box(x,12.589,.133,.637,7.893,.175,stone,BRICK)
      if(near)m.frame(x,0,.216,0,()=>facing(m,.629,9.715,15.103,stone,62+j))
    }else{
      m.box(x,10.497,.118,p-1.705,2.149,.137,stone,BRICK)
      m.box(x,13.281,.098,.224,3.577,.147,stone,BRICK)
      if(near)for(const side of [-1,1])m.box(x+side*.082,13.333,.178,.028,3.487,.033,iron,STEEL)
    }
    if(j>=8)continue
    const u=(j-3.5)*p
    const shade=[.838,.767,.311,.81,0,0,.416,.72][j]
    for(const k of [0,1]){
      const sill=k?13.785:10.212,head=sill+1.37
      const drop=k?shade:[.842,.858,.791,.71,0,0,.769,.793][j]
      if(drop)m.face(u,head-drop/2,.153,1.619,drop,0x8aa6a0,STEEL)
      m.box(u,sill-.043,.143,1.748,.078,.121,alabaster,STONE)
      if(near){
        m.box(u,sill+.487,.16,1.629,.056,.078,frame,STEEL)
        m.box(u,sill+.24,.156,.052,.49,.058,frame,STEEL)
        for(const side of [-1,1])m.box(u+side*.842,sill+.687,.137,.052,1.378,.092,frame,STEEL)
      }
    }
    if(near){
      for(const side of [-1,1])m.face(u+side*.865,13.125,.119,.014,6.726,0x988c82)
      m.face(u,12.706,.119,p,.019,0xa9a296)
    }
  }
  cap(s,h,trim,.113)
}

// The uphill residence has two rows above the parking court. Each pair
// of rooms shares a vertical panel and a light metal window surround.
export function southResidence(s:Row,i:number){
  const {m,edge,near}=s,h=i>36&&i<40?15.485:15.129
  const long=i===35||i===41
  const wall=i===37||i===39?0x71635e:slate
  band(s,.624,h,wall,BRICK)
  if(long){
    const n=7,p=edge.length/n
    for(let j=0;j<n;j++){
      const x=(j-3)*p
      m.box(x,12.324,.109,1.637,1.28,.125,0xb1b2af,STEEL)
      for(const y of [10.236,12.955]){
        m.face(x,y+.747,.131,1.621,1.493,0x293139,GLASS)
        for(const k of [-1,1]){
          m.face(x+k*.81,y+.75,.144,.067,1.56,frame,STEEL)
          m.face(x,y+.75+k*.747,.147,1.63,.073,frame,STEEL)
        }
        m.face(x,y+.75,.145,.054,1.513,frame,STEEL)
        if(!near)continue
        m.face(x-.407,y+.602,.15,.814,.057,frame,STEEL)
        if((j+i)%3!==0||y>12){
          m.box(x-.422,y+.173,.303,.589,.337,.397,alabaster,STEEL)
          m.face(x-.422,y+.173,.507,.431,.243,0x777876)
          for(let k=0;k<3;k++)m.face(x-.422,y+.093+.079*k,.51,.411,.02,frame)
        }
      }
    }
    for(const k of [-1,1])m.box(k*edge.length*.379,10.859,.148,.071,8.246,.075,frame,STEEL)
  }else if(i===37||i===39){
    m.face(0,13.821,.125,.927,1.667,0x22292f,GLASS)
    m.box(0,12.953,.127,1.117,.088,.203,frame,STONE)
    m.box(0,10.747,.126,1.227,2.214,.089,frame,STEEL)
    m.face(0,11.127,.177,.965,1.198,0x333536,GLASS)
    if(near)m.box(-.522,10.586,.21,.165,.057,.095,iron,STEEL)
  }else if(near&&edge.length>3.75){
    for(let j=0;j<25;j++)m.box(0,9.99+.176*j,.115,edge.length,.012,.014,0x90817b,STONE)
  }
  cap(s,h,alabaster,.128)
  m.box(0,h-.175,.13,edge.length+.017,.084,.207,trim,STEEL)
}
