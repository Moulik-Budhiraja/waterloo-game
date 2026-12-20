import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {ink,pi} from './furniture.ts'
import {roll,tileCeiling} from './eng-instruction.ts'
import {CARPET,PAINT,PLASTER,SLATS,STEEL,WOOD} from './mesh.ts'
import {copier} from './office-print.ts'
import type {Room} from './room.ts'

// Engineering Computing lists 140 workstations, four projectors and a
// monochrome printer. The UW engineering tour (aZplMJMOfNg, 2:06) shows
// paired timber desks with a vented enclosure between the two displays.
// The bank spacing is estimated within the measured outline of 1792.
export function weef(r:Room){
  if(r.level!==1)return
  const {m}=r
  const name='E2 1792',tan=0xcdb68e,wood=0x97623c,ceiling=r.h-.119
  const pitch=1.443,w=7*pitch
  r.zone('1792 · WEEF Multimedia Lab',109.089,187.829,25.718,22.081)
  tileCeiling(r,[96.242,176.82,122.067,198.797],ceiling)
  m.box(109.153,.003,187.816,25.816,.005,21.978,0x898477,CARPET)
  for(const x of [96.254,122.052])m.box(x,ceiling/2,187.815,.032,ceiling,21.932,tan,PLASTER)
  for(const x of [103.579,110.931,118.279,121.902]){
    m.box(x,ceiling/2,179.015,.371,ceiling,.388,tan,PLASTER)
    r.block(x,179.015,.381,.401,0,ceiling,true)
  }
  // The white markerboards alternate with timber wall panels.
  for(const [x,a] of [[96.324,Math.PI/2],[121.969,-Math.PI/2]])for(const z of [187.081,193.816]){
    m.frame(x,1.484,z,a,()=>{
      m.box(0,0,0,4.733,1.597,.053,0x797469,STEEL)
      m.box(0,0,.026,4.657,1.518,.022,0xece8d9)
      m.box(0,-.79,.073,4.732,.041,.111,0xb9b8ae,STEEL)
    })
  }
  r.label('1792',97.751,2.379,199.281,.586,.223)
  r.label('WEEF MULTIMEDIA LAB',119.641,2.412,199.292,2.923,.317)
  copier(r,96.726,183.538,boardText('city.counter.print-an-e2-map'),Math.PI/2)
  for(const [b,x] of [103.063,115.284].entries()){
    const title=(s:number)=>name+(s>0?' N':' S')+(b+1)
    roll(r,title(1),x,179.364,0,3.267,1.618,2.374,ceiling,[x-1.796,178.134],0,0x3d3937)
    roll(r,title(-1),x,196.667,pi,3.267,1.618,2.374,ceiling,[x+1.78,196.168],0,0x3d3937)
    for(let j=0;j<5;j++){
      const z=181.106+j*3.301
      m.box(x,.726,z,w,.051,1.474,0xb1885f,WOOD)
      m.box(x,.674,z,w,.058,1.448,wood,WOOD)
      m.box(x,.35,z,w,.655,.069,wood,WOOD)
      for(const s of [-1,1])m.box(x,.216,z+s*.598,w,.056,.048,0x675c4d,STEEL)
      r.block(x,z,w,1.476,0,.756)
      for(let i=0;i<=7;i++){
        const u=x+(i-3.5)*pitch
        for(const s of [-1,1])m.box(u,.345,z+s*.6,.039,.688,.053,0x696357,STEEL)
        if(i===7)break
        const c=u+.708
        m.box(c,.956,z,.612,.406,.971,wood,WOOD)
        m.box(c,1.171,z,.628,.023,.992,0xb8885f,WOOD)
        for(const s of [-1,1]){
          m.box(c,.957,z+s*.489,.597,.381,.014,0x46382a,SLATS)
          m.box(c+.294*s,1.051,z+s*.5,.058,.283,.018,0xaea999,STEEL)
          for(const y of [1.069,1.129])m.box(c+.294*s,y,z+s*.515,.022,.026,.011,ink,PAINT)
          r.prop('display',c+s*.424,z+s*.307,s===1?0:pi,.751,.956)
        }
      }
      for(const s of [-1,1])r.row(()=>{
        for(let i=0;i<7;i++){
          const u=x+(i-3)*pitch+s*.402,v=z+s*.993,a=s===1?pi:0
          r.prop('swivel',u,v,a,0,1,title(s))
          if((i+2*j+s+b*4+1)%11===2)r.patron('study',u,v,a)
          else r.seat(u,v,a)
        }
      })
    }
  }
}
