import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,BRICK,ROOF,STEEL,PLASTER,TILE,CARPET,WOOD,UPHOLSTERY,STONE,SLATS} from './mesh.ts'
import {basketOffset} from './park-plan.ts'
import {arc} from './park-kit.ts'
import {rim} from './park-sports.ts'
import {freeThrow} from './park-games.ts'
import {insideWorld,local,segments,type Ring} from './geo.ts'
import type {Room} from './room.ts'
import {alum,clubWall,counter,iron,light,lockers,pi,white,walnut,type Skin} from './park-club-kit.ts'

const purple=0x482263,gold=0xedb33f,brick=0xa55d43
const half=pi*.5,hall=9.316,wing=4.157
const court:Ring=[[-16.283,-10.397],[16.283,-10.397],[16.283,10.397],[-16.283,10.397]]
const annex:Ring=[[-21.308,29.423],[33.86,29.423],[33.86,10.397],[-25.906,10.397],[-25.906,17.807],[-21.308,17.807]]

// The Seagram facility has a single intramural gym. The larger triple
// gymnasium on University Avenue belongs to the Athletic Complex.
export const stadiumSkin:Skin=(m,glass,l,gfx,near)=>{
  const [x,z]=l.origin
  for(const [index,e] of l.edges.entries()){
    const gym=index>=3&&index<=5
    const lobby=index===6||index===7||index===8||index===0
    clubWall(m,glass,l,e,gfx,near,gym?hall:wing,brick,BRICK,iron,lobby)
  }
  m.frame(x,l.b.base,z,l.yaw,()=>{
    m.slab(court,hall,0x777772,ROOF)
    m.slab(annex,wing-.044,0x757979,ROOF)
    m.box(0,(hall+wing)*.5,10.397,32.565,hall-wing,.183,brick,BRICK)
    m.box(0,hall-.11,10.397,32.665,.241,.277,iron)
    m.box(0,hall+.04,0,32.729,.124,21.001,0x636968,STEEL)
    for(const d of [-1,1]){
      m.frame(d*16.283,0,0,d*half,()=>{
        m.box(0,6.932,.118,20.759,1.539,.093,0x364248,STEEL)
        if(near){
          for(let i=-7;i<=7;i++)m.box(i*1.436,6.918,.198,.069,1.637,.125,iron)
          for(let j=-4;j<=4;j++)m.box(0,6.925+j*.169,.218,20.674,.033,.154,alum)
        }
      })
    }
    m.frame(0,0,-10.397,pi,()=>{
      m.box(0,6.7,.074,31.956,2.314,.257,0x292b31,STEEL)
      gfx.poster.sign(m,'UNIVERSITY STADIUM',0,6.712,.209,25.373,1.599,0,0x292b31,gold)
      for(const s of [-1,1])m.box(0,6.698+s*1.046,.205,31.925,.043,.095,gold)
      if(near)for(let j=-3;j<=3;j++)m.box(j*4.487,2.798,.124,.243,5.62,.189,0x95503b,BRICK)
    })
    m.frame(-16.283,0,0,-half,()=>{
      m.box(-5.974,3.65,.142,3.713,2.582,.175,purple)
      gfx.poster.sign(m,'81',-5.974,3.688,.239,2.978,2.112,0,purple,gold)
    })
    if(!near)return
    // Equipment on the flat field-house roof, in the two principal groups
    // visible from above the home grandstand.
    for(const [x,z,w,d] of [[5.931,13.348,5.611,3.909],[27.932,13.068,2.227,3.594]]){
      m.box(x,wing+.611,z,w,1.237,d,0xc5c2b7,STEEL)
      m.box(x,wing+1.199,z,w+.081,.144,d+.071,white)
      m.box(x,wing+.638,z+d*.5,w-.358,.81,.118,iron,SLATS)
    }
    for(let i=0;i<11;i++)for(const v of [11.268,28.531]){
      const u=-20.483+i*5.271
      m.post(u,wing-.067,v,.32,.139,alum,7,.157,STEEL)
      m.post(u,wing+.207,v,.116,.248,white,8,.191)
    }
  })
}

