import {LIGHT,PAINT,PLASTER,STEEL,WOOD,type Batch,type Color,type V} from './mesh.ts'
import {U,V as depth} from './city-gallery-plan.ts'
import type {Room} from './room.ts'

const tau=Math.PI*2,pi=Math.PI,half=pi/2
const ink=0x39383a,white=0xeeeae1,label=0xe8e2d9,glaze=0x225d70
export const glazes=[glaze,0xce8153,0x719388,0xd5af61,0x985163,0x368b99,0xb34435,0x6b507f,0x4f658d,0xcdd4ce]
const forms=[
  [[0,.43],[.03,.48],[.09,.46],[.16,.73],[.34,.96],[.52,1],[.73,.84],[.86,.48],[.94,.35],[1,.39]],
  [[0,.32],[.044,.34],[.104,.323],[.31,.45],[.61,.66],[.81,.85],[.891,1],[.972,1],[1,.953]],
  [[0,.39],[.055,.405],[.11,.536],[.26,.661],[.463,.731],[.594,.668],[.679,.496],[.733,.301],[.783,.257],[1,.273]],
  [[0,.36],[.047,.38],[.119,.309],[.33,.474],[.51,.83],[.66,1],[.76,.94],[.84,.726],[.953,.518],[1,.519]]
]

// A continuous thrown profile. Normals and the turned lip are shared at
// each ring so a glint moves across the silhouette as the visitor passes.
export function vessel(m:Batch,x:number,y:number,z:number,r:number,h:number,index:number,col:Color,detail=12,warp=0){
  const src=forms[index%forms.length],rim=src.at(-1)![1]
  const thickness=Math.min(.093,.008/r)
  const rings=src.concat([[1.012,rim-thickness*.52],[1,rim-thickness]],src.slice(-4,-1).reverse().map(([s,f])=>[s,f-thickness]))
  const stride=detail+1,base=m.kinds.length
  for(const [i,[v,radius]] of rings.entries()){
    const [ya,ra]=rings[Math.max(0,i-1)],[yb,rb]=rings[Math.min(rings.length-1,i+1)]
    const dh=(yb-ya)*h,dr=(rb-ra)*r,len=Math.hypot(dh,dr)||1
    const inside=i>src.length,edge=i===src.length
    const colour=edge?index%3===1?0xd6af69:0xdad9ce:!inside&&i===3&&index%2?0x593937:col
    for(let j=0;j<=detail;j++){
      const a=tau*j/detail,c=Math.cos(a),s=Math.sin(a)
      const lobe=warp*v*(.52*Math.sin(5*a+index)+.46*Math.cos(a-.867))
      const width=radius*r*(1+lobe)
      const p:V=[x+width*s,y+h*(v+.63*lobe*v),z+width*c]
      m.add(p,[s*dh/len,-dr/len,c*dh/len],colour,PAINT,a*r,v*h,inside?.48:i<2?.79:1)
      if(j&&i){
        const k=base+i*stride+j
        m.indices.push(k-stride-1,k-stride,k-1,k-stride,k,k-1)
      }
    }
  }
  const [v,w]=rings.at(-1)!
  m.post(x,y+h*v-.015,z,.015,w*r,0x483e34,detail,w*r)
}

export function mount(r:Room,x:number,z:number,w:number,h:number,d=w,caseTop=0,dark=false){
  const {m,glass}=r
  const body=dark?0x343235:white
  m.box(x,.047,z,w-.073,.094,d-.073,ink)
  m.box(x,(h+.06)/2,z,w,h-.06,d,body,PLASTER)
  m.box(x,h-.018,z,w+.011,.036,d+.011,body,PLASTER)
  m.box(x,h-.159,z+d*.5+.008,.214,.079,.009,label)
  for(let j=0;j<3;j++)m.box(x-.025,h-.141-.015*j,z+d*.5+.014,.158-.023*j,.005,.003,j===0?ink:0x98938a)
  if(caseTop){
    const y=h+caseTop/2
    for(const k of [-1,1]){
      glass.face(x,y,z+k*d*.5,w,caseTop,0xc4d6d9,pi*(k<0?1:0))
      glass.face(x+k*w*.5,y,z,d,caseTop,0xc4d6d9,half*k)
      m.box(x,y+caseTop*.5,z+k*d*.5,w,.012,.011,0x94a9a7,STEEL)
      for(const b of [-1,1])m.box(x+k*w*.5,y,z+b*d*.5,.009,caseTop,.009,0xa3b2ad,STEEL)
    }
    glass.horizontal(x,h+caseTop,z,w,d,0xb4bdb9)
  }
  r.block(x,z,w,d,0,h+Math.max(.411,caseTop))
}

