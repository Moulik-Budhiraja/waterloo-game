import {aperture} from './aperture.ts'
import {ink,ivory,pi,silver} from './furniture.ts'
import {local,type Pt,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {edgeFrame,strips,type Layout,type Edge} from './layout.ts'
import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,STEEL,STONE,WOOD} from './mesh.ts'
import {expHeights,foyer,hallHeights,hallmanYaw,healthOrigin,healthOutline,healthYaw,office,officeYaw,vestibule,walkway} from './health-plan.ts'

const brick=0xa35941,oldBrick=0x905343,white=0xe5e4de,frame=0xb4b9ba
const steel=0x657077,panel=0x696c73,black=0x242b30,bronze=0x413b39
const ribbed=63,glass=64,foundation=0x9d978e
const expRoof=expHeights[5],gallery=expHeights[3],link=hallHeights[2]
const sill=.662

// Dimensions are in the facade's own survey line, from the first jamb.
// Mullions are separate from glass so the live interior and reflections
// can be seen behind them. The distant building retains the opaque bands.
function facade(m:Batch,g:Batch,near:boolean,e:Edge){
  const {length:w,yaw}=e
  const band=(l:number,r:number,b:number,t:number,col=brick,kind=BRICK,d=.225,z=-.032)=>{
    if(t-b<.001||r-l<.001)return
    const x=(l+r)/2,y=(t+b)/2
    if(near){
      m.box(x,y,z,r-l,t-b,d,col,kind)
      if(t>.15)m.face(x,y,z-d/2-.005,r-l,t-b,white,PLASTER,pi)
    }else m.face(x,y,z+d*.5,r-l,t-b,col,kind)
  }
  const fin=(l:number,r:number,y:number,h=.082,d=.271,col=frame,z=0)=>{
    if(near)m.box((l+r)/2,y,z,r-l,h,d,col,STEEL)
    else if(h>.116)m.face((l+r)/2,y,z+.012+d/2,r-l,h,col,STEEL)
  }
  function lights(l:number,r:number,b:number,t:number,pitch=1.521,trim=frame,bars:number[]=[],kind=glass){
    if(r-l<.04||t-b<.04)return
    const x=(l+r)/2,y=(b+t)/2,count=Math.max(1,Math.round((r-l)/pitch))
    if(!near){
      m.face(x,y,.007,r-l,t-b,0x73878e,GLASS)
      return
    }
    g.face(...m.world(x,y,-.021),r-l,t-b,0x88a7ad,kind,healthYaw+yaw)
    for(let j=0;j<=count;j++){
      const u=l+(r-l)*j/count
      m.box(u,y,-.028,j===0||j===count?.075:.05,t-b,.165,trim,STEEL)
    }
    for(const k of [b,...bars,t])if(k>=b&&k<=t)fin(l,r,k,.06,.154,trim,-.027)
  }
  const screens=(l:number,r:number,b:number,t:number,pitch=1.519,col=panel)=>{
    band(l,r,b,t,col,STEEL,.241,.001)
    if(!near)return
    const count=Math.max(1,Math.round((r-l)/pitch))
    for(let i=0;i<=count;i++)m.face(l+(r-l)*i/count,(b+t)*.5,.125,.015,t-b,black,STEEL)
  }
  const cap=(y:number,col=black,d=.373)=>fin(-.032,w+.032,y,.14,d,col)
  return {w,m,near,band,fin,lights,screens,cap}
}
type Face=ReturnType<typeof facade>

