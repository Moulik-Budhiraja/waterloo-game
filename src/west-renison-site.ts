import {local,type Pt,type Ring} from './geo.ts'
import {STEEL,STONE,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {bench,fixture,picnicTable} from './park-kit.ts'
import {footLamp,planting,bikeStand} from './west-gardens.ts'
import {adirondack} from './west-united-site.ts'
import {flags} from './west-flags.ts'
import {southLink} from './west-renison-ramp.ts'
import {facing,limestone} from './west-renison-stone.ts'
import {cream,half,iron,pi,trim} from './west-shell.ts'
import {eastApproach,eastExit,eastWidth,entryRamp,linkDirectory,renWorld,renBase,renYaw,rampY} from './west-renison-plan.ts'

const concrete=0xbab8ab,rail=0x939da4
const place=(p:Ring)=>p.map(t=>renWorld(...t))
const platform=(site:CampusProps,x:number,z:number,w:number,d:number,h:number,top:number,dir=0)=>{
  const p=renWorld(x,z)
  fixture(site,p,renYaw+dir,m=>m.box(0,h*.5,0,w,h,d,concrete,STONE),top-h)
}
function guard(site:CampusProps,a:Pt,b:Pt,base:(x:number)=>number){
  const len=Math.hypot(b[0]-a[0],a[1]-b[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  const step=Math.ceil(len/1.546)
  const p=(u:number,h:number):V=>{
    const x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1])
    return [x-a[0],base(x)+h,z-a[1]]
  }
  fixture(site,renWorld(...a),renYaw,m=>{
    for(let i=0;i<=step;i++){
      const [x,y,z]=p(i/step,-.025)
      m.post(x,y,z,1.119,.029,rail,8,.029,STEEL)
    }
    for(const h of [.122,.249,.376,.503,.63,.757,.884,1.081]){
      const r=h>1?.031:.016
      m.tube(p(0,h),p(1,h),r,r,rail,6,STEEL)
    }
    m.frame(0,0,0,yaw,()=>{
      m.frame(0,0,.127,0,()=>{
        m.tube([.112,base(a[0])+.879,0],[len-.117,base(b[0])+.879,0],.023,.023,rail,7,STEEL)
      })
    })
  },0)
  site.physics.outdoor.line(renWorld(...a),renWorld(...b),.048,3.982,renBase+1.071)
}

function approach(site:CampusProps){
  const {start:x,end:u,front:a,back:b}=entryRamp,top=renBase-.011,low=entryRamp.low-.016
  platform(site,(-3.982+x)/2,(-31.571+b)/2,x+3.982,b+31.571,1.466,top)
  const p=renWorld(x,a)
  fixture(site,p,renYaw,m=>{
    const dx=u-x,dz=b-a
    m.quad([0,top,dz],[dx,low,dz],[dx,low,0],[0,top,0],concrete,STONE)
    for(let j=0;j<=11;j++){
      const t=j/11
      m.box(dx*t,top+.002-t*(top-low),dz/2,.011,.008,dz,0x828583)
    }
    for(const outside of [false,true]){
      const z=outside?dz:0
      for(let j=0;j<16;j++){
        const t=(j+.5)/16
        m.box(t*dx,(top+4.38-(top-low)*t)*.5,z,dx/16+.002,top-4.386-(top-low)*t,.149,limestone,STONE)
      }
      const h=top+.089
      m.tube([0,h,z],[dx,low+.089,z],.106,.106,limestone,4,STONE)
    }
    m.frame(0,0,-.069,pi,()=>{
      for(let i=0;i<4;i++)m.frame(-dx*(i+.5)*.25,0,0,0,()=>facing(m,dx*.25,5.456,top-(top-low)*(i+1)*.25))
    })
    m.frame(-1.071,0,-1.703,pi,()=>facing(m,2.143,5.418,top))
  },0)
  guard(site,[-3.978,-31.518],[x,-31.518],()=>renBase)
  guard(site,[x,-31.518],[x,a],()=>renBase)
  guard(site,[x,a],[u,a],rampY)
  guard(site,[u,b],[x,b],rampY)
  site.physics.outdoor.box(...renWorld(-2.263,-40.516),1.143,1.146,renYaw,4.96,4.634)
}

function island(site:CampusProps){
  const p=renWorld(1.749,-46.174),yaw=renYaw+.545
  const h=fixture(site,p,yaw,m=>{
    m.box(0,-.169,0,2.394,.604,3.484,0x867c6d,STONE)
    for(const k of [-1,1]){
      m.post(0,-.521,k*1.742,.648,1.192,0x867c6d,14,1.192,STONE)
      m.box(k*1.192,-.124,0,.149,.628,3.49,concrete,STONE)
      for(let i=0;i<9;i++){
        const a=(i-4)*pi/9
        m.box(1.19*Math.sin(a),-.124,k*(1.742+1.19*Math.cos(a)),.422,.628,.146,concrete,STONE,a*k)
      }
    }
  })
  site.physics.outdoor.box(...p,2.443,3.517,yaw,h-.542,.734,false)
  for(const k of [-1,1]){
    site.physics.outdoor.circle(...local(...p,yaw,0,1.742*k),1.251,h-.5,.691,false)
    planting(site,[[-.927,.184],[.937,.246],[.989,1.805],[.439,2.493],[-.473,2.48],
      [-1.043,1.821]].map(([u,v])=>local(...p,yaw,u,k*v)),5.167)
  }
  // One mast, two hoists above the transverse yard and two below.
  const pole=renWorld(2.364,-45.171)
  fixture(site,pole,renYaw,m=>{
    m.post(0,-.284,0,.562,.196,0x787875,9,.179,STONE)
    m.post(0,.19,0,8.122,.079,0xc5c9c5,9,.049,STEEL)
    m.post(0,8.308,0,.162,.09,0xb99d69,9,.057,STEEL)
    m.box(0,5.719,0,2.418,.058,.065,trim,STEEL)
    for(const side of [-1,1]){
      m.tube([1.182*side,5.687,0],[.764*side,3.861,0],.009,.009,iron,4)
      m.tube([.126*side,.226,0],[.089*side,8.218,0],.009,.009,trim,4)
    }
  },h)
  site.physics.outdoor.circle(...pole,.117,h,8.448)
  flags(site,pole,h,renYaw,[
    {design:0,x:-.074,y:8.149,z:.021,w:1.743,a:pi+.166},
    {design:1,x:-.077,y:6.981,z:.017,w:2.042,a:pi+.121},
    {design:2,x:1.128,y:5.502,z:.012,w:1.412,a:pi-.338},
    {design:3,x:-1.128,y:5.502,z:.019,w:1.535,a:pi+.275}
  ],[{x:0,z:0,base:.19,h:8.122,r:.079,top:.049}])
}

function eastWalk(site:CampusProps){
  const edge=eastWidth*.5
  const at=(u:number,v=0)=>renWorld(u,v+eastExit)
  for(let i=0;i<eastApproach.length-1;i++){
    const [x,y,n]=eastApproach[i],[next,h]=eastApproach[i+1],d=next-x,rise=y-h
    if(!n){
      fixture(site,at(x),renYaw,m=>{
        m.quad([0,rise,edge],[d,0,edge],[d,0,-edge],[0,rise,-edge],concrete,STONE)
        for(const k of [-1,1]){
          const r=edge*k
          m.quad([0,rise,r],[0,rise-.614,r],[d,-.544,r],[d,0,r],concrete,STONE)
          m.quad([0,rise,r],[d,0,r],[d,-.544,r],[0,rise-.614,r],concrete,STONE)
        }
        const cuts=Math.round(d/1.547)
        for(let j=1;j<cuts;j++)m.box(j*d/cuts,rise*(1-j/cuts),0,.016,.011,eastWidth,0x867d71)
      },h)
      continue
    }
    fixture(site,at(x),renYaw,m=>{
      const tread=d/n
      for(let j=0;j<n;j++){
        const height=rise*(1-(j+.5)/n)
        m.box((j+.5)*tread,height-.308,0,tread+.002,.616,eastWidth,concrete,STONE)
        m.box((j+1)*tread-.044,height+.006,0,.057,.009,eastWidth-.113,0x665f5c)
      }
      for(const k of [-1,1]){
        const v=(edge-.104)*k
        for(const t of [0,.5,1])m.post(t*d,rise*(1-t)-.164,v,1.173,.022,rail,8,.022,STEEL)
        for(const a of [.527,1.021]){
          m.tube([-.402,rise+a,v],[0,rise+a,v],.025,.025,iron,8,STEEL)
          m.tube([0,rise+a,v],[d,a,v],.025,.025,iron,8,STEEL)
          m.tube([d,a,v],[d+.417,a,v],.025,.025,iron,8,STEEL)
        }
      }
    },h)
    for(const k of [-1,1]){
      const v=(edge-.104)*k
      site.physics.outdoor.line(at(x-.393,v),at(next+.431,v),.041,h-.196,y+1.049)
    }
  }
  fixture(site,at(69.875),renYaw,m=>{
    m.box(0,3.014,0,1.199,.183,2.867,concrete,STONE)
    m.box(.597,2.991,0,.068,.307,2.958,iron,STEEL)
    for(const k of [-1,1]){
      m.box(0,2.992,1.468*k,1.191,.305,.062,iron,STEEL)
      m.box(.073,2.814,k*1.14,.783,.109,.061,iron,STEEL)
    }
  },renBase)
}
function roundGarden(site:CampusProps){
  const p=renWorld(52.103,6.175)
  const h=fixture(site,p,renYaw,m=>{
    m.post(0,-.516,0,.563,3.845,0xb6ad97,32,3.845,STONE)
    m.post(0,.014,0,.372,1.147,0x98866e,18,1.147,STONE)
    m.post(0,.369,0,.052,1.063,0x6d503d,18,1.063)
    for(let i=0;i<11;i++){
      const u=Math.cos(i*2.3999)*.568,v=Math.sin(i*2.3999)*.568
      m.post(u,.421,v,.541,.331,i%2?0x587d43:0x466c39,6,.172)
    }
  })
  site.physics.outdoor.circle(...p,1.099,h,1.177)
  for(const i of [0,1,2,4,5,6,7]){
    const a=i*pi/4
    adirondack(site,local(...p,renYaw+a,0,2.617),renYaw+a+pi,0x996543,0x774a32,h+.047)
  }
}
function gardens(site:CampusProps){
  const beds:Ring[]=[
    [[1.22,-25.635],[6.889,-25.975],[13.227,-25.458],[17.458,-21.484],[12.332,-20.448],[.817,-21.939]],
    [[19.582,-17.78],[23.668,-16.239],[22.128,-7.291],[19.725,-4.24]],
    [[25.785,-2.611],[27.576,-2.738],[26.611,14.469],[23.469,13.125],[21.858,5.312]],
    [[10.646,4.971],[12.461,2.118],[15.321,3.471],[17.436,8.482],[13.084,9.367],[9.889,9.116]],
    [[9.62,13.076],[15.236,12.573],[16.618,16.397],[12.147,18.474],[10.445,16.349]],
    [[-16.311,41.185],[-9.074,41.374],[-7.621,43.514],[-11.366,45.753],[-15.753,43.187]],
    [[-3.181,39.516],[-.183,37.721],[2.763,36.124],[2.786,43.158],[1.591,43.753]],
    [[-50.346,5.33],[-52.346,4.681],[-52.21,3.844],[-50.236,3.621]]
  ]
  for(const bed of beds)planting(site,place(bed),2.036)
  for(const [x,z,a] of [[17.928,-36.551,.08],[23.113,-23.972,.53],[29.891,-8.735,0],
    [26.331,12.757,.04],[18.09,2.426,.651],[4.236,46.3,.93],[-37.199,50.02,-.012]])footLamp(site,renWorld(x,z),renYaw+a)
  for(const [x,z,a] of [[-35.426,-22.556,.048],[-27.74,-22.514,-.131],[-26.429,37.458,-.483],[-22.889,37.98,-.461]])
    picnicTable(site,renWorld(x,z),renYaw+a)
  for(const x of [7.613,12.014])bench(site,renWorld(x,46.024),renYaw,2.561,false)
  for(let i=0;i<6;i++){
    const p=renWorld(12.491+i*1.297,-38.481),a=renYaw+half
    const y=fixture(site,p,a,m=>bikeStand(m))
    site.physics.outdoor.box(...p,.844,.127,a,y-.096,.957,false)
  }
}
function southDirectory(site:CampusProps){
  const p=renWorld(linkDirectory.x,linkDirectory.z),a=renYaw+linkDirectory.yaw,green=0x184934
  const y=fixture(site,p,a,m=>{
    m.box(0,.097,0,3.405,.541,.379,concrete,STONE)
    m.box(0,linkDirectory.height-.723,0,linkDirectory.width,1.445,.114,green,STEEL)
    m.box(0,1.399,.057,3.171,.396,.018,cream)
    site.gfx.poster.sign(m,'RENISON UNIVERSITY COLLEGE',0,1.399,.07,3.081,.216,0,cream,green)
    for(const [side,name,desc] of [[-1,'The Link','St. Bede’s Chapel'],[1,'Residence','East Side']] as const){
      const x=side*.801
      m.box(x,.722,.057,1.556,.809,.017,cream)
      site.gfx.poster.sign(m,name,x,.991,.07,1.456,.136,0,cream,green)
      site.gfx.poster.sign(m,desc,x,.791,.07,1.456,.132,0,cream,green)
      m.face(x,.546,.078,.497,.045,green)
      for(const up of [-1,1])
        m.tube([x+side*.256,.546,.078],[x+side*.124,.546+up*.106,.078],.022,.022,green,5)
    }
  })
  site.physics.outdoor.box(...p,3.429,.397,a,y-.219,1.903)
}
export function renSite(site:CampusProps){
  southDirectory(site)
  approach(site)
  eastWalk(site)
  southLink(site)
  island(site)
  roundGarden(site)
  gardens(site)
}
