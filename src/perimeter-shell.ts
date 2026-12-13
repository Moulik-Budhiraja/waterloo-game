import {piBase,piOrigin,piYaw,piRise,X,Z,piRing,piUpper,pixel} from './perimeter-plan.ts'
import {random,lerp,segments,type Ring} from './geo.ts'
import {GLASS,ROOF,STONE,STEEL,SLATS,type V,type Batch} from './mesh.ts'
import {strips,type Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'

const zinc=0x343941,soffit=0x85888a,graphite=0x252b32,metal=0xadb3b4,ash=0xd3d5d4,opaque=0x60747d
const roof=17.204,base=piRise-.484

// The head and sill of each ribbon follow different chords. The southern
// corner folds out beyond the curtain wall, then returns over the loading bay.
// Traverse from the south corner towards the north face, looking east.
const profiles=[
  // station, outer plane, underside, three window bands, top
  [368,782,6.18, 7.066,7.066, 9.11,10.163, 11.231,13.58,14.547],
  [344,784,5.78, 6.796,6.796, 9.408,10.804, 11.29,13.518,14.762],
  [303,788,5.17, 6.412,6.412, 10.193,11.697, 12.057,14.602,15.619],
  [262,790,4.74, 6.216,6.216, 9.271,11.17, 12.739,14.351,16.62],
  [231,790,4.49, 6.136,6.136, 9.437,11.744, 12.699,15.14,17.19],
  [223,790,4.41, 6.116,6.116, 9.48,11.87, 12.67,15.29,17.18],
  [185,789,4.26, 5.88,6.491, 9.94,11.628, 13.12,14.92,17.18],
  [140,783,4.26, 5.62,6.926, 9.87,11.215, 13.173,14.506,17.19],
  [88,776,4.26, 5.64,7.137, 9.794,11.44, 13.053,14.792,17.19],
  [47,770,4.26, 5.81,7.123, 9.96,11.18, 13.209,14.62,17.19]
]
function folds(m:Batch,near:boolean){
  const shade=[0xbdc0c1,0x819697,0xc7c9c7,0x87978e,0xd1d2d2,0x859887,0xcdd0d2]
  function run(rows:number[][],south=false){
    const vertex=(k:number,r:number[],depth:number):V=>{
      let d=depth
      // Faceted metal is proud of the glass, deepest at the lookout.
      if(south||r[0]>258)d+=k===3||k===4?.634:k===2||k===5?.206:0
      return south?[X(r[1]),r[k+2],Z(r[0])+d]:[X(r[1])+d,r[k+2],Z(r[0])]
    }
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i]
      const width=Math.hypot(X(a[1])-X(b[1]),Z(a[0])-Z(b[0]))
      const blend=(f:number)=>a.map((p,j)=>lerp(p,b[j],f))
      for(let k=0;k<7;k++){
        const glass=k%2===1
        if(glass&&a[k+3]===a[k+2]&&b[k+3]===b[k+2])continue
        const d=glass?.035:.134
        const v=(r:number[],n:number,o=d)=>vertex(n,r,o)
        m.quad(v(a,k),v(b,k),v(b,k+1),v(a,k+1),shade[k],glass?GLASS:STEEL)
        if(!glass){
          m.quad(v(b,k),v(a,k),v(a,k,-.256),v(b,k,-.256),soffit,STEEL)
          m.quad(v(a,k+1),v(b,k+1),v(b,k+1,-.256),v(a,k+1,-.256),metal,STEEL)
        }
        const count=Math.ceil(width/(glass?1.31:1.07))
        if(near)for(let j=0;j<count;j++){
          const r=blend(j/count),t=blend((j+.018)/count)
          if(r[k+3]-r[k+2]<.024)continue
          m.quad(v(r,k,d+.011),v(t,k,d+.011),v(t,k+1,d+.011),v(r,k+1,d+.011),glass?graphite:0x8b9294)
          if(!glass&&r[k+3]-r[k+2]>.26){
            const n=blend((j+.1)/count),p=v(n,k,d+.018)
            p[1]+=.109
            if(south)p[2]+=.018
            else p[0]+=.018
            m.box(...p,.024,.025,.025,0x585d60)
          }
        }
      }
    }
  }
  run(profiles)
  run([[368,712,4.49,5.6,5.6,8.31,9.89,11.013,13.393,14.547],
    [368,752,5.35,6.4,6.4,8.83,10.021,11.095,13.505,14.547],profiles[0]],true)
  // The shadowed underside turns upward into the point at the south corner.
  for(let j=1;j<profiles.length;j++){
    const a=profiles[j-1],b=profiles[j]
    const p=(r:number[],width:number):V=>[X(r[1])-width,r[2],Z(r[0])]
    const high=(r:number[],inner=false):V=>[inner?X(712):X(r[1])+.064,r[9]-.112,Z(r[0])]
    const aw=X(a[1])-X(712),bw=X(b[1])-X(712)
    // At the Caroline entrance this wing crosses an internal return
    // stair. Only close the part cantilevered beyond the lower wall.
    const inside=a[0]>139&&b[0]<233
    if(!inside)m.quad(p(a,0),p(b,0),p(b,bw),p(a,aw),0x727678,SLATS)
    else if(b[0]>=155){
      const edge=(r:number[])=>p(r,Math.max(.01,X(r[1])-X(r[0]>194?783:774)))
      m.quad(p(a,0),p(b,0),edge(b),edge(a),0x727678,SLATS)
    }
    m.quad(p(a,aw),p(b,bw),high(b,true),high(a,true),soffit,STEEL)
    m.quad(high(a,true),high(b,true),high(b),high(a),0x85827b,ROOF)
  }
  // Long tapering punched openings on the lower band.
  const holes=[[245,280,6.213,6.485,1.29],[195,232,6.256,6.246,1.344]]
  for(const [a,b,y,h,H] of holes){
    m.quad([X(790)+.267,h,Z(b)],[X(790)+.267,y,Z(a)],[X(790)+.267,y+H,Z(a)],[X(790)+.267,h+.169,Z(b)],0x5a6d6c,GLASS)
    for(let k=1;k<4;k++)m.box(X(790)+.29,y+H*.5*(1-k/4),Z(lerp(a,b,k/4)),.044,H*(1-k/4),.039,zinc)
  }
}

