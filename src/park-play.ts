import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {local,type Pt} from './geo.ts'
import {Batch,PAINT,SOIL,STEEL,STONE,WOOD,tint,type Color,type V} from './mesh.ts'
import {bench,charcoal,cream,fixture,pad,support} from './park-kit.ts'
import {eastSwingSets,eastSwingYard,harvest,orchard,swingSet,type Court} from './park-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI,green=0x23613e,silver=0xa0a7a7,red=0xab2736,sun=0xe4ad43
// A faceted volume for carved animal shapes and clusters of boulders.
export function sculpt(m:Batch,p:V,r:V,col:Color,kind=0,n=10){
  const layers=Math.ceil(n*.55)
  const pt=(i:number,j:number):V=>{
    const a=i*2*pi/n,b=j*pi/layers
    return [p[0]+r[0]*Math.cos(a)*Math.sin(b),p[1]+r[1]*Math.cos(b),p[2]+r[2]*Math.sin(a)*Math.sin(b)]
  }
  for(let i=0;i<n;i++){
    m.tri(pt(i,0),pt(i+1,1),pt(i,1),col,kind)
    m.tri(pt(i,layers),pt(i,layers-1),pt(i+1,layers-1),col,kind)
    for(let j=1;j<layers-1;j++)m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),col,kind)
  }
}

function harvestTables(site:CampusProps){
  const gray=0x988e81,bronze=0x4a524a
  for(const [i,s] of harvest.entries()){
    const w=s.length-1.28
    const y=fixture(site,[s.x,s.z],s.yaw,m=>{
      pad(m,s.length,s.width)
      for(const side of [-1,1])m.box(0,.448,side*.959,w-1.19,.116,.39,gray,STONE)
      for(let j=0;j<=6;j++){
        const u=(w-2.14)*(j/6-.5)
        for(const side of [-1,1]){
          m.post(u,.021,side*.958,.382,.078,0x776e61,10)
          m.post(u,.021,side*.314,.717,.091,0x776e61,10)
        }
      }
      for(let k=0;k<6;k++)m.box(w*((k+.5)/6-.5),.756,0,w/6-.008,.129,1.16,tint(gray,1+.025*(k%2)),STONE)
      // The two works face each other across the pedestrian crossing.
      m.frame((i?-1:1)*(w*.5-.864),.821,0,i?-pi*.5:pi*.5,()=>{
        if(i){
          sculpt(m,[0,.337,0],[.36,.349,.437],bronze)
          m.tube([0,.331,-.461],[0,.358,.488],.041,.019,bronze,6)
          m.tube([0,.331,-.46],[0,.676,0],.026,.043,bronze)
        }else{
          sculpt(m,[0,.226,-.022],[.148,.227,.155],bronze)
          sculpt(m,[0,.408,.154],[.103,.098,.117],bronze)
          m.tube([0,.234,-.104],[0,.416,-.242],.061,.121,bronze,9)
          m.tube([0,.398,-.242],[0,.63,-.135],.118,.111,bronze,9)
          sculpt(m,[0,.629,-.093],[.11,.112,.148],bronze)
          for(const v of [-1,1]){
            m.post(v*.059,.48,.094,.081,.037,bronze,6,.009)
            m.tube([v*.08,.22,.064],[v*.037,.284,.222],.032,.023,bronze)
            sculpt(m,[v*.063,.056,.093],[.044,.043,.104],bronze,0,7)
          }
        }
      })
    })
    site.physics.outdoor.box(s.x,s.z,w,1.16,s.yaw,y-.08,.896)
    for(const side of [-1,1]){
      const p=s.at(0,.959*side)
      site.physics.outdoor.box(...p,w-1.19,.407,s.yaw,y-.08,.587)
      for(let j=0;j<14;j++){
        const [x,z]=s.at((j-6.5)*.913,.959*side)
        site.seat(x,y+.036,z,s.yaw+(side>0?pi:0))
      }
    }
  }
}

