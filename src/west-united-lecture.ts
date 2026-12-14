import type {Room} from './room.ts'
import type {Pt,Ring} from './geo.ts'
import {LIGHT,PANEL,PLASTER,STEEL,TILE,WOOD} from './mesh.ts'
import {presentation} from './lecture.ts'
import {light} from './park-club-kit.ts'
import {guard} from './stairs.ts'
import {locked,partition} from './west-college.ts'
import {panelLights} from './west-furnish.ts'
import {cream,iron,half,pi} from './west-shell.ts'
import {uRise} from './west-united-plan.ts'

export const auditorium:Ring=[[23.654,-9.087],[23.654,8.953],[41.394,8.953],[41.394,-9.087]]
const axis=32.524,wall=0xe4ded5,riser=uRise/10,stone=0xcac2b6,silver=0x929598,maple=0xe7bd79
const mid=.586,rear=1.684,edge=7.56,side=8.65

// UW's UTD 105 tour, top view. The 11 desktops in each half extend
// from the centre aisle to successively longer arcs. At the back the
// centre opening widens again to meet the double doors. Fit radii to the
// setbacks at the outer tips, keeping the original 250 fixed places.
const radius=(i:number)=>12.374+i*1.137
const centre=(i:number)=>-5.319+1.177*i
const setback=(i:number,x:number)=>radius(i)-Math.sqrt(radius(i)**2-x*x)
const step=(i:number,x:number)=>centre(i)-.321-setback(i,x)
const height=(i:number)=>Math.max(0,Math.min(10,i))*riser
function desk(r:Room,i:number,s:number){
  const {m}=r,y=height(i)+.012
  const R=radius(i),z=centre(i),lo=i===10?rear:mid,hi=i===0?6.074:i===1?6.678:7.344
  const count=i===0?10:i===1?11:i===10?8:12
  const a0=Math.asin(lo/R),a1=Math.asin(hi/R)
  const at=(t:number,d=0):Pt=>{
    const a=a0+(a1-a0)*t
    return [axis+s*(R+d)*Math.sin(a),z-R+(R+d)*Math.cos(a)]
  }
  const panel=(t:number,h:number,d:number):[number,number,number]=>{
    const [x,z]=at(t,d)
    return [x,y+h,z]
  }
  for(let j=0;j<count;j++){
    const a=s>0?j/count:(j+1)/count,b=s>0?(j+1)/count:j/count
    const box=(l:number,h:number,d:number,f:number,c:number,k:number)=>{
      const p=panel(a,h,d),q=panel(b,h,d),u=panel(a,h,f),v=panel(b,h,f)
      const P=panel(a,l,d),Q=panel(b,l,d),U=panel(a,l,f),V=panel(b,l,f)
      m.quad(u,v,q,p,c,k);m.quad(P,Q,V,U,c,k)
      m.quad(Q,P,p,q,c,k);m.quad(U,V,v,u,c,k)
      if(j===(s>0?0:count-1))m.quad(P,U,u,p,c,k)
      if(j===(s>0?count-1:0))m.quad(V,Q,q,v,c,k)
    }
    box(.709,.754,-.221,.221,maple,WOOD)
    box(.263,.712,-.135,-.112,0x85898c,STEEL)
    const left=at(a),right=at(b)
    r.sight.line(r.world(...left),r.world(...right),.168,r.y+y+.419,r.y+y+.76,true,r.l)
  }
  for(let j=0;j<=4;j++){
    const [x,z]=at(.019+j*.2405,-.061)
    m.post(x,y,z,.71,.035,silver,8)
    m.post(x,y,z,.041,.089,silver,8,.071,STEEL)
  }
  r.row(()=>{
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,[x,z]=at(t,.577),a=pi+s*(a0+(a1-a0)*t)
      r.prop('chair-utd',x,z,a,y)
      if(r.rnd()<.154)r.patron('study',x,z,a,y)
      else r.seat(x,z,a,y)
    }
  })
}

