import {install,roomMount} from './things/door-handling/mounts.ts'
import {Leaf} from './things/door-handling/hinge.ts'
import * as T from 'three'
import {Batch,CARPET,GLASS,LIGHT,PAINT,PLASTER,STEEL,WOOD,type V} from './mesh.ts'
import {clinicDoor as d,clinicShop as shop,clinicCeiling as H,lobbyX as X,lobbyZ as Z,lobbySouth as S} from './eye-clinic-plan.ts'
import {eyeglassShop} from './eye-clinic-shop.ts'
import {random} from './geo.ts'
import type {Room} from './room.ts'

const pi=Math.PI,half=pi*.5
const ivory=0xe9e6df,paper=0xf5f1e9,edge=0x463d38,trim=0x504842,panel=0xb2a394,metal=0xaaaba6
const ink=0x29292b,teal=0x577d7a,cabinet=0xcaa579
const steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.27})
const glass=new T.MeshStandardMaterial({color:0xadc6c5,transparent:true,opacity:.162,depthWrite:false,roughness:.23})
const left=d.u-1.029,neck=Z+2.41,shopAxis=(neck+S)*.5

function wall(r:Room,x:number,z:number,u:number,v:number,color=ivory){
  const w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
  r.m.frame((x+u)*.5,0,(z+v)*.5,a,()=>{
    r.m.box(0,H*.5,0,w+.036,H,.141,color,PLASTER)
    r.m.box(0,.05,0,w+.054,.105,.16,trim)
  })
  r.wall([x,z],[u,v],.073,H)
}
function sealed(r:Room,x:number,z:number,a:number,w=1.029,carcass=panel,double=false){
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,1.061,.083,w,2.141,.062,carcass,PAINT)
    for(const s of [-1,1]){
      r.m.box(s*w*.5,1.075,.107,.064,2.151,.101,edge,STEEL)
      if(double)r.m.box(.276*w*s,1.473,.121,.082,.571,.026,0x3f484e,GLASS)
    }
    r.m.box(0,2.148,.107,w+.057,.064,.101,edge,STEEL)
    if(double)r.m.box(0,1.063,.129,.012,2.069,.012,edge)
    const tx=double?.071:w*.5-.13
    r.m.tube([tx,.948,.118],[tx,.948,.168],.036,.037,metal,8)
    r.m.box(tx-.058,.949,.172,.136,.024,.029,metal,STEEL)
  })
}

function enclosure(r:Room){
  const {m}=r,x=shop.u,end=shop.u+shop.deep
  // Public lobby, waiting area, linking hall and optical dispensary.
  // Staff areas and exam rooms are closed along this route.
  wall(r,left,.089,left,S)
  wall(r,left,S,x,S)
  wall(r,X,.116,X,neck,paper)
  wall(r,X,neck,x,neck)
  wall(r,x,shop.left,x,shopAxis-.531)
  wall(r,x,shopAxis+.531,x,shop.right)
  wall(r,x,shop.left,end,shop.left)
  wall(r,x,shop.right,end,shop.right)
  wall(r,end,shop.left,end,shop.right)
  m.box(x,(H+2.129)/2,shopAxis,.141,H-2.129,1.142,ivory,PLASTER)
  for(const s of [-1,1])m.box(x,1.091,shopAxis+s*.536,.196,2.192,.063,trim,STEEL)
  m.box(x,2.169,shopAxis,.196,.08,1.109,trim)
  for(const u of [d.u+1.411,d.u+3.422,d.u+5.776,d.u+7.386,X+2.17])sealed(r,u,S,pi)
  sealed(r,shop.u-1.224,neck,0)
  sealed(r,shop.u-1.134,S,pi,1.234,0x555d61)
  sealed(r,end-1.348,shop.left,0,1.74,panel,true)
  sealed(r,end-.672,shop.right,pi,.998,0x727a70)
  for(const s of [-1,1]){
    const v=Z+s*.515
    sealed(r,X,v,-half,.992,0xa29486)
    m.box(X-.153,1.623,v,.019,.044,.196,paper)
    m.tube([X-.165,.959,Z+s*.938],[X-.204,.959,Z+s*.938],.04,.043,ink,8)
  }
  for(const offset of [-2.408,-1.831,-1.075,0,1.075,1.879,2.345])
    m.box(X-.125,H/2,Z+offset,.053,H,offset===0?.081:.034,ink,STEEL)
  m.box(X-.115,H-.044,Z,.049,.067,4.778,ink)
  m.box(X-.113,2.143,Z,.071,.058,2.132,ink)
  m.box(X+.037,H/2,neck+.05,.087,H,.097,ink)
  for(const u of [X+1.002,X+2.221,X+3.44])m.box(u,H/2,neck+.072,.021,H,.013,trim)
  m.box(X+2.944,2.602,shopAxis,.19,.655,S-neck,ivory)
  m.box(X+3.748,H/2,S-.11,.098,H,.078,trim)
  // A glazed unit immediately beside the door to Optical Services.
  const box=x-1.124
  m.box(box,1.404,S-.135,1.154,1.957,.07,0xf2eade)
  m.box(box,2.111,S-.18,1.117,.397,.036,0xab342e,LIGHT)
  r.label('Eyewear',box,2.122,S-.209,.858,.203,pi,0xb13931,paper)
  for(let j=0;j<7;j++){
    m.box(box,.636+j*.184,S-.235,1.115,.018,.219,metal)
    for(let k=0;k<4;k++){
      const u=box+(k-1.5)*.236,y=.704+j*.184
      for(const s of [-1,1])m.tube([u+s*.042,y,S-.251],[u+s*.042,y,S-.262],.037,.037,ink,8)
      m.box(u,y,S-.259,.043,.011,.014,metal)
    }
  }
  r.glass.box(box,1.393,S-.345,1.139,1.931,.019,0xcdd4d4,GLASS)
  r.block(box,S-.211,1.145,.271,0,2.241)
}

