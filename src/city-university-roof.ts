import {courtPoint,courtUnits,courtYaw,brown,gols} from './city-court-plan.ts'
import {type Batch,BRICK,GLASS,PANEL,ROOF,SLATS,STEEL,STONE,type V} from './mesh.ts'
import type {Layout} from './layout.ts'
import type {Signs} from './graphics.ts'
import {market,marketUnits,marketYaw,marketPoint,arcade} from './city-university-plan.ts'
import {half,pi} from './furniture.ts'

const shingles=0x60564d,stone=0xc1a586,brick=0xba8f69,trim=0xe7dcca
const white=0xf1e8dc,iron=0x393637,smoke=0x676763

// Each pitch runs from the eave to either the ridge or the edge of a
// recessed equipment well. Intersecting wings belong to one shared roof.
function hip(m:Batch,x0:number,z0:number,x1:number,z1:number,y:number,cap:number,run:number,bevel=0,finish=shingles,well=false){
  const rect=(h:number,d:number):V[]=>[[x0+d,h,z1-d],[x1-d,h,z1-d],[x1-d,h,z0+d],[x0+d,h,z0+d]]
  const a=rect(y,0),b=rect(cap,run)
  // The supermarket roof ends at the diagonal tower. Trim both pitches
  // at the plane of the arch, including fascia and hip flashing.
  const cut:V=[x0+bevel*.5,y+(cap-y)*bevel*.5/run,z1-bevel*.5]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const start:V=i===0?[x0+bevel,y,z1]:a[i],end:V=j===0?[x0,y,z1-bevel]:a[j]
    const [x,,z]=start,[u,,v]=end
    const w=Math.hypot(u-x,v-z)
    const yaw=Math.atan2(z-v,u-x)
    if(well&&i===2)cutPitch(m,x0,z0,x1,y,cap,run,finish)
    else m.quad(start,end,b[j],b[i],finish,ROOF)
    if(bevel&&i===0)m.tri(start,b[i],cut,finish,ROOF)
    if(bevel&&j===0)m.tri(end,cut,b[j],finish,ROOF)
    m.box((x+u)*.5,y-.129,(z+v)*.5,w,.267,.123,trim,STEEL,yaw)
    m.box((x+u)*.5,y-.036,(z+v)*.5,w+.069,.092,.167,0xa49a8c,STEEL,yaw)
    m.tube(i?start:cut,b[i],.077,.068,0x6b5e55,6,ROOF,false)
  }
  m.quad(b[0],b[1],b[2],b[3],0x69615e,ROOF)
}
function gable(m:Batch,x:number,y:number,z:number,w:number,h:number,d:number,a=0,c=trim){
  const half=w*.5
  m.frame(x,y,z,a,()=>{
    m.tri([-half,-.073,0],[half,-.073,0],[0,h-.018,0],c,SLATS)
    for(const s of [-1,1]){
      const u=s*half
      const left=s<0?u:0,right=s>0?u:0
      const low=s<0?0:h,hi=s<0?h:0
      m.quad([left,low,.144],[right,hi,.144],[right,hi,-d],[left,low,-d],shingles,ROOF)
      m.tube([u,-.023,.142],[0,h,.142],.119,.118,trim,4,STEEL,false)
      m.tube([u,.023,.098],[0,h+.037,.098],.079,.076,0xa08b73,4,STEEL,false)
    }
    for(let t=.077;t<h;t+=.126){
      const width=(1-t/h)*w-.12
      if(width>.053)m.box(0,t,.019,width,.017,.022,c===trim?0xb0a592:iron)
    }
  })
}
function dormer(m:Batch,x:number,y:number,z:number,a=0){
  m.frame(x,y,z,a,()=>{
    const w=1.703
    m.box(0,.737,-1.29,w,1.536,2.581,trim,SLATS)
    m.face(0,.734,.024,1.096,1.205,0x536275,GLASS)
    for(const u of [-.563,0,.563])m.box(u,.732,.059,.068,1.301,.091,white)
    m.box(0,.818,.062,1.109,.061,.091,white)
    gable(m,0,1.543,.001,1.978,.763,3.179)
  })
}