function expansion(f:Face,i:number){
  const {m,w,near,band,fin,lights,screens,cap}=f
  const base=(h:number)=>band(0,w,-2.082,h,foundation,STONE)
  function greyBox(a:number,b:number,u:number,v:number){
    screens(a,b,4.189,5.078)
    for(const y of [5.078,9.534]){
      lights(u,v,y,y+2.439,1.468,0x393d45,[y+1.925],44)
      screens(a,u,y,y+2.439);screens(v,b,y,y+2.439)
      screens(a,b,y+2.439,y+4.456)
    }
    for(const y of [4.241,13.961]){
      fin(a-.14,b+.14,y,.411,.778,black,.269)
      fin(a-.14,b+.14,y+.151,.034,.81,0x484e52,.278)
    }
    const end=a===0?b:a
    m.box(end,9.103,.27,.285,10.12,.773,black,STEEL)
  }
  if(i===0||i===24){
    base(sill)
    const north=i===24,a=north?3.755:0,b=north?w:9.648
    if(north)band(0,a,sill,expRoof)
    lights(a,b,sill,4.188,1.885,frame,[3.215])
    greyBox(a,b,north?a+.172:a,north?b:6.318)
    lights(a,b,14,16.629,1.474)
    band(a,b,16.629,expRoof)
    if(!north){
      band(b,30.24,sill,9.084)
      lights(30.24,w,sill,9.084,1.478,frame,[3.479,5.093,6.138,7.825])
      band(b,w,9.084,10.394,black,ribbed)
      band(b,16.337,10.394,12.281,black,ribbed)
      lights(16.337,30.24,10.394,12.281,1.562,frame)
      fin(16.287,30.29,12.385,.282,.426,white)
      band(30.24,w,10.394,12.281,black,ribbed)
      band(b,w,12.281,expRoof,black,ribbed)
      band(16.147,30.24,13.8,17.314,0x151d22,ribbed,.096,.134)
      if(near)for(let k=0;k<=5;k++)m.box(16.147+k*2.819,15.557,.181,.057,3.61,.045,0x30343b,STEEL)
    }
    cap(expRoof)
    return
  }
  if(i===1){
    base(sill)
    lights(0,3.695,sill,gallery,1.232,frame,[3.479,5.093,6.138,7.825])
    band(3.695,w,sill,5.809)
    lights(3.695,18.35,5.809,7.666,1.427)
    band(18.35,w,5.809,7.666)
    band(3.695,w,7.666,gallery)
    if(near){
      // Recessed service bay and ventilation grilles on the parking side.
      m.box(6.312,1.62,.091,2.588,3.09,.156,black,STEEL)
      for(const j of [-1,1])m.box(6.312+j*.61,1.59,.177,1.21,2.974,.055,0x817d77,STEEL)
      for(const x of [10.865,17.651])m.box(x,3.09,.111,1.091,1.458,.166,0x53555a,ribbed)
    }
    return
  }
  if(i===2){
    base(.033)
    band(0,5.773,.033,gallery)
    lights(5.773,w,.033,gallery,1.466,frame,[2.949,3.827,6.379,7.763])
    m.box(2.774,5.961,.098,4.084,1.417,.052,0x68818c,GLASS)
    if(near)for(const x of [.732,2.774,4.816])m.box(x,5.961,.136,.081,1.46,.065,frame,STEEL)
    cap(gallery)
    return
  }
  if(i===3||i===7){
    const y=i===7?walkway:0
    base(y+.052)
    lights(0,w,y+.052,3.052,1.83,steel,[y+2.38,y+2.822])
    band(0,w,3.052,3.5,0x647076,STEEL)
    cap(3.5)
    return
  }
  if(i===5||i===6||i===8){
    base(walkway)
    band(0,w,walkway,3.5,oldBrick)
    cap(3.5)
    return
  }
  if(i>=9&&i<=13){
    base(.057)
    band(0,w,.057,link,white,PLASTER)
    return
  }
  if(i===15||i===16){
    const end=i===16?w-4.14:w
    base(.084)
    lights(0,end,.084,7.891,1.473,frame,[1.166,3.487,4.608,5.949])
    if(i===16){
      band(end,w,.084,4.608)
      lights(end,w,4.608,7.891,1.392)
      fin(0,w,.505,.246,.327,0xb7b4ac)
    }
    screens(0,w,7.891,gallery,1.504,0xa9afb1)
    cap(gallery)
    return
  }
  if(i===17||i===19){
    base(.77)
    band(0,w,.77,3.678)
    cap(3.678)
    return
  }
  if(i>=20&&i<=23){
    const front=i===21||i===22
    base(i===20?.94:vestibule)
    if(i===20){
      band(0,w,.94,4.66)
      lights(0,w,4.66,7.891,1.468,0x636c6c,[5.998])
    }else{
      lights(0,w,vestibule,7.891,1.836,0x677274,[4.058,4.517,5.998])
      if(front){
        fin(0,w,4.493,.186,1.814,frame,.839)
        fin(0,w,4.636,.084,1.84,0x6a747b,.862)
        if(near)for(let j=0;j<3;j++){
          m.box((.5+j)*w/3,4.383,.809,.128,.037,1.616,0x697177,STEEL)
          m.box((.5+j)*w/3,4.349,1.207,.615,.023,.057,0xfffbed,LIGHT)
        }
      }
    }
    screens(0,w,7.891,gallery,1.839,0xa5acb1)
    cap(gallery)
  }
}

