import {cap} from './things/ledge-grab-and-mantle/caps.ts'
import {seatWall} from './park-gardens.ts'
import {bowl,bowlProfile,parkRise,rimRadius} from './park-plan.ts'
import {Batch,STEEL,STONE,SOIL,type V} from './mesh.ts'
import {bench,charcoal,fixture,parkSign} from './park-kit.ts'
import type {CampusProps} from './site.ts'
const pi=Math.PI,concrete=0xb4afa3,track=0xbd9d88

function banks(m:Batch){
  const vertex=(angle:number,d:number):V=>{
    const radius=rimRadius(angle)-d
    const u=radius*Math.cos(angle),v=radius*Math.sin(angle)
    return [u,bowlProfile(u,v,d)+.019,v]
  }
  // Radial bands are sampled more closely at the coping and the stairs.
  const n=172,inset=[.01,.29,.56,.84,1.13,1.29,1.61,2.03,2.62,3.12,3.65,4.26,4.73,5.1,5.58,6.26,7.2,8.46,9.5,10.37,11.19]
  for(let i=0;i<n;i++){
    const a=i*2*pi/n,b=(i+1)*2*pi/n
    for(let j=1;j<inset.length;j++){
      const p=vertex(a,inset[j-1]),q=vertex(b,inset[j-1]),r=vertex(b,inset[j]),s=vertex(a,inset[j])
      m.quad(s,r,q,p,j<=10?track:concrete,STONE)
      if(j===5&&p[1]>.59)m.tube(p,q,.053,.053,0x8d9395,6,STEEL,false)
    }
    m.tri([0,.019,0],vertex(b,11.19),vertex(a,11.19),concrete,STONE)
  }
}
function stairPlaza(site:CampusProps){
  const height=(u:number,v:number)=>parkRise(...bowl.at(u,v))+.037
  site.add(bowl.x,bowl.z,m=>m.frame(bowl.x,site.plan.terrain.at(bowl.x,bowl.z),bowl.z,bowl.yaw,()=>{
    banks(m)
    for(const u of [2.79,5.71,8.58]){
      const p=(v:number):V=>[u,height(u,v)+.65,v]
      m.tube(p(11.99),p(14.69),.03,.03,charcoal,8,STEEL)
      for(const v of [11.99,14.69])
        m.post(u,height(u,v)-.091,v,.744,.028,charcoal,7,.028,STEEL)
    }
    for(let i=0;i<4;i++){
      const v=12.57+i*.38,h=height(6,v+.34)
      m.box(5.75,h-.119,v+.19,5.721,.241,.381,0xd5cfc1,STONE)
      m.box(5.75,h-.018,v-.011,5.785,.043,.028,0x8e8985)
    }
    // The original plaza wraps a large circular planter.
    m.post(0,.014,0,.449,3.087,0xb2afa2,48,3.086,STONE)
    m.post(0,.419,0,.059,3.119,0xe6e0d6,48,3.118,STONE)
    m.post(0,.461,0,.022,2.768,0x71533b,48,2.768,SOIL)
    for(let i=0;i<9;i++){
      const a=(i+.5)*2*pi/9
      m.box(2.941*Math.cos(a),.48,2.941*Math.sin(a),.337,.003,.037,0x797368,0,-a)
    }
  }))
  const y=site.plan.terrain.at(bowl.x,bowl.z)
  for(const u of [2.79,5.71,8.58])site.physics.outdoor.line(bowl.at(u,11.99),bowl.at(u,14.69),.058,y-.07,y+1.303,false)
  const p=(a:number,r:number)=>bowl.at(r*Math.cos(a),r*Math.sin(a))
  for(let i=0;i<36;i++)site.physics.outdoor.line(p(i*pi/18,3.064),p((i+1)*pi/18,3.064),.042,y-.114,y+.456,false)
  for(let i=0;i<12;i++){
    const a=i*pi/6,[x,z]=p(a,2.964)
    site.seat(x,y,z,bowl.yaw+pi/2-a)
  }
}
function obstacle(site:CampusProps,u:number,v:number,len:number,w:number,rise:number,a:number){
  const p=bowl.at(u,v),yaw=bowl.yaw+a
  const y=fixture(site,p,yaw,m=>{
    m.box(0,rise*.496,0,len,rise,w,0x969493,STONE)
    m.box(0,rise+.018,0,len+.044,.057,w+.048,0xada8a2,STONE)
    for(const s of [-1,1])m.box(0,rise+.004,s*w*.5,len+.046,.062,.067,0x716b65,STEEL)
    for(const s of [-1,1])m.frame(s*len*.5,0,0,s>0?0:pi,()=>{
      const k=w*.53
      m.quad([0,rise,k],[1.316,.041,k],[1.316,.041,-k],[0,rise,-k],concrete,STONE)
      for(const side of [-1,1])m.tri([0,.037,k*side],[1.316,.037,k*side],[0,rise,k*side],0x7d7772)
    })
  })
  // The end ramps are not vertical faces.
  cap(site.physics.outdoor.box(...p,len+.568,w+.1,yaw,y-.102,rise+.156,false),
    {x:p[0],z:p[1],w:len+.044,d:w+.048,a:yaw,top:y+rise+.0465},'wall',[0,2])
}

export function skatepark(site:CampusProps){
  stairPlaza(site)
  obstacle(site,-8.721,2.662,3.544,1.152,.641,-.91)
  obstacle(site,7.922,3.43,4.936,1.106,.479,pi/2)
  obstacle(site,4.767,1.029,1.507,1.202,.404,-.106)
  for(const u of [-5.68,-1.74]){
    const p=bowl.at(u,-6.311)
    fixture(site,p,bowl.yaw,m=>{
      m.box(0,.431,0,2.924,.06,.098,charcoal,STEEL)
      for(const s of [-1,1])m.post(s*1.232,0,0,.423,.031,charcoal)
    })
    site.physics.outdoor.line(bowl.at(u-1.456,-6.311),bowl.at(u+1.456,-6.311),.044,site.plan.terrain.at(...p)-.19,site.plan.terrain.at(...p)+.459,false)
  }
  seatWall(site,[[688.42,497.94],[691.81,495.31],[696.43,492.977],[701.652,491.852]])
  seatWall(site,[[697.114,491.409],[700.772,490.452],[702.63,490.307]])
  seatWall(site,[[710.21,493.073],[713.48,494.078],[715.491,495.573],[717.44,497.059]])
  seatWall(site,[[720.01,500.811],[723.889,507.46]])
  seatWall(site,[[684.971,506.704],[685.783,513.008],[687.077,516.585],[690.669,521.636],[695.51,526.217]])
  parkSign(site,[711.8,532.43],.074,'Skatepark','Waterloo Park')
  bench(site,[726.52,525.99],-.987,2.15)
}
