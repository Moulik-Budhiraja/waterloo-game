import {BRICK,STEEL,STONE,WOOD,tint,type Batch,type V} from './mesh.ts'
import {local,random,type Pt,type Ring} from './geo.ts'
import {fixture} from './park-kit.ts'
import {bikeStand,footLamp,planting} from './west-gardens.ts'
import {half,iron,pi} from './west-shell.ts'
import {grebelCourt} from './west-grebel-court.ts'
import {adirondack} from './west-united-site.ts'
import {gBase,gColumns,gStair,gStairPoint,gWorld,gYaw} from './west-grebel-plan.ts'
import type {CampusProps} from './site.ts'

const grout=0xa29f98,cream=0xd3cfc6,umber=0x553c32,red=0xb92328,cedar=0xb58469
const base=gBase+.013

function umbrella(m:Batch,folded:boolean){
  m.post(0,.052,0,2.493,.022,iron,8,.022,STEEL)
  const r=folded?.137:1.372,z=folded?1.212:2.162
  const point=(i:number,y:number,r:number):V=>[r*Math.cos(i*pi/4+.193),y,r*Math.sin(i*pi/4+.193)]
  for(let i=0;i<8;i++){
    const a=point(i,z,r),b=point(i+1,z,r),c=point(i+.5,2.633,.054)
    m.tri(b,a,c,i%2?0x403434:0x302e2c)
    m.tri(a,b,c,0x28272b)
    if(!folded)m.tube([0,2.478,0],a,.009,.014,iron)
  }
  m.post(0,2.612,0,.079,.068,iron,8,.032)
  if(folded)m.post(0,1.942,0,.117,.095,0x64524b)
}

// Four individual slatted seats and the curved powder-coated steel
// seat supports are integral parts of each circular table.
function terraceTable(site:CampusProps,x:number,z:number,shade=0){
  const p=gWorld(x,z),yaw=gYaw+.202
  fixture(site,p,yaw,m=>{
    m.post(0,.019,0,.711,.074,iron,9,.087,STEEL)
    m.post(0,.703,0,.062,.506,cedar,24,.506,WOOD)
    for(let j=-4;j<=4;j++)m.box(.106*j,.766,0,.007,.003,2*Math.sqrt(.25-(j*.106)**2),umber)
    for(let k=0;k<4;k++)m.frame(0,0,0,k*half,()=>{
      m.tube([0,.11,0],[0,.126,-.706],.034,.035,iron,7,STEEL)
      m.tube([0,.126,-.706],[0,.212,-.863],.035,.035,iron,7,STEEL)
      m.tube([0,.212,-.863],[0,.424,-.872],.035,.035,iron,7,STEEL)
      for(let j=0;j<5;j++)m.box(0,.442,-.731-.074*j,.692,.039,.067,cedar,WOOD)
      for(const side of [-1,1])m.box(.207*side,.406,-.871,.052,.05,.385,iron,STEEL)
      m.box(0,.387,-.872,.586,.043,.051,iron,STEEL)
    })
    if(shade)umbrella(m,shade<0)
  },base)
  site.physics.outdoor.circle(...p,.491,base,.773,false)
  for(let k=0;k<4;k++){
    const a=yaw+k*half,q=local(...p,a,0,-.872)
    site.physics.outdoor.box(...q,.679,.326,a,base,.455,false)
    site.seat(q[0],base,q[1],a)
  }
}

function boxFlowers(site:CampusProps,x:number,z:number,w:number,yaw:number,c:number,h=.684){
  const p=gWorld(x,z)
  fixture(site,p,yaw,m=>{
    const rnd=random(Math.floor((x+31)*2719+13*z))
    m.box(0,h*.5,0,w,h,.358,c,STEEL)
    m.box(0,h+.003,0,w-.046,.018,.313,0x50362a)
    for(let k=0;k<w*12;k++){
      const u=(rnd()-.5)*(w-.099),v=(rnd()-.5)*.281
      const r=.069+rnd()*.041,top=h+.046+rnd()*.099
      m.post(u,h,v,top-h,r*.575,rnd()>.529?0x5c702b:0x672d2d,5,r)
      const colour=rnd()>.421?0xc8483a:0xeebd3d
      m.post(u,top,v,.043,.031,colour,5,.057)
      m.horizontal(u,top+.048,v,.043,.037,0xfac24e)
    }
  },base)
  site.physics.outdoor.box(...p,w,.363,yaw,base,h+.112,false)
}