function ceiling(r:Room,x0:number,x1:number,z0:number,z1:number,lit:boolean){
  const {m}=r
  const w=x1-x0,d=z1-z0,x=(x0+x1)*.5,z=(z0+z1)*.5
  m.box(x,H+.023,z,w,.055,d,0xe2dfd8,PLASTER)
  const cols=Math.round(w/1.219),rows=Math.round(d/.61)
  for(let i=0;i<=cols;i++)m.box(x0+i*w/cols,H-.011,z,.018,.014,d,0xd7d3ca)
  for(let i=0;i<=rows;i++)m.box(x,H-.011,z0+i*d/rows,w,.014,.018,0xd7d3ca)
  for(let j=0;j<rows;j++){
    if(lit?j%4!==1:j!==Math.floor(rows/2))continue
    for(let i=0;i<cols;i+=2){
      const u=x0+(i+.5)*w/cols,v=z0+(j+.5)*d/rows
      if(lit&&(i*7+j*5)%15===2){
        m.box(u,H-.037,v,.619,.04,.57,0x797a79)
        for(let k=0;k<4;k++)m.box(u,H-.049-k*.009,v,.458-k*.092,.012,.451-k*.092,k%2?0xb1b0a8:0x65686a)
      }else{
        m.box(u,H-.029,v,w/cols-.016,.026,d/rows-.012,metal)
        m.box(u,H-.043,v,w/cols-.077,.024,d/rows-.071,0xf3eee2,LIGHT)
        for(const s of [-1,1])m.box(u,H-.062,v+s*.083,w/cols-.079,.005,.009,0xeeeadd)
      }
    }
  }
}