function rake(r:Room){
  const {m}=r,base=r.y-(r.level===2?uRise:0)
  const barrier=(a:Pt,b:Pt)=>{
    const A=r.world(...a),B=r.world(...b)
    r.barriers.line(A,B,.046,base-.158,base+uRise+1.17,false,r.l)
    r.marks.push([...A,...B,1.075])
  }
  for(const s of [-1,0,1]){
    const x=axis+s*(side+edge)*.5,w=s?side-edge:2*mid
    const z0=step(1,s*edge),z1=step(11,s*edge)
    r.stairs.push({bottom:r.world(x,z0),top:r.world(x,z1),lower:1,width:w,y:base,rise:uRise,landing:0})
    if(r.level===2)continue
    for(let j=0;j<20;j++){
      const dz=(z1-z0)/20,z=z0+j*dz,y=riser*(j+1)/2
      m.box(x,y-riser/4-.012,z+dz*.5,w+.021,riser*.5+.024,dz+.005,stone,TILE)
      m.box(x,y+.005,z+.024,w-.024,.012,.053,0xd3cbc1,STEEL)
    }
    m.box(x,uRise-.063,(z1+8.972)/2,w+.017,.127,8.976-z1,stone,TILE)
  }
  // At the back the last bank starts farther from the centre stair.
  // The two short landings are part of the raised tread, open from both
  // the stair and the upper doors. Do not fence them off with the chairs.
  if(r.level===1)r.decks.push((x,z)=>{
    const d=Math.abs(x-axis)
    if(d<=rear&&d>=mid&&z>=step(10,d)&&z<=8.97)return uRise
  })
  for(const s of [-1,1]){
    const end=(x:number,i:number):Pt=>[axis+s*x,step(i,x)]
    barrier(end(mid,0),end(mid,10))
    barrier(end(mid,10),end(rear,10))
    barrier(end(rear,10),end(rear,11))
    barrier([axis+s*edge,step(0,6.2)],end(edge,11))
    for(let k=0;k<14;k++){
      const p=mid+(edge-mid)*k/14,q=mid+(edge-mid)*(k+1)/14
      const x=s>0?p:-q,X=s>0?q:-p
      const t=(u:number,y:number,j:number):[number,number,number]=>[axis+u,y,step(j,u)]
      for(const j of [0,11]){
        const f=(u:number)=>step(j,j?u:Math.min(6.2,Math.abs(u)))
        if(j===11&&q<=rear)continue
        const corner=j===11&&p<rear
        const left=corner&&s>0?rear:x,right=corner&&s<0?-rear:X
        barrier([axis+left,f(left)],[axis+right,f(right)])
      }
      if(r.level===2)continue
      for(let j=0;j<=10;j++){
        const h=height(j)+.011,l=height(j-1)
        const a=t(x,h,j),b=t(X,h,j),c=t(X,h,j+1),d=t(x,h,j+1)
        m.quad(d,c,b,a,stone,TILE)
        m.quad(t(X,l,j),t(x,l,j),a,b,stone,TILE)
        if(k===0||k===13){
          const f=k===0?mid*s:edge*s,Y=Math.max(-.019,l-.371)
          if(f===-mid||f===edge)m.quad(t(f,Y,j+1),t(f,Y,j),t(f,h,j),t(f,h,j+1),stone,TILE)
          else m.quad(t(f,Y,j),t(f,Y,j+1),t(f,h,j+1),t(f,h,j),stone,TILE)
        }
      }
      m.quad([axis+x,uRise,8.966],[axis+X,uRise,8.966],t(X,uRise,11),t(x,uRise,11),stone,TILE)
    }
    if(r.level===1)for(let i=0;i<=10;i++)desk(r,i,s)
  }
  r.zone('UTD 105',axis,1.138,17.441,15.463)
}

function presenter(r:Room,ceiling:number){
  const m=r.m
  // The four-panel whiteboard remains visible under the twin projections.
  m.box(axis,1.764,-8.886,12.782,1.531,.081,silver,STEEL)
  for(let i=0;i<4;i++){
    const x=axis+(i-1.5)*3.171
    m.box(x,1.764,-8.836,3.166,1.493,.028,0xe9e9e1)
  }
  m.box(axis,.998,-8.787,12.787,.046,.143,silver,STEEL)
  for(let i=0;i<4;i++)m.box(28.179+.148*i,1.043,-8.756,.12,.021,.027,[iron,0x425484,0x8b3534,0x38724a][i])
  for(const s of [-1,1]){
    const x=axis+3.182*s
    m.box(x,5.526,-8.758,5.848,.14,.194,cream)
    m.post(x,ceiling-.537,-.378,.524,.026,iron,7)
    m.box(x,ceiling-.563,-.378,.41,.172,.369,0xe3e2df)
    m.box(x+.066,ceiling-.571,-.571,.104,.081,.052,iron)
    m.box(x+.066,ceiling-.571,-.611,.054,.054,.039,0xfbfbeb,LIGHT)
  }
  presentation(r,axis-3.182,-8.813,0,5.749,3.901,3.031,[29.138,-8.151],0,[axis+3.182,-8.813])
  m.box(29.264,.527,-7.282,2.151,1.022,.815,0xcba16a,WOOD)
  m.box(29.264,1.076,-7.282,2.243,.082,.883,maple,WOOD)
  m.box(29.264,.121,-7.282,2.176,.219,.845,silver,STEEL)
  r.prop('display',28.835,-7.201,pi,1.124)
  m.box(29.781,1.206,-7.272,.467,.218,.347,cream)
  m.post(29.71,1.32,-7.272,.344,.018,iron,7)
  m.box(29.569,1.661,-7.272,.316,.061,.078,silver)
  m.post(29.432,1.563,-7.272,.106,.041,iron,7)
  r.block(29.264,-7.282,2.249,.899,0,1.687)
  r.block(axis,-8.905,12.789,.262,0,2.547)
}