function orchardTables(site:CampusProps){
  for(const [i,c] of orchard.entries()){
    const y=fixture(site,[c.x,c.z],c.yaw,m=>{
      pad(m,c.length,c.width)
      for(const side of [-1,1]){
        const u=side*.644
        m.box(u,.382,0,.069,.694,.518,green,STEEL)
        m.box(u,.081,0,.07,.086,1.776,green,STEEL)
        m.box(u,.235,side*.772,.065,.396,.186,green,STEEL)
        m.box(0,.451,side*.761,2.067,.086,.371,green,STEEL)
      }
      m.box(0,.738,0,2.52,.084,.898,green,STEEL)
      for(let k=-12;k<=12;k++)m.box(k*.096,.781,0,.033,.008,.881,0x4e825b)
      m.post(0,.756,0,1.726,.051,0x195540)
      m.post(0,2.281,0,.123,.108,green)
      const point=(j:number,r:number,h:number):V=>{
        const a=j*pi*.25
        return [Math.cos(a)*r,h,Math.sin(a)*r]
      }
      for(let j=0;j<8;j++){
        const peak:V=[0,2.956,0],a=point(j,1.95,2.179),b=point(j+1,1.95,2.179)
        const p=point(j,1.28,2.424),q=point(j+1,1.28,2.424)
        m.quad(a,b,q,p,0x315f49,STEEL)
        m.quad(p,q,b,a,0x507853,PAINT)
        m.tri(peak,q,p,0x497c58,PAINT)
        m.tri(peak,p,q,0x315b46)
        m.tube(peak,a,.021,.018,0x204b44)
        m.tube(a,b,.022,.022,green)
        m.tube([0,2.089,0],p,.024,.022,green)
      }
    })
    if(i<3)site.picnic(c.x,y+.024,c.z,c.yaw)
    site.physics.outdoor.box(c.x,c.z,2.27,1.737,c.yaw,y-.141,.919)
    site.physics.outdoor.circle(c.x,c.z,.071,y+.611,2.354)
  }
}

// The right hand meets the right chain at 1.27 m. Stand to the side
// so the seat swings clear of the avatar on its first return.
const pushAngle=-.182
export const swingContact=(s:Court)=>s.at(1.562,-.431)
export const swingMark=swingContact(swingSet)
function swingBay(site:CampusProps,s:Court,index=-1){
  const height=2.856,east=index>=0
  const y=fixture(site,[s.x,s.z],s.yaw,m=>{
    for(const sign of [-1,1]){
      const u=sign*2.03
      if(east){
        // Two adjoining bays share their centre trestle.
        if(sign===-1&&index%2)continue
        for(const side of [-1,1]){
          m.tube([u,-.061,side*1.206],[u,height,.064*side],.046,.046,silver,8,STEEL)
          m.tube([u,height-.294,.182*side],[u,height+.032,.053*side],.063,.066,0x0b639c,8,STEEL)
        }
        m.box(u,height-.218,0,.083,.084,.269,0x0b639c,STEEL)
        sculpt(m,[u,height,0],[.094,.093,.131],0x166fb5,STEEL,7)
      }else{
        m.post(u,-.18,0,height+.23,.093,0x5e6553)
        m.post(u,height-.14,0,.231,.114,0x8ca847,8,.093)
      }
    }
    m.tube([-2.033,height,0],[2.033,height,0],.068,.068,east?silver:0x737650,9,STEEL)
  })
  for(const sign of [-1,1]){
    if(!east)support(site,s,sign*2.03,0,.096,height)
    else if(sign>0||index%2===0){
      for(const side of [-1,1]){
        support(site,s,sign*2.03,side*1.206,.061,.947)
        support(site,s,sign*2.03,side*.752,.061,1.642)
      }
    }
  }
  const seat=(side:number)=>{
    const m=new Batch()
    const bucket=!east&&side<0
    for(const k of [-1,1]){
      m.tube([k*.338,0,0],[k*.244,-2.238,0],.016,.016,silver,6,STEEL)
      for(const z of [-.105,.105])m.tube([k*.244,-2.232,0],[k*.244,-2.39,z],.013,.013,charcoal,5)
      m.post(k*.338,-.076,0,.129,.035,charcoal)
      if(bucket)m.box(k*.217,-2.287,0,.056,.221,.277,green)
    }
    if(bucket){
      m.box(0,-2.39,0,.519,.072,.23,green)
      m.box(0,-2.24,.124,.463,.34,.062,green)
      m.box(0,-2.194,-.12,.454,.069,.067,green)
    }else{
      // The belt droops between the two chains.
      for(let i=-3;i<3;i++){
        const edge=(u:number,s:number,v:number):V=>[u*.081,-2.457+.07*u*u/9+s*.019,v*.111]
        m.quad(edge(i,1,1),edge(i+1,1,1),edge(i+1,1,-1),edge(i,1,-1),charcoal)
        m.quad(edge(i,-1,-1),edge(i+1,-1,-1),edge(i+1,-1,1),edge(i,-1,1),charcoal)
        for(const k of [-1,1])m.quad(edge(i,-k,k),edge(i+1,-k,k),edge(i+1,k,k),edge(i,k,k),charcoal)
      }
    }
    const q=m.mesh(site.gfx.walls)
    const p=s.at(side*.927,0)
    q.name=east?'East swing '+(index+1)+(side===1?'':' left'):side===1?'Waterloo Park swing':'Waterloo Park bucket swing'
    q.position.set(p[0],y+height,p[1])
    q.rotation.order='YXZ'
    q.rotation.y=s.yaw
    site.group.add(q)
    return q
  }
  const left=seat(-1),right=seat(1)
  const speed=Math.sqrt(9.81/2.437),idle=.019,push=.635
  let elapsed=0,contact=Infinity,start=.25,phase=0,amplitude=0
  const mark=swingContact(s)
  site.interact(mark[0],y,mark[1],east?words('park-play.action.push-the-east-swing'):words('park-play.action.push-the-swing'),()=>{
    contact=elapsed+.25
  },2.06,'push',s.yaw+pushAngle)
  site.animate((dt,p)=>{
    const near=Math.hypot(p.x-s.x,p.z-s.z)<159
    left.visible=right.visible=near
    elapsed+=dt
    if(elapsed>=contact){
      // Match the old angle at hand contact, even when a tick straddles it.
      // Choose the phase that adds speed in the direction of travel.
      const age=contact-start,a=phase+speed*age,extra=amplitude*Math.exp(-age*.17)
      const sine=Math.sin(a),angle=(idle+extra)*sine
      const forward=extra<.001||speed*(idle+extra)*Math.cos(a)-.17*extra*sine>=0
      phase=Math.asin(angle/(idle+push))
      if(!forward)phase=pi-phase
      start=contact;contact=Infinity;amplitude=push
    }
    if(!near)return
    left.rotation.x=.028*Math.sin(1.89*Math.max(0,elapsed-.25)+index)
    const t=Math.max(0,elapsed-start)
    right.rotation.x=-Math.sin(phase+speed*t)*(idle+amplitude*Math.exp(-t*.17))
  })
}

