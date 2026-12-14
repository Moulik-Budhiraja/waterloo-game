import {Batch,BRICK,GLASS,PLASTER,SLATS,STEEL,STONE,WOOD,tint} from './mesh.ts'
import type {Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import {cream,aluminium} from './park-kit.ts'
import {hip} from './park-roof.ts'
import {pitched} from './park-shelters.ts'
import {historicSchool,parkInn,pottery} from './park-heritage.ts'
import {greenRoof,gristMill} from './park-mill.ts'
import {innId,innFrame,innYaw} from './park-inn-plan.ts'
import {millId} from './park-lake-plan.ts'

const pi=Math.PI
export const parkBuildings=[143668912,724631730,602291968,158979424,158979434,158979437,158979447,158979452,innId,158979428,158979435,
  millId,1165595595,1165595607]
function door(m:Batch,u:number,col:number,lit=false){
  m.box(u,1.094,.018,1.054,2.196,.079,0x433d38)
  m.box(u,1.061,.064,.963,2.103,.059,col,STEEL)
  m.box(u-.35,1.041,.136,.179,.042,.079,0xc0bfb6,STEEL)
  m.box(u-.386,1.081,.113,.069,.22,.022,aluminium,STEEL)
  if(lit){
    m.box(u,1.575,.104,.642,.737,.054,0xa8b3ac)
    m.face(u,1.575,.133,.581,.675,0x40575b,GLASS)
  }else{
    m.box(u,1.625,.101,.206,.282,.011,cream)
    m.box(u,1.725,.109,.186,.031,.007,0x294555)
  }
  m.box(u,2.344,.112,.321,.125,.246,0x4b4540,STEEL)
  m.box(u,2.323,.229,.237,.061,.04,cream)
}

function shutter(m:Batch,x:number,z:number,w:number,h:number,c:number){
  m.box(x,h*.5,z,w+.213,h+.191,.158,0x393d39,STEEL)
  for(let i=0;i<8;i++){
    m.box(x,(i+.5)*h/8,z+.08,w,h/8-.019,.079,tint(c,.912+i*.014),STEEL)
  }
  for(let j=-1;j<=1;j++){
    const u=x+w*j*.289,y=h*5.5/8
    m.box(u,y,z+.12,w*.246,h*.098,.032,0x383e3c)
    m.face(u,y,z+.141,w*.233,h*.078,0x536361,GLASS)
  }
}

// The service yard's south elevation faces the municipal vehicle apron.
// Six broad door modules are aligned with the ridge vents above the bays.
function service(m:Batch,near:boolean){
  const stone=0xb6ad94,green=0x577468
  m.box(0,1.521,1.802,39.344,4.684,10.719,stone,BRICK)
  m.box(-14.53,1.521,-4.084,10.268,4.681,1.148,stone,BRICK)
  m.box(-6.56,1.523,-5.325,5.621,4.707,3.667,0xc7bca6,BRICK)
  m.box(0,-.105,1.812,39.427,.81,10.793,0x9d9788,STONE)
  m.frame(0,0,1.35,0,()=>hip(m,40.175,12.486,3.849,2.076,green))
  m.frame(-6.558,0,-3.132,pi*.5,()=>hip(m,9.351,6.271,3.857,1.415,green))
  for(const u of [-11.944,-9.406,-6.793,-1.437,1.003,3.639,6.197,8.869,11.557]){
    m.post(u,5.552,1.838,.489,.158,0xc1c6bd,8,.148,STEEL)
    m.post(u,6.023,1.838,.112,.251,0xe3e3da,10,.203,STEEL)
  }
  for(const x of [-1.467,2.032,5.531,9.03,12.529,16.028]){
    if(near)shutter(m,x,7.17,3.065,3.258,0x63766b)
    else m.box(x,1.647,7.185,3.124,3.316,.098,0x4c6055)
  }
  if(!near)return
  for(const [x,z,a] of [[-6.53,-7.16,pi],[6.333,-3.561,pi],[-5.397,7.185,0],[18.606,7.175,0]]){
    m.frame(x,0,z,a,()=>door(m,0,0x395444,true))
  }
  for(const x of [-17.397,-13.658,-9.912]){
    for(const v of [-4.658,7.17]){
      m.frame(x,0,v,v>0?0:pi,()=>{
        m.box(0,1.856,0,2.353,1.388,.167,0x44514d)
        for(let i=-1;i<=1;i++)m.face(i*.748,1.871,.087,.711,1.223,0x4b5a5b,GLASS)
        m.box(0,1.144,.086,2.459,.126,.142,cream,STONE)
      })
    }
  }
  for(const u of [-19.53,-7.857,-3.254,7.212,17.753,19.576]){
    m.post(u,.088,7.34,3.728,.054,green,8,.054,STEEL)
    m.tube([u,3.798,7.348],[u,3.79,7.569],.061,.061,green,7,STEEL)
  }
  for(let j=0;j<=6;j++){
    const x=j*3.499-3.22
    m.post(x,-.149,7.626,1.049,.076,0xe1b634)
    m.post(x,.697,7.626,.092,.077,0x434942)
  }
}

function cookhouse(m:Batch,a:boolean){
  const w=a?4.736:3.292,d=a?3.529:3.247,h=a?2.71:2.474
  const c=0x40342e
  m.box(0,h*.5-.329,0,w,h+.658,d,a?0xe4d5bc:0xe7d7b2,a?PLASTER:SLATS)
  m.box(0,-.249,0,w+.103,.738,d+.108,0x978a77,STONE)
  hip(m,w+.722,d+.712,h,a?.932:1.024,0x55585c,true)
  m.post(0,h+.397,0,1.12,.099,0xaaaba1,9,.112,STEEL)
  m.post(0,h+1.499,0,.131,.191,0xdbd9cf,8,.108,STEEL)
  if(a){
    // Dark half timbering around pale, almost square panels.
    for(let i=0;i<4;i++)m.frame(0,0,0,pi*.5*i,()=>{
      const len=i%2?d:w,v=(i%2?w:d)*.5+.026
      for(const y of [.105,1.078,2.181,h-.037])m.box(0,y,v,len+.064,.083,.086,c,WOOD)
      for(const u of [-len*.5,0,len*.5])m.box(u,h*.5,v,.126,h,.122,c,WOOD)
      if(i===1)m.box(0,2.438,v,.051,.544,.092,c,WOOD)
      for(const k of [-1,1]){
        m.tube([0,1.049,v],[k*len*.5,.129,v],.051,.051,c,4,WOOD)
        m.box(len*k*.25,2.413,v,.049,.476,.09,c,WOOD)
      }
    })
    m.frame(-1.668,0,-d*.5,pi,()=>door(m,0,0xa69c84,false))
    m.box(-.571,1.67,-d*.5-.013,.451,.743,.178,0x32443c)
  }else{
    m.frame(0,0,d*.5,0,()=>door(m,-.571,0x52473b))
    m.box(-1.324,1.593,d*.5+.106,.352,.698,.232,0x3f5349)
    m.box(-1.324,1.671,d*.5+.224,.246,.34,.046,0xbfbbb0)
    for(const k of [-1,1])m.box(k*1.598,h*.5,d*.5,.136,h,.11,cream)
  }
}

function substation(m:Batch,near:boolean){
  const cladding=0xbabbb5
  m.box(0,-.094,0,17.644,.675,4.728,0x9e9f99,STONE)
  m.box(0,1.627,.442,14.524,3.187,4.365,cladding,STEEL)
  m.box(0,3.223,.442,14.659,.153,4.443,0xcad0c9,STEEL)
  for(const x of [-5.914,-2.851,.739,3.689])m.box(x,3.326,.442,.102,.114,4.417,0xf0efe4,STEEL)
  if(!near)return
  for(const a of [0,pi])m.frame(0,0,.442,a,()=>{
    for(let j=-28;j<=28;j++)m.box(j*.25,1.743,2.193,.042,2.886,.024,0xabaeaa,STEEL)
    for(const x of [-4.733,-1.424,2.487,5.141])m.frame(x,.291,2.218,0,()=>door(m,0,0xa1a6a6))
    for(const x of [-6.324,.145,3.723,6.497]){
      m.box(x,1.48,2.201,.84,1.594,.129,0x656d69,STEEL)
      for(let j=-6;j<=6;j++)m.box(x,1.48+j*.109,2.278,.844,.051,.093,0xa6aaa6,STEEL)
    }
  })
}

function westUtility(m:Batch){
  // The yellow hut near D3 is visible beyond the split paths. Its brown
  // standing-seam roof projects well past the white corner trim.
  m.box(0,1.197,0,5.422,2.985,5.209,0xe8da95,PLASTER)
  m.box(0,-.077,0,5.477,.659,5.276,0x887356,STONE)
  hip(m,6.52,6.319,2.647,.967,0x715142,true)
  for(const x of [-2.68,2.68])for(const z of [-2.585,2.585]){
    m.box(x,1.3,z,.133,2.729,.137,cream)
    m.post(x,0,z*1.046,2.61,.047,cream)
    m.tube([x,2.61,z*1.046],[x,2.625,z*1.208],.047,.047,cream)
  }
  m.frame(-2.711,0,0,-pi*.5,()=>door(m,0,0x867765))
}

// Split wings meet at the diagonal inside wall. The recessed entrances
// under the two gables face separate approaches at different elevations.
function eastWashroom(m:Batch,near:boolean){
  const brown=0x704b3e,c=0xb49e85
  function wing(x:number,z:number,a:number,w:number,d:number){
    const u=w*.5,v=d*.5
    m.frame(x,0,z,a,()=>{
      m.box(-.631,1.032,0,w-1.269,4.193,d,c,BRICK)
      m.box(-.631,-.392,0,w-1.191,1.217,d+.064,0xab9f8b,STONE)
      m.box(u-.622,1.419,v*.518,1.276,3.327,v*.947,c,BRICK)
      m.box(u-.623,1.411,-v+.135,1.253,3.382,.253,c,BRICK)
      m.box(u-.638,-.219,0,1.342,.56,d,0xb5af9f,STONE)
      for(const sign of [-1,1]){
        const b=u*sign
        m.tri([b,3.105,-sign*v],[b,4.315,0],[b,3.105,sign*v],c,BRICK)
      }
      pitched(m,w+.796,d+.734,3.055,1.316,brown)
      if(!near)return
      m.frame(u-1.219,.067,-v*.5,pi*.5,()=>door(m,0,0x966c55))
      for(const y of [.536,1.084])m.box(u+.036,y,-v*.489,.046,.049,v-.147,aluminium)
      for(const k of [0,1])m.post(u+.043,.036,-.186-k*(v-.59),1.068,.026,aluminium)
      m.box(u+.024,1.939,v*.39,.076,.156,.669,cream,STEEL)
      for(const side of [-1,1]){
        m.post(u-.068,.088,v*side*1.036,2.933,.065,brown)
        m.tube([u-.068,2.859,v*side*1.036],[u-.064,3.067,side*(v+.34)],.061,.061,brown)
      }
    })
  }
  wing(2.554,3.013,0,7.842,6.014)
  wing(-2.891,-1.982,pi*.5+.093,7.086,6.79)
  m.frame(-2.19,0,2.444,-.782,()=>{
    m.box(0,1.246,0,6.234,3.487,3.821,c,BRICK)
    m.box(0,3.071,0,6.498,.15,4.162,brown,STEEL)
  })
}
function lodge(m:Batch){
  m.box(-2.534,1.117,0,11.186,3.798,8.532,0xbcb092,BRICK)
  m.box(5.552,1.14,.396,5.211,3.681,7.204,0xc6b894,SLATS)
  hip(m,17.152,9.078,3.004,1.232,0x47584d,true)
  for(const side of [0,pi])m.frame(0,0,0,side,()=>{
    for(const x of [-5.647,-1.84,1.823]){
      m.box(x,1.692,4.27,2.503,1.38,.14,0x544937,WOOD)
      m.face(x,1.692,4.35,2.354,1.228,0x494741,GLASS)
      m.box(x,1.692,4.382,.058,1.218,.057,cream)
    }
  })
  m.frame(5.47,0,4.029,0,()=>door(m,0,0x584b44))
}

export function parkSkin(m:Batch,_glass:Batch,l:Layout,_gfx:Graphics,near:boolean){
  const {b:{id,base},origin,yaw}=l
  if(!parkBuildings.includes(id))return false
  if(id===millId){
    gristMill(m,near)
    return true
  }
  if(id===innId){
    const [x,z]=innFrame(0,0)
    m.frame(x,base,z,innYaw,()=>parkInn(m,near,_gfx))
    return true
  }
  m.frame(origin[0],base,origin[1],yaw,()=>{
    switch(id){
      case 1165595595:case 1165595607:greenRoof(m,...l.size,l.b.h,near);break
      case 143668912:service(m,near);break
      case 724631730:westUtility(m);break
      case 602291968:substation(m,near);break
      case 158979424:eastWashroom(m,near);break
      case 158979434:case 158979437:cookhouse(m,id===158979434);break
      case 158979428:pottery(m,near);break
      case 158979435:
        m.box(0,.913,0,3.514,3.131,3.16,0xd4ccaf,SLATS)
        pitched(m,3.812,3.533,2.453,.568,0x5b6657)
        m.frame(0,0,1.581,0,()=>door(m,0,0x5f614d))
        break
      case 158979447:historicSchool(m,near);break
      case 158979452:lodge(m);break
    }
  })
  return true
}
