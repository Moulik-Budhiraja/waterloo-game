import type {Room} from './room.ts'
import type {TeachingSpace} from './data.ts'
import {presentation} from './lecture.ts'
import {half,ink,pi,silver} from './furniture.ts'
import {PAINT,STEEL,LIGHT,WOOD,PLASTER,BRICK,WHITEBOARD,SLATS} from './mesh.ts'
import {local} from './geo.ts'

const maple=0xb19074,edge=0x725845,plaster=0xebe8df,blue=0x729ca8
const ceiling=2.992

// The Teaching and Learning Spaces before/after photographs show that
// the former projector, dais and rows have all gone. Each group now has
// its own wall display, powered table, input selector and six loose seats.
function station(r:Room,x:number,z:number,a:number,name:string){
  const {m}=r,p=(u:number,v:number)=>local(x,z,a,u,v)
  presentation(r,x,z,a,1.681,1.514,.96,p(0,.089))
  r.screens[r.screens.length-1].owner=name
  r.sight.box(...r.world(x,z),1.735,.138,r.yaw+a,r.y+.952,1.103,true,r.l)
  m.frame(x,0,z,a,()=>{
    m.box(0,1.514,0,1.743,1.019,.109,ink)
    m.face(0,1.514,.057,1.68,.953,0x2f3138)
    m.box(0,1.001,.018,.171,.026,.05,ink)
    m.box(0,2.451,-.026,.173,.31,.055,0x7fefad,LIGHT)
    m.box(0,2.451,.005,.151,.293,.073,0x6b706b,PAINT)
    // A round end on a straight-sided table leaves space to turn
    // between the two banks. The dark channel feeds the desktop ports.
    for(const [y,depth,c] of [[.707,.027,edge],[.734,.032,maple]]){
      m.box(0,y,.729,1.361,depth,1.547,c,WOOD)
      m.post(0,y-depth/2+.001,1.502,depth,.68,c,28,.68,WOOD)
    }
    for(const v of [.271,1.561]){
      m.box(0,.361,v,.08,.678,.122,ink,STEEL)
      m.box(0,.047,v,.966,.067,.083,ink,STEEL)
      for(const s of [-1,1])m.box(s*.432,.028,v,.076,.05,.079,ink)
    }
    m.box(0,.753,.577,.065,.012,1.263,0x666b6c,STEEL)
    for(const s of [-1,1]){
      m.box(s*.68,.671,.936,.044,.063,.191,plaster)
      for(const d of [-.047,.047])m.box(s*.704,.676,.936+d,.013,.031,.028,ink)
    }
    m.box(0,.792,1.231,.196,.097,.094,ink)
    m.box(0,.862,1.231,.224,.135,.029,ink)
    m.face(0,.862,1.247,.201,.112,0x21435c,LIGHT)
    for(let j=0;j<3;j++)m.face((j-1)*.051,.863,1.25,.028,.02,0xa9c7cb,LIGHT)
  })
  r.block(...p(0,.76),1.315,1.543,a,.751)
  r.barriers.circle(...r.world(...p(0,1.496)),.656,r.y-.061,.827,false)
  const seat=(u:number,v:number,yaw:number)=>{
    const [X,Z]=p(u,v)
    r.prop('chair-blue',X,Z,a+yaw,0,1,name)
    m.frame(X,0,Z,a+yaw,()=>{
      m.box(0,.469,0,.468,.032,.464,blue)
      m.box(0,.745,-.236,.475,.299,.093,blue)
      for(let j=0;j<5;j++)m.box(0,.648+j*.029,-.284,.302,.011,.008,0x45626c)
    })
  }
  for(const s of [-1,1]){
    seat(s*.931,.561,-s*half)
    seat(s*.931,1.342,-s*half)
    seat(s*.579,2.198,pi+s*.643)
  }
}

function board(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,1.31,0,1.028,1.49,.063,silver,STEEL)
    m.box(0,1.31,.002,.979,1.449,.071,plaster,WHITEBOARD)
    m.box(0,.536,.034,1.016,.04,.114,silver,STEEL)
    for(const s of [-1,1]){
      m.box(s*.446,.303,0,.042,.51,.054,ink,STEEL)
      m.box(s*.446,.067,0,.061,.046,.504,ink,STEEL)
      for(const k of [-1,1])m.post(s*.446,0,k*.207,.067,.042,ink)
    }
  })
  r.block(x,z,1.043,.148,a,2.023)
}