function swings(site:CampusProps){
  swingBay(site,swingSet)
  for(const [index,bay] of eastSwingSets.entries())swingBay(site,bay,index)
  const c=eastSwingYard
  fixture(site,[c.x,c.z],c.yaw,m=>{
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        const x=k*(c.length*.25+.412)
        m.box(x,.041,s*c.width*.5,c.length*.5-.824,.182,.125,0x92806b,WOOD)
        for(let j=1;j<=4;j++)m.post(k*(.791+j*2.839),.117,s*c.width*.5,.023,.022,charcoal,6)
      }
      m.box(s*c.length*.5,.041,0,.127,.182,c.width,0x95836e,WOOD)
    }
    for(const bay of [-6.457,-2.397,2.397,6.457])for(const s of [-1,1]){
      const u=bay+s*.927
      for(let j=-1;j<=1;j++)m.horizontal(u+j*.151,.023,0,.147,1.18-.14*Math.abs(j),0xab967a,SOIL)
    }
  })
}

// The sand court has a low timber balance trail, a scramble frame and
// cables strung between staggered climbing posts.
function ropes(site:CampusProps){
  const posts=[[639.15,528.1,1.37],[640.31,528.03,2.03],[641.52,527.87,1.67],[642.93,527.96,2.229],[642.7,531.48,1.79],[639.17,531.81,1.45],[641.26,531.2,1.917],[641.39,533.14,1.846],[645.91,531.02,.996],[647.94,534.73,.638],[647.92,536.31,.487]]
  const pt=(i:number,f:number):V=>{
    const [x,z,h]=posts[i]
    return [x,site.plan.terrain.at(x,z)+h*f,z]
  }
  const wire=0x43514d
  for(const [x,z,h] of posts){
    const y=fixture(site,[x,z],0,m=>{
      m.post(0,-.156,0,h+.139,.151,0x8d694a,10,.13,WOOD)
      m.post(0,h-.023,0,.039,.138,0xb69b79)
      m.post(0,h-.069,0,.054,.143,0x595b51)
    })
    site.physics.outdoor.circle(x,z,.136,y-.15,h+.143)
  }
  site.add(641,531,m=>{
    for(const [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,7],[7,5],[5,0],[4,6],[5,6]]){
      const top=pt(i,.898),end=pt(j,.898)
      const mid:V=[(top[0]+end[0])*.5,(top[1]+end[1])*.5-.17,(top[2]+end[2])*.5]
      m.tube(top,mid,.024,.024,wire)
      m.tube(mid,end,.024,.024,wire)
      m.tube(pt(i,.134),pt(j,.134),.054,.056,wire)
      if(Math.abs(i-j)>1)for(let k=1;k<6;k++){
        const p=pt(i,.131),q=pt(j,.131)
        const f=(j===5?5:6)
        const point=(a:V,b:V):V=>[a[0]+(b[0]-a[0])*k/f,a[1]+(b[1]-a[1])*k/f,a[2]+(b[2]-a[2])*k/f]
        m.tube(point(p,q),point(top,end),.012,.012,wire,5)
      }
    }
  })
  const wood=0xb89464
  const y=fixture(site,[636.45,532.44],.21,m=>{
    for(const s of [-1,1]){
      m.tube([s*1.19,-.12,1.619],[s*.341,2.238,-1.121],.102,.116,wood,9,WOOD)
      m.tube([-s*.842,-.14,-1.46],[s*.428,2.41,-.76],.112,.114,wood,9,WOOD)
    }
    for(let j=0;j<7;j++){
      const k=j/7
      m.tube([1.19-.81*k,.044+k*2.139,1.49-2.455*k],[-1.19+.81*k,.044+k*2.139,1.49-2.455*k],.047,.047,wood,8,WOOD)
    }
  })
  site.physics.outdoor.box(636.45,532.44,1.82,2.857,.21,y-.26,2.498)
}

