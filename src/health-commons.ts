import {label as words} from './things/localized-text-system/city.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {foyer,office,officeYaw} from './health-plan.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY,WOOD,type V} from './mesh.ts'
import type {Room} from './room.ts'

const chocolate=0x493431,steel=0x333639,ash=0x97948c

// Four pedestal tables on the east curtain wall. The seat surface is
// 737 mm above this landing, including the loose cushion.
function windowTables(r:Room){
  const m=r.m,x=38.971
  for(const z of [26.28,28.361,32.794,35.02]){
    m.frame(x,foyer,z,0,()=>{
      m.post(0,.007,0,.039,.277,steel,16,.258,STEEL)
      m.post(0,.039,0,.983,.036,steel,9,.036,STEEL)
      m.post(0,1.005,0,.062,.132,ink,9,.166,STEEL)
      m.post(0,1.04,0,.039,.345,0x282328,20,.345,WOOD)
    })
    r.barriers.circle(...r.world(x,z),.341,r.y+foyer-.121,1.21,false)
    for(const side of [-1,1]){
      const u=z+.589*side,a=side<0?0:pi
      m.frame(x,foyer,u,a,()=>{
        for(const s of [-1,1]){
          for(const t of [-1,1])m.tube([s*.183,.699,t*.159],[s*.214,.023,t*.221],.016,.019,steel,6,STEEL)
          m.box(.198*s,.253,0,.022,.024,.393,steel,STEEL)
          m.box(0,.297,.193*s,.39,.024,.02,steel,STEEL)
          m.box(s*.174,.696,0,.034,.033,.398,steel,STEEL)
        }
        m.box(0,.722,0,.412,.047,.389,0x473931,WOOD)
      })
      r.block(x,u,.414,.418,0,foyer+.736,false)
      r.seat(x,u,a,foyer+.282)
    }
  }
  const map=0xd1cdbd
  m.frame(31.548,foyer,32.364,pi,()=>{
    m.box(0,1.873,0,1.189,1.039,.099,ash,STEEL)
    m.face(0,1.873,.053,1.137,.987,map,PAINT)
    m.face(0,2.281,.062,.997,.058,0x326f75)
    for(let j=0;j<3;j++){
      m.face(.149-j*.068,2.074-.28*j,.066,.672,.186,0xaba898)
      m.face(-.03,2.072-.28*j,.069,.591,.054,0xe7e2cf)
    }
  })
  m.box(31.462,foyer+.488,32.055,1.397,.974,.529,0xccb898,WOOD)
  m.box(31.462,foyer+.989,32.055,1.438,.049,.547,0x9d9789,STEEL)
  for(const s of [-1,1]){
    m.box(31.469+s*.351,foyer+1.014,32.058,.376,.021,.215,ink,STEEL)
    m.face(31.469+s*.351,foyer+.831,31.785,.362,.158,s>0?0x3d789e:0xe0e2d3,PAINT,pi)
  }
  r.block(31.462,32.055,1.405,.539,0,foyer+1.002)
}

// Three separate waste stations appear along the route, with a smaller
// two-stream unit in the vestibule. Leave the side entrance unobstructed.
function station(r:Room,x:number,z:number,a:number,n:number,y=0){
  const w=n*.54,m=r.m
  m.frame(x,y,z,a,()=>{
    for(let i=0;i<n;i++){
      const u=(i+.5)*.54-w/2
      m.box(u,.507,0,.529,.985,.613,0x222325,PAINT)
      m.box(u,1.034,-.053,.534,.178,.51,steel,PAINT)
      m.box(u,1.115,.035,.329,.036,.197,ink)
      m.box(u,1.201,-.278,.526,.288,.092,steel,STEEL)
      const accent=[0x63a0bc,0x99988d,0x649966,0x808085][i]
      m.face(u,1.205,-.227,.493,.213,accent)
      m.face(u,.88,.312,.147,.039,ivory)
      for(let j=0;j<3;j++)m.face(u,.556-j*.041,.312,.33-j*.046,.026,accent)
      for(let j=0;j<4;j++)m.face(u-.18+j*.116,1.193,-.219,.087,.083,ivory)
    }
  })
  r.block(x,z,w,.621,a,y+1.358)
}