function expTop(m:Batch,g:Batch,near:boolean){
  const upper=healthOutline('HLTH',3)
  const lower=healthOutline('HLTH',2)
  // The east laboratory column line sits beyond the metal jamb below.
  m.box(32.369,(gallery+expRoof)/2,0,.729,expRoof-gallery,.233,brick,BRICK)
  m.box(32.369,expRoof,0,.739,.144,.378,black,STEEL)
  // The lecture block rises through two more levels behind the glazed
  // public atrium. The upper lab floors end at its east column line.
  for(const [i,e] of edgeFrame(upper).entries()){
    if(i!==1&&i!==2)continue
    m.frame(e.a[0],0,e.a[1],e.yaw,()=>{
      const {w,band,cap,lights,screens}=facade(m,g,near,e)
      if(i===1){
        band(0,23.492,gallery,expRoof,black,ribbed)
        lights(23.492,28.357,gallery,expRoof,1.216,frame,[11.166,13.304,14.627,16.517])
        band(28.357,w,gallery,expRoof)
      }else{
        lights(0,34.653,gallery,12.977,1.449,frame,[10.22])
        screens(0,34.653,12.977,14.5,1.449,0x939b9f)
        lights(0,34.653,14.5,17.21,1.449)
        screens(0,34.653,17.21,expRoof,1.449,0x92989d)
        band(34.653,w,gallery,expRoof)
      }
      cap(expRoof)
    })
  }
  const skin=(x:number,z:number,a:number,w:number)=>{
    m.frame(x,0,z,a,()=>{
      const {lights,screens,cap}=facade(m,g,near,{a:[x,z],b:local(x,z,a,w,0),x,z,yaw:a,length:w})
      lights(0,w,3.431,7.888,1.471,frame,[3.563,6.338])
      screens(0,w,7.888,gallery,1.471,0x9ca5a9)
      cap(gallery)
    })
  }
  skin(20.81,53.545,0,20.36)
  skin(39.65,11.32,Math.PI/2,2.302)
  for(const i of [4,5,6]){
    const e=edgeFrame(lower)[i]
    const y=i===6?link+2.81:link
    m.frame(e.a[0],0,e.a[1],e.yaw,()=>{
      const {band,cap}=facade(m,g,near,e)
      band(0,e.length,y,gallery,oldBrick)
      cap(gallery)
    })
  }
  m.slab([[20.81,39.04],...lower.slice(3,11),[32.01,0],[32.727,0],[32.727,39.04]],gallery,0xb7b5ab,ROOF)
  m.slab([[20.81,53.5],[20.81,57.99],[32.24,57.79],[32.24,58.24],[38.89,58.24],[38.89,53.5]],3.5,0x858381,ROOF)
  m.horizontal(41.54,3.672,10.169,3.78,2.302,0x918c85,ROOF)
  m.slab(upper,expRoof,0xbcb9ad,ROOF)
  m.box(16.596,expRoof+.245,20.642,7.026,.529,4.262,0x7f8587,STEEL)
  for(const x of [14.142,16.596,19.05]){
    m.box(x,expRoof+.808,20.647,1.87,.869,3.483,0xe1e1df,STEEL)
    m.post(x,expRoof+1.101,19.314,1.13,.542,silver,11,.426,STEEL)
    m.post(x,expRoof+2.226,19.314,.074,.37,ink,11,.437,STEEL)
    m.box(x,expRoof+1.229,21.493,1.253,.213,1.656,0x71787b,ribbed)
  }
  // The court doors have a raised landing and four steps.
  m.box(40.588,.268,30.895,1.877,.688,2.89,0xc3bdb1,STONE)
  for(let j=0;j<4;j++){
    const h=foyer*(3-j)/4,x=41.526+1.61*(j+.5)/4
    m.box(x,h/2-.099,30.895,.404,h+.198,2.89,0xd4d0c7,STONE)
    if(near)m.box(x+.181,h+.006,30.895,.038,.012,2.816,0xaaa495,STEEL)
  }
}