function tubeSlide(m:Batch,points:V[]){
  const track=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const n=44,sides=16,r=.462,path=track.getSpacedPoints(n),frames=track.computeFrenetFrames(n,false)
  const point=(i:number,j:number,radius=r):V=>{
    const a=j*2*pi/sides
    return path[i].clone().addScaledVector(frames.normals[i],radius*Math.cos(a)).addScaledVector(frames.binormals[i],radius*Math.sin(a)).toArray()
  }
  const light=0xabb6bd,dark=0x818d93
  for(let j=0;j<sides;j++)for(let i=0;i<n;i++){
    const end=i+1
    // The last section becomes an open chute.
    if(i>=n-5&&point(i,j+.5)[1]>path[i].y)continue
    const a=point(i,j),b=point(i,j+1),c=point(end,j+1),d=point(end,j)
    m.quad(a,b,c,d,light,STEEL)
    m.quad(d,c,b,a,dark)
    if(i%6===0||end===n)m.tube(a,b,.019,.019,i%12===0?0x889399:dark,5,0,false)
  }
  for(const j of [10,21,31,40]){
    const p=path[j]
    m.post(p.x,-.24,p.z,p.y-r+.253,.074,0x767981,8)
    m.post(p.x,p.y-r-.091,p.z,.118,.143,red)
  }
}
const tower:[number,number,number]=[893.36,315.68,.006]
function playTower(site:CampusProps){
  const [x,z,yaw]=tower
  const frame=0xb32636,slat=0x9b684d
  const y=fixture(site,[x,z],yaw,m=>{
    for(const level of [2.023,4.27]){
      m.box(0,level,0,3.01,.148,3.051,red,STEEL)
      m.box(0,level+.083,0,2.901,.048,2.983,slat,WOOD)
    }
    for(const sign of [-1,1]){
      for(const side of [-1,1]){
        m.post(1.412*side,-.212,sign*1.426,6.45,.093,frame,8)
        m.box(.718*side,5.19,sign*1.46,1.413,.081,.079,frame)
      }
      m.box(sign*1.457,4.44,0,.091,4.29,.064,red)
      for(let k=0;k<19;k++){
        const v=k*.155-1.41
        m.box(1.45*sign,5.283,v,.083,1.852,.129,tint(slat,.82+(k%4)*.107),WOOD)
        if(k>=6&&k<=14)m.box(sign*1.431,3.136,v,.083,2.139,.127,tint(slat,.87+(k%7)*.067),WOOD)
      }
      const outer:V=[sign*1.618,6.135,1.712],inner:V=[0,6.835,1.712]
      const back:V=[sign*1.618,6.135,-1.712],peak:V=[0,6.835,-1.712]
      m.quad(outer,inner,peak,back,0x9aa4a3,STEEL)
      m.quad(back,peak,inner,outer,0xbec2bd,STEEL)
      for(const side of [-1,1]){
        m.tube([sign*1.6,6.135,side*1.71],[0,6.838,side*1.71],.073,.071,red,6)
        m.tube([sign*.34,1.984,side*1.36],[sign*1.41,1.342,side*1.36],.034,.034,red,6)
      }
      for(let i=0;i<14;i++){
        const u=-1.304+i*.203
        m.tube([u,4.39,sign*1.41],[u,6.797-Math.abs(u)*.441,sign*1.41],.012,.012,0x563e39,5)
        if(i<4||i>9)m.post(u,2.088,sign*1.41,2.108,.032,slat,6)
      }
      m.box(sign*1.423,6.224,0,.097,.083,3.144,frame)
      m.box(sign*1.414,3.114,0,.071,.081,2.956,red)
      for(let i=0;i<9;i++)m.box(.018,4.642+.233*i,sign*1.426,2.79-Math.max(0,i-6)*.74,.015,.016,0x573136)
    }
    // Open rope and ladder bays under the two occupied floors.
    for(let i=0;i<6;i++){
      const v=-1.28+i*.391
      for(const side of [-1,1])m.tube([side*1.414,1.962,v],[side*1.96,-.118,v-.116],.019,.019,charcoal,5)
      const h=.246+i*.276
      m.tube([-1.96+.277*h,h,-1.35],[-1.96+.277*h,h,.708],.018,.018,charcoal,5)
    }
    for(const side of [-1,1]){
      m.tube([side*.521,-.048,-2.47],[side*.521,2.089,-1.41],.043,.043,red)
      m.tube([side*.521,2.021,-2.62],[side*.521,3.11,-1.413],.037,.037,red)
      m.post(side*.521,0,-2.589,2.041,.038,red)
    }
    for(let i=0;i<=7;i++)m.box(0,.252*i+.184,-2.49+.14*i,1.118,.081,.278,0x988264,WOOD)
    m.box(.41,5.276,1.464,1.321,1.352,.089,slat,WOOD)
    m.tube([.41,5.231,1.491],[.41,5.231,1.588],.541,.54,0x99a4a9,16,STEEL)
    tubeSlide(m,[[.41,5.231,1.578],[.41,5.114,2.032],[-.318,4.447,2.639],[-.591,3.748,3.289],[.071,2.999,3.546],[.787,2.304,3.71],[.947,1.735,4.459],[.503,1.218,5.08],[.351,.879,5.666],[.351,.79,6.31]])
  })
  site.physics.outdoor.box(x,z,3.69,2.971,yaw,y-.25,6.943)
  site.physics.outdoor.box(...local(x,z,yaw,0,-1.97),1.14,1.244,yaw,y-.21,2.989)
  site.physics.outdoor.box(...local(x,z,yaw,.637,4.941),1.353,2.971,yaw,y-.3,2.528)
}

