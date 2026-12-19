import {BRICK,GLASS,PANEL,STEEL,STONE,type Batch} from './mesh.ts'
import {segments} from './geo.ts'
import type {Graphics} from './graphics.ts'
import type {Skin} from './park-club-kit.ts'
import {band,cap,doors,elevation,flat,ribbon} from './west-facade.ts'
import {iron,half,cream,pi} from './west-shell.ts'
import {sj1,sj2,dorms,sweeney,finn,louis,sjOrigin,sjSurvey,sjWorld,sjYaw} from './west-jerome-plan.ts'
import {residenceUpper,sjRoofs,towerZinc} from './west-jerome-roof.ts'

type Section=Parameters<typeof cap>[0]
const shale=0x3d4145,graphite=0x54565a,rose=0x9b5447,pale=0xbbb7ab,sand=0xc3a484
const gold=0xb29267,bay=0xeceae0,cedar=0x674837,red=0x873e35
const transparent=(pitch:number,head:number,sill=.124,offset=2.271)=>ribbon({
  colour:shale,kind:STEEL,sill,head,pitch,jamb:.083,frame:shale,glass:0xbed1d7,panes:1,offset
})
function stripe(m:Batch,x:number,w:number,lo:number,hi:number,sill:number,top:number){
  m.box(x,(lo+hi)*.5,.001,w+.073,hi-lo,.231,shale,STEEL)
  m.face(x,(sill+top)*.5,.119,w-.079,top-sill,0x627887,GLASS)
  m.face(x,(sill+top)*.5,-.119,w-.079,top-sill,0xb2b8b5,GLASS,pi)
  for(const y of [sill,top])m.box(x,y,.068,w,.054,.116,iron,STEEL)
}
function academic(s:Section,i:number,gfx:Graphics){
  const {m,edge:e,near}=s
  const low=i===1||i===2||i===3
  const west=low?8.951:10.655
  const L=e.length*.5
  if(i===7||i===11){
    band(s,1.693,4.682,shale,STEEL,transparent(1.584,2.933))
    const w=i===7?e.length:12.026
    const u=L-w*.5
    if(i===11)flat(m,-w*.5,e.length-w,4.682,10.006,red,BRICK)
    transparent(2.104,7.538,.267,3.313)(s,u,w,4.682,12.473)
    m.box(u,5.047,.054,w,.415,.172,shale,STEEL)
    m.box(u,12.398,0,w+.093,.131,.299,shale,STEEL)
    if(near)for(let j=1;j<4;j++){
      const x=u+((j/4)-.5)*w
      m.box(x,8.439,.068,.093,7.684,.199,shale,STEEL)
      m.box(x+.191,8.439,.044,.043,7.684,.161,shale,STEEL)
    }
  }else if(i===8||i===9||i===10){
    band(s,1.693,4.682,shale,STEEL,transparent(1.593,2.944))
    band(s,4.682,13.481,red)
    m.box(0,4.756,0,e.length+.042,.141,.291,graphite,STEEL)
    if(i===10){
      const x=17.747-L
      stripe(m,x,.771,4.711,13.174,5.774,8.392)
      gfx.poster.sign(m,'ST. JEROME’S UNIVERSITY',x+4.146,11.993,.123,5.978,.585,0,red,cream)
    }
    cap(s,13.488,graphite,.336)
  }else{
    band(s,1.693,west,red)
    cap(s,west,graphite,.314)
    if(i===13){
      const x=-L+1.128
      stripe(m,x,.906,1.693,10.369,5.802,8.329)
      m.face(x,2.926,.124,.791,2.402,0x455461,GLASS)
      m.box(x-.274,2.767,.159,.031,.583,.046,cream)
    }
    if(i===5||i===0){
      const x=L-2.145
      stripe(m,x,1.087,1.693,10.372,5.836,8.279)
      m.face(x,2.91,.124,.964,2.391,0x50606b,GLASS)
    }
  }
}
// The tall brick screen continues past the north face of the teaching
// rooms, 2.48 metres over the glass backing of the student commons.
function academicFront(m:Batch){
  m.frame(27.759,0,-72.485,pi,()=>{
    m.box(0,9.086,0,10.739,8.786,.238,red,BRICK)
    stripe(m,2.182,.941,4.713,13.148,5.67,8.149)
    m.box(0,13.32,0,10.852,.339,.329,graphite,STEEL)
    for(const x of [-5.297,5.297]){
      m.box(x,9.062,-1.227,.224,8.817,2.521,red,BRICK)
      m.box(x,13.326,-1.227,.316,.329,2.546,graphite,STEEL)
    }
    m.box(0,4.742,-1.237,10.866,.114,2.681,graphite,STEEL)
  })
}

