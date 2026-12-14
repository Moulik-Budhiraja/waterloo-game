import {davisEntry,davisWorld,hallX,hallZ,hallDepth,hallEaves,hallWidths,hallRibs,dcWorld,dcYaw} from './davis-plan.ts'
import {local} from './geo.ts'
import {type Batch,type V,STEEL,STONE,PAINT,ROOF,LIGHT,PLASTER} from './mesh.ts'
import type {Physics} from './physics.ts'
import type {Layout,Edge} from './layout.ts'
import type {CampusProps} from './site.ts'
import {half,pi} from './furniture.ts'

const red=0xb82338,weathered=0x9e202e,dark=0x691f29,aluminium=0xb4b8b5,green=0x83b3aa
const zinc=0xd9dbdf,flange=0x6f988e,shadow=0x414045
const top=2.461,span=2.039
const posts=[.757,3.756]

export function entryColumns(m:Batch,near:boolean,s:number){
  // The tall pair stands along one edge. Each mast has a stay
  // terminating at the shallow end of the canopy.
  for(const [j,v] of posts.entries()){
    for(const side of [-1,1]){
      const u=side*s*span,y=side<0?7.93:top+.033,w=side<0?.145:.094
      m.post(u,-.151,v,.225,.211,0x918471,11,.194,STONE)
      m.post(u,.047,v,.045,.209,dark,12,.203,STEEL)
      m.post(u,.088,v,y-.088,w,red,near?18:9,w,PAINT)
      if(side<0){
        m.post(u,y-.324,v,.038,w+.012,dark,12)
        m.box(u,4.682,v,.357,.354,.304,red,STEEL)
        m.tube([u,4.682,v],[u+s*.421,4.682,v],.128,.128,red,12,STEEL)
        m.tube([u,5.95,v],[u+s*1.928,5.95,v],.039,.039,red,8)
        m.tube([u+s*1.823,5.95,v],[u+s*1.948,5.95,v],.055,.055,aluminium,8)
        if(near){
          for(let k=0;k<2;k++){
            const p:V=[u+s*.445,4.684,v+(k?-.108:.108)]
            const q:V=[span*s,top+.078,p[2]]
            m.tube(p,q,.017,.017,red,6,STEEL)
            m.tube([p[0],p[1],p[2]-.034],[p[0],p[1],p[2]+.044],.052,.052,dark)
            m.tube([p[0]-.264*s,p[1],p[2]],[p[0]+.076*s,p[1],p[2]],.072,.072,weathered)
          }
          for(const h of [2.27,2.635,4.51,4.856,7.894])m.post(u,h,v,.021,.154,weathered,14)
        }else m.tube([u+s*.41,4.687,v],[span*s,top+.07,v],.031,.031,red,6)
      }
      if(near)for(let i=0;i<6;i++){
        const a=i*pi/3
        m.post(u+.173*Math.cos(a),.083,v+.173*Math.sin(a),.051,.014,shadow,6)
      }
    }
    m.tube([-span-.121,top,v],[span+.173,top,v],.092,.092,weathered,10,STEEL)
    if(near&&j===1){
      m.tube([s*span,top,v],[s*(span+.071),top,v+.532],.101,.101,weathered,12)
      m.tube([s*span,top,v+.513],[s*span,top,v+.544],.069,.069,dark,14)
    }
  }
  for(const x of [-span,span]){
    m.tube([x,top,.25],[x,top,4.294],.121,.121,red,12,PAINT)
    m.tube([x,top,4.293],[x,top,4.311],.094,.094,dark,10)
  }
  m.box(0,top,.417+1.751,4.065,.121,4.253,0x453d39,STEEL)
  m.box(0,top+.081,2.132,4.002,.055,4.229,0x646260,ROOF)
  m.box(0,top+.037,4.24,span*2,.123,.139,red,PAINT)
  if(near){
    for(let i=-5;i<=5;i++)m.box(i*.348,top-.084,2.155,.031,.073,4.161,weathered,STEEL)
    for(const v of [.383,1.372,2.271,3.667])m.box(0,top-.117,v,4.078,.084,.079,weathered,STEEL)
    for(const x of [-1.31,1.31])m.post(x,top-.134,2.024,.033,.111,0xfff5e2,12,.11,LIGHT)
    for(const x of [-1,1]){
      const c=x*(davisEntry.w*.5+.306)
      m.box(c,1.054,.073,.624,.064,.087,0x29272b)
      m.box(c,.103,.069,.624,.192,.082,0x28272b)
      m.box(x*2.071,1.117,.074,.08,2.231,.087,0x29272b)
    }
    m.box(0,2.224,.062,4.104,.106,.097,0x29272b)
  }
  m.box(0,.008,2.161,2.853,.06,4.322,0xb2a490,STONE)
}