function monarch(site:CampusProps,p:Pt,yaw:number){
  const black=0x282c28
  const y=fixture(site,p,yaw,m=>{
    m.post(0,-.137,0,3.058,.082,0x3f573d,9)
    m.tube([0,2.926,-.802],[0,2.88,.937],.083,.071,black,8)
    for(const side of [-1,1]){
      m.tube([0,2.94,-.731],[side*.198,3.036,-1.163],.018,.012,black)
      m.tube([0,2.56,0],[side*1.019,3.064,-.091],.035,.039,0x41563e)
      const corner=(u:number,v:number):V=>[u*side,2.913+u*.169+.053*v*v,v]
      for(const [x,z,w,d] of [[.716,-.603,.971,1.039],[.652,.663,.688,.814]]){
        const turn=(i:number,r:number):V=>{
          const a=i*pi/7
          return corner(x+r*w*Math.cos(a)*(.789+.217*Math.cos(a)),z+r*d*Math.sin(a))
        }
        const center=corner(x,z)
        for(let j=0;j<14;j++){
          const a=turn(j,1),b=turn(j+1,1)
          m.tri(center,a,b,0xe2772d,PAINT)
          m.tri(center,b,a,0xd85f26,PAINT)
          m.tube(a,b,.051,.051,black,6,0,false)
          if(j%2===1)m.tube(center,a,.02,.02,black,5,0,false)
          const c=turn(j+.5,.922)
          m.post(c[0],c[1]-.027,c[2],.059,.037,cream,5)
        }
      }
    }
  })
  site.physics.outdoor.circle(...p,.1,y-.19,3.16)
}