function residence(s:Section,i:number){
  const {m,edge:e}=s
  if(i===6||i===7||i===8||i===9){
    if(i===7||i===8){
      const x=i===7?2.747:0,w=i===7?14.702:e.length
      if(i===7)flat(m,-w*.5,e.length-w,3.074,7.946,rose)
      transparent(2.17,3.832,.511,2.053)(s,x,w,3.074,7.128)
      flat(m,x,w,7.128,12.432,rose)
      m.box(x,12.414,0,w+.054,.112,.319,shale,STEEL)
      if(i===7)m.box(-w*.5,7.917,0,e.length-w,.111,.328,shale,STEEL)
    }else{
      band(s,3.074,7.969,rose)
      cap(s,7.977,shale,.122)
    }
  }else{
    if(i>=10&&i<=15||i===2||i===4)
      band(s,3.074,6.604,shale,STEEL,transparent(1.495,3.34))
    else band(s,3.074,6.604,rose,BRICK,ribbon({
      colour:rose,sill:.715,head:2.718,pitch:3.311,jamb:1.073,frame:shale
    }))
    if(i>=3&&i<6||i>=10&&i<=12)band(s,6.604,6.962,rose)
    cap(s,i>=3&&i<6||i>=10&&i<=12?6.997:6.604,graphite,.107)
  }
}
// Each panel spans one, two or three bedrooms. The visible brick piers
// shift from floor to floor, while each room's window stays on its axis.
function roomsAbove(m:Batch,near:boolean,gfx:Graphics){
  // The school name sits high on the diagonal roof plant, readable
  // across the Link and beyond the Renison parking court.
  m.frame(-70.906,27.848,15.627,-.67305,()=>{
    gfx.poster.sign(m,'ST. JEROME’S UNIVERSITY',0,0,.099,9.872,.956,0,towerZinc,cream)
    m.box(10.204,-.841,.054,2.334,3.415,.168,0x262729,STEEL)
    if(near)for(const side of [-1,1])m.box(10.204+side*1.07,-.78,.143,.087,3.341,.097,0x191d1f,STEEL)
  })
  const pattern=[[2,2,2,2,1],[1,2,2,2,2],[2,3,2,1,1],[1,2,2,2,2],[2,2,3,2,1],[1,2,2,2,1]]
  for(const [i,[a,b,w,yaw]] of Array.from(segments(residenceUpper,true)).entries()){
    m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,yaw,()=>{
      m.box(0,15.721,0,w+.115,18.651,.254,0x804f4d,BRICK)
      m.box(0,24.964,.021,w+.172,.083,.323,shale,STEEL)
      const core=i===7?2.677:0
      if(core)m.face(w*.5-core*.5,15.351,.134,core,17.822,0x31444e,GLASS)
      if(w<2.506)return
      const n=Math.max(1,Math.round((w-core)/2.742)),pitch=(w-core)/n
      for(let floor=0;floor<6;floor++){
        const y=8.491+floor*2.998
        if(core)m.box(w*.5-core*.5,y,.151,core,.071,.078,shale,STEEL)
        for(let j=0,t=0;j<n;t++){
          const count=Math.min(n-j,pattern[floor][t%5])
          const mid=(j+count*.5)*pitch-w*.5,span=count*pitch-.801
          m.face(mid,y,.132,span,2.06,0x584f50,STEEL)
          if(near)for(const k of [-1,1]){
            m.face(mid,y+k*1.044,.145,span+.048,.049,shale,STEEL)
            m.face(mid+k*span*.5,y,.147,.047,2.055,shale,STEEL)
          }
          for(let r=0;r<count;r++){
            const u=(j+r+.5)*pitch-w*.5
            const sign=(t+floor+i)%2===1?1:-1
            const x=u+sign*(count===1?0:r===0?.316:r===count-1?-.316:0)
            const shut=(i+floor*23+(r+j)*17)%13<5
            m.face(x,y,.145,1.065,1.9,shut?0xb5b7b4:0x363839,GLASS)
            if(near){
              m.face(x,y+.719,.147,1.017,.362,shut?0xc7c8c4:0x95a3ad,GLASS)
              for(const k of [-1,1]){
                m.face(x+.558*k,y,.151,.058,1.98,shale,STEEL)
                m.face(x,y+.956*k,.152,1.129,.061,shale,STEEL)
              }
              for(let v=-1;v<=1;v++)m.face(u+pitch*v*.23,y,.135,.011,2.046,graphite)
            }
          }
          j+=count
        }
      }
    })
  }
  m.slab(residenceUpper,6.403,graphite,PANEL,[],true)
}