// Saucier + Perrotte's south wall has three ranks of irregular openings
// in the dark zinc screen. Some reveal boxes project out of the wall.
function cassettes(m:Batch,w:number,low:number,near:boolean){
  const rnd=random(3141+Math.round(w*20))
  m.box(0,(roof+low)/2,-.024,w,roof-low,.304,zinc,STEEL)
  const n=Math.ceil(w/.736)
  if(near)for(let j=0;j<=n;j++)m.box(w*(j/n-.5),(roof+low)/2,.138,.014,roof-low,.022,0x555958)
  const rows=Math.max(1,Math.round((roof-low)/4))
  for(let k=0;k<rows;k++){
    const h=(roof-low)/rows
    for(let j=1;j<n;j++){
      const t=rnd(),r=rnd()
      if(t<.37)continue
      const wide=t>.887&&j<n-2,deep=t>.717
      const width=wide?1.16:r>.573?.413:.276,d=deep?.375:.089
      const height=(r>.78?.534:r>.307?1.57:2.254)*Math.min(1,h/3)
      const x=w*(j/n-.5)+(wide?.372:0),y=low+(k+.54)*h+Math.sin(j*5.917+k)*.556
      if(wide)j++
      m.box(x,y,.129+d*.5,width+.101,height+.099,d,deep?graphite:0x20222a)
      m.face(x,y,.131+d,width,height,rnd()<.211?0xb49e79:0x829399,GLASS)
      if(!near)continue
      m.box(x,y-height/2,.196+d,width+.115,.032,.159,metal,STEEL)
      for(const s of [-1,1])m.box(x+s*width*.5,y,.151+d,.044,height,.049,0x42484a,STEEL)
    }
  }
}

