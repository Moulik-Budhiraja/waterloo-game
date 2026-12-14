import {half,pi,ink,silver} from './furniture.ts'
import {local} from './geo.ts'
import {angle} from './psychology-section.ts'
import {WOOD,STEEL,BOARD,PLASTER,LIGHT,PAINT} from './mesh.ts'
import {presentation} from './lecture.ts'
import {pasFlex} from './psychology-flex.ts'
import {lectern} from './teaching.ts'
import type {Room} from './room.ts'

// The 2026 overhead tour catches both halves of the folding seminar
// room. Fit the same six table leaves on either side of the track.
const oak=0xd68830
const seminar=(x:number,z:number)=>local(22.622,8.912,-angle,x,z)
function seminarRooms(r:Room){
  const {m}=r
  m.frame(22.622,0,8.912,-angle,()=>{
    m.box(0,3.075,0,9.437,.1,.497,0x322b25,STEEL)
    const w=9.29/88
    for(let i=0;i<88;i++){
      const u=(i-43.5)*w
      for(const s of [-1,1]){
        m.box(u,1.552,.196*s,.131,3.041,.044,i%2?0x995021:oak,WOOD,(i%2?1:-1)*.491)
        m.box(u,1.552,.145*s,.117,3.041,.087,0x542516,WOOD)
      }
    }
    for(const s of [-1,1]){
      m.box(4.598,1.029,s*.241,.032,.367,.051,silver,STEEL)
      for(const u of [-1.1,1.1]){
        m.box(u,3.053,2.276*s,.57,.075,1.22,0xfff9e4,LIGHT)
        m.box(u,3.098,2.276*s,.59,.057,1.254,0xb8b5ac,STEEL)
      }
    }
  })
  for(const s of [1,-1]){
    const name=s===1?'PAS 2084':'PAS 2085',a=-angle
    const p=(u:number,v:number)=>seminar(-.015+u,s*2.268+v)
    r.zone(name,...p(0,0),9.663,4.541,a)
    const leaf=1.473,depth=.738
    for(let i=-1;i<=1;i++)for(const t of [-1,1]){
      const [x,z]=p(leaf*i,depth*t*.5)
      m.frame(x,0,z,a,()=>{
        m.box(0,.732,0,leaf-.011,.041,depth-.009,0xede9de,PLASTER)
        m.box(0,.696,0,leaf-.013,.034,depth-.01,0x292933,STEEL)
        for(const j of [-1,1])for(const k of [-1,1])m.post(j*.632,0,k*.257,.684,.023,ink,6)
      })
    }
    r.block(...p(0,0),leaf*3,1.476,a,.762)
    for(const t of [-1,1])r.row(()=>{
      for(let i=0;i<6;i++)r.prop('chair-blue',...p((i-2.5)*leaf/2,t*1.016),t>0?a+pi:a,0,1,name)
    })
    for(const v of [-.395,.395])r.prop('chair-blue',...p(2.513,v),a-half,0,1,name)
    r.prop('chair-blue',...p(-2.541,0),a+half,0,1,name)

    // The board follows three of the eight facets. The powered display
    // and controller are beside the orange partition, at the narrow end.
    for(const [u,v,yaw,w] of [[0,4.491,s===1?pi:0,3.899],
      [3.213,3.239,-half-s*angle,3.628],[-3.211,3.247,half+s*angle,3.546]]){
      const [x,z]=seminar(u,v*s)
      m.frame(x,1.619,z,a+yaw,()=>{
        m.box(0,0,0,w,1.312,.065,silver,STEEL)
        m.box(0,0,.044,w-.076,1.238,.039,0x4b4345,BOARD)
        m.box(0,-.645,.072,w,.045,.119,silver,STEEL)
        for(const k of [-1,1])m.box(k*w/6,0,.069,.015,1.232,.018,0xb3aa9d)
      })
    }
    const [u,v]=seminar(-4.316,s*1.537)
    m.frame(u,0,v,a+half,()=>{
      m.box(0,1.67,-.074,1.653,3.341,.134,0x6e3e25,WOOD)
      for(let i=-8;i<=8;i++)m.box(i*.097,1.673,.021,.043,3.321,.047,oak,WOOD)
      m.box(0,1.891,.098,1.534,.895,.105,0x272831)
      m.box(0,1.891,.154,1.487,.826,.013,0x20282e)
    })
    const ctrl=seminar(-3.53,.71*s)
    m.frame(ctrl[0],0,ctrl[1],a,()=>{
      m.box(0,.472,0,.712,.93,.462,0xaaaaa3,STEEL)
      m.box(0,.957,0,.731,.049,.485,0xbdbbb2,PAINT)
      m.box(.195,1.064,0,.182,.171,.268,ink,STEEL)
    })
    r.block(...ctrl,.715,.476,a)
    presentation(r,...local(u,v,a+half,0,.143),a+half,1.479,1.891,.828,seminar(-3.221,1.173*s))
    r.screens.at(-1)!.owner=name
  }
}

function studyRoom(r:Room){
  const {m}=r,name='PAS 2086'
  const p=(u:number,v:number)=>local(35.837,-2.116,-half,u,v)
  r.zone(name,32.434,-2.116,6.839,9.561)
  lectern(r,...p(0,.25),-half,4.057,3.07,name)
  // Three uninterrupted worktops with a hinged return at the teaching end.
  for(let j=0;j<3;j++){
    const v=2.515+j*1.166,w=6.51
    const [x,z]=p(0,v)
    m.frame(x,0,z,-half,()=>{
      m.box(0,.751,0,w,.05,.489,0xeae6d9,PLASTER)
      m.box(0,.709,0,w,.037,.487,0x47464b,STEEL)
      for(let i=-2;i<=2;i++){
        m.box(i*1.512,.341,0,.067,.714,.108,ink,STEEL)
        m.box(i*1.512,.04,0,.335,.079,.432,ink,STEEL)
      }
    })
    r.block(x,z,w,.505,-half,.773)
    r.row(()=>{
      for(let i=0;i<10;i++)r.prop('chair-blue',...p((i-4.5)*.655,v+.536),half,0,1,name)
    })
  }
}

export function pasLabs(r:Room){
  if(r.level===1)pasFlex(r)
  if(r.level===2){
    seminarRooms(r)
    studyRoom(r)
  }
}