function round(r:Room){
  const {m}=r,x=U(2308),z=depth(772)
  mount(r,x,z,1.457,.612)
  for(const [i,[u,v,h,d]] of [[0,0,.881,.48],[-.222,.296,.638,.276],[.306,-.34,.413,.248],[.291,.331,.377,.22]].entries()){
    vessel(m,x+u,.618,z+v,d,h,i+1,i===0?0x116782:i===1?0xda7242:0xb13f5b,28,.313)
  }
  for(let i=0;i<11;i++){
    const a=i*tau/11,c=Math.cos(a),s=Math.sin(a),h=.89+.61*Math.sin(a*i+17)**2
    let p:V=[x+s*.084,.714,z+c*.089]
    for(let j=1;j<=8;j++){
      const t=j/8,b=a+1.331*t,R=.297*t+.122*Math.sin(t*pi)
      const q:V=[x+Math.sin(b)*R,.739+t*h,z+Math.cos(b)*R]
      m.tube(p,q,.055-.032*t,.051-.032*t,i%3===0?0xd89032:0x2e9e9e,7,PAINT,j===8)
      p=q
    }
  }
  m.box(U(2326),1.551,depth(679.5),1.598,.935,.063,0x365a62)
  r.label('GIFTED',U(2326),1.775,depth(681),1.353,.307,0,0x365a62,white)
  r.label('Glass',U(2326),1.441,depth(681),.816,.174,0,0x365a62,0xd4b370)
  for(const i of [3,8,13,26,31,36,40]){
    const a=tau*i/48
    const u=x+Math.sin(a)*3.113,v=z+Math.cos(a)*3.113
    m.box(u,2.882,v,.214,.081,.322,ink,STEEL,a)
    m.post(u,2.724,v,.131,.071,0xffebbb,10,.078,LIGHT)
  }
}

export function bench(r:Room,x:number,z:number,a:number){
  for(const k of [-1,1]){
    const [u,v]=[x+.792*k*Math.cos(a),z-.792*k*Math.sin(a)]
    r.m.box(u,.202,v,.106,.402,.408,ink,STEEL,a)
  }
  for(const k of [-1,0,1]){
    r.m.box(x+.172*k*Math.sin(a),.426,z+.172*k*Math.cos(a),2.32,.115,.157,0x92603a,WOOD,a)
    r.seat(x+.674*k*Math.cos(a),z-.674*k*Math.sin(a),a)
  }
  r.block(x,z,2.308,.519,a,.478,false)
}

// The exhibition titles correspond to the 2026 programme. These are
// original pieces in the same media and scales, including the series of
// wall-mounted enamels and the blown-glass cases at the garden windows.
export function collection(r:Room){
  const m=r.m
  round(r)
  for(const [j,[x,z,w,h,c]] of [[1638,622,.786,.931,.715],[1715,679,.851,.834,0],
    [1605,563,.572,.808,0],[1837,737,1.218,.93,0],[1736,536,.559,1.038,.72]].entries()){
    const u=U(x),v=depth(z)
    mount(r,u,v,w,h,w,c)
    vessel(m,u,h+.017,v,w*.286,j%2?.417:.33,j,glazes[(j+2)%10],24,.087)
  }
  const panelX=U(1642),panelZ=depth(837)
  m.box(panelX,1.838,panelZ,4.872,3.661,.128,0xe6dfce,PLASTER)
  m.box(panelX,1.789,panelZ-.074,4.584,.099,.032,0x6b8c64)
  for(let i=0;i<9;i++){
    const u=panelX+(i-4)*.455,y=1.791+.321*Math.cos(i*1.788)
    const d=.158+.057*Math.sin(i*.75)**2
    const a:V=[u,y,panelZ-.069],b:V=[u,y,panelZ-.133]
    m.tube(a,b,d*.47,d,0x9b7a49,21,STEEL)
    m.tube(b,[u,y,panelZ-.17],d*.957,d*.715,glazes[i%4+1],21,PAINT)
    m.tube([u,y,panelZ-.171],[u,y,panelZ-.19],d*.533,d*.404,0x48795d,17,PAINT)
  }
  r.label('VERDANT STRATA',panelX,2.78,panelZ-.068,2.997,.362,pi,0xe6dfce,0x2c5544)
  bench(r,U(1802),depth(822),pi)
  // Individual cases stand between the narrow piers of the Shantz hall.
  for(const [i,x] of [2202,2332,2470,2594,2720,2846,2971,3097].entries()){
    const u=U(x),z=depth(i<2?434:416)
    mount(r,u,z,.832,.953,.821,i%2?.864:0)
    vessel(m,u,.966,z,.266,.31+.299*Math.sin(i*1.3)**2,i,glazes[(1+3*i)%10],24,.153)
  }
  bench(r,U(2596),depth(816),pi)
  for(const [j,[x,z]] of [[2882,772],[2992,732],[2789,745],[2540,706]].entries()){
    const u=U(x),v=depth(z),h=j===1?.497:.855
    mount(r,u,v,j===1?1.375:.883,h,.865,0,j%2===0)
    vessel(m,u,h+.011,v,.336,j===1?.913:.555,j,glazes[j+3],22,.235)
  }
}
