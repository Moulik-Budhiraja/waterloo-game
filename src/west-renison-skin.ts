import {BRICK,GLASS,LIGHT,STEEL,STONE,type Batch} from './mesh.ts'
import type {Skin} from './park-club-kit.ts'
import {band,cap,doors,elevation,flat,ribbon} from './west-facade.ts'
import {cream,iron,pi,trim} from './west-shell.ts'
import {renRoofs,wingForEdge,renDoors,renWorld,renOrigin,renYaw,renBase,atriumY,renY,northGate} from './west-renison-plan.ts'
import {limestone,sandstone,alabaster,celadon,facing,towerMark} from './west-renison-stone.ts'
import {renRoof} from './west-renison-roof.ts'

type Row=Parameters<typeof cap>[0]
const champagne=0xc7baa1,silver=0xb5bdc2,glass=0xa1c4bf,brick=0x90614b,white=0xe9e9df
const [bottom,main,second,third]=renY
const strip=ribbon({colour:limestone,sill:1.385,head:2.204,pitch:3.838,jamb:.106,
  frame:silver,glass:0x8aaca7,offset:1.337})
const classroom=ribbon({colour:limestone,sill:.842,head:2.681,pitch:3.944,jamb:1.216,frame:white,
  glass,offset:.513,panes:3,kind:BRICK})
const bay=ribbon({colour:champagne,sill:.947,head:2.322,pitch:3.375,jamb:1.693,frame:alabaster,
  glass:0xc3c3b4,offset:.45})
const privateRoom=ribbon({colour:brick,solid:true,sill:.947,head:2.447,pitch:3.072,jamb:1.237,
  glass:0x555f65,panes:2,offset:.485,frame:trim})
const transparent=ribbon({colour:trim,sill:.078,head:3.261,pitch:1.427,jamb:.066,
  frame:white,glass,offset:2.351,panes:1})
const atrium=ribbon({colour:silver,sill:.014,head:5.288,pitch:1.381,jamb:.057,
  frame:alabaster,glass:0x507375,offset:3.195,panes:1})

function academic(s:Row,lo:number,hi:number,y:number){
  const {m,near}=s
  const colour=lo===bottom?limestone:alabaster
  band(s,lo,hi,colour,STONE,(s,x,w,a,b)=>{
    const n=Math.max(1,Math.round(w/4.278)),pitch=w/n
    const margin=pitch>3.426?.442:.174
    const pane=ribbon({colour,sill:.638,head:b-a-.353,pitch:pitch+.014,jamb:margin*2,
      frame:alabaster,glass,panes:2,offset:.728})
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*pitch
      if(w<1.023){flat(m,u,pitch,a,b,colour,STONE);continue}
      pane(s,u,pitch,a,b)
      m.face(u,a+.299,.117,pitch-margin*2,.642,celadon,GLASS)
      m.face(u,b-.187,.117,pitch-margin*2,.386,celadon,GLASS)
      if(!near)continue
      for(const side of [-1,1])m.box(u+(pitch/2-margin)*side,(a+b)/2,.113,.058,b-a,.085,silver,STEEL)
      m.face(u,a+.437,.1175,pitch-margin*2,.043,alabaster)
      m.face(u,b-.294,.118,pitch-margin*2,.047,silver)
    }
  })
  if(hi<y-.1)cap(s,hi,alabaster,.113)
}

function landmark(s:Row,i:number){
  const y=renRoofs.tower
  if(i===77){
    band(s,2,y,sandstone,BRICK)
    cap(s,y,limestone,.061)
    return
  }
  // Narrow green corner glazing turns around the limestone tower.
  const {edge,m,glass:g}=s,w=edge.length
  band(s,2,main,limestone)
  band(s,main,y,limestone,BRICK,(_,x,width,a,b)=>{
    flat(m,x-width*.5+.321,.642,a,b,limestone)
    flat(m,x+width*.5-.679,1.358,a,b,limestone)
    const span=w-2
    const u=x-.358
    for(let k=0;k<10;k++){
      const h=(b-a)/10-.044,v=a+(k+.5)*(b-a)/10
      if(k===0||k===3||k===6||k===9){
        m.box(u,v,.026,span,h,.061,celadon,GLASS)
      }else g.face(...m.world(u,v,.026),span,h,glass,0,edge.yaw)
      m.box(u,v+h/2,.058,span,.054,.139,silver,STEEL)
    }
    for(const side of [-1,0,1])m.box(u+span*.5*side,(a+b)*.5,.084,.072,b-a,.114,white,STEEL)
  })
  cap(s,y)
}

