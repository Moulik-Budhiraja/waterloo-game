import {local,segments,type Pt,type Ring} from './geo.ts'
import {Batch,PAINT,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import type {Court} from './park-plan.ts'

export const charcoal=0x343c3f,aluminium=0xb4b9ba,cedar=0xaf7c55,cream=0xe6e2ce,evergreen=0x36594a

export function fixture(site:CampusProps,[x,z]:Pt,yaw:number,draw:(m:Batch)=>void,y=site.plan.terrain.at(x,z)){
  site.add(x,z,m=>m.frame(x,y,z,yaw,()=>draw(m)))
  return y
}
export function raised(site:CampusProps,p:Pt,h:number):V{
  return [p[0],site.plan.terrain.at(...p)+h,p[1]]
}
// Subdivide surface paint so a stripe follows the same grade as the player.
export function stripe(site:CampusProps,m:Batch,p:Ring,w:number,color:number,h=.026,step=1.77){
  for(const [a,,len,yaw] of segments(p)){
    const n=Math.ceil(len/step)
    const q=(i:number,side:number)=>raised(site,local(...a,yaw,i*len/n,side*w*.5),h)
    for(let i=0;i<n;i++)m.quad(q(i,1),q(i+1,1),q(i+1,-1),q(i,-1),color,PAINT)
  }
}
export function arc(x:number,z:number,r:number,n=48,start=0,end=Math.PI*2):Ring{
  return Array.from({length:n+1},(_,j)=>{
    const a=start+(end-start)*j/n
    return [x+r*Math.cos(a),z+r*Math.sin(a)]
  })
}
// The green sunburst inset recurs in the concrete of Bauer's entrance and
// at centre court. The cutouts between rays show the pavement underneath.
export function sunburst(m:Batch,x:number,z:number,y:number,r:number){
  const color=0x668f79,n=22
  const p=(a:number,d:number):V=>[x+Math.cos(a)*d*r,y,z+Math.sin(a)*d*r]
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,t=Math.PI/n
    m.quad(p(a,.43),p(a+t*.32,.84),p(a-t*.62,1),p(a-t*2,.43),color,PAINT)
  }
}
export function bleachers(site:CampusProps,[x,z]:Pt,yaw:number,w=4.55,rows=4){
  const step=.59,d=rows*step
  const h=fixture(site,[x,z],yaw,m=>{
    const legs=Math.ceil(w/1.83)
    for(let i=0;i<rows;i++){
      const v=d*.5-step*(i+.5),y=.461+i*.23
      m.box(0,y,v,w,.068,.277,0xc4c8ca,STEEL)
      m.box(0,y-.391,v+.283,w,.051,.263,aluminium,STEEL)
      m.box(0,y-.014,v+.14,w,.039,.018,cream)
      for(let j=0;j<=legs;j++){
        const u=(w-.58)*(j/legs-.5)
        m.box(u,(y-.17)*.5,v,.059,y+.094,.064,charcoal,STEEL)
        m.box(u,y-.082,v,.071,.105,.27,charcoal,STEEL)
        m.box(u,y-.443,v+.27,.064,.087,.644,charcoal,STEEL)
        if(i+1<rows)m.tube([u,y-.408,v],[u,y+.141,v-step],.031,.031,charcoal,6)
      }
    }
    if(rows>=4){
      for(const s of [-1,1])m.box(s*(w*.5-.19),rows*.115+.34,-d*.5,.053,rows*.23+.88,.057,charcoal)
      for(const v of [.445,.761])m.box(0,rows*.23+v,-d*.5,w-.35,.039,.053,charcoal)
    }
  })
  site.physics.outdoor.box(x,z,w,d,yaw,h-.31,.632+rows*.23)
  for(let i=-2;i<=2;i++){
    const p=local(x,z,yaw,i*w*.172,(d-step)*.5)
    site.seat(p[0],h,p[1],yaw)
  }
}
export function picnicTable(site:CampusProps,p:Pt,yaw:number,metal=false,width=2.14,base?:number){
  const y=fixture(site,p,yaw,m=>{
    const c=metal?charcoal:cedar,kind=metal?STEEL:WOOD
    for(const s of [-1,1]){
      const x=s*width*.338,frame=metal?charcoal:0x747f80
      for(const v of [-1,1]){
        m.tube([x,-.117,v*.714],[x,.721,-v*.166],.049,.049,frame,7,STEEL)
        m.box(x,.327,v*.39,.085,.082,.949,frame,STEEL)
      }
      m.box(x,.695,0,.109,.075,.815,frame,STEEL)
      m.box(0,.431,s*.686,width,.048,.34,c,kind)
      for(let i=0;i<3;i++)m.box(0,.456,s*.686+.108*(i-1),width,.017,.102,c,kind)
    }
    if(metal){
      m.box(0,.748,0,width,.076,.813,charcoal,STEEL)
      for(let i=-11;i<=11;i++)m.box(i*width/24,.789,0,.034,.013,.795,0x475054,STEEL)
    }else for(let i=-3;i<=3;i++)m.box(0,.76,i*.117,width,.063,.11,tint(cedar,.94+(i&1)*.097),WOOD)
  },base)
  site.picnic(p[0],y,p[1],yaw)
  site.physics.outdoor.box(...p,width,1.605,yaw,y-.21,.996)
}
export function bench(site:CampusProps,p:Pt,yaw:number,width=2.02,metal=true){
  const y=fixture(site,p,yaw,m=>{
    for(const side of [-1,1]){
      const x=side*(width*.5-.226)
      m.box(x,.198,0,.062,.529,.359,charcoal)
      m.tube([x,.27,-.169],[x,.81,-.25],.032,.032,charcoal)
      m.box(x,.012,0,.133,.058,.565,charcoal)
      if(metal){
        m.box(x,.637,-.04,.05,.041,.484,charcoal)
        m.box(x,.534,.169,.05,.233,.054,charcoal)
      }
    }
    const n=metal?11:5
    for(let i=0;i<n;i++){
      const c=metal?0x343c40:cedar,kind=metal?STEEL:WOOD
      m.box(0,.452,(i+.5)*.458/n-.229,width,.042,.406/n,c,kind)
      m.box(0,.471+(i+.5)*.397/n,-.183-.057*(i/n),width,.347/n,.032,c,kind)
    }
  })
  for(const d of [-.452,.452]){
    const [x,z]=local(...p,yaw,d,0)
    site.seat(x,y,z,yaw)
  }
  site.physics.outdoor.box(...p,width,.47,yaw,y-.18,1.032)
}
export function parkSign(site:CampusProps,p:Pt,yaw:number,title:string,body:string){
  const w=1.003,h=1.831,base=0x203b47
  const y=fixture(site,p,yaw,m=>{
    m.box(0,.83,0,w,h,.153,base,STEEL)
    m.box(0,1.258,.081,w*.873,.018,.012,0xd9d695)
    m.frame(-.269,1.589,.083,0,()=>{
      m.box(0,0,0,.125,.075,.008,0xd9d695)
      m.tri([-.087,.035,0],[.087,.035,0],[0,.104,0],0xd9d695)
      m.box(0,-.017,.006,.044,.052,.009,base)
    })
    site.gfx.poster.sign(m,title,0,1.401,.083,.909,.194,0,base,cream)
    site.gfx.poster.sign(m,body,0,1.098,.083,.905,.11,0,base,cream)
    site.gfx.poster.sign(m,'Waterloo',.126,.259,.084,.577,.108,0,base,cream)
  })
  site.physics.outdoor.box(...p,w,.164,yaw,y-.21,h+.24)
}
export function support(site:CampusProps,s:Court,x:number,z:number,r=.117,h=2.7){
  const p=s.at(x,z)
  site.physics.outdoor.circle(...p,r,site.plan.terrain.at(...p)-.22,h+.25)
}
export function pad(m:Batch,w:number,d:number){
  m.box(0,-.112,0,w,.272,d,0xbcbdb4,STONE)
}
