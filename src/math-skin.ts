import {aperture} from './aperture.ts'
import {pi,ivory,ink,half} from './furniture.ts'
import {boxRing,local,type Pt} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {edgeFrame,type Edge,type Layout} from './layout.ts'
import {mathEnd,mathStairs,mathWorld,mathLocal,mcHeights,mcOrigin,mcYaw} from './math-plan.ts'
import {Batch,GLASS,STEEL,STONE,ROOF,LIGHT,PAINT,BRICK,tint} from './mesh.ts'
import type {Physics} from './physics.ts'

const form=67,concrete=0xb6afa1,pillar=0xbeb9ab,bronze=0x49433d
const glazing=0x6f8185
const depth=13.939,weather=0xa59d8d
const columns:Pt[]=[]
for(const s of [-1,1])for(let i=0;i<7;i++)columns.push([s<0?-29.258:29.039,-24.874+6.146*i])
const raises=[
  [-35.625,-28.3,15.195,22.108,25.709],
  [-37.312,-31.932,22.397,26.464,23.726],
  [25.095,35.656,-33.754,-27.691,25.637],
  [-30.211,-21.711,-38.013,-32.853,23.866],
  [21.468,29.308,22.729,27.483,23.712]
]
const decks=[[-30.543,-24.959,-28.19,15.258],[24.691,30.046,-27.329,17.774]]
function frames(m:Batch,g:Batch,e:Edge,i:number,y:number,h:number,floor:number,near:boolean){
  const w=e.length,tall=floor>4
  const front=i===1||i===29||i===54||i===4
  const closed=i!==12&&i!==38&&!front||i===54&&floor<3||i===1&&floor===4
  const low=!tall&&!front,opening=e.door&&floor===1
  const ledge=floor===2&&i===1
  const wall=closed||tall?concrete:low?0xa79683:0xbaafa0
  const kind=closed||tall?form:low?BRICK:STONE
  const panel=(x:number,v:number,a:number,d:number,b=.071)=>{
    m.box(x,v,b*.1,a,d,b*2,wall,kind)
  }
  if(closed||w<2.579){
    panel(0,y+h*.5,w+.023,h+.014,tall?.14:.106)
    if(near&&w>.375&&i!==54)m.face(0,y+.021,.162,w,.015,0x6e6963,STEEL)
    return
  }
  const start=-w/2
  const margin=tall?1.824:low?.104:front?.617:.691
  const available=w-margin*2
  const sill=ledge?1.851:tall?.927:floor===1?.642:.846
  const lintel=tall?2.683:ledge?3.198:floor===3&&i===1?2.536:2.743
  const n=Math.max(1,Math.round(available/(tall?1.545:low?1.529:1.478)))
  const pane=available/n
  if(available<=1.39){panel(0,y+h*.5,w+.011,h);return}
  panel(0,y+sill*.5,w+.022,sill,tall?.148:.156)
  panel(0,y+(h+lintel)*.5,w+.02,h-lintel,tall?.148:.121)
  for(const s of [-1,1])panel(s*(w-margin)*.5,y+(sill+lintel)/2,margin+.012,lintel-sill+.017,.149)
  const a=y+sill,b=y+lintel,L=b-a
  for(let k=0;k<n;k++){
    const x=start+margin+(k+.5)*pane
    const u=(19*floor+23*i+k)*1.613
    const bright=tall&&((k*13+i*17+floor)%11)<8
    const c=bright?0xdcded9:glazing
    m.face(x,(a+b)/2,-.013,pane+.002,L,c,bright?68:GLASS,0,[u,.26,u+1.61,3.624])
    if(!near)continue
    const [cx,cy,cz]=m.world(x,(a+b)/2,-.015)
    g.face(cx,cy,cz,pane,L,0x89abaf,0,e.yaw)
    if(bright&&k%4===1)m.box(x,b-.172,-.092,pane-.059,.343,.027,0xd2d2c7,68)
    const left=x-pane*.5
    m.box(left,(a+b)/2,.027,.069,L,.151,bronze,STEEL)
    if(tall){
      m.box(left,(a+b)/2,.162,.186,L+.059,.496,0xc3c0b8,form)
      m.box(left-.119,(a+b)/2,.064,.035,L,.211,0x777a78,STEEL)
    }else if(!front&&k%4===0)m.box(left,(a+b)/2,.048,.248,L,.391,wall,kind)
    if(low)m.box(x,b-.316,.04,pane,.051,.083,bronze,STEEL)
  }
  const louvre=tall?.502:.351
  for(const cut of [a,b])m.box(0,cut,louvre*.23,available+.179,.065,louvre,bronze,STEEL)
  if(!near)return
  m.box(0,y+.014,.149,w,.024,.039,0x948f85,STEEL)
  if(i===1&&floor===3){
    m.box(0,y+3.046,.861,w+.058,1.013,1.518,weather,form)
    m.box(0,y+2.585,1.606,w,.086,.054,0x645b52,STEEL)
  }
  if(i===1&&floor===4){
    m.box(0,y+1.572,.647,w,3.244,1.723,weather,form)
  }
  if(ledge){
    m.box(0,y+.874,.726,w+.147,1.717,1.559,pillar,form)
    m.box(0,y+1.776,.768,w+.168,.103,1.612,0xc1bbae,form)
    m.box(0,y-.065,.774,w+.13,.076,1.49,0x6b6255,form)
  }
  if(opening)m.box(0,y+3.23,.14,w,.337,.074,0x918a7c,form)
}
function roof(m:Batch,l:Layout,near:boolean){
  const outer=l.b.survey!.map(p=>mathLocal(...p))
  const h=21.407
  const court=boxRing(-1.568,6.89,17.643,17.643,0)
  m.slab(outer,h,0x7d7972,ROOF,[court])
  for(const e of edgeFrame(outer))m.box(e.x,h+.153,e.z,e.length+.137,.317,.178,0x989389,form,e.yaw)
  for(const [left,right,a,b,v] of raises){
    const x=(left+right)/2,z=(a+b)/2,w=right-left,d=b-a
    m.box(x,(v+h)/2,z,w,v-h+.083,d,concrete,form)
    m.box(x,v,z,w+.066,.082,d+.039,0xdedbd0,STEEL)
    m.horizontal(x,v+.052,z,w-.236,d-.249,0x7a7772,ROOF)
  }
  for(const x of [-19.83,16.703])for(const z of [-22.594,13.14]){
    m.box(x,23.491,z,12.451,4.188,12.459,concrete,form)
    m.box(x,25.567,z,12.623,.219,12.658,0xd1cfc6,STEEL)
    m.horizontal(x,25.693,z,12.085,12.122,0x777675,ROOF)
    if(!near)continue
    for(let j=0;j<2;j++){
      m.post(x+2.873-j*2.091,25.621,z-3.711,.449,.26,0x504e49,12)
      m.post(x+2.873-j*2.091,26.061,z-3.711,.046,.364,0xbbb9b4,12)
    }
  }
  if(!near)return
  for(let i=0;i<6;i++){
    const x=(i-2.5)*6.053-1.684
    m.box(x,21.693,33.132,6.051,.572,3.327,0xdedcd9,STEEL)
    m.box(x,22.098,33.132,5.952,.367,3.238,0x536371,GLASS)
  }
  for(let j=0;j<5;j++){
    const x=5.778+j*2.363
    m.box(x,22.786,-35.412,2.154,2.792,6.269,0xc5bfb0,STEEL)
    for(let k=0;k<3;k++){
      m.post(x,24.132,-37.404+k*2,.245,.761,0x575451,12)
      m.post(x,24.374,-37.404+k*2,.094,.582,0x99958d,12)
    }
  }
  m.box(-1.555,h+.647,-22.541,12.562,1.344,12.441,concrete,form)
  m.box(-1.555,h+1.749,-22.541,11.491,.89,11.367,0xd7d6d0,STEEL)
}