function galleryPier(r:Room){
  const m=r.m
  station(r,32.337,21.768,half,4,foyer)
  m.box(32.323,foyer+.54,23.62,.354,1.08,.403,ivory,PAINT)
  for(let j=0;j<5;j++)m.post(32.503,foyer+.151+j*.219,23.621,.077,.029,0x738485,7)
  m.face(32.324,foyer+.787,23.823,.284,.089,0x486c76,PAINT)
  r.block(32.323,23.62,.354,.403,0,foyer+1.08)
  r.label('1689',32.331,foyer+1.928,23.361,.449,.179,0,0x725039,ivory)
  m.box(32.635,foyer+1.78,23.044,.033,.541,.271,ivory,PLASTER)
  m.face(32.654,foyer+1.893,23.044,.236,.076,0x296189,PAINT,half)
  for(const z of [17.134,18.179,19.224]){
    m.box(32.346,foyer+.404,z,.617,.141,1.037,0x66544e,UPHOLSTERY)
    for(const k of [-1,1]){
      m.box(32.348,foyer+.181,z+.46*k,.507,.366,.018,silver,STEEL)
      m.box(32.348,foyer+.045,z+.46*k,.533,.039,.046,steel,STEEL)
    }
    r.block(32.346,z,.617,1.037,0,foyer+.467,false)
    r.seat(32.448,z,half,foyer)
  }
  // Pinboard and the small two-place table opposite the pier.
  m.frame(25.351,foyer+1.441,19.638,half,()=>{
    m.box(0,0,0,2.453,1.387,.076,steel,STEEL)
    m.face(0,0,.042,2.37,1.31,0xa08156,WOOD)
    for(let j=0;j<9;j++)for(let p=0;p<3;p++){
      const u=-1.023+j*.257+.023*Math.sin(j*8+p),v=.396*(p-1)+.044*Math.cos(p+j)
      const c=[0x8f5366,0x728ead,0x47867d,0xedbe6c][(p+3*j)%4]
      m.face(u,v,.051,.228,.347,ivory)
      m.face(u,v+.043,.056,.193,.196,c)
      m.face(u,v-.092,.057,.181,.018,ink)
    }
  })
  const x=26.604,z=19.672
  m.post(x,foyer+.025,z,.688,.047,steel,7,.047,STEEL)
  m.post(x,foyer+.705,z,.064,.409,ivory,15,.409,PAINT)
  r.barriers.circle(...r.world(x,z),.417,r.y+foyer-.241,1.027,false)
  for(const side of [-1,1]){
    const a=side<0?0:pi
    r.prop('chair-black',x,z+.644*side,a,foyer)
    r.block(x,z+.644*side,.417,.442,a,foyer+.849,false)
    if(side<0)r.seat(x,z+.644*side,a,foyer)
    else r.patron('study',x,z+.644*side,a,foyer)
  }
}

function roundel(r:Room){
  const m=r.m,a=-2.353
  m.frame(42.439,0,52.419,a,()=>{
    m.box(0,1.816,0,1.627,.888,.078,ink,STEEL)
    r.label('Health cooking club',0,1.816,.043,1.576,.832,0,0xf4eeeb,0xa7463e,'shop')
    const point=(angle:number):V=>[.609*Math.cos(angle),3.308+.609*Math.sin(angle),.072]
    for(let k=0;k<48;k++){
      const first=(k-6)*pi/24,from=point(first),to=point(first+pi/24)
      m.tri([0,3.308,.072],from,to,[0xe6b83a,0xe8e7dc,0x232124,0xbe3541][Math.floor(k/12)],PAINT)
      m.tube(from,to,.007,.007,ink,4)
    }
  })
  // Four armchairs below the television. The end pair turn back
  // toward one another, to either side of the low round ottoman.
  for(const [x,z,a] of [[39.57,50.94,2.167],[40.836,51.744,3.068],[41.964,51.557,-2.673],[42.798,50.795,-1.878]]){
    m.frame(x,0,z,a,()=>{
      for(const s of [-1,1]){
        m.box(s*.336,.357,0,.134,.532,.739,chocolate,UPHOLSTERY)
        for(const k of [-1,1])m.post(s*.327,.012,k*.307,.11,.033,ink,6)
      }
      m.box(0,.21,0,.699,.223,.667,chocolate,UPHOLSTERY)
      m.box(0,.375,.043,.552,.147,.608,0x523c38,UPHOLSTERY)
      m.box(0,.598,-.281,.767,.557,.202,chocolate,UPHOLSTERY)
      m.box(0,.862,-.273,.691,.082,.166,0x4f3c36,UPHOLSTERY)
    })
    r.block(x,z,.815,.781,a,.879,false)
    r.seat(x,z,a)
  }
  m.post(41.303,.016,50.436,.337,.314,0x5f4239,16,.314,UPHOLSTERY)
  r.barriers.circle(...r.world(41.303,50.436),.32,r.y-.166,.566,false)
  for(const [x,z]of [[38.269,48.483],[39.215,49.487],[40.334,50.373],[41.453,49.649],[40.334,48.856]]){
    m.post(x,3.428,z,3.797,.008,ink,5)
    m.post(x,3.311,z,.196,.174,0x403d37,11,.056,STEEL)
    m.post(x,3.297,z,.029,.147,0xffecd5,11,.149,LIGHT)
  }
}

