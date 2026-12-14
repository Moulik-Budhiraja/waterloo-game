import {Batch,BOARD,BRICK,GLASS,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {counterFront,counterPitch,counterY,eaveY,roofD,roofW} from './park-inn-plan.ts'
import type {Graphics} from './graphics.ts'
import {cream,charcoal} from './park-kit.ts'
import {hip} from './park-roof.ts'
import {pitched} from './park-shelters.ts'
const pi=Math.PI

// The Eby schoolhouse is a small log cabin. The paired half-height
// windows sit below its eaves. Interlocking ends carry the plank gables.
export function historicSchool(m:Batch,near:boolean){
  const wood=0x937a5c,trim=0x807059
  m.box(0,-.093,0,7.225,1.198,6.46,0x968672,STONE)
  m.box(0,1.771,0,7.183,2.594,6.287,0xb3a387,STONE)
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const y=.588+i*.236
      const c=tint(wood,.765+((i*11)%7)*.067)
      m.box(0,y,s*3.175,7.456+i%2*.08,.202,.227,c,BOARD)
      m.box(s*3.62,y,0,.194,.204,6.738-i%2*.147,c,BOARD)
    }
    m.frame(0,0,0,s*pi*.5,()=>{
      m.tri([-3.278,3.059,3.641],[3.278,3.059,3.641],[0,4.854,3.641],trim,BOARD)
      for(let j=-15;j<=15;j++){
        const h=1.798-.113*Math.abs(j)
        m.box(j*.205,3.043+h*.5,3.677,.196,h,.096,tint(wood,.736+(j%5)*.048),BOARD)
      }
    })
  }
  pitched(m,8.063,7.059,2.962,1.948,0x554939,.202)
  if(!near)return
  m.frame(3.689,.389,0,pi*.5,()=>{
    m.box(0,1.161,.014,1.416,2.334,.19,0x5e5042,WOOD)
    for(let i=-2;i<=2;i++)m.box(i*.251,1.161,.109,.244,2.241,.076,tint(trim,.914+i*.031),BOARD)
    for(const s of [-1,1])m.box(s*.691,1.178,.16,.127,2.369,.119,wood,WOOD)
    m.box(0,2.301,.16,1.368,.147,.138,wood,WOOD)
    m.box(.431,1.1,.179,.103,.067,.063,charcoal)
    m.box(0,3.339,.091,1.404,.343,.067,0xe5d6b8,WOOD)
    m.box(0,-.107,.729,3.876,.22,1.435,trim,BOARD)
    for(const k of [-1,1]){
      const x=k*1.017
      m.box(x,.449,1.393,.099,.953,.104,trim,WOOD)
      m.tube([x,.921,1.391],[x,.384,2.659],.057,.057,trim,4,WOOD)
      m.box(x,-.091,2.643,.097,1.04,.111,trim,WOOD)
      for(const t of [-1,1])m.tube([x,.472+.432*t,1.398],[k*1.892,.472-.432*t,1.398],.061,.061,wood,4,WOOD)
      m.box(k*1.896,.413,1.393,.115,1.051,.116,trim,WOOD)
      m.box(k*1.896,.909,.69,.101,.153,1.437,trim,WOOD)
      m.box(k*1.427,.909,1.393,.929,.149,.126,trim,WOOD)
    }
    for(let j=0;j<4;j++)m.box(0,-.143-j*.146,1.598+j*.312,2.087,.091,.351,trim,BOARD)
  })
  for(const side of [0,pi])m.frame(0,0,0,side,()=>{
    for(const u of [-1.696,1.696]){
      m.box(u,2.018,3.293,1.643,1.041,.124,trim,WOOD)
      for(const k of [-1,1])m.face(u+k*.372,2.015,3.357,.646,.872,0x353633,GLASS)
      m.box(u,2.546,3.352,1.776,.117,.22,wood,WOOD)
      m.box(u,1.491,3.352,1.776,.12,.22,wood,WOOD)
    }
  })
}