function produceMarket(site:CampusProps){
  for(const [i,[x,z,yaw]] of [[898.4,342.09,-1.239],[901.17,342.53,-1.465],[904.37,341.14,.244]].entries()){
    const col=[0x628331,0x127489,red][i],timber=0xc5a670
    const w=i===2?2.75:1.546,d=i===2?1.976:1.474
    const y=fixture(site,[x,z],yaw,m=>{
      for(const side of [-1,1])for(const sign of [-1,1]){
        m.box(side*w*.482,.943,sign*d*.463,.091,2.151,.117,col)
        if(sign<0||i===2){
          m.box(0,.394,sign*d*.47,w,.69,.062,timber,WOOD)
          m.box(0,.732,sign*d*.462,w+.163,.069,.415,col)
        }
      }
      if(i===2){
        for(const side of [-1,1]){
          m.box(side*w*.47,.962,0,.065,2.143,d-.128,timber,WOOD)
          for(let j=0;j<4;j++)m.box(side*w*.483,1.131,.682-.455*j,.028,.281,.308,[red,sun,green,cream][j])
        }
      }else{
        m.box(-.623,.376,0,.175,.737,d-.093,timber,WOOD)
        m.box(-.623,.773,0,.392,.061,d+.018,col)
        m.box(.679,.226,0,.126,.51,d-.113,timber,WOOD)
        for(let j=0;j<5;j++)m.box(-.718,.097+.149*j,0,.022,.021,d-.164,0x745d43)
        for(let j=0;j<3;j++){
          const v=(j-1)*.392
          m.post(-.626,.794,v,.13,.074,0xad5134,8,.102)
          m.post(-.626,.92,v,.184,.014,green,5)
          sculpt(m,[-.626,1.142,v],[.08,.066,.076],[red,sun,0xb870a2][j],0,6)
        }
      }
      for(const side of [-1,1]){
        const a:V=[-w*.574,1.816,side*d*.572],b:V=[w*.574,1.816,side*d*.572],c:V=[0,2.21,side*d*.572]
        m.tri(a,b,c,timber,WOOD)
        m.tri(c,b,a,timber,WOOD)
        m.box(0,1.755,side*d*.481,w,.361,.096,timber,WOOD)
        m.frame(0,1.81,side*d*.581,side===1?0:pi,()=>{
          site.gfx.poster.sign(m,['Flower Stand','Farm Market','Eby Farm'][i],0,0,.008,w*.64,.217,0,timber,0x382e1f)
        })
        m.tube(a,c,.054,.054,col,6)
        m.tube(c,b,.054,.054,col,6)
        const edge=side*w*.574,r=d*.573
        const b1:V=[edge,1.816,-r],b2:V=[0,2.217,-r],b3:V=[0,2.217,r],b4:V=[edge,1.816,r]
        m.quad(b1,b2,b3,b4,i===0?0x87a740:col)
        m.quad(b4,b3,b2,b1,col)
      }
    })
    site.physics.outdoor.box(x,z,w,d,yaw,y-.19,2.512)
  }
}
export const spinner:Pt=[882.18,309.96]
function carousel(site:CampusProps){
  const [x,z]=spinner,y=site.plan.terrain.at(x,z),m=new Batch()
  fixture(site,spinner,0,b=>{
    b.post(0,-.086,0,.1,1.303,0xc6a472,28)
    b.post(0,.018,0,.014,1.108,0x373b3c,28)
  })
  m.post(0,0,0,.041,.964,0x53656c,22)
  m.post(0,.042,0,.021,.921,0x4d9667,22)
  m.post(0,.063,0,.042,.192,0x5c6756)
  for(const side of [-1,1]){
    for(const v of [-1,1]){
      m.post(side*.653,.067,v*.441,.769,.034,red,8)
      m.tube([side*.65,.816,v*.449],[side*.619,.884,v*.39],.035,.036,red)
    }
    m.tube([side*.619,.884,-.39],[side*.619,.884,.39],.035,.036,red)
    m.box(.651*side,.492,0,.071,.302,.851,sun)
  }
  const disk=m.mesh(site.gfx.walls)
  disk.name='Eby Farm spinner'
  disk.position.set(x,y+.053,z)
  site.group.add(disk)
  site.physics.outdoor.circle(x,z,.986,y-.15,1.064)
  let w=0
  site.interact(x,y,z+1.63,words('park-play.action.spin-the-roundabout'),()=>{w=2.32},2.1,'wave',pi)
  site.animate((dt,p)=>{
    disk.visible=Math.hypot(p.x-x,p.z-z)<143
    if(w<.005)return
    const next=w*Math.exp(-dt*.385)
    disk.rotation.y+=(w-next)/.385
    w=next
  })
}