function trusses(r:Room){
  const m=r.m
  for(let j=-3;j<=3;j++){
    const x=j*4.5
    for(const y of [8.089,8.986])m.box(x,y,0,.185,.179,20.731,white)
    for(let k=0;k<16;k++){
      const z=(k-8)*1.285,a=k%2===0
      m.tube([x,a?8.089:8.986,z],[x,a?8.986:8.089,z+1.285],.051,.051,white,4,0,false)
    }
    for(const k of [-1,1]){
      m.box(x,4.197,k*10.182,.232,8.394,.276,white)
      r.block(x,k*10.182,.232,.276,0,8.394)
    }
  }
  for(const v of [-6.963,-2.324,2.324,6.963]){
    m.tube([-16.292,8.588,v],[16.292,8.588,v],.099,.099,iron,6,STEEL)
    for(let j=-3;j<3;j++){
      const x=(j+.5)*4.508
      light(m,x,7.763,v,2.518,.481)
      for(const d of [-1,1])m.post(x+d,7.814,v,.854,.016,iron,5)
    }
  }
}

function basket(r:Room,dir:number){
  const m=r.m
  m.frame(0,0,0,dir<0?pi:0,()=>{
    for(const k of [-1,1]){
      m.tube([12.962,3.242,k*.659],[12.998,8.119,k*.644],.055,.055,iron,7,STEEL)
      m.tube([12.94,3.838,k*.606],[15.751,7.993,k*.871],.054,.054,iron,7,STEEL)
      m.tube([12.998,6.081,k*.644],[12.977,4.136,-k*.629],.034,.034,iron,6,STEEL)
      m.box(12.857,3.493,k*.875,.072,1.116,.071,iron)
      m.box(12.857,3.491+k*.53,0,.068,.073,1.852,iron)
      m.box(12.797,3.303,k*.296,.057,.458,.046,white)
      m.box(12.797,3.303+k*.216,0,.057,.046,.626,white)
    }
    m.box(12.842,2.942,0,.151,.112,1.892,purple,UPHOLSTERY)
    m.box(12.764,3.049,0,.226,.067,.139,0xd16b2d)
    m.frame(basketOffset,0,0,0,()=>rim(m))
    m.box(16.051,1.117,0,.181,2.223,7.567,purple,UPHOLSTERY)
    r.block(16.051*dir,0,.206,7.567,0,2.226)
    for(let j=-4;j<=4;j++)m.box(15.956,1.121,j*.829,.033,2.216,.021,0x2b1839)
    r.label('GOLDEN HAWKS',15.921,1.157,0,4.221,.556,-half,purple,white)
    for(let j=-2;j<=2;j++){
      const z=j*3.386
      m.box(16.129,6.442,z,.135,1.324,3.007,0x78868e,SLATS)
      for(const k of [-1,1])m.box(16.061,6.439+k*.657,z,.122,.065,3.094,iron)
    }
  })
  r.glass.face(dir*12.852,3.496,0,1.81,1.072,0xc4d6dd,0,-dir*half)
  freeThrow(r,dir)
}

function courtLines(m:Batch){
  const ink=0x25272d,red=0xae4438
  const line=(x:number,z:number,w:number,d:number,c=ink,y=.017,a=0)=>m.horizontal(x,y,z,w,d,c,0,a)
  const curve=(points:Ring,c=ink)=>{
    for(const [u,v,len,a] of segments(points))line((u[0]+v[0])*.5,(u[1]+v[1])*.5,len+.009,.053,c,.019,a)
  }
  curve(arc(0,0,1.8))
  line(0,0,.047,15.033)
  for(const dir of [-1,1])m.frame(0,0,0,dir<0?pi:0,()=>{
    line(14,0,.054,15.047)
    line(0,7.5,28.06,.052)
    line(8.17,0,.051,4.914)
    for(const k of [-1,1]){
      line(11.083,k*2.448,5.839,.047)
      line(13.211,k*6.733,1.571,.056)
      for(let j=0;j<4;j++)line(9.184+j*.873,k*2.546,.064,.244)
    }
    line(9,0,.048,9.024,red,.013)
    line(3,0,.047,9.024,red,.013)
    line(0,4.5,18.035,.041,red,.013)
    curve(arc(8.17,0,1.801))
    curve(arc(basketOffset,0,6.734,57,half,1.5*pi))
    curve(arc(basketOffset,0,1.231,21,half,1.5*pi))
    // Cross-court badminton boundaries in the intramural layout.
    for(const x of [-3.576,-2.936,2.936,3.576])line(x+6.816,0,.032,13.41,white,.008)
    for(const z of [1.98,5.947,6.7])line(6.81,z,7.217,.032,white,.008)
  })
}

