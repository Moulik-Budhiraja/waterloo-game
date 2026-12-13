import {Batch,GLASS,LIGHT,STEEL,PAINT,PLASTER,PANEL,ROOF,STONE,CARPET,BOARD,TILE,WOOD,SLATS,BRICK,UPHOLSTERY,type V} from './mesh.ts'
import {strips,edgeFrame,type Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {Room} from './room.ts'
import {local,type Pt,type Ring,segments} from './geo.ts'
import {half,pi} from './furniture.ts'
import {desk,hanging} from './library.ts'
import {basketball} from './athletics.ts'
import {icefieldFloor} from './west-icefield.ts'
import {arena,arenaRoof} from './rink.ts'
import {fitness} from './fitness.ts'

const iron=0x272c2d,black=0x191b1e,cream=0xe3dfd3,grey=0x696d70,wall=0xdad9d0
const beige=0xc8b494,metal=0xaeb4b5,flute=0xd5d8d8,gold=0xe9b923,green=0x204138
const height=3.297,eaves=4.228
const west:Ring=[[-19.25,10.367],[-19.25,48.562],[11.641,48.562],[11.641,10.367]]
const east:Ring=[[27.742,10.087],[27.742,40.717],[66.599,40.717],[66.599,10.087]]
const clerestory=(i:number)=>i===32||i===29||i===31||i===27||i===24||i===5||i===15
function low(outer:Ring):Ring {
  return [...outer.slice(0,9),west[0],west[3],west[2],...outer.slice(14,20),east[0],...outer.slice(26,38),[8.389,-48.587],[8.389,-27.395],[1.744,-20.681],[-53.07,-20.681],...outer.slice(41)]
}
const lowExtra=(outer:Ring)=>[[outer[9],outer[10],outer[11],outer[12]],[outer[20],outer[21],outer[22],outer[23]]]
function gymRoof(m:Batch,outline:Ring,which:number){
  const top=which?9.828:11.381
  m.slab(outline,top,0xa8a297,ROOF)
  for(const e of edgeFrame(outline))m.frame(e.x,0,e.z,e.yaw,()=>{
    const w=e.length,rail=which?8.183:9.796
    m.face(0,(eaves+rail)/2,.004,w,rail-eaves,which?beige:0x353940,which?BRICK:53)
    m.face(0,(top+rail)/2,.007,w,top-rail,which?flute:0xa5c1b6,which?53:54)
    const n=Math.round(w/1.49)
    for(let j=0;j<=n;j++)m.box(w*(.5-j/n),top-.818,.031,.047,1.644,.057,0x707974,STEEL)
    m.box(0,rail,.042,w+.053,.144,.219,0x797b78)
    m.box(0,top,.06,w+.051,.123,.194,metal)
    if(which)for(const s of [-1,1])m.box(s*(w/2-.963),9.018,.07,1.896,1.618,.127,green,53)
  })
}
export function iceFacade(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b,origin}=l,a=l.yaw+pi
  const outer=b.p.map(p=>local(0,0,-a,p[0]-origin[0],p[1]-origin[1]))
  m.frame(origin[0],b.base,origin[1],a,()=>{
    m.slab(low(outer),eaves,0x817e75,ROOF)
    for(const p of lowExtra(outer))m.slab(p,eaves,0x827e75,ROOF)
    gymRoof(m,west,0);gymRoof(m,east,1)
    arenaRoof(m)
    for(const [i,e] of edgeFrame(outer).entries()){
      const edge=l.edges[i],span=e.length,glazed=clerestory(i)
      const arena=i>38&&i<42
      m.frame(e.x,0,e.z,e.yaw,()=>{
        const rise=edge.door?.rise||0
        if(rise&&edge.door){
          for(const [u,v] of strips(edge))m.face((u+v-span)*.5,-1.337,.019,v-u,2.678,0xaaaba8,STONE)
          m.face(edge.door.t-span*.5,(rise-2.677)*.5,.019,edge.door.w,2.677+rise,0xaaaba8,STONE)
        }else m.face(0,-1.337,.019,span,2.678,0xaaaba8,STONE)
        for(const [u,v] of strips(edge)){
          const x=(u+v-span)/2,w=v-u
          if(w<.009)continue
          if(glazed&&w>.541){
            const sill=i===5?.886:.394
            m.box(x,sill*.5,0,w+.008,sill,.115,i===32?0xb8b7b3:beige,BRICK)
            m.face(x,(eaves+3.318)*.5,0,w+.009,eaves-3.318,beige,BRICK)
            const [wx,wy,wz]=m.world(x,(sill+3.329)/2,0)
            windows.face(wx,wy,wz,w,3.329-sill,0xb6c9c9,0,e.yaw+a)
            const n=Math.max(1,Math.ceil(w/1.837))
            for(let j=0;j<=n;j++)m.box(u-span/2+w*j/n,1.862,.071,.082,2.948,.154,0xc3c7c3,STEEL)
            for(const y of [sill,3.301])m.box(x,y,.057,w,.119,.159,silver)
            if(i===32||i===29){
              m.box(x,1.166,.067,w,.053,.074,0xa8aca8,STEEL)
              for(let j=1;j<n;j+=3){
                const pos=u-span/2+w*(j-.437)/n
                m.face(pos,1.861,.083,1.446,2.89,0x232327,PLASTER)
                m.box(pos,1.943,.088,1.45,.487,.019,gold,PAINT)
                gfx.poster.sign(m,'Warriors crest black',pos,2.378,.117,1.132,1.128,0,black,cream,'art')
                gfx.poster.sign(m,'WATERLOO',pos,.91,.096,1.257,.246,0,black,cream)
              }
            }
          }else{
            const color=arena?0xac9678:i===30?0xd3d7d4:i>=28&&i<=34?0xb8bab1:beige
            m.face(x,eaves/2,0,w,eaves,color,i===30?STEEL:BRICK)
            m.box(x,.183,.023,w,.366,.072,0x9a9a91,STONE)
          }
        }
        if(edge.common)m.box((edge.common[0]+edge.common[1]-span)*.5,(eaves+3.15)*.5,0,edge.common[1]-edge.common[0],eaves-3.15,.152,wall,PLASTER)
        if(edge.door){
          const at=edge.door.t-span*.5
          m.box(at,3.477+rise*.5,.01,edge.door.w+.041,1.501-rise,.183,0xbfc2bc,STEEL)
          for(const s of [-1,1])m.box(at+(edge.door.w*.5+.071)*s,1.392+rise,.191,.146,2.779,.158,0xdcdedb,STEEL)
          if(i===30){
            const fascia=4.236
            for(const s of [-1,1]){
              m.box(at+s*1.663,1.596,.304,.074,3.191,.084,metal,STEEL)
              m.box(at+s*1.393,1.493,.316,.487,3.016,.081,0x4f585c,47)
            }
            m.box(at,3.11,.366,fascia,.55,.861,0x272a2c,STEEL)
            gfx.poster.sign(m,'COLUMBIA ICEFIELD',at,3.138,.799,3.671,.48,0,iron,cream)
          }
          if(i===15)gfx.poster.sign(m,'COLUMBIA ICEFIELD',at,3.058+rise,.124,2.718,.293,0,iron,cream)
          if(i===32)gfx.poster.sign(m,'ARENA',at,3.063,.124,1.817,.339,0,green,cream)
        }
        m.box(0,eaves-.013,.033,span+.056,.119,.114,arena?0xaba498:0x55585c,STEEL)
      })
    }
    // Black folded sheet roofs over the intersecting spines of the front lobby.
    m.box(17.217,3.941,17.595,8.741,.498,70.846,0x292d31,ROOF)
    m.box(4.633,3.947,6.988,95.965,.508,9.062,0x282b30,ROOF)
    m.box(21.144,3.943,2.197,8.624,.485,4.451,0x303439,ROOF,-.737)
    for(const x of [21.545,12.864])m.box(x,3.916,17.596,.133,.597,70.857,iron,53)
    m.box(37.544,3.922,2.513,29.198,.546,.156,iron,53)
    m.box(19.848,3.58,-8.282,3.942,.142,18.832,iron,SLATS)
    for(const z of [-15.991,-10.94,-6.862,-2.845]){
      m.box(19.314,1.826,z,.722,3.656,.621,0xcacac7,BRICK)
      m.box(19.325,.184,z,.858,.382,.744,grey,STONE)
      if(near)m.box(20.495,3.471,z+.991,.184,.086,1.052,0xf7f0d7,LIGHT)
    }
    for(const x of [28.949,38.545,47.312])m.box(x,2.766,6.589,.193,1.52,.183,0x858887)
    for(const [x,z,w,d] of [[-21,1.133,10.856,3.459],[-1.95,-.728,6.07,4.412],[24.841,25.581,4.411,8.496]]){
      m.box(x,5.132,z,w,1.886,d,0xa1a5a2,53)
      m.box(x,6.064,z,w+.1,.209,d+.103,0xc5c7c5,STEEL)
      m.box(x,5.116,z+d*.5+.033,w-.75,1.384,.093,0x596064,SLATS)
    }
    for(const [x,z] of [[-12.027,-1.451],[1.258,-2.377],[25.088,18.731]])m.post(x,4.124,z,2.837,.29,metal,10,.303,STEEL)
  })
}
const silver=0xb7bcb8
export function iceCeiling(x:number,z:number){
  if(z< -20.657&&x<8.337&&x> -59.665&&z< -20.681-Math.max(0,x-1.763))return 4.097+Math.min(5.72,(17.47-Math.abs(z+38.12))*.673)
  if(z>10.321&&z<48.567&&x> -19.316&&x<11.682)return 10.935
  if(z>10.133&&z<40.64&&x>27.645&&x<66.711)return x<47.074?9.352:5.809
  return height
}
function shell(r:Room){
  const {m,outer,l}=r
  icefieldFloor(r)
  m.slab(low(outer),height,0xe3e2de,PANEL,[],true)
  for(const ring of lowExtra(outer))m.slab(ring,height,0xd9d6cd,PANEL,[],true)
  for(const [i,e] of edgeFrame(outer).entries()){
    const edge=l.edges[i],span=e.length
    m.frame(e.x,0,e.z,e.yaw,()=>{
      for(const [u,v] of strips(edge)){
        const x=(u+v-span)/2,w=v-u
        if(w<=.003)continue
        if(clerestory(i)&&w>.541){
          m.box(x,3.566,-.041,w,.639,.109,wall,PLASTER)
          m.box(x,.195,-.061,w,.391,.128,wall,PLASTER)
          m.box(x,.403,-.118,w,.069,.22,grey)
        }else m.face(x,2.142,-.034,w,4.284,wall,PLASTER,pi)
        m.box(x,.071,-.086,w,.149,.137,iron)
      }
      if(edge.door){
        const at=edge.door.t-span/2,rise=edge.door.rise||0
        m.box(at,3.091+rise*.5,-.037,edge.door.w+.052,.564-rise,.086,wall)
        r.label('EXIT',at,3.018+rise,-.093,1.106,.323,pi,0x205745,cream)
        m.horizontal(at,.026+rise,-.811,edge.door.w+.113,1.643,0x414243,CARPET)
      }
    })
  }
  // All ground-level corridors share one ceiling, with a higher roof over each sports room.
  for(let x=-63.659;x<60;x+=3.838)for(let z=-48.737;z<54;z+=3.198)
    if(r.inside(x,z,.613)&&iceCeiling(x,z)===height)m.box(x,height-.057,z,1.343,.085,.466,0xfff7e6,LIGHT)
}
function vault(r:Room,x:number,z:number,w:number,d:number,h:number,pitched:boolean){
  const {m}=r
  m.box(x,h+.047,z,w,.095,d,0xb3b7b5,53)
  const dx=w/2,dz=d/2,nz=Math.round(d/4.656)
  for(let i=0;i<=nz;i++){
    const a=z-dz+d*i/nz
    m.box(x,h-.746,a,w,.115,.19,0x909897,STEEL)
    for(let k=0;k<12;k++){
      const f=x-dx+k*w/12,b=f+w/12
      m.tube([f,h-(k%2?.716:.128),a],[b,h-(k%2?.128:.716),a],.051,.046,metal,5)
    }
    for(let j=0;j<4&&i<nz;j++){
      const u=x-dx+(j+.5)*w/4
      m.box(u,h-.173,a+d/(2*nz),.127,.2,d/nz,metal,STEEL)
      m.box(u,h-.817,a+d/(2*nz),.456,.066,1.459,0xfff7e9,LIGHT)
    }
  }
  for(const e of edgeFrame([[x-dx,z-dz],[x-dx,z+dz],[x+dx,z+dz],[x+dx,z-dz]])){
    m.frame(e.x,0,e.z,e.yaw,()=>{
      const bright=pitched?1.245:.462
      m.box(0,(h-bright+3.295)*.5,-.05,e.length+.091,h-bright-3.295,.123,pitched?cream:0x495053,PLASTER)
      m.box(0,h-bright*.499,-.061,e.length+.098,bright,.149,pitched?0xc6d7d2:0x828987,pitched?54:53)
      m.box(0,h-bright,-.206,e.length,.184,.343,grey)
      if(pitched)for(let k=-e.length/2+1.423;k<e.length/2;k+=1.482)m.box(k,h-.61,-.151,.072,1.219,.088,silver)
    })
  }
}
function courts(r:Room){
  const {m}=r
  for(const [x,z,heading,n] of [[-3.84,20.16,0,1],[-3.84,38.81,0,2],[37.318,25.389,half,3]]){
    basketball(r,x,z,heading)
    r.zone('CIF Gym '+n,x,z,31.076,18.56,heading)
    m.frame(x,0,z,heading,()=>{
      for(const k of [-1,1]){
        m.box(15.255*k,1.126,0,.114,2.286,14.145,0x222326,UPHOLSTERY)
        for(let j=-7;j<=7;j++)m.box(15.19*k,1.139,j*.938,.044,2.223,.019,0x383f3f)
        r.label('Warriors crest',15.264*k,5.814,0,2.374,2.274,-half*k,wall,black,'art')
      }
      // Badminton and volleyball inlays share the hardwood.
      for(const s of [-1,1]){
        const c=0x34444c
        m.horizontal(s*9,.047,0,.052,9.1,c)
        m.horizontal(0,.047,s*4.5,18.073,.057,c)
        m.horizontal(s*3,.047,0,.053,9.053,c)
        for(let j=-1;j<=1;j++){
          const u=j*8.192
          m.horizontal(u+3.053*s,.052,0,.032,13.42,red)
          for(const v of [6.701,1.971,5.931])m.horizontal(u,.052,v*s,6.132,.031,red)
        }
      }
    })
  }
  m.box(-3.787,8.372,29.423,30.793,2.773,.32,0x404549,UPHOLSTERY)
  m.box(-3.787,6.981,29.423,30.803,.13,.35,iron)
  r.label('WATERLOO WARRIORS',-3.803,8.532,29.589,9.052,1.113,0,iron,cream)
  r.label('WATERLOO WARRIORS',-3.803,8.535,29.256,9.046,1.112,pi,iron,cream)
  vault(r,-3.807,29.485,30.871,38.207,10.826,true)
  vault(r,37.321,25.419,19.203,30.573,9.149,true)
  vault(r,56.759,25.419,19.598,30.572,5.856,false)
  r.divider(-3.844,10.378,30.786,0,wall,NaN,false,3.661)
  r.divider(11.671,19.883,18.972,half,wall,6.172,true,3.677,'GYM 1')
  r.divider(11.671,39.069,19.44,half,wall,6.624,true,3.677,'GYM 2')
  r.divider(9.757,48.54,3.844,0,wall,NaN,false,3.791)
  r.divider(27.718,25.415,30.581,half,wall,NaN,false,3.861)
  r.divider(37.338,10.105,19.194,pi,wall,6.989,false,3.761,'GYM 3')
  r.divider(46.941,25.363,30.608,half,wall,NaN,false,5.959)
  r.divider(49.376,10.105,4.862,pi,wall,0,true,3.525,'FITNESS CENTRE')
  r.divider(27.931,4.661,3.641,half,wall,NaN,false,3.471)
  r.zone('CIF Gym 3',37.32,25.53,18.907,30.608)
  fitness(r)
}
const red=0x8b2920
function closed(r:Room,x:number,z:number,a:number,tag:string){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.144,.004,1.213,2.286,.055,grey,STEEL)
    m.box(0,1.111,.029,1.101,2.217,.064,0xa77a4e,WOOD)
    m.box(.391,1.013,.083,.122,.367,.031,metal,STEEL)
    m.box(.348,1.088,.114,.231,.035,.054,silver)
    m.box(0,.127,.068,1.084,.256,.014,silver,STEEL)
    r.label(tag,.042,1.639,.074,.807,.259,0,iron,cream)
  })
}
function service(r:Room,x:number,z:number,w:number,d:number,title:string,a=0){
  const {m}=r
  m.box(x,height/2,z,w,height,d,wall,PLASTER)
  m.box(x,.073,z,w+.043,.149,d+.042,iron)
  r.block(x,z,w,d,0,height)
  const [u,v]=local(x,z,a,0,(a===0||a===pi?d:w)/2+.029)
  closed(r,u,v,a,title)
}
export function lockers(r:Room,x:number,z:number,n:number,a=0){
  const {m}=r,w=.341*n
  m.frame(x,0,z,a,()=>{
    m.box(0,.954,0,w,1.906,.499,grey)
    m.box(0,1.961,0,w+.052,.094,.543,iron)
    for(let i=0;i<n;i++){
      const u=-w/2+(i+.5)*.341
      m.box(u,1.022,.262,.329,1.788,.032,i%4===1?0x98a0a4:0x717c81,STEEL)
      for(let j=0;j<3;j++)m.box(u,1.717+j*.033,.282,.173,.014,.009,iron)
      m.box(u+.094,.991,.293,.06,.149,.033,iron)
      m.box(u,1.536,.287,.093,.046,.019,cream)
    }
  })
  r.block(x,z,w,.563,a,2.021)
}
function halls(r:Room){
  const {m}=r
  m.horizontal(-25.825,.014,8.324,81.28,3.875,0x757878,CARPET)
  m.horizontal(13.834,.011,30.86,3.89,49.021,0x919193,CARPET)
  m.horizontal(33.732,.013,8.188,35.881,3.264,0x8a8e8c,CARPET)
  m.horizontal(14.277,.012,-4.936,8.682,24.086,0x6e736f,CARPET)
  m.horizontal(-25.523,.015,-38.046,58.175,34.49,0x797d80,CARPET)
  m.horizontal(-22.526,.016,-24.89,47.247,8.283,0x777a7b,CARPET)
  // Shallow service rooms and the public route around the outside of the ice.
  r.divider(-25.644,-20.657,54.839,pi,wall,NaN,false,4.213)
  r.divider(5.072,-24.022,9.464,pi*.25,wall,0,false,4.209,'ARENA')
  r.divider(8.403,-37.992,21.346,half,wall,2.73,false,4.216)
  r.divider(-56.339,-24.044,9.47,-pi*.25,wall,NaN,false,4.218)
  service(r,13.211,-29.353,8.772,11.318,'STAFF',0)
  service(r,-48.134,-18.297,9.225,4.502,'TEAM ROOM',0)
  for(let i=0;i<4;i++)service(r,-31.299+i*10.237,-15.278,9.996,10.48,'DRESSING ROOM',0)
  r.divider(5.462,-14.273,7.949,half,wall,NaN,false,height)
  for(const [x,z] of [[17.975,-6.337],[17.941,-8.592]])r.bench('sofa-grey',x,z,-half)
  r.bench('drinks',11.162,-11.209,half)
  r.bench('vend',11.166,-9.98,half)
  service(r,7.579,-8.01,5.039,5.061,'WASHROOMS',half)
  service(r,6.882,-1.133,6.489,8.213,'OFFICE',half)
  r.plant(17.953,-1.667)
  r.plant(11.074,-5.758)
  r.divider(14.356,-16.349,9.109,0,cream,0,true,height,'ARENA')
  hanging(r,'ICEFIELD ARENA',8.718,-21.534,-half-.716,3.241,2.778,iron,cream)
  r.zone('Icefield lobby',14.474,-10.751,9.089,14.267)
  for(let k=0;k<4;k++)service(r,-51.726+k*5.755,-.213,5.461,13.029,'CHANGE ROOM')
  service(r,-24.29,-.279,9.678,12.949,'CHANGE ROOM')
  r.divider(-8.333,-7.414,22.194,0,wall,-8.818,false,height)
  r.divider(-8.414,6.302,22.047,0,wall,9.34,false,height,'LOCKERS')
  for(let i=0;i<2;i++){
    for(const s of [-1,1])lockers(r,-15.326+i*11.501,-2.494+s*.265,19,s>0?0:pi)
    for(const s of [-1,1])lockers(r,-15.326+i*11.501,.741+s*.265,19,s>0?0:pi)
  }
  for(const x of [-15.324,-9.257,-3.862])service(r,x,4.837,5.192,2.688,'WASHROOMS')
  r.zone('Icefield lockers',-8.541,-.211,22.033,13.568)
  desk(r,12.184,4.573,4.263,half+.211,'WARRIOR RECREATION',0x5c5d5b)
  r.patron('talk',15.858,4.811,-1.53)
  r.patron('talk',16.786,4.727,1.703)
  r.prop('bin',20.958,4.532)
  r.zone('Columbia Icefield',17.733,4.741,12.442,8.661)
  for(let i=0;i<4;i++){
    const z=14.316+i*7.449
    service(r,18.493,z,5.687,7.229,i%2?'WASHROOMS':'CHANGE ROOM',-half)
    service(r,24.503,z,6.036,7.231,'WARRIORS',-half)
    for(let s=0;s<2;s++)r.bench('seat-grey',14.883,z+1.999+s*.985,-half)
  }
  service(r,21.601,48.172,11.788,12.334,'STUDIO',-half)
  hanging(r,'GYMS 1 & 2',13.762,10.619,pi,2.638,2.783)
  hanging(r,'GYM 3   /   FITNESS CENTRE',25.653,8.287,-half,3.517,2.786)
  for(const x of [-59.166,-34.231,3.781])hanging(r,'FIELD HOUSE',x,8.348,half,3.033,2.732)
  for(const x of [-49.316,-42.667,-31.709,-11.241,-4.634])r.bench('sofa-grey',x,9.772,pi)
  r.zone('Field House link',-28.014,8.231,77.122,4.817)
}
export function icefield(r:Room){
  r.headroom=iceCeiling
  shell(r)
  halls(r)
  courts(r)
  arena(r)
}