function vestibule(r:Room){
  const {m}=r,x=d.u+.106,z=2.967
  m.box(d.u,.008,1.959,1.916,.013,3.671,0x424042,CARPET)
  wall(r,d.u+1.134,.161,d.u+1.134,z)
  wall(r,d.u+1.134,z,X-11.666,z)
  sealed(r,d.u+1.13,1.412,-half,1.464,0xc3b9a9,true)
  for(const v of [.993,1.284]){
    m.box(left+.104,1.08,v,.057,.232,.154,ink)
    m.tube([left+.129,1.08,v],[left+.152,1.08,v],.064,.064,v<1?0x3f6683:0x757a77,11)
    m.box(left+.154,1.164,v,.01,.041,.109,0xdec96e)
  }
  for(const v of [.904,1.316])m.box(left+.081,1.644,v,.018,.297,.241,paper)
  m.box(left+.094,.362,1.83,.027,.375,.541,paper)
  for(let j=0;j<12;j++)m.box(left+.115,.224+j*.024,1.846,.011,.01,.481,metal)
  for(const s of [-1,1])m.box(x+s*1.032,H/2,z,.083,H,.137,ink,STEEL)
  for(const y of [2.191,2.858])m.box(x,y,z,2.124,.071,.133,ink,STEEL)
  r.glass.box(x,2.493,z,2.014,.671,.024,0x84a5ab,GLASS)
  m.box(x,.012,z-.055,2.146,.022,.145,metal)
  const leaves=[-1,1].map(s=>{
    const b=new Batch()
    for(const f of [-1,1])b.box(f*.469,1.057,0,.071,2.126,.076,ink,STEEL)
    for(const y of [.116,.922,2.071])b.box(0,y,0,.991,y<.218?.229:.103,.066,ink,STEEL)
    for(const f of [-1,1])b.post(-s*.348,.898,f*.064,.366,.018,metal,7)
    b.box(s*.4,2.012,.041,.138,.056,.047,metal)
    b.box(0,1.108,.038,.89,.043,.012,0xe6e5dc)
    if(s<0){
      b.tube([0,1.473,-.027],[0,1.473,-.032],.1,.1,0xdec24d,16)
      b.box(0,1.464,-.038,.16,.043,.012,ink)
      b.box(0,1.181,-.03,.131,.137,.015,0x2f5089)
      b.tube([0,1.17,-.037],[0,1.17,-.042],.041,.041,ivory,9)
      b.tube([0,1.17,-.042],[0,1.17,-.046],.028,.028,0x2f5089,9)
    }
    const door=b.mesh(steel,false),window=new T.Mesh(new T.BoxGeometry(.932,1.846,.022),glass)
    door.name='Clinic vestibule'
    window.position.y=1.13
    door.add(window)
    door.position.set(x+s*.5,0,z)
    r.group.add(door)
    r.cleanup.push(()=>{door.geometry.dispose();window.geometry.dispose()})
    return door
  })
  const mount=roomMount(r,x,z,0,0,2,2.126,'clinic','manual',(l,i)=>{
    const angle=l.yaw()-r.yaw
    leaves[i].rotation.y=angle
    leaves[i].position.set(x-l.sign*(1-.5*Math.cos(angle)),0,z-.5*Math.sin(l.arc*l.q))
  })
  mount.pane=i=>leaves[i].children[0]
  for(const s of [1,-1])install(mount,new Leaf(mount.at,s),1,1.562,.076,
    ()=>({reach:.848,stand:.064,height:1.081,span:.366,radius:.018}))
  let t=0
  r.activity.animate((dt,p)=>{
    if(mount.live)return
    const [u,v]=r.toRoom([p.x,p.z])
    const inside=Math.abs(u-x)<1.516&&Math.abs(v-z)<1.394
    t=Math.min(1,Math.max(inside?1:0,t+dt*(Math.hypot(u-x,v-z)<3.49?3.37:-1.643)))
    const a=t*t*(3-2*t)*1.562
    for(let i=0;i<2;i++){
      const s=i?1:-1
      leaves[i].rotation.y=-s*a
      leaves[i].position.set(x+s*(1-.5*Math.cos(a)),0,z-.5*Math.sin(a))
    }
  })
}

