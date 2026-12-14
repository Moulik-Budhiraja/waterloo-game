import {local} from './geo.ts'
import {half,pi,ink,ivory,tableTop,laptop,book,cup} from './furniture.ts'
import {STEEL,PAINT,WHITEBOARD,PLASTER,UPHOLSTERY} from './mesh.ts'
import {workAreas} from './study.ts'
import {mathLab} from './m3-lab.ts'
import {clock} from './eng-physics-study.ts'
import type {Room} from './room.ts'

const post=0xb7bebe,ochre=0xc87844,blue=0x4a6f86
function pane(r:Room,x:number,z:number,w:number,a:number,h:number){
  const {m}=r
  r.glass.face(x,h*.5,z,w,h,0x7ea4ae,0,a)
  m.frame(x,0,z,a,()=>{
    m.box(0,.066,0,w,.131,.117,post,STEEL)
    m.box(0,h,0,w,.081,.091,post,STEEL)
    m.box(0,1.09,0,w,.039,.086,post,STEEL)
    const n=Math.ceil(w/1.324)
    for(let i=0;i<=n;i++)m.box(w*(i/n-.5),h/2,0,.061,h,.108,post,STEEL)
    if(h<r.h)m.box(0,(r.h+h)*.5,0,w,r.h-h,.119,0xe3dfcd,PLASTER)
  })
  r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.045,h)
}
function table(r:Room,x:number,z:number,a:number,n=2,kind=0){
  const w=n*.688+.229
  r.block(x,z,w,1.319,a,.805,false)
  r.m.frame(x,0,z,a,()=>{
    tableTop(r.m,w,.876,ivory)
    if(kind===1)r.m.frame(.353,.768,.163,.044,()=>laptop(r.m))
    if(kind===2){
      book(r.m,-.252,.758,.084,-.218,blue)
      cup(r.m,.494,.75,.21,ochre)
    }
  })
  for(let i=0;i<n;i++)for(const s of [-1,1])
    r.prop('chair-cream',...local(x,z,a,(i-(n-1)/2)*.719,.668*s),a+(s<0?0:pi)+.086*Math.sin(i*s*1.618))
}
function plaque(r:Room,x:number,z:number,a:number,id:string,w=1.068){
  r.m.box(x,1.622,z,w,.466,.031,0xbbc1c5,STEEL,a)
  r.label('Statistics and Actuarial Science',...xyz(x,1.722,z,a,.02),w-.05,.112,a,0xd0d7d7,0x202e35)
  r.label(id,...xyz(x,1.541,z,a,.02),w,.194,a,0x4d5860,0xf8f9f6)
}
function xyz(x:number,y:number,z:number,a:number,d:number):[number,number,number]{
  const [u,v]=local(x,z,a,0,d)
  return [u,y,v]
}
function commons(r:Room){
  const {m}=r
  // Double vestibule aligned to the two pairs of exterior doors.
  for(const x of [-15.947,-6.516])pane(r,x,20.476,2.923,half,3.122)
  for(const [x,w] of [[-14.701,2.495],[-11.234,.756],[-7.771,2.521]])pane(r,x,19.008,w,0,3.122)
  for(const x of [-12.529,-9.937]){
    m.box(x,2.284,19.008,1.917,.085,.127,post,STEEL)
    r.glass.face(x,2.707,19.008,1.866,.763,0x658492)
    m.box(x,(r.h+3.121)*.5,19.008,1.882,r.h-3.121,.143,0xc3c5c0,PLASTER)
  }
  m.horizontal(-11.232,.022,20.27,8.947,3.485,0x4b5355)
  // The sign faces across the open well, along its slanted northern edge.
  const t=Math.atan2(3.047,5.19)
  m.frame(-13.129,r.h-.468,3.519,t,()=>{
    m.box(0,.09,0,5.924,1.023,.171,0x617b77,PAINT)
    m.box(0,.12,.109,4.774,.826,.094,0x1e1928)
    r.label('STATISTICS AND ACTUARIAL SCIENCE',0,.121,.165,4.66,.575,0,0x291b39,0xf0e9f8)
  })
  m.box(-12.721,2.886,-3.102,5.874,.598,.176,ochre,PAINT)
  // Waste sorting bank beside the double doors into 1006.
  m.box(-2.186,.543,-3.825,.735,1.086,2.638,0x343937,PAINT)
  r.block(-2.186,-3.825,.735,2.638,0,1.09)
  for(let j=0;j<4;j++){
    const z=-4.809+.656*j
    m.box(-2.555,.659,z,.033,.58,.55,0x1a1e20,STEEL)
    m.box(-2.308,1.083,z,.488,.032,.381,ink)
    m.box(-1.878,1.24,z,.052,.267,.618,[0x556064,0x296a9a,0x2173aa,0x2a6d4e][j],PAINT)
  }
  m.box(-1.801,2.591,.05,.174,.264,1.341,0x777870,STEEL)
  r.label('M3 1006',-1.891,2.591,.05,1.293,.231,-half,0x666c70,ivory)
  clock(r,-1.832,2.481,4.294,-half)
  r.zone('Study area',-19.717,3.73,6.834,9.318)
  for(const [x,z,t] of [[-21.757,.492,0],[-21.757,3.584,1],[-21.757,6.711,2],[-17.835,2.228,2],[-17.835,5.596,0]])
    table(r,x,z,0,2,t)
  for(const z of [-12.238,-8.466,-4.714,10.627,14.203])table(r,-18.815,z,half,3,z>8?0:1)
  for(const z of [3.53,8.417,13.824])r.bench('sofa-blue',-15.13,z,half)
  for(const z of [3.468,8.349,13.771]){
    m.frame(-13.838,0,z,half,()=>tableTop(m,1.331,.566,ivory,.434))
    r.block(-13.838,z,.591,1.342,0,.453)
  }
  for(const z of [-15.353,15.63])r.plant(-19.663,z,false)
}
function computers(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    tableTop(m,2.524,1.334,0x858382)
    m.box(0,.796,0,2.455,.082,.197,0x555657,STEEL)
  })
  r.block(x,z,2.523,1.784,a,1.269,false)
  for(const s of [-1,1])for(const u of [-.664,.664]){
    const yaw=a+(s>0?0:pi)
    const [U,V]=local(x,z,a,u,s*.844)
    for(const k of [-1,1])r.prop('display',...local(x,z,a,u+k*.292,s*.168),yaw,.771,.887)
    r.prop('chair-black',U,V,yaw+pi)
  }
}
function dataScience(r:Room){
  const {m}=r
  r.zone('M3 2102',.866,4.766,9.067,7.469)
  r.zone('M3 2119',9.167,4.79,7.325,7.432)
  r.zone('Data Science Graduate Lounge',.806,12.451,8.726,7.543)
  for(const [a,b]of [[2.336,5.91],[10.019,14.817]])pane(r,-3.678,(a+b)/2,b-a,half,2.64)
  m.box(.852,r.h*.5,8.448,8.82,r.h,.102,ochre,PAINT)
  mathLab(r)
  for(const x of [-1.168,3.124,8.112,11.278])computers(r,x,4.579,0)
  for(const x of [-.891,2.317])computers(r,x,-4.494,0)
  m.box(1.327,1.595,-8.239,4.239,1.478,.065,0xedeade,WHITEBOARD)
  r.bench('sofa-grey',-2.926,12.213,half)
  r.bench('sofa-grey',-2.925,13.89,half)
  r.bench('sofa-grey',-1.749,16.38,pi)
  r.bench('sofa-grey',-.064,16.38,pi)
  table(r,2.051,11.637,0,3,2)
  r.plant(-3.117,16.336)
  for(const [z,id]of [[2.878,'2102'],[10.493,'2103']] as const)plaque(r,-3.774,z,-half,id,.928)
}
function study(r:Room){
  const m=r.m
  // Upper study area with individual white writing bays and acoustic tiles.
  r.zone('M3 3102',.912,-1.693,9.073,8.77)
  plaque(r,-3.849,1.056,-half,'3102')
  for(const s of [-1,1]){
    const x=.891+s*3.608
    for(let j=0;j<3;j++){
      const z=-4.507+j*2.274
      const a=s<0?-half:half
      const w=2.005
      const wall=x+s*.641
      m.box(wall,1.586,z,.075,1.906,w,0xf1efe6,WHITEBOARD)
      m.box(wall-s*.037,.653,z,.131,.071,w-.025,0xa6b2b5,STEEL)
      for(let k=0;k<4;k++){
        const v=z+(k-1.5)*.33
        for(let p=0;p<6;p++){
          const angle=pi*p/3
          m.tri([wall,2.966,v],[wall,2.966+.188*Math.cos(angle),v+.188*Math.sin(angle)],
            [wall,2.966+.188*Math.cos(angle+pi/3),v+.188*Math.sin(angle+pi/3)],k%2?0xc9b796:0x626364,UPHOLSTERY)
        }
      }
      m.frame(x,0,z,a,()=>tableTop(m,1.694,.527,ivory))
      r.block(x,z,.572,1.664,0,.786)
      r.prop('chair-black',x-.649*s,z,a)
      if(j<2){
        const v=z+1.117
        m.box(x-s*.314,1.104,v,2.186,2.208,.086,0xdbd9d2,PLASTER)
        r.block(x-s*.314,v,2.186,.086,0,2.208)
      }
    }
  }
  for(const z of [5.818,9.743])table(r,.62,z,0,4,z>8?2:1)
  r.zone('M3 3103',.867,8.229,8.926,9.641)
  m.box(.826,1.711,12.853,4.415,1.421,.088,0xf2eee3,WHITEBOARD)
}
function westLounge(r:Room){
  if(r.level===2){
    r.zone('M3 2008',-20.436,3.927,5.536,7.882)
    for(const [z,t]of [[1.461,0],[4.537,2]])table(r,-21.217,z,0,2,t)
    r.bench('sofa-grey',-22.618,6.86,half)
    r.bench('sofa-grey',-21.292,7.348,pi)
    r.bench('sofa-grey',-19.613,7.348,pi)
  }else{
    r.zone('M3 3008',-21.139,4.955,4.174,5.899)
    table(r,-21.249,3.839,0,2,2)
    r.bench('sofa-grey',-22.692,5.961,half)
    r.bench('sofa-grey',-21.353,7.267,pi)
    r.bench('seat-grey',-19.975,7.267,pi)
  }
}
export function mathSpaces(r:Room){
  if(r.level===1)return commons(r)
  workAreas(r,id=>id.length!==4||Number(id[1])>=8||/^[234]008$/.test(id)||['2119','2102','2103','3102','3103','4107','4206'].includes(id))
  if(r.level<=3)westLounge(r)
  if(r.level===2)dataScience(r)
  if(r.level===3)study(r)
  if(r.level===4){
    for(const [x,z]of [[.569,7.751],[.48,-13.483]])table(r,x,z,0,4,1)
  }
}