function libraryFront(s:Row){
  // The corner facing the loop has a full-height glazed reading bay,
  // a cream sign pier and a second window over an exposed limestone base.
  const {m,glass:g,edge}=s
  const half=edge.length*.5
  for(const [x,w,high] of [[-half+1.829,3.658,1],[half-1.541,3.082,0]]){
    const y=high?5.993:8.758
    flat(m,x,w,2,y,limestone)
    const span=w-.039
    for(let j=0;j<6;j++){
      const lo=y+j*(14.739-y)/6,h=(14.739-y)/6
      if(j===5||j===2)m.box(x,lo+h*.5,.063,span,h,.046,celadon,GLASS)
      else g.face(...m.world(x,lo+h*.5,.041),span,h,glass,0,edge.yaw)
      m.box(x,lo,.087,w,.066,.123,silver,STEEL)
    }
    for(let j=-1;j<=1;j++)m.box(x+j*span/2,(14.739+y)*.5,.073,.068,14.739-y,.141,alabaster,STEEL)
  }
  flat(m,.284,edge.length-6.704,2,9.692,limestone)
  flat(m,.284,edge.length-6.704,9.692,14.789,alabaster,STONE)
  flat(m,0,edge.length,14.728,renRoofs.library,alabaster,STONE)
}

function elc(s:Row,i:number){
  const h=renRoofs.institute
  if(i===80){
    const y=renRoofs.atrium
    band(s,.742,atriumY,champagne,STONE)
    band(s,atriumY,atriumY+2.742,silver,STEEL,atrium)
    band(s,atriumY+2.742,9.775,silver,STEEL,ribbon({colour:silver,sill:.025,head:2.3,pitch:1.022,jamb:.062,
      frame:alabaster,glass:0x527373,offset:.799,panes:1}))
    band(s,9.775,y,trim,STEEL,atrium)
    cap(s,y,silver,.723)
    return
  }
  if(i===79){
    band(s,.742,atriumY+.521,limestone)
    band(s,atriumY+.521,9.775,silver,STEEL,atrium)
    band(s,9.775,renRoofs.atrium,silver,STEEL,atrium)
    cap(s,renRoofs.atrium,silver,.654)
    return
  }
  if(i===78){
    band(s,.742,main,limestone)
    band(s,main,9.891,silver,STEEL,transparent)
    band(s,9.891,renRoofs.atrium,trim,STEEL,atrium)
    cap(s,renRoofs.atrium,silver,.674)
    return
  }
  if(i===6){
    band(s,1.176,5.741,limestone)
    band(s,5.741,10.101,silver,STEEL,atrium)
    band(s,10.101,renRoofs.atrium,silver,STEEL,atrium)
    cap(s,renRoofs.atrium,silver,.616)
    return
  }
  const end=[0,2,81,82,84].includes(i)
  band(s,.384,bottom,limestone)
  for(const [a,b] of [[bottom,main],[main,second],[second,h]]){
    const blank=(i===81||i===82)&&a===bottom||s.edge.length<3.431||i===0
    band(s,a,b,limestone,BRICK,blank?undefined:end?strip:classroom)
    if(a===second&&b-a>5.224)cap(s,13.192,limestone,.28)
  }
  cap(s,h,silver,.151)
}