function approach(m:Batch,near:boolean){
  for(const [x,z] of columns){
    m.box(x,6.293,z,.773,15.1,.904,pillar,form)
    m.box(x,13.105,z,1.093,1.641,.982,pillar,form)
    if(!near)continue
    for(const y of [4.241,9.463,11.266])m.box(x,y,z,.778,.017,.909,0x605f55)
    m.box(x+(x>0?-2.283:2.283),13.656,z,4.917,.573,.576,weather,form)
  }
  for(const [a,b,c,d] of decks)m.box((a+b)/2,13.915,(c+d)/2,b-a,.273,d-c,pillar,form)
  if(near)for(let j=0;j<24;j++){
    const x=(j-11.5)*1.828
    m.box(x,13.213,45.372,.194,1.173,1.37,pillar,form)
    m.box(x,13.191,46.076,.149,.321,.046,0x76716a,STEEL)
  }
  if(near)m.box(0,12.181,45.618,42.63,3.422,1.629,weather,form)
  const s=mathStairs,start=s.base-2,rise=mcHeights[2]+.025-start,top=rise+start
  m.box(s.x-s.top*.5,top-.164,s.z,s.top+.024,.329,s.span,pillar,form)
  for(let i=0;i<s.steps;i++){
    const x=mathEnd+s.run*(i+.5)/s.steps,h=start+rise*(i+1)/s.steps
    m.box(x,h-.158,s.z,s.run/s.steps+.016,.318,s.span,0xb4aea8,STONE)
    if(near)m.box(x-.117,h-.006,s.z,.051,.013,s.span-.031,0x675f56,STEEL)
  }
  for(const d of [-1,1]){
    const z=s.z+d*(s.span/2-.076)
    m.frame(mathEnd,start,z,0,()=>{
      const c=0x80644b
      const low=-.325,high=.713,wide=.117
      for(const side of [-wide,wide]){
        const x0=side<0?s.run:0,x1=s.run-x0
        const h0=rise*x0/s.run,h1=rise-h0
        m.quad([x0,h0+low,side],[x1,h1+low,side],[x1,h1+high,side],[x0,h0+high,side],c,form)
      }
      m.quad([0,high,wide],[s.run,rise+high,wide],[s.run,rise+high,-wide],[0,high,-wide],c,form)
      m.box(s.run+s.top*.5,rise+.179,0,s.top,high-low,.244,c,form)
      m.box(0,.127,0,.171,1.182,.224,c,form)
      if(near){
        for(let i=0;i<=6;i++)m.post(s.run*i/6,rise*i/6+.677,0,.353,.028,bronze,7)
        m.tube([-.193,.975,0],[s.run,rise+1.041,0],.041,.041,bronze,8,STEEL)
        m.tube([s.run,rise+1.041,0],[s.run+s.top,rise+1.041,0],.041,.041,bronze,8,STEEL)
        m.post(s.run+s.top/2,rise+.677,0,.353,.028,bronze,7)
      }
    })
  }
  if(near){
    m.quad([mathEnd,start-.21,s.z-s.span/2],[s.x-s.top,top-.21,s.z-s.span/2],[s.x-s.top,top-.21,s.z+s.span/2],[mathEnd,start-.21,s.z+s.span/2],concrete,STONE)
    for(const z of [s.z-2.776,s.z+2.776])m.box(-26.587,1.312,z,.484,3.937,.497,pillar,form)
  }
}