const narrow=(col:number,solid=false)=>ribbon({colour:col,sill:.747,head:2.172,pitch:3.552,jamb:2.31,
  frame:bay,panes:2,offset:1.07,solid})
function sweeneyHall(s:Section,i:number,gfx:Graphics){
  const short=i===2
  const glass=short||i===10||i===4||i===12
  band(s,2.601,5.424,sand,BRICK,glass?transparent(1.534,2.469,.263,1.636):narrow(sand))
  if(short){
    band(s,5.424,5.839,sand)
    cap(s,5.838,shale)
    return
  }
  band(s,5.424,8.004,sand,BRICK,i===0||i===12?undefined:narrow(sand))
  if(i===0){
    gfx.poster.sign(s.m,'ST. JEROME’S UNIVERSITY',0,7.017,.123,7.747,.543,0,sand,cream)
    gfx.poster.sign(s.m,'SWEENEY HALL',0,6.32,.123,4.321,.521,0,sand,cream)
  }
  if(!s.near)return
  for(let x=-s.edge.length*.5+.273;x<s.edge.length*.5;x+=13.761){
    if(s.d&&Math.abs(x-s.d.x)<s.d.w*.5+.169)continue
    s.m.post(x,2.24,.137,5.668,.051,shale,6,.051,STEEL)
  }
}

function library(s:Section,i:number){
  if(i>=28&&i<35){
    const transparentBay=[28,30,32,34].includes(i)
    band(s,.391,5.421,0xa17c5f,BRICK,transparentBay?ribbon({
      colour:0xa17c5f,sill:1.576,head:4.211,pitch:2.931,jamb:1.873,
      frame:cedar,glass:0x839aab,offset:.764
    }):undefined)
    cap(s,5.442,shale,.16)
  }else if(i>=35&&i<44){
    band(s,.391,3.845,sand,BRICK,transparent(1.473,2.873,.106))
    cap(s,3.853,shale,.148)
  }else{
    const low=i>0&&i<4,glass=i===46||i===2
    const large=i===11||i===19||i===21||i===23||i===25||i===47
    const windows=ribbon({colour:gold,sill:.705,head:2.815,pitch:3.408,jamb:large?1.05:1.691,
      frame:0xb0aa99,offset:1.665,panes:2})
    band(s,.391,3.876,gold,BRICK,glass?transparent(1.715,2.883,.353,1.844):windows)
    band(s,3.876,7.282,gold,BRICK,windows)
    if(!low)band(s,7.282,11.409,gold,BRICK,windows)
    cap(s,low?7.418:11.427,shale,.147)
  }
}

