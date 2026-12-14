import type {Room} from './room.ts'
import {type Pt} from './geo.ts'
import {pi,half,ink,ivory} from './furniture.ts'
import {presentation} from './lecture.ts'
import {WOOD,STONE,STEEL,PAINT,PLASTER,CARPET,LIGHT} from './mesh.ts'

export function optScreen(r:Room,name:string,p:Pt,a:number,w:number,h:number,y:number,lectern:Pt,base=0){
  const m=r.m
  const retract=name==='OPT 1129'
  presentation(r,...p,a,w,y,h,lectern,base,undefined,[],{retract})
  r.screens.at(-1)!.owner=name
  m.frame(p[0],y,p[1],a,()=>{
    if(retract){
      m.box(0,h/2+.015,.118,w+.194,.187,.211,0x918d84,STEEL)
      m.box(0,h/2-.067,.119,w+.058,.02,.081,ink)
      return
    }
    m.box(0,0,0,w+.112,h+.107,.071,0x7e7f7b,STEEL)
    m.box(0,0,.046,w,h,.036,0xe6e5dd,PLASTER)
    m.box(0,-h/2-.041,.078,w+.123,.056,.176,0x797b76,STEEL)
    m.box(0,h/2+.113,.083,w+.27,.17,.186,0xeee8db,PLASTER)
    for(const j of [-1,1])m.box(j*w*.167,0,.066,.019,h,.013,0x9c9d9d,STEEL)
  })
  r.sight.box(...r.world(...p),w+.269,.234,r.yaw+a,r.y+y-h/2-.182,h+.467,true,r.l)
  m.frame(lectern[0],base,lectern[1],a,()=>{
    m.box(0,.503,0,1.18,.972,.595,0x555960,PAINT)
    m.box(0,1.011,0,1.251,.046,.653,0xbba581,WOOD)
    m.box(0,.639,.308,1.023,.364,.052,0x5c6264,STEEL)
    m.box(0,.113,.311,1.084,.143,.062,0x343439,STEEL)
    m.tube([-.361,1.021,.027],[-.37,1.48,-.141],.017,.017,ink,6,STEEL)
    m.tube([-.37,1.48,-.141],[-.351,1.481,-.233],.026,.028,ink,6)
  })
  r.prop('display',...lectern,a+pi,base+1.04,.73)
  r.barriers.box(...r.world(...lectern),1.183,.636,r.yaw+a,r.y+base-.146,1.212,false,r.l)
}
function column(r:Room,x:number,z:number){
  r.column(x,z,0xd7cdbd,.252,true)
  for(let y=.112;y<r.h;y+=.196)r.m.post(x,y,z,.014,.256,0xa79c8e,14,.256,STONE)
}
// In the overhead survey of 309, each of the first four white runs is
// ten places long. The next four end early at the west structural column.
function classRows(r:Room,blue:boolean,name:string){
  const totals=blue?[10,10,10,10,8,8,8,8]:[12,13,13,11,11,10,10,10]
  for(const [j,count] of totals.entries()){
    const z=blue?-11.724+1.218*j:-5.434+1.308*j
    const dx=blue?.607:.598,right=blue?.158:j<3?2.04:1.003
    const x=right-count*dx/2,w=count*dx,m=r.m
    const top=blue?0xe0dfdb:0xd2a771,edge=blue?0xe4942e:0x403033
    m.box(x,.744,z,w,.056,.471,top,blue?PLASTER:WOOD)
    m.box(x,.506,z-.204,w,.432,.042,blue?0xd6d6d3:0x4e3435,blue?PLASTER:WOOD)
    m.box(x,.706,z+.221,w,.062,.046,edge,PAINT)
    const pieces=Math.round(count/3)
    for(let i=0;i<=pieces;i++){
      const u=x-w/2+w*i/pieces
      m.box(u,.379,z,.038,.724,.176,blue?0x918b80:0x463235,STEEL)
      m.box(u,.036,z,.061,.068,.473,ink,STEEL)
      m.box(u,.741,z,.022,.084,.488,edge,PAINT)
      if(!blue&&i!==pieces)m.post(u+.481,.767,z-.15,.029,.041,ink,7,.028,STEEL)
    }
    r.block(x,z,w,.474,0,.816,false)
    r.row(()=>{
      for(let i=0;i<count;i++){
        const u=x-w/2+(i+.5)*dx,v=z+.491
        r.prop(blue?'chair-opt-blue':'chair-opt-brown',u,v,pi,0,1,name)
      }
    })
  }
}
export function optFlatRoom(r:Room){
  const blue=r.level===3,name=blue?'OPT 309':'OPT 401',m=r.m
  const x=blue?-2.884:-1.897,z=blue?-14.241:-8.525
  const w=blue?8.512:10.671,d=blue?12.202:13.547
  r.zone(name,x,z+d/2,w,d)
  m.box(-7.059,r.h*.5,z+d*.5,.133,r.h+.039,d+.122,0xe3dfd5,PLASTER)
  m.horizontal(x,.018,z+d/2,w-.052,d,blue?0x938773:0x989083,CARPET)
  for(const [u,v] of blue?[[-5.913,-14.06],[-5.913,-6.682]]:[[-5.892,-6.671],[1.781,-6.671]])column(r,u,v)
  const X=blue?-2.971:-2.032
  optScreen(r,name,[X,z+.124],0,blue?5.176:6.105,1.467,blue?1.794:1.875,blue?[.338,-13.312]:[1.341,-7.831])
  classRows(r,blue,name)
  m.box(X,r.h-.195,z+4.079,.085,.39,.086,ink,STEEL)
  m.box(X,r.h-.503,z+4.097,.543,.235,.47,0xaeb3ae,PAINT)
  m.box(X+.155,r.h-.494,z+3.859,.095,.097,.043,0xffffd9,LIGHT)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const u=X+(j-1)*2.612,v=z+1.662+i*2.284
    m.box(u,r.h-.027,v,1.297,.073,.663,0xb5b4b3,STEEL)
    m.box(u,r.h-.073,v,1.211,.028,.573,0xf3f8ff,LIGHT)
  }
  const door=blue?1.539:3.712
  for(const [u,v] of blue?[[door,-11.947],[door,-4.397]]:[[door,-3.77],[2.024,3.072]]){
    r.label(name,u+.111,2.676,v,1.018,.284,half,0x222e37,ivory)
    r.label('EXIT',u-.113,2.676,v,.649,.221,-half,0x92272c,ivory)
  }
  r.label(name,X,2.961,z+.187,1.292,.272,0,ink,ivory)
}