export function mathSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const base=l.b.base
  m.frame(mcOrigin[0],base,mcOrigin[1],mcYaw,()=>{
    approach(m,near)
    roof(m,l,near)
  })
  for(const [j,edges] of [l.edges,edgeFrame(l.b.survey!)].entries()){
    for(const [i,e] of edges.entries()){
      const start=m.indices.length,clear=g.indices.length
      m.frame(e.x,base,e.z,e.yaw,()=>{
        if(!j)m.face(0,-2.044,0,e.length+.015,4.122,weather,STONE)
        for(let n=j?5:1;n<=(j?6:4);n++)frames(m,g,e,i,mcHeights[n],mcHeights[n+1]-mcHeights[n],n,near)
      })
      for(const p of [e.door?{...e.door,y:base}:undefined,e.link])if(p){
        aperture(m,start,p,1.039)
        aperture(g,clear,p,.188)
        if(!near)continue
        if(p===e.link&&e.link?.level===3)continue
        m.frame(p.x,p.y,p.z,p.yaw,()=>{
          gfx.poster.sign(m,'MC',p.w*.5+.371,1.874,.276,.484,.789,0,0x212022,ivory)
          m.box(p.w*.5+.371,1.874,.212,.509,.819,.096,ink)
          m.box(0,2.921,.145,p.w+.316,.204,.557,0x3a3836,STEEL)
          m.box(0,2.857,.349,p.w-.167,.084,.051,0xffefce,LIGHT)
        })
      }
    }
  }
}
export function mathEntrance(phy:Physics){
  for(const [x,z] of columns)phy.outdoor.box(...mathWorld(x,z),.773,.904,mcYaw,1.09,14.512)
  const s=mathStairs
  for(const d of [-1,1]){
    const z=s.z+d*(s.span/2-.076)
    phy.outdoor.line(mathWorld(mathEnd,z),mathWorld(s.x,z),.12,s.base-.49,6.479)
  }
  phy.headers.line(mathWorld(s.x,s.z-1.55),mathWorld(s.x,s.z+1.55),.141,8.128,8.988)
}