function pig(m:Batch){
  const c=0xc5b598
  sculpt(m,[0,.391,0],[.284,.329,.508],c)
  sculpt(m,[0,.579,.398],[.256,.243,.231],c)
  m.tube([0,.541,.501],[0,.613,.727],.167,.116,c,10)
  for(const s of [-1,1]){
    m.tube([.144*s,.711,.421],[.311*s,.856,.434],.069,.106,c,7)
    sculpt(m,[.139*s,.669,.566],[.032,.023,.029],0x796653,0,6)
    m.tube([.049*s,.623,.711],[.049*s,.622,.742],.022,.016,0x937963,6)
    for(const z of [-.27,.27])m.post(s*.148,0,z,.343,.068,c,8,.116)
  }
  m.tube([0,.399,-.448],[.044,.51,-.563],.021,.027,c)
  m.tube([.044,.51,-.563],[.091,.481,-.58],.027,.023,c)
}
function toddlerSlide(site:CampusProps){
  const x=911.14,z=329.67,yaw=-.517,beige=0xd4b884
  const y=fixture(site,[x,z],yaw,m=>{
    sculpt(m,[0,-.161,0],[3.371,1.29,2.972],beige,STONE,22)
    m.post(0,1.067,0,.156,.861,0xd7d4bf,20)
    m.post(0,.033,3.653,.036,1.423,red,18)
    for(const s of [-1,1]){
      m.post(.48*s,1.096,.489,1.061,.059,charcoal,9)
      m.post(1.13*s,.629,-1.058,1.053,.053,red)
      m.post(1.034*s,.784,.183,1.231,.057,red)
      m.box(1.059*s,1.601,-.463,.087,.693,1.242,red)
      m.tube([s*.483,1.245,.618],[s*.483,.411,3.51],.051,.051,silver,8,STEEL)
      m.tube([s*.483,.411,3.51],[s*.483,.267,4.043],.051,.05,silver,8,STEEL)
    }
    const a:V=[-.478,1.221,.671],b:V=[.478,1.221,.671],c:V=[.478,.314,3.5],d:V=[-.478,.314,3.5]
    m.quad(d,c,b,a,silver,STEEL)
    m.quad([-.478,.23,4.068],[.478,.23,4.068],c,d,silver,STEEL)
    for(let i=0;i<4;i++)m.box(0,1.013-i*.205,-1.24-i*.423,1.174,.242,.681,0xd7d7c8,STONE)
  })
  site.physics.outdoor.circle(x,z,2.903,y-.218,1.57)
  site.physics.outdoor.box(...local(x,z,yaw,0,3.291),1.096,1.472,yaw,y-.205,1.021)
}

