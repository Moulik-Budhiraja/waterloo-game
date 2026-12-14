import {type Batch,BRICK,GLASS,STEEL,STONE} from './mesh.ts'
import {hallmanYaw,hallHeights} from './health-plan.ts'
import type {HealthFace} from './health-skin.ts'

const stone=0xb7ab97,brick=0x854e3f,metal=0x676259,aluminium=0xb9babc
const roof=0x444039

// Facade looking up from BMH Green. The roof over 1632 is above the
// typical floor plate, while the parapet over 1430 is a full two floors.
// The bay numbers follow the perimeter from the south bank of 1630.
export function matthewsGreen(f:HealthFace,n:number,i:number){
  const {w,band,fin,lights,cap}=f
  const y=hallHeights[n],top=hallHeights[n+1]
  if(n===1&&i>=37&&i<42){
    if(i===37){
      const span=(w-.917)/6
      for(let k=0;k<6;k++){
        const s=span*k
        band(s,s+.208,0,3.358,brick)
        band(s+.208,s+span,0,.875,brick)
        lights(s+.208,s+span,.875,3.358,1.534,aluminium,[1.583,2.419,3.018],44)
      }
      band(w-.918,w,0,2.792,brick)
      lights(w-.918,w,2.792,3.358,1,aluminium)
    }else if(i===38){
      band(0,.662,0,3.358,brick)
      band(.662,w-1.129,0,.893,brick)
      lights(.662,w-1.129,.893,3.358,1.91,metal,[2.791])
      band(w-1.129,w,0,3.358,brick)
      band(w-.458,w+.037,-.112,3.478,stone,STONE,.266,.016)
      fin(.558,w-1.06,.882,.074,.318,brick)
    }else band(0,w,0,3.358,i===39?stone:brick,i===39?STONE:BRICK)
    band(0,w,3.358,4.245,brick)
    fin(-.071,w+.07,3.445,.184,.592,0xb69c82,.162)
    cap(4.28,roof,.485)
    return true
  }
  const bay=n===1?i-42:n===2?i-28:i-14
  if(bay===0&&n<3){
    // The two narrow lower lights are the corridor beside 1401B.
    const cuts=n===1?[[5.411,5.979],[6.602,7.163]]:[[2.304,3.561]]
    let u=0
    for(const [a,b]of cuts){
      band(u,a,y,top,brick)
      band(a,b,y,y+.749,brick)
      lights(a,b,y+.749,y+2.502,1.416,metal)
      band(a,b,y+2.502,top,brick)
      u=b
    }
    band(u,w,y,top,brick)
    if(n===2)cap(top,roof)
    return true
  }
  if(bay>=1&&bay<=5&&n<3){
    if(bay===1||bay===5){
      band(-.021,w+.024,y,top,stone,STEEL,.276)
      for(const k of [1.045,2.452,3.654,6.069])if(y<k&&k<=top)fin(0,w,k,.018,.296,metal)
    }else{
      const sill=n===1?.134:3.654
      if(n===1)band(0,w,0,sill,stone,STONE)
      lights(0,w,sill,n===1?3.654:6.069,bay===3?2.24:1.285,aluminium,[1.045,2.452],44)
      if(n===2){
        band(0,w,6.069,top,roof,STEEL)
        fin(0,w,6.079,.064,.193,metal)
      }
    }
    if(n===2)cap(top,roof)
    return true
  }
  if(bay===6){
    band(0,w,y,n===3?13.217:top,0x996149)
    if(n===3)cap(13.232,roof)
    return true
  }
  const entryStair=n===1?bay===7||bay===8:bay===7
  if(entryStair){
    const stop=n===3?13.221:top
    const cut=n===1&&bay===8?.537:Math.min(.533,w)
    if(n===1&&bay===7)band(0,w,0,top,brick)
    else{
      lights(0,cut,y,stop,.6,metal,[y+1.051])
      band(cut,w,y,stop,brick)
    }
    if(n===3)cap(stop,roof)
    return true
  }
  if(bay===(n===1?9:8)){
    if(n===1){
      band(0,w,y,y+.35,0x554942,STONE)
      for(let j=0;j<7;j++){
        const k=j*w/7
        band(k,k+.235,.35,3.083,brick)
        band(k+.235,k+w/7,.35,2.394,0x514f50,STEEL,.206,-.18)
        lights(k+.235,k+w/7,2.394,3.083,1.248,metal)
      }
      band(0,w,3.083,top,brick)
    }else{
      band(0,w,y,y+1.037,brick)
      lights(0,w,y+1.037,y+2.391,1.02,metal,[],44)
      band(0,w,y+2.391,top,brick)
      if(n===3)cap(top,roof)
    }
    return true
  }
  return false
}

export function matthewsHeader(m:Batch,near:boolean){
  m.frame(0,0,0,hallmanYaw,()=>{
    // The sheet shows a recessed chevron of glass under a straight head.
    m.box(88.131,6.752,57.142,6.709,1.339,.203,stone,STEEL)
    m.box(88.131,7.444,57.127,6.759,.105,.384,roof,STEEL)
    m.slab([[84.751,57.212],[87.074,55.946],[89.194,55.91],[91.602,57.206]],6.072,roof,STEEL,[],true)
    if(near)for(const x of [84.809,86.991,89.174,91.47])
      m.box(x,6.744,57.248,.019,1.343,.015,metal,STEEL)
    // The single-storey wing has a raised parapet and a narrow concrete
    // ledge. The stair tower behind the entrance is taller than level 3.
    m.box(75.18,4.219,69.815,22.034,.122,3.932,0x86817b,STONE)
    m.box(75.118,4.012,67.838,22.169,.52,.154,brick,BRICK)
    m.frame(95.16,0,55.693,-Math.PI/4,()=>{
      m.box(0,12.193,0,3.72,2.076,4.936,0x956047,BRICK)
      m.box(0,13.195,0,3.944,.16,5.07,roof,STEEL)
    })
    if(near){
      // The diagonal glazed roof strip marks the 1502 lobby.
      m.frame(96.492,11.28,47.33,Math.PI/4,()=>{
        m.box(0,.106,0,14.594,.212,4.662,roof,STEEL)
        m.box(0,.27,0,14.568,.122,4.512,0x465660,GLASS)
        m.box(0,.343,0,14.612,.054,.072,metal,STEEL)
        for(let k=0;k<17;k++)m.box(k*.911-.904*8,.337,0,.081,.083,4.563,metal,STEEL)
      })
    }
  })
}
