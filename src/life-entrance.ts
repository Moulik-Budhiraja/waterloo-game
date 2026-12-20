import {install,roomMount} from './things/door-handling/mounts.ts'
import {Leaf} from './things/door-handling/hinge.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {local} from './geo.ts'
import {ramp,rampEnd,rampRun,rampToe,ringDatum as lo,ringHigh,ringLow,ringGlazing,ringInner,shopBack,shopFront,shopSide} from './life-gates.ts'
import {Batch,BRICK,CARPET,LIGHT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import type {Room} from './room.ts'

const dark=0x323333,stainless=0xb4aea3,brick=0x735948,paving=0xb9b7aa,trim=0x8a8b85
const doors=new T.MeshStandardMaterial({vertexColors:true,roughness:.55})
const glass=new T.MeshStandardMaterial({color:0x95b9bf,transparent:true,opacity:.22,depthWrite:false})
const width=.861
export function innerLeaves(r:Room,cx=ringInner,cz=15.101,floor=lo,yaw=0,name='Ring Road inner door'){
  // Local +z along the closed panel is +u in the sill frame.
  const parts:T.Mesh[]=[]
  const mount=roomMount(r,cx,cz,yaw-Math.PI/2,floor,2*width,2.095,'ring','swing',
    (l,i)=>{parts[i].rotation.y=yaw+l.sign*l.arc*l.q})
  mount.pane=i=>parts[i].children[0]
  for(const side of [-1,1]){
    const m=new Batch()
    m.box(0,.099,width*side/2,.062,.198,width,stainless)
    for(const z of [.036,width-.036])m.box(0,1.048,side*z,.078,2.095,.076,stainless)
    m.box(0,2.056,width*side/2,.074,.084,width,stainless)
    m.tube([.096,1.012,side*.056],[.096,1.012,side*(width-.073)],.021,.021,stainless,8)
    for(const z of [.062,width-.081])m.box(.052,1.003,side*z,.103,.079,.043,stainless)
    if(side>0)m.tube([.013,1.403,.47],[.023,1.403,.47],.081,.081,0xf6c63a,16)
    const leaf=m.mesh(doors,false),pane=new T.Mesh(new T.BoxGeometry(.018,1.868,width-.113),glass)
    pane.position.set(0,1.112,width*.5*side)
    leaf.add(pane)
    const [px,pz]=local(cx,cz,yaw,0,-width*side)
    leaf.position.set(px,floor,pz)
    leaf.rotation.y=yaw
    leaf.name=name
    r.group.add(leaf)
    r.cleanup.push(()=>{leaf.geometry.dispose();pane.geometry.dispose()})
    parts.push(leaf)
    install(mount,new Leaf(mount.at,side),width,-1.554,.078,()=>({
      reach:width/2,stand:.096,height:1.012,span:width-.129,radius:.021,horizontal:true}))
    r.activity.animate((dt,p)=>{
      if(mount.live)return
      const [x,z]=r.toRoom([p.x,p.z])
      const [u,v]=local(0,0,-yaw,x-cx,z-cz)
      const open=Math.abs(u)<2.75&&Math.abs(v)<1.796&&Math.abs(p.y-r.y-floor)<.71
      const a=yaw-(open?side*1.554:0)
      leaf.rotation.y+=(a-leaf.rotation.y)*(1-Math.exp(-dt*(open?10:3.5)))
    })
  }
}

// The automatic doors are separated by a glazed vestibule. The inside
// wall has a wider area of glass than the two movable leaves.
function vestibule(r:Room){
  const m=r.m,x=ringInner,[left,right]=ringGlazing
  for(const z of [left,right,14.24,15.962])m.box(x,.398,z,.119,2.846,.071,stainless,STEEL)
  for(const y of [1.109,1.805])for(const [u,v] of [[left,14.24],[14.24,15.962],[15.962,right]])
    m.box(x,y,(u+v)/2,.091,.057,v-u+.017,stainless,STEEL)
  for(const [u,v] of [[left,14.166],[16.052,right]])m.box(-83.413,lo+.081,(u+v)/2,.137,.167,v-u,stainless,STEEL)
  r.glass.face(x,1.46,15.102,4.031,.686,0xacc0c7,0,half)
  for(const [s,t] of [[left,14.24],[15.962,right]]){
    const z=(s+t)/2
    r.glass.face(x,.118,z,t-s,1.978,0x93a9b2,0,half)
    m.box(x,lo+.092,z,.129,.181,t-s,stainless,STEEL)
    r.wall([x,s],[x,t],.071,2.025,true)
  }
  innerLeaves(r)
  m.box(x,1.997,15.102,.198,.349,4.124,0x9d8d79,PLASTER)
  for(const z of [13.952,16.29])m.post(-82.201,1.78,z,.039,.111,0xfffbe9,9,.114,LIGHT)
  m.box(x+.061,2.016,15.161,.127,.198,.36,0x633331)
  r.label('EXIT',x+.134,2.02,15.163,.331,.156,half,0x7a1812,0xff7042)
  for(const [u,v] of [[12.709,13.079],[17.087,17.315]]){
    m.box(x,.651,(u+v)/2,.53,3.578,v-u,brick,BRICK)
    r.wall([x,u],[x,v],.197,2.142)
    m.box(x+.286,.022,(u+v)/2,.11,.29,.141,ivory)
    m.box(x+.344,.012,(u+v)/2,.025,.174,.112,0x9a362d)
  }
  m.horizontal(-82.314,lo+.018,15.082,2.294,3.948,0x54534d,CARPET)
  m.box(-82.266,1.886,15.097,2.449,.172,4.211,ivory,PANEL)
  for(const s of [-1,1])m.box(-82.359,.531,15.094+2.043*s,2.331,3.196,.158,brick,BRICK)
  m.box(-82.246,-.303,16.96,1.951,.872,.163,ivory,PLASTER)
  for(const y of [-.587,-.072])m.box(-82.246,y,16.873,1.778,.109,.034,trim,SLATS)
  m.box(-82.126,.295,13.239,.689,.948,.095,0xe7cf9c,WOOD)
  r.label('WUSA',-82.126,.31,13.29,.563,.218,0,0x303937,ivory)
  m.box(-81.862,-.784,13.465,.47,.525,.423,0x333636,STEEL)
  for(let j=0;j<4;j++)m.box(-81.862,-.489+j*.045,13.465,.415,.049,.258,j%2?ivory:0xd8d5c3)
  r.block(-81.865,13.464,.533,.528,0,.484,false)
}

function flight(r:Room){
  const {m}=r,d=ringHigh-ringLow,n=6,w=shopFront-shopSide
  for(let j=0;j<n;j++){
    const x=ringLow+d*(j+.5)/n,y=lo*(1-(j+.5)/n)
    m.box(x,y-.109,(shopSide+shopFront)/2,d/n+.002,.217,w,paving,STONE)
    m.box(x-d/(2*n)+.016,y-.009,(shopSide+shopFront)/2,.037,.022,w,trim,STEEL)
  }
  m.box(ringHigh+.103,-.047,15.001,.207,.092,4.623,0xddd6ad,STEEL)
  for(const z of [12.977,14.378,15.746,17.074]){
    r.wall([ringLow-.259,z],[ringHigh+.178,z],.042,1.01,false)
    m.tube([ringLow,lo+.873,z],[ringHigh,.873,z],.033,.033,dark,9,STEEL)
    for(const [x,y,s] of [[ringLow,lo,-1],[ringHigh,0,1]]){
      m.post(x,y-.16,z,1.024,.026,dark,8,.026,STEEL)
      m.box(x+.131*s,y+.868,z,.277,.058,.063,dark,STEEL)
      m.post(x+.254*s,y+.672,z,.197,.034,dark,8,.033,STEEL)
    }
  }
  m.box(-75.604,.931,17.301,6.258,4.066,.168,brick,BRICK)
  m.box(-80.867,1.372,17.301,4.269,1.803,.168,brick,BRICK)
  m.box(-77.002,.632,12.661,1.368,3.631,.209,brick,BRICK)
  m.box(-80.216,1.841,12.589,3.133,1.093,.33,0xd4bfa3)
  m.box(-76.988,1.861,12.846,.943,.621,.139,ink)
  m.box(-76.988,1.87,12.924,.892,.523,.014,0x6b8074,LIGHT)
  // Staff door on the lower landing. Its transom and sill follow the
  // entrance rather than the floor level inside the café behind it.
  m.box(-79.785,.182,17.189,2.081,2.481,.138,0xc4ac89,PLASTER)
  m.box(-79.787,.016,17.086,1.051,2.107,.094,0x77523d,WOOD)
  m.box(-79.789,.012,17.031,.936,2.034,.038,0xa6784f,WOOD)
  m.box(-80.146,-.054,16.992,.043,.214,.069,stainless,STEEL)
  m.box(-80.071,-.013,16.954,.181,.032,.044,stainless,STEEL)
  m.box(-79.784,1.238,17.071,.342,.164,.079,0xffefce,LIGHT)
  m.box(-78.684,.823,17.171,.241,.341,.061,ivory)
  r.label('Staff only',-78.679,.867,17.134,.213,.064,pi,ivory,0x95212c)
  m.box(-79.785,1.837,17.186,.309,.314,.091,0x313246)
  r.label('i',-79.785,1.842,17.131,.214,.262,pi,0x313246,ivory)
  r.wall([-83.247,17.317],[-72.578,17.317],.113)
  r.wall([-78.856,12.752],[-76.728,12.752],.121)
  m.box(-76.402,2.249,15.102,9.46,.187,4.843,ivory,PLASTER)
  m.box(-68.763,2.234,15.102,5.831,.194,4.892,0x7c4d33,25)
  for(let j=0;j<5;j++)m.post(-75.695+j*2.046,2.114,15.329,.064,.131,0xffeedb,10,.135,LIGHT)
  for(let j=0;j<3;j++)for(const z of [13.82,16.141])m.post(-80.415+j*1.862,2.126,z,.039,.098,0xfff9dc,10,.107,LIGHT)
}

// Two sloped lanes meet on a shared level landing. The short access
// corridor beneath the stair wall also serves Flock Stop.
function switchback(r:Room){
  const {m}=r,[a,b,c]=ramp,y=lo/2
  m.box((a+c)/2,y-.097,(rampToe+rampRun)/2,c-a,.192,rampRun-rampToe,paving,TILE)
  for(const [left,right,v] of [[a,b,lo],[b,c,0]]){
    m.quad([left,v,rampEnd],[right,v,rampEnd],[right,y,rampRun],[left,y,rampRun],paving,TILE)
    for(const x of [left+.089,right-.089]){
      m.tube([x,y+.941,rampRun],[x,v+.941,rampEnd],.035,.035,dark,8,STEEL)
      for(let j=0;j<5;j++){
        const z=rampRun+j*(rampEnd-rampRun)/4,h=y+(v-y)*j/4
        m.post(x,h-.031,z,.983,.026,dark,7,.024,STEEL)
      }
    }
  }
  for(const [x,z,t] of [[a,rampToe,10.401],[b,rampRun,rampEnd],[c,rampToe,rampEnd]]){
    m.box(x,-.493,(z+t)/2,.159,1.218,t-z,stainless,STONE)
    r.wall([x,z],[x,t],.095,1.128,false)
  }
  m.box((a+c)/2,.613,rampToe,c-a,3.496,.221,brick,BRICK)
  r.wall([a,rampToe],[c,rampToe])
  m.box((b+ringLow)/2,-.598,shopSide,b-ringLow,.97,.147,brick,BRICK)
  m.box(-76.756,-.502,12.487,.147,1.156,.453,brick,BRICK)
  r.wall([b,shopSide],[ringLow,shopSide],.073,1.055)
  r.zone('Ring Road ramp',(a+c)/2,7.873,c-a,8.872)
}

function market(r:Room){
  const m=r.m
  r.zone('Flock Stop',-80.594,4.727,6.671,15.582)
  m.box(-81.414,.887,shopBack,7.503,3.852,.148,brick,BRICK)
  r.wall([-85.001,shopBack],[ramp[0],shopBack],.082)
  m.box(ramp[0],.798,.531,.134,3.671,6.464,brick,BRICK)
  r.wall([ramp[0],shopBack],[ramp[0],rampToe])
  m.box(ramp[0],.877,6.921,.172,3.786,6.968,brick,BRICK)
  r.wall([ramp[0],rampToe],[ramp[0],10.4])
  m.box(-80.651,2.317,5.051,6.138,.153,15.478,0xd3cdbf,PANEL)
  m.box(-84.32,2.317,9.182,1.618,.153,6.439,0xd3cdbf,PANEL)
  m.box(-83.584,.52,8.762,.218,3.137,5.282,brick,BRICK)
  // The shop baffle and header wrap around the ramp entrance.
  m.box(-78.406,1.686,11.696,1.664,1.099,1.868,0xb82127)
  m.box(-78.874,1.656,12.636,2.602,1.102,.145,0xb82127)
  m.box(-77.896,1.661,11.711,.111,1.149,2.11,0xb82127)
  m.box(-77.837,1.66,11.691,.035,.904,1.037,0x3d2322)
  m.box(-78.801,1.66,12.73,1.027,.904,.035,0x3d2322)
  for(const [i,title] of ['Flock','Stop'].entries()){
    const y=1.858-i*.406
    r.label(title,-77.81,y,11.696,.916,.374,half,0x3d2322,ivory)
    r.label(title,-78.801,y,12.761,.916,.374,0,0x3d2322,ivory)
  }
  // Individually stocked cooler along the rear wall, visible down the steps.
  m.box(-83.027,.346,8.974,.626,2.792,5.746,ink,STEEL)
  for(let j=0;j<6;j++){
    const z=6.637+j*.931
    m.box(-82.688,.215,z,.062,2.429,.864,0x48433f)
    m.box(-82.653,1.47,z,.078,.068,.818,0xffe2b5,LIGHT)
    for(let k=0;k<7;k++){
      const y=-.799+k*.326
      m.box(-82.619,y,z,.143,.029,.843,ivory)
      for(let i=0;i<4;i++){
        const c=[0xedd669,0xb82527,0x99add6,0x944f27,0x70a27e,0xe8e5cf,0xd17735][(j*3+k+i)%7]
        m.box(-82.584,y+.148,z+(i-1.5)*.192,.117,.236,.152,c)
        m.box(-82.526,y+.171,z+(i-1.5)*.192,.016,.063,.132,ivory)
      }
    }
  }
  r.block(-83.027,8.974,.942,5.755,0,1.84)
  m.box(-80.598,1.698,11.344,4.133,.693,.144,0xa1181f)
  m.box(-80.598,1.316,11.344,4.133,.071,.097,0xffe1b7,LIGHT)
  m.box(-80.466,1.668,9.81,5.127,.943,.138,0xbd2324)
  r.label('Flock Stop',-80.466,1.645,9.887,3.361,.734,0,0xcb1f2c,ivory,'shop')
  for(const x of [-82.939,-78.243]){
    for(let j=0;j<8;j++)r.prop('market',x,-1.473+1.198*j,x< -80?half:-half,lo)
    r.block(x,2.718,.588,9.568,0,1.185)
  }
  for(const x of [-80.796,-80.161]){
    for(let j=0;j<5;j++)r.prop('market',x,-.754+j*1.199,x< -80.5?-half:half,lo)
    r.block(x,1.657,.589,6.014,0,1.219)
  }
  for(let j=0;j<3;j++)m.box(-80.634,2.205,-1.176+j*4.683,4.681,.067,.109,0xfffbcd,LIGHT)
  m.box(-79.543,lo+.512,8.914,2.997,1.044,.877,0x955c3c,WOOD)
  m.box(-79.543,lo+1.042,8.914,3.041,.083,.94,ink)
  m.box(-79.926,lo+1.298,8.967,.681,.461,.178,ink)
  m.box(-79.926,lo+1.298,9.065,.606,.378,.024,0x6aa3ae,LIGHT)
  for(let j=0;j<4;j++){
    const x=-79.387+.264*j
    m.box(x,.246,9.01,.201,.324,.272,[0xb4433c,0x856555,0xc89831,0x447259][j])
    m.box(x,.24,9.151,.144,.101,.031,ivory)
  }
  r.block(-79.543,8.914,3.082,.965,0,.674)
  const [x,z]=r.world(-79.839,9.704)
  r.activity.serve(x,r.y+lo,z,words('life-entrance.action.grab-a-snack-at-flock-stop'),'snack')
  m.box(-82.087,.756,12.718,2.972,3.719,.259,brick,BRICK)
  r.wall([-83.579,12.718],[-80.603,12.718])
  m.box(-80.683,-.382,12.941,1.164,1.297,.482,0x283f6c)
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
    m.box(-80.933+i*.512,-.643+j*.099,13.192,.47,.087,.078,j%2===0?0xd4b163:ivory)
  }
  r.label('WUSA',-80.683,-.078,13.194,.844,.243,0,0x254388,ivory)
  m.box(-80.704,.496,13.159,1.023,.544,.105,0x15243d)
  m.box(-80.703,.487,13.219,.854,.405,.021,0x8586af,LIGHT)
  r.label('649',-80.703,.481,13.235,.771,.293,0,0x253f75,ivory)
  r.block(-80.683,12.938,1.147,.54,0,.769,false)
}