function mural(r:Room){
  const {m}=r,z=193.504
  m.box(-34.398,ceiling/2,z,7.728,ceiling,.135,0x59433a,BRICK)
  // Cream and coral acoustic hexagons on the original brick end wall.
  const tiles=[
    [-3.55,1.72],[-3.03,2.047],[-3.02,1.394],[-2.728,.723],[-2.462,2.38],[-2.462,1.727],[-2.462,1.074],[-1.902,1.394],[-1.523,2.109],
    [-.917,1.163],[-.64,.518],[-.39,1.487],[-.392,.859],[.133,1.813],[.131,1.161],[.651,1.493],[.652,.856],[-.04,2.486],
    [1.46,1.701],[1.464,1.043],[1.723,2.488],[2.022,2.027],[2.021,1.361],[2.578,1.698],[2.58,1.044],[3.123,1.363],[3.137,2.428]
  ]
  for(const [u,y] of tiles){
    const X=-34.401+u,k=y===2.488||y===.518?.224:.345
    m.tube([X,y,z-.075],[X,y,z-.151],k,k,0xeed9c6,6)
    for(const [f,g] of [[0,0],[-.479,-.27],[.479,-.27],[0,.543],[-.479,.27],[.479,.27],[0,-.543]]){
      const x=X+k*f,t=y+k*g
      m.tube([x,t,z-.15],[x,t,z-.154],k*.19,k*.19,0xc07e67,6)
    }
  }
  m.box(-34.385,.398,193.171,1.391,.764,.494,edge,WOOD)
  m.box(-34.385,.786,193.171,1.447,.049,.535,maple,WOOD)
  r.block(-34.385,193.171,1.389,.476,0,.815)
}

export function physicsActive(r:Room,room:TeachingSpace){
  const {m}=r,[l,t,u,v]=room.box,x=(l+u)/2,z=(t+v)/2
  if(room.capacity!==48)throw Error('Unexpected capacity of PHY 235')
  r.zone('PHY 235',x,z,u-l,v-t)
  r.carpet(x,z,u-l,v-t,0x6d797e)
  m.box(x,ceiling+.036,z,u-l,.072,v-t,plaster,PLASTER)
  for(let i=-5;i<=5;i++)m.box(x+i*.606,ceiling-.005,z,.019,.018,v-t,0xc6c8c7,STEEL)
  for(let i=-6;i<=6;i++){
    const Z=z+i*1.217
    m.box(x,ceiling-.005,Z,u-l,.018,.019,0xc6c8c7,STEEL)
    if(i%2===0)m.box(x,ceiling-.018,Z,5.417,.038,.062,0xfff4dd,LIGHT)
    if(i%3===0)m.box(x,ceiling-.019,Z+.32,.521,.028,.447,0x6d7474,SLATS)
  }
  for(const s of [-1,1])m.box(x+s*2.716,ceiling-.018,z,.062,.038,v-t-.173,0xfff4dd,LIGHT)
  mural(r)
  const west=[180.462,184.093,187.794,191.411],east=[180.087,183.713,188.457,191.786]
  for(const [i,Z] of west.entries()){
    m.box(-38.326,1.497,Z,.379,2.991,1.862,plaster,PAINT)
    r.block(-38.326,Z,.363,1.851,0,2.954)
    station(r,-38.065,Z,half,'PHY 235 W'+(i+1))
    station(r,-30.618,east[i],-half,'PHY 235 E'+(i+1))
  }
  for(const Z of [178.604,182.278,185.965,189.606]){
    m.box(-38.39,.434,Z,.226,.872,1.771,plaster)
    m.box(-38.375,.88,Z,.263,.042,1.767,plaster,STEEL)
    m.box(-38.269,.757,Z,.033,.081,1.694,silver,SLATS)
  }
  board(r,-38.026,182.294,half-.084)
  board(r,-30.823,181.923,-half+.102)
  board(r,-31.087,176.467,0)
  m.box(x,1.524,t+.061,3.55,1.543,.094,silver,STEEL)
  m.box(x,1.524,t+.113,3.504,1.501,.017,plaster,WHITEBOARD)
  m.box(x,.722,t+.149,3.501,.045,.117,silver,STEEL)
}