// Corner turrets have a brick arch, a recessed door, a soldier course
// and a skyline cap. The opening is hollow, with individual side piers.
export function arch(m:Batch,x:number,y:number,z:number,w:number,h:number,d:number,r:number,top:number,a=0){
  const width=w/2-r,split=r+width*.5
  m.frame(x,y,z,a,()=>{
    for(const dir of [-1,1])m.box(dir*split,h/2,-d*.5,width,h,d,brick,BRICK)
    const pt=(angle:number,rad:number,z:number):V=>[Math.cos(angle)*rad,top+Math.sin(angle)*rad,z]
    const n=18
    for(let i=0;i<n;i++){
      const u=i*pi/n,v=(i+1)*pi/n
      const p=pt(u,r,0),q=pt(v,r,0)
      const cover=(z:number)=>[pt(v,r,z),pt(u,r,z),[p[0],h,z],[q[0],h,z]] as [V,V,V,V]
      m.quad(...cover(0),brick,BRICK)
      const [a,b,c,e]=cover(-d)
      m.quad(b,a,e,c,brick,BRICK)
      m.quad(q,p,pt(u,r,-d),pt(v,r,-d),stone,PANEL)
      m.quad(pt(v,r,.018),pt(u,r,.018),pt(u,r+.146,.018),pt(v,r+.146,.018),i%2===0?0x986a47:0xb18758,BRICK)
    }
  })
}
function turret(m:Batch,signs:Signs,x:number,z:number,floor:number,h:number,a:number,name:string,bg:number,fg:number){
  const w=3.878
  arch(m,x,floor-.195,z,w,h+.195,.667,1.126,1.994,a)
  m.frame(x,floor,z,a,()=>{
    for(const s of [-1,1])m.box(s*1.817,h*.5,-1.193,.24,h,2.062,brick,BRICK)
    m.box(0,h-.129,-1.116,3.846,.201,2.077,brick,BRICK)
    m.box(0,h-.06,-1.056,4.013,.136,2.387,trim,STONE)
    m.box(0,3.623,.017,3.893,.137,.035,0x8b553d,BRICK)
    m.box(0,5.057,.066,1.946,1.891,.112,white,STEEL)
    signs.sign(m,name,0,5.056,.131,1.863,1.817,0,bg,fg,'shop')
  })
}
function condenser(m:Batch,x:number,z:number,y:number,w:number){
  m.box(x,y+.381,z,w,.769,w*.839,smoke,SLATS)
  m.box(x,y+.748,z,w+.074,.118,w*.873,0xc6bfb4,STEEL)
  m.post(x,y+.803,z,.075,w*.245,iron,12)
  m.post(x,y+.879,z,.014,w*.162,0x605e59,12)
  for(const side of [-1,1])m.box(x+w*.464*side,y+.394,z,.063,.653,w*.844,0xbbb9b1)
}
function covered(m:Batch,id:number,near:boolean,signs:Signs){
  if(id===market){
    // The 2018 laser gives eaves of 13.3 m, a 17 m well above the
    // dining run and 17.1 m over the supermarket. Heights use the same
    // 330 m datum as the ground and are independent of each lease sill.
    hip(m,-14.456,-38.357,40.424,-14.966,13.363,16.881,6.958)
    hip(m,15.683,-38.502,40.392,6.982,13.499,16.919,7.113,5.521)
    hip(m,28.939,-13.302,48.107,4.324,13.453,16.193,6.868)
    m.box(-13.292,12.925,-16.365,2.321,.173,2.978,trim,PANEL)
    m.box(-13.292,12.964,-14.867,2.358,.658,.181,trim,STEEL)
    m.box(-14.471,12.964,-16.365,.18,.658,3.003,trim,STEEL)
    gable(m,.214,13.403,-14.932,11.749,4.817,8.111)
    gable(m,-14.472,13.415,-25.527,5.151,2.167,4.506,-half)
    for(const z of [-11.506,-3.447])dormer(m,16.438,13.64,z,-half)
    dormer(m,9.087,13.542,-16.004)
    if(near){
      signs.sign(m,'ONNURI',.214,15.151,-14.873,4.689,1.161,0,trim,0x252529,'shop')
      equipmentCourt(m)
    }
    turret(m,signs,18.531,4.595,10.031,7.314,-pi/4,'Waterloo Market',0x1381ad,0xfff4e5)
  }else if(id===arcade){
    hip(m,29.045,1.788,86.58,20.512,12.924,17.389,9.099)
    m.box(67.441,13.021,1.495,38.275,.218,.712,trim,STEEL)
    // The rear service wing and the tea-shop roof meet above the return.
    hip(m,29.651,-6.365,48.335,18.655,13.088,17.781,8.964)
    m.box(30.014,12.639,19.329,2.151,.149,2.516,iron,PANEL)
    m.box(30.014,12.594,20.601,2.167,.668,.159,iron,STEEL)
    m.box(28.933,12.594,19.329,.153,.668,2.56,iron,STEEL)
    m.box(86.009,12.644,19.272,1.144,.141,2.532,iron,PANEL)
    m.box(86.009,12.594,20.601,1.173,.668,.159,iron,STEEL)
    m.box(86.615,12.594,19.321,.157,.668,2.553,iron,STEEL)
    gable(m,58.113,13.066,20.594,11.214,4.291,9.105,0,0x29534a)
    for(const x of [41.876,47.379,69.046,74.921])dormer(m,x,13.246,20.169)
    if(near){
      signs.sign(m,'bb.q VILLAGE',58.109,14.89,20.655,5.954,1.292,0,0x29534a,0xffe6ca,'shop')
      for(const x of [49.314,51.568,54.257,56.09,64.988,78.449])condenser(m,x,7.428,16.323,1.574)
    }
  }
}
export function universityRoof(m:Batch,l:Layout,signs:Signs,near:boolean){
  if(!l.b.entries||!marketUnits.has(l.b.id))return false
  if(courtUnits.has(l.b.id)){
    const [x,z]=courtPoint(0,0)
    m.frame(x,0,z,courtYaw,()=>westRoofs(m,l.b.id,near,signs))
    return true
  }
  const [x,z]=marketPoint(0,0)
  m.frame(x,0,z,marketYaw,()=>covered(m,l.b.id,near,signs))
  return true
}

