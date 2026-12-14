import {CARPET,LIGHT,PLASTER,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {partition,locked} from './west-college.ts'
import {grandPiano,upright} from './west-music.ts'
import {hanging} from './west-grebel-lobby.ts'
import {panelLights,softSeat} from './west-furnish.ts'
import {gChapel,gPeak,gNave} from './west-grebel-plan.ts'
import type {Room} from './room.ts'

const centre=gNave,linen=0xece9de,cedar=0x7d4d2b
function roof(r:Room){
  const m=r.m,high=6.435
  for(const s of [-1,1]){
    const e=centre+s*8.118
    const start:V=[gPeak,high,-26.163],end:V=[gPeak,high,-10.802]
    const left:V=[e,3.371,-22.964],right:V=[e,3.371,-12.971]
    if(s<0)m.quad(left,start,end,right,linen,PLASTER)
    else m.quad(right,end,start,left,linen,PLASTER)
    // The exterior gable faces out. Return the stone inside, including
    // a narrow overlap above the sloping beam along each end wall.
    for(const front of [true,false]){
      const eave=front?-23.047:-13.184,peak=front?-26.258:-10.595
      const a:V=[e,2.969,eave],b:V=[centre,2.969,peak],c:V=[gPeak,6.349,peak],d:V=[e,3.363,eave]
      if(front===(s<0))m.quad(a,b,c,d,0x9a8770,STONE)
      else m.quad(d,c,b,a,0x9a8770,STONE)
    }
    m.box(e,3.208,-18.049,.234,.243,10.149,linen)
    for(let i=0;i<=6;i++){
      const far=-26.208+i*2.515,near=-23.136+i*1.669
      m.tube([gPeak,high-.136,far],[e,3.295,near],.151,.151,linen,4,PLASTER)
      if(i<6){
        const mid:V=[centre+s*4.439,4.703,(far+near)*.5+1.045]
        m.tube([gPeak,high-.135,far],[e,3.197,near+1.665],.106,.106,linen,4,PLASTER)
        m.tube([gPeak,high-.153,far+2.503],mid,.103,.106,linen,4,PLASTER)
        m.tube(mid,[e,3.209,near],.105,.105,linen,4,PLASTER)
      }
    }
    for(const d of [1.912,5.647])for(const z of [-22.131,-17.634,-13.821]){
      const y=3.184+.07*d,h=high-.296-.326*d-y
      const x=centre+d*s
      m.post(x,y,z,h,.009,trim,7)
      m.post(x,y-.268,z,.591,.168,0xffedbc,14,.164,LIGHT)
      m.post(x,y+.32,z,.047,.163,0xb5a795,11,.141,STEEL)
    }
  }
}

function instruments(r:Room){
  const {m}=r
  m.box(gPeak,3.792,-25.822,.144,2.916,.189,cedar,WOOD)
  m.box(gPeak,4.19,-25.726,1.727,.141,.181,cedar,WOOD)
  m.box(gPeak,3.77,-25.706,.076,2.728,.036,0xc1894c,WOOD)
  grandPiano(r,-37.891,-24.196,half)
  upright(r,-44.754,-22.617,-.356)
  m.frame(-31.984,0,-22.672,.356,()=>{
    m.box(0,.511,0,2.197,1.012,.814,cedar,WOOD)
    m.box(0,1.858,-.342,2.179,1.689,.132,0x553521,WOOD)
    m.box(0,2.736,-.071,2.175,.113,.675,cedar,WOOD)
    for(const side of [-1,1])m.box(side*1.041,1.811,-.062,.104,1.906,.677,cedar,WOOD)
    for(let i=0;i<21;i++){
      const u=-.912+i*.091,h=1.557-.037*i
      m.post(u,.969,.036,h,.037,0xb2b4af,8,.037,STEEL)
      m.tube([u,1.164,.079],[u,1.21,.079],.023,.032,iron)
    }
    m.box(0,.785,.479,1.316,.163,.177,0x392718,WOOD)
    for(let i=0;i<42;i++)m.box((i-20.5)*.029,.827,.577,.026,.051,.128,cream)
    m.box(0,.428,.997,1.071,.073,.318,cedar,WOOD)
    for(const k of [-1,1])m.box(.438*k,.204,.997,.117,.416,.277,cedar,WOOD)
  })
  r.block(-31.984,-22.672,2.188,1.103,.356,2.796)
  r.block(...local(-31.984,-22.672,.356,0,.997),1.083,.341,.356,.481,false)
  m.frame(-34.856,0,-22.364,.316,()=>{
    m.box(0,.096,0,.497,.179,.354,cedar,WOOD)
    m.box(0,.599,0,.27,.945,.269,cedar,WOOD)
    m.box(0,1.107,0,.571,.081,.438,cedar,WOOD)
    m.box(0,1.163,.155,.451,.036,.036,iron)
  })
  r.block(-34.856,-22.364,.541,.427,.316,1.161)
}

function assembly(r:Room){
  // Five curved rows to either side of the aisle. The chairs turn
  // toward the chancel and narrow to six per half-row near the centre.
  for(let row=0;row<5;row++){
    const radius=2.573+1.309*row,n=6+3*row
    const begin=Math.asin(.986/radius)
    for(let j=0;j<n;j++)for(const k of [-1,1]){
      const a=k*(begin+(1.541-begin)*j/(n-1))
      const [x,z]=local(centre,-20.861,a,0,radius)
      r.prop('chair-chapel',x,z,a+pi,.011)
      r.block(x,z,.443,.374,a,.953,false)
      if(r.rnd()<.052)r.patron('seated',x,z,a+pi)
      else r.seat(x,z,a+pi)
    }
  }
}

function foyer(r:Room){
  const {m}=r
  const x=( -42.166-34.836 )*.5
  r.divider(x,-11.382,7.326,0,linen,-.152,true,2.991,'CHAPEL')
  m.box(x,3.938,-11.374,7.307,1.973,.176,linen,PLASTER)
  m.box(gPeak,5.435,-11.374,4.237,1.058,.173,linen,PLASTER)
  m.box(-39.342,2.934,-9.086,9.135,.092,4.572,linen,PLASTER)
  r.zone('Chapel foyer',-39.369,-9.112,9.038,4.433)
  m.box(-43.038,1.405,-11.238,1.592,2.823,.097,linen)
  hanging(r,[-42.928,-11.114],0,1.087,.897,0x714237)
  partition(r,[-39.627,-5.067],[-39.627,-1.291])
  partition(r,[-39.627,-1.291],[-46.347,-1.291])
  partition(r,[-46.347,-1.291],[-46.347,-6.72])
  r.divider(-43.169,-6.703,1.836,pi,linen,0,false,r.h,'Prayer room')
  r.zone('Prayer and preparation',-43.715,-3.824,5.127,4.935)
  r.carpet(-42.993,-3.861,6.511,5.017,0x816c54)
  for(const z of [-5.592,-4.26,-2.879])softSeat(r,-45.657,z,half,0x684a3e)
  softSeat(r,-40.399,-2.116,-half,0x7b5540)
  r.plant(-40.327,-3.957)
  panelLights(r,-42.143,-3.691,2,2,2.883,2.177)
  panelLights(r,-39.3,-8.997,3,1,2.812,0,2.815)
}

export function chapel(r:Room){
  r.zone('Grebel Chapel',centre,-18.338,17.512,13.683)
  r.m.slab(gChapel,.009,0xa48d70,CARPET)
  roof(r);instruments(r);assembly(r);foyer(r)
}