function poster(r:Room,x:number,y:number,z:number,a:number,w:number,h:number,i:number){
  // Small framed landscapes between the north windows.
  const rnd=random(41006+i)
  r.m.frame(x,y,z,a,()=>{
    const {m}=r
    m.box(0,0,0,w,h,.038,i%2?0x292829:0xa39276)
    m.box(0,0,.019,w-.036,h-.033,.012,paper)
    m.box(0,0,.029,w*.847,h*.78,.008,0xaca697)
    m.box(0,h*.094,.035,w*.847,h*.586,.008,0xc2c8c5)
    for(let j=0;j<17;j++){
      const u=(rnd()-.5)*w*.71,t=(.1+rnd()*.326)*h
      m.box(u,t*.5-h*.164,.041+j*.0005,w*.068,t,.004,rnd()>.5?0x515c53:0x696b5c)
    }
    m.box(w*.268,-h*.5-.082,0,.176,.102,.027,ink)
    for(let j=0;j<3;j++)m.box(w*.268,-h*.467-.078-.015*j,.015,.129,.005,.007,paper)
  })
}
function mural(r:Room){
  const {m}=r
  for(let i=0;i<24;i++){
    const p=(j:number):V=>[d.u+4.533+Math.cos(pi*j/12)*.435,1.591+.437*Math.sin(pi*j/12),S-.084]
    m.tri([d.u+4.533,1.591,S-.084],p(i+1),p(i),[0x2b2829,0xf6efe3,0xe4bd39,0x9b3631][Math.floor((i+2)/6)%4])
    m.tube(p(i),p(i+1),.008,.008,0x3a3c36,4,0,false)
  }
  for(const [u,y,w,h,index] of [[-6.114,1.69,.584,.376,1],[-5.901,1.137,.424,.318,3],[-3.868,1.453,.741,.526,2],[-1.128,1.58,.409,.344,4],[-1.128,1.149,.361,.28,5]])
    poster(r,X+u,y,.233,0,w,h,index)
  poster(r,X-1.837,1.428,S-.144,pi,.866,.638,0)
  const x=X-3.553,z=S-.222
  m.box(x,1.803,z,1.431,.812,.131,ink)
  m.box(x,1.803,z-.07,1.389,.771,.019,0x214164,LIGHT)
  r.label('Waterloo',x+.263,2.034,z-.086,.68,.144,pi,0x244663,paper)
  for(let i=-2;i<=2;i++){
    m.box(x+i*.226,1.687,z-.083,.184,.182,.013,0x376381)
    m.box(x+i*.226,1.551,z-.083,.146,.043,.013,0x7294a9)
    m.tube([x+i*.226,1.685,z-.095],[x+i*.226,1.685,z-.105],.051,.051,i%2?0xf1d387:0xe7dfbc,8)
  }
  m.box(x-.161,.727,S-.106,.012,1.378,.014,ink)
}

function desk(r:Room){
  const {m}=r,front=Z+1.637,x=X-9.174
  r.zone('Reception',x,front+1.187,9.397,3.991)
  m.box(x,.577,front,5.048,1.154,.112,teal)
  m.box(x,1.17,front-.052,5.119,.056,.354,0xe2ccab)
  m.box(x,.08,front+.07,5.051,.122,.038,metal)
  for(let j=0;j<=3;j++)m.box(x+(j-1.5)*1.67,.558,front+.056,.037,1.111,.044,metal)
  m.box(x,.762,front-.483,5.007,.073,.824,0xb69d7f)
  for(const s of [-1,1])m.box(x+s*2.426,.397,front-.471,.086,.765,.881,metal)
  r.block(x,(front+.033)*.5,5.059,front+.06,0,1.161,true)
  for(let j=-1;j<2;j++){
    const u=x+1.465*j
    m.post(u,.809,front-.486,.372,.018,ink)
    m.box(u,1.196,front-.527,.602,.349,.056,ink,0,.127*j)
    m.box(u,.823,front-.751,.452,.025,.139,0x393a39)
    r.prop('swivel',u,front-1.251)
    if(j!==0)r.patron('study',u,front-1.251,0)
  }
  // A pair of little orange gourds, the pump bottle and carved rabbit
  // occupy the waiting-room end of the reception ledge in the tour.
  for(const v of [-2.08,2.124]){
    for(let n=0;n<7;n++){
      const t=n*2*pi/7
      m.post(x+v+.052*Math.cos(t),1.203,front-.085+.052*Math.sin(t),.106,.038,0xec782a,8,.033)
    }
    m.post(x+v,1.291,front-.085,.05,.008,0x80684c,7)
  }
  m.post(x+1.759,1.148,front-.113,.152,.069,0xb4a68d,9,.041)
  m.post(x+1.759,1.287,front-.113,.059,.041,0xb4a68d,8)
  for(const s of [-1,1])m.post(x+1.755+s*.018,1.336,front-.113,.054,.014,0xb4a68d,6,.006)
  for(const u of [x+2.825,X+.775]){
    const v=u>X?neck+.344:front+.019
    m.post(u,.009,v,.029,.162,paper,11)
    m.post(u,.02,v,1.05,.022,paper,8)
    m.box(u,1.099,v,.132,.238,.15,paper)
    m.box(u,1.079,v+.078,.092,.134,.031,metal)
    r.block(u,v,.22,.219,0,1.194,false)
  }
  poster(r,X-8.386,1.646,.225,0,.943,.593,6)
  for(let i=0;i<5;i++){
    const u=d.u+1.564+i*.682
    m.box(u,.417,3.315,.671,.835,.689,cabinet,WOOD)
    m.box(u,.863,3.315,.689,.071,.733,0x565153)
    m.box(u,1.986,3.161,.672,.697,.388,cabinet,WOOD)
    for(const h of [.712,1.742])m.box(u+.26,h,h>1?3.372:3.676,.017,.111,.018,metal)
  }
  r.block(d.u+2.915,3.315,3.39,.721,0,.902)
  m.box(d.u+2.995,1.1,3.352,.746,.403,.519,0x303436)
  m.box(d.u+2.995,1.323,3.349,.689,.096,.482,0x474545)
  // Return cabinet closes the space behind reception without blocking
  // the broad aisle directly in front of it.
  m.box(X-12.105,.383,3.507,.782,.766,.889,0xc6c1b4)
  r.block(X-12.105,3.507,.782,.89,0,.801)
}