const offset=(x:number)=>(x-hallDepth[0])/(hallDepth[1]-hallDepth[0])
const roofAt=(x:number)=>hallEaves[0]+(hallEaves[1]-hallEaves[0])*offset(x)
const widthAt=(x:number)=>hallWidths[0]+(hallWidths[1]-hallWidths[0])*offset(x)
export function hallRoof(m:Batch,near:boolean,s:number){
  const start=hallDepth[0],d=hallDepth[1]-start
  m.frame(hallX(start,s),0,hallZ,s*half,()=>{
    const corner=(u:number,v:number,h=0):V=>[u*widthAt(v+start),roofAt(v+start)+h,v]
    const a=corner(-1,0),b=corner(1,0),c=corner(1,d),e=corner(-1,d)
    m.quad(a,e,c,b,0x87b9af,STEEL)
    m.quad(corner(-1,0,-.147),corner(1,0,-.147),corner(1,d,-.147),corner(-1,d,-.147),0x71adac,STEEL)
    if(near)for(let j=1;j<44;j++){
      const v=d*j/44
      m.tube(corner(-1,v,.009),corner(1,v,.009),.015,.015,flange,4)
    }
    for(const [position,len,cap,beam] of hallRibs){
      const v=position-start
      for(const side of [-1,1]){
        const x=side*len
        m.post(x,-.316,v,.268,.319,0x827572,11,.363,STONE)
        m.post(x,-.074,v,.08,.342,weathered,12,.32,STEEL)
        m.post(x,-.027,v,cap+.027,.222,red,near?16:9,.222,PAINT)
        m.post(x,cap-.029,v,.03,.223,0xc44f54,12,.211,STEEL)
        if(near){
          for(const y of [beam-1.376,beam-.02])m.post(x,y,v,.035,.244,0x8c1523,12)
          for(let j=0;j<8;j++)m.post(x+.27*Math.cos(j*pi/4),.001,v+.27*Math.sin(j*pi/4),.057,.019,dark,5)
        }
      }
      const tall=beam-roofAt(position)
      m.box(0,beam-.029,v,len*2,.062,.526,red,PAINT)
      m.box(0,beam-tall+.303,v,len*2,.071,.498,weathered,PAINT)
      // Deep girders on the three roof bays. The web thins toward the
      // middle, with circular lightening holes between the bearing plates.
      const width=2*len/12
      for(let i=0;i<12;i++){
        const u=(i-5.5)*width,y=beam-tall*.5
        const cut=near&&i>2&&i<9
        if(!cut)m.box(u,y,v,width,tall,.112,weathered,PAINT)
        else{
          const halfH=tall*.5,slit=.207
          for(const sign of [-1,1]){
            m.box(u+sign*(width*.25+slit*.5),y,v,width*.5-slit,tall,.109,weathered,PAINT)
            for(let j=0;j<8;j++){
              const x=(j-3.5)*slit/4,depth=Math.sqrt(slit*slit-x*x)
              m.box(u+x,y+sign*(depth+halfH)*.5,v,slit/4+.001,halfH-depth,.109,weathered,PAINT)
            }
          }
        }
        if(near)m.box(u+width*.5,beam-tall*.5,v,.028,tall,.436,red,PAINT)
      }
    }
  })
}

export function cladding(m:Batch,e:Edge,id:number,near:boolean){
  const w=e.length
  if(id===4||id===10||id===24||id===30){
    m.box(0,1.788,0,w,3.603,.162,0xc2c8c4,PLASTER)
    m.box(0,3.536,.083,w,.186,.231,green,PAINT)
    m.box(0,4.609,0,w,1.998,.132,0x37494e,3)
    m.box(0,4.609,.034,.085,2.023,.21,flange)
    m.box(0,5.578,0,w,.119,.19,flange)
    return
  }
  const slope=id===6||id===8||id===26||id===28
  const h=(u:number)=>{
    if(!slope)return id===7||id===27?hallEaves[1]:hallEaves[0]
    const t=.5+u/w*(id===6||id===26?1:-1)
    return hallEaves[0]+(hallEaves[1]-hallEaves[0])*t
  }
  const f=(start:number,end:number,bottom:number,top:number,z:number,col:number,mat:number,base=false,flip=false)=>{
    const range=(x:number,t:number)=>t+(t===bottom&&base?0:h(x))
    const pt=(x:number,t:number):V=>[x,range(x,t),z]
    const a=pt(start,bottom),b=pt(end,bottom),c=pt(end,top),d=pt(start,top)
    if(flip)m.quad(b,a,d,c,col,mat)
    else m.quad(a,b,c,d,col,mat,undefined,undefined,.82,1)
  }
  if(e.door){
    for(const s of [-1,1]){
      const len=(w-e.door.w)*.5
      m.box(s*(w-len)*.5,h(0)*.5-.178,0,len,h(0)+.121,.172,zinc,PLASTER)
    }
    const head=e.door.height!
    m.box(0,(head+h(0)-.12)*.5,0,e.door.w,h(0)-head-.12,.172,zinc,PLASTER)
  }else{
    f(-w/2,w/2,-.22,-.117,0,zinc,PLASTER,true)
    f(-w/2,w/2,-.25,-.105,-.071,0xd2d1c9,PLASTER,true,true)
  }
  f(-w/2,w/2,-.214,0,.014,green,PAINT)
  f(-w/2,w/2,-.236,-.209,.015,flange,STEEL)
  if(near){
    const count=Math.max(1,Math.round(w/.485))
    for(let i=1;i<count;i++){
      const x=w*(i/count-.5)
      const start=e.door&&Math.abs(x)<e.door.w*.5+.025?e.door.height!:-.14
      f(x-.008,x+.008,start,-.221,.012,0xb8babb,PLASTER,true)
      f(x+.008,x+.016,start,-.221,.012,0xe6e9e6,PLASTER,true)
    }
    if(id===7||id===27){
      m.box(0,2.318,.211,2.324,.116,.457,0x94959a,STEEL)
      m.box(0,2.24,.241,.669,.028,.166,0xfff1d5,LIGHT)
    }
  }
}