function northWing(f:Face,e:Edge,n:number,gfx:Graphics){
  const {m,w,band,cap,screens,lights,fin,near}=f
  const y=hallHeights[n],top=hallHeights[n+1]
  const southwest=e.x<47&&e.z>14
  if(e.x>78&&e.x<87.5&&e.z< -2.596){
    band(0,w,y,top)
    if(e.z< -3.4&&w>4&&n===1){
      band(.386,w-.511,.122,3.779,0xc2b8a7,STONE,.148,.152)
      fin(-.06,w-.112,3.736,.169,1.235,bronze,.565)
      if(near){
        for(let j=0;j<21;j++)m.box(w/2-.062,.204+.079*j,.251,w-.891,.058,.092,0xa77444,WOOD)
        for(const [title,x,h,b] of [
          ['LYLE S.',3.768,.332,3.207],['HALLMAN',3.416,.341,2.823],['INSTITUTE',3.28,.335,2.452],
          ['FOR HEALTH PROMOTION',2.643,.218,2.111]
        ] as [string,number,number,number][]){
          gfx.poster.sign(m,title,x,b,.236,(w-.868-x)*2,h,0,0xc2b8a7,ink)
        }
      }
    }
  }else if(e.x<47&&e.z<13.1||e.x>74.98&&e.x<84.67&&e.z<20.12||w<1.53){
    band(0,w,y,top)
    if(w>3.75&&e.z>1&&e.x>74.98){
      m.box(w/2,y+1.862,.148,w-.782,1.343,.196,0x475b68,GLASS)
      for(const bar of [.427,w/2,w-.427])m.box(bar,y+1.862,.25,.052,1.412,.062,silver,STEEL)
    }
  }else if(southwest){
    const b=n===1?.964:y
    if(n===1)band(0,w,0,b)
    band(w-1.334,w,b,top)
    lights(0,w-1.334,b,top-.045,1.168,black,[y+1.721],44)
    fin(0,w-1.273,top,.136,.456,bronze)
  }else{
    const north=e.z<2.1
    const pitch=north?1.516:1.429
    const col=north?0x394148:0x6a7072
    const b=n===1?y+.191:y+.661
    band(0,w,y,b,n===1?brick:col,n===1?BRICK:STEEL)
    lights(0,w,b,top-.562,pitch,steel,[b+.513,top-1.22],44)
    screens(0,w,top-.562,top,pitch,col)
    fin(0,w,top-.49,.065,.303,0xc5c9c8)
    if(near){
      const k=Math.max(1,Math.round(w/pitch))
      for(let j=0;j<k;j++){
        const x=(j+.5)*w/k
        if(j%2!==n%2)continue
        for(const rise of [b+.341,b+.853]){
          m.box(x,rise,.054,w/k*.58,.05,.097,frame,STEEL)
        }
        for(const s of [-1,1])m.box(x+s*w/k*.281,b+.593,.045,.042,.551,.091,frame,STEEL)
      }
    }
  }
  if(n===3)cap(top,bronze,.623)
}

// A run of individually punched office windows sits above the deeper
// metal-framed ground-floor ribbons of the original Matthews building.
function officeWing(f:Face,n:number){
  const {m,w,band,lights,cap,fin,near}=f
  const y=hallHeights[n],top=hallHeights[n+1],b=y+(n===1?.869:1.022),t=top-.682
  const count=Math.max(1,Math.round((w-.55)/(n===1?3.62:1.996)))
  const pitch=(w-.55)/count
  if(w<3.634)band(0,w,y,top,oldBrick)
  else if(n===1){
    band(0,w,y,b,oldBrick)
    band(0,.578,b,t,oldBrick)
    band(w-.578,w,b,t,oldBrick)
    lights(.578,w-.578,b,t,1.818,0xa5a6a1,[b+.476,b+1.034,b+1.621],44)
    band(0,w,t,top,oldBrick)
    fin(.511,w-.511,b-.024,.109,.415,silver)
    fin(0,w,top-.052,.164,.489,bronze,.047)
    if(near)for(let j=0;j<count;j++){
      m.box(.275+(j+.498)*pitch,b+1.095,.015,.768,2.041,.088,0x6b7478,GLASS)
      fin(.275+(j+.498)*pitch-.4,.275+(j+.498)*pitch+.4,b+.416,.059,.187,frame,.028)
    }
  }else{
    band(0,w,y,b,oldBrick)
    band(0,w,t,top,oldBrick)
    let edge=0
    for(let j=0;j<count;j++){
      const x=.275+(j+.5)*pitch,r=pitch*.322
      band(edge,x-r,b,t,oldBrick)
      lights(x-r,x+r,b,t,1.971,bronze,[],44)
      fin(x-r-.048,x+r+.048,b-.04,.083,.32,bronze)
      edge=x+r
    }
    band(edge,w,b,t,oldBrick)
  }
  if(n===3)cap(top,bronze,.495)
}