// 150 University. In the 2018 survey the corner square rises above
// everything else. Its pyramidal cap reaches 22.4 m on the project datum.
function pizzaTower(m:Batch,signs:Signs){
  const v=2.038,base=10.469,top=20.316
  m.frame(-83.369,0,19.191,-pi/4,()=>{
    arch(m,0,base,v,4.074,top-base,.459,1.37,1.969)
    for(const s of [-1,1]){
      m.box(s*1.911,12.346,.751,.252,3.764,2.56,brick,BRICK)
      m.box(s*1.911,17.268,-.006,.252,6.098,4.069,brick,BRICK)
    }
    m.box(0,17.269,-1.918,3.838,6.098,.234,brick,BRICK)
    for(const y of [14.996,19.984]){
      m.box(0,y,.002,4.103,.183,4.104,0x965235,BRICK)
      m.box(0,y+.121,.002,4.127,.052,4.127,0xb38660,BRICK)
    }
    m.box(0,top-.077,.003,4.184,.179,4.182,trim,STONE)
    hip(m,-2.226,-2.226,2.226,2.226,top,22.421,2.196)
    signs.sign(m,'150',0,14.558,2.056,1.167,.516,0,brick,iron)
    m.box(0,16.564,v+.094,2.32,2.211,.191,0x126448,STEEL)
    signs.sign(m,'PIZZA NOVA',0,16.565,v+.197,2.307,2.207,0,0x126448,0xf1412c,'shop')
  })
}

