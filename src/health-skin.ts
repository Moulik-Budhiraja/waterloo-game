import {clerestoryEdge,insetCourt,matthewsSkylight,oldRoofs,hallmanSouthRoof} from './health-roof.ts'
import {aperture} from './aperture.ts'
import {ink,ivory,pi,silver} from './furniture.ts'
import {local,type Pt,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {edgeFrame,strips,type Layout,type Edge} from './layout.ts'
import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,STEEL,STONE,WOOD} from './mesh.ts'
import {matthewsGreen,matthewsHeader} from './health-green.ts'
import {expHeights,foyer,hallHeights,healthOrigin,healthOutline,healthYaw,vestibule,walkway} from './health-plan.ts'

const brick=0xa35941,oldBrick=0x905343,white=0xe5e4de,frame=0xb4b9ba
const steel=0x657077,panel=0x696c73,black=0x242b30,bronze=0x413b39
const ribbed=63,glass=64,foundation=0x9d978e
// The roof returns sit above the suspended ceilings. The upper parapet
// and the lower atrium parapet are seen together across the court.
const expRoof=20.226,gallery=10.412,link=hallHeights[2]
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
  function lights(l:number,r:number,b:number,t:number,pitch=1.521,trim=frame,bars:number[]=[],kind=glass,
      positions?:number[]){
    if(r-l<.04||t-b<.04)return
    const x=(l+r)/2,y=(b+t)/2,count=Math.max(1,Math.round((r-l)/pitch))
    if(!near){
      m.face(x,y,.007,r-l,t-b,0x73878e,GLASS)
      return
    }
    g.face(...m.world(x,y,-.021),r-l,t-b,0x88a7ad,kind,healthYaw+yaw)
    const posts=positions||Array.from({length:count+1},(_,j)=>l+(r-l)*j/count)
    for(const u of posts)m.box(u,y,-.028,u===l||u===r?.075:.051,t-b,.165,trim,STEEL)
    for(const k of [b,...bars,t])if(k>=b&&k<=t)fin(l,r,k,.06,.154,positions?frame:trim,-.027)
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
export type HealthFace=Face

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
  if(i===15){
    // The sill steps up at the end of the return. Both spandrels hide
    // a slab edge. The study gallery has full-height glass in between.
    const low=2.534,bar=0x31383e
    band(0,low,-2.082,.061,foundation,STONE)
    band(low,w,-2.082,.612,0xbcb9b2,STONE)
    lights(0,low,.061,2.646,1.267,bar)
    lights(low,w,.612,2.646,1.284,bar)
    screens(0,w,2.646,3.573,1.288,0x6a7482)
    lights(0,w,3.573,5.983,1.281,bar,[5.051])
    screens(0,w,5.983,8.445,1.288,0x8c939b)
    for(const y of [2.646,3.572,5.983])fin(0,w,y,.061,.279,white)
    for(const y of [1.463,4.963])fin(0,w,y,.103,.037,0xcbd9d8,-.021)
    cap(8.445,frame)
    return
  }
  if(i===16){
    // The court door is bracketed by closely paired mullions; equal
    // division would put two verticals through this opening.
    const edge=38.053-19.024
    const posts=[38.053,36.901,36.319,34.731,33.122,32.499,30.938,29.372,28.801,
      27.222,25.613,24.049,23.289,21.832,20.389,19.024].map(z=>38.053-z)
    base(foyer+.025)
    lights(0,edge,foyer+.025,9.419,1.47,0x323b40,[3.659,5.455,6.453],glass,posts)
    band(edge,w,foyer+.025,5.454,oldBrick)
    lights(edge,w,5.454,9.419,1.522,0x444a4c,[6.453])
    fin(0,edge,2.015,.136,.042,0xcbd7d7,-.019)
    fin(0,edge,.604,.076,.356,0xb8b9b4)
    for(const y of [3.659,5.455,6.453,9.422])fin(0,y<5?edge:w,y,.063,.242,frame)
    screens(0,w,9.419,gallery,1.495,0x858b90)
    cap(gallery,frame)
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
        const start=39.04-32.57
        band(0,start,gallery,expRoof)
        lights(start,w,gallery,13.51,1.483,steel)
        screens(start,w,13.51,14.81,1.483,0x89929a)
        lights(start,w,14.81,17.689,1.483,steel,[15.301])
        screens(start,w,17.689,expRoof,1.483,0x818993)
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
      band(0,e.length,y,8.445,oldBrick)
      cap(8.445)
    })
  }
  m.slab([[20.81,39.04],[20.81,53.69],[39.65,53.69],...lower.slice(8,11),[32.01,0],[32.727,0],[32.727,39.04]],9.853,0xb7b5ab,ROOF)
  m.box(39.636,9.407,45.873,.184,2.02,15.695,0x545658,ribbed)
  m.slab([[39.65,53.69],...lower.slice(4,9)],8.439,0x91928e,ROOF)
  m.box(32.621,(gallery+expHeights[3])*.5,19.52,.203,gallery-expHeights[3],39.04,white,PLASTER)
  m.slab([[20.81,53.5],[20.81,57.99],[32.24,57.79],[32.24,58.24],[38.89,58.24],[38.89,53.5]],3.794,0x858381,ROOF)
  m.horizontal(41.54,3.672,10.169,3.78,2.302,0x918c85,ROOF)
  const gravel=19.778
  m.slab(upper,gravel,0xbcb9ad,ROOF)
  // At the south end the white fascia returns past both wall lines.
  m.box(26.998,20.134,39.768,12.607,.274,1.484,frame,STEEL)
  m.box(26.998,19.849,40.447,12.612,.451,.122,white,STEEL)
  m.box(30.508,10.304,54.263,19.575,.241,1.29,frame,STEEL)
  m.box(30.508,10.077,54.871,19.581,.461,.124,white,STEEL)
  m.box(32.985,14.94,18.872,1.231,.266,35.594,panel,STEEL)
  m.box(41.549,5.376,10.183,3.855,3.409,2.331,frame,ribbed)
  m.box(41.549,7.116,10.183,3.953,.097,2.417,white,STEEL)
  m.box(16.785,gravel+.242,25.492,7.026,.529,4.242,0x7f8587,STEEL)
  for(const x of [14.331,16.785,19.239]){
    m.box(x,gravel+1.062,25.41,1.879,1.429,3.552,0xe1e1df,STEEL)
    for(const z of [24.448,26.167]){
      m.post(x,gravel+1.762,z,.213,.701,silver,12,.692,STEEL)
      m.post(x,gravel+1.956,z,.066,.61,ink,12,.61,STEEL)
      if(near)for(let i=0;i<7;i++)m.box(x,gravel+1.992,z,1.168,.027,.032,steel,STEEL,i*pi/7)
    }
  }
  m.box(23.117,gravel+.851,19.903,2.085,1.753,1.897,silver,STEEL)
  m.box(23.117,gravel+1.751,19.903,2.218,.181,2.083,steel,STEEL)
  m.box(23.117,gravel+.965,20.86,1.834,1.249,.146,ink,ribbed)
  for(const z of [36.269,36.683,37.097])m.box(6.443,gravel+.354,z,1.39,.715,.194,frame,STEEL)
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
  if(n===1&&i===19){
    lights(0,w,0,2.626,.821,frame,[2.046])
    f.screens(0,w,2.626,3.563,1.279,0x6a7482)
    fin(0,w,2.62,.078,.261,white)
    band(0,w,3.563,top,oldBrick)
    return
  }
  if(n===1&&i===18){
    const surround=0xa49c89
    let start=0
    // Three stone surrounds, each with a row of individually divided
    // lights. The end bay has eight lights, two of them narrower.
    for(let bay=0;bay<3;bay++){
      const edge=w-6.13*(3-bay)+.021,end=edge+5.512
      const left=edge+.42,right=end-.423
      band(start,edge,0,3.028,oldBrick)
      band(edge,end,0,.856,surround,STONE)
      band(edge,end,2.077,3.028,surround,STONE)
      band(edge,left,.856,2.077,surround,STONE)
      band(right,end,.856,2.077,surround,STONE)
      lights(left,right,.856,2.077,.596,0x807e69,[],44)
      if(f.near){
        fin(left,right,.839,.042,.238,bronze)
        for(let j=0;j<6;j++)fin(edge+j*(end-edge)/6,edge+.013+j*(end-edge)/6,.433,.85,.244,bronze)
        m.box((left+right)/2,1.408,-.299,right-left,1.415,.038,0x384445,GLASS)
      }
      start=end
    }
    band(start,w,0,3.028,oldBrick)
    band(0,w,3.028,top,oldBrick)
    return
  }
  if(n===2&&i===19){
    const count=17,pitch=w/count
    band(0,w,y,4.397,oldBrick)
    band(0,w,5.482,top,oldBrick)
    let start=0
    for(let j=0;j<count;j++){
      const x=(j+.408)*pitch
      band(start,x-.462,4.397,5.482,oldBrick)
      lights(x-.462,x+.462,4.397,5.482,1.412,bronze,[],44)
      fin(x-.493,x+.493,4.383,.065,.389,bronze)
      start=x+.462
    }
    band(start,w,4.397,5.482,oldBrick)
    cap(top,bronze,.384)
    return
  }
  if(e.z<19.25&&e.x<87.298)return northWing(f,e,n,gfx)
  if(matthewsGreen(f,n,i))return
  if(e.x<93&&e.x>85.14&&e.z<22.6){
    lights(0,w,y,top-.328,1.226,bronze,[y+2.611],44)
    fin(0,w,top-.179,.379,.395,0x65666a)
    return
  }
  if(n===3&&(i===15||i===16))return
  if(n===1&&(i===27||i===28)){
    const edge=i===27?w:10.201
    band(0,edge,0,.924,oldBrick)
    fin(0,edge,.938,.084,.352,foundation)
    if(i===28){
      band(edge,w,0,top,oldBrick)
      fin(edge,w,top,.082,.419,bronze)
    }
    return
  }
  if(n===1&&i===26){
    band(4.29,w,y,top,oldBrick)
    return
  }
  if(n===1&&i===15){
    const slots=5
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

function hallRoof(m:Batch,g:Batch,near:boolean){
  matthewsHeader(m,near)
  const main=healthOutline('BMH')
  const second=healthOutline('BMH',2),third=clerestoryEdge()
  const roof=0x969189
  // Step the roof down twice, leaving both the central atrium and the
  // five return stairwells open to the floor above.
  const canopy:Ring=[...main.slice(25,43),[48.66,64.22],[48.42,54.818],[42.65,54.991]]
  m.slab(insetCourt(canopy,3),3.324,roof,ROOF)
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
  oldRoofs(m,near)
  matthewsSkylight(m,g,near)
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
        const head=d?.height===undefined?undefined:d.height+.114
        aperture(m,body,opening,Infinity,head)
        aperture(g,panes,opening,Infinity,head)
      }
    }
    if(b.ref==='HLTH')expTop(m,g,near)
    else if(b.ref==='LHI')hallmanSouthRoof(m)
    else hallRoof(m,g,near)
  })
}