export function parkInn(m:Batch,near:boolean,gfx:Graphics){
  const red=0x9a4539
  m.box(0,-.025,-.4425,9.91,5.194,7.325,0xe4d6bf,BRICK)
  hip(m,roofW,roofD,eaveY,1.694,red)
  m.box(0,eaveY-.064,0,roofW+.073,.163,roofD+.076,cream)
  for(const x of [-2.705,2.813]){
    m.post(x,3.562,-1.178,.655,.272,0x69706b,8,.325,STEEL)
    m.post(x,4.207,-1.178,.116,.391,0xb3aca0,8,.371,STEEL)
  }
  for(let i=-1;i<=1;i++){
    m.box(i*counterPitch,1.656,counterFront+.019,2.723,1.558,.124,charcoal)
    m.face(i*counterPitch,1.663,counterFront+.084,2.613,1.415,0x5f6258,GLASS)
    m.box(i*counterPitch,counterY,counterFront+.184,2.851,.116,.329,cream,STEEL)
    m.box(i*counterPitch,2.372,counterFront+.341,2.837,.149,.741,cream)
  }
  if(!near)return
  for(let i=0;i<3;i++)m.frame((i-1)*counterPitch,0,counterFront+.09,0,()=>{
    // Short, white roller shutters, stainless pickup ledges, and a till
    // behind the counter. The decorative snack panels flank the bays.
    for(let j=0;j<6;j++)m.box(0,2.316-j*.052,.057,2.631,.045,.039,0xe8e7de)
    for(const x of [-1.294,1.294,-.342])m.box(x,1.491,.051,.058,1.168,.058,cream,STEEL)
    for(let k=0;k<3;k++){
      m.box(-.828,1.074+.288*k,.099,.936,.043,.172,0x444947,STEEL)
      for(let j=0;j<6;j++){
        const x=j*.138-1.173,c=[0x50829a,0xb15243,0x80a14d,0xeabb57][(i+k+Math.floor(j/2))%4]
        m.post(x,1.098+.288*k,.092,.147,.051,c,9)
        m.post(x,1.245+.288*k,.092,.037,.051,0xe6ece8,8,.027)
      }
    }
    m.box(1.139,1.07,.152,.128,.179,.14,0x676867)
    m.box(1.139,1.204,.182,.321,.226,.06,0x2e3535)
    m.face(1.139,1.205,.213,.294,.183,0x5c8081)
    m.box(.022,.917,.202,2.664,.046,.225,0xbcb7af,STEEL)
    gfx.poster.sign(m,['Cold drinks','Ice cream','Burgers'][i],.454,1.797,.029,1.033,.237,0,0x34483e,0xfff5e4)
  })
  for(const u of [-1.516,1.516]){
    m.box(u,1.595,3.231,.435,1.71,.104,0xf2ecd8)
    for(const k of [-1,0,1])m.post(u,1.026+k*.407+.334,3.325,.262,.196,[0x637c3c,0xd3985a,0xad4541][k+1],8)
  }
  m.box(-4.978,1.08,1.562,.177,2.201,1.126,0xbca881,WOOD)
  // The public face is one storey above the rear supply lane.
  m.frame(0,0,0,pi,()=>{
    m.box(2.75,-1.106,4.137,1.44,2.201,.11,0xbca881,WOOD)
    m.box(2.75,.071,4.201,1.672,.106,.413,cream)
    m.box(2.358,-.649,4.187,.672,.452,.066,charcoal,GLASS)
    m.box(3.136,-.649,4.187,.672,.452,.066,charcoal,GLASS)
    for(const x of [2.682,2.802])m.box(x,-1.227,4.231,.037,.313,.047,0xb9bdb9,STEEL)
    for(const x of [-3.816,-1.244,2.687]){
      m.box(x,1.739,4.162,1.684,1.166,.118,0xbca881)
      for(const side of [-1,1])m.face(x+side*.407,1.735,4.231,.774,1.04,0x3c4b4e,GLASS)
    }
  })
  for(const x of [-4.962,4.962])for(const z of [-4.1,3.228]){
    m.tube([x,1.294,z],[x*1.217,2.441,z],.069,.071,cream)
    m.tube([x,1.294,z],[x,2.441,z<0?-4.938:4.928],.069,.071,cream)
  }
  // Freestanding metal PARK INN letters on the low red roof.
  const strokes=[
    [[0,0],[0,1],[.72,1],[1,.75],[.72,.5],[0,.5]],
    [[0,0],[.5,1],[1,0],[.84,.38],[.191,.38]],
    [[0,0],[0,1],[.727,1],[1,.75],[.727,.5],[0,.5],[.472,.5],[1,0]],
    [[0,0],[0,1],[0,.5],[1,1],[0,.5],[1,0]],
    [[.5,0],[.5,1]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,0],[1,1]]
  ]
  for(const [j,letter] of strokes.entries()){
    const pt=([x,y]:number[]):V=>[-1.839+j*.492+(j>=4?.331:0)+x*.332,3.461+y*.573,2.337]
    for(let i=1;i<letter.length;i++)m.tube(pt(letter[i-1]),pt(letter[i]),.043,.043,0x252626,5,STEEL)
  }
}