function railing(site:CampusProps,x:number,z:number,w:number,angle:number){
  const p=gWorld(x,z),a=gYaw+angle
  fixture(site,p,a,m=>{
    for(const h of [.098,1.057])m.box(0,h,0,w,.046,.054,iron,STEEL)
    const n=Math.ceil(w/.142)
    for(let i=0;i<=n;i++){
      const post=i%12===0||i===n
      m.box(w*(i/n-.5),.542,0,post?.048:.016,1.068,post?.049:.016,iron,STEEL)
    }
    m.box(0,-.124,0,w+.024,.248,.254,cream,STONE)
  },base)
  site.physics.outdoor.box(...p,w,.096,a,-1.052,base+2.128)
}

function patio(site:CampusProps){
  const left=-29.787,right=-.114,rear=-11.667,front=-20.494
  const w=right-left,d=rear-front
  fixture(site,gWorld(left,front),gYaw,m=>{
    // Brick embankment with the locked service entrance below the terrace.
    m.box(w*.5,-2.576,d*.5,w,4.831,d,0x825344,BRICK)
    m.box(2.997,-2.66,-2.32,6.093,4.989,4.747,0x846152,BRICK)
    m.box(w*.5,-.154,d*.5,w+.039,.284,d+.031,grout,STONE)
    m.quad([0,.002,0],[6.089,.002,0],[6.089,-.092,-4.744],[0,-.092,-4.744],cream,STONE)
    m.box(6.072,-3.057,-2.873,.044,2.189,1.029,0x6f716f,STEEL)
    for(const k of [-1,1])m.box(6.109,-3.056,-2.873+k*.534,.039,2.21,.064,iron)
    m.box(6.108,-1.929,-2.873,.039,.064,1.14,iron)
    m.box(6.142,-3.064,-2.474,.077,.063,.182,iron)
    m.box(6.159,-1.221,-3.778,.071,.504,1.068,0xa4a29b,STEEL)
    for(let i=0;i<6;i++)m.box(6.208,-1.415+.073*i,-3.778,.041,.023,1.029,iron)
    const nw=36,nd=11
    for(let i=0;i<nw;i++)for(let j=0;j<nd;j++){
      const square=i>=25&&i<33&&j>=1&&j<9
      const colour=square?(i+j)%2?0xe4ddcb:0xb1a89a:cream
      m.horizontal((i+.5)*w/nw,0,(j+.5)*d/nd,w/nw-.012,d/nd-.012,
        tint(colour,.984+.009*((i+3*j)%4)),STONE)
    }
  },base)
  railing(site,-11.914,front+.026,23.597,0)
  railing(site,right-.036,-16.073,8.853,half)
  railing(site,-23.754,-22.806,4.752,half)
  railing(site,-24.927,-25.194,2.369,0)
  for(let i=0;i<14;i++)boxFlowers(site,-21.029+i*1.291,-12.012,1.272,gYaw,i%2?umber:red,.245)
  for(const x of [-16.282,-8.007])for(let i=0;i<3;i++)
    boxFlowers(site,x,-17.888+1.726*i,1.238,gYaw+half,i%2===(x< -14?0:1)?red:umber)
  for(const [x,z,s] of [[-23.516,-16.687,0],[-23.954,-13.881,0],[-19.811,-16.863,1],
    [-19.563,-13.989,-1],[-14.404,-16.987,1],[-13.994,-14.023,0],[-11.152,-14.043,0],
    [-10.656,-16.876,0]])terraceTable(site,x,z,s)
  for(const [x,a] of [[-16.359,.339],[-14.453,-.435],[-10.621,-.236]])
    adirondack(site,gWorld(x,-19.362),gYaw+a,red,0x912730,base)
}

