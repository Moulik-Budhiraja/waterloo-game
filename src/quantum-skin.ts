import {aperture} from './aperture.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {boxRing,local,random,type Pt,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {Batch,GLASS,LIGHT,PAINT,ROOF,SLATS,STEEL,STONE,WOOD,type V} from './mesh.ts'
import type {Physics} from './physics.ts'
import {qBalcony,qHeights,qLocal,qOrigin,qOutline,qWorld,qYaw} from './quantum-plan.ts'

const dark=0x252d35,grey=0x828c93,sash=0x333e48,ali=0xbec3c1,basalt=0x625f5c
const fine=69,mirror=70,ashlar=71,amber=72
const terrace=4.905,roof=25.728,podium=9.364,nano=33.623
const butterfly:Ring=[[-35.77,-34.412],[-35.77,-11.912],[-16.891,-11.912],[-16.891,-11.812],
  [.942,-11.812],[.942,-5.852],[42.38,-5.852],[42.38,-30.22],[29.01,-30.22],[29.01,-34.412]]
const honey:Ring=[[.942,-5.852],[.942,21.973],[46.242,21.973],[46.242,-5.852]]
const piers:Pt[]=[[-31.51,-34.16],[-24.171,-34.16],[-16.875,-34.16],[34.45,-29.67],[42.22,-29.67],[34.45,-23.381],[42.22,-23.381]]
const orange=(m:Batch,x:number,z:number,w:number,h:number,y:number)=>{
  m.box(x,y,z,w+.357,h+.358,.391,silver,STEEL)
  m.face(x,y,z+.208,w,h,0xd44312,amber)
  m.face(x,y,z-.215,w,h,0xc43010,amber,pi)
  const n=Math.round(w/1.393)
  for(let j=0;j<=n;j++)m.box(x+w*(j/n-.5),y,z+.2,.043,h,.082,0x392723,STEEL)
}
function windowWall(m:Batch,g:Batch,x:number,z:number,w:number,h:number,y:number,a:number,near:boolean,spacing=1.49,glass=64){
  m.frame(x,y,z,a,()=>{
    if(near)g.face(...m.world(0,0,0),w,h,0x87aeaf,glass,qYaw+a)
    else m.face(0,0,0,w,h,0x5b797f,GLASS)
    const count=Math.max(1,Math.round(w/spacing))
    for(const s of [-1,1])m.box(0,s*(h*.5-.064),0,w,.134,.214,sash,STEEL)
    for(let j=0;j<=count;j++){
      const xx=w*(j/count-.5)
      if(near)m.box(xx,0,-.133,.069,h,.276,dark,STEEL)
      m.box(xx,0,.021,.041,h,.116,grey,STEEL)
    }
    if(h>4.74)for(let j=2.611;j<h-.453;j+=2.685)m.box(0,j-h/2,-.054,w,.046,.124,sash,STEEL)
  })
}
// Steel tubes run between alternating short chord pairs, with a cylindrical
// node where the chords meet. This produces the continuous staggered frame.
function truss(m:Batch,w:number,near:boolean){
  const dy=(nano-9.789)/5,n=Math.round(w/9.071),s=w/n
  const bar=(a:V,b:V)=>{
    m.tube(a,b,.148,.148,0x69737e,4,STEEL)
    if(near)m.tube([a[0],a[1]+.085,a[2]+.083],[b[0],b[1]+.085,b[2]+.083],.051,.051,ali,4,STEEL)
  }
  const v=(k:number,j:number,d:number):V=>[s*(k+.5+d*(j%2===0?.191:.321))-w*.5,9.768+j*dy,.473]
  for(let k=0;k<n;k++){
    for(let j=0;j<=5;j++){
      const lr=j%2===0
      const left=v(k,j,-1),right=v(k,j,1)
      if(lr)bar(left,right)
      else{
        if(k===0)bar([-w/2,right[1],.473],left)
        if(k===n-1)bar(right,[w/2,right[1],.473])
      }
      for(const d of [-1,1]){
        const pt=v(k,j,d)
        if(j<5)bar(pt,v(k,j+1,d))
        if(near){
          const [x,y]=pt
          m.tube([x,y,.019],[x,y,.659],.231,.192,grey,10,STEEL)
          m.tube([x,y,.646],[x,y,.69],.156,.156,0xd8dcd8,12,STEEL)
          m.tube([x,y,.687],[x,y,.714],.034,.017,0x32393e,8,STEEL)
        }
      }
    }
  }
  for(let k=0;k<n-1;k++)for(let j=0;j<=5;j++)if(j%2!==0)bar(v(k,j,1),v(k+1,j,-1))
}
function suspended(m:Batch,g:Batch,near:boolean){
  for(const [i,e] of edgeFrame(honey).entries()){
    const {x,z,yaw:a,length:w}=e
    const solid=m.indices.length,clear=g.indices.length
    m.frame(x,0,z,a,()=>{
      const h=nano-9.794
      const strips=Math.round(w/1.46)
      m.face(0,9.793+h*.5,.044,w,h,0xa0b5bd,mirror,0,[0,0,1.499*strips,4.826*5])
      for(let j=0;j<=strips;j++){
        const u=w*(j/strips-.5)
        if(near){
          m.box(u,9.793+h*.5,.046,.031,h,.131,0x505966,STEEL)
          if((j+i)%3===1)for(const level of [0,2,3]){
            const v=u+w/strips*.5,y=9.742+h/5*(level+.485)
            if(v>w/2)continue
            m.box(v,y,.013,w/strips*.678,2.73,.095,0x627d88,GLASS)
            m.box(v,y-1.425,.073,w/strips*.686,.079,.114,dark,STEEL)
          }
        }
      }
      if(near)g.face(...m.world(0,9.794+h/2,-.047),w,h,0x7899a8,0,a+qYaw)
      for(let j=0;j<=5;j++){
        const y=9.793+h*j/5
        m.box(0,y,.008,w,.089,.163,sash,STEEL)
        if(near)m.box(0,y-.109,-.108,w,.274,.178,0xc9c9c7,STEEL)
      }
      m.box(0,9.593,.012,w,.425,.554,0x343b42,STEEL)
      m.box(0,nano+.039,0,w+.396,.289,.456,ali,STEEL)
      if(i!==3)truss(m,w,near)
    })
    // Remove the outside wall where the laboratory wing meets the
    // northern atrium, and at the projecting stair on the south front.
    if(i===3||i===1){
      const [l,r,h]=i===3?[4.827,42.38,roof]:[34.029,42.67,23.613]
      const [u,y,v]=m.world((l+r)*.5,9.318,z)
      const port={x:u,y,z:v,w:r-l,yaw:qYaw}
      aperture(m,solid,port,1,h-9.318);aperture(g,clear,port,1,h-9.318)
      if(i===1){
        for(const x of [l,r])m.box(x,16.439,z+1.048,.164,14.261,2.23,grey,STEEL)
        windowWall(m,g,(l+r)*.5,24.114,r-l,14.263,16.439,0,near,1.442)
        m.box((l+r)*.5,23.613,z+1.073,r-l,.124,2.186,silver,STEEL)
      }
    }
  }
  m.slab(honey,nano,0x797d7c,ROOF)
  m.box(23.299,nano+1.212,8.521,31.253,2.642,13.962,0xb2b5b7,SLATS)
  m.box(23.299,nano+2.511,8.521,31.456,.315,14.042,0xd6d7d5,STEEL)
  for(let j=0;j<2;j++){
    const x=17.196+j*10.397
    m.box(x,nano+2.762,8.311,9.538,.912,11.362,0xa7a7a3,STEEL)
    if(near)for(let p=0;p<4;p++){
      m.post(x-3.596+p*2.31,nano+3.196,3.034,.691,.724,0x414345,16,.592,STEEL)
      m.post(x-3.596+p*2.31,nano+3.858,3.034,.161,.676,0x9f9fa1,12,.725,STEEL)
    }
  }
}
function iqc(m:Batch,g:Batch,near:boolean){
  function screen(x:number,z:number,w:number,a:number,bottom:number,top:number,spacing:number){
    const h=top-bottom,n=Math.max(1,Math.round(w/spacing)),side=n*1.499
    m.frame(x,0,z,a,()=>{
      m.face(0,(bottom+top)/2,0,w,h,0x9daeb8,fine,0,[0,.04,side,h])
      if(near)g.face(...m.world(0,(bottom+top)*.5,-.019),w,h,0x9db0b6,0,qYaw+a)
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*w
        const wide=i%2===0
        m.box(u,(bottom+top)*.5,wide?.059:0,wide?.065:.026,h,wide?.28:.087,wide?dark:grey,STEEL)
        if(near&&wide){
          m.box(u+.029,(bottom+top)*.5,.179,.034,h,.075,0xc7c6be,STEEL)
          for(let y=bottom+.783;y<top-.214;y+=1.622)m.box(u,y,.211,.116,.116,.061,grey,STEEL)
        }
      }
      for(const y of [bottom,top])m.box(0,y,.047,w+.148,.171,.268,sash,STEEL)
      if(near)for(const y of qHeights)if(y>bottom+.693&&y<top-.471)m.box(0,y-.163,-.148,w,.361,.233,0xbdbfc2)
    })
  }
  const top=19.798
  for(const [i,e] of edgeFrame(butterfly).entries()){
    const {x,z,length:w,yaw:a}=e
    if(i===9){
      screen(-23.373,-34.412,24.814,pi,8.984,roof,1.268)
      screen(9.027,-34.412,39.964,pi,8.984,top,1.268)
      m.box(9.027,top+1.086,-34.412,40.026,2.229,.218,0x2b3540,63)
      m.box(-10.95,22.653,-32.263,4.323,5.962,.134,0x545b62,63,half)
      m.box(9.083,22.708,-30.22,40.312,6.059,.178,0x404850,63)
      m.horizontal(9.05,top,-32.316,40.048,4.234,0x525659,ROOF)
      continue
    }
    if(i===8){
      m.box(x,(top+8.984)/2,z,w,top-8.984,.141,0x656f7a,63,a)
      continue
    }
    if(i===2||i===5)continue
    screen(x,z,w,a,9.007,roof,1.176)
  }
  for(const [u,v,w,d] of [[-33.503,-21.188,4.534,18.631],[-26.275,-32.517,18.978,3.803],[35.742,-25.04,13.473,10.466],[-25.95,-12.682,18.36,1.581]]){
    m.box(u,8.993,v,w,.173,d,0x979fa1,STEEL)
    if(near)for(let x=u-w*.5+.18;x<u+w*.5;x+=.517)m.box(x,8.874,v,.048,.103,d,0x51595c,STEEL)
  }
  const cap=butterfly.slice()
  cap.splice(8,2,[-10.956,-30.22],[-10.956,-34.412])
  const light=boxRing(.439,-22.831,14.241,12.283,0),vein=boxRing(14.101,-8.498,14.237,4.182,0)
  m.slab(cap,roof,0x838588,ROOF,[light,vein])
  skylight(m,g,near,14.101,-8.498,14.237,4.182,roof)
  for(const e of edgeFrame(cap))m.box(e.x,roof+.109,e.z,e.length+.217,.217,.242,0xdddcd6,STEEL,e.yaw)
  skylight(m,g,near,.439,-22.831,14.236,12.291,roof)
  for(const [x,z] of piers){
    m.post(x,-.421,z,9.452,.318,0xbab8b3,15,.324,STONE)
    m.post(x,8.72,z,.308,.447,sash,16,.447,STEEL)
  }
}
function skylight(m:Batch,g:Batch,near:boolean,x:number,z:number,w:number,d:number,y:number){
  m.frame(x,y,z,0,()=>{
    if(!near)m.horizontal(0,.11,0,w,d,0x5a7786,3)
    else g.quad(m.world(-w*.5,.15,d*.5),m.world(w*.5,.15,d*.5),m.world(w*.5,.15,-d*.5),m.world(-w*.5,.15,-d*.5),0x7d909e,64)
    const n=Math.round(w/1.474),a=Math.round(d/1.797)
    for(let i=0;i<=a;i++)m.box(0,.106,d*(i/a-.5),w,.219,.088,silver,STEEL)
    for(let j=0;j<=n;j++)m.box(w*(j/n-.5),.106,0,.116,.319,d,ali,STEEL)
  })
}