function zincWing(m:Batch,near:boolean){
  const z=Z(369)
  for(const [a,b,h] of [[50,290,4.514],[290,491,4.331],[491,644,4.438]]){
    m.frame((X(a)+X(b))/2,0,z,0,()=>cassettes(m,X(b)-X(a),h,near))
  }
  for(const [a,b,h] of [[173,249,base],[297,369,base]]){
    m.frame(X(47),0,(Z(a)+Z(b))/2,-Math.PI/2,()=>cassettes(m,Z(b)-Z(a),h,near))
  }
  {
    const a=X(44),b=X(440.97),w=b-a
    m.frame((a+b)*.5,0,Z(172),Math.PI,()=>{
      m.box(0,10.77,0,w,12.813,.243,zinc,STEEL)
      const pitch=w/Math.ceil(w/3.56)
      for(let j=-w/2+pitch*.5;j<w/2;j+=pitch){
        const d=.811+(1+Math.sin(j*2.361))*.166
        m.box(j,10.265,d/2,pitch-.213,11.793,d,0x343b41,STEEL)
        m.face(j,10.266,d+.006,pitch-.327,11.654,0x4d5459,STEEL)
        for(let k=0;k<3;k++)m.box(j,6.751+k*3.907,d+.072,.157,3.874,.144,0x2e3033,STEEL)
        m.box(j-pitch*.5,10.497,.131,.222,12.206,.347,0x697a7e,GLASS)
      }
      m.box(0,17.032,.735,w+.196,.421,1.962,graphite,STEEL)
    })
  }
  const frame=(x:number,z:number,w:number,yaw:number,h=base)=>{
    m.frame(x,0,z,yaw,()=>{
      m.box(0,(h+roof)*.5,0,w,roof-h,.265,0x63696b,SLATS)
      for(let i=0;i<3;i++){
        const n=Math.max(2,Math.round(w/2.983)),pitch=w/n
        for(let j=0;j<n;j++){
          const a=pitch*(j-(n-1)/2)
          m.face(a,h+2.065+i*3.986,.148,pitch-.096,2.183,0x5b6c74,GLASS)
        }
      }
    })
  }
  frame(X(644),(Z(368)+Z(239))/2,Z(368)-Z(239),Math.PI/2)
  for(let v=247;v<368;v+=20){
    const cap=17.107-.0218*(v-231)
    for(let y=6.582;y+1.06<cap;y+=3.697)m.face(X(711.89),y,Z(v),2.858,2.064,0x5b6c74,GLASS,-Math.PI/2)
  }
  frame((X(712)+X(644))*.5,Z(239),X(712)-X(644),0,9.506)
  // Roof garden walls, facing the green court rather than the street.
  for(const [v,a] of [[249,0],[297,Math.PI]])frame((X(285)+X(44))/2,Z(v),X(285)-X(44),a,piRise)
}

