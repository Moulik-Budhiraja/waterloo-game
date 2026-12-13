import {lerp,random,type Pt} from './geo.ts'
import {Batch,SOIL,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {beach,coveAt,coves,fountain,plazaYaw,quay,sandRamps,sandStairs,sandY} from './park-lake-plan.ts'
import type {CampusProps} from './site.ts'

export const parasols:Pt[]=[[-42.56,19.89],[-37.66,23.16],[-32.97,27.03],[-26.89,28.76],[-22.72,32.17],
  [-17.29,33.07],[-11.69,34.62],[12.33,33.69],[17.2,31.94],[24.04,29.93],[34.68,27.56],[41.81,27.47]]

function shade(site:CampusProps,m:Batch,u:number,v:number){
  m.frame(u,beach,v,0,()=>{
    m.post(0,-.081,0,.206,.141,0x6a6764,10)
    m.post(0,0,0,2.441,.044,0xb1b8b8,9,.037,STEEL)
    const canopy=(a:number,r:number,y:number):V=>[r*Math.cos(a),y,r*Math.sin(a)]
    const n=10
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,c=(a+b)*.5
      const p=canopy(a,1.112,2.064),q=canopy(c,1.051,1.986),r=canopy(b,1.112,2.064)
      const top:V=[0,2.544,0]
      const tint=i%2?0x5583b3:0x6599c4
      m.tri(top,q,p,tint)
      m.tri(top,r,q,tint)
      m.tri(p,q,top,0x376092)
      m.tri(q,r,top,0x355889)
      m.tube([0,2.496,0],p,.016,.014,0xc2cccf,5,STEEL,false)
      m.tube([0,2.12,0],canopy(a,.561,2.281),.012,.014,0xd0d6d9,5,STEEL,false)
      m.tube(p,q,.013,.013,0x8babc4,4,STEEL,false)
      m.tube(q,r,.013,.013,0x89aaca,4,STEEL,false)
    }
    m.post(0,2.532,0,.089,.056,0xe9e9e3,7,.036)
  })
  site.physics.outdoor.circle(...fountain(u,v),.044,beach-.133,2.696)
}

function upperLip(site:CampusProps,m:Batch,u:number,a:number,wa:number,wb:number){
  // Bridge the last few centimetres of grade between the retaining
  // wall and the sloped path raster. Stone has one top and seaward face.
  const at=(u:number,v:number):V=>[u,quay+.012,v]
  m.quad(at(u,wa),at(a,wb),at(a,wb-3.821),at(u,wa-3.821),0xc5bbaa,STONE)
  const mid=(u+a)*.5,ramp=sandRamps.some(r=>Math.abs(mid-r)<1.641),stair=sandStairs.some(t=>Math.abs(mid-t)<1.29)
  if(!ramp&&!stair){
    const x:V=[u,beach-.049,wa],z:V=[a,beach-.049,wb]
    m.quad(x,z,at(a,wb),at(u,wa),0xb1a590,STONE)
    m.tube(at(u,wa),at(a,wb),.048,.048,0x948d7c,4,STONE,false)
    // A low step can be crossed down to the beach. From the beach,
    // return using one of the four stairs or the ramp between them.
    site.physics.outdoor.line(fountain(u,wa),fountain(a,wb),.052,beach-.16,quay+.051,false)
    return
  }
  if(stair){
    for(let i=0;i<4;i++){
      const x=i*.331,t=x+.331,y=quay+.013-.14*(i+1)
      m.quad([u,y,wa+t],[a,y,wb+t],[a,y,wb+x],[u,y,wa+x],0xbfb3a3,STONE)
      m.quad([u,y,wa+x],[a,y,wb+x],[a,y+.14,wb+x],[u,y+.14,wa+x],0xa59887,STONE)
    }
  }else{
    const f=(x:number,s:number,t:number):V=>[x,(sandY(x,s+t)??beach)+.018,s+t]
    for(let j=0;j<8;j++)m.quad(f(u,wa,(j+1)*.389),f(a,wb,(j+1)*.389),f(a,wb,j*.389),f(u,wa,j*.389),0xc5bfb2,STONE)
  }
}

export function northBeach(site:CampusProps){
  const m=new Batch(),rnd=random(175252)
  m.frame(1067.435,0,358.537,plazaYaw,()=>{
    for(const strip of coves){
      const pts=strip.map(([u])=>u)
      for(const x of sandStairs.concat(sandRamps))for(const s of [-1,1]){
        const u=x+s*(sandRamps.includes(x)?1.641:1.29)
        if(coveAt(u)&&Math.sign(u)===Math.sign(pts[0]))pts.push(u)
      }
      pts.sort((a,b)=>a-b)
      for(let i=1;i<pts.length;i++){
        const u=pts[i-1],v=pts[i]
        const {wall:a,edge:b}=coveAt(u)!,{wall:c,edge:d}=coveAt(v)!
        m.quad([u,beach+.009,b],[v,beach+.009,d],[v,beach+.009,c],[u,beach+.009,a],0xe2cea4,SOIL)
        upperLip(site,m,u,v,a,c)
        const pieces=Math.ceil(Math.hypot(v-u,d-b)/1.24)
        for(let j=0;j<pieces;j++){
          const t=(j+.5)/pieces,x=lerp(u,v,t),z=lerp(b,d,t)
          const l=Math.hypot(v-u,d-b)/pieces
          const theta=Math.atan2(b-d,v-u)
          m.box(x,beach-.838,z+.223,l+.112,1.326,.993,tint(0x827365,.87+rnd()*.19),STONE,theta)
          m.box(x,beach-.177+rnd()*.113,z+.129,l+.119,.432,.928+rnd()*.196,tint(0xb2a693,.854+rnd()*.31),STONE,theta+(rnd()-.5)*.121)
        }
      }
    }
    for(const [u,v] of parasols)shade(site,m,u,v)
    for(let i=0;i<24;i++){
      const t=(i+.5)*Math.PI/24
      m.box(.16+7.394*Math.cos(t),quay-.804,37.75+7.394*Math.sin(t),1.027,1.127,.979,tint(0x968878,.881+rnd()*.218),STONE,-t+1.571)
      m.box(.16+7.265*Math.cos(t),quay-.199,37.75+7.265*Math.sin(t),.969,.419,.837,tint(0xb6a78f,.87+rnd()*.248),STONE,-t+1.571)
    }
    for(const [u,v] of [[-23.18,29.08],[-12.64,30.524],[15.09,29.91],[27.63,27.31],[39.313,25.74]]){
      m.box(u,quay+.039,v-.23,1.658,.085,.4,0x9a7354,WOOD)
      for(const s of [-.398,.398]){
        const [x,z]=fountain(u+s,v+.142)
        site.seat(x,beach+.163,z,plazaYaw)
      }
    }
  })
  const obj=m.mesh(site.gfx.walls)
  obj.name='Silver Lake beach'
  site.group.add(obj)
}