export function ringEntrance(r:Room){
  const {m}=r
  r.zone('SLC Ring Road entrance',-78.121,15.126,10.443,4.371)
  flight(r)
  switchback(r)
  vestibule(r)
  market(r)
  for(let j=0;j<4;j++){
    const x=-75.413+j*1.466
    m.box(x,1.389,17.187,1.296,1.026,.081,0xb89b61,WOOD)
    for(let i=0;i<3;i++)m.box(x+(i-1)*.41,1.376,17.14,.385,.742,.031,[0xe5c038,ivory,0x819e89][(i+j)%3])
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.41,h=i===0?.414:.267
      m.box(u,1.536-h*.5,17.117,.285,h,.019,ivory)
      for(let k=0;k<4;k++)m.box(u,1.5-.041*k,17.101,.191-.04*(k%2),.012,.012,0x463b2d)
      m.box(u,1.054,17.112,.259,.094,.013,[0x25677a,0xcc733f,0xe8c161][(i+j)%3])
    }
    r.label(['WUSA Services','Clubs','Volunteer','Events'][j],x,1.722,17.122,1.115,.179,pi,0xebe2cf,ink)
  }
  r.prop('bin',-71.024,16.651)
  r.prop('bin',-71.719,16.651)
  r.block(-71.365,16.659,1.557,.744,0,1.075,false)
}
