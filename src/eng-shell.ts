import {courses,courtGlass,sevenEnd,fiveEnd,courtyardEnd} from './eng-elevation.ts'
import {aperture} from './aperture.ts'
import {engOrigin,engYaw,engOutline,engSeam,railFront} from './eng-plan.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import {letters} from './letters.ts'
import {Batch,GLASS,LIGHT,PAINT,SLATS,STEEL,STONE,ROOF} from './mesh.ts'
import {type Pt,type Ring} from './geo.ts'
import {universityGlass} from './eng-court.ts'

// Two independent grids. The glass of the upper atrium projects over
// the entrance. The E5 tower stops short of the low, black workshop wing.
const metal=0xbec3c2,anodized=0x949da1,ink=0x252b31,dark=0x33383d,blue=0x668797
const frit=29,overhead=32,mirror=42
const pi=Math.PI,half=pi/2
const zFront=22.368,back=64.205
function wall(m:Batch,a:Pt,b:Pt,low:number,top:number,kind:number,near:boolean,rows:number,span=5.86){
  const width=Math.hypot(a[0]-b[0],a[1]-b[1]),h=top-low
  const frame=Math.atan2(a[1]-b[1],b[0]-a[0]),y=(top+low)*.5
  const glass=kind===GLASS,modules=Math.max(1,Math.round(width/span))
  const n=glass?Math.max(1,Math.round(width/1.473)):modules*4
  m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,frame,()=>{
    m.face(0,y,.009,width,h,glass?blue:0xc6c9c9,kind,0,[0,0,glass?width:modules,glass?h:rows])
    if(near||glass)for(let j=0;j<=n;j++){
      const x=width*(j/n-.5)
      m.box(x,y,.036,near?.042:.033,h,.078,glass?0x627581:0x98a2a5,STEEL)
    }
    for(let j=0;j<rows;j++){
      const z=low+h*j/rows
      m.box(0,z,.041,width,j%2?.048:.085,.081,glass?0x546674:0xaab2b1,STEEL)
      if(j%2===0&&near){
        m.box(0,z-.081,.024,width,.081,.073,glass?0x596d7a:0xd0d2d1,STEEL)
        m.box(0,z+.067,.045,width,.033,.108,glass?0x859da8:0x838b8e,STEEL)
      }
    }
    m.box(0,top-.066,.064,width+.043,.163,.165,metal,STEEL)
  })
}

function threshold(m:Batch,g:Batch,l:Layout,e:Edge,near:boolean){
  const seven=l.b.ref==='PSE',w=e.length,i=l.edges.indexOf(e),height=seven?(i===9||i===10||i>=15&&i<=17?courses[0]:4.48):i>=4&&i<=11?railFront.bands[0]:4.43
  if(seven&&i===4||!seven&&i>=1&&i<=3)return
  const accent=seven?i<4||i>=11&&i<=14:i>=6&&i<=10
  const tint=accent?0x899599:0x717d81
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>{
    if(!seven&&i>=6&&i<=10){
      m.box(0,-.091,0,w,.193,.311,anodized,STEEL)
    }else{
      const tide=seven?0:-4.48
      m.face(0,tide-2.416,-.047,w,4.86,0x88857f,STONE)
      if(!seven){
        const n=Math.max(1,Math.round(w/1.484))
        m.face(0,-2.24,.011,w,4.48,0x577783,GLASS)
        if(near)for(let j=0;j<=n;j++)m.box(w*(j/n-.5),-2.24,.071,.063,4.48,.135,anodized,STEEL)
        m.box(0,-1.106,.072,w,.052,.119,anodized,STEEL)
      }
    }
    if(seven&&i===2){
      // The single leaf next to vestibule 1831 opens to a small enclosure.
      // The two through routes on either side have separate thresholds.
      const u=.03
      m.box(0,height*.5,.023,w,height,.142,tint,STEEL)
      m.box(u,1.225,.113,1.364,2.45,.142,anodized,STEEL)
      m.box(u,1.195,.168,1.233,2.376,.064,0x737c80,STEEL)
      if(near){
        m.box(u,.139,.209,1.221,.224,.022,0x9da3a5,STEEL)
        m.box(u+.506,1.054,.226,.081,.27,.051,anodized,STEEL)
        m.box(u+.451,1.026,.277,.177,.025,.057,0xbac2c4,STEEL)
      }
      return
    }
    for(const [a,b] of strips(e)){
      const span=b-a
      if(span<.028)continue
      const n=Math.max(1,Math.round(span/1.476)),d=span/n,u=a-w*.5
      m.box(u+span*.5,.072,.059,span,.164,.142,anodized,STEEL)
      if(span<.286){
        m.box(u+span*.5,height*.5,.057,span,height,.168,tint,STEEL)
        continue
      }
      for(let j=0;j<n;j++){
        const x=u+(j+.5)*d
        if(near&&(accent||e.door||seven&&[7,8,9,10,17].includes(i)||!seven&&(i===5||i===11))){
          g.face(...m.world(x,height*.5,.029),d,height-.112,0xb2c0c0,universityGlass,e.yaw)
        }else m.face(x,height*.5,.032,d,height,0x617b88,GLASS,0,[.02,.069,1.541,height+.07],.836,.97)
        if(near)m.box(x,2.872,.064,d,.067,.137,tint,STEEL)
      }
      for(let j=0;j<=n;j++)m.box(u+j*d,height*.5,.061,.069,height,.156,tint,STEEL)
    }
    if(e.door)m.face(e.door.t-w/2,(height+2.747)*.5,.023,e.door.w,height-2.747,blue,GLASS)
    m.box(0,height-.054,.047,w,.107,.231,anodized,STEEL)
  })
}