export function davisObstacles(phy:Physics,l:Layout){
  const y=l.b.base
  for(const i of [3,31]){
    const d=l.edges[i].door!
    for(const s of [-1,1])for(const v of posts){
      const p=local(d.x,d.z,d.yaw,span*s,v)
      phy.outdoor.circle(...p,.158,y-.31,7.98,true)
    }
    const [x,z]=local(d.x,d.z,d.yaw,0,2.143)
    phy.headers.box(x,z,4.47,4.354,d.yaw,y+top-.14,.329,true)
  }
  for(const s of [-1,1])for(const [x,len,h] of hallRibs)for(const side of [-1,1]){
    const p=davisWorld(hallX(x,s),hallZ+len*side)
    phy.outdoor.circle(...p,.248,y-.27,h+.277)
  }
}

function bikeStand(m:Batch,spiral:boolean){
  const paint=spiral?0xd96129:0x823d36
  if(spiral){
    const at=(n:number):V=>[(n/112-.5)*1.423,.469-.196*Math.sin(n*.4488),.206*Math.cos(n*.4488)]
    for(let j=0;j<112;j++)m.tube(at(j),at(j+1),.018,.018,paint,5,PAINT)
    for(const s of [-1,1]){
      m.post(s*.711,-.067,.206,.97,.024,paint,7)
      m.post(s*.711,.004,.206,.023,.11,paint,8)
    }
    m.box(0,.887,.211,1.448,.041,.042,paint)
    return
  }
  const line=(p:V,q:V)=>m.tube(p,q,.014,.014,paint,5,PAINT)
  for(const t of [-1,1]){
    line([.91*t,.035,-.562],[.91*t,.035,.562])
    for(const z of [-.55,-.243,.243,.55])line([-.929,.029,z],[.929,.029,z])
  }
  line([-.926,.496,0],[.926,.496,0])
  for(let i=-2;i<=2;i++)for(const k of [-1,1]){
    const u=.405*i+.048*k
    for(const s of [-1,1])line([u,.035,.516*s],[u,.496,0])
  }
}
function wasteStation(m:Batch){
  m.box(0,.535,0,1.48,1.118,.572,0x3e3734,PAINT)
  for(let j=-1;j<2;j++){
    const x=j*.489
    m.box(x,.885,.294,.434,.363,.043,0x564f49,STEEL)
    m.box(x,.911,.322,.316,.13,.026,0x121414)
    m.box(x,.433,.298,.429,.541,.042,j===0?0x20518b:0x514742,PAINT)
    m.box(x,.658,.324,.312,.041,.015,0xc9cdcc)
    m.box(x,.099,.302,.401,.062,.037,0x242424)
    for(let k=0;k<3;k++){
      m.box(x+.061*Math.sin(k*2.094),.431+.061*Math.cos(k*2.094),.328,.053,.043,.014,j===0?0x70b5f7:0xb0a79f)
    }
  }
}
export function davisCourt(site:CampusProps){
  function put(x:number,z:number,a:number,w:number,d:number,h:number,make:(m:Batch)=>void){
    const [u,v]=dcWorld(x,z),y=site.plan.terrain.at(u,v)
    site.physics.outdoor.box(u,v,w,d,a,y-.104,h+.104)
    site.add(u,v,m=>m.frame(u,y,v,a,()=>make(m)))
  }
  for(const s of [-1,1]){
    put(hallX(47.101,s),-42.089,dcYaw+s*half,1.479,.572,1.081,wasteStation)
    put(hallX(48.207,s),-44.079,dcYaw+s*half,1.524,.402,.905,m=>bikeStand(m,true))
    for(const x of [51.226,54.228,57.211,60.173,63.142,66.137,69.164]){
      put(hallX(x,s),-43.937-(x-51.226)*.207,dcYaw+s*.204,1.823,1.141,.486,m=>bikeStand(m,false))
    }
  }
}