function hall(f:Face,e:Edge,i:number,n:number,gfx:Graphics){
  const {m,w,band,lights,cap,fin}=f
  const y=hallHeights[n],top=hallHeights[n+1]
  if(n===1&&(i===0||i>=20&&i<=25))return
  if(n===2&&(i===21||i===22||i===23))return
  if(n===1)band(0,w,-4.28,0,foundation,STONE)
  if(e.z<19.25&&e.x<87.298)return northWing(f,e,n,gfx)
  if(e.x<93&&e.x>85.14&&e.z<22.6||e.x>86&&e.x<93&&e.z>53.04&&e.z<54.79){
    lights(0,w,y,top-.328,1.226,bronze,[y+2.611],44)
    fin(0,w,top-.179,.379,.395,0x65666a)
    if(n===1&&i===43){
      fin(-.971,w+.965,3.079,.547,1.838,0x797a7a,.741)
      m.box(-1.544,3.542,.143,.534,7.192,.461,0x858689,STEEL)
      m.box(w+1.541,3.542,.143,.534,7.192,.461,0x858689,STEEL)
    }
    return
  }
  if(n===3&&(i===15||i===16)){
    lights(0,w,y,top-.113,1.322,bronze,[y+1.127])
    for(let j=0;j<=Math.round(w/1.31);j++){
      const x=w*j/Math.round(w/1.31)
      m.box(x,y+1.917,.19,.139,3.83,.577,0xd2d0c9,STEEL)
    }
    cap(top)
    return
  }
  if(n===1&&i===26){
    band(4.29,w,y,top,oldBrick)
    return
  }
  if(n===1&&(i===15||i===28||i===37)){
    const slots=i===15?5:i===37?4:3
    const pitch=w/slots
    for(let j=0;j<slots;j++){
      const x=j*pitch
      band(x,x+.571,0,top,oldBrick)
      band(x+.571,x+pitch,0,.782,oldBrick)
      lights(x+.571,x+pitch,.782,3.142,1.226,steel,[1.322,2.449],44)
      band(x+.571,x+pitch,3.142,top,oldBrick)
    }
    cap(top)
    return
  }
  officeWing(f,n)
  if(e.x<87&&e.z>19&&n<3)cap(top,bronze,.461)
}