function sevenUpper(m:Batch,l:Layout,near:boolean){
  const bottom=4.48,low=30.61,high=courtGlass.top
  const front=-43.01,end=30.46,left=-46.08,right=45.948,y=-7.465
  const wall7=(a:Pt,b:Pt,kind:number,top=low)=>wall(m,a,b,bottom,top,kind,near,12)
  // Upper end walls of the atrium. The glass returns enclose the lobby
  // below. Concrete soffits follow the two different projection depths.
  for(const [X,s,edge] of [[front,-1,-38.82],[end,1,27.67]]){
    const t=s<0?zFront:engSeam,u=s<0?engSeam:zFront
    if(s<0)courtyardEnd(m,near)
    else wall7([X,t],[X,u],GLASS,high)
    const lip=s<0?courtGlass.bottom:bottom
    const width=Math.abs(edge-X),d=engSeam-zFront
    m.box((edge+X)*.5,lip-.133,(engSeam+zFront)*.5,width,.256,d,anodized,STEEL)
    if(near)for(let j=0;j<8;j++)m.box((edge+X)*.5,lip-.278,zFront+.641+j*1.534,width-.363,.061,.114,0xfbefcf,LIGHT)
    m.box(X,high-.189,(engSeam+zFront)*.5,.136,.385,d,metal,STEEL)
  }
  wall7([end,zFront],[right,zFront],GLASS)
  sevenEnd(m,near)
  const overhang=courses[8]
  wall(m,[3.991,y],[3.991,-4.193],bottom,overhang,GLASS,near,8)
  // The upper study lounges project over the entrance and bridge.
  const index=m.indices.length
  wall(m,[3.991,-4.193],[-5.771,-4.193],bottom,overhang,GLASS,near,8)
  const link=l.edges.find(e=>e.link)?.link
  if(link)aperture(m,index,link,2.747,3.044)
  wall(m,[-5.771,-4.193],[-5.771,y],bottom,overhang,GLASS,near,8)
  m.box(-.89,overhang-.083,-5.821,9.763,.164,3.306,anodized,STEEL)
  wall7([left,zFront],[front,zFront],frit)
  m.box(-.889,bottom-.106,-3.579,9.743,.201,1.234,anodized,STEEL)
  for(const x of [-.174,2.921]){
    m.box(x,10.498,-5.313,.103,3.144,2.263,blue,GLASS)
    m.box(x,12.067,-5.313,.121,.084,2.271,anodized,STEEL)
  }
  m.box(1.376,12.197,-5.317,3.234,.218,2.303,silverTone,STEEL)
  m.box(1.376,8.736,-5.317,3.227,.304,2.316,dark,STEEL)
  m.face(-6.275,29.565,engSeam,73.473,6.294,0x5e666c,SLATS)
  m.slab(engOutline(true,7),low,0x85817a,ROOF)
  m.box(-6.275,31.571,28.528,73.557,2.208,12.396,0x808183,STEEL)
  // A turned corner of the mechanical screen continues behind the frit.
  m.box(-35.443,31.444,17.919,7.745,2.587,9.11,dark,SLATS)
  // The cap is offset towards University Avenue. Its south face is
  // visible above both rows of shops, including the thin silver coping.
  const x0=-32.668,x1=36.541,z0=-1.426,z1=22.463
  const w=x1-x0,d=z1-z0,cx=(x0+x1)*.5,cz=(z0+z1)*.5
  m.box(cx,33.511,cz,w-.168,5.851,d-.173,0x283f42,SLATS)
  m.box(cx,36.408,cz,w-.1,.116,d-.105,0x858584,ROOF)
  for(const side of [-1,1]){
    const x=cx+(w-.16)*.5*side,z=cz+(d-.16)*.5*side
    m.box(cx,36.501,z,w,.393,.16,0x848689,STEEL)
    m.box(x,36.501,cz,.16,.393,d,0x848689,STEEL)
    // 12 dark louvre bays along the E6 elevation. The sharper reveals
    // continue around the end, with a silver service panel at the ladder.
    for(let j=0;j<12;j++){
      const u=x0+4.775+j*5.801
      m.box(u,33.527,z,.244,5.773,.317,0x182729,STEEL)
      if(near)m.box(u,32.344,z+.162*side,.106,.268,.049,0xc7bfae,STEEL)
    }
    for(let j=0;j<4;j++){
      const v=z0+5.221+j*5.804
      m.box(x,33.527,v,.322,5.773,.25,0x1c2b2f,STEEL)
      if(near)m.box(x+.171*side,32.344,v,.061,.273,.103,0xc2c5c0,STEEL)
    }
  }
  m.box(x0,33.454,12.285,.193,5.691,3.653,0x6e797e,SLATS)
  if(near){
    for(const z of [19.68,20.195])m.post(x0-.231,31.266,z,6.231,.032,metal,6)
    for(let j=0;j<21;j++)m.box(x0-.231,31.428+.276*j,19.938,.046,.039,.585,metal,STEEL)
  }
  // Raised housings and paired roof penetrations, distinct from the cap.
  m.box(14.486,37.244,4.373,2.516,1.759,3.019,0x919594,STEEL)
  m.box(14.486,38.139,4.373,2.605,.106,3.083,0xb7b6af,STEEL)
  m.box(17.831,36.908,6.762,7.745,1.063,1.248,0xa6a49d,STEEL)
  m.box(4.493,36.911,17.651,3.327,.982,3.309,metal,STEEL)
  m.post(10.647,36.42,8.109,1.773,.364,0x3a4448,9)
  m.post(3.758,36.42,12.096,1.044,.278,metal,8)
  // Sawtooth peaks and offsets measured across the middle of the roof.
  // The two shorter lights sit over the central transfer truss.
  const peaks=[-39.24,-30.54,-21.85,-13.16,-4.48,3.05,11.61,20.314]
  for(const [i,x] of peaks.entries()){
    const short=i===4||i===5,z=22.956,v=33.874,h=short?35.108:35.472
    const level=32.731,r=x+.547,b=x+(short?4.051:4.758)
    m.quad([r,h,v],[b,level,v],[b,level,z],[r,h,z],0xdaddd4,STEEL)
    m.box((x+r)/2,h-.05,(v+z)/2,r-x,.103,v-z,metal,STEEL)
    m.face(x,(level+h)/2,(v+z)/2,v-z,h-level,0x264552,159,-half,[0,0,6,2.71])
    m.tri([r,h,v],[r,level,v],[b,level,v],metal,STEEL)
    m.tri([r,h,z],[b,level,z],[r,level,z],metal,STEEL)
    for(const end of [z,v])m.box((x+r)/2,(h+level)*.5,end,r-x,h-level,.076,metal,STEEL)
    if(near){
      for(let j=0;j<=6;j++)m.box(x-.026,(h+level)*.5,z+(v-z)*j/6,.082,h-level,.079,metal,STEEL)
      for(const y of [h,level])m.box(x-.027,y,(v+z)/2,.083,.094,v-z+.071,silverTone,STEEL)
    }
  }
}
// Align the ceramic frit across the wings in metres. A narrow pane by the
// column takes up the difference in pitch between the two banks of glass.
function railElevation(m:Batch,left:number,right:number,near:boolean){
  const {a,b,rear,face:z,post,postZ,cap,rail,panel,bands}=railFront
  const mid=(a+b)/2,depth=z-rear,cz=(z+rear)/2
  const paint=0xb5bdc2,edge=0xe3e7e7
  const modules=(x:number,u:number,first:number,end:number,anchor:number,period:number)=>{
    const w=u-x,t=(x+u)/2
    const begin=bands[first],high=bands[end]
    const u0=(x-anchor)/period+.5,u1=u0+w/period
    for(let j=first;j<end;j++){
      const y=bands[j],h=bands[j+1]-y
      m.face(t,y+h*.5,z+.013,w,h,paint,overhead,0,[u0,j,u1,j+1])
      const wide=!!(j%2)
      m.box(t,y,z+.03,w,wide?.167:.053,.068,wide?edge:metal,STEEL)
      if(wide&&near){
        m.box(t,y+.102,z+.052,w,.033,.092,metal,STEEL)
        m.box(t,y-.101,z+.066,w,.016,.086,0x667377,STEEL)
      }
    }
    if(near)for(let i=Math.ceil(4*u0);i<4*u1;i++){
      const X=x+(i*.25-u0)*period
      m.box(X,(high+begin)/2,z+.023,.022,high-begin,.039,0x959fa4,STEEL)
    }
    m.box(t,high-.052,z+.085,w,.126,.188,edge,STEEL)
  }
  modules(left,a,0,9,-5.903,panel)
  modules(a,2.261,6,9,-5.903,panel)
  modules(2.261,b,6,9,3.038,b-2.261)
  modules(b,right,3,9,6.719,5.981)
  // The strip immediately above the vestibule is clear glass. The return
  // along the walkway has one more spandrel below the patterned wall.
  const glass=(x:number,u:number,top:number)=>{
    const t=(x+u)*.5,w=u-x,y=bands[0],h=top-y
    m.face(t,y+h*.5,z+.015,w,h,0x34485e,158,0,[x,y,u,top])
    const n=Math.round(w/1.475)
    for(let i=0;i<=n;i++){
      const X=x+w*i/n
      m.box(X,y+h*.5,z+.069,.066,h,.123,metal,STEEL)
      if(near)m.box(X+.019,y+h*.5,z+.132,.031,h,.012,edge,STEEL)
    }
    for(const Y of [y,4.114,4.493,7.343,8.434,top])m.box(t,Y,z+.061,w,.071,.121,metal,STEEL)
  }
  glass(a,b,rail)
  glass(b,right,bands[3])
  for(const sign of [-1,1]){
    const x=sign<0?a:b
    m.box(x,(bands[0]+cap)/2,z+.058,.168,cap-bands[0],.141,edge,STEEL)
    m.face(x,(rail+cap)/2,cz,depth,cap-rail,0x243543,GLASS,-sign*half)
    if(near)for(let j=1;j<=4;j++)m.box(x,(rail+cap)/2,z-j*depth/4,.114,cap-rail,.059,anodized,STEEL)
  }
  m.box(mid,rail+.197,cz,b-a,.389,depth,0x687174,STEEL)
  m.box(mid,cap+.118,cz,b-a,.266,depth,0x303337,STEEL)
  m.box(mid,cap-.029,z+.071,b-a,.098,.14,edge,STEEL)
  m.box(mid,3.115,63.028,b-a,.154,2.347,0x454b50,STEEL)
  m.face(mid,(rail+cap)*.5,rear,b-a,cap-rail,0x283a44,GLASS)
  m.post(post,-.081,postZ,3.185,.298,0xcdc3b6,near?26:12,.298,STONE)
  m.post(post,rail+.355,postZ,cap-rail-.378,.287,0xd1c7b7,near?26:12,.287,STONE)
  for(let i=0;i<7;i++){
    const x=a+(i+.5)*(b-a)/7
    m.box(x,cap-.111,cz,.118,.137,depth,0x333a44,STEEL)
    m.box(x,cap-.183,cz,.077,.017,depth-.414,0x4068ff,LIGHT)
    if(near)for(let j=0;j<17;j++)m.box(x,cap-.195,z-.318-j*.267,.068,.015,.062,0x8fc1ff,LIGHT)
  }
  if(near){
    for(const Y of [10.829,12.722,14.228])m.box(mid,Y,rear+.067,b-a,.09,.094,metal,STEEL)
    for(let i=0;i<=6;i++)m.box(a+(b-a)*i/6,(rail+cap)*.5,rear+.066,.065,cap-rail,.089,metal,STEEL)
    for(const k of [-.91,.91])m.box(-3.595+k,10.063,rear+.154,.105,2.403,.114,edge,STEEL)
    m.box(-3.595,11.227,rear+.154,1.96,.101,.114,edge,STEEL)
    m.box(mid,9.956,z-.171,b-a,.051,.064,metal,STEEL)
    for(let i=0;i<=7;i++)m.box(a+(b-a)*i/7,9.398,z-.173,.043,1.113,.062,metal,STEEL)
  }
  // Flush grey panels on the workshop, with a louvred ventilator and reveal.
  const x0=-41.781,x1=-22.861
  m.face((x1+x0)/2,-2.123,z+.161,x1-x0,4.286,0x797c7f,STEEL)
  for(let i=0;i<=12;i++)m.box(x0+(x1-x0)*i/12,-2.123,z+.171,.024,4.286,.033,0x424548)
  m.face(x1-1.592,-.676,z+.201,3.04,1.269,0x464a4b,SLATS)
}

