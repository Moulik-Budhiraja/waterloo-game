import {Batch,PAINT,PLASTER,STEEL,STONE,WOOD,LIGHT,TILE,SLATS,type V} from './mesh.ts'
import {pi,half,ink,ivory,oak} from './furniture.ts'
import {hanging} from './library.ts'
import {kiosk} from './venues.ts'
import type {Room} from './room.ts'
const pink=0xc73363,rose=0x952546,teal=0x147c84,yellow=0xecaf1d
const end=0xe0ded4,darkBlue=0x142953,red=0xaf2139
const arch=(t:number)=>11.618+2.714*(1-t*t)

function clock(r:Room){
  const {m}=r
  r.block(21.985,-47.188,.567,.864,0,13.64)
  m.frame(21.985,0,-47.188,0,()=>{
    m.box(0,7.112,0,.505,14.224,.619,0xb8ac96,STONE)
    for(const y of [2.69,5.211,8.533,10.632]){
      m.box(0,y,.125,.565,.105,.841,0x8f8770,STEEL)
      m.tube([0,y,.51],[0,y,.794],.236,.221,0x656357,14,STEEL)
    }
    const brass=0xeab855,dark=0x996423
    m.tube([0,7.503,.292],[0,7.503,1.359],.151,.151,dark,14,STEEL)
    const p=(t:number,d:number,v=1.261):V=>[Math.sin(t)*d,7.503+Math.cos(t)*d,v]
    for(let i=0;i<48;i++){
      const a=i*pi/24,b=(i+1)*pi/24
      m.tube(p(a,1.393),p(b,1.393),.084,.081,brass,7,STEEL)
      if(i%3===0){
        m.tube(p(a,1.334),p(a,1.56),.047,.047,brass,5)
        m.tube(p(a,1.181,1.229),p(a,1.423),.026,.026,dark,6)
      }
    }
    for(let j=0;j<4;j++){
      const a=j*half
      m.tube(p(a,.099),p(a,1.391),.061,.046,brass,7)
    }
    for(const [a,d] of [[.672,1.076],[-1.217,.88]])m.tube(p(a,-.124,1.394),p(a,d,1.394),.063,.034,ink,5)
    m.tube([0,7.503,1.381],[0,7.503,1.507],.131,.124,brass,12)
    m.tube([0,3.559,.432],[0,3.559,.671],.656,.637,brass,24,STEEL)
    m.tube([0,3.559,.672],[0,3.559,.699],.516,.492,0xd3a02c,24,STEEL)
    for(const side of [-1,1])m.tube([.291*side,3.702,.539],[.485*side,7.052,.747],.024,.026,brass,6)
    // Suspended wing forms in the atrium.
    for(const s of [-1,1]){
      m.frame(5.411*s,5.774+s*.645,2.085,s*1.096,()=>{
        m.post(0,0,0,9.14,.008,ink,4)
        m.tube([0,0,-1.454],[0,0,1.2],.133,.231,0xdddcd7,11)
        m.tube([0,.043,1.132],[0,.321,1.871],.114,.089,0x363531,9)
        m.tube([0,.331,1.845],[0,.341,2.109],.135,.143,0x34332e,10)
        m.tube([0,.316,2.078],[0,.307,2.326],.078,.015,0x3d3327,7)
        for(const j of [-1,1])for(let k=0;k<14;k++){
          const z=.622-k*.1,b=1.721-.455*k/14
          m.tube([0,0,z],[b*j,.614,z-.296],.102,.097,0xe5e2d9,5)
          m.tube([b*j,.614,z-.296],[(b+1.034-k*.036)*j,.436,z-.877],.09,.039,k<8?0xcbc9c1:0x34363a,5)
        }
      })
    }
  })
}
function pipework(r:Room){
  const {m}=r
  // Paired magenta ducts turn at the roof into the exposed cross runs.
  for(const side of [-1,1])for(const j of [0,1]){
    const x=21.913+side*(11.317+j*1.304)
    const z=-46.099+j*.144
    r.barriers.circle(...r.world(x,z),.559,r.y,13.236)
    m.post(x,0,z,10.618,.555,pink,20,.555,PAINT)
    for(const y of [.114,3.265,6.898,10.046])m.post(x,y,z,.084,.583,rose,20,.585,PAINT)
    const p=(a:number):V=>[x,10.607+1.241*Math.sin(a),z+1.241*(1-Math.cos(a))]
    for(let k=0;k<9;k++)m.tube(p(k*pi/18),p((k+1)*pi/18),.551,.551,pink,15,PAINT)
    m.tube(p(half),[x,11.848,-38.336],.551,.551,pink,16,PAINT)
    m.tube([x,11.848,-38.336],[x+side*7.261,11.848,-38.336],.552,.552,pink,16,PAINT)
    for(const v of [-44.381,-41.668,-38.906])m.tube([x,11.848,v],[x,11.848,v+.087],.576,.576,rose,19,PAINT)
    if(j===0)m.tube([x,10.746,z],[x+side*7.145,10.746,z],.466,.466,pink,16,PAINT)
  }
  for(const side of [-1,1])for(const s of [-1,1]){
    const x=21.911+side*18.876
    for(const y of [3.103,6.891,10.484]){
      m.tube([x+s*.649,y,-74.844],[x+s*.649,y,-36.782],.049,.049,teal,9)
      for(let j=0;j<6;j++){
        const v=-73.631+j*6.759
        m.tube([x+s*.649,y,v],[x+s*.649,y,Math.min(v+5.132,-36.916)],.033,.033,0xfff9e7,8,LIGHT)
      }
    }
  }
  // Shallow vaulted centre roof and its gold trusses.
  const span=(t:number,v:number,dy=0):V=>[21.917+14.364*t,arch(t)+dy,v]
  for(let i=-13;i<13;i++){
    const a=i/13,b=(i+1)/13
    m.quad(span(a,-48.94),span(b,-48.94),span(b,-36.02),span(a,-36.02),0xd7d3c4,63)
    m.tube(span(a,-48.944,-.056),span(a,-36.008,-.056),.024,.024,0x928876,5)
    for(let j=0;j<5;j++){
      const z=-47.9+2.688*j
      m.tube(span(a,z,-.237),span(b,z,-.237),.064,.064,yellow,7)
      if(j%2===1)continue
      m.tube(span(a,z,-.966),span(b,z,-.966),.039,.039,yellow,6)
      m.tube(span(a,z,i%2?-.966:-.237),span(b,z,i%2?-.237:-.966),.031,.031,yellow,6)
    }
  }
  for(const z of [-47.681,-37.387]){
    for(let i=-12;i<12;i++){
      const t=i/12,h=arch(t)-.265
      const x=21.917+t*14.364
      m.box(x,(h+10.769)/2,z,.088,h-10.769,.135,teal)
      const v=z< -40?z+.074:z-.074
      m.face(x+.598,11.461,v,1.199,1.391,0x496574,3,z< -40?0:pi)
    }
    m.box(21.916,11.341,z,28.725,.119,.127,teal)
  }
  for(let j=0;j<5;j++){
    const z=-47.072+j*2.304
    m.box(21.916,13.236,z,3.83,.147,.206,0x71614b)
    for(const s of [-1,1])m.box(21.916+1.129*s,13.124,z,1.473,.143,.41,0xfff1cb,LIGHT)
  }
}
function decals(m:Batch,x:number,y:number,z:number,j:number){
  const col=[0x557dda,0xba61af,0xffd525,0x4aa6bd,0xbcc93a,0xf39239][j%6]
  m.frame(x,y,z,0,()=>{
    if(j%3===0){
      m.box(0,0,0,.598,.291,.027,col,PAINT)
      m.box(-.268,.182,0,.265,.466,.026,col,PAINT)
    }else if(j%3===1){
      for(let n=0;n<3;n++)for(let v=0;v<16;v++){
        const d=.183+n*.153
        m.tube([Math.cos(v*pi/16)*d,Math.sin(v*pi/16)*d,0],[Math.cos((v+1)*pi/16)*d,Math.sin((v+1)*pi/16)*d,0],.014,.014,col,4)
      }
    }else{
      m.box(0,0,0,.151,.724,.043,col)
      for(const s of [-1,1])m.tube([0,j%2?.253:-.266,0],[s*.294,0,0],.087,.087,col,4)
    }
  })
}
function libraryDoors(r:Room){
  const {m}=r,wall=-36.815
  for(const [u,v] of [[.677,5.779],[12.058,16.605],[16.605,22.966],[25.165,28.224],[30.386,43.059]]){
    const x=(u+v)/2,w=v-u
    if(u>16.6&&u<26){
      r.glass.face(x,1.803,wall,w,3.644,0x63879b)
      m.box(x,.227,wall,w,.476,.15,darkBlue)
      const n=Math.ceil(w/1.347)
      for(let j=0;j<=n;j++)m.box(u+w*j/n,1.811,wall,.081,3.626,.147,darkBlue)
      for(const y of [.851,1.287,2.604,3.177])m.box(x,y,wall,w,.07,.139,darkBlue)
      for(let j=0;j<n;j++)decals(m,u+w*(j+.5)/n,j%2===0?2.939:1.788,wall-.089,j+1)
    }else{
      m.box(x,1.806,wall,w,3.606,.18,0x185877,PLASTER)
      m.box(x,.148,wall,w,.255,.211,ink)
      m.box(x,2.569,wall-.089,w,.594,.155,0xe2e0d5,63)
    }
    r.wall([u,wall],[v,wall])
  }
  // Tim Hortons shares the brick-and-glass entrance wall with the library.
  kiosk(r,'Tim Hortons',8.927,-34.818,pi,6.286,3.758,0xb62728,false,true)
  for(const x of [24.075,29.311]){
    m.box(x,2.958,wall,2.314,1.288,.175,darkBlue)
    for(const s of [-1,1]){
      m.box(x+s*1.092,1.39,wall,.112,2.78,.192,darkBlue)
      m.box(x+s*1.112,1.154,wall-.14,.085,1.911,.083,end)
      m.frame(x+s*1.03,0,wall,0,()=>{
        m.box(0,.228,1.287,.122,.444,2.573,darkBlue)
        m.box(0,1.274,1.288,.109,.107,2.576,darkBlue)
        m.box(0,2.326,1.288,.114,.11,2.576,darkBlue)
        m.box(0,1.174,2.519,.127,2.321,.112,darkBlue)
        m.box(-.088*s,1.139,2.335,.056,.483,.061,0xb8babe,STEEL)
        r.glass.face(x+s*1.036,1.366,wall+1.298,2.374,1.85,0x567481,0,half)
      })
      r.wall([x+s*1.038,wall],[x+s*1.038,wall+2.544],.075,2.308)
      decals(m,x+.444*s,3.231,wall-.111,s>0?2:0)
    }
    if(x>25){
      m.box(x,2.647,wall-.146,2.277,.467,.111,0xe1e1d8)
      r.label('Library',x,2.651,wall-.218,1.953,.433,pi,0xe1e1d8,darkBlue)
    }
  }
  for(const [x,w] of [[25.721,.179],[26.153,.18],[26.585,.166],[27.565,.531],[19.75,.31]]){
    m.box(x,1.828,wall-.161,w,3.621,.293,0xb77132,WOOD)
    m.box(x,1.828,wall+.116,w,3.621,.091,0xd6a063,WOOD)
  }
  for(let i=0;i<4;i++)r.prop('gate',23.04+i*2.091,-32.691)
  r.carpet(26.596,-35.1,8.326,3.412,0x343137)
  r.carpet(26.54,-37.893,9.432,2.132,0x36383d)
}
export function concourse(r:Room){
  const {m}=r
  r.zone('Davis Atrium',21.886,-42.293,42.16,11.019)
  r.zone('Davis Atrium',21.886,-63.47,42.013,30.494)
  r.carpet(21.867,-55.709,42.01,37.726,0x44444a)
  r.carpet(21.864,-80.734,42.096,12.343,0x625853)
  for(const side of [-1,1]){
    const x=21.89+16.887*side
    for(const z of [-48.137,-54.663,-62.339,-69.682,-76.001,-82.622]){
      m.box(x,5.436,z,.433,10.873,.494,0xb8b3a2,STONE)
      m.box(x,.098,z,.476,.201,.527,ink,STEEL)
      r.block(x,z,.445,.498,0,11.034)
    }
    const u=side>0?38.514:5.357
    hanging(r,side<0?'DC 1351    ↑':'DC 1350    ↑',u,-51.718,0,2.286,2.932,ink)
    for(let i=0;i<3;i++){
      const v=-79.174
      r.bench(i===1?'drinks':'vend',u+1.18*(i-1),v,pi)
    }
    for(const z of [-72.213,-63.517,-53.235,-39.1]){
      m.box(u,3.07,z,3.749,.136,.145,teal)
      m.box(u,2.973,z,3.564,.067,.087,0xfff7de,LIGHT)
    }
  }
  libraryDoors(r)
  clock(r)
  pipework(r)
  for(const [x,z] of [[14.22,-46.102],[29.46,-46.322],[34.124,-38.013]]){
    r.bench('sofa-red',x,z)
    r.prop('coffee',x,z+1.025)
  }
  for(let j=0;j<4;j++)r.patron('browse',8.933+7.14*j,-44.074+j%2*1.286,j%2?half:-half)
}
