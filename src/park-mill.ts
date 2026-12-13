import {random} from './geo.ts'
import {Batch,GLASS,ROOF,SLATS,SOIL,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {mill,millDeck,millYaw} from './park-lake-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI,grey=0x685a50,rose=0xa8636a,wood=0x7f6852,iron=0x30302d
const floor=1.077,eaves=5.171,ridge=7.566,radius=1.237
const fences:[[number,number],[number,number]][]=[
  [[-8.196,-3.438],[-9.415,-3.438]],[[-9.415,-3.438],[-10.27,.183]],
  [[-10.27,.183],[-10.27,2.27]],[[-10.27,2.27],[-8.196,2.27]],
  [[4.212,-5.13],[6.795,-5.13]],[[6.795,-5.13],[6.795,-2.664]]
]
const point=(u:number,y:number,v:number):V=>[u,y,v]
const axle:[number,number,number]=[-2.444,.025,-4.457]

// The preserved wheel is a fixed timber assembly. The two rims enclose
// the boards of the buckets, each supported by a pair of radial spokes.
function wheel(m:Batch,near:boolean){
  m.frame(...axle,0,()=>{
    const polar=(a:number,r:number,z:number):V=>[Math.sin(a)*r,Math.cos(a)*r,z]
    const beam=(a:V,b:V,r:number,c=iron,material=STEEL)=>m.tube(a,b,r,r,c,6,material,false)
    m.tube([0,0,-.583],[0,0,.857],.111,.111,iron,12,STEEL)
    for(const side of [-1,1]){
      const z=side*.483
      m.tube([0,0,z-.047],[0,0,z+.047],.262,.262,0x392e25,12,WOOD)
      for(let i=0;i<8;i++){
        const a=i*pi/4+.243
        beam(polar(a,.131,z),polar(a,radius,z),.083,0x433724,WOOD)
        if(near)beam(polar(a,.373,z),polar(a,radius-.052,z*.674),.022)
      }
    }
    for(let i=0;i<20;i++){
      const a=i*pi/10,b=a+pi/10
      for(const z of [-.485,.485]){
        beam(polar(a,radius,z),polar(b,radius,z),.058)
        if(near){
          beam(polar(a,radius-.192,z),polar(b,radius-.192,z),.027)
          beam(polar(a,radius,z),polar(a+.091,radius-.27,z),.027)
        }
      }
      const a1=polar(a,radius,-.448),a2=polar(a,radius,.448)
      const b1=polar(a+.097,radius-.247,-.448),b2=polar(a+.097,radius-.247,.448)
      const stain=tint(0x725d43,.889+.094*(i%4))
      m.quad(a1,a2,b2,b1,stain,WOOD)
      m.quad(b1,b2,a2,a1,stain,WOOD)
      m.quad(a1,polar(b,radius,-.448),polar(b,radius,.448),a2,stain,WOOD)
    }
  })
}

function sash(m:Batch,x:number,y:number,w:number,h:number,rows:number,near:boolean){
  m.box(x,y,.092,w+.169,h+.142,.108,0x403833,WOOD)
  m.box(x,y,.15,w+.098,h+.103,.058,rose,WOOD)
  m.face(x,y,.184,w-.044,h-.057,0x424545,GLASS)
  if(!near)return
  const cols=w>1.3?6:3
  for(let i=1;i<cols;i++)m.box(x+w*(i/cols-.5),y,.193,i*2===cols?.057:.019,h,.027,rose)
  for(let i=1;i<rows;i++)m.box(x,y+h*(i/rows-.5),.196,w,i*2===rows&&rows>3?.067:.022,.027,rose)
  m.box(x,y-h*.5-.027,.175,w+.177,.071,.148,rose,WOOD)
}

function gable(m:Batch,near:boolean,door:boolean){
  const a=4.164
  m.tri([-a,eaves-.061,0],[a,eaves-.061,0],[0,ridge-.027,0],grey,SLATS)
  if(near){
    for(let j=-21;j<=21;j++){
      const u=j*.193,y=ridge-.058-Math.abs(u)*.504
      m.box(u,(floor+y)*.5,.019,.183,y-floor,.059,tint(grey,.807+((j+22)*19%7)*.083),WOOD)
    }
  }
  for(const side of [-1,1]){
    m.tube([0,ridge-.036,.265],[side*4.783,eaves-.055,.265],.084,.084,rose,4,WOOD)
  }
  if(!door)return
  sash(m,0,4.553,1.583,1.876,6,near)
  const d=.534
  m.quad([-d,6.437,.114],[0,6.437-d,.114],[d,6.437,.114],[0,6.437+d,.114],0x43413e,GLASS)
  for(let i=0;i<4;i++){
    const pt=(a:number):V=>[d*Math.sin(a),6.437+d*Math.cos(a),.132]
    m.tube(pt(i*pi*.5),pt((i+1)*pi*.5),.069,.069,rose,4,WOOD)
  }
  m.box(0,floor+1.131,.082,1.818,2.296,.113,0x403630,WOOD)
  for(const side of [-1,1]){
    const u=side*.421
    m.box(u,floor+1.103,.143,.837,2.177,.087,0x9e535b,WOOD)
    for(const x of [-.26,0,.26])m.box(u+x,floor+1.114,.195,.043,2.127,.027,rose)
    for(const h of [.168,.926,2.065])m.box(u,floor+h,.196,.814,.099,.033,rose)
    m.box(.112*side,floor+1.028,.225,.07,.32,.078,iron)
  }
}

function foundation(m:Batch,near:boolean){
  const rnd=random(38571)
  m.box(-1.992,floor-1.876,.454,12.364,3.744,8.264,0x736e65,STONE)
  if(!near)return
  for(let row=0;row<6;row++){
    let start=-8.171
    while(start<4.137){
      const w=Math.min(.46+.502*rnd(),4.204-start),y=floor-.227-row*.426
      const c=tint([0x8e7560,0x736358,0x656364,0x89634d][Math.floor(rnd()*4)],.784+rnd()*.328)
      m.box(start+w*.5,y,-3.712,w-.038,.364+rnd()*.04,.173+rnd()*.104,c,STONE,(rnd()-.5)*.134)
      start+=w
    }
  }
}

function balconies(m:Batch,near:boolean){
  const y=floor-.022
  m.box(5.54,y-.102,-3.885,2.717,.196,2.539,wood,WOOD)
  m.box(-8.781,y-.102,-.592,1.221,.196,5.713,wood,WOOD)
  m.box(-9.817,y-.102,1.221,.918,.196,2.172,wood,WOOD)
  m.tri([-9.376,y,-3.438],[-10.27,y,.195],[-9.376,y,.195],wood,WOOD)
  for(const [a,b] of fences){
    const turn=Math.atan2(a[1]-b[1],b[0]-a[0])
    const span=Math.hypot(a[0]-b[0],a[1]-b[1])
    m.frame(a[0],y,a[1],turn,()=>{
      for(const h of [-.172,.13,1.214])m.box(span*.5,h,0,span+.029,h<0?.241:.075,.131,wood,WOOD)
      for(const x of [0,span]){
        m.box(x,-.988,0,.124,4.474,.121,0x604c36,WOOD)
        m.tube([x,-.877,0],[x+(x===0?1:-1)*.593,-.194,0],.074,.074,0x5b4938,4,WOOD)
      }
      if(!near)return
      const rods=Math.ceil(span/.144)
      for(let i=1;i<rods;i++)m.box(i/rods*span,.672,0,.039,1.12,.037,wood,WOOD)
    })
  }
}

export function gristMill(m:Batch,near:boolean){
  const [x,z]=mill(0,0)
  m.frame(x,millDeck,z,millYaw,()=>{
    foundation(m,near)
    m.box(-1.992,(floor+eaves)*.5,.454,12.408,eaves-floor,8.33,grey,SLATS)
    m.box(5.547,1.445,.546,2.715,4.132,6.42,grey,SLATS)
    const rnd=random(802134)
    for(const side of [-1,1])m.frame(-1.992,0,.454+side*4.165,side<0?pi:0,()=>{
      if(near)for(let i=0;i<61;i++){
        const u=(i-30)*.203
        m.box(u,3.16,.023,.194,4.184,.055,tint(grey,.673+.614*rnd()),WOOD)
        if(i%2)m.box(u+.089,3.16,.055,.035,4.172,.039,0x433830,WOOD)
      }
      for(const u of [-4.742,-1.573,1.546,4.674]){
        sash(m,u,2.519,.929,1.718,6,near)
        sash(m,u,4.354,.929,.659,2,near)
      }
    })
    for(const s of [-1,1])m.frame(-1.992+s*6.204,0,.454,s*pi*.5,()=>gable(m,near,s===-1))
    // Broad weathered shingle courses parallel the ridge.
    for(const side of [-1,1])m.frame(-1.992,0,.454,side<0?pi:0,()=>{
      const p=(x:number,t:number):V=>[x,ridge-(ridge-eaves)*t,4.754*t]
      const n=near?29:1
      m.quad(p(-6.563,0),p(6.563,0),p(6.563,1),p(-6.563,1),0x493c31,WOOD)
      for(let i=0;i<n;i++){
        const a=i/n,b=(i+1)/n
        m.quad(p(-6.563,b),p(6.563,b),p(6.563,a),p(-6.563,a),tint(0x615b53,.819+rnd()*.274),ROOF)
        if(near)m.tube(p(-6.564,b),p(6.564,b),.024,.024,0x45413d,4,WOOD,false)
      }
      m.box(0,eaves-.058,4.742,13.147,.171,.117,rose,WOOD)
    })
    m.box(-1.992,ridge,.454,13.261,.094,.172,0x665e55,ROOF)
    m.quad([4.127,4.564,-2.92],[4.127,4.564,4.021],[7.187,3.578,4.021],[7.187,3.578,-2.92],0x534f4d,ROOF)
    m.quad([7.187,3.578,-2.92],[7.187,3.578,4.021],[4.127,4.564,4.021],[4.127,4.564,-2.92],0x493c31,WOOD)
    for(const side of [-1,1]){
      m.frame(5.496,0,.546+3.21*side,side<0?pi:0,()=>{
        m.tri([-1.354,3.501,0],[1.354,3.501,0],[-side*1.354,4.424,0],grey,SLATS)
      })
    }
    wheel(m,near)
    balconies(m,near)
  })
}

export function millYard(site:CampusProps){
  for(const [a,b] of fences)site.physics.outdoor.line(mill(...a),mill(...b),.068,millDeck-1.827,millDeck+floor+1.267)
  site.physics.outdoor.box(...mill(axle[0],axle[2]),radius*2,1.269,millYaw,millDeck-1.318,2.617)
}

// Small mechanical vaults first appeared on the new north promenade.
// The parapet holds the planted roof below its metal coping.
export function greenRoof(m:Batch,w:number,d:number,h:number,near:boolean){
  const wall=0xb1b0a6,metal=0x54595a
  m.box(0,h*.5-.598,0,w,h+1.148,d,wall,STONE)
  m.box(0,h-.21,0,w+.067,.115,d+.067,0x939692,STEEL)
  m.box(0,h-.017,0,w+.109,.072,d+.109,metal,STEEL)
  m.horizontal(0,h+.026,0,w-.267,d-.27,0x526440,SOIL)
  for(const sign of [-1,1]){
    m.frame(0,0,d*.5*sign,sign<0?pi:0,()=>{
      m.box(0,.39*h,.017,w*.418,h*.773,.064,metal,STEEL)
      for(const side of [-1,1]){
        m.box(side*w*.101,.391*h,.062,w*.194,h*.742,.058,0x868981,STEEL)
        m.box(side*.135,.39*h,.119,.059,.283,.069,0x42423f,STEEL)
      }
      if(!near)return
      for(const side of [-1,1]){
        m.box(side*w*.345,.58*h,.043,.94,.782,.124,0x373b38)
        for(let i=-4;i<=4;i++)m.box(side*w*.345,.58*h+.077*i,.127,.869,.041,.096,0x666e66,STEEL)
      }
    })
  }
  if(!near)return
  const rnd=random(451348)
  for(let j=0;j<88;j++){
    const x=(rnd()-.5)*(w-.824),z=(rnd()-.5)*(d-.663),c=tint(0x687845,.72+rnd()*.55)
    m.tri(point(x-.136,h+.026,z),point(x+.132,h+.026,z),point(x,h+.038+rnd()*.208,z-.133),c)
  }
}
