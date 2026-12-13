import {barn,basketball,court,courtShades,gazebo,hilltop,shelters,washroom,type Court} from './park-plan.ts'
import {aluminium,bench,cedar,charcoal,cream,evergreen,fixture,pad,parkSign,picnicTable,support} from './park-kit.ts'
import {Batch,BOARD,PAINT,ROOF,SLATS,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {local} from './geo.ts'
import {hip} from './park-roof.ts'
const pi=Math.PI

export function pitched(m:Batch,w:number,d:number,eave:number,rise:number,color:number,seams=.38){
  const a=w*.5,b=d*.5
  for(const s of [-1,1]){
    m.frame(0,0,0,s>0?0:pi,()=>{
      const p:V[]=[[-a,eave,b],[a,eave,b],[a,eave+rise,0],[-a,eave+rise,0]]
      m.quad(p[0],p[1],p[2],p[3],color,ROOF)
      m.quad(p[3],p[2],p[1],p[0],0xbcbcb1,BOARD)
      m.box(0,eave-.058,b,w,.133,.089,color,STEEL)
      m.tube([a,eave-.023,b],[a,eave+rise-.023,0],.083,.083,color,4,STEEL)
      const n=Math.ceil(w/seams)
      for(let i=0;i<n;i++){
        const x=i*w/n-a
        m.tube([x,eave+.011,b],[x,eave+rise+.011,0],.017,.017,color,4,STEEL,false)
      }
    })
  }
  m.box(0,eave+rise,0,w+.1,.079,.177,color,STEEL)
}

function parkedBike(m:Batch,colour:number){
  const dark=0x2a2c2e
  for(const s of [-1,1]){
    const hub:V=[0,.369,s*.534]
    const wheel=(a:number,r:number):V=>[0,.369+r*Math.sin(a),s*.534+r*Math.cos(a)]
    for(let i=0;i<20;i++){
      const a=i*pi/10
      m.tube(wheel(a,.334),wheel(a+pi/10,.334),.018,.018,dark,6,0,false)
      m.tube(wheel(a,.309),wheel(a+pi/10,.309),.007,.007,aluminium,4,STEEL,false)
      m.tube(hub,wheel(a,.31),.002,.002,aluminium,3,STEEL,false)
    }
    const joint:V=[0,.801,s<0?-.209:.344]
    m.tube(hub,joint,.019,.019,colour)
    m.tube(joint,[0,.354,-.032],.021,.021,colour)
    m.tube(joint,[0,.978,joint[2]-.057],.016,.016,aluminium)
  }
  m.tube([0,.354,-.032],[0,.369,-.534],.014,.014,colour)
  m.tube([0,.801,-.209],[0,.801,.344],.018,.018,colour)
  m.tube([-.036,.353,-.032],[.051,.353,-.032],.073,.073,dark,12)
  m.tube([-.237,.978,.291],[.237,.978,.291],.014,.014,dark)
  m.box(0,.981,-.27,.151,.046,.213,dark)
  for(const s of [-1,1]){
    m.tube([s*.056,.354,-.032],[s*.056,.354+s*.152,-.032],.012,.012,aluminium)
    m.box(s*.095,.354+s*.152,-.032,.09,.021,.078,dark)
    m.tube([s*.237,.978,.291],[s*.269,1.014,.165],.02,.02,dark)
  }
}

function bicycleShelter(site:CampusProps,s:Court){
  const blue=0x164d88
  const y=fixture(site,[s.x,s.z],s.yaw,m=>{
    for(let i=-5;i<=5;i++){
      const x=i*1.061
      m.frame(x,0,-.574,0,()=>{
        for(const v of [-.374,.374]){
          m.post(0,.03,v,.017,.085,blue,10,.085,STEEL)
          m.post(0,.043,v,.488,.024,blue,10,.024,STEEL)
        }
        m.box(0,.442,0,.021,.062,.748,blue,STEEL)
        const point=(k:number):V=>[0,.529+.374*Math.sin(k*pi/14),.374*Math.cos(k*pi/14)]
        for(let j=0;j<14;j++)m.tube(point(j),point(j+1),.024,.024,blue,7,STEEL,false)
        if(i===-3||i===2)m.frame(.128,0,0,i<0?.077:pi-.081,()=>parkedBike(m,i<0?0xc56d2d:0x3e6e6d))
      })
    }
  })
  for(let i=-5;i<=5;i++){
    const bike=i===-3||i===2
    site.physics.outdoor.box(...s.at(i*1.061+(bike?.11:0),-.574),bike?.487:.049,bike?1.791:.796,s.yaw,y-.09,1.136)
  }
  for(let i=-2;i<=2;i++)bench(site,s.at(i*2.36,1.297),s.yaw,2.239)
}

function courtSunshades(site:CampusProps){
  const gold=0xeec451
  for(const [u,v] of courtShades){
    const p=basketball.at(u,v)
    const y=fixture(site,p,basketball.yaw,m=>{
      m.post(0,-.11,0,.204,.52,0x99998d,20,.554,STONE)
      m.post(0,.038,0,.369,.51,0xb6b3a5,24,.968,STONE)
      m.post(0,.406,0,.069,.971,0xd0cdc1,24,.976,STONE)
      m.post(0,.429,0,2.071,.044,gold,12)
      m.post(0,2.066,0,.207,.067,0xd5a638,10)
      for(let i=0;i<16;i++){
        const outer=(k:number):V=>{
          const a=k*pi/8,r=k%2?1.152:1.287
          return [r*Math.cos(a),k%2?2.239:2.106,r*Math.sin(a)]
        }
        const middle:V=[0,2.519,0],a=outer(i),b=outer(i+1)
        m.tri(a,middle,b,i%2?0xfad866:0xffdc76,PAINT)
        m.tri(a,b,middle,i%2?0xe5bb4f:0xf5cc64,PAINT)
        m.tube(a,b,.013,.013,gold,6,STEEL,false)
        if(i%2===0){
          m.tube(middle,a,.014,.014,gold,6,STEEL,false)
          m.tube([0,2.081,0],[a[0]*.614,2.235,a[2]*.614],.012,.012,gold,6,STEEL,false)
        }
      }
    })
    site.physics.outdoor.circle(...p,.946,y-.151,.624,false)
    site.physics.outdoor.circle(...p,.069,y-.12,2.642)
    for(let i=0;i<6;i++){
      const a=basketball.yaw+pi*.5+i*pi/3
      const [x,z]=local(...p,a,0,.824)
      site.seat(x,y+.012,z,a)
    }
  }
}

function harvest(site:CampusProps){
  for(const [index,q] of shelters.entries()){
    const yaw=q.yaw
    const s=court(q.x,q.z,yaw,14.24,5.18)
    fixture(site,[q.x,q.z],yaw,m=>{
      pad(m,14.41,5.15)
      for(const t of [-1,1]){
        m.box(0,2.719,t*1.925,13.99,.2,.11,charcoal,STEEL)
        for(const u of [-5.96,0,5.96]){
          m.box(u,1.339,t*1.925,.11,2.792,.112,charcoal,STEEL)
          m.box(u,.097,t*1.925,.226,.104,.227,charcoal)
        }
      }
      // Both canopies have shallow mono-pitch galvanized sheet roofs.
      const z=2.71,x=7.23,y=2.829
      m.quad([-x,y,z],[x,y,z],[x,y+.43,-z],[-x,y+.43,-z],0xc1c8cb,STEEL)
      m.quad([-x,y+.43,-z],[x,y+.43,-z],[x,y,z],[-x,y,z],0xa9aba8)
      for(let i=0;i<=46;i++){
        const u=-x+2*x*i/46
        m.tube([u,y,z],[u,y+.43,-z],.023,.023,aluminium,5,STEEL,false)
        if(i%4===0)m.tube([u,y-.047,z],[u,y+.362,-z],.072,.072,0x767f82,4,STEEL)
      }
      for(const side of [-1,1]){
        m.box(0,y+(side<0?.399:-.06),side*z,14.5,.121,.058,aluminium)
        m.tube([side*x,y-.031,z],[side*x,y+.399,-z],.089,.089,aluminium,4)
      }
    })
    for(const t of [-1,1])for(const u of [-5.96,0,5.96])support(site,s,u,t*1.925,.082)
    if(index===1)bicycleShelter(site,s)
    else for(const u of [-4.69,-1.55,1.55,4.69])picnicTable(site,s.at(u,0),yaw+pi*.5,true,2.41)
  }
  courtSunshades(site)
  for(const [x,z] of [[676.19,484.13],[679.43,486.47],[682.39,488.81]])bench(site,[x,z],2.515,1.829)
  parkSign(site,[695.19,466.48],-.41,'Splash pad','Waterloo Park')
}

function bracket(m:Batch){
  const point=(i:number,r:number):V=>{
    const t=i*pi/24
    return [.616-r*Math.cos(t),-.616+r*Math.sin(t),0]
  }
  for(const r of [.504,.586])for(let i=0;i<12;i++)m.tube(point(i,r),point(i+1,r),.012,.012,cream,5,STEEL,false)
  m.box(.059,-.301,0,.029,.603,.039,cream,STEEL)
  m.box(.305,-.058,0,.605,.027,.035,cream,STEEL)
  for(const [x,y,r] of [[.146,-.145,.071],[.341,-.087,.039],[.087,-.341,.039]]){
    for(let i=0;i<12;i++){
      const p=(j:number):V=>[x+r*Math.cos(j*pi/6),y+r*Math.sin(j*pi/6),0]
      m.tube(p(i),p(i+1),.009,.009,cream,5,STEEL,false)
    }
  }
}

function timber(site:CampusProps){
  const {x,z,yaw,at}=hilltop
  const eave=2.892,brown=0x745136
  const columns=[-6.14,-3.07,0,3.07,6.14],ends=[-4.106,-1.368,1.368,4.106]
  const post=(u:number,v:number,angle:number)=>{
    support(site,hilltop,u,v,.124,eave)
    fixture(site,at(u,v),yaw,m=>{
      m.box(0,1.328,0,.153,2.852,.157,brown,WOOD)
      m.box(0,.088,0,.198,.118,.204,0x66543f,STEEL)
      for(const t of [angle,angle+pi])m.frame(0,2.634,0,t,()=>bracket(m))
      if(Math.abs(v)>4&&Math.abs(u)>6)m.frame(0,2.634,0,-Math.sign(v)*pi*.5,()=>bracket(m))
    })
  }
  fixture(site,[x,z],yaw,m=>{
    pad(m,12.63,8.585)
    for(const s of [-1,1]){
      m.box(0,eave-.151,s*4.106,12.48,.282,.173,brown,WOOD)
      m.box(s*6.14,eave-.151,0,.17,.282,8.338,brown,WOOD)
    }
    for(const u of columns){
      m.box(u,eave-.108,0,.105,.176,8.216,brown,WOOD)
      for(const s of [-1,1]){
        const v=Math.max(0,Math.abs(u)-2.242)
        m.tube([u,eave-.029,s*4.911],[u,eave+1.381-.289*v,s*v],.099,.099,brown,4,WOOD)
      }
    }
    for(let j=-12;j<=12;j++){
      const u=.566*j
      for(const s of [-1,1]){
        const v=Math.max(0,Math.abs(u)-2.242)
        m.tube([u,eave-.028,s*4.911],[u,eave+1.379-.289*v,s*v],.029,.029,brown,4,WOOD)
      }
    }
    hip(m,14.36,9.861,eave,1.427,0x34705a,true)
  })
  for(const side of [-1,1]){
    for(const u of columns)post(u,side*4.106,0)
    for(const v of ends.slice(1,-1))post(side*6.14,v,pi*.5)
  }
  for(const u of [-4.623,-1.542,1.542,4.623])for(const v of [-2.596,0,2.596])picnicTable(site,at(u,v),yaw)
  parkSign(site,at(7.73,3.88),yaw,'Hilltop','Picnic shelter')

  const g=gazebo,red=0xb75240
  fixture(site,[g.x,g.z],g.yaw,m=>{
    const n=6,r=3.231
    m.post(0,-.277,0,.308,3.674,0xb5b6a9,n,3.674,STONE)
    m.post(0,2.631,0,.126,3.862,cream,n,3.862,BOARD)
    m.post(0,2.748,0,1.096,3.899,red,n,.453,ROOF)
    m.post(0,3.799,0,.554,.452,0x4a372a,n,.452,SLATS)
    for(let i=0;i<6;i++)m.post(0,3.823+i*.082,0,.049,.485,red,n,.453,STEEL)
    m.post(0,4.28,0,.741,.557,red,n,.025,ROOF)
    m.post(0,4.998,0,.097,.041,0xf0d195)
    for(let i=0;i<6;i++){
      // The six pale steel uprights lie on the same radii as the seams.
      m.frame(0,0,0,i*pi/3,()=>{
        m.box(0,1.331,r,.15,2.783,.151,0xdedac5,STEEL)
        m.tube([0,2.671,3.823],[0,3.863,.436],.054,.054,cream,4,STEEL)
        m.tube([0,2.762,3.895],[0,3.87,.438],.034,.034,red,4,STEEL)
        m.tube([0,3.787,.434],[0,4.314,.434],.037,.037,red,4,STEEL)
        m.tube([0,4.308,.556],[0,5.015,0],.023,.023,red,5,STEEL)
      })
      m.frame(0,0,0,(i+.5)*pi/3,()=>{
        const v=r*.866
        m.box(0,2.584,v,r,.143,.146,0xdedac5,STEEL)
        for(let j=-4;j<=4;j++)m.tube([j*.362,2.763,3.358],[j*.042,3.853,.375],.015,.015,red,4,STEEL,false)
      })
    }
  })
  for(let i=0;i<6;i++){
    const [u,v]=local(0,0,i*pi/3,0,3.231)
    support(site,g,u,v,.121)
  }
  for(const u of [-1.188,1.188])for(const v of [-1.22,1.22])picnicTable(site,g.at(u,v),g.yaw,false,1.94)
  parkSign(site,g.at(-3.79,-1.094),g.yaw+pi,'West Gazebo','Waterloo Park')
}

function outbuilding(site:CampusProps,s:Court,h:number,col:number,roof:number,rise:number){
  const y=fixture(site,[s.x,s.z],s.yaw,m=>{
    const w=s.length,d=s.width
    m.box(0,h*.5-.336,0,w,h+.672,d,col,SLATS)
    m.box(0,-.206,0,w+.124,.742,d+.124,0xa8a59b,STONE)
    for(const side of [-1,1]){
      const x=side*w*.5
      m.tri([x,h,-side*d*.5],[x,h+rise,0],[x,h,side*d*.5],col,SLATS)
      for(const t of [-1,1])m.box(x,h*.5,t*d*.5,.113,h+.14,.114,cream)
    }
    pitched(m,w+.439,d+.461,h,rise,roof)
  })
  site.physics.outdoor.box(s.x,s.z,s.length,s.width,s.yaw,y-.59,h+rise+.59)
}

function buildings(site:CampusProps){
  outbuilding(site,washroom,2.964,0xd2cab9,0x42816e,1.078)
  fixture(site,[washroom.x,washroom.z],washroom.yaw,m=>{
    function door(u:number){
      m.box(u,1.111,.028,1.122,2.225,.119,0x786f65,STEEL)
      m.box(u,1.1,.089,1.011,2.151,.04,0x979a93,STEEL)
      m.box(u+.34,1.053,.142,.234,.044,.082,charcoal)
      m.box(u,2.479,.116,.242,.151,.158,charcoal,STEEL)
      m.box(u,2.479,.199,.179,.107,.014,cream)
      m.box(u-.147,1.693,.114,.321,.394,.018,0xecc15d)
      m.box(u-.147,1.661,.126,.278,.277,.014,cream)
      m.box(u-.147,1.724,.132,.208,.029,.009,0x2c4962)
    }
    m.frame(-1.456,0,2.79,0,()=>door(0))
    m.frame(2.981,0,0,pi*.5,()=>{
      door(-1.716)
      door(1.716)
      m.box(.084,.444,.297,.644,.886,.512,0xb0b1a5,STEEL)
      m.box(.084,1.018,.136,.612,.452,.268,0xc1c2b7,STEEL)
      m.box(.084,.901,.334,.463,.041,.333,0x5a6461,STEEL)
      m.post(.279,.922,.369,.081,.041,aluminium,8,.057,STEEL)
      m.box(.107,1.096,.282,.159,.121,.062,0x597a7b,STEEL)
    })
    for(const s of [-1,1]){
      m.box(0,2.925,s*3.018,6.433,.18,.139,cream)
      m.tube([3.214,2.938,s*3.015],[3.214,4.041,0],.094,.094,cream,4)
      m.box(-2.904,1.461,s*2.854,.098,2.924,.126,cream)
    }
    m.post(.51,3.741,.486,1.167,.029,aluminium,8,.024,STEEL)
    m.post(-1.313,3.483,-.741,.655,.069,charcoal,8)
  })
  support(site,washroom,3.343,-.084,.247,1.228)
  outbuilding(site,barn,2.874,0xa3342b,0x904338,1.73)
  fixture(site,[barn.x,barn.z],barn.yaw,m=>{
    for(const side of [-1,1])m.frame(0,0,0,side>0?0:pi,()=>{
      m.box(5.103,1.37,0,.139,2.731,3.352,0xe3d8b9,BOARD)
      for(const i of [-1,1]){
        const x=5.192,z=i*.778
        for(const k of [-1,1])m.tube([x,.189,z-k*.741],[x,2.503,z+k*.741],.066,.066,cream,4,WOOD)
        m.box(x,1.368,z+.76,.051,2.537,.102,cream)
        m.box(x,1.368,z-.76,.051,2.537,.102,cream)
      }
      for(const u of [-2.77,2.77]){
        m.box(u,1.591,4.072,1.694,1.287,.106,cream,WOOD)
        m.box(u,1.591,4.143,1.566,1.15,.046,0x49403b,SLATS)
        for(const t of [-1,1])m.box(u+t*.262,1.591,4.169,.043,1.136,.038,cream)
      }
    })
  })
  parkSign(site,barn.at(-1.15,5.21),barn.yaw,'Eby Farm','Waterloo Park')
  const hut=court(841.37,316.93,-.136,3.401,3.757)
  outbuilding(site,hut,2.577,0xd8ca84,0x464649,.913)
  fixture(site,[hut.x,hut.z],hut.yaw,m=>{
    m.box(-1.742,1.488,0,.124,1.12,1.995,0x483326,BOARD)
    m.box(-1.816,.91,0,.337,.071,2.163,0x6d4d32,WOOD)
    m.box(.074,1.114,-1.89,1.089,2.251,.09,0x6e5439,BOARD)
  })
}

export function parkShelters(site:CampusProps){
  harvest(site)
  timber(site)
  buildings(site)
}