function bench(r:Room,x:number,z:number,a:number,w:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.449,0,w,.072,.405,walnut,WOOD)
    m.box(0,.403,0,w-.144,.089,.241,iron)
    for(let j=0;j<4;j++)m.box((j-1.5)*(w-.456)/3,.21,0,.075,.425,.354,iron)
  })
  r.block(x,z,w,.409,a,.485,false)
  const n=Math.floor(w/.92)
  for(let j=0;j<n;j++){
    const p=local(x,z,a,((j+.5)/n-.5)*w,0)
    const [X,Z]=r.world(...p)
    if(insideWorld(X,Z,.474))r.seat(...p,a)
  }
}

function teamRooms(r:Room){
  const m=r.m
  for(const [i,x] of [-15.739,-4.702].entries()){
    const z=22.921,w=11.011
    const name='Team room '+(i+1)
    m.horizontal(x,.016,z,w,12.947,0x777681,CARPET)
    r.divider(x,16.47,w,pi,0xd0c9bb,0,true,4.021,name)
    r.divider(x+w*.5,z,12.951,half,0xd8d1c5,NaN,false,4.021)
    r.zone(name,x,z,w,12.867)
    m.box(x,1.576,29.07,6.194,1.264,.074,iron)
    m.box(x,1.581,28.998,6.046,1.161,.088,0xe5e6dd)
    r.block(x,29.138,6.222,.394,0,2.214)
    for(let j=-2;j<=2;j++){
      m.box(x+j*.81,1.584,28.949,.029,.823,.013,0x54827e)
      m.box(x+j*.81,1.592,28.944,.114,.057,.011,0x54827e)
    }
    r.label('LAURIER',x,2.523,28.94,4.22,.487,pi,purple,gold)
    for(let j=0;j<4;j++){
      const v=18.659+2.113*j
      for(const d of [-1,1]){
        const u=x+d*2.44
        m.box(u,.755,v,3.198,.076,.776,0x9d805a,WOOD)
        for(const s of [-1,1])m.box(u+s*1.34,.359,v,.059,.718,.571,iron)
        r.block(u,v,3.233,.791,0,.788,false)
        for(const a of [-.931,0,.931]){
          r.prop('chair-wood',u+a,v-.652)
          r.block(u+a,v-.652,.452,.422,0,.889,false)
        }
      }
    }
    for(const u of [x-2.571,x+2.571])for(const v of [18.544,22.648,26.921])light(m,u,3.773,v)
  }
}

