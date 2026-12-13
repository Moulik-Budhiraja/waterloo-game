import {board} from './classroom.ts'
import {half,pi} from './furniture.ts'
import {local,random} from './geo.ts'
import {PAINT,STEEL} from './mesh.ts'
import type {Room} from './room.ts'

// A representative six-pod arrangement of the loose trapezoid tables.
// The wheels, writing surfaces around the perimeter and carpet remain
// in place irrespective of which way a group turns their chairs.
export function pods(r:Room,x:number,z:number,a:number,w:number,d:number,n:number,name:string){
  const {m}=r
  const randomize=random(5503+n)
  const place=(u:number,v:number)=>local(x,z,a,u,v)
  const biology=r.l.b.ref==='B2'
  for(const s of [-1,1]){
    if(biology&&s<0)continue
    for(const v of [-.181,.19])board(r,...place(s*(w/2-.088),d*v),a-s*half,d*.315,false,1.558)
  }
  board(r,...place(0,d*.5-.064),a+pi,w*.695,false,1.558)
  const cols=w>9.12?3:2,rows=6/cols
  const step=Math.min(3.299,(w-.724)/cols),gap=Math.min(3.811,(d-2.374)/rows)
  const scale=Math.min(1,step/2.961,gap/3.029)
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const [X,Z]=place((i-(cols-1)*.5)*step,.485+(j-(rows-1)*.5)*gap)
    const W=.632*scale,D=.933*scale
    m.frame(X,0,Z,a,()=>{
      for(const s of [-1,1])for(const t of [-1,1]){
        const c=s*(W-.104)*.5,b=t*(D-.104)*.5
        m.box(c,.731,b,W-.11,.046,D-.109,0xbdc0bd,PAINT)
        m.box(c,.7,b,W-.129,.024,D-.115,0x4d5357)
        for(const u of [-1,1])for(const v of [-1,1]){
          const U=c+u*(W-.238)*.5,V=b+v*(D-.249)*.5
          m.box(U,.379,V,.04,.626,.047,0x818381,STEEL)
          m.box(U,.055,V,.061,.09,.053,0x2d3132)
        }
      }
    })
    r.block(X,Z,2*W-.208,2*D-.208,a,.755,false)
    for(const side of [-1,1]){
      function chair(u:number,v:number,yaw:number){
        const [U,V]=local(X,Z,a,u,v)
        r.prop('chair-blue',U,V,yaw,.01,.935,name)
        if(randomize()<.176)r.patron('study',U,V,yaw)
        else r.seat(U,V,yaw)
      }
      for(const h of [-.578,0,.578])chair((W+.193)*side,h*scale,a-half*side)
      if(n===48||side===1)chair(0,side*(D+.2),a+(side>0?pi:0))
    }
    if(randomize()<.59)r.prop('laptop',X,Z,a+half,.761,.913)
  }
}
