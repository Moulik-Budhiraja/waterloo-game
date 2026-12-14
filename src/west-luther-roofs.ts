import {segments,type Pt,type Ring} from './geo.ts'
import {GLASS,ROOF,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {atriumOutline,atriumEave,atriumTop,northPoint as N,southPoint as S,
  northTurn,southTurn,sunOutline,hallOutline,commonsRoof,sunEave,rotunda} from './west-luther-plan.ts'

const plaster=0xe5e5de,grey=0xadafb1,dark=0x544d4f,chestnut=0x6d4e49
const pale=0xc6c9c7,tar=0x8b8782
const at=(a:Pt,y:number):V=>[a[0],y,a[1]]

function inset(m:Batch,edge:Ring,ridge:Ring,wall:number,top:number,base:number,roof:number){
  for(let j=0;j<edge.length;j++){
    const k=(j+1)%edge.length
    const a=edge[j],b=edge[k],u=ridge[j],v=ridge[k]
    m.quad(at(a,wall),at(b,wall),at(v,top),at(u,top),roof,ROOF)
    m.quad(at(v,base),at(u,base),at(u,top),at(v,top),plaster,SLATS)
    m.tube(at(u,top),at(v,top),.074,.074,dark,5,STEEL,false)
  }
}
function vents(m:Batch,x:number,z:number,w:number,d:number,y:number,h:number,metal=grey){
  m.box(x,y+h*.5,z,w,h,d,metal,SLATS)
  m.box(x,y+h,z,w+.177,.133,d+.177,pale,STEEL)
  m.box(x,y+.082,z,w+.312,.189,d+.311,dark,STEEL)
}

// The apparent pitched roofs drain to a flat service deck between two
// high ridges. The north, entrance and south slopes have separate bearings.
const a=atriumOutline
const edge:Ring=[
  a[0],N(-72.644,-55.248),N(-72.644,-34.829),a[7],a[8],
  [-25.66,-19.658],[-26.094,-16.67],[-26.096,-6.543],[-25.621,-3.495],
  a[15],a[16],S(-68.116,12.649),S(-68.116,32.896),a[23],
  [-.912,29.184],[-.912,.608],[.113,-3.317],[.113,-19.367],a[33],a[34],a[35]
]
const ridge:Ring=[
  N(-17.93,-50.663),N(-67.964,-50.371),N(-67.964,-39.833),N(-24.587,-39.833),
  [-17.108,-23.341],[-18.642,-18.714],[-21.238,-15.711],[-21.138,-8.15],
  [-18.767,-4.267],[-17.108,.636],S(-20.362,17.285),S(-63.573,17.285),
  S(-63.573,27.818),S(-10.532,27.818),[-5.469,27.929],[-5.469,.458],
  [-.854,-3.878],[-.854,-19.263],[-4.362,-23.56],[-4.36,-40.221],[-9.917,-40.221]
]

function gable(m:Batch,w:number,h:number,d:number,y=atriumEave,col=plaster){
  const left:V=[-w*.5,y,.038],tip:V=[0,y+h,.038],right:V=[w*.5,y,.038]
  const x:V=[left[0],y,-d],z:V=[0,y+h,-d],r:V=[right[0],y,-d]
  m.tri(left,right,tip,col,SLATS)
  m.quad(left,tip,z,x,chestnut,ROOF)
  m.quad(tip,right,r,z,chestnut,ROOF)
  m.tri(x,z,r,chestnut,ROOF)
  for(const end of [left,right]){
    m.tube(end,tip,.113,.113,grey,5,STEEL,false)
    m.tube([end[0],y-.057,.096],[0,y+h-.057,.096],.069,.069,plaster,5,STEEL,false)
  }
  m.box(0,y-.048,-d*.5,w+.043,.161,d,plaster,STEEL)
}
function atrium(m:Batch,detail:number){
  const y=atriumEave
  m.slab(atriumOutline,12.364,tar,ROOF)
  inset(m,edge,ridge,y,atriumTop,12.339,chestnut)
  m.box(-1.251,12.212,14.375,1.56,.415,29.506,plaster,STEEL)
  m.box(-12.362,12.396,-11.511,31.765,.182,16.763,grey,ROOF)
  for(const [x,z,w,h,d,a] of [
    [-28.683,-11.533,16.287,4.436,7.382,-Math.PI/2],
    [2.716,-11.533,10.518,2.472,4.31,Math.PI/2]
  ])m.frame(x,0,z,a,()=>gable(m,w,h,d))
  if(!detail)return
  for(const [turn,u,v,n,x0,z0,front] of [
    [northTurn,-72.944,-44.973,3,-54.653,-55.885,-34.437],
    [southTurn,-68.317,22.589,3,-51.008,33.242,12.177]
  ]){
    m.frame(0,0,0,turn,()=>{
      m.frame(u,0,v,-Math.PI/2,()=>gable(m,7.021,2.834,4.109))
      for(let i=0;i<n;i++)m.frame(x0+i*10.669,0,z0,z0<0?Math.PI:0,()=>gable(m,5.367,2.134,3.617))
      m.frame(x0,0,front+(front<0?2.877:-2.877),front<0?0:Math.PI,()=>gable(m,11.082,3.891,7.273))
      m.frame(x0+10.675,0,front,front<0?0:Math.PI,()=>gable(m,5.4,2.232,3.517))
      for(let j=0;j<3;j++){
        const x=x0+18.109+j*1.652
        vents(m,x,v+1.535,1.131,1.371,12.361,.922)
      }
      vents(m,x0,v,3.613,1.996,12.356,1.363)
    })
  }
  // The long glazed skylight and high ventilation bank are set into
  // separate parts of the flat roof, behind the clock gable.
  vents(m,-13.442,-11.538,10.331,2.976,12.36,3.018)
  m.box(-13.44,15.437,-11.538,9.999,.229,2.718,0x568387,GLASS)
  for(let i=0;i<6;i++)m.box(-17.996+1.817*i,15.564,-11.538,.146,.128,2.91,pale,STEEL)
  for(const s of [-1,1]){
    m.box(-11.783,13.708,-11.432+s*2.687,9.45,1.114,.106,dark,SLATS)
    for(const u of [-15.966,-11.728,-7.683])m.box(u,13.657,-11.43+s*2.76,.104,1.338,.173,plaster)
  }
  vents(m,-11.971,7.798,4.058,16.374,12.362,2.923)
  vents(m,-8.446,6.612,2.769,14.249,12.362,1.479)
  for(let j=0;j<2;j++){
    const y=15.354,x=-11.651,z=2.911+j*5.695
    vents(m,x,z,1.714,3.601,y,.733)
    for(const s of [-1,1])m.post(x,y+.795,z+s*.819,.588,.531,dark,9,.451,STEEL)
  }
}

function sunshine(m:Batch,detail:number){
  m.slab(sunOutline,sunEave,0xb8b7b3,ROOF)
  for(const [a,b,w,yaw] of segments(sunOutline,true)){
    m.box((a[0]+b[0])*.5,sunEave+.046,(a[1]+b[1])*.5,w+.215,.218,.216,plaster,STEEL,yaw)
  }
  const outer:Ring=[[38.133,5.83],[38.133,25.072],[58.766,25.072],[58.766,5.83]]
  const ridge:Ring=[[41.664,9.598],[41.664,21.274],[58.766,21.274],[58.766,9.598]]
  inset(m,outer,ridge,12.751,16.449,12.71,0x745746)
  m.slab(ridge,16.362,0xbbbcb8,ROOF)
  // On the rear, the two slopes continue to a short ridge over the
  // service end instead of returning to form a hip.
  const left=58.764,right=65.843
  for(const [z,t] of [[5.83,15.307],[25.072,15.942]]){
    const w0:V=[left,12.751,z],w1:V=[right,12.751,z],h0:V=[left,16.449,t],h1:V=[right,16.449,t]
    if(z<15)m.quad(w1,w0,h0,h1,0x745746,ROOF)
    else m.quad(w0,w1,h1,h0,0x745746,ROOF)
    m.tri(w1,h1,[right,12.751,t],plaster,SLATS)
  }
  m.box(62.31,16.417,15.628,7.105,.161,.729,dark,STEEL)
  if(!detail)return
  vents(m,44.375,16.231,1.019,3.621,16.362,1.364)
  vents(m,49.815,18.33,5.334,1.554,16.362,1.266)
  vents(m,53.143,-14.129,4.21,5.663,sunEave,2.791)
  vents(m,53.078,-18.586,4.111,3.269,sunEave,1.116)
  vents(m,56.892,55.859,3.111,2.374,sunEave,1.324)
  for(const z of [-14.233,29.365,46.221])vents(m,57.691,z,1.422,1.624,sunEave,.647)
}

function octagon(x:number,z:number,w:number,d:number):Ring{
  const q=.414214
  return [[-1,q],[-q,1],[q,1],[1,q],[1,-q],[q,-1],[-q,-1],[-1,-q]].map(([u,v])=>[x+w*u*.5,z+d*v*.5])
}

function lantern(m:Batch,detail:number){
  const [x,z]=rotunda,copper=0x73a798,trim=0x527a74
  const base=octagon(x,z,15.918,10.751),rim=octagon(x,z,5.214,5.235)
  inset(m,base,rim,4.694,6.916,6.872,copper)
  for(const [a,b,w,yaw] of segments(base,true)){
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
    m.frame(u,0,v,yaw,()=>{
      m.box(0,3.277,0,w+.038,2.842,.229,plaster,STONE)
      m.box(0,4.697,0,w+.127,.173,.381,copper,STEEL)
      if(!detail)return
      const n=Math.max(2,Math.round(w/.933))
      for(let i=0;i<n;i++)m.face(w*((i+.5)/n-.5),3.313,.121,w/n-.12,1.616,0x4e6466,GLASS)
    })
    if(detail)m.tube(at(a,4.705),[x+(a[0]-x)*.285,6.948,z+(a[1]-z)*.487],.06,.053,trim,5,STEEL,false)
  }
  for(const [a,b,w,yaw] of segments(rim,true)){
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
    m.frame(u,0,v,yaw,()=>{
      m.box(0,8.18,0,w+.052,2.684,.204,plaster,SLATS)
      if(!detail)return
      m.face(0,7.789,.106,1.293,1.181,0x413833,SLATS)
      for(let j=0;j<8;j++){
        const alpha=j*Math.PI/8,beta=alpha+Math.PI/8
        m.tri([0,8.361,.107],[.647*Math.cos(alpha),8.361+.624*Math.sin(alpha),.107],
          [.647*Math.cos(beta),8.361+.624*Math.sin(beta),.107],0x413833,SLATS)
      }
      for(let i=0;i<7;i++)m.box(0,7.346+i*.138,.138,1.303,.029,.06,trim,STEEL)
    })
  }
  const crown=(a:number,b:number)=>octagon(x,z,a,b)
  const hip=crown(5.716,5.716),cap=crown(2.912,2.912),tip=crown(.145,.145)
  inset(m,hip,cap,9.449,10.271,10.228,0x504548)
  inset(m,cap,tip,10.271,12.513,12.466,0x604d46)
  m.post(x,12.426,z,.618,.046,trim,6,.042,STEEL)
}

function commons(m:Batch,detail:number){
  m.slab(hallOutline,commonsRoof,0xb0aaa3,ROOF)
  for(const [a,b,w,yaw] of segments(hallOutline,true))
    m.box((a[0]+b[0])*.5,commonsRoof+.067,(a[1]+b[1])*.5,w+.071,.188,.216,plaster,STEEL,yaw)
  const outer:Ring=[[2.36,28.122],[2.36,47.897],[24.252,47.897],[24.252,28.122]]
  const ridge:Ring=[[5.907,31.67],[5.907,44.86],[21.268,44.86],[21.268,31.67]]
  inset(m,outer,ridge,1.981,3.989,3.857,0x856853)
  m.slab(ridge,3.867,grey,ROOF)
  lantern(m,detail)
  if(!detail)return
  for(const [u,v,w,d] of [[9.358,33.868,1.741,2.498],[14.146,34.348,1.49,3.461],[18.731,36.506,2.396,5.116]])
    vents(m,u,v,w,d,3.866,1.408)
  for(const [u,v] of [[4.811,8.392],[11.751,5.443],[8.214,19.842],[28.515,31.157],[31.171,43.447]])
    vents(m,u,v,1.191,2.166,commonsRoof,.943)
}

export function villageRoofs(m:Batch,detail:number){
  atrium(m,detail)
  sunshine(m,detail)
  commons(m,detail)
}