function seats(r:Room){
  const {m}=r
  r.zone('Waiting area',X-3.111,Z,6.436,5.883)
  for(const v of [-.946,1.676])for(const s of [-1,1]){
    const a=s<0?pi:0,z=Z+v+s*.262
    r.row(()=>{
      for(let j=0;j<6;j++){
        const x=X-5.217+j*.537+(j>=3?.281:0)
        m.frame(x,0,z,a,()=>{
          m.box(0,.456,0,.454,.051,.418,0xbdb8ae,PAINT)
          m.box(0,.719,-.213,.433,.298,.037,0xa7a299,PAINT)
          for(const f of [-1,1]){
            m.box(f*.194,.717,-.183,.053,.285,.075,0xaaa69f,PAINT,-f*.371)
            m.box(f*.204,.027,0,.019,.021,.481,metal,STEEL)
            m.post(f*.202,.029,.213,.415,.011,metal,6)
            m.post(f*.203,.028,-.195,.714,.011,metal,6)
          }
        })
        r.block(x,z,.432,.381,a,.876,false)
        r.seat(x,z,a)
      }
    })
  }
  const x=X-3.654,z=Z+.362
  m.box(x,.391,z,.753,.024,.462,0x9aa7a5,GLASS)
  for(const s of [-1,1])for(const t of [-1,1])m.post(x+s*.311,.013,z+t*.181,.366,.012,metal,5)
  m.box(x-.112,.444,z,.174,.091,.117,0x79a69c)
  m.box(x-.116,.5,z,.055,.04,.018,paper)
  m.post(x+.074,.405,z,.154,.049,paper,7,.041)
  m.box(x+.093,.58,z,.071,.017,.02,paper)
  r.block(x,z,.741,.452,0,.414,false)
  m.box(X-.533,1.022,Z-2.087,.651,1.926,.441,0xa6b8b2,GLASS)
  for(const s of [-1,1])m.post(X-.533+s*.318,.009,Z-1.855,1.974,.012,metal,6)
  for(let i=0;i<6;i++){
    m.box(X-.533,.149+i*.343,Z-2.033,.664,.017,.5,metal,STEEL)
    if(i<5)m.post(X-.411,.149+i*.343,Z-1.861,.131,.039,paper,8)
  }
  r.block(X-.533,Z-2.055,.646,.501,0,1.988)
}

export function clinicInterior(r:Room){
  r.m.slab(r.outer,0,0x746f6e,CARPET)
  ceiling(r,left,X,.069,S,true)
  ceiling(r,X,shop.u,neck,S,false)
  ceiling(r,shop.u,shop.u+shop.deep,shop.left,shop.right,true)
  enclosure(r)
  vestibule(r)
  mural(r)
  desk(r)
  seats(r)
  eyeglassShop(r)
}