function oldCampus(s:Row,i:number){
  const {m,edge}=s,w=wingForEdge[i]
  const y=w==='luxton'?i===13?14.154:13.547:w==='dorm'?12.061:w==='east'?11.977:
    w==='south'?i>36&&i<40?15.485:15.129:w==='founders'?13.878:renRoofs[w]
  const dorm=['dorm','east','west','south'].includes(w)
  const lower=dorm||w==='luxton'||w==='annex'
  const end=dorm&&edge.length<17.024
  const stone=w==='luxton'||w==='link'||w==='founders'
  const colour=dorm?brick:stone?limestone:champagne
  band(s,.624,lower?bottom:main,colour,BRICK)
  if(lower)band(s,bottom,main,colour,BRICK,end?undefined:dorm?privateRoom:bay)
  const ends=[17,18,20,35,36,37,38,39,40,48,52,53,54,55,56]
  const pier=(a:number,b:number,top=false)=>{
    const open=w==='walk'||w==='extension'
    const style=w==='link'?bay:dorm?top?privateRoom:bay:w==='annex'?bay:classroom
    const grille=ends.includes(i)&&i!==35&&i!==40
    band(s,a,b,colour,BRICK,grille?undefined:open?transparent:style)
    if(s.near&&stone&&edge.length>3.5)m.box(0,b-.063,.096,edge.length,.101,.08,alabaster,STONE)
  }
  if(w==='kitchen'){
    band(s,main,y,limestone)
    if(i===22||i===23)for(const x of [-3,1])m.box(x,8.734,.114,2.145,.644,.163,iron,STEEL)
  }else if(w==='chapel'){
    band(s,main,second,alabaster,STONE)
    const light=i===28||i===30
    const opening=ribbon({colour:alabaster,sill:.715,head:5.877,pitch:10,jamb:Math.min(6.149,edge.length*.811),
      frame:iron,panes:2,glass:0xa1b6bb,offset:3.171,kind:STONE})
    if(i===30){
      // St. Bede’s has a narrow, recessed entrance in the diagonal
      // corner, with a three-light clerestory directly above the lintel.
      band(s,second,12.834,alabaster,STONE)
      band(s,12.834,y,alabaster,STONE,ribbon({colour:alabaster,sill:.319,head:2.647,pitch:2.914,
        jamb:1.099,frame:iron,panes:3,glass:0xacbec3,offset:2.229,kind:STONE}))
      for(const k of [-1,1]){
        m.box(k*1.139,13.307,.188,.449,7.552,.384,alabaster,STONE)
        m.box(k*.871,11.028,.093,.082,2.682,.243,0x90572d)
      }
      m.box(0,12.366,.118,1.726,.127,.127,iron)
      m.box(0,13.023,.118,1.736,.213,.118,iron)
    }else band(s,second,y,alabaster,STONE,light?opening:undefined)
    if(i!==30){
      const n=Math.max(1,Math.round(edge.length/1.177))
      for(let j=1;j<n;j++)m.box((j/n-.5)*edge.length,13.155,.117,.014,6.998,.012,champagne,STONE)
      for(let j=1;j<7;j++)m.box(0,9.736+.984*j,.117,edge.length,.013,.013,champagne,STONE)
    }
  }else if(y<second+.994)pier(main,y)
  else{
    pier(main,second)
    if(w==='link'){
      band(s,second,12.848,alabaster,STONE,ribbon({colour:alabaster,sill:.704,head:2.363,pitch:3.586,
        jamb:1.47,glass:0x90a09a,panes:2,offset:.242,frame:trim,kind:STONE}))
      const upper=ribbon({colour:alabaster,solid:true,sill:.872,head:2.466,pitch:3.586,jamb:1.47,
        glass:0x7e9098,panes:2,offset:.242,frame:trim,kind:STONE})
      band(s,12.848,y,alabaster,STONE,upper)
      if(i===34){
        const bays=Math.round(edge.length/6.266)
        for(let j=1;j<bays;j++){
          const x=(j/bays-.5)*edge.length
          m.box(x,12.816,.154,.923,8.14,.377,limestone,BRICK)
          if(s.near)m.frame(x,0,.346,0,()=>facing(m,.905,9.08,16.901,limestone,62+j))
        }
        m.box(0,9.186,.144,edge.length,.801,.358,limestone,BRICK)
        m.box(0,16.767,.146,edge.length,.487,.328,limestone,BRICK)
      }
      if(edge.length>10)for(const side of [-1,1])m.box(side*(edge.length/2-.323),11.521,.152,.659,10.854,.338,limestone,BRICK)
    }else pier(second,y,true)
  }
  cap(s,y,dorm?alabaster:trim,dorm?.194:.123)
}

