import {Batch,STEEL,PAINT,PANEL,STONE,LIGHT,TILE,PLASTER,CARPET,SLATS,UPHOLSTERY,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {strips,type Layout,edgeFrame} from './layout.ts'
import {local,type Pt} from './geo.ts'
import {soccer} from './field.ts'
import type {Graphics} from './graphics.ts'
import {desk} from './library.ts'

const pi=Math.PI,half=pi/2
const yellow=0xffcd1c,black=0x16191c,iron=0x252b31,metal=0x8b8e8a,white=0xe3e3de,silver=0xc6c9cd
const frost=0x86aeab,flute=0xc6c5c1,wall=0xdcdad0,dark=0x3b4955
const picture=0xf9cb18
function mural(m:Batch,gfx:Graphics){
  const {poster}=gfx
  const name='Field House gold',h=14.574,left=27.186,width=19.561,right=left+width
  if(!poster.tile){poster.sign(m,name,0,0,0,width,h,0,picture,black,'art');return}
  const [a,b,c,d]=poster.tile(name,picture,black,'art')
  const panel=(x:number,y:number,u:number,v:number)=>m.face((x+u)/2,(y+v)/2,31.082,u-x,v-y,0xffffff,24,0,[
    a+(c-a)*(x-left)/width,b+(d-b)*y/h,a+(c-a)*(u-left)/width,b+(d-b)*v/h])
  panel(left,3.627,right,h)
  panel(33.693,0,right,3.627)
  for(let i=1;i<=6;i++){
    const x=left+width*i/6
    const y=x<33.693?3.623:0
    m.box(x,(y+h)/2,31.088,.019,h-y,.007,0xa87808)
  }
  for(let i=1;i<=3;i++)m.box((left+right)/2,h*i/4,31.091,width,.021,.01,0xa67910)
}
export function fieldHouseFacade(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l
  const a=l.yaw+pi,origin=l.origin
  const h=b.h
  m.frame(origin[0],b.base,origin[1],a,()=>glass.frame(origin[0],b.base,origin[1],a,()=>{
    const faces=b.p.map(p=>local(0,0,-a,p[0]-origin[0],p[1]-origin[1]))
    // The gold entrance wing is stepped out in front of the steel training hall.
    for(const [i,e] of edgeFrame(faces).entries()){
      const short=i>=2&&i<=5,span=e.length,tall=short?14.594:h
      const edge=l.edges[i]
      m.frame(e.x,0,e.z,e.yaw,()=>{
        m.face(0,-1.747,.012,span,3.488,0xa8a39c,STONE)
        for(const [u,v] of strips(edge)){
          const x=(u+v-span)/2,w=v-u
          if(w<=.007)continue
          if(i===1){
            for(const [left,right,low,col] of [[-span/2,-22.321,0,flute],[-22.321,21.294,3.708,flute],[21.294,span/2,0,flute]]){
              if(low){
                m.face((left+right)/2,.429,.019,right-left,.858,0x5e645e,STONE)
                glass.face(...m.world((left+right)/2,2.286,0),right-left,2.896,0xc8dad7,0,e.yaw)
                const n=Math.round((right-left)/1.612)
                for(let k=0;k<=n;k++)m.box(left+k*(right-left)/n,2.229,.046,.073,2.898,.077,iron,STEEL)
                m.box((left+right)/2,2.077,.052,right-left,.053,.073,iron)
              }
              m.face((left+right)/2,(low+14.17)*.5,0,right-left,14.17-low,col,53)
            }
            m.face(-span*.345,(14.17+tall)/2,0,span*.31,tall-14.17,flute,53)
            m.face(span*.155,15.493,0,span*.69,2.647,0xdde2e0,42)
            m.face(span*.155,(16.815+tall)/2,0,span*.69,tall-16.815,frost,54)
            const panes=Math.ceil(span*.69/1.766)
            for(let k=0;k<=panes;k++)m.box(-span*.19+span*.69*k/panes,17.968,.027,.036,2.3,.062,metal,STEEL)
          }else if(i===0||i===7){
            m.face(x,3.199,0,w,6.398,flute,53)
            m.face(x,8.573,0,w,4.354,dark,47)
            m.face(x,(tall+10.738)*.5,0,w,tall-10.738,flute,53)
            if(i===0)for(const u of [-18.339,18.344])m.box(u,tall*.5,.073,1.416,tall,.25,0x414c50,STEEL)
          }else{
            const color=i===3||i===2?yellow:short?silver:flute
            m.face(x,(tall+.009)/2,0,w,tall+.009,color,short?42:53)
          }
        }
        if(edge.door){
          m.face(edge.door.t-span/2,(tall+2.732)*.5,0,edge.door.w+.012,tall-2.732,iron)
        }
        if(edge.common)m.face((edge.common[0]+edge.common[1]-span)/2,(tall+3.15)/2,0,edge.common[1]-edge.common[0],tall-3.15,0x9c9e9d,53)
        m.box(0,tall-.062,.061,span+.034,.128,.18,0x788184,STEEL)
        if(near&&(i===0||i===1||i===7))for(let u=-span/2+.207;u<span/2;u+=7.894)
          m.box(u,i===1?9.02:12.497,.031,.024,i===1?10.58:13.024,.035,0x757777)
      })
    }
    // Setback over the connecting lobby and the south-facing translucent strip.
    m.box(37.796,(h+14.515)/2,26.118,21.355,h-14.515,.168,0xd6dbdb,42)
    m.face(37.799,(h+16.799)/2,26.224,21.381,h-16.799,frost,54)
    m.box(48.598,(h+14.577)/2,21.797,.16,h-14.577,9.134,flute,53)
    m.horizontal(-3.833,h,-2.431,105.369,57.334,0xb3b0a8,4)
    m.horizontal(41.726,14.586,24.149,29.36,13.752,0x9c988f,4)
    m.box(27.127,14.611,28.537,.083,.146,4.97,metal)
    m.box(41.757,14.611,31.012,29.31,.148,.112,metal)
    mural(m,gfx)
    m.face(48.195,7.297,31.093,2.897,14.562,0x223b3d,47)
    for(const y of [3.594,7.236,10.828])m.box(48.195,y,31.127,2.898,.084,.11,black)
    m.face(52.994,7.291,31.089,6.722,14.57,yellow,42)
    gfx.poster.sign(m,'UNIVERSITY OF',53.441,13.478,31.102,3.914,.584,0,picture,black)
    gfx.poster.sign(m,'WATERLOO',53.419,12.763,31.103,4.566,.89,0,picture,black)
    m.face(56.491,7.317,26.877,5.937,14.632,yellow,42,half)
    m.face(56.503,7.299,27.824,1.157,14.598,0x1d383c,47,half)
    m.face(28.674,1.785,31.063,2.935,3.561,0x2a3134,47)
    m.face(33.137,1.79,31.067,1.212,3.579,0x232e30,47)
    m.box(30.499,3.595,31.189,6.594,.109,.478,yellow,PAINT)
    m.box(-38.152,11.85,26.257,5.321,11.959,.169,black,STEEL)
    gfx.poster.sign(m,'Field House banner',-38.152,11.85,26.346,5.227,11.824,0,black,yellow,'art')
    m.face(-38.156,8.849,26.376,5.169,5.707,yellow,42)
    gfx.poster.sign(m,'GO',-38.15,9.275,26.386,4.311,3.521,0,picture,black)
    gfx.poster.sign(m,'WARRIORS',-38.15,7.147,26.388,4.701,.995,0,picture,black)
  }))
}
function net(r:Room,x:number,z:number,a:number,w:number,d:number,h:number){
  const {m}=r
  m.frame(x,0,z,a,()=>soccer(m,w,d,h))
  for(const k of [-1,1])r.wall(local(x,z,a,k*w*.5,0),local(x,z,a,k*w*.5,-d),.052,h)
  r.wall(local(x,z,a,-w*.5,-d),local(x,z,a,w*.5,-d),.039,h)
  r.sight.box(...r.world(x,z),w,.15,a+r.yaw,r.y+h-.171,.414)
}
function truss(m:Batch,x:number){
  const span=55.817,start=-30.29
  const y=(p:number)=>16.583+1.551*Math.sin(pi*p)
  const bar=(u:number,h:number):V=>[x,h,start+u*span]
  m.box(x,15.208,start+span/2,.284,.216,span+.526,0xd2d3cc,STEEL)
  for(let i=0;i<24;i++){
    const a=i/24,b=(i+1)/24
    m.tube(bar(a,y(a)),bar(b,y(b)),.111,.111,white,6)
    m.tube(bar(a,y(a)),bar(a,15.226),.063,.063,white,5)
    m.tube(bar(a,i%2?y(a):15.226),bar(b,i%2?15.226:y(b)),.058,.058,white,5)
  }
  for(const z of [start,start+span]){
    m.box(x,8.341,z,.225,16.698,.32,iron,STEEL)
    m.box(x,10.943,z,.437,11.446,.331,iron,STEEL)
    m.box(x,1.041,z,.422,2.081,.391,black,UPHOLSTERY)
  }
}
export function fieldHouse(r:Room){
  r.headroom=(u,v)=>v>26||u>48.46?3.506:r.h
  const {m,h,l,outer}=r
  m.slab(outer,.002,0x9b9d97,TILE)
  m.box(-3.844,h-.06,-2.419,104.823,.146,56.911,0xd8d9cf,53)
  m.box(41.832,3.619,24.155,28.946,.206,13.657,0xe4e2df,PANEL)
  // Field House project drawings show the lobby against the southeast edge.
  // The 100 by 50 metre playing surface ends before the steel columns.
  m.horizontal(-3.821,.016,-2.513,103.794,55.537,0x357441,50)
  const x0=-3.818,z0=-2.486
  const field=(x:number,z:number,w:number,d:number,color=0xe6b929,y=.024,a=0)=>m.horizontal(x+x0,y,z+z0,w,d,color,50,a)
  for(const k of [-1,1]){
    field(0,25*k,100.14,.089)
    field(50*k,0,.096,50.156)
    field(38.585*k,0,.091,26.105)
    for(const t of [-1,1]){
      field(44.296*k,t*13.033,11.457,.083)
      field(k*46.754,t*6.373,6.536,.078)
    }
    field(43.49*k,0,.079,12.742)
    net(r,x0+49.828*k,z0,-k*half,7.291,1.634,2.41)
    for(const n of [-1,1])net(r,x0+n*24.591,z0+k*24.693,k===1?pi:0,4.829,1.278,1.972)
  }
  field(0,0,.072,50.067,iron,.028)
  for(let i=0;i<88;i++){
    const t=2*pi*i/88
    field(8.536*Math.sin(t),8.536*Math.cos(t),.63,.087,iron,.032,t)
  }
  for(const [i,e] of edgeFrame(outer).entries()){
    const w=e.length
    m.frame(e.x,0,e.z,e.yaw,()=>{
      if(i===1){
        const a=-22.327,b=21.277
        m.face((a-w*.5)/2,7.176,-.046,a+w*.5,14.35,wall,53,pi)
        m.face((b+w*.5)/2,7.176,-.046,w*.5-b,14.35,wall,53,pi)
        m.face((a+b)/2,8.963,-.034,b-a,10.64,wall,53,pi)
        m.face((a+b)/2,.418,-.034,b-a,.836,iron,0,pi)
        m.box(0,15.97,-.155,w,4.29,.171,0xdeede9,54)
      }else{
        for(const [u,v] of strips(l.edges[i])){
          const x=(u+v-w)*.5,span=v-u
          if(i>=2&&i<=5){
            m.face(x,1.849,-.031,span,3.697,wall,PLASTER,pi)
            m.box(x,.083,-.046,span,.16,.091,iron)
          }else{
            m.face(x,h*.5,-.033,span,h,wall,53,pi)
            m.box(x,1.271,-.143,span,2.576,.199,0x21272b,UPHOLSTERY)
            if(i!==6)m.box(x,10.591,-.167,span,4.33,.137,0xdce8e9,54)
          }
        }
      }
      const gap=l.edges[i].door
      if(gap){
        const at=gap.t-w*.5
        m.box(at,3.079,-.086,gap.w+.193,.613,.052,wall)
        r.label('EXIT',at,3.086,-.126,1.034,.281,pi,0x196b54,white)
        m.horizontal(at,.026,-.938,gap.w+.403,1.881,0x454446,CARPET)
      }
    })
  }
  // Steel trusses and retractable nets dividing the hall into three fields.
  for(let i=0;i<=12;i++){
    const x=-54.817+i*8.487
    truss(m,x)
    for(let j=0;j<6;j++){
      const z=-25.029+j*8.809
      if(i<12){
        m.box(x+4.242,16.426,z,8.482,.099,.096,metal,STEEL)
        m.tube([x+4.216,14.571,z],[x+4.216,16.451,z],.021,.021,iron,5)
        m.box(x+4.216,14.556,z,1.254,.096,1.003,metal)
        m.box(x+4.216,14.472,z,1.073,.087,.851,0xfff1cd,LIGHT)
      }
    }
  }
  for(const k of [-1,1]){
    const x=x0+k*16.672
    m.box(x,13.919,-2.378,.531,2.996,55.579,black,UPHOLSTERY)
    for(const a of [-1,1]){
      r.label('WATERLOO    WARRIORS',x+a*.271,13.673,-2.553,12.68,.931,a*half,black,white)
      for(const p of [-20,0,20])r.label('Warriors crest black',x+a*.28,13.693,z0+p,1.456,1.457,a*half,black,white,'art')
    }
    m.box(x,12.417,-2.383,.57,.095,55.577,steel,STEEL)
  }
  for(const k of [-1,1]){
    const x=k>0?48.201:-55.884
    m.box(x,8.417,-2.451,.166,15.556,22.022,wall,PLASTER)
    r.label('Warriors crest',x-k*.117,8.456,-2.451,8.326,8.318,-k*half,wall,black,'art')
    for(const sign of [-1,1])m.box(x,7.161,z0+sign*10.955,.624,14.428,.286,iron,STEEL)
  }
  // L-shaped link from the south doors to the icefield concourse.
  m.box(37.669,11.219,26.087,21.381,14.937,.249,wall,53)
  m.box(48.589,11.211,21.629,.257,14.949,9.049,wall,53)
  m.box(40.474,1.887,26.066,15.601,3.711,.136,wall,PLASTER)
  m.box(27.747,1.887,26.066,1.048,3.711,.136,wall,PLASTER)
  m.box(30.469,3.168,26.066,4.425,1.053,.187,iron)
  for(const x of [28.275,32.668])m.box(x,1.359,26.066,.154,2.696,.272,iron)
  r.label('FIELD HOUSE',30.471,3.109,26.18,3.187,.501,0,iron,yellow)
  r.label('EXIT',30.47,3.08,25.965,1.417,.429,pi,0x246146,white)
  m.box(48.558,1.884,21.679,.157,3.722,8.961,wall,PLASTER)
  // Recess the entrance into the short end of the field.
  r.wall([27.237,26.093],[28.276,26.093],.069,3.714)
  r.wall([32.677,26.093],[48.433,26.11],.065,3.714)
  r.sight.box(...r.world(30.487,26.066),4.959,.272,r.yaw,r.y+2.566,1.51)
  r.wall([48.473,17.299],[48.467,26.022],.082,3.719)
  m.box(27.322,2.997,28.417,.261,1.319,4.831,wall)
  m.box(45.788,3.361,28.434,.202,.528,4.661,iron)
  r.label('WATERLOO',27.455,2.926,28.488,3.184,.493,half,black,yellow)
  r.label('COLUMBIA ICEFIELD',54.913,3.066,19.982,3.52,.539,-half,black,white)
  for(let x=29.381;x<56;x+=3.475)m.box(x,3.483,28.523,1.687,.044,.511,0xfff7e1,LIGHT)
  for(const x of [50.318,53.66])for(const z of [19.779,23.677])m.box(x,3.476,z,1.524,.042,.551,0xfff7e1,LIGHT)
  for(const [x,z] of [[37.232,29.895],[40.671,29.885]])r.bench('sofa-grey',x,z,pi)
  desk(r,51.085,24.373,3.524,-half,'FIELD HOUSE',0x34383e,1)
  r.bench('drinks',55.821,28.888,-half)
  r.plant(46.341,30.355)
  r.patron('talk',43.773,29.842,pi+.4)
  r.patron('talk',43.316,28.726,-.341)
  r.zone('Field House lobby',41.836,28.548,29.074,5.176)
  r.zone('Field House turf',-3.73,-2.555,104.611,56.683)
}
const steel=0x586061
