import {half,pi,ivory,ink,silver} from './furniture.ts'
import {boxRing,clamp,local,type Pt} from './geo.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import {Batch,GLASS,LIGHT,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,TILE,WOOD,type V} from './mesh.ts'
import {apron,forecourt,inside,libraryLevel,lobby,pitch,podium,porterGrade,porterOrigin,porterPoint,porterYaw,rampBend,rampEnd,rampGrade,rampRadius,rampStart,rampZ,rise,sill,stairBottom,steps,tower,tread} from './porter-plan.ts'
import type {CampusProps} from './site.ts'

const pale=0xe0d5c3,clad=0xdad1c2,concrete=0xb4ac9e,bronze=0x4b3d37,frost=0xd6dbd8
const roof=libraryLevel[11],body=libraryLevel[3]-.195
const rows=[0,1,2,3]
const foot=forecourt-porterGrade

// The flare ends at the curtain wall. Only the four corner capitals
// wrap onto the adjoining facade.
function pier(m:Batch,x:number,z:number,near:boolean){
  const steps=near?12:5
  m.frame(x,0,z,0,()=>{
    for(let k=0;k<4;k++)m.frame(0,0,0,k*half,()=>{
      const point=(a:number,b:number,c:number):V=>{
        if(x> -inside+.1){
          if(k===1)a=Math.min(a,.334)
          if(k===2)c=Math.min(c,.334)
          if(k===3)a=Math.max(a,-.334)
        }
        return [a,b,c]
      }
      let w=.334,y=-.05
      for(let i=1;i<=steps;i++){
        const t=half*i/steps,v=.334+(pitch*.5-.334)*(1-Math.cos(t)),h=body*Math.sin(t)
        m.quad(point(-w,y,w),point(w,y,w),point(v,h,v),point(-v,h,v),clad,PLASTER,[-w,y,v,h],undefined,.956,.965)
        w=v;y=h
      }
    })
  })
}
function stacks(m:Batch,g:Batch,start:number,end:number,depth:number,count:number,near:boolean){
  const side=depth*2,unit=side/count,panel=unit*.716
  for(let j=0;j<count;j++){
    const x=unit*(-count*.5+j+.5)
    for(let f=start;f<end;f++){
      const y=libraryLevel[f],h=libraryLevel[f+1]-y,a=f===3?.269:.964,b=f===3?h-.276:h-.887
      if(!near){
        m.face(x,y+h*.5,depth,unit+.003,h+.003,pale,STONE)
        m.face(x,y+(a+b)*.5,depth+.016,unit-panel,b-a,0x364952,GLASS,0,[.19,.15,.687,2.731])
        continue
      }
      const T=depth+.014
      for(const side of [-1,1]){
        const dx=side*(unit*.5-panel*.25)
        m.box(x+dx,y+h*.5,T,panel*.5-.008,h-.014,.339,clad,STONE)
        m.box(x+side*(unit-panel)*.5,y+(a+b)*.5,T-.14,.042,b-a,.124,bronze,STEEL)
      }
      for(const [base,top] of [[0,a],[b,h]]){
        const height=top-base
        m.box(x,y+(base+top)*.5,T-.162,unit-panel+.094,height-.008,.246,concrete,STONE)
      }
      m.box(x,y+a+.036,T-.061,unit-panel+.051,.071,.274,0x938b7b,STEEL)
      m.box(x,y+b-.042,T-.075,unit-panel+.021,.088,.138,0x59534c,STEEL)
      if(f===4||f===5){
        m.face(x,y+(a+b)*.5,T-.12,unit-panel,b-a,0x4b545c,GLASS,0,[.19,.15,.687,2.731])
      }else{
        g.face(x,y+(a+b)*.5,T-.11,unit-panel,b-a,0x83a5b0)
      }
      if(f>3){
        m.box(x,y+h*.294,T-.112,unit-panel,.033,.074,silver,STEEL)
        m.box(x+unit*.272,y+h-.174,T+.187,.034,.037,.008,0x867c6b)
      }
    }
    if(near){
      const h=libraryLevel[end]-libraryLevel[start]
      m.box(x+.5*unit,libraryLevel[start]+h*.5,depth+.107,.018,h,.116,0x958b7b,STONE)
    }
  }
}
function curtain(m:Batch,g:Batch,side:number,near:boolean){
  const bay=pitch/2
  for(let i=-2;i<=2;i++){
    if(side===0&&i===0)continue
    const x=i*pitch,f=inside-.068
    if(!near){m.face(x,body*.5,f,pitch,body,0x475055,GLASS);continue}
    g.face(x,body*.5,f,pitch,body,0x76929a)
    for(let k=0;k<=6;k++)m.box(x+pitch*(k/6-.5),body*.5,f,.068,body,.151,0x989a98,STEEL)
    for(const y of [.148,.936,2.553,3.953]){
      m.box(x,y,f,pitch,.079,.143,0xa9aba7,STEEL)
    }
    m.box(x,.08,f,pitch,.16,.301,concrete,STONE)
  }
  if(side)return
  for(const s of [-1,1]){
    const d=inside-sill
    m.box(s*bay,body*.5,inside-d*.5,.157,body,d,clad,STONE)
    for(const [u,w] of [[.292,.584],[3.26,1.591]]){
      for(const y of [.451,1.783])g.face(u*s,y,sill,w,y<1?.784:1.794,0x6d868a)
      for(const y of [.071,.889,2.697])m.box(u*s,y,sill,w,.087,.143,frost,STEEL)
      m.box((u+w/2)*s,1.391,sill,.076,2.771,.135,frost,STEEL)
    }
    m.box(3.309*s,1.421,sill,.063,2.642,.12,frost,STEEL)
  }
  m.box(0,1.367,sill,.091,2.752,.168,frost,STEEL)
  m.box(0,2.766,sill,pitch,.191,.146,frost,STEEL)
  g.face(0,3.458,sill,pitch,1.252,0x82909a)
  for(const s of [-3,-2,-1,0,1,2,3])m.box(s*1.037,3.466,sill,.064,1.277,.13,frost,STEEL)
  m.box(0,body-.037,(sill+inside)/2,pitch,.123,inside-sill,0xcbc4b9,PLASTER)
}