function podiumWalls(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  for(const [i,e] of edgeFrame(qOutline).entries()){
    const {x,z,length:w,yaw:a}=e
    m.frame(x,0,z,a,()=>{
      m.face(0,-3.048,0,w,6.133,0x74797a,STONE)
      if(i===1||i===3){
        m.box(0,2.198,-.123,w,4.401,.227,dark)
        orange(m,.008,.104,w-.28,3.051,2.077)
        m.box(0,4.573,.066,w+.118,.531,.578,silver,STEEL)
        m.box(0,.173,.21,w,.34,.387,0xabafaa,STONE)
      }else if(i===9){
        m.box(0,4.885,0,w,9.794,.31,basalt,ashlar)
        m.box(0,10.256,0,w,1.107,.233,0xa8a8a3,SLATS)
        orange(m,.03,.143,w-1.615,2.299,2.157)
      }else if([0,2,10,11,12,13,14,15,24].includes(i)){
        const h=i===0||i===2||i===24||i===14||i===15?4.84:i<13?10.599:9.327
        m.box(0,h/2,0,w+.027,h,.279,basalt,ashlar)
        m.box(0,h-.043,0,w+.085,.147,.34,silver,STEEL)
        if(i===12||i===11)m.box(0,h-1.223,0,w+.226,2.274,.381,0x8b9497,SLATS)
      }
    })
    if([4,5,6,7,8,16,17,18,19,20,21,22,23].includes(i)){
      windowWall(m,g,x,z,w,4.806,2.405,a,near,1.559)
    }
  }
  for(const [i,e] of edgeFrame(qBalcony).entries()){
    const {x,z,length:w,yaw:a}=e
    if([0,16,17].includes(i))continue
    if(i===4||i===5||i===6||i===12){
      m.box(x,7.082,z,w+.048,4.58,.225,basalt,ashlar,a)
    }else{
      const gap=i===1?17.473:0
      const [u,v]=local(x,z,a,gap*.5,0)
      windowWall(m,g,u,v,w-gap,4.294,6.977,a,near,1.466)
      m.box(u,terrace-.257,v,w-gap,.487,.309,0x5b6467,STEEL,a)
    }
  }
  // The upper study room and its sheltered walkway extend over the garden.
  windowWall(m,g,-31.392,-24.823,11.482,4.339,6.952,-half,near)
  windowWall(m,g,-22.862,-19.091,17.052,4.339,6.952,0,near)
  m.box(-22.956,4.713,-25.484,17.319,.381,11.299,sash,STEEL)
  m.box(-14.666,4.571,-13.306,27.867,.293,.728,sash,STEEL)
  m.box(-22.841,4.833,-31.016,17.311,.284,1.631,grey,STEEL)
  m.horizontal(-.256,4.742,32.361,11.491,4.461,0x787669,ROOF)
  m.horizontal(47.804,9.22,-12.833,3.486,14.039,0x6a7072,ROOF)
  m.horizontal(35.681,9.251,-18.101,13.4,3.422,0x625f58,ROOF)
  // Perimeter of the west entrance has a second storey above the vestibule.
  const orchard:Ring=[[-21.478,-5.852],[-21.478,25.61],[-5.96,25.61],[-5.96,31.106],[46.242,31.106],[46.242,21.973],[.942,21.973],[.942,-5.852]]
  m.slab(orchard,9.247,0x666c40,16)
  m.box(-10.305,9.832,9.953,22.371,1.684,31.35,0x9fa096,SLATS)
  m.horizontal(-10.305,10.675,9.953,21.97,30.914,0x61673b,16)
  for(const [x,z,w,d] of [[4.683,30.212,20.9,1.769],[34.288,30.205,23.722,1.78],[45.657,27.042,1.024,8.411]]){
    m.box(x,9.492,z,w,.551,d,0x71716b,ROOF)
    m.horizontal(x,9.792,z,w,d,0x6a6a55,16)
  }
  if(near)for(let j=0;j<3;j++){
    m.box(13.29+j*6.94,9.974,26.576,6.297,1.336,3.816,0x6f7c82,SLATS)
    m.box(13.29+j*6.94,10.677,26.576,6.409,.104,3.951,silver,STEEL)
  }
  const parts:[number,number,number,number,number][]=[
    [-20.95,-10.29,-half,5.616,2.655],[-19.017,-31.22,pi,4.266,1.065],
    [40.458,-19.776,pi,3.774,.933],[43.954,31.106,0,3.837,1.061]]
  for(const [i,[x,z,a,w,d]] of parts.entries()){
    m.frame(x,0,z,a,()=>{
      m.box(0,3.36,d/2,w,.382,d+.376,sash,STEEL)
      m.box(0,3.344,d+.191,w-.042,.276,.04,grey,STEEL)
      for(const s of [-1,1]){
        m.box(s*(w/2-.102),1.678,d*.5,.227,3.356,d+.37,grey,STEEL)
        m.box(s*(w/2-.099),1.704,d+.191,.179,3.371,.035,0xbec0bd,STEEL)
        if(near)m.box(s*1.427,3.146,d*.46,.069,.049,d*.81,0xfff4df,LIGHT)
      }
      if(near){
        gfx.poster.sign(m,'QNC',w/2-.095,1.803,d+.262,.428,.631,0,ink,ivory)
        m.box(w/2-.093,1.803,d+.221,.461,.664,.075,ink)
        if(i<2)gfx.poster.sign(m,'MIKE & OPHELIA LAZARIDIS QUANTUM-NANO CENTRE',0,3.347,d+.227,w-.426,.251,0,0x464c50,ivory)
      }
    })
  }
}
export function quantumSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean) {
  const {base}=l.b
  const start=m.indices.length,clear=g.indices.length
  m.frame(qOrigin[0],base,qOrigin[1],qYaw,()=>{
    podiumWalls(m,g,l,gfx,near)
    suspended(m,g,near)
    iqc(m,g,near)
    skylight(m,g,near,-6.124,-8.87,21.572,5.991,9.32)
    m.box(-16.895,9.218,-8.78,.192,.328,6.286,ali,STEEL)
    for(const x of [-21.631,1.272,46.069])m.post(x,-.053,-5.863,9.438,.281,0xb5b2aa,14,.281,STONE)
  })
  const cut=(x:number,y:number,z:number,yaw:number,w:number,d:number)=>{
    const p={x,y,z,yaw,w}
    aperture(m,start,p,d);aperture(g,clear,p,d)
  }
  for(const e of l.edges){
    if(e.door)cut(e.door.x,base,e.door.z,e.yaw,e.door.w,.829)
    if(e.link)cut(e.link.x,e.link.y,e.link.z,e.link.yaw,e.link.w,.952)
  }
  const [x,z]=qWorld(-31.392,-20.741)
  cut(x,base+terrace,z,qYaw-half,2.786,.565)
  m.frame(x,base+terrace,z,qYaw-half,()=>{
    m.box(0,2.945,.692,3.377,.335,1.967,silver,STEEL)
    for(const s of [-1,1])m.box(s*1.514,1.479,.667,.238,2.961,1.974,silver,STEEL)
    if(near)gfx.poster.sign(m,'IQC',1.49,1.878,1.687,.497,.284,0,ink,ivory)
  })
}
export function nanoCourt(phy:Physics){
  for(const [x,z] of piers)phy.outdoor.circle(...qWorld(x,z),.331,1.066,8.603)
  for(const s of [-1,1])phy.outdoor.box(...qWorld(-22.264,-10.29+s*2.699),.222,3.049,qYaw-half,1.623,3.887)
  phy.headers.box(...qWorld(-22.264,-10.29),5.614,3.06,qYaw-half,5.011,.609)
}
