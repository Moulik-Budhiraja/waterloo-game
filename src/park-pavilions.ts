import {action as boardAction} from './things/localized-text-system/controls.ts'
import {local,random,segments,type Pt} from './geo.ts'
import {Batch,LIGHT,ROOF,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {silverGuide} from './field-guides.ts'
import {bench,fixture,picnicTable} from './park-kit.ts'
import {sculpt} from './park-play.ts'
import {blueRack,cairn,gazebo,gazeboEave,gazeboEnds,gazeboFrame,gazeboHeight,gazeboY,gazeboYaw,
  pavilion,trailHalf,trailHeight,trailPost,trailYaw,trailY} from './park-pavilion-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI,half=pi*.5,cedar=0x9b7555,oak=0x815d43,dark=0x534638,shingle=0x625850
const slate=0x393b37,steel=0x292d28,sand=0xc3b096

function gazeboRoof(m:Batch){
  const rnd=random(338114)
  const hip=(outer:number,inner:number,n:number,bottom:number,top:number)=>{
    const p=(x:number,y:number,z:number):V=>[x,y,z]
    const edge=Math.tan(pi/8)
    for(let i=0;i<8;i++)m.frame(0,0,0,i*pi/4,()=>{
      const at=(j:number,s:number,k=0)=>{
        const r=outer+(inner-outer)*j/n
        return p(r*edge*s,bottom+(top-bottom)*j/n+k,r)
      }
      m.quad(at(0,1),at(0,-1),at(n,-1),at(n,1),cedar,WOOD)
      m.box(0,bottom-.021,outer,2*outer*edge+.063,.184,.131,dark,WOOD)
      for(let j=0;j<n;j++){
        const count=Math.max(3,Math.ceil((outer+(inner-outer)*j/n)*edge*7.83))
        for(let k=0;k<count;k++){
          const u=2*k/count-1,v=2*(k+1)/count-1
          const c=tint(shingle,.689+.527*rnd()),heave=.041+.022*rnd()
          m.quad(at(j,u,heave),at(j,v,heave),at(j+1,v,.011),at(j+1,u,.011),c,ROOF)
        }
        m.tube(at(j,-1,.035),at(j,1,.035),.024,.024,0x453d34,4,WOOD,false)
      }
      m.tube(at(0,-1,.042),at(n,-1,.042),.061,.051,0x59554f,6,ROOF)
      for(const s of [-1,-.36,.36])m.tube(at(0,s,-.063),at(n,s,-.063),.081,.068,oak,4,WOOD)
    })
  }
  hip(gazeboEave,2.237,7,gazeboHeight(gazeboEave),3.719)
  hip(2.411,.501,7,3.821,gazeboHeight(.501))
  hip(.628,.08,3,5.208,5.539)
  for(let j=0;j<8;j++)m.frame(0,0,0,j*pi/4,()=>{
    m.box(0,3.773,2.159,1.856,.174,.081,oak,WOOD)
    m.box(-.199,4.921,.484,.067,.588,.057,oak,WOOD)
    m.box(0,4.923,.479,.398,.534,.042,slate)
    for(let i=0;i<5;i++)m.box(0,4.837+i*.067,.521,.343,.031,.053,cedar,WOOD)
    const w=gazeboFrame*Math.tan(pi/8)
    m.box(0,2.629,gazeboFrame,w*2+.016,.154,.173,oak,WOOD)
    m.box(0,2.314,gazeboFrame,w*2,.086,.102,cedar,WOOD)
    for(let i=-11;i<=11;i++){
      const x=i*w/12
      m.box(x,2.46,gazeboFrame,.041,.297,.046,cedar,WOOD)
    }
    m.tube([-w,1.891,gazeboFrame],[-w+.476,2.407,gazeboFrame],.064,.067,oak,4,WOOD)
    m.tube([w,1.891,gazeboFrame],[w-.476,2.407,gazeboFrame],.064,.067,oak,4,WOOD)
    m.box(-w,1.36,gazeboFrame,.182,2.913,.182,cedar,WOOD)
    m.box(-w,.179,gazeboFrame,.219,.354,.22,dark,STEEL)
    m.box(-w,2.112,gazeboFrame,.215,.095,.218,oak,WOOD)
  })
  m.post(0,4.518,0,.192,.169,slate,12)
  m.post(0,4.411,0,.12,.124,0xffe7b9,12,.166,LIGHT)
}

function eastGazebo(site:CampusProps){
  const floor=gazeboY
  fixture(site,gazebo(0,0),gazeboYaw,m=>{
    const ring=gazeboEnds(gazeboEave)
    m.slab(ring,.016,0xb7afa3,STONE)
    for(const [a,b,d,angle] of segments(ring,true)){
      m.box((a[0]+b[0])*.5,-.245,(a[1]+b[1])*.5,d,.502,.062,0xa39987,STONE,angle)
    }
    gazeboRoof(m)
  },floor)
  for(const p of gazeboEnds(gazeboFrame)){
    const q=gazebo(...p)
    site.physics.outdoor.circle(...q,.121,floor-.214,2.977)
  }
  for(const [x,z,a] of [[-1.791,-1.566,-.381],[1.735,-1.133,.278],[-.099,1.691,.045]]){
    picnicTable(site,gazebo(x,z),gazeboYaw+a,false,2.183,floor)
  }
  const [x,z]=gazebo(0,0)
  site.gfx.air?.add(x,floor+4.412,z,7.514,.694)
}

// Draw the routes on the information boards directly from the same
// street and trail network the visitor can walk. Clip at the frame.
function routePanel(site:CampusProps,m:Batch,index:number){
  const [cx,cz,span]=[[1048,436,409],[763,256,751],[1096,465,522],[956,358,812]][index]
  const w=2.378,h=1.49
  const ink=0x17466a,green=0x3d815e,paper=0xe8e3d7
  m.box(0,1.204,0,2.79,1.824,.13,sand,STONE)
  m.face(0,1.206,.071,w+.151,h+.145,ink)
  m.face(0,1.206,.073,w+.109,h+.103,paper)
  m.face(-.286,1.182,.076,1.78,1.178,0xd4dfc1)
  const design=['Laurel Trail','Waterloo Park','Silver Lake','Trans Canada Trail'][index]
  site.gfx.poster.sign(m,design,-.394,1.874,.094,1.559,.136,0,paper,ink)
  site.gfx.poster.sign(m,'Waterloo',.846,1.874,.092,.604,.122,0,paper,green)
  site.gfx.poster.sign(m,'Trails',.772,1.556,.092,.274,.112,0,paper,green)
  const scale=1.771/span
  function route(from:Pt,to:Pt,r:number,c:number,k:number){
    const u=(from[0]-cx)*scale,v=(cz-from[1])*scale,a=(to[0]-cx)*scale,b=(cz-to[1])*scale
    let left=0,right=1
    for(let axis=0;axis<2;axis++){
      const start=axis?v:u,end=axis?b:a,half=axis?.579:.877
      if(Math.min(start,end)>half||Math.max(start,end)<-half)return
      const delta=end-start
      if(Math.abs(delta)<.000001)continue
      const t1=(-half-start)/delta,t2=(half-start)/delta
      left=Math.max(left,Math.min(t1,t2));right=Math.min(right,Math.max(t1,t2))
    }
    if(left>=right)return
    const d=Math.hypot(a-u,b-v)
    if(d<.0017)return
    const du=r*(a-u)/d,dv=r*(b-v)/d
    const p=(t:number,s:number):V=>[-.286+u+t*(a-u)-s*dv,1.182+v+t*(b-v)+s*du,.078+k*.001]
    m.quad(p(left,-1),p(right,-1),p(right,1),p(left,1),c)
  }
  const near=(p:Pt)=>Math.abs(p[0]-cx)<span*.571&&Math.abs(p[1]-cz)<span*.411
  for(const street of site.plan.data.streets){
    if(street.sky||!street.p.some(near))continue
    const [r,c,k]=street.type==='rail'?[.0067,0x383b44,5]:street.type==='bike'?[.0084,0x257047,7]:
      street.type==='foot'?[.0027,0x719073,3]:street.type==='stream'?[.012,0x5584b2,1]:[.0043,0xbfa388,2]
    // The maps need endpoints only. Even on the closest panel the
    // printed length cutoff above already excludes segments under 2 cm.
    const points=street.p
    for(let j=1;j<points.length;j++)route(points[j-1],points[j],r,c,k)
  }
  for(const area of site.plan.data.areas)if(area.name==='Silver Lake'){
    const points=area.p
    for(let j=0;j<points.length;j++)route(points[j],points[(j+1)%points.length],.011,0x348ab5,6)
  }
  for(const [i,[col,text]] of ([[green,'Trail'],[0x348ab5,'Water'],[0x383b44,'Rail']] as const).entries()){
    const y=1.412-i*.123
    m.face(.697,y,.1,.118,.027,col)
    site.gfx.poster.sign(m,text,.932,y,.098,.244,.09,0,paper,ink)
  }
  for(let j=0;j<6;j++)m.face(.865,.65+j*.071,.1,j%4===0?.371:.441,.018,j===3?green:0xb8afa0)
  const u=-.286+(1019.593-cx)*scale,v=1.182+(cz-510.127)*scale
  for(let j=0;j<12;j++){
    const at=(i:number):V=>[u+.037*Math.cos(i*pi/6),v+.037*Math.sin(i*pi/6),.1]
    m.tri([u,v,.1],at(j),at(j+1),0xb84826)
  }
  for(let j=0;j<9;j++)m.face(-1.066+.262*j,.512,.094,.161,.073,j%3===0?green:j%3===1?0xcb8e57:ink)
}

function trailRoof(m:Batch){
  const h=trailHalf
  for(let j=0;j<4;j++)m.frame(0,0,0,j*half,()=>{
    const at=(u:number,v:number,offset=0):V=>[u,trailHeight(u,v)+offset,v]
    for(const side of [-1,1]){
      const a=at(0,0),b=at(side*h,h),c=at(0,h)
      m.tri(a,side>0?c:b,side>0?b:c,0xa34329,ROOF)
      m.tri(a,side>0?b:c,side>0?c:b,0x493e37,STEEL)
      m.tube(c,b,.071,.067,steel,4,STEEL)
      for(let k=1;k<9;k++){
        const x=k*h/9
        m.tube(at(side*x,x,.017),at(side*x,h,.017),.014,.014,0x762e23,5,STEEL,false)
      }
    }
    m.tube(at(0,0),at(h,h),.081,.081,steel,4,STEEL)
    m.tube(at(0,0),at(0,h),.057,.057,0x712924,5,STEEL)
    const p=trailPost
    m.post(p,-.081,p,2.339,.184,0xb1a78e,12)
    for(const y of [.422,1.991])m.post(p,y,p,.157,.203,steel,12,.204,STEEL)
    m.post(p,2.111,p,.654,.076,steel,8,.076,STEEL)
    m.box(0,2.024,p,2*p,.078,.086,steel,STEEL)
    m.box(0,.487,p,2*p,.104,.082,steel,STEEL)
  })
  m.post(0,4.207,0,.273,.087,steel,8,.015,STEEL)
}

function trailPavilion(site:CampusProps){
  fixture(site,pavilion(0,0),trailYaw,m=>{
    m.box(0,-.204,0,4.236,.436,4.236,0xb9b4a9,STONE)
    trailRoof(m)
    for(let i=0;i<4;i++)m.frame(0,0,0,i*half,()=>m.frame(0,0,trailPost,0,()=>routePanel(site,m,i)))
  },trailY)
  site.physics.outdoor.box(...pavilion(0,0),3.53,3.53,trailYaw,trailY-.153,2.547)
  for(let j=0;j<4;j++){
    const [x,z]=pavilion(...local(0,0,j*half,0,trailPost+.361))
    site.points.add({x,z,y:trailY,...boardAction('city.prompt.take-a-trail-guide'),radius:1.624,book:silverGuide},x,z,1.624)
  }
}

function bikeLoops(site:CampusProps){
  const a=-.51
  fixture(site,blueRack,a,m=>{
    for(let j=-1;j<=1;j++)m.frame(j*1.012,0,0,0,()=>{
      const steel=0x213d85
      for(const side of [-1,1]){
        m.post(0,-.056,side*.347,.674,.028,steel,9,.028,STEEL)
        m.post(0,-.022,side*.347,.069,.058,steel,10,.057,STEEL)
      }
      const at=(i:number):V=>[0,.618+.347*Math.sin(i*pi/12),.347*Math.cos(i*pi/12)]
      for(let k=0;k<12;k++)m.tube(at(k),at(k+1),.029,.029,steel,7,STEEL)
      m.box(0,.536,0,.029,.116,.691,steel,STEEL)
      for(const side of [-1,1]){
        m.face(side*.016,.536,0,.572,.074,0xd5dbdf,0,side*half)
        m.face(side*.018,.536,0,.341,.028,steel,0,side*half)
      }
    })
  })
  for(let j=-1;j<=1;j++){
    const [x,z]=local(...blueRack,a,j*1.012,0)
    site.physics.outdoor.box(x,z,.103,.732,a,site.plan.terrain.at(x,z)-.105,1.128)
  }
}

function marker(site:CampusProps){
  const y=fixture(site,cairn,-.491,m=>{
    for(const side of [-1,1])sculpt(m,[side*.213,.195,0],[.176,.293,.192],side>0?0x855f46:0x926857,STONE,6)
    for(const [w,h,y,col] of [[.597,.116,.453,0xbaac9a],[.421,.139,.614,0xb9aa96],[.461,.147,.808,0xb9ae95],
      [.792,.237,1.01,0x68594a],[.213,.433,1.511,0x97846c]]){
      sculpt(m,[Math.cos(y*10)*.046,y,0],[w,h,.186+w*.186],col,STONE,7)
    }
  })
  site.physics.outdoor.box(...cairn,1.268,.554,-.491,y-.142,2.114)
  const bed:Pt=[1009.638,505.494]
  site.add(...bed,m=>{
    const rnd=random(50549)
    for(let i=0;i<28;i++){
      const [x,z]=local(...bed,-.456,(rnd()-.5)*4.879,(rnd()-.5)*1.569)
      const floor=site.plan.terrain.at(x,z),r=.211+.232*rnd()
      const c=[0x597236,0x677f44,0x556735,0x7b853b][Math.floor(4*rnd())]
      m.tube([x,floor-.115,z],[x+.048,floor+r,z-.067],.039,.011,0x7e6857,5,WOOD)
      sculpt(m,[x+.046,floor+r*.88,z-.058],[r*1.13,r,r],c,0,5)
    }
  })
}

export function lakesideShelters(site:CampusProps){
  if(!site.plan.data.areas.some(a=>a.name==='East Gazebo'))return
  eastGazebo(site)
  trailPavilion(site)
  bikeLoops(site)
  marker(site)
  bench(site,[1028.546,508.461],1.911,2.063,false)
}