// The projecting steel canopy and the stone pier are separate from the
// lower automatic door. Its lintel is also the first curtain wall transom.
function atriumPorch(m:Batch,near:boolean){
  const {x,z,w}=northGate
  const wing=-2.263,end=-40.516
  // The L-shaped canopy wraps the north wall and the return facing
  // the flagpole. Its stone pier sits just inside the curb at the corner.
  for(const [a,b,width,depth] of [[-6.156,-41.142,8.508,1.427],[ -2.911,-38.066,2.02,4.842]]){
    m.box(a,9.821,b,width,.564,depth,silver,STEEL)
    m.box(a,10.126,b,width+.031,.052,depth+.032,0x898f94,STEEL)
    m.box(a,9.528,b,width-.016,.038,depth-.018,0x777b7b,STEEL)
  }
  m.box(-6.764,14.22,-40.984,7.366,.758,.702,silver,STEEL)
  m.box(-3.466,14.217,-36.874,.756,.753,8.484,silver,STEEL)
  m.box(-3.842,9.472,-40.635,.683,8.791,.622,alabaster,STEEL)
  m.box(wing,7.278,end,1.061,4.634,1.062,limestone,BRICK)
  m.box(wing,9.532,end,1.166,.135,1.167,trim,STEEL)
  if(!near)return
  for(let k=0;k<4;k++)m.frame(wing,0,end,k*pi/2,()=>{
    m.frame(0,0,.521,0,()=>facing(m,1.072,5.026,9.468,limestone,23+k))
  })
  for(const side of [-1,1]){
    m.box(x+side*(w/2+.537),6.763,z-.123,.041,3.392,.062,alabaster)
    m.box(x+side*(w/2+.594),7.822,z-.142,1.056,.041,.058,alabaster)
  }
  for(let i=0;i<4;i++){
    m.box(-9.817+i*2.116,9.505,-41.368,.177,.021,.212,0xffecd7,LIGHT)
    m.box(-8.638+i*2.109,9.842,-41.857,.019,.494,.012,0x747777,STEEL)
    m.box(-8.611+i*1.726,14.241,-41.336,.015,.651,.01,0x6e7072,STEEL)
  }
}

export const renSkin:Skin=(m,g,l,gfx,near)=>{
  for(const [i,e] of l.edges.entries())elevation(m,g,l,e,near,s=>{
    const wing=wingForEdge[i],y=renRoofs[wing]
    if(wing==='institute'||wing==='atrium')elc(s,i)
    else if(wing==='tower')landmark(s,i)
    else if(wing==='library'||wing==='renison'){
      if(i===73)libraryFront(s)
      else{
        band(s,.645,bottom,limestone)
        academic(s,bottom,renBase,y)
        academic(s,renBase,second,y)
        if(wing==='library')academic(s,second,y,y)
        else{
          academic(s,second,third,y)
          academic(s,third,y,y)
        }
      }
      cap(s,y,alabaster,.17)
    }else oldCampus(s,i)
    if(s.d){
      const mark=renDoors.find(q=>{const p=renWorld(q[0],q[1]),d=e.door||e.link!;return Math.hypot(p[0]-d.x,p[1]-d.z)<.28})
      doors(s,gfx,mark?.[4]||'RENISON',iron,i!==80&&i!==78&&i!==30&&i!==47&&i!==34)
      if(i===34)gfx.poster.sign(m,'RENISON',s.d.x,renBase+2.775,2.489,1.638,.234,0,iron,cream)
      if(i===47)gfx.poster.sign(m,'EAST SIDE',s.d.x,renBase+2.997,1.143,1.817,.239,0,iron,cream)
    }
  })
  m.frame(renOrigin[0],0,renOrigin[1],renYaw,()=>{
    towerMark(m,gfx,near)
    atriumPorch(m,near)
    m.frame(-6.265,0,39.803,.767,()=>{
      m.box(0,12.712,.131,1.786,.412,.079,alabaster,STONE)
      gfx.poster.sign(m,'ST. BEDE’S CHAPEL',0,12.709,.178,1.646,.213,0,alabaster,iron)
    })
    m.frame(-10.884,0,40.854,0,()=>{
      m.box(0,15.907,0,4.751,.923,.109,alabaster,STONE)
      gfx.poster.sign(m,'RENISON',0,16.029,.084,3.858,.449,0,alabaster,iron)
      gfx.poster.sign(m,'UNIVERSITY COLLEGE',0,15.671,.084,3.761,.214,0,alabaster,iron)
    })
    m.frame(30.448,0,24.327,pi,()=>{
      m.box(0,9.611,.812,4.419,.165,2.518,champagne,STONE)
      m.box(0,9.545,.834,1.147,.107,.517,cream,LIGHT)
    })
  })
  renRoof(m,near)
}
