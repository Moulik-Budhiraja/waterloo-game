import {aperture} from './aperture.ts'
import {engOrigin,engYaw,engOutline,engSeam} from './eng-plan.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import {letters} from './letters.ts'
import {Batch,GLASS,LIGHT,PAINT,SLATS,STEEL,STONE,ROOF} from './mesh.ts'
import {type Pt,type Ring} from './geo.ts'
import {universityGlass} from './eng-court.ts'

// Two independent grids. The glass of the upper atrium projects over
// the entrance. The E5 tower stops short of the low, black workshop wing.
const metal=0xbec3c2,anodized=0x949da1,ink=0x252b31,dark=0x33383d,blue=0x668797
const frit=29,north=30,south=31,overhead=32,mirror=42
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
  const seven=l.b.ref==='PSE',w=e.length,i=l.edges.indexOf(e),height=seven?4.48:4.43
  if(seven&&i===4||!seven&&i>=1&&i<=3)return
  const accent=seven?i<4||i>=10&&i<=13:i>=6&&i<=10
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
    if(seven&&i===15){
      const n=Math.round(w/5.866)
      m.face(0,height*.5,.004,w,height,0xc6c9c9,north,0,[0,0,n,2])
      for(let j=0;j<=4*n;j++)m.box(w*(j/(n*4)-.5),height*.5,.056,.052,height,.113,metal,STEEL)
      m.box(0,height*.5,.071,w,.062,.136,anodized,STEEL)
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
        if(near&&(accent||e.door||seven&&[7,8,9,16].includes(i)||!seven&&(i===5||i===11))){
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
  const bottom=4.48,low=30.61,high=32.731
  const front=-43.01,end=30.46,left=-46.08,right=45.948,y=-7.465
  const wall7=(a:Pt,b:Pt,kind:number,top=low)=>wall(m,a,b,bottom,top,kind,near,12)
  // Upper end walls of the atrium. The glass returns enclose the lobby
  // below. Concrete soffits follow the two different projection depths.
  for(const [X,s,edge] of [[front,-1,-38.82],[end,1,27.67]]){
    const t=s<0?zFront:engSeam,u=s<0?engSeam:zFront
    wall7([X,t],[X,u],GLASS,high)
    const width=Math.abs(edge-X),d=engSeam-zFront
    m.box((edge+X)*.5,bottom-.133,(engSeam+zFront)*.5,width,.256,d,anodized,STEEL)
    if(near)for(let j=0;j<8;j++)m.box((edge+X)*.5,bottom-.278,zFront+.641+j*1.534,width-.363,.061,.114,0xfbefcf,LIGHT)
    m.box(X,high-.189,(engSeam+zFront)*.5,.136,.385,d,metal,STEEL)
  }
  wall7([end,zFront],[right,zFront],GLASS)
  wall7([right,zFront],[right,y],south)
  wall7([right,y],[3.991,y],frit)
  const overhang=22.179
  wall(m,[3.991,y],[3.991,-4.193],bottom,overhang,GLASS,near,8)
  // The upper study lounges project over the entrance and bridge.
  const index=m.indices.length
  wall(m,[3.991,-4.193],[-5.771,-4.193],bottom,overhang,GLASS,near,8)
  const link=l.edges[11].link
  if(link)aperture(m,index,link,2.747,3.044)
  wall(m,[-5.771,-4.193],[-5.771,y],bottom,overhang,GLASS,near,8)
  wall(m,[3.991,y],[-5.771,y],overhang,low,GLASS,near,4)
  m.box(-.89,overhang-.083,-5.821,9.763,.164,3.306,anodized,STEEL)
  wall7([-5.771,y],[left,y],north)
  wall7([left,y],[left,zFront],north)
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
  m.box(.785,33.538,10.479,68.495,5.894,23.582,0x292f36,SLATS)
  m.box(.785,36.465,10.479,68.711,.21,23.746,0x798284,STEEL)
  if(near)for(const side of [-1,1]){
    for(let j=0;j<=36;j++)m.box(-33.349+1.897*j,33.587,10.481+11.804*side,.065,5.762,.129,0x484d50,STEEL)
    for(let j=0;j<=12;j++)m.box(.785+34.233*side,33.542,-1.253+j*1.952,.138,5.754,.063,0x505352,STEEL)
  }
  // Eight parallel roof lights. The white rake and the vertical pane
  // are separate faces so sunlight reads correctly along the ridges.
  for(let i=0;i<8;i++){
    const x=-39.716+i*8.602,b=x+6.297,z=23.013,v=34.289,h=high+2.791
    m.quad([x,high,v],[b,h,v],[b,h,z],[x,high,z],0xcecdc7,STEEL)
    m.quad([b,high,z],[b,h,z],[b,h,v],[b,high,v],0x678390,GLASS)
    m.tri([x,high,v],[b,high,v],[b,h,v],metal,STEEL)
    m.tri([x,high,z],[b,h,z],[b,high,z],metal,STEEL)
    if(near)for(let j=0;j<8;j++)m.box(b,(h+high)*.5,z+(v-z)*j/7,.137,h-high,.062,metal,STEEL)
  }
}
const silverTone=0x8e9799
function fiveCourt(m:Batch,near:boolean){
  // The mirror at the University Avenue court wraps the full two-storey
  // workshop. The letters and reflection plane share this reference line.
  const end=-68.069,depth=52.043-engSeam
  m.frame(end,0,engSeam,pi,()=>{
    const span=29.249
    m.face(-span*.5,-.051,.018,span,8.903,dark,mirror)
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
  m.face(end,-.051,engSeam+depth*.5,depth,8.943,dark,mirror,-half)
  m.face(-60.253,-.051,52.043,15.631,8.943,dark,mirror)
  m.box(-60.253,4.393,43.409,15.654,.148,depth+.056,silverTone,STEEL)
  m.box(end,4.34,43.41,.125,.263,depth+.18,anodized,STEEL)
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
  wall5([-43.01,engSeam],[left,engSeam],frit)
  wall5([left,engSeam],[left,back],frit)
  const z=59.249,lobby=8.86,a=-5.341,b=3.662
  wall5([left,back],[a,back],overhead)
  wall5([a,back],[b,back],GLASS,low,lobby,2)
  wall5([a,back],[a,z],GLASS,lobby,high,6)
  wall5([a,z],[b,z],GLASS,lobby,high,6)
  wall5([b,z],[b,back],GLASS,lobby,high,6)
  wall5([b,back],[right,back],overhead)
  m.box(-.9,lobby-.117,61.712,b-a,.231,4.951,0x737b7b,STEEL)
  m.box(-.903,low-.133,63.016,10.231,.258,2.347,0x64727a,STEEL)
  m.slab(engOutline(false,4),high,0x827f7b,ROOF)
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