function rail(m:Batch,a:V,b:V,open=false){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
  const len=Math.hypot(x,z),count=Math.ceil(len/1.666)
  const p=(t:number,h:number):V=>[a[0]+x*t,a[1]+y*t+h,a[2]+z*t]
  for(let j=0;j<=count;j++)m.tube(p(j/count,-.025),p(j/count,.978),.029,.029,silver,7,STEEL)
  if(!open){
    for(let j=1;j<len/.138;j++)m.tube(p(j*.138/len,.174),p(j*.138/len,.963),.012,.012,0x86898a,5,STEEL)
    for(const h of [.168,.945])m.tube(p(0,h),p(1,h),.023,.023,silver,6,STEEL)
  }
  m.tube(p(0,1.023),p(1,1.023),.044,.044,0xc6cacb,9,STEEL)
}

function approach(m:Batch,near:boolean){
  const half=4.214
  for(const j of rows)m.frame(0,0,0,j*Math.PI/2,()=>{
    m.box(0,-2.438,podium-.115,podium*2,4.865,.23,0x918d82,STONE)
  })
  m.box(0,(foot-.366)*.5,(apron+podium)/2,half*2,-foot+.35,apron-podium+.041,concrete,STONE)
  m.slab(boxRing(0,0,podium*2,podium*2,0),.002,0xbdb5a7,TILE,[lobby])
  m.horizontal(0,.003,(apron+podium)/2,half*2,apron-podium+.072,0xbcb7ae,TILE)
  for(let i=0;i<steps;i++){
    const y=-i*rise,z=apron+tread*(i+.5)
    m.box(0,y-.158,z,half*2,.316,tread+.007,concrete,STONE)
    m.box(0,y+.002,z+tread*.5-.031,half*2,.008,.063,0xe8bb54,PAINT)
    m.box(0,y-.036,z+tread*.5,half*2,.071,.018,0xd8a546,PAINT)
  }
  for(const s of [-1,1]){
    const a=s*rampRadius
    for(const [x,z,u,v] of [[rampStart,rampZ+a,rampBend-a,rampZ+a],[rampBend-a,rampZ+a,rampBend-a,rampEnd]]){
      const p:V=[x,rampGrade(x,z)-porterGrade,z],q:V=[u,rampGrade(u,v)-porterGrade,v]
      if(near)rail(m,p,q)
    }

    if(near){
      for(const x of [2.624,4.151])rail(m,[s*x,.017,apron-.372],[s*x,foot+.061,stairBottom+.112],true)
      const end=s>0?rampZ-rampRadius:apron
      rail(m,[s*half,.004,podium],[s*half,.004,end])
      if(s>0)rail(m,[half,.004,rampZ+rampRadius],[half,.004,apron])
    }
  }
  const edge=(x:number,z:number):V=>[x,rampGrade(x,z)-porterGrade,z]
  const strip=(a:V,b:V,c:V,d:V)=>{
    m.quad(a,d,c,b,0xbeb7ad,STONE)
    for(const [p,q] of [[a,b],[c,d]])m.quad([p[0],foot-.125,p[2]],[q[0],foot-.125,q[2]],q,p,0x9a938a,STONE)
  }
  const l=rampBend-rampRadius,r=rampBend+rampRadius,f=rampZ-rampRadius,b=rampZ+rampRadius
  strip(edge(rampStart,f),edge(l,f),edge(l,b),edge(rampStart,b))
  strip(edge(l,f),edge(r,f),edge(r,b),edge(l,b))
  strip(edge(l,b),edge(r,b),edge(r,rampEnd),edge(l,rampEnd))
  if(!near)return
  for(const side of rows)m.frame(0,0,0,side*Math.PI/2,()=>{
    const sections=side===0?[[-podium,-half],[half,podium]]:[[-podium,podium]]
    for(const [from,to] of sections)rail(m,[from,0,podium],[to,0,podium])
    for(const j of [-2,-1,1,2]){
      const x=j*pitch
      m.box(x,.405,inside+.652,2.374,.104,.488,0x8b5541,WOOD)
      for(const s of [-1,1])m.box(x+s*.943,.191,inside+.652,.129,.389,.406,bronze,STEEL)
    }
  })
}