function panels(r:Room,top:number){
  const {m}=r
  for(let j=0;j<6;j++){
    const z=-7.63+j*2.975
    for(let i=0;i<6;i++){
      const x=25.041+i*2.972
      light(m,x,top-.116,z,1.231,.61)
      for(const s of [-1,1])m.box(x,top-.153,z+s*.164,1.197,.016,.013,silver,STEEL)
      if(j%2===i%2&&j!==5){
        m.box(x,top-.02,z+1.451,.51,.047,.513,0x807364,STEEL)
        for(const w of [.466,.37,.284])m.box(x,top-.071+w*.066,z+1.451,w,.027,w,wall)
      }
    }
    for(const s of [-1,1]){
      const x=axis+s*8.67,y=3.096+j*.656
      m.box(x,y,z,.09,.467,.253,silver,STEEL)
      m.box(x-s*.049,y,z,.104,.471,.076,0xfff6e2,LIGHT)
    }
  }
}

export function lectureHall(r:Room){
  const upper=r.level===2,m=r.m,top=uRise+3.539
  rake(r)
  if(!upper){
    partition(r,[23.654,-9.151],[23.654,-8.539],wall)
    partition(r,[23.654,-6.713],[23.654,9.063],wall)
    partition(r,[23.654,9.001],[41.407,9.001],wall)
    m.box(23.654,3.151,-7.626,.175,1.973,1.91,wall,PLASTER)
    m.box(axis,top*.5,-9.041,17.672,top,.194,wall,PLASTER)
    m.slab(auditorium,top,cream,PANEL,[],true)
    m.box(41.318,top*.5,-.045,.127,top,18.031,wall,PLASTER)
    m.box(23.708,(top+2.224)*.5,-.045,.128,top-2.224,18.031,wall,PLASTER)
    m.horizontal(axis,.008,-6.611,17.652,4.727,stone,TILE)
    presenter(r,top)
    panels(r,top)
    r.zone('Lecture hall',axis,-7.578,17.7,2.533)
    r.label('EXIT',23.75,2.447,-7.626,.592,.208,half,0x208269)
    locked(r,23.742,-6.045,half,'',0x6c3727)
    locked(r,41.268,-7.943,-half,'',0x6c3727)
  }else{
    partition(r,[23.654,-9.116],[23.654,8.99],wall)
    r.wall([41.391,-8.992],[41.391,8.917],.122)
    r.wall([23.706,-8.992],[41.393,-8.992],.122)
    for(const s of [-1,1]){
      partition(r,[axis+s*1.848,8.998],[axis+s*8.87,8.998],0x514139,WOOD)
      m.box(axis+s*1.824,1.717,8.996,.063,3.424,.27,silver,STEEL)
      m.box(axis+s*1.863,1.081,9.427,.066,2.177,.874,0x713d2d,WOOD)
      r.wall([axis+s*1.863,8.991],[axis+s*1.863,9.872],.046,2.193)
      m.box(axis+s*1.811,.978,9.411,.047,.068,.766,silver,STEEL)
    }
    m.box(axis,2.218,8.998,3.734,.098,.234,silver,STEEL)
    r.glass.face(axis,2.882,8.998,3.636,1.251,0xb8c4c8)
    r.label('EXIT',axis,2.331,8.871,.55,.184,pi,0x208269)
    r.label('UTD 105',axis,2.516,9.131,1.296,.314,0,0x6d3d28)
    guard(r,32.141,0,12.589,14.767)
    guard(r,24.733,0,14.463,3.744,half)
    guard(r,18.913,0,16.336,11.599)
    guard(r,13.129,0,18.095,3.536,half)
    panelLights(r,32.684,10.864,4,1,4.289,0)
    r.label('UTD 105',22.079,2.65,8.241,1.364,.354,-half,0x7d4e33)
    r.zone('UTD 105',axis,10.452,17.992,3.103)
  }
  partition(r,[41.414,-1.773],[41.414,-9.116],wall)
}