// The roundel on the screen is a wood carving with a dark backing.
// It faces the entrance at an angle, separate from the green counter sign.
function woodSeal(r:Room){
  const m=r.m,dark=0x41251d,wood=0x926446
  m.frame(32.359,1.541,48.943,-.476,()=>{
    m.tube([0,0,-.039],[0,0,.036],.662,.662,dark,36,WOOD)
    m.frame(0,0,-.045,pi,()=>{
      const star=(j:number):V=>{
        const a=j*pi/5,w=j%2?.057:.14
        return [Math.sin(a)*w,.447+w*Math.cos(a),0]
      }
      for(let i=0;i<10;i++)m.tri([0,.447,0],star(i+1),star(i),wood,PAINT)
      m.tube([0,.038,-.004],[0,.038,.003],.126,.124,wood,16,PAINT)
      m.quad([-.104,-.639,0],[.104,-.639,0],[.076,-.12,0],[-.076,-.12,0],wood,PAINT)
      for(const side of [-1,1]){
        for(let j=0;j<2;j++){
          m.tri([side*.218,.171,0],[side*.336,.344-j*.092,0],[0,.214,0],wood,PAINT)
          m.tri([side*.218,.171,0],[0,.214,0],[side*.336,.344-j*.092,0],wood,PAINT)
        }
        for(let j=0;j<3;j++){
          const point=(i:number):V=>[side*(.167+j*.078+Math.sin(i*1.37)*.028+i*.005),
            .147-j*.029-i*(.065-.006*j),0]
          for(let k=0;k<11;k++)m.tube(point(k),point(k+1),.021,.021,wood,5,PAINT,false)
        }
        for(let j=0;j<6;j++){
          const v=.06-j*.078
          m.tube([side*.411,v,0],[side*Math.sqrt(.63**2-v*v),v-.023,0],.018,.019,wood,5,PAINT,false)
        }
      }
    })
  })
}

function coffeeScreen(r:Room){
  const m=r.m,z=47.238
  // The screen projects beyond the east end of the timber seating.
  m.box(32.174,.181,z,.302,.362,3.643,0x342d28,WOOD)
  m.box(32.184,3.191,z,.329,.131,3.646,0x825330,WOOD)
  for(let j=0;j<13;j++)m.box(32.188,1.742,z-1.77+j*.295,.214,2.957,.052,0x976437,WOOD)
  r.block(32.184,z,.312,3.647,0,3.263)
  woodSeal(r)
}

function sideEntry(r:Room){
  const m=r.m
  for(const [i,[x,z]]of [[63.924,1.046],[62.581,1.046]].entries()){
    const [u,v]=office(x,z)
    m.frame(u,0,v,officeYaw,()=>{
      const bin=i?0x7ca9ac:0x345d9d
      m.box(0,.521,0,1.089,.806,.717,bin,PAINT)
      m.box(0,.939,0,1.186,.069,.833,bin,PAINT)
      m.box(0,.904,.357,1.057,.076,.059,steel,STEEL)
      for(const s of [-1,1])for(const t of [-1,1]){
        m.tube([.442*s-.029,.09,.289*t],[.442*s+.029,.09,.289*t],.071,.071,steel,8)
      }
    })
    r.block(u,v,1.154,.834,officeYaw,.974)
  }
  const [u,v]=office(66.109,1.641)
  m.horizontal(u,.012,v,1.357,1.964,0x555457,CARPET,officeYaw)
  for(const [j,x] of [43.974,45.086].entries()){
    r.prop(j?'drinks':'vend',x,50.347,pi)
    for(const side of r.block(x,50.347,1.087,.817,pi,1.913))side.casing=true
    r.counter(j?words('health-commons.counter.get-a-drink'):words('health-commons.counter.vending-machine'),x,49.911,j?'drink':'snack')
  }
}

export function foyerFurnishings(r:Room){
  windowTables(r)
  galleryPier(r)
  sideEntry(r)
  station(r,39.755,44.943,0,4)
  station(r,32.978,50.789,pi,2)
  roundel(r)
  coffeeScreen(r)
  // The darker tactile tile marks both sets of changes in grade.
  for(const [x,z,y,w]of [[35.855,7.79,foyer,3.534],[36.866,35.92,foyer,5.298],
      [36.842,37.861,0,5.259],[33.329,32.454,foyer,1.383]]){
    r.m.horizontal(x,y+.014,z,w,.582,0x464449,TILE)
    for(let j=0;j<4;j++)r.m.horizontal(x,y+.016,z-.194+j*.131,w-.038,.016,0x605f60,PAINT)
  }
}