function arrival(site:CampusProps){
  const {x,z,angle,width:w,length:d,top,low}=gStair
  fixture(site,gWorld(x,z),gYaw+angle,m=>{
    const n=9
    for(let i=0;i<n;i++){
      const h=(top-low)*(1-i/n)
      m.box(d*(i+.5)/n,h-.235,0,d/n+.002,.47,w,0xc5bba8,STONE)
      m.box(d*(i+1)/n-.041,h+.007,0,.061,.012,w-.077,0x64625e)
    }
    for(const [u,y] of [[-.17,top-low],[d+.21,0]])m.box(u,y-.127,0,.452,.254,w,cream,STONE)
    for(const k of [-1,1]){
      const v=k*w/2
      for(let i=0;i<=3;i++)m.post(d*i/3,(top-low)*(1-i/3)-.078,v,1.126,.021,iron,8,.024,STEEL)
      for(const y of [.443,1.037]){
        m.tube([-.327,top-low+y,v],[0,top-low+y,v],.023,.023,iron,7,STEEL)
        m.tube([0,top-low+y,v],[d,y,v],.023,.023,iron,7,STEEL)
        m.tube([d,y,v],[d+.334,y,v],.023,.023,iron,7,STEEL)
      }
    }
  },low)
  for(const k of [-1,1])site.physics.outdoor.line(gWorld(...gStairPoint(-.361,w*k*.5)),
    gWorld(...gStairPoint(d+.38,w*k*.5)),.037,low-.176,top+1.067)
  // Welded steel petals mark the first stop on the college's art walk.
  const p=gWorld(66.373,10.747)
  const y=fixture(site,p,gYaw,m=>{
    m.box(0,.065,0,1.078,.438,1.024,0xa1978a,STONE)
    m.post(0,.277,0,.645,.258,0x7d5036,8,.158,STEEL)
    for(let i=0;i<8;i++)m.frame(0,0,0,i*pi/4,()=>{
      const height=i%2===0?1.913:1.636
      const stem:V=[0,.532,.14],left:V=[-.143,1.156,.343],right:V=[.156,1.159,.317]
      const tip:V=[.122,height,.578],colour=i%2?0x865536:0xb99677
      m.tri(stem,right,left,colour,STEEL);m.tri(stem,left,right,colour,STEEL)
      m.tri(left,right,tip,colour,STEEL);m.tri(right,left,tip,colour,STEEL)
    })
  })
  site.physics.outdoor.circle(...p,.483,y-.179,2.273)
}

function courtYard(site:CampusProps){
  const path=(ps:Ring)=>ps.map(p=>gWorld(...p))
  for(const p of [
    [[22.77,30.843],[31.881,30.219],[38.72,29.778],[42.11,29.314],[40.018,32.642],[31.962,35.341],[26.58,35.535]],
    [[48.51,12.815],[47.714,21.028],[45.74,26.472],[43.698,28.279],[46.053,20.171],[46.911,13.538]],
    [[-19.981,-24.853],[-1.284,-25.72],[-1.656,-21.54],[-20.624,-21.763]],
    [[-20.623,-28.147],[-14.468,-34.142],[-8.583,-31.652],[-5.517,-28.355]],
    [[-31.029,-34.124],[-29.128,-41.747],[-14.019,-36.883],[-22.682,-29.384]],
    [[61.617,14.292],[67.924,14.961],[70.65,15.453],[70.734,18.351],[61.468,17.727]],
    [[64.771,10.665],[60.898,10.561],[64.129,6.999],[70.659,5.547],[70.833,10.737]]
  ] as Ring[])planting(site,path(p),2.174)
  for(const [x,z] of [[-23.153,-27.623],[-6.487,-29.021],[2.394,-26.581],
    [50.89,27.559]])
    footLamp(site,gWorld(x,z),gYaw)
  for(let i=0;i<6;i++){
    const p=gWorld(9.659,-13.247-i*1.16)
    const y=fixture(site,p,gYaw,bikeStand)
    site.physics.outdoor.box(...p,.786,.079,gYaw,y-.191,.956,false)
  }
  for(let i=0;i<6;i++){
    const a=i*pi/3,p=gWorld(...local(25.041,-22.342,a,0,2.039))
    const y=fixture(site,p,gYaw+a,m=>{
      for(let j=0;j<4;j++)m.box(0,.084+.17*j,0,2.361,.158,.078,cedar,WOOD)
      m.box(1.124,.337,-.05,.093,.842,.103,0x9e8564,WOOD)
    })
    site.physics.outdoor.box(...p,2.363,.12,gYaw+a,y-.087,.82,false)
  }
}

export function grebelSite(site:CampusProps){
  for(const p of gColumns)site.physics.outdoor.circle(...gWorld(...p),.234,2.471,4.764)
  patio(site)
  arrival(site)
  courtYard(site)
  grebelCourt(site)
}
