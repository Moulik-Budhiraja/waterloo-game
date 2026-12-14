import {inRing,type Ring,type Pt} from './geo.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {BRICK,LIGHT,PAINT,PLASTER,STEEL,TILE,WOOD,type V} from './mesh.ts'
import {lounge,poetsRise,rampLevel} from './eng-south-plan.ts'
import {swingDoors} from './room-door.ts'
import type {Room} from './room.ts'

// 1337 and 1336C each occupy both storeys. They only connect through
// the pair of doors at the head of the L-shaped flight.
export const poetsVoid:Ring=[
  [121.336,270.041],[121.336,274.789],[124.215,274.789],[124.215,273.912],
  [129.14,273.912],[129.14,274.748],[135.853,274.748],[135.853,269.182],
  [124.747,269.182],[124.747,270.041]
]
export const atriumVoid:Ring=[
  [135.514,266.123],[135.514,268.733],[136.064,268.733],[136.064,274.773],
  [138.857,274.773],[138.857,279.53],[140.483,279.53],[140.483,284.984],
  [146.211,284.984],[146.211,266.123]
]
export const pollockHigh=(x:number,z:number)=>inRing(x,z,poetsVoid)||inRing(x,z,atriumVoid)
export function lobbyWalls(n:number,x:number,z:number){
  if(n>2)return false
  if(z>268.5&&z<271.68&&x>126.581&&x<127.32)return true
  if(x>127.093&&x<129.242&&z>277.183&&z<280.97)return true
  if(n===2)return x>136.121&&x<146.12&&z>266.987&&z<274.725||
    x>138.993&&x<146.2&&z>=274.725&&z<279.358||
    x>130.82&&x<133.408&&z>270.444&&z<273.921||
    x>135.526&&x<146.288&&z>265.755&&z<266.067||
    x>135.34&&x<135.527&&z>266.034&&z<268.677||
    x>146.16&&x<146.544&&z>269.062&&z<271.013
  if(x>135.769&&x<135.993&&z>226.11&&z<231.77)return true
  if(x>133.671&&x<134.161&&z>230.973&&z<231.948)return true
  if(x>131.773&&x<132.796&&z>271.869&&z<273.271)return true
  if(x>140.621&&x<146.114&&z>266.166&&z<279.845)return true
  if(x>137.416&&x<140.586&&z>273.291&&z<273.572)return true
  if(x>140.175&&x<140.543&&z>273.35&&z<279.727)return true
  if(x>139.408&&x<141.391&&z>280.934&&z<284.975)return true
  if(x>138.713&&x<139.129&&z>284.221&&z<284.86)return true
  if(z>284.892&&z<285.181&&x>141.723&&x<145.174)return true
  return Math.abs(x-135.97)<.037&&z>271.823&&z<273.768
}