export function porterSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  m.frame(...[porterOrigin[0],l.b.base,porterOrigin[1],porterYaw] as const,()=>{
    g.frame(...[porterOrigin[0],l.b.base,porterOrigin[1],porterYaw] as const,()=>{
      approach(m,near)
      for(let j=0;j<4;j++)m.frame(0,0,0,j*half,()=>g.frame(0,0,0,j*half,()=>{
        curtain(m,g,j,near)
        for(let i=-2;i<=2;i++)pier(m,(i-.5)*pitch,inside,near)
        const side=podium*2
        m.box(0,body+.125,podium-pitch*.25,side,.25,pitch*.5,concrete,STONE)
        stacks(m,g,3,4,podium,36,near)
        stacks(m,g,5,11,tower,24,near)
        const band=libraryLevel[4]
        m.box(0,band+.382,podium,side+.466,.865,.536,bronze,SLATS)
        m.box(0,band-.062,podium,side+.481,.116,.56,0x837560,STEEL)
        m.box(0,libraryLevel[5]-.07,tower,tower*2+.443,.21,.43,0x8a8173,STONE)
        m.box(0,roof+.188,tower,tower*2+.42,.496,.316,concrete,STONE)
        if(near){
          for(let i=0;i<24;i++)m.post((i-11.5)*tower/12,roof+.383,tower-.158,.477,.018,silver,5)
          m.box(0,roof+.835,tower-.158,tower*2,.032,.029,silver,STEEL)
          for(let i=-2;i<=2;i++)m.box(i*pitch,body-.123,inside+2.24,1.22,.028,.111,0xfff3c6,LIGHT)
        }
      }))
    })
    m.box(0,libraryLevel[4]+.047,0,podium*2,.212,podium*2,0x423e38,ROOF)
    m.box(0,9.942,0,25.487,3.722,25.487,0x344045,GLASS)
    m.box(0,libraryLevel[5]-.156,0,tower*2,.252,tower*2,0x5c5c54,ROOF)
    m.box(0,roof-.064,0,tower*2,.117,tower*2,0x52473b,ROOF)
    m.box(0,roof+2.017,0,15.783,4.118,15.699,0x5b5147,SLATS)
    for(const k of rows)m.frame(0,0,0,k*half,()=>{
      m.quad([-10,roof,10],[10,roof,10],[7.92,roof+4.092,7.92],[-7.92,roof+4.092,7.92],0x50514d,SLATS)
      m.box(0,roof+4.234,7.865,15.885,.308,.192,concrete,STONE)
    })
    m.post(-1.73,roof+4.091,-.395,7.64,.07,silver,8,.033)
    if(!near)return
    gfx.poster.sign(m,'Dana Porter Library',0,3.078,sill+.098,2.382,.302,0,0x353635,ivory)
    m.box(0,3.074,sill+.047,2.413,.341,.067,ink)
  })
}
export function porterSite(site:CampusProps){
  const {outdoor}=site.physics
  const line=(x:number,z:number,u:number,v:number,r=.062)=>outdoor.line(porterPoint(x,z),porterPoint(u,v),r,forecourt-.31,porterGrade+1.033,true)
  for(let j=0;j<4;j++){
    const a=j*half
    const p=(x:number,z:number)=>local(0,0,a,x,z)
    const edge=(x:number,z:number,u:number,v:number)=>line(...p(x,z),...p(u,v))
    for(const i of [-2,-1,1,2]){
      const x=i*pitch
      const [X,Z]=porterPoint(...p(x,inside+.687))
      site.seat(X,porterGrade+.019,Z,porterYaw+a)
      edge(x-1.126,inside+.668,x+1.126,inside+.668)
    }
    if(j)edge(-podium,podium,podium,podium)
    else for(const s of [-1,1])edge(s*4.214,podium,s*podium,podium)
  }
  for(const s of [-1,1]){
    for(const x of [s*2.624,s*4.151])line(x,apron-.377,x,stairBottom+.066)
    line(s*4.213,podium,s*4.213,s>0?rampZ-rampRadius:apron)
    const a=s*rampRadius
    line(rampStart,rampZ+a,rampBend-a,rampZ+a)
    line(rampBend-a,rampZ+a,rampBend-a,rampEnd)
  }
}