export const struts:[number,number,number][]=[
  [465,56,14],[508,56,14],[575,56,14],[623,56,14],[686,56,14],[743,56,14]
]
function north(m:Batch,near:boolean){
  const n=Z(47),s=Z(171)
  for(const [u,v,k] of struts)for(const d of [-k,k]){
    m.tube([X(u),.126,Z(v)],[X(u+d),4.527,Z(v)],.144,.169,graphite,9,STEEL)
  }
  const panels=(u:number,v:number,z:number,low:number,h:number)=>{
    const x=(X(u)+X(v))*.5,w=X(v)-X(u)
    m.frame(x,0,z,Math.PI,()=>{
      m.box(0,low+h*.5,-.16,w,h,.236,0x987d55,STEEL)
      const count=Math.round(w/1.295)
      for(let i=0;i<count;i++){
        const p=w/count,q=(i-(count-1)*.5)*p
        m.face(q,low+h*.5,0,p-.025,h-.092,i%7===0?0xc5a879:0xc6ad83,GLASS)
        if(near)m.box(q-p/2,low+h*.5,.001,.023,h,.054,graphite,STEEL)
      }
      for(let y=6.086;y<17;y+=3.931)if(y>low&&y<low+h){
        for(let j=-w/2+.9;j<w/2-1;j+=3.935){
          const l=Math.min(w/2-.19-j,2.427)
          m.box(j+l/2,y,.038,l,.396,.081,0x364348,GLASS)
          m.box(j+l/2,y-.218,.091,l+.096,.049,.164,ash)
        }
      }
      m.box(0,low+.057,.025,w,.146,.175,zinc)
    })
  }
  panels(442,560,n,4.37,12.801)
  panels(594,770,n,4.37,12.801)
  panels(560,594,n,13.37,3.8)
  m.box(X(577),9.381,Z(78),X(594)-X(560),8.137,.139,0x5d7176,GLASS)
  for(const u of [441,560,594]){
    const stop=u===441?s:Z(78),h=u===441?12.8:9.16
    m.box(X(u),4.379+h/2,(n+stop)/2,.265,h,stop-n,0x626869,STEEL)
  }
  m.box(X(606),17.13,n-.11,X(773)-X(439),.395,.475,zinc)
  m.box(X(441),10.545,(n+s)*.5,.372,13.069,s-n+.178,zinc,SLATS)
  // Light wells and vents over the two planted terraces.
  for(const [u,v] of [[528,92],[660,107]]){
    const w=u===528?5.664:7.69,d=u===528?10.715:9.398
    m.box(X(u),17.09,Z(v+17),w,.286,d,0x52676d,GLASS)
    if(near)for(let x=-w*.5;x<w*.5;x+=1.249)m.box(X(u)+x,17.27,Z(v+17),.091,.123,d,metal)
  }
}

function roofs(m:Batch){
  // The tapered eastern wing carries its own pitched roof, falling almost three metres.
  const main:Ring=[...piUpper.slice(0,3),[712,47],[712,307],...piUpper.slice(8)]
  m.slab(piRing(main),roof-.082,0x85827b,ROOF,[piRing([[310,251],[488,251],[488,307],[310,307]]),piRing([[451,341],[502,341],[502,368.95],[451,368.95]])])
  // Only the cantilevers have exposed soffits. Leave the double-height
  // bistro and the full-height glass-roofed atrium open underneath.
  for(const plate of [
    [[443,47],[770,47],[783,155],[721,155],[721,179],[644,179],[644,113],[443,113]],
    [[31,173],[290,173],[290,205],[31,205]],
    [[397,173],[443,173],[443,205],[397,205]]
  ] as Ring[])m.slab(piRing(plate),base-.032,soffit,STEEL,[],true)
  const lightwell=piRing([[272,217],[495,217],[495,326],[272,326]])
  const y=18.762
  m.slab(lightwell,y-.08,0x677c80,GLASS)
  for(const [a,b,len,yaw] of segments(lightwell,true)){
    m.box((a[0]+b[0])/2,17.816,(a[1]+b[1])/2,len,1.953,.108,0x778990,GLASS,yaw)
  }
  for(let j=0;j<=17;j++)m.box(X(272+223*j/17),y,Z(271.5),.248,.553,Z(326)-Z(217)+.27,ash,STEEL)
  for(let i=0;i<3;i++)m.box(X(587),17.733+i*.418,Z(195+.75*i),21.411,.411,3.326,metal,SLATS)
}