function hallRoof(m:Batch,near:boolean){
  const main=healthOutline('BMH')
  const second=healthOutline('BMH',2),third=healthOutline('BMH',3)
  const roof=0x969189
  // Step the roof down twice, leaving both the central atrium and the
  // five return stairwells open to the floor above.
  const canopy:Ring=[...main.slice(25,42),[85.21,63.362],[48.66,64.22],[48.42,54.818],[42.65,54.991]]
  m.slab(canopy,link-.063,roof,ROOF)
  m.slab([[89.01,22.47],...second.slice(14,35),[94.37,52.25],[95.11,51.4],[90.81,47.46],[102.419,35.756]],hallHeights[3]-.07,roof,ROOF)
  m.slab(third,hallHeights[4],0xa29e95,ROOF)
  // Dark pyramid above the round service elevator.
  const x=66.4,z=51.27
  m.post(x,7.227,z,.439,2.269,bronze,12,2.269,STEEL)
  m.post(x,7.661,z,1.93,2.274,0x2e3336,12,.455,GLASS)
  m.post(x,9.58,z,.18,.471,0x4e5454,12,.471,STEEL)
  if(near)for(let i=0;i<12;i++){
    const a=i*pi/6
    m.tube([x+2.272*Math.cos(a),7.65,z+2.272*Math.sin(a)],[x+.457*Math.cos(a),9.59,z+.457*Math.sin(a)],.035,.027,black,6,STEEL)
  }
  m.frame(0,0,0,officeYaw,()=>{
    for(const [x,z,w,d] of [[106,-40.577,3.681,5.41],[86.472,-47.867,2.48,4.08],[107.11,-58.69,6.781,3.26]]){
      m.box(x,11.846,z,w,1.33,d,0x92897c,ribbed)
      m.box(x,12.513,z,w+.178,.137,d+.181,0xc8c4bf,STEEL)
    }
  })
  for(const [x,z,y] of [[45.221,75.67,link],[46.231,64.991,link],[73.892,55.397,hallHeights[3]]]){
    m.box(x,y+.872,z,4.025,1.853,4.27,oldBrick,BRICK,hallmanYaw)
    m.box(x,y+1.856,z,4.25,.18,4.485,bronze,STEEL,hallmanYaw)
    m.box(x,y+1.978,z,4.198,.129,4.272,0xa7a6a4,ROOF,hallmanYaw)
  }
}

function south(f:Face,i:number){
  const {w,m,band,cap,lights,near,fin}=f
  if(i===22||i===0)return
  band(0,w,-4.37,0,foundation,STONE)
  if(i===1||i===3||i===11||i===12||i===19){
    const b=i===1?0:.835
    band(0,.747,0,4.141,oldBrick)
    band(w-.823,w,0,4.141,oldBrick)
    band(.747,w-.823,0,b,oldBrick)
    lights(.747,w-.823,b,3.035,1.519,steel,[1.31,2.661],44)
    band(.747,w-.823,3.035,4.141,oldBrick)
    if(near)for(let j=3.218;j<w-.91;j+=4.827){
      m.box(j,1.883,.015,.43,2.424,.246,oldBrick,BRICK)
    }
    fin(.696,w-.756,3.261,.153,.644,bronze,.11)
  }else band(0,w,0,4.141,oldBrick)
  fin(-.066,w+.066,4.093,.196,.441,white)
  cap(4.273,bronze,.487)
}

function southRoof(m:Batch){
  m.slab(healthOutline('LHI'),4.263,0x999489,ROOF)
  m.frame(-13.23,4.245,60.573,hallmanYaw,()=>{
    m.box(0,1.632,0,6.739,3.264,7.366,oldBrick,BRICK)
    m.box(0,3.299,0,7.021,.231,7.662,bronze,STEEL)
    m.box(0,3.437,0,6.874,.138,7.59,0xaba59f,ROOF)
    m.box(.276,1.561,-3.716,4.253,2.096,.184,0x5b5451,ribbed)
  })
}

export function healthSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l
  m.frame(healthOrigin[0],b.base,healthOrigin[1],healthYaw,()=>{
    const levels=b.ref==='BMH'?3:1
    for(let n=1;n<=levels;n++)for(const [i,e] of edgeFrame(healthOutline(b.ref,n)).entries()){
      const source=n===1?l.edges[i]:undefined
      const body=m.indices.length,panes=g.indices.length
      m.frame(e.a[0],0,e.a[1],e.yaw,()=>{
        const f=facade(m,g,near,e)
        if(b.ref==='HLTH'){
          if(source?.common){
            const high=i===18?3.684:i===14?link:3.527
            const [u,v]=source.common
            for(const [a,b] of strips(source))f.band(a,b,-1.422,high,white,PLASTER)
            f.band(u,v,i===18?3.245:2.839,high,white,PLASTER)
            f.fin(u-.038,v+.038,i===18?3.245:2.839,.085,.261,frame)
          }else expansion(f,i)
        }else if(b.ref==='LHI')south(f,i)
        else hall(f,e,i,n,gfx)
      })
      const d=source?.door
      const opening=d?{...d,y:b.base+(d.rise||0)}:source?.link
      if(opening){
        aperture(m,body,opening)
        aperture(g,panes,opening)
      }
    }
    if(b.ref==='HLTH')expTop(m,g,near)
    else if(b.ref==='LHI')southRoof(m)
    else hallRoof(m,near)
  })
}