function oldCampus(s:Section,i:number,id:number,gfx:Graphics){
  if(id===finn){
    for(let n=0;n<3;n++){
      const lo=.043+n*3.245
      const windows=ribbon({colour:gold,sill:.178,head:2.797,pitch:3.561,
        jamb:1.973,frame:bay,panes:2,offset:.823,solid:n>0})
      if(i===1&&n===1){
        // The Louis roof lands on the ninth bay. Keep the other eleven aligned.
        const pitch=s.edge.length/12
        windows(s,-2*pitch,8*pitch,lo,lo+3.244)
        flat(s.m,2.5*pitch,pitch,lo,lo+3.244,gold)
        windows(s,4.5*pitch,3*pitch,lo,lo+3.244)
      }else band(s,lo,lo+3.244,gold,BRICK,i%2===0?undefined:windows)
    }
  }else if(id===louis){
    const low=i===1||i===2||i===3
    band(s,.497,low?3.621:4.477,0xad8563,BRICK,i===2?transparent(1.625,2.739,.17):
      i%2===0?undefined:ribbon({colour:0xad8563,sill:.849,head:2.642,pitch:3.166,jamb:1.42,frame:cedar}))
    if(!low)return
    cap(s,3.621,cedar,.163)
    s.m.box(0,3.44,.24,s.edge.length+.067,.099,.586,pale)
    if(i===2)for(const x of [-7.969,-3.401,3.486,7.991])s.m.box(x,1.858,.286,.38,3.126,.421,pale,STONE)
  }else{
    const blind=i>=6&&i<=16
    band(s,1.598,4.856,gold,BRICK,blind?undefined:transparent(1.263,2.554,.159))
    cap(s,4.846,graphite,.168)
    if(i===4)gfx.poster.sign(s.m,'ST. JEROME’S UNIVERSITY',0,4.156,.131,7.43,.489,0,shale,cream)
  }
}

export const sjSkin:Skin=(m,g,l,gfx,near)=>{
  const id=l.b.id,q=sjSurvey[id]
  for(const [i,e] of l.edges.entries())elevation(m,g,l,e,near,s=>{
    band(s,-2.5,q.base,pale,STONE)
    if(id===sj2)academic(s,i,gfx)
    else if(id===dorms)residence(s,i)
    else if(id===sweeney)sweeneyHall(s,i,gfx)
    else if(id===sj1)library(s,i)
    else oldCampus(s,i,id,gfx)
    if(!s.d)return
    const d=e.door!
    const info=q.doors.find(([x,z])=>{
      const p=sjWorld(x,z)
      return Math.hypot(p[0]-d.x,p[1]-d.z)<.19
    })
    const name=info?.[3]??q.ref
    if(id===dorms){
      const h=6.947
      doors(s,gfx,name,graphite,false)
      const depth=i===15?1.412:.416
      gfx.poster.sign(m,name,i===14?-.684:s.d.x,h,depth,5.59,.471,0,rose,cream)
    }else doors(s,gfx,name,graphite,id!==sweeney&&id!==louis)
  })
  m.frame(sjOrigin[0],0,sjOrigin[1],sjYaw,()=>{
    sjRoofs(m,id,near)
    if(id===sj2)academicFront(m)
    if(id===dorms)roomsAbove(m,near,gfx)
    if(id===sweeney){
      m.box(-29.864,6.817,-19.872,12.052,2.414,.226,sand,BRICK)
      m.box(-29.864,6.817,2.62,12.052,2.414,.226,sand,BRICK)
      m.box(-23.882,6.826,-8.586,.172,2.406,22.672,sand,BRICK)
    }
  })
}