function stadiumLobby(r:Room){
  const m=r.m
  m.slab(annex,0,0xa6a299,TILE)
  m.slab(annex,4.071,0xe5e3da,PLASTER,[],true)
  r.divider(0,10.397,32.569,0,0xe2dbd0,-12.41,false,9.195,'Stadium Gym')
  m.box(0,1.126,10.249,6.311,2.248,.142,purple,UPHOLSTERY)
  r.label('EXIT',-12.41,2.664,10.294,1.152,.274,pi,0x28613e,white)
  m.box(-1.457,4.518,10.179,4.694,1.861,.222,iron)
  r.label('HOME     0         0     GUEST',-1.457,4.761,10.042,4.262,.542,pi,iron,white)
  r.label('20:00',-1.457,4.045,10.041,2.312,.665,pi,iron,gold)
  r.zone('University Stadium',-6.468,13.479,38.819,5.796)
  r.zone('Field entrance',6.418,22.593,11.146,13.313)
  r.zone('Team lockers',22.766,22.549,21.892,13.588)
  for(let j=0;j<10;j++)light(m,j*5.664-23.197,3.834,13.412,2.243,.431)
  m.horizontal(-23.323,.024,14.01,4.834,3.133,0x3b393c,CARPET)
  m.horizontal(6.391,.024,27.896,3.633,2.807,0x3b393c,CARPET)
  for(const x of [-17.884,-5.939,.017]){
    m.box(x,1.744,10.543,2.038,1.423,.147,iron)
    m.box(x,1.749,10.634,1.944,1.336,.074,purple)
    for(let j=0;j<3;j++)m.box(x-.585+j*.585,1.597,10.676,.49,.753,.032,0xeee8db)
    r.label('LAURIER ATHLETICS',x,2.209,10.687,1.794,.218,0,purple,gold)
  }
  teamRooms(r)
  // Concourse with a field-side exit and a change area behind a privacy wall.
  r.divider(11.986,21.692,15.413,half,0xc0bcb3,3.255,false,4.031,'Team lockers')
  r.divider(22.913,14.024,21.878,0,0xc0bcb3,NaN,false,4.031)
  for(let j=0;j<4;j++)lockers(r,15.376+5.204*j,28.899,pi,11,j%2?purple:0x535c67)
  for(let j=0;j<3;j++)lockers(r,18.153+5.518*j,14.47,0,12,j%2?0x535c67:purple)
  for(const z of [17.122,25.924])for(const u of [17.876,23.449,29.051])bench(r,u,z,z<20?0:pi,4.467)
  for(const x of [14.983,21.996,29.413])for(const z of [16.283,21.714,26.695])light(m,x,3.777,z,2.718)
  counter(r,2.068,20.377,half,4.264,walnut,'RECREATION')
  r.patron('standing',1.441,20.514,half)
  r.bench('drinks',1.416,25.863,half)
  r.counter(words('park-gym.counter.get-a-drink'),2.414,25.863,'drink')
  r.plant(1.47,27.678)
  bench(r,11.124,23.823,-half,4.112)
  for(const z of [17.202,21.987,26.549])light(m,6.379,3.799,z,2.517)
  m.box(11.854,1.965,23.781,.174,1.069,5.137,purple)
  r.label('GOLDEN HAWKS',11.754,1.978,23.782,4.802,.727,-half,purple,gold)
}

export function stadiumInterior(r:Room){
  const {m}=r
  r.h=hall-.151
  r.headroom=(_x,z)=>z>10.397?4.07:8.894
  m.slab(court,0,0xc7965f,BOARD)
  m.slab(court,9.156,0xd7d7ce,PLASTER,[],true)
  r.zone('Stadium Gym',0,0,32.446,20.71)
  trusses(r)
  courtLines(m)
  for(const dir of [-1,1]){
    basket(r,dir)
    m.box(dir*16.153,3.651,0,.073,7.349,20.644,0xe0dccf,PLASTER)
    m.box(dir*16.129,2.499,0,.165,.217,20.588,purple)
    m.box(dir*16.128,2.661,0,.169,.081,20.588,gold)
    m.box(0,5.399,dir*10.268,32.351,.131,.166,alum,STEEL)
    bench(r,dir*6.538,-9.406,0,5.947)
  }
  m.box(0,3.722,-10.248,32.481,7.48,.092,0xe4dfd5,PLASTER)
  m.box(0,1.138,-10.154,7.646,2.293,.149,purple,UPHOLSTERY)
  r.label('LAURIER',0,1.241,-10.061,4.865,.83,0,purple,gold)
  for(let j=-5;j<=5;j++){
    const x=j*2.617
    const paper=j%2?purple:gold,ink=j%2?gold:purple
    m.box(x,5.066,-10.073,1.019,1.623,.093,paper)
    m.box(x,4.489,-10.011,.945,.087,.032,ink)
    m.box(x,5.731,-10.011,.945,.047,.032,ink)
    r.label('WLU',x,5.204,-10.013,.848,.451,0,paper,ink)
  }
  stadiumLobby(r)
}
