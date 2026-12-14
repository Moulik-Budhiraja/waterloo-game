import type {Pt} from './geo.ts'
import {BOARD,STEEL,SLATS} from './mesh.ts'
import type {Room} from './room.ts'
import {half,pi,iron,cream} from './west-shell.ts'
import {circle} from './athletics.ts'
import {practice} from './park-games.ts'
import {light} from './park-club-kit.ts'
import {partition,locked} from './west-college.ts'

export const court:Pt=[-21.67,40.549]
export const rim=9.336,stripe=4.762
// The small court on the end of the residence uses wall-mounted baskets,
// a row of north-facing windows and a high maple impact wall.
export function residenceCourt(r:Room){
  const {m}=r,[x,z]=court
  const dark=0x253239,wall=0xd2aa74,silver=0xb3b9bb
  const height=8.523
  partition(r,[-33.181,33.322],[-33.181,37.041],wall,SLATS,height)
  partition(r,[-33.181,39.409],[-33.181,48.015],wall,SLATS,height)
  partition(r,[-33.181,48.015],[-10.204,48.015],wall,SLATS,height)
  locked(r,-21.217,47.889,pi,'STAIRS',iron,1.914)
  r.zone('Gymnasium',x,z,22.764,14.478)
  r.label('Gymnasium',-33.283,2.635,38.137,1.713,.271,-half,iron,cream)
  m.frame(x,0,z,0,()=>{
    m.box(-11.493,5.437,-2.35,.211,6.115,2.45,wall,SLATS)
    m.horizontal(0,.018,0,22.664,14.446,0xe5c185,BOARD)
    m.box(0,8.532,0,22.874,.082,14.657,cream)
    for(const s of [-1,1]){
      m.horizontal(0,.024,s*5.996,19.068,.055,dark)
      m.horizontal(9.509*s,.024,0,.051,12.021,dark)
    }
    m.horizontal(0,.024,0,.053,11.998,dark)
    circle(m,0,0,1.343,dark)
    for(let i=-3;i<=3;i++){
      m.box(i*3.322,8.022,.081,.212,.732,14.782,silver,STEEL)
      for(const k of [-1,1])light(m,i*3.322,7.604,k*3.21,.307,3.152)
    }
    for(let i=-4;i<=4;i++){
      m.box(i*2.193,.424,-7.006,2.022,.342,.211,0x907d60,STEEL)
      for(let j=0;j<8;j++)m.box(i*2.193,.273+j*.041,-6.89,1.928,.009,.017,iron)
    }
    for(const side of [-1,1]){
      const x=side*11.298
      m.box(x,6.067,0,.132,4.947,14.562,cream)
      if(side>0)m.box(x,1.799,0,.144,3.604,14.542,wall,SLATS)
    }
    for(const s of [-1,1])m.frame(0,0,0,s===1?0:pi,()=>{
      const accent=0xbf532a,paint=0x293743
      m.horizontal(stripe,.035,0,.046,4.109,dark)
      for(const v of [-1,1])m.horizontal((9.51+stripe)/2,.034,v*2.046,9.51-stripe,.047,dark)
      circle(m,stripe,0,1.679,dark,.036,pi,2*pi,.044)
      for(let i=0;i<41;i++){
        const a=pi+i*pi/40
        m.horizontal(rim+5.513*Math.sin(a),.039,5.513*Math.cos(a),.278,.092,cream,0,a)
      }
      // A transparent bank board with a thin metal outline.
      for(const v of [-1,1]){
        m.box(rim+.429,3.46,v*.914,.067,1.116,.046,paint,STEEL)
        m.box(rim+.429,3.46+v*.545,0,.067,.049,1.857,paint,STEEL)
        m.box(rim+.411,3.317,v*.301,.041,.454,.032,accent)
        m.box(rim+.411,3.317+v*.226,0,.041,.032,.631,accent)
        m.tube([rim+.525,3.855,.613*v],[11.243,4.657,.889*v],.042,.042,silver)
        m.tube([rim+.525,3.061,.613*v],[11.243,3.064,.889*v],.037,.037,silver)
      }
      for(let i=0;i<16;i++){
        const a=i*pi/8,b=a+pi/8
        const p=(t:number,y=3.05,R=.229):[number,number,number]=>[rim+R*Math.sin(t),y,R*Math.cos(t)]
        m.tube(p(a),p(b),.018,.018,accent,5)
        m.tube(p(a),p(b,2.704,.168),.006,.006,cream,4)
      }
      m.box(rim+.316,3.035,0,.218,.044,.226,accent)
    })
  })
  for(const side of [-1,1]){
    const origin:Pt=[x+stripe*side,z],yaw=half*side
    r.glass.face(x+side*(rim+.428),3.46,z,1.818,1.086,0xaababe,0,-yaw)
    practice(r.activity,r.group,{kind:'basketball',origin,yaw,range:rim-stripe,flight:1.067,side},
      ()=>0,r.world(...origin),r.y,r.yaw+yaw)
  }
}