function safetySurfacing(site:CampusProps){
  // Drape the bright rubber shapes over the gently inclined, accessible
  // routes. Adjacent play zones are almost a metre apart in elevation.
  const ring=(x:number,z:number,a:number,b:number,h:number,c:number)=>{
    site.add(x,z,m=>{
      const p=(i:number,r:number):V=>{
        const u=x+Math.cos(i*pi/18)*a*r,v=z+Math.sin(i*pi/18)*b*r
        return [u,site.plan.terrain.at(u,v)+h,v]
      }
      const start=m.kinds.length
      for(let j=0;j<=4;j++)for(let i=0;i<=36;i++){
        const v=p(i,j/4)
        m.add(v,[0,1,0],c,SOIL,v[0]*1.06,v[2]*1.06)
        if(!j||!i)continue
        const k=start+j*37+i
        if(j>1)m.indices.push(k-38,k-37,k)
        m.indices.push(k-38,k,k-1)
      }
    })
  }
  ring(883.95,309.42,6.12,5.4,.021,0x4b4b48)
  ring(882.14,310.03,3.04,2.978,.036,0x548665)
  ring(888.69,308.431,3.64,1.754,.033,0x527b5c)
  ring(893.19,315.57,7.293,6.992,.018,0x4b4948)
  ring(894.39,320.26,4.11,2.11,.029,0x4d705a)
  ring(875.661,322.44,4.318,3.446,.026,0xd3ba8a)
  ring(904.33,341.22,8.852,3.77,.013,0xe1bd77)
  ring(903.567,341.57,7.222,2.883,.025,0x969496)
  ring(909.877,336.53,3.091,6.057,.031,0x999897)
}
function farmPlay(site:CampusProps){
  safetySurfacing(site)
  carousel(site)
  playTower(site)
  produceMarket(site)
  toddlerSlide(site)
  for(const [x,z,a] of [[876.92,318.21,-.332],[889.19,323.95,.696],[899.04,311.81,-.939]])monarch(site,[x,z],a)
  for(const [x,z,a] of [[874.269,323.34,1.974],[876.51,321.12,.151],[877.82,323.853,-1.865]]){
    const y=fixture(site,[x,z],a,pig)
    site.physics.outdoor.box(x,z,.576,1.132,a,y-.19,.946)
  }
  bench(site,[895.87,333.574],-pi*.5,2.397,false)
  bench(site,[878.43,302.818],.494,2.02,false)
  const info:Pt=[892.581,304.307]
  const y=fixture(site,info,.217,m=>{
    for(const s of [-1,1])m.box(.608*s,.669,0,.114,1.707,.135,cream)
    m.box(0,1.042,0,1.302,.969,.063,0xe8e7de)
    for(let i=0;i<8;i++)for(let j=0;j<5;j++){
      const u=(i-3.5)*.133,v=.701+j*.154
      m.box(u,v,.038,.119,.121,.012,0xd4d1be)
      m.box(u,v+.017,.048,.081,.069,.012,[sun,green,red,silver,0x4d7196][(i+j)%5])
      m.box(u,v-.035,.054,.069,.008,.01,charcoal)
    }
  })
  site.physics.outdoor.box(...info,1.304,.087,.217,y-.29,1.865)
  // Red tractor, trailer and short timber stepping discs along the orchard.
  const tractor:Pt=[908.59,338.4]
  const h=fixture(site,tractor,-.328,m=>{
    m.box(0,.443,0,.979,.272,2.613,red)
    m.box(0,.713,-.71,.884,.395,1.094,red)
    m.box(0,.776,.728,.951,.61,.138,red)
    m.post(0,.609,-.089,.38,.041,charcoal)
    m.post(0,.941,-.089,.079,.137,charcoal)
    for(const s of [-1,1])for(const i of [-1,1]){
      const r=i<0?.313:.517
      m.tube([s*.466,r,.88*i],[s*.77,r,.88*i],r,r,charcoal,14)
      m.tube([s*.754,r,.88*i],[s*.79,r,.88*i],r*.631,r*.631,red,12)
    }
  })
  site.physics.outdoor.box(...tractor,1.451,2.671,-.328,h-.15,1.24)
  for(const [x,z,v] of [[900.09,339.41,.349],[901.16,339.64,.4],[902.03,339.243,.45],[903.1,338.992,.432]]){
    const h=fixture(site,[x,z],0,m=>{
      m.post(0,-.113,0,v+.105,.097,0x796143)
      m.post(0,v-.058,0,.096,.391,sun,14)
    })
    site.physics.outdoor.circle(x,z,.343,h-.12,v+.175)
  }
}

export function playAreas(site:CampusProps){
  harvestTables(site)
  orchardTables(site)
  swings(site)
  ropes(site)
  farmPlay(site)
}
