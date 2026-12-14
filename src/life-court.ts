import {STONE,STEEL,WOOD,LIGHT,type V} from './mesh.ts'
import {random,type Ring} from './geo.ts'
import {gridAngle,pacOrigin,pacPoint,pacSteps,redApron,redFloor,redLower,redReturn,redGrade,redPoint,lifeYaw,green} from './union-plan.ts'
import {lifeColumns} from './life-centre-plan.ts'
import type {CampusProps} from './site.ts'

const marble=0xc9c7be,sill=0xadaea9

export function courtSteps(site:CampusProps){
  const block=site.physics.outdoor
  for(const stair of pacSteps){
    const {x,z,yaw,platform,tread,count,ground,top,w,rails}=stair
    const end=platform+count*tread
    const corner=stair===redLower?1:stair===redReturn?-1:0
    const y=(v:number)=>redGrade(v,stair),at=(u:number,v:number)=>redPoint(u,v,stair)
    for(const s of [-1,1]){
      if(corner===s)continue
      const u=s*(w/2+.076)
      block.line(at(u,.03),at(u,end-.084),.086,ground-.214,top+.387,true)
    }
    for(const u of rails)block.line(at(u,platform-.352),at(u,end+.359),.034,ground-.264,top+1.082,false)
    site.add(x,z,m=>m.frame(x,0,z,yaw,()=>{
      // Close the cheeks all the way to grade. The outer steps down to
      // Ring Road have a broad open tread with retaining walls at the ends.
      m.box(0,top-.454,platform/2-.034,w,.907,platform+.068,marble,STONE)
      // Lay paving back to the sampled ground between the first riser
      // and the court. At Ring Road both sides of the stair are open.
      const apron=(v0:number)=>{
        const n=Math.ceil(w/.828)
        const tile=(i:number,j:number):V=>{
          const v=v0+redApron*j/4
          const cut=corner&&v0>0?v:0
          const u=(w-cut)*(i/n-.5)-cut*corner*.5
          const [x,z]=at(u,v)
          const h=site.plan.terrain
          return [u,(redFloor(x,z,h)??h.at(x,z))+.011,v]
        }
        for(let i=0;i<n;i++)for(let j=0;j<4;j++)
          m.quad(tile(i,j+1),tile(i+1,j+1),tile(i+1,j),tile(i,j),marble,STONE)
      }
      if(corner)apron(-redApron)
      apron(end)
      for(let j=0;j<count;j++){
        const v=platform+(j+.5)*tread,h=y(v)
        const cut=corner?v-corner*tread*.5:0
        const x=-corner*cut*.5,span=w-cut
        m.box(x,h-.442,v,span,.886,tread+.014,marble,STONE)
        m.box(x,h-.015,v+tread*.5,span,.037,.042,corner?sill:0xdba946,STEEL)
        if(j%2===0)for(let u=x-span*.5+1.006;u<x+span*.5;u+=1.965)m.box(u,h+.004,v,.014,.006,tread,0x777975)
      }
      for(const s of [-1,1]){
        if(corner===s)continue
        const u=s*(w*.5+.106)
        for(let j=0;j<count;j++){
          const v=platform+(j+.5)*tread,h=y(v)
          m.box(u,(h+ground)/2-.238,v,.212,h-ground+.961,tread+.023,0xb4b2a6,STONE)
        }
        if(platform>.2)m.box(u,top-.131,platform/2,.225,.766,platform,marble,STONE)
        m.tube([u,top+.25,platform],[u,ground+.25,end+.013],.157,.157,sill,4,STONE)
      }
      for(const u of rails){
        for(let j=0;j<=4;j++)m.post(u,y(platform+j*tread*3)-.136,platform+j*tread*3,1.131,.026,sill,8,.026,STEEL)
        for(const h of [.712,1.008]){
          m.tube([u,top+h,platform],[u,ground+h,end],.033,.033,sill,8,STEEL)
          for(const d of [-1,1]){
            const z=d<0?platform:end
            m.tube([u,y(z)+h,z],[u,y(z)+h,z+.431*d],.033,.033,sill,8,STEEL)
            if(h===1.008)m.post(u,y(z)+.709,z+.431*d,.317,.031,sill,7,.033,STEEL)
          }
        }
      }
    }))
  }
  const [x,z]=pacOrigin
  // Low stone coping around the L-shaped planting bed between the flights.
  const bed:Ring=[[-54.287,23.903],[-56.668,23.903],[-60.139,27.014],[-60.139,36.821],[-48.871,36.821],[-46.823,34.826],[-46.823,31.156],[-54.287,31.156]]
  const inner:Ring=[[-54.371,24.098],[-55.409,24.098],[-55.613,27.118],[-55.613,32.354],[-48.783,32.354],[-46.991,31.854],[-46.991,31.299],[-54.371,31.299]]
  for(let i=0;i<6;i++)block.line(pacPoint(...bed[i]),pacPoint(...bed[i+1]),.099,3.021,5.003,false)
  site.add(...pacPoint(-56.461,32.46),m=>m.frame(x,0,z,gridAngle,()=>{
    const rnd=random(64125),greens=[0x54723c,0x73873d,0x677f3d,0x506929,0x405c2a]
    const edge=(p:Ring,i:number,y:number):V=>[p[i][0],y,p[i][1]]
    for(let i=0;i<bed.length;i++){
      const j=(i+1)%bed.length
      const a=edge(bed,i,3.449),b=edge(bed,j,3.449)
      const c=edge(inner,j,4.914),d=edge(inner,i,4.914)
      m.quad(a,b,c,d,0x5d7832)
      m.quad(d,c,b,a,0x5d7832)
      if(i<6){
        // A continuous bank of low groundcover reaches the coping.
        const span=Math.hypot(a[0]-b[0],a[2]-b[2])
        for(let k=0;k<span*13;k++){
          const u=rnd(),v=.03+rnd()*.96
          const at=(j:number)=>(1-u)*((1-v)*a[j]+v*d[j])+u*((1-v)*b[j]+v*c[j])
          const x=at(0),y=at(1)+.033,z=at(2),r=.093+rnd()*.149
          const color=greens[Math.floor(rnd()*greens.length)]
          m.tri([x-r,y,z],[x+.03,y+r,z+r],[x+r,y,z],color)
          m.tri([x-r,y,z],[x+r,y,z],[x,y+r,z-r],color)
        }
      }
      if(i>5)continue
      m.quad([a[0],2.706,a[2]],[b[0],2.706,b[2]],b,a,0xb8b5ac,STONE)
      m.tube(a,b,.106,.106,sill,4,STONE)
    }
    m.slab(inner,4.914,0x608145)
    // A fan of climbing ivy wraps the south corner just under the coping.
    for(let j=0;j<31;j++){
      const a=(j-14)*.172,h=2.956+.541*rnd()-.239*a
      let u=a*.563
      for(let k=0;k* .187<h;k++){
        u+=(a-u)*.11+(rnd()-.5)*.143
        const x=-54.569+Math.max(0,u),z=31.373+Math.min(0,u),w=.17+rnd()*.148
        const y=4.961+k*.187,angle=u<0?-Math.PI/2:0
        const color=greens[2+Math.floor(rnd()*3)]
        m.face(x-rnd()*.092,y,z+rnd()*.083,w,.33,color,0,angle)
        if(k%2)m.face(x-.079,y+.101,z+.093,.143,.156,0x758645,0,angle+.448)
      }
    }
    m.box(-59.863,4.782,42.364,.964,3.491,.972,0xb8b3a3,STONE)
    for(const dir of [-1,1]){
      m.box(-59.863,4.492,42.364+.493*dir,.716,1.493,.031,0x413827,STEEL)
      m.box(-59.863+.489*dir,4.492,42.364,.031,1.493,.716,0x413827,STEEL)
    }
    m.box(-59.863,6.506,42.364,1.077,.097,1.062,marble,STONE)
  }))
  block.box(...pacPoint(-59.863,42.364),.978,.984,gridAngle,3.011,3.513)
  const post=pacPoint(-67.969,16.451),h=site.plan.terrain.at(...post)
  site.add(...post,m=>m.frame(post[0],h,post[1],gridAngle,()=>{
    m.post(0,-.067,0,6.403,.058,0x43484a,9,.05,STEEL)
    m.post(0,6.271,0,.203,.157,0xb0b0ab,9,.341,STEEL)
    m.post(0,6.461,0,.176,.336,0xfff0d8,10,.345,LIGHT)
    m.post(0,6.628,0,.092,.449,0x535958,10,.086,STEEL)
  }))
  block.circle(...post,.087,h-.092,6.817,true)
  site.gfx.air?.add(post[0],h+6.551,post[1],12.6,.97,true)
  // Projecting western end of the small-gym brick wall.
  block.line(pacPoint(-58.736,-22.638),pacPoint(-58.736,14.558),.109,1.055,9.929)
  for(const v of [-22.638,14.558])block.line(pacPoint(-58.736,v),pacPoint(-54.766,v),.107,1.055,9.914)
  // The fins project beyond the wall into the walkway. Keep the avatar
  // and follow camera outside the same rectangular footprint as the skin.
  for(const v of lifeColumns){
    const d=v>33.9&&v<43?1.178:1.496
    const p=green(.75-d/2,v)
    block.box(...p,d,.404,lifeYaw,2.419,6.756)
  }
}