// Jacob Eby farmhouse, now the Waterloo Potters' Workshop. The rear
// addition faces the parking lane, the veranda faces the lower lawn.
export function pottery(m:Batch,near:boolean){
  const green=0x315047,brick=0xe4d7b5
  m.box(.814,1.096,3.227,16.674,3.775,4.398,0xd8cbaf,WOOD)
  m.frame(.814,0,3.214,0,()=>pitched(m,17.249,4.936,2.928,.822,0x48594e))
  m.box(-5.494,1.221,6.647,3.032,3.622,2.884,0xe6d6aa,BRICK)
  m.box(-5.494,3.047,6.647,3.42,.232,3.155,0x909072,STEEL)
  m.frame(-2.689,0,-3.552,Math.PI,()=>{
    const half=6.447
    m.box(0,-.744,0,12.981,2.243,9.311,0x938775,STONE)
    m.box(0,2.303,0,half*2,4.134,9.199,brick,BRICK)
    pitched(m,13.612,9.819,4.235,2.983,0x324e43)
    for(const s of [-1,1]){
      const x=s*half
      m.tri([x,4.274,-s*4.601],[x,7.136,0],[x,4.274,s*4.601],brick,BRICK)
      m.tube([x,4.315,s*4.589],[x,7.218,0],.111,.111,green)
    }
    m.box(0,-.646,5.649,12.911,1.791,2.538,0x9a9485,STONE)
    m.box(0,.35,5.708,12.886,.219,2.584,green,BOARD)
    m.box(0,3.078,5.698,13.047,.229,2.826,green)
    for(let j=-2;j<=2;j++)m.box(j*3.14,1.652,6.914,.159,2.792,.16,green,WOOD)
    m.box(0,1.026,6.918,12.836,1.113,.124,0xd4c9aa,BOARD)
    m.box(0,1.581,6.918,12.942,.11,.166,green)
    m.tri([-2.053,4.235,4.594],[2.053,4.235,4.594],[0,6.903,4.594],brick,BRICK)
    m.frame(0,0,2.627,pi*.5,()=>pitched(m,4.597,4.463,4.237,2.898,green))
    if(!near)return
    const window=(x:number,y:number,z:number)=>{
      m.box(x,y,z,1.141,1.868,.133,green,WOOD)
      m.face(x,y,z+.079,.954,1.719,0x454e4b,GLASS)
      m.box(x,y,z+.092,.063,1.691,.038,green)
      for(const d of [-.437,0,.437])m.box(x,y+d,z+.09,.984,.051,.052,green)
    }
    for(const u of [-4.427,4.427])window(u,1.861,4.603)
    m.box(0,1.539,4.598,1.267,2.279,.17,green,WOOD)
    window(0,4.75,4.699)
    for(const s of [-1,1])m.frame(half*s,0,0,s*pi*.5,()=>{
      for(const x of [-2.567,2.567])window(x,2.084,0)
      window(0,4.948,0)
    })
    for(const s of [-1,1])m.box(s*1.971,-.668,6.939,3.353,1.764,.056,0xafa99d,WOOD)
    m.box(5.621,5.451,-.141,.867,4.834,.871,0xbc9877,BRICK)
    m.box(5.621,7.864,-.141,1.038,.243,1.042,cream,STONE)
  })
  for(const u of [-.216,4.091,7.249]){
    m.box(u,1.637,5.482,1.369,1.159,.078,green)
    m.face(u,1.637,5.538,1.228,1.037,0x42545a,GLASS)
  }
}
