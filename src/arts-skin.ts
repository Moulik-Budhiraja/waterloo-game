import type {Ground} from './height.ts'
import {alOrigin,alYaw,west,northDepth,northHalf,northFlat,northSurface} from './arts-plan.ts'
import {pi,ink,ivory,silver} from './furniture.ts'
import type {Graphics} from './graphics.ts'
import {strips,type Layout} from './layout.ts'
import {Batch,GLASS,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,WOOD,type V} from './mesh.ts'

const bronze=0x42362e,pale=0xe4d8c1,zinc=0x756e66,warm=0xeadfcb
export function marker(m:Batch,gfx:Graphics,ref:string,title:string,x:number,y:number,z:number,a=0){
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,.733,1.481,.097,0x222428,STEEL)
    gfx.poster.sign(m,ref,0,.103,.051,.617,.39,0,0x222428,0xfbdc65)
    gfx.poster.sign(m,title,0,-.223,.051,.685,.088,0,0x222428,ivory)
    for(let i=0;i<4;i++){
      const u=-.353+i*.178,v=.433+i*.038
      m.quad([u,v,.052],[u+.178,v+.038,.052],[u+.178,v+.197,.052],[u,v+.159,.052],[0xfff5bd,0xffea7b,0xfeda43,0xffc331][i])
    }
  })
}
export function artsSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const H=l.b.h,grade=l.b.base
  for(const [i,e] of l.edges.entries()){
    m.frame(e.x,grade,e.z,e.yaw,()=>{
      const w=e.length,d=e.door
      let offset=0
      const slab=(u:number,y:number,v:number,t:number,c=pale,kind=STONE,depth=.22,z=0)=>{
        if(v-u<.008)return
        if(near)m.box((u+v)/2,(t+y)/2,z+offset,v-u,t-y,depth,c,kind)
        else m.face((u+v)/2,(t+y)/2,z+offset+depth/2,v-u,t-y,c,kind)
      }
      const band=(u:number,v:number,y:number,t:number,z=.051)=>{
        if(near){
          slab(u,y,v,t,bronze,STEEL,.185,z)
          const n=Math.ceil((v-u)/.314)
          for(let j=0;j<=n;j++){
            const x=u+(v-u)*j/n
            m.box(x,(y+t)*.5,z+.113+offset,.066,t-y,.091,0x63554a,STEEL)
            m.box(x+.027,(y+t)*.5,z+.163+offset,.013,t-y,.012,0x857568,STEEL)
          }
        }else slab(u,y,v,t,bronze,SLATS,.164,z)
        slab(u,y-.023,v,y+.052,0x998771,STEEL,.291,z)
        slab(u,t-.059,v,t+.013,0x82715f,STEEL,.291,z)
      }
      const glazing=(from:number,to:number,y:number,t:number,pitch:number,bar=true)=>{
        const X=(to+from)/2,Y=(t+y)/2
        if(near){
          g.face(...m.world(X,Y,offset-.019),to-from,t-y,0x969690,44,e.yaw)
          const n=Math.ceil((to-from)/pitch)
          for(let j=0;j<=n;j++)m.box(from+(to-from)*j/n,Y,offset,.064,t-y,.168,0xdcd7cb,STEEL)
          if(bar)m.box(X,y+1.036,offset+.006,to-from,.141,.162,0xdfd9cd,STEEL)
          for(const v of [y,t])m.box(X,v,offset,to-from,.097,.197,silver,STEEL)
        }else m.face(X,Y,offset+.036,to-from,t-y,0x657778,GLASS)
      }
      const base=i>=8&&i<=14?west:0
      slab(-w/2-.061,-1.55,w/2+.061,base+.008,0x969084,STONE,.245)
      if(d){
        for(const [a,b] of strips(e))glazing(a-w/2,b-w/2,base,base+2.77,1.349)
        band(-w/2-.062,w/2+.062,base+2.744,3.216,.196)
        if(near){
          m.box(0,base+2.78,.421,w,.119,.97,0xbda990,STEEL)
          for(let j=-1;j<=1;j++)m.box(w*.337*j,base+2.695,.583,.392,.064,.131,0xffecc5,LIGHT)
          if(i!==4)m.box(0,base-.015,.639,d.w+1.427,.146,1.375,0xc0b9ae,STONE)
          for(let j=-1;j<=1;j+=2)m.box(j*d.w*.245,base+2.61,.143,d.w*.478,.188,.051,0xa8adb0,STEEL)
          if(i!==11)marker(m,gfx,'AL','Arts Lecture Hall',-w/2+.445,1.562,.129)
        }
      }else{
        const deep=i===8||i===9||i===13||i===14
        slab(-w/2-.016,base,w/2+.016,3.296,deep?0xd2c4a5:pale)
        if(w>3.5){
          const n=Math.ceil(w/1.522)
          if(near)for(let j=1;j<n;j++)m.box((j/n-.5)*w,(base+3.324)/2,.116,.021,3.324-base,.019,0x9a907e)
          if(deep)band(-w/2,w/2,2.424,3.305,.132)
        }
      }
      // Upper classrooms in the west range have narrow recessed lights
      // between cream precast panels. The large theatres are windowless.
      if(i===11)offset=1.52
      const windows=w>5&&(i>=8&&i<=14||i===4||i===18)
      if(windows){
        const count=Math.max(3,Math.round(w/1.56)),unit=w/count
        for(let j=0;j<count;j++){
          const u=(j/count-.5)*w,v=u+unit,s=.374
          slab(u,3.214,v-s,5.866)
          glazing(v-s,v,3.214,5.866,.49,false)
          if(near)slab(v-s-.024,3.19,v-s+.047,5.834,bronze,STEEL,.222,.035)
        }
      }else{
        slab(-w/2-.019,3.218,w/2+.019,5.866)
        if(w>5&&near)for(let j=1,n=Math.ceil(w/1.554);j<n;j++)m.box((j/n-.5)*w,4.542,.119,.024,2.646,.011,0x94866e)
      }
      band(-w/2-.051,w/2+.051,5.794,H,.114)
      if(near){
        slab(-w/2-.006,H-.073,w/2+.006,H+.014,0xb2a694,STEEL,.344,.068)
        if(!d)m.face(0,2.428,-.124,w,6.44,warm,PLASTER,pi)
      }
    })
  }
  m.slab(l.b.p,grade+H-.085,0x797773,ROOF)
  m.frame(alOrigin[0],grade,alOrigin[1],alYaw,()=>{
    m.box(.179,H-.139,20.834,13.088,.126,1.688,0x797773,ROOF)
    for(const s of [-1,1]){
      m.box(.182+s*18.489,3.228,2.467,2.314,.239,6.645,0xb7afa1,STONE)
      m.box(.182+s*19.406,4.643,2.293,.277,2.888,6.552,pale,STONE)
      m.box(.182+s*18.484,6.361,2.293,2.314,.154,6.665,0x887963,ROOF)
      m.box(.182+s*19.436,6.125,2.293,.355,.671,6.562,bronze,SLATS)
      for(const z of [-.842,5.533])m.box(.182+s*18.387,4.707,z,2.114,2.772,.189,pale,STONE)
    }
    if(near){
      marker(m,gfx,'AL','Arts Lecture Hall',-7.279,.596,21.738)
      for(const s of [-1,1]){
        m.box(.175+s*6.473,1.544,20.784,.339,5.136,1.613,pale,STONE)
        m.box(.175+s*4.07,-.879,20.815,4.446,.118,1.486,0xb2aca1,STONE)
      }
      m.box(3.998,-.363,20.728,2.887,.123,.567,0x9c6142,WOOD)
      for(const x of [2.892,5.104])m.box(x,-.605,20.728,.214,.418,.473,0x878277,STONE)
      m.box(.176,2.704,20.919,14.51,1.154,1.706,bronze,STEEL)
      for(let j=-21;j<=21;j++)m.box(.176+j*.335,2.712,21.797,.07,1.15,.102,0x746454,STEEL)
      m.box(.176,2.116,21.707,14.61,.095,.292,0xac957e,STEEL)
      m.box(.176,3.326,21.716,14.692,.115,.363,zinc,STEEL)
    }
    for(const s of [-1,1]){
      const x=.162+s*14.462
      m.box(x,H+1.087,.948,6.861,2.376,10.11,bronze,SLATS)
      m.box(x,H+2.312,.948,6.997,.116,10.235,zinc,STEEL)
      if(near)for(let j=0;j<8;j++)for(const dir of [-1,1])m.box(x+3.475*dir,H+.268+j*.232,.948,.132,.097,9.501,0x827974,STEEL)
    }
  })
}

export function artsApron(m:Batch,l:Layout,terrain:Ground){
  const e=l.edges[4]
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>{
    const point=(s:number,d:number):V=>{
      const [x,,z]=m.world(s,0,d)
      return [s,northSurface(s,d,terrain.at(x,z))-l.b.base,d]
    }
    const across=[-northHalf,-2.88,-2.56,-northFlat,-1,0,1,northFlat,2.56,2.88,northHalf]
    const depths=[0,.24,.8,1.4,2,northDepth]
    for(let i=1;i<across.length;i++)for(let j=1;j<depths.length;j++){
      const a=across[i-1],b=across[i],c=depths[j-1],d=depths[j]
      m.quad(point(a,d),point(b,d),point(b,c),point(a,c),0xc0b9ae,STONE,[a,-d,b,-c])
    }
  })
}