function westRoofs(m:Batch,id:number,near:boolean,signs:Signs){
  if(id===gols){
    hip(m,-73.767,-35.038,-48.719,21.421,13.887,19.897,11.993)
    gable(m,-73.806,13.917,-15.574,13.731,5.517,12.321,-half)
    gable(m,-48.694,13.943,-15.376,13.633,5.451,12.379,half)
    dormer(m,-72.454,14.559,-23.996,-half)
    dormer(m,-72.501,14.564,-6.694,-half)
    dormer(m,-49.763,14.396,-23.692,half)
    dormer(m,-49.764,14.396,-4.704,half)
    if(near){
      for(const z of [-23.354,-17.881,-9.431,-5.052])condenser(m,-61.932,z,19.772,1.087)
      m.post(-62.191,19.707,-15.184,1.871,.241,smoke,10,.24,STEEL)
    }
  }else if(id===brown){
    hip(m,-86.232,-5.741,-49.037,22.059,13.967,18.811,9.661,4.489)
    hip(m,-68.441,.344,-25.658,22.349,13.871,18.933,10.094,0,shingles,true)
    gable(m,-56.342,14.046,22.449,10.393,5.302,10.846)
    dormer(m,-65.876,14.488,21.013)
    dormer(m,-40.581,14.464,21.172)
    if(near){
      for(const [x,z,y,w] of [[-75.113,10.123,18.884,1.069],[-71.293,9.563,18.873,1.221],
        [-65.613,9.437,18.891,1.268],[-56.962,1.406,17.783,1.283],[-41.103,10.941,18.948,1.381]]){
        condenser(m,x,z,y,w)
      }
    }
    pizzaTower(m,signs)
  }
}

// The horizontal strip inside the pitched roof is a sunken mechanical
// court. It retains the slope of the surrounding shingles up to a short
// upstand, then drops vertically to the equipment deck.
function equipmentCourt(m:Batch){
  const crest=17.939,floor=16.897
  const strip=(x:number,z:number,u:number,v:number,flared=true)=>{
    const length=Math.hypot(x-u,z-v),a=Math.atan2(z-v,u-x)
    m.frame((u+x)*.5,0,(z+v)*.5,a,()=>{
      const w=length*.5,d=flared?2.127:1.718
      m.quad([-w-d,floor,d],[w+d,floor,d],[w,crest,.052],[-w,crest,.052],shingles,ROOF)
      m.box(0,(floor+crest)/2,0,length+.08,crest-floor,.392,smoke,PANEL)
      m.box(0,crest,.032,length+.147,.052,.411,trim,STEEL)
    })
  }
  strip(30.098,-29.59,-5.99,-29.59)
  strip(-5.99,-29.59,-5.99,-23.792)
  strip(-5.99,-23.792,24.263,-23.792)
  strip(24.263,-23.792,24.263,-1.381)
  strip(24.263,-1.381,34.976,-1.381,false)
  strip(30.098,-1.988,30.098,-29.59)
  for(const x of [-4.018,-.391,3.864,8.697,14.542,19.358,25.617])condenser(m,x,-27.341,floor,1.767)
  for(const z of [-19.593,-13.889,-10.837,-7.167,-5.536])condenser(m,27.636,z,floor,1.447)
}

// A second equipment well interrupts the north pitch above the kitchen.
function cutPitch(m:Batch,x0:number,z0:number,x1:number,y:number,cap:number,run:number,finish:number){
  const z=z0+run,north=5.912,bottom=15.572
  const a=-44.984,b=-39.853,d=north-z0,h=y+(cap-y)*d/run
  m.quad([x1,y,z0],[x0,y,z0],[x0+d,h,north],[x1-d,h,north],finish,ROOF)
  m.quad([x1-d,h,north],[b,h,north],[b,cap,z],[x1-run,cap,z],finish,ROOF)
  m.quad([a,h,north],[x0+d,h,north],[x0+run,cap,z],[a,cap,z],finish,ROOF)
  for(const x of [a,b]){
    const wall:V[]=[[x,bottom,north],[x,h,north],[x,cap,z],[x,bottom,z]]
    if(x===b)wall.reverse()
    m.quad(wall[0],wall[1],wall[2],wall[3],0x5d5658,PANEL)
  }
  m.box((a+b)/2,(cap+bottom)/2,z,b-a,cap-bottom,.083,smoke,PANEL)
  m.box((a+b)/2,(h+bottom)/2,north,b-a,h-bottom,.062,smoke,PANEL)
  m.horizontal((a+b)/2,bottom,(north+z)/2,b-a,z-north,iron,ROOF)
  for(const x of [-43.872,-42.213,-40.887]){
    for(const v of [6.832,8.931])condenser(m,x,v,v<7?15.686:15.798,v===6.832?1.331:1.232)
  }
}