const silverTone=0x8e9799
function fiveCourt(m:Batch,near:boolean){
  // The mirror at the University Avenue court wraps the full two-storey
  // workshop. The letters and reflection plane share this reference line.
  const end=-68.069,depth=52.043-engSeam,parapet=5.324
  m.frame(end,0,engSeam,pi,()=>{
    const span=29.249
    m.face(-span*.5,-.051,.018,span,8.903,0x2f3c41,mirror)
    m.face(-7.816,4.772,.018,15.632,1.116,0x303d40,mirror)
    m.box(-span*.5,4.428,.044,span,.158,.298,0x484d52,STEEL)
    const center=-11.494
    m.face(center,-1.869,.081,16.632,5.101,0x353e47,GLASS)
    for(let i=0;i<=10;i++)m.box(center-8.325+i*1.665,-1.875,.193,.022,5.107,.031,ink)
    m.box(center,-4.393,.11,16.62,.271,.244,ink)
    m.box(center,-1.786,.194,16.65,.019,.031,ink)
    if(near){
      letters(m,'WATERLOO',center,-.862,.234,13.339,1.502,.176,0xbac0c2,0,STEEL,.082)
      letters(m,'ENGINEERING',center,-2.719,.234,13.357,1.47,.188,0xaeb4b6,0,STEEL,.075)
    }
  })
  const mid=(parapet-4.706)*.5,height=parapet+4.706
  m.face(end,mid,engSeam+depth*.5,depth,height,0x344448,mirror,-half)
  m.face(-60.253,mid,52.043,15.631,height,0x354246,mirror)
  m.box(-60.253,4.223,43.409,15.654,.156,depth,0x788146,16)
  for(const s of [-1,1]){
    const z=43.409+s*(depth*.5-.07)
    m.box(-60.253,4.789,z,15.623,1.077,.132,dark,mirror)
    m.box(-60.253,parapet,z,15.743,.073,.185,anodized,STEEL)
  }
  m.box(end+.066,4.782,43.41,.139,1.094,depth+.031,dark,mirror)
  m.box(end+.057,parapet,43.41,.181,.073,depth+.099,anodized,STEEL)
  if(near)for(let i=0;i<4;i++)m.box(-60.253,4.315,36.3+i*4.294,14.726,.048,1.761,i===1?0x737943:0x6e7c3e,16)
}
function fiveUpper(m:Batch,l:Layout,near:boolean){
  const left=-52.438,right=34.355,high=21.917,low=4.43
  fiveCourt(m,near)
  const wall5=(a:Pt,b:Pt,kind:number,start=low,end=high,rows=8)=>wall(m,a,b,start,end,kind,near,rows)
  const index=m.indices.length
  wall5([right,back],[right,engSeam],frit)
  const link=l.edges[0].link
  if(link)aperture(m,index,link,1.021)
  wall5([right,engSeam],[30.46,engSeam],GLASS,-4.48,high,12)
  fiveEnd(m,near)
  railElevation(m,left,right,near)
  m.slab(engOutline(false,6),high,0x827f7b,ROOF)
  // Low plant roof, clear well above the stair atrium, raised exhaust bank.
  const plant=(x:number,u:number,t:number,v:number,y:number)=>{
    const cx=(x+u)*.5,cz=(t+v)*.5,w=u-x,d=v-t
    m.box(cx,(high+y)*.5,cz,w,y-high,d,0x42474a,SLATS)
    m.box(cx,y,cz,w+.118,.119,d+.101,0x848684,STEEL)
    if(near)for(const side of [-1,1])for(let j=0;j<=Math.ceil(w/2.031);j++){
      m.box(x+j*w/Math.ceil(w/2.031),(high+y)*.5,cz+d*side*.5,.063,y-high,.121,0x657075,STEEL)
    }
  }
  plant(-44.678,24.63,34.87,41.934,28.266)
  plant(-44.678,24.63,41.932,46.463,27.494)
  plant(-44.678,-21.656,46.46,56.851,27.514)
  plant(-6.025,24.63,46.46,56.851,27.513)
  // Recessed air intakes at the court end of the E5 mechanical level.
  // The screen jogs in height just after the first grating.
  for(const [j,v] of [39.016,43.672,48.048,52.701].entries()){
    const h=j?27.494:28.266,z=v+1.086
    m.face(-44.698,(h+high)/2,z,4.281,h-high,0x242c30,STEEL,-half)
    m.box(-44.788,(h+high)/2,z, .165,h-high-.089,3.008,0x8d9594,SLATS)
    for(const s of [-1,1])m.box(-44.922,(h+high)/2,z+s*1.588,.465,h-high,.142,0xafb5b8,STEEL)
    if(near)for(let i=0;i<25;i++){
      m.box(-44.97,high+(i+.5)*(h-high)/25,z,.227,.071,3.139,0x626563,STEEL)
    }
  }
  for(const x of [-17.87,-10.163]){
    m.box(x,23.776,51.751,5.657,3.62,7.818,0x818689,SLATS)
    for(let i=0;i<2;i++){
      m.post(x,25.607,49.841+i*3.795,.395,1.651,ink,17)
      m.post(x,25.964,49.841+i*3.795,.071,1.433,silverTone,17)
    }
  }
  m.box(-12.228,29.043,36.21,52.711,2.109,2.501,dark,SLATS)
  m.box(-12.228,30.094,36.21,52.781,.134,2.565,anodized,STEEL)
}

export function engineeringSkin(m:Batch,g:Batch,l:Layout,near:boolean){
  for(const edge of l.edges)threshold(m,g,l,edge,near)
  m.frame(engOrigin[0],l.b.base,engOrigin[1],engYaw,()=>{
    if(l.b.ref==='PSE')sevenUpper(m,l,near)
    else fiveUpper(m,l,near)
  })
}
