import {terrace} from './park-tennis.ts'
import {boxRing,local,segments,type Pt,type Ring} from './geo.ts'
import {Batch,LIGHT,PAINT,STEEL,STONE,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {Netting} from './park-fence.ts'
import {basketball,basketOffset,eastCourt,hydroFence,penaltyMark,practiceHoops,soccer,tennis,tennisCourts,type Court} from './park-plan.ts'
import {aluminium,arc,bleachers,charcoal,fixture,raised,stripe,sunburst} from './park-kit.ts'
import {ballparks,floodlights} from './park-ballparks.ts'

const pi=Math.PI,snow=0xf5f2e7
function goal(site:CampusProps,net:Netting,c:Court,side:number,east:boolean){
  const u=side*c.length*.5,r=east?3.66:2.867,h=east?2.44:1.932,d=east?1.96:1.849
  const a=c.at(u,r),b=c.at(u,-r)
  const post=(x:number,z:number,t:number)=>raised(site,c.at(u+side*x,z),t)
  const white=0xe6e5de
  site.add(...c.at(u,0),m=>{
    m.tube(raised(site,a,h),raised(site,b,h),.064,.064,white,10,PAINT)
    for(const v of [-r,r]){
      m.tube(post(0,v,-.06),post(0,v,h),.064,.064,white,10,PAINT)
      m.tube(post(0,v,h),post(d*.429,v,h-.17),.033,.033,white)
      m.tube(post(d*.429,v,h-.17),post(d,v,.055),.032,.032,white)
      m.tube(post(0,v,.049),post(d,v,.049),.027,.027,white)
    }
    m.tube(post(d,-r,.055),post(d,r,.055),.032,.032,white)
  })
  for(const v of [-r,r]){
    net.batch.quad(post(0,v,.054),post(d,v,.054),post(d*.429,v,h-.17),post(0,v,h),white,0,[0,0,14,19])
    const p=c.at(u,v),q=c.at(u+side*d,v)
    site.physics.outdoor.line(p,q,.041,site.plan.terrain.at(...p)-.16,site.plan.terrain.at(...p)+h,false)
  }
  net.batch.quad(post(d,-r,.054),post(d,r,.054),post(d*.429,r,h-.17),post(d*.429,-r,h-.17),white,0,[0,0,53,19])
  net.batch.quad(post(0,-r,h),post(0,r,h),post(d*.429,r,h-.17),post(d*.429,-r,h-.17),white,0,[0,0,53,6])
  const p=c.at(u+side*d,-r),q=c.at(u+side*d,r)
  site.physics.outdoor.line(p,q,.046,site.plan.terrain.at(...p)-.16,site.plan.terrain.at(...p)+h,false)
}
function football(site:CampusProps,net:Netting,c:Court,east:boolean){
  const {length,width,at}=c
  const x=length*.5,z=width*.5
  for(const side of [-1,1])goal(site,net,c,side,east)
  site.add(c.x,c.z,m=>{
    const mark=(p:Ring)=>stripe(site,m,p.map(q=>at(...q)),.094,east?0xe2e1c4:0xc5d0ac)
    mark([[-x,z],[x,z],[x,-z],[-x,-z],[-x,z]])
    mark([[0,-z],[0,z]])
    if(east)mark(arc(0,0,9.15))
    for(const s of [-1,1]){
      for(const [w,d] of east?[[5.5,9.16],[16.5,20.16]]:[[8.746,6.264]]){
        mark([[s*x,-d],[s*(x-w),-d],[s*(x-w),d],[s*x,d]])
      }
      if(east)mark(arc(s*(x-11),0,9.15,17,s>0?pi-.924:-.924,s>0?pi+.924:.924))
      else mark([[s*8.746,-z],[s*8.746,z]])
      const [u,y,v]=raised(site,at(s*(x-penaltyMark(c)),0),.028)
      m.horizontal(u,y,v,.28,.28,0xf4f2de,0,c.yaw)
      if(east)for(const t of [-1,1]){
        const start=s>0?t>0?pi:pi/2:t>0?1.5*pi:0
        mark(arc(s*x,t*z,1,8,start,start+pi/2))
      }
    }
  })
  if(east){
    // A single player bench is visible on the south end of the trail side.
    bleachers(site,[635.64,191.98],-1.964,2.44,2)
  }else if(c===soccer[1]){
    bleachers(site,[246.41,460.21],.419,4.64)
    bleachers(site,[272.53,536.22],-2.734,4.64)
    for(const p of [[281.61,478.14],[284.438,484.169],[287.393,490.594]] as Ring)
      bleachers(site,p,-1.17,5.166,3)
  }
}
export function rim(m:Batch){
  const orange=0xd3632f
  const lip=(i:number,h:number,r:number):V=>[Math.sin(i)*r,h,Math.cos(i)*r]
  for(let i=0;i<16;i++){
    const a=i*pi/8
    m.tube(lip(a,3.05,.229),lip(a+pi/8,3.05,.229),.013,.013,orange,5,PAINT,false)
    for(const s of [-1,1]){
      m.tube(lip(a,3.05,.23),lip(a+s*.23,2.87,.171),.0037,.0037,snow,4,0,false)
      m.tube(lip(a+s*.23,2.87,.171),lip(a+s*.47,2.663,.148),.0037,.0037,snow,4,0,false)
    }
  }
}
// The new courts use galvanized gooseneck posts and fan-shaped metal
// backboards. Four face across the court in addition to the end baskets.
export function fanBackboard(site:CampusProps,p:Pt,yaw:number,reach:number,border=true){
  const y=fixture(site,p,yaw,m=>{
    const metal=0xb3babc,red=0xc34429
    m.post(0,-.161,reach,2.854,.084,metal,14,.081,STEEL)
    const tube=(a:V,b:V,r:number,c=metal)=>m.tube(a,b,r,r,c,10,STEEL,false)
    for(let j=0;j<9;j++){
      const bend=(k:number):V=>[0,2.693+.58*Math.sin(k*pi/18),reach-.58+.58*Math.cos(k*pi/18)]
      tube(bend(j),bend(j+1),.081)
    }
    tube([0,3.273,reach-.58],[0,3.273,.449],.081)
    m.box(0,3.273,.511,.216,.212,.103,0x838e90)
    for(let i=-2;i<=2;i++){
      const a=i*pi/4
      tube([0,3.273,.46],[.759*Math.sin(a),3.273+.759*Math.cos(a),.46],.019)
    }
    const outline:Ring=[[-.777,3.099],[-.354,2.971],[.354,2.971],[.777,3.099]]
    for(let j=0;j<=20;j++)outline.push([.777*Math.cos(j*pi/20),3.273+.777*Math.sin(j*pi/20)])
    for(let j=0;j<outline.length;j++){
      const [a,b]=outline[j],[c,d]=outline[(j+1)%outline.length]
      m.tri([0,3.268,.419],[c,d,.419],[a,b,.419],0xf2f2e9,STEEL)
      m.tri([0,3.268,.447],[a,b,.447],[c,d,.447],0xcdd4d2,STEEL)
      m.quad([a,b,.419],[c,d,.419],[c,d,.447],[a,b,.447],metal,STEEL)
      if(border)tube([a*.975,(b-3.273)*.942+3.273,.412],[c*.975,(d-3.273)*.942+3.273,.412],.022,red)
    }
    if(border)for(const s of [-1,1]){
      m.box(s*.296,3.284,.401,.048,.503,.016,red)
      m.box(0,3.284+s*.23,.401,.623,.048,.016,red)
    }
    m.box(0,3.05,.31,.13,.07,.218,red,STEEL)
    rim(m)
  })
  site.physics.outdoor.circle(...local(...p,yaw,0,reach),.1,y-.217,2.971)
}
function courtLamp(site:CampusProps,p:Pt,yaw:number){
  const y=fixture(site,p,yaw,m=>{
    m.post(0,-.155,0,.372,.185,0xb7b6ab,10)
    m.post(0,.135,0,6.332,.076,charcoal,9,.045,STEEL)
    m.box(0,6.413,.124,.163,.134,.314,charcoal)
    m.box(0,6.498,.342,.53,.079,.431,charcoal,STEEL)
    m.horizontal(0,6.545,.344,.498,.399,0x455251)
    m.box(0,6.449,.371,.449,.027,.286,0xe4e0ce,LIGHT)
  })
  site.physics.outdoor.circle(...p,.135,y-.19,6.79)
  const [x,z]=local(...p,yaw,0,3.175)
  site.gfx.air?.add(x,y+6.432,z,14.972,1.289)
}

// The old half court is visible down the lane from the east swings,
// beyond the walk boundary. Its single fan board has no red trim.
function easternBasket(site:CampusProps,net:Netting){
  const {x,z,length,width,at,yaw}=eastCourt
  const u=length*.5,v=width*.5
  fixture(site,[x,z],yaw,m=>{
    m.box(u+.096,.071,0,.226,.265,width,0xb6ad9e,STONE)
    m.box(0,.114,v+.094,length,.267,.324,0xb9b3a5,STONE)
    m.box(0,.177,v+.429,length,.393,.346,0xb6afa4,STONE)
    for(let i=-1;i<=1;i++)m.box(i*length/3,.002,.012,.018,.015,width,0x847b6b)
    m.post(2.68,-.086,v+.645,1.113,.346,charcoal,14,.323,STEEL)
    for(const y of [.097,.647,1.018])m.post(2.68,y,v+.645,.052,.363,charcoal,14,.356,STEEL)
  })
  net.run(site,[at(-u,-v),at(u,-v),at(u,v-.296)],3.181,aluminium,3.182)
  fanBackboard(site,at(u-1.68,.038),yaw+pi*.5,1.39,false)
}
function hoops(site:CampusProps,net:Netting){
  const {x,z,length,width,at,yaw}=basketball
  const a=length*.5,b=width*.5
  fixture(site,[x,z],yaw,m=>{
    m.horizontal(-.553,.009,0,31.391,19.106,0xbdbeb9,STONE,0,[0,0,73.61,44.81])
    // A full neutral grey court with charcoal keys and the park sunburst.
    const stripe=(x:number,z:number,w:number,d:number)=>m.horizontal(x,.031,z,w,d,snow)
    const curve=(p:Ring)=>{
      for(const [p0,p1,d,angle] of segments(p))m.horizontal((p0[0]+p1[0])*.5,.031,(p0[1]+p1[1])*.5,d+.012,.081,snow,0,angle)
    }
    stripe(0,0,.082,width)
    sunburst(m,0,0,.039,1.871)
    for(const side of [-1,1])m.frame(0,0,0,side>0?0:pi,()=>{
      const line=a-5.82
      stripe(0,b,length,.079)
      stripe(a,0,.079,width)
      m.horizontal(a-2.91,.021,0,5.82,4.89,0x69686b,STONE)
      for(const s of [-1,1]){
        stripe(a-2.91,s*2.453,5.82,.069)
        for(let j=0;j<4;j++)stripe(a-1.73-j*.92,s*2.56,.084,.225)
      }
      stripe(line,0,.076,4.94)
      curve(arc(line,0,1.801))
      const corner=6.57,angle=Math.asin(corner/6.749)
      const u=basketOffset-6.749*Math.cos(angle)
      curve(arc(basketOffset,0,6.749,40,pi-angle,pi+angle))
      for(const s of [-1,1])stripe((u+a)/2,s*corner,a-u,.081)
    })
  })
  for(const s of [-1,1]){
    fanBackboard(site,at(s*basketOffset,0),yaw+s*pi*.5,2.651)
    bleachers(site,at(19.66,s*5.47),yaw-pi*.5,4.044,4)
  }
  for(const {rim,pole,yaw} of practiceHoops)fanBackboard(site,rim,yaw,Math.hypot(rim[0]-pole[0],rim[1]-pole[1]))
  for(const [u,v] of [[-6.716,9.607],[7.625,9.564],[-9.742,-9.76],[8.771,-9.72]])courtLamp(site,at(u,v),yaw+(v>0?pi:0))
  net.run(site,[at(-16.396,-9.743),at(21.547,-9.743)],2.579,0x9fa5a2,2.774)
  const p:Pt=[692.98,451.76]
  fixture(site,p,yaw,m=>sunburst(m,0,0,.043,1.736))
}

function windscreen(site:CampusProps,p:Pt,yaw:number,w:number){
  const c=0x209071,ink=0x133e34
  fixture(site,p,yaw,m=>{
    m.box(0,1.971,0,w,2.843,.063,c)
    for(const side of [-1,1]){
      m.frame(0,1.919,0,side>0?0:pi,()=>{
        const n=Math.max(1,Math.floor(w/6.48))
        for(let j=0;j<n;j++){
          const x=((j+.5)/n-.5)*w
          site.gfx.poster.sign(m,'HEAD',x,.061,.049,3.706,.812,0,c,ink)
        }
        for(const v of [-1.354,1.432])m.box(0,v,.017,w,.034,.051,ink)
      })
    }
    for(let j=0;j<=Math.floor(w/3.1);j++)m.box(j*w/Math.floor(w/3.1)-w*.5,1.999,0,.024,2.864,.101,0x46745d)
  })
}
function tennisClub(site:CampusProps,net:Netting){
  terrace(site)
  const {at,yaw}=tennis
  const end=tennis.length*.5,v=tennis.width*.5
  const barriers=[-end,-17.89,2.35,end]
  for(const u of barriers)net.run(site,[at(u,-v),at(u,v)],3.66,0x263d3c,3.1)
  for(const s of [-v,v]){
    let u=-end
    for(const g of [-24.76,-6.31,12.2,end]){
      net.run(site,[at(u,s),at(g-(g===end?0:.861),s)],3.66,0x263d3c,3.1)
      u=g+.861
    }
  }
  // Green Har-Tru clay and the club's green fabric screens. The east
  // balcony faces the open section of fence outside courts one and two.
  fixture(site,[tennis.x,tennis.z],yaw,m=>{
    m.horizontal(0,.012,0,tennis.length,tennis.width,0x707f69,50)
  })
  for(const z of [-9.17,9.17])windscreen(site,at(-end,z),yaw-pi*.5,18.1)
  for(const [u,w] of [[-38.612,25.39],[-15.621,16.013],[2.964,16.202],[32.322,37.779]])windscreen(site,at(u,v),yaw,w)
  for(const [u,w] of [[-12.337,8.122],[2.823,16.068],[32.321,37.694]])windscreen(site,at(u,-v),yaw,w)
  for(const c of tennisCourts){
    const half=5.485,z=11.885
    const p=c.at(-6.2,0),q=c.at(6.2,0),h=site.plan.terrain.at(c.x,c.z)
    net.panel(raised(site,p,.032),raised(site,q,.032),.919,0x1c2323,.073)
    site.physics.outdoor.line(p,q,.038,h-.15,h+.99,false)
    fixture(site,[c.x,c.z],yaw,m=>{
      const stripe=(x:number,z:number,w:number,d:number)=>m.horizontal(x,.041,z,w,d,0xe7e8ce)
      for(const s of [-1,1]){
        for(const x of [half,4.115])stripe(s*x,0,.078,z*2)
        stripe(0,s*z,10.97,.087)
        stripe(0,s*(z-.103),.063,.196)
        stripe(0,s*6.401,8.231,.076)
        m.post(s*6.18,-.166,0,1.313,.057,0x38524c)
        m.tube([s*6.18,1.054,0],[0,.927,0],.034,.034,snow,6)
      }
      stripe(0,0,.077,12.8)
      m.box(0,.476,0,.051,.94,.036,0xc9cabe)
    })
  }
  for(const u of [-17.9,2.35])for(const v of [-10,0,10])floodlights(site,at(u,v),at(u+4,v),8.89,2)
}

export function sportFields(site:CampusProps){
  const net=new Netting()
  ballparks(site,net)
  for(const [j,c] of soccer.entries())football(site,net,c,j===0)
  hoops(site,net)
  easternBasket(site,net)
  net.run(site,hydroFence,2.351,0x6b746f,2.71)
  tennisClub(site,net)
  net.finish(site)
}