const brick=0xb49971,warm=0xd4cbbc,ceramic=0x755646,metal=0x453935,walnut=0x4f3c31
function floor(r:Room){
  const {m}=r,h=lounge
  r.decks.push((x,z)=>{
    const rise=poetsRise(x,z)
    return rise>0?rise:undefined
  })
  m.horizontal(141.419,.008,276.646,9.687,16.512,0x8a7461,TILE)
  const deck=(l:number,t:number,u:number,v:number)=>{
    m.box((l+u)/2,h*.5,(t+v)/2,u-l,h,v-t,ceramic,TILE)
  }
  deck(121.371,270.059,124.417,274.813)
  deck(124.417,268.959,129.317,274.044)
  deck(129.317,268.943,135.964,275.03)
  deck(130.064,275.03,133.546,276.935)
  deck(135.964,273.427,137.702,275.031)
  deck(135.964,275.031,138.763,279.477)
  // Five L treads. The return on the north side opens onto the foyer
  // as well, so it is possible to approach the porch from either side.
  for(let i=0;i<5;i++){
    const x=139.094-i*.3048,z=269.944+i*.3048,y=(i+.5)*h/5
    const w=x-135.964,d=273.427-z
    m.box(x-w/2,y,z+d/2,w,h/5,d,0x775445,TILE)
    m.box(x-w/2,y+h/10+.002,z+.018,w,.009,.036,0xb49a77)
    m.box(x-.017,y+h/10+.003,z+d/2,.033,.01,d,0xc1a480)
  }
  const strip=(a:V,b:V,c:V,d:V)=>{
    m.quad(a,b,c,d,0x8a6955,TILE,undefined,[0,1,0])
    m.quad([a[0],0,a[2]],a,d,[d[0],0,d[2]],brick,BRICK)
  }
  const l=137.702,t=273.427,u=139.061,v=274.951,b=140.327,y=rampLevel
  strip([l,h,v],[u,y,v],[u,y,t],[l,h,t])
  m.box((u+b)/2,y/2,(t+v)/2,b-u,y,v-t,ceramic,TILE)
  strip([u,.007,279.636],[b,.007,279.636],[b,y,v],[u,y,v])
  const rail=(p:V,q:V)=>{
    const [x,f,z]=p,[X,g,Z]=q,w=Math.hypot(x-X,z-Z),a=Math.atan2(z-Z,X-x)
    const dy=.766
    m.frame((x+X)/2,0,(z+Z)/2,a,()=>{
      for(const s of [-1,1]){
        const h=s*.089
        m.quad([-w/2,0,h],[w/2,0,h],[w/2,g+dy,h],[-w/2,f+dy,h],brick,BRICK)
      }
      m.quad([-w/2,f+dy,.099],[w/2,g+dy,.099],[w/2,g+dy,-.099],[-w/2,f+dy,-.099],walnut,WOOD)
    })
    m.tube([x,f+.866,z],[X,g+.866,Z],.047,.047,walnut,8,WOOD)
    m.box(x,(f+dy)/2,z,.18,f+dy,.181,brick,BRICK)
    m.box(X,(g+dy)/2,Z,.18,g+dy,.18,brick,BRICK)
    r.wall([x,z],[X,Z],.102,Math.max(f,g)+.941)
  }
  rail([137.633,h,273.433],[u,y,273.433])
  rail([u,y,273.433],[140.412,y,273.433])
  rail([140.412,y,273.433],[140.412,y,v])
  rail([140.412,y,v],[140.412,0,279.614])
  // The metal handrail follows the long face of the treads.
  m.tube([135.996,h+.93,271.32],[135.996,.943,269.747],.032,.032,silver,9,STEEL)
  m.tube([137.83,h+.875,273.288],[139.139,.916,273.288],.032,.032,silver,9,STEEL)
  swingDoors(r,135.973,272.786,half,1.861,{style:'panel',name:'POETS',color:0x212124,base:h,swing:-1})
  m.box(135.892,h+2.525,272.783,.17,.452,2.105,metal,STEEL)
  r.label('P.O.E.T.S.',135.998,h+2.513,272.79,1.828,.377,half,ink,ivory)
}
function crest(r:Room){
  const {m}=r
  m.frame(136.042,4.835,272.698,half,()=>{
    m.tube([0,0,-.043],[0,0,.036],.961,.961,0x232327,36)
    m.tube([0,0,.036],[0,0,.05],.841,.841,0xe2d7bd,36)
    m.tube([0,0,.05],[0,0,.067],.627,.627,0x302f2f,36)
    for(let j=0;j<30;j++){
      const a=pi*j/15
      m.box(.73*Math.cos(a),.73*Math.sin(a),.057,.056,.108,.019,0x433a31)
    }
    m.box(0,.056,.071,.093,1.174,.048,0xf5c451)
    for(const j of [-1,1])m.tube([0,-.225,.078],[j*.353,.126,.078],.044,.044,0xf5c451,7)
    r.label('W',0,.007,.112,.508,.409,0,0x302f2f,ivory)
  })
  for(const z of [270.516,274.63]){
    m.box(136.065,4.621,z,.045,1.191,1.181,0x765333,WOOD)
    m.box(136.097,4.621,z,.027,1.093,1.053,0x9b7755,WOOD)
    r.label('ENGINEERING',136.112,4.627,z,.88,.184,half,0x9b7755,ink)
  }
}
function windows(r:Room,n:number){
  const {m}=r
  if(n===1){
    swingDoors(r,143.541,285.027,pi,1.864,{name:'Engineering foyer',style:'glass',color:metal})
    for(const s of [-1,1]){
      const x=143.541+s*1.432
      r.glass.face(x,1.66,285.03,.984,3.318,0x879698)
      m.box(x,.091,285.035,.961,.182,.077,metal,STEEL)
      m.box(x,2.327,285.035,.961,.072,.11,metal,STEEL)
      r.wall([x-.481,285.033],[x+.481,285.033],.064)
    }
    m.box(143.54,3.593,285.04,3.997,.281,.228,0xbcb3a4,PLASTER)
    r.glass.face(143.54,2.889,285.03,1.89,1.146,0xb7c0c3)
  }
  if(n===2){
    m.box(135.803,.982,272.642,.399,2.742,5.925,warm,PLASTER)
    m.box(135.802,2.875,272.642,.302,1.269,5.925,warm,PLASTER)
    const rail=(p:Pt,q:Pt)=>{
      const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,w=Math.hypot(p[0]-q[0],p[1]-q[1]),a=Math.atan2(p[1]-q[1],q[0]-p[0])
      m.frame(x,0,z,a,()=>{
        m.box(0,.287,0,w,1.178,.171,warm,PLASTER)
        m.box(0,1.105,0,w,.081,.188,walnut,WOOD)
        m.box(0,.925,0,w,.223,.091,iron,STEEL)
        for(let j=0;j<w;j+=1.446)m.box(j-w*.5,.834,0,.061,.609,.072,silver,STEEL)
      })
      r.wall(p,q,.104,1.13)
    }
    rail([135.464,266.049],[146.293,266.049])
    rail([146.318,266.049],[146.318,275.668])
    rail([146.318,279.403],[146.318,284.994])
    rail([135.441,266.044],[135.441,268.879])
    for(const z of [267.758,271.77,280.976,283.382])
      m.box(146.344,1.823,z,.054,1.751,2.312,0xcfc0a3,PLASTER)
    // The soffit and perimeter panels are visible from the step below.
    m.box(143.761,-.17,285.044,5.251,.357,.133,warm,PLASTER)
    for(let x=136.667;x<146;x+=2.081)for(let z=267.344;z<285;z+=2.388){
      if(!pollockHigh(x,z))continue
      m.box(x,3.348,z,.387,.064,.387,0xede1ce,STEEL)
      m.box(x,3.301,z,.222,.035,.222,0xfff8e2,LIGHT)
    }
  }
}
const iron=0x46433d
export function pollockFoyer(r:Room){
  if(r.level===1){
    floor(r)
    crest(r)
    r.zone('POETS',128.478,272.323,14.963,7.783)
    r.zone('Engineering C&D',136.622,283.859,9.114,5.768)
    r.zone('Engineering Atrium',141.167,276.131,10.296,19.793)
  }
  if(r.level<=2)windows(r,r.level)
}