function lower(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  const h=piRise-.106
  for(const e of l.edges){
    const [u,v]=pixel(e.x,e.z)
    const service=(v>371||v>300&&u<183||u>748&&v>258||u>700&&v<178)
    const court=v>245&&v<299&&u<=285.1
    m.frame(e.x,piBase,e.z,e.yaw,()=>{
      m.box(0,-.855,0,e.length,1.65,.249,0x888989,STONE)
      const cover=(left:number,right:number)=>{
        const x=(left+right-e.length)*.5,w=right-left
        if(w<.035)return
        if(service||court||w<.422){
          m.box(x,h/2,0,w,h,.241,service&&u>730?0xadadb0:0xbebcb4,STONE)
          if(w>2.1&&service&&u>730){
            const n=Math.floor(w/2.18)
            for(let j=0;j<n;j++){
              const a=x+(j-(n-1)*.5)*w/n
              m.box(a,h/2,.128,.017,h,.017,0x787674)
              if(near)for(let i=0;i<3;i++)for(const q of [-1,1])m.face(a+q*.202,.677+i*1.699,.132,.03,.029,0x696763)
            }
          }else if(service&&w>8.5&&v>404){
            const n=Math.floor(w/2.78)
            for(let j=0;j<n;j++){
              const a=x+(j-(n-1)*.5)*w/n
              m.box(a,2.002,.134,w/n-.189,3.201,.071,zinc)
              m.face(a,2.002,.172,w/n-.344,3.092,0x739398,GLASS)
            }
          }
          return
        }
        const n=Math.max(1,Math.round(w/1.576))
        const [a,b,c]=m.world(x,h/2,0)
        windows.face(a,b,c,w,h,0xadbfc0,64,e.yaw)
        for(let j=0;j<=n;j++){
          const face=x-w/2+j*w/n
          m.box(face,h/2,.024,.057,h,.107,graphite,STEEL)
        }
        for(const y of [.066,2.772,h-.05]){
          m.box(x,y,0,w,.083,.157,graphite,STEEL)
          if(near)m.box(x,y+.018,.086,w,.033,.026,metal,STEEL)
        }
      }
      for(const [a,b] of strips(e))cover(a,b)
      const door=e.door
      if(door){
        const t=door.t-e.length*.5
        const [a,b,c]=m.world(t,(h+2.825)/2,0)
        windows.face(a,b,c,door.w,h-2.825,0xb8c4c7,64,e.yaw)
        m.box(t,h-.131,0,door.w+.115,.27,.201,graphite)
        if(u>773){
          // Low brushed steel entrance fascia beneath the folded wing.
          m.box(t,3.334,.123,4.113,.496,.234,graphite,STEEL)
          gfx.poster.sign(m,'PERIMETER INSTITUTE',t,3.33,.246,3.672,.373,0,graphite,0xf5f5ef)
        }
      }
    })
    if(e.link){
      const d=e.link
      m.frame(e.x,d.y,e.z,e.yaw,()=>{
        for(const [a,b] of [[0,d.t-d.w*.5],[d.t+d.w*.5,e.length]]){
          const z=(a+b-e.length)/2
          m.box(z,2.174,0,b-a,4.5,.173,graphite)
          m.face(z,2.156,.093,b-a-.082,4.158,opaque,GLASS)
        }
        m.box(d.t-e.length/2,3.59,0,d.w,1.612,.148,zinc)
      })
    }
  }
}
export function instituteSkin(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  lower(m,windows,l,gfx,near)
  m.frame(piOrigin[0],piBase,piOrigin[1],piYaw,()=>{
    zincWing(m,near)
    north(m,near)
    folds(m,near)
    roofs(m)
    for(const [a,b,w,yaw] of segments(piRing([[478,478],[251,458],[312,404],[214,404]]))){
      m.box((a[0]+b[0])*.5,piRise-.096,(a[1]+b[1])*.5,w,.442,.271,0xbdb9ab,STONE,yaw)
    }
    m.slab(piRing([[214,369],[644,369],[644,301],[725,301],[725,369],[767,369],[766,411],[478,478],[251,458],[312,404],[214,404]]),piRise-.112,0x7c8549,ROOF)
    // Upper circulation spine visible above the occupied roofs of the original building.
    const link=piRing([[291,223],[491,223],[491,317],[291,317]])
    for(const [a,b,w,yaw] of segments(link,true)){
      const n=Math.ceil(w/3.356)
      m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,yaw,()=>{
        for(let k=0;k<2;k++){
          const y=9.106+3.923*k
          m.box(0,y+.312,0,w,.639,.432,ash,STEEL)
          for(let j=0;j<n;j++){
            const u=w*(j/n-.5)
            m.box(u,y+2.215,0,.071,3.214,.092,zinc)
            m.face(u+w/n/2,y+2.215,-.039,w/n-.061,3.22,0x67818a,GLASS)
          }
        }
      })
    }
  })
}
