import type {Room} from './room.ts'
import {bounds,local,type Pt,type Ring} from './geo.ts'
import {BRICK,LIGHT,PANEL,PLASTER,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {cream,iron,pi,trim,wood} from './west-shell.ts'
import {book,cup} from './furniture.ts'

export function storey(r:Room,outline:Ring,h:number,c=0xc3b5a4,kind=TILE,cuts:Ring[]=[],above:Ring[]=[],ceiling:Ring=outline){
  r.outer=outline
  r.bounds=bounds(outline)
  r.h=h
  r.m.slab(outline,0,c,kind,cuts)
  r.m.slab(ceiling,h,0xeae6dd,PANEL,above,true)
  r.floorVoids=cuts
}

export function locked(r:Room,x:number,z:number,a:number,caption:string,c=0x825436,w=.982){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.168,0,w+.131,2.336,.049,iron)
    m.box(0,1.163,.035,w,2.246,.047,c,WOOD)
    m.box(0,.158,.069,w-.053,.232,.021,trim,STEEL)
    m.box(w*.393,1.087,.068,.102,.27,.028,trim,STEEL)
    m.box(w*.329,1.082,.107,.141,.027,.055,iron,STEEL)
    if(caption)r.label(caption,0,1.624,.067,Math.min(w*.741,.182+caption.length*.052),.152)
  })
}

export function partition(r:Room,a:Pt,b:Pt,colour=cream,kind=PLASTER,h=r.h){
  const len=Math.hypot(a[0]-b[0],a[1]-b[1])
  if(len<.006)return
  const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
  r.wall(a,b,.086,h)
  r.m.frame(a[0],0,a[1],angle,()=>{
    r.m.box(len*.5,h*.5,0,len,h,.181,colour,kind)
    r.m.box(len*.5,.067,0,len,.136,.204,0x6b625a)
  })
}

export function deskLine(r:Room,x:number,z:number,a:number,n:number,pitch=.624,c=0xdbd8d2,colour=0x474649){
  const m=r.m,w=n*pitch
  m.frame(x,0,z,a,()=>{
    const units=Math.ceil(n/2)
    for(let j=0;j<units;j++){
      const u=w*((j+.5)/units-.5)
      m.box(u,.729,0,w/units-.012,.054,.503,c)
      m.box(u,.682,.071,w/units-.041,.051,.279,iron)
      for(const side of [-1,1]){
        const s=u+side*(w/(2*units)-.139)
        m.box(s,.354,0,.033,.709,.034,iron,STEEL)
        m.box(s,.041,0,.049,.034,.471,iron,STEEL)
      }
    }
  })
  r.block(x,z,w,.5,a,.765,false)
  for(let j=0;j<n;j++){
    const along=pitch*(j-(n-1)/2),p=local(x,z,a,along,.489),q=local(x,z,a,along,0)
    r.prop('chair-grey',...p,a+pi)
    r.block(...p,.466,.426,a,.913,false)
    if(r.rnd()<.195){
      r.patron('study',...p,a+pi)
      if(r.rnd()<.72)r.prop('laptop',...q,a,.761)
      else book(m,q[0],.759,q[1],a+.172,colour)
    }else{
      r.seat(...p,a+pi)
      if(r.rnd()<.038)cup(m,q[0],.759,q[1])
    }
  }
}

export function staffCounter(r:Room,x:number,z:number,a:number,w:number,title:string,paint=wood){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.486,0,w,.973,.791,paint,WOOD)
    m.box(0,.071,.396,w,.141,.046,iron)
    m.box(0,1.031,.023,w+.172,.121,.966,0x807363,STONE)
    m.box(0,1.149,.338,w+.212,.077,.324,0xcfba9b,WOOD)
    m.box(0,3.014,-.057,w+.672,.26,1.554,paint,WOOD)
    m.box(0,2.871,-.057,w+.623,.027,1.501,cream,PANEL)
    for(const k of [-1,1]){
      m.post(k*w*.32,2.808,.271,.064,.132,0xffefc7,9,.117,LIGHT)
      m.box(k*(w*.5-.042),1.991,-.336,.074,1.927,.099,paint,WOOD)
    }
    r.label(title,0,.538,.403,Math.min(w*.827,2.584),.377,0,paint,cream)
  })
  const p=local(x,z,a,-w*.255,-.061)
  r.prop('display',...p,a+pi,1.093)
  r.patron('counter',...local(x,z,a,-w*.254,-.845),a)
  r.block(x,z,w+.111,.938,a,1.229)
  r.block(...local(x,z,a,-w*.254,-.845),.51,.448,a,1.741,false)
}

// A strip of paired doors and notice plaques on a closed residence wing.
export function residenceDoors(r:Room,x:number,z:number,w:number,a:number,n:number,c=0xd0c3ad){
  r.m.frame(x,0,z,a,()=>{
    const m=r.m
    m.box(0,r.h/2,0,w,r.h,.216,c,BRICK)
    m.box(0,.068,.116,w,.132,.079,iron)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.box(u,1.147,.133,1.101,2.298,.084,0x584a3d)
      m.box(u,1.134,.178,.953,2.222,.034,wood,WOOD)
      m.box(u+.376,1.043,.237,.091,.266,.082,iron,STEEL)
      m.box(u+.638,1.601,.124,.235,.141,.041,0x4d5745)
      m.face(u+.638,1.604,.147,.129,.064,cream)
      if(i%4===1){
        m.box(u-.984,1.565,.122,.716,.596,.062,0xb3946b)
        for(const k of [-1,1])m.face(u-.984+k*.153,1.555,.156,.243,.364,k<0?0xe8dbc8:0xa7cbd7)
      }
    }
  })
  r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.164)
}