// The timber screen separates the dining patio from the level path to
// the library. The two long benches face MC across the lawn.
export function marketCourt(site:CampusProps){
  const block=site.physics.outdoor,half=Math.PI/2
  const ground=(u:number,v:number)=>site.plan.terrain.at(...green(u,v))
  const ink=0x34393c,wood=0x9d7751,concrete=0xc9c6be
  for(let j=0;j<14;j++){
    const v=79.571+j*1.991
    const [x,z]=green(-7.961,v),y=ground(-7.486,v)
    site.add(x,z,m=>m.frame(x,y,z,lifeYaw,()=>{
      m.box(0,-.647,0,.303,1.498,2.021,concrete,STONE)
      m.box(0,.081,0,.329,.144,2.047,0xa3a19a,STONE)
      m.box(0,.729,-.994,.125,1.284,.137,wood,WOOD)
      for(const h of [.364,1.123])m.box(-.022,h,0,.069,.079,2.055,wood,WOOD)
      for(let i=0;i<11;i++)m.box(.049,.701,(i-5)*.18,.063,1.199,.145,i%3?wood:0x8a6448,WOOD)
    }))
    block.box(x,z,.239,2.001,lifeYaw,y-1.317,2.656)
  }
  for(const v of [87.47,95.363]){
    const [x,z]=green(-2.107,v),a=lifeYaw+half,y=ground(-2.107,v)
    site.add(x,z,m=>m.frame(x,y,z,a,()=>{
      for(const s of [-1,1])for(const k of [-1,1]){
        m.box(s*1.121+k*.84,.182,0,.128,.593,.549,concrete,STONE)
        m.box(s*1.121+k*.84,.666,-.222,.126,.583,.139,concrete,STONE)
      }
      for(const side of [-1,1])for(let j=0;j<4;j++){
        m.box(side*1.121,.481,(j-1.5)*.133,2.163,.084,.124,wood,WOOD)
        if(j<3)m.box(side*1.121,.637+j*.123,-.196,2.163,.113,.06,wood,WOOD)
      }
    }))
    block.box(x,z,4.32,.499,a,y-.18,1.052,false)
    for(const u of [-1.665,-.57,.57,1.665])site.seat(x+u*Math.cos(a),y+.045,z-u*Math.sin(a),a)
  }
  for(const [u,v] of [[-.171,73.805],[4.193,33.004],[4.115,-23.125],[4.12,-41.331]]){
    const [x,z]=green(u,v),y=ground(u,v)
    site.add(x,z,m=>{
      m.post(x,y-.115,z,1.391,.109,concrete,10,.108,STEEL)
      m.post(x,y+1.107,z,.163,.112,0xf1eee1,10,.112)
      m.post(x,y+1.265,z,.023,.114,ink,10,.114,STEEL)
    })
    block.circle(x,z,.11,y,1.321,false)
    site.gfx.air?.add(x,y+1.16,z,4.79,.43,true)
  }
  // Twin wheeled recycling carts in the recess behind the projecting fin.
  for(const u of [-.49,.067]){
    const [x,z]=green(u,70.925),y=ground(u,70.925)
    site.add(x,z,m=>m.frame(x,y,z,lifeYaw,()=>{
      m.box(0,.514,0,.513,.886,.592,0x2f5855)
      m.box(0,.958,0,.557,.093,.632,0x344948)
      m.box(0,.972,.333,.216,.037,.071,ink)
      for(const s of [-1,1])m.tube([s*.179,.13,-.23],[s*.298,.13,-.23],.094,.094,ink,7)
    }))
    block.box(x,z,.546,.626,lifeYaw,y,1.03,false)
  }
}
