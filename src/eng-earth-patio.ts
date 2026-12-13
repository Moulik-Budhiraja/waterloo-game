import {local,random} from './geo.ts'
import {half,pi} from './furniture.ts'
import {BRICK,GLASS,STEEL,STONE,TILE,tint} from './mesh.ts'
import type {Room} from './room.ts'
import {screen} from './eng-atrium.ts'

const concrete=0xb4ac98,metal=0x94a1a2,brick=0xcfbc91,grass=0x5f7333

// Third-floor patio by 3807. The terraces share their west stair and
// parapet, while the skylight immediately above 2802 faces south.
export function roofGarden(r:Room){
  const {m}=r,rnd=random(3807)
  r.zone('EIT Roof Garden',-43.191,99.042,17.184,17.418)
  const slab=(x:number,z:number,w:number,d:number,h:number,color=concrete)=>{
    m.box(x,h*.5,z,w,h,d,color,STONE)
    if(h>.291)r.block(x,z,w,d,0,h)
  }
  m.horizontal(-43.138,.007,95.295,17.119,9.876,0xaca691,TILE)
  m.horizontal(-42.091,.007,103.904,14.428,7.369,0xaca691,TILE)
  // A narrow capped wall along the west parapet, backed by glass in
  // front of the seminar room. The south entrance faces the open patio.
  slab(-51.667,99.031,.223,17.464,1.158,0xbbae91)
  m.box(-51.667,1.147,99.031,.269,.054,17.466,metal,STEEL)
  for(const [x,z,w,a] of [[-50.04,90.313,3.065,0],[-42.428,90.313,8.221,0],[-34.685,101.152,12.928,half]]){
    screen(r,x,z,w,a,3.809)
    m.box(x,.513,z,w,1.025,.15,brick,BRICK,a)
    m.box(x,3.216,z,w,1.282,.172,0x70a2a5,GLASS,a)
  }
  for(const side of [-1,1]){
    const x=-36.541+side*.919
    m.box(x,1.228,107.769,.079,2.48,.208,metal,STEEL)
  }
  m.box(-36.541,2.479,107.769,1.92,.082,.211,metal,STEEL)
  for(const [x,w] of [[-44.622,14.149],[-35.12,.831]]){
    m.box(x,1.899,107.821,w,3.798,.094,brick,BRICK)
    r.block(x,107.815,w,.095,0,3.798)
  }
  const seat=(x:number,z:number,w:number,a=0,used=false)=>{
    const [u,v]=local(x,z,a,0,.221)
    m.box(x,.422,z,w,.122,.619,0xbbb39f,STONE,a)
    m.box(x,.186,z,w-.341,.363,.379,0x97917e,STONE,a)
    r.block(x,z,w,.578,a,.486,false)
    const spots=Math.floor((w-.37)/.786)
    for(let i=0;i<spots;i++){
      const p=local(u,v,a,(i-(spots-1)*.5)*.786,0)
      if(used&&i===0)r.patron('seated',...p,a)
      else r.seat(...p,a)
    }
  }
  seat(-46.795,99.963,3.456,pi)
  seat(-45.191,102.068,3.671,half,true)
  seat(-42.48,104.109,5.907)
  seat(-39.622,93.354,4.497)
  seat(-37.617,95.659,4.519,-half)
  const bed=(x:number,z:number,w:number,d:number)=>{
    slab(x,z,w,d,.361)
    m.box(x,.363,z,w-.261,.039,d-.246,0x52412a,STONE)
    const count=Math.ceil(w*d*3.46)
    for(let i=0;i<count;i++){
      const u=x+(rnd()-.5)*(w-.47),v=z+(rnd()-.5)*(d-.454)
      const y=.142+rnd()*.133,a=rnd()*pi,c=tint(grass,.731+rnd()*.633)
      m.post(u,.384,v,y,.142, c,5,.231)
      for(let j=0;j<3;j++){
        const t=a+j*2.094
        m.tube([u,.387,v],[u+.232*Math.cos(t),.311+y*1.542,v+.228*Math.sin(t)],.05,.018,c,4)
      }
    }
  }
  bed(-47.123,102.069,3.107,3.533)
  bed(-42.487,103.394,5.027,.782)
  bed(-39.631,92.589,4.729,.883)
  bed(-36.892,95.648,.876,5.053)
  // Four sloping panes flank the door and open into the atrium below.
  slab(-42.488,106.552,5.576,2.072,.491)
  m.frame(-42.488,.491,106.552,0,()=>{
    m.quad([-2.734,0,-.97],[-2.734,1.146,.998],[2.734,1.146,.998],[2.734,0,-.97],0x64817c,GLASS)
    for(let i=-2;i<=2;i++){
      const x=i*1.357
      m.tube([x,.019,-.984],[x,1.202,1.016],.051,.051,metal,6,STEEL)
    }
    m.box(0,1.173,1.017,5.521,.092,.127,metal,STEEL)
    for(const j of [-1,1])m.box(j*2.722,.274,.535,.07,.599,1.119,metal,STEEL)
  })
  // The stair is an outdoor descent to the covered pedestrian passage.
  slab(-49.364,103.973,.189,7.153,1.121)
  m.box(-49.364,1.123,103.973,.231,.055,7.175,metal,STEEL)
  slab(-50.224,107.579,1.716,.186,1.122)
}
