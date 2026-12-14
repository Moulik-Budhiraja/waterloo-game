import {distSq,inRing,local,midpoint,segments,type Pt,type Ring} from './geo.ts'
import {Batch,LIGHT,PAINT,ROOF,STEEL,STONE,type V} from './mesh.ts'
import {aluminium,bench,bleachers,charcoal,cream,fixture,raised,stripe} from './park-kit.ts'
import {diamonds,type Diamond} from './park-plan.ts'
import type {Netting} from './park-fence.ts'
import type {CampusProps} from './site.ts'
const pi=Math.PI,white=0xece2ce,fence=0x78817e

export function floodlights(site:CampusProps,p:Pt,toward:Pt,h=16.1,n=3){
  const yaw=Math.atan2(toward[0]-p[0],toward[1]-p[1])
  const y=fixture(site,p,yaw,m=>{
    const c=0x929b9d,w=n*.589
    m.post(0,-.33,0,.526,.277,0xaba698,12,.247,STONE)
    m.post(0,.147,0,h-.123,.181,c,10,.082,STEEL)
    m.box(0,1.893,0,.31,.769,.441,0x777f7c,STEEL)
    m.box(0,h,.041,w,.12,.147,charcoal,STEEL)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*.576
      m.frame(x,h+.027,.153,-x*.156,()=>{
        m.tube([0,.087,-.144],[0,0,.083],.163,.294,0x444c4a,10,STEEL)
        m.tube([0,.054,.032],[0,-.067,.242],.291,.264,c,10,STEEL)
        m.tube([0,-.058,.229],[0,-.078,.255],.245,.238,0xe4e4d4,10,LIGHT)
      })
    }
  })
  site.physics.outdoor.circle(...p,.198,y-.4,h+.81)
  const [x,z]=local(...p,yaw,0,Math.min(Math.hypot(p[0]-toward[0],p[1]-toward[1]),h*1.123))
  site.gfx.air?.add(x,y+h,z,2.338*h,1.366)
}

function diamondPaint(site:CampusProps,d:Diamond,east:boolean){
  const outline=[...d.back,...d.line],fouls:Ring=[]
  const bases=east?20.12:18.29
  const bag=(p:Pt,c:number,a:number,side=.403)=>{
    fixture(site,p,a,m=>{
      m.box(0,.026,0,side,.078,side,c)
      m.box(0,.07,0,side*.863,.018,side*.863,white)
    })
  }
  // Run the chalk right up to the actual arc, even on the short river side.
  for(const sign of [-1,1]){
    const yaw=d.direction+sign*pi*.25
    let len=1
    for(;len<95;len+=.23)if(!inRing(...local(...d.home,yaw,len,0),outline))break
    const pole=local(...d.home,yaw,len-.24,0)
    fouls.push(pole)
    fixture(site,pole,0,m=>{
      m.post(0,-.085,0,5.25,.048,0xe5b142,8)
      m.post(0,4.993,0,.21,.052,0xf7d36e,8)
    })
    bag(local(...d.home,yaw,bases,0),0xd2bea0,yaw)
  }
  bag(local(...d.home,d.direction,Math.SQRT2*bases,0),0xd2bea0,d.direction+pi*.25)
  fixture(site,local(...d.home,d.direction,14.02,0),d.direction,m=>m.box(0,.019,0,.162,.043,.629,white))
  fixture(site,d.home,d.direction,m=>{
    m.horizontal(.083,.048,0,.223,.439,white)
    m.tri([-.024,.048,.218],[-.024,.048,-.218],[-.22,.048,0],white)
  })
  site.add(...d.home,m=>{
    for(const f of fouls)stripe(site,m,[d.home,f],.078,0xede2ca)
    for(const sign of [-1,1]){
      const p:Ring=[[-.95,.36],[1.164,.36],[1.164,1.245],[-.95,1.245],[-.95,.36]]
      stripe(site,m,p.map(([u,v])=>local(...d.home,d.direction,u,v*sign)),.049,0xded4bc)
    }
  })
}

function clubBench(site:CampusProps,net:Netting,[x,z,yaw]:number[],covered:boolean){
  const at=(u:number,v:number)=>local(x,z,yaw,u,v)
  for(const u of [-2.08,2.08])bench(site,at(u,-.331),yaw,3.886,false)
  if(!covered)return
  const ring:Ring=[at(-4.703,.782),at(-4.703,-1.066),at(4.703,-1.066),at(4.703,.782)]
  net.run(site,ring,2.226,fence)
  fixture(site,[x,z],yaw,m=>{
    const w=4.956,c=0x983936
    for(const s of [-1,1]){
      m.frame(0,0,0,s===1?0:pi,()=>{
        m.box(0,2.292,1.274,w*2,.133,.089,c,STEEL)
        m.box(0,2.218,.937,w*2,.134,.094,0x8c9091)
        const a:V=[-w,2.31,1.298],b:V=[w,2.31,1.298],l:V=[w,2.808,0],r:V=[-w,2.808,0]
        m.quad(a,b,l,r,c,ROOF)
        m.quad(r,l,b,a,0xb3a19b,STEEL)
        for(let i=-11;i<=11;i++){
          const u=i*w/11
          m.tube([u,2.323,1.289],[u,2.817,0],.018,.018,0xac4039,4,STEEL,false)
        }
        for(const x of [-4.657,0,4.657])m.post(x,-.148,.907,2.448,.051,fence,7,.051,STEEL)
      })
    }
    m.box(0,2.83,0,w*2+.077,.077,.164,c,STEEL)
  })
  for(const u of [-4.657,0,4.657])for(const v of [-.907,.907]){
    const p=at(u,v)
    site.physics.outdoor.circle(...p,.063,site.plan.terrain.at(...p)-.263,2.67)
  }
}

export function ballparks(site:CampusProps,net:Netting){
  const poles:Pt[]=[]
  for(const [index,d] of diamonds.entries()){
    const east=index>=2
    net.run(site,d.back,east?6.39:6.05,fence,3.5)
    net.run(site,d.line,east?1.653:1.832,fence,3.25)
    const inner=(a:Pt,b:Pt,h:number,r:number,col:number)=>{
      site.add(...midpoint([a,b]),m=>m.tube(raised(site,a,h),raised(site,b,h),r,r,col,6,STEEL,false))
    }
    for(const [a,b] of segments(d.back))for(const h of [1.826,3.941])inner(a,b,h,.033,fence)
    for(const [a,b] of segments(d.line))inner(a,b,east?1.657:1.836,.048,east?0xdab54a:0xa4a89e)
    for(const [x,z,a] of d.stands)bleachers(site,[x,z],a)
    for(const q of d.dugouts)clubBench(site,net,q,east)
    for(const q of d.lights){
      if(poles.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<1.55))continue
      poles.push(q)
      floodlights(site,q,midpoint(d.skin),east?17.64:15.18,3)
    }
    const a=d.back[1],b=d.back[2],p=midpoint([a,b])
    const yaw=Math.atan2(p[0]-d.home[0],p[1]-d.home[1])
    fixture(site,p,yaw,m=>{
      m.box(0,2.644,.073,.853,.792,.052,0x354852,STEEL)
      site.gfx.poster.sign(m,String(index+1),0,2.657,.108,.718,.605,0,0x354852,cream)
    })
    diamondPaint(site,d,east)
  }
}
