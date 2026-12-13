import {random} from './geo.ts'
import {Batch,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,WOOD,tint,type V} from './mesh.ts'
import {visitor,visitorGable,visitorId,visitorOpening,visitorRoof,visitorSteps,visitorY,visitorYaw} from './park-lake-plan.ts'
import {fixture,picnicTable} from './park-kit.ts'
import {galleryChair} from './park-gallery.ts'
import {hip} from './park-roof.ts'
import type {Skin} from './park-club-kit.ts'
import type {CampusProps} from './site.ts'

// Timber hall at 10 Father David Bauer Drive. The platform faces ION,
// the accessible entrance faces west under the open passenger canopy.
// Roof extents from laser strips, door and transom spacing from the
// Excavator Arts Collective photograph taken across the south lawn.
const pi=Math.PI,half=pi*.5
const bark=0x956751,brown=0x765342,pine=0xc99362,clay=0xa17654,white=0xf5eee1
const green=0x21483f,slate=0x484644,iron=0x363536
const columns=[-20.19,-16.581,-12.993]
const west=visitorOpening.west,north=-visitorOpening.front
const casements=[
  [visitorOpening.southWindow,1.015],[-5.303,1.106,1],[visitorGable.u,2.015],[1.141,1.131],
  [4.547,1.373,1],[6.775,1.139],[8.371,.815,1]
]

function glass(m:Batch,g:Batch,x:number,y:number,w:number,h:number,a:number){
  const [u,t,v]=m.world(x,y,.043)
  g.face(u,t,v,w,h,0xa4b8bb,0,visitorYaw+a)
}
function panel(m:Batch,x:number,y:number,w:number,h:number,near:boolean){
  if(w<.012||h<.012)return
  m.box(x,y,0,w,h,.162,bark,SLATS)
  m.face(x,y,-.086,w,h,white,PLASTER,pi)
  if(near&&w>.26){
    const n=Math.ceil(w/.249)
    for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y,.092,.038,h,.048,clay,WOOD)
  }
  if(y-h*.5>.072)return
  const rail=Math.min(1.092,h)
  m.box(x,rail*.5,-.095,w,rail,.027,pine,WOOD)
  m.box(x,rail,-.116,w,.054,.056,0x936648,WOOD)
  if(!near)return
  const stripes=Math.ceil(w/.12)
  for(let j=0;j<stripes;j++){
    m.box(x+w*((j+.5)/stripes-.5),rail*.5,-.108,w/stripes-.007,rail-.041,.009,tint(pine,.83+.071*(j*7%5)),WOOD)
  }
}
function frame(m:Batch,g:Batch,x:number,w:number,transom:boolean,a:number,near:boolean){
  const casement=(bottom:number,h:number)=>{
    glass(m,g,x,bottom+h*.5,w,h,a)
    for(const s of [-1,1]){
      m.box(x+w*.5*s,bottom+h*.5,0,.09,h+.071,.233,green,WOOD)
      m.box(x+w*.5*s,bottom+h*.5,-.12,.068,h+.06,.034,pine,WOOD)
    }
    for(const y of [bottom,bottom+h]){
      m.box(x,y,.027,w+.122,.118,.213,green,WOOD)
      m.box(x,y,-.113,w+.122,.104,.093,pine,WOOD)
    }
    if(!near)return
    const cols=w>1.6?6:3,rows=h>1.02?4:2
    for(let i=1;i<cols;i++)m.box(x+w*(i/cols-.5),bottom+h*.5,.058,i*2===cols?.055:.021,h,.036,white)
    for(let i=1;i<rows;i++)m.box(x,bottom+h*i/rows,.064,w,.022,.037,white)
    m.box(x,bottom-.071,.097,w+.129,.062,.201,green,WOOD)
  }
  if(transom)panel(m,x,1.115,w,2.23,near)
  else{
    panel(m,x,.246,w,.492,near)
    casement(.483,1.591)
  }
  casement(2.216,.689)
  panel(m,x,3.047,w,.267,near)
  m.box(x,2.143,.015,w+.113,.124,.141,green,WOOD)
}
function wall(m:Batch,g:Batch,w:number,a:number,lights:number[][],near:boolean){
  m.box(0,-.621,0,w,1.247,.21,0x6a5442,STONE)
  let edge=-w*.5
  for(const [x,width,high] of lights){
    const l=x-width*.5
    panel(m,(l+edge)*.5,1.589,l-edge,3.178,near)
    frame(m,g,x,width,!!high,a,near)
    edge=x+width*.5
  }
  panel(m,(w*.5+edge)*.5,1.589,w*.5-edge,3.178,near)
  m.box(0,3.043,-.126,w,.173,.105,pine,WOOD)
  m.box(0,3.133,.116,w,.186,.149,green,WOOD)
  m.box(0,-.038,.095,w,.118,.055,brown)
}
function stationPitch(m:Batch,w:number,d:number,rise:number,near:boolean){
  const h=visitorGable.eave,a=w*.5,b=d*.5
  for(const angle of [0,pi])m.frame(0,0,0,angle,()=>{
    const p=(x:number,t:number):V=>[x,h+rise*t,b*(1-t)]
    m.quad(p(-a,0),p(a,0),p(a,1),p(-a,1),slate,ROOF)
    m.quad(p(-a,1),p(a,1),p(a,0),p(-a,0),brown,WOOD)
    m.box(0,h-.043,b,w,.172,.112,green,STEEL)
    m.tube(p(a,0),p(a,1),.095,.095,green,4,WOOD)
    m.tri(p(a,0),[a,h,-b],p(a,1),bark,SLATS)
    m.tri([a,h,-b],p(a,0),p(a,1),brown,WOOD)
    if(near)for(let i=1;i<=13;i++)m.tube(p(-a,i/14),p(a,i/14),.022,.022,0x353737,4,ROOF,false)
  })
  m.box(0,h+rise,0,w+.018,.063,.152,green,STEEL)
}

// Six raised panels per leaf. With both leaves swung outward the
// transom still reads from the trail and the whole threshold is clear.
export function visitorLeaf(m:Batch,w:number,side:number){
  const enamel=0xf4eee3,shade=0xccc7bf
  m.box(0,1.058,0,w-.012,2.102,.067,enamel,WOOD)
  for(const k of [-1,1]){
    for(const [y,h] of [[.435,.536],[1.206,.738],[1.813,.292]]){
      for(const s of [-1,1]){
        const x=w*.225*s
        m.box(x,y,k*.034,w*.388,h,.013,shade)
        m.box(x,y,k*.049,w*.34,h-.045,.026,enamel,WOOD)
      }
    }
    const x=w*.401*side
    m.box(x,1.008,k*.051,.084,.382,.033,iron,STEEL)
    for(const y of [.861,1.154])m.post(x,y-.016,k*.094,.031,.036,iron,7,.036,STEEL)
    m.post(x,.841,k*.112,.332,.023,iron,8,.023,STEEL)
  }
}
function brace(m:Batch,x:number,z:number,a:number){
  m.frame(x,2.991,z,a,()=>{
    m.box(0,0,.282,.097,.082,.68,white,WOOD)
    m.box(0,-.283,0,.09,.659,.092,white,WOOD)
    for(let i=0;i<9;i++){
      const point=(j:number):V=>[0,-.601+.601*Math.sin(j*pi/18),.601-.601*Math.cos(j*pi/18)]
      m.tube(point(i),point(i+1),.057,.057,white,6,WOOD)
    }
  })
}

function waiting(m:Batch,near:boolean){
  const dark=0x48453e
  m.box(-15.197,-.657,-2.571,11.798,1.309,6.03,0x9c968a,STONE)
  for(let i=0;i<visitorSteps.length;i++){
    const v=visitorSteps[i],top=-i*.122
    m.box(-15.217,top-.253,v-.164,11.754,.506,.334,0x8d8678,STONE)
    m.box(-15.217,top-.017,v-.148,11.777,.036,.328,0xb1a99b,STONE)
  }
  m.frame(-14.943,0,-2.237,0,()=>stationPitch(m,12.337,4.411,1.722,near))
  for(const z of [-.314,-4.112]){
    m.box(-15.113,2.996,z,11.598,.226,.163,brown,WOOD)
    for(const x of columns){
      m.box(x,1.463,z,.157,3.053,.172,dark,WOOD)
      m.box(x,.175,z,.234,.343,.234,green,WOOD)
      for(const side of [-1,1])brace(m,x,z,half*side)
    }
  }
  for(let i=0;i<3;i++){
    const x=-18.442+3.576*i
    m.box(x,3.017,-2.174,1.44,.127,.255,dark)
    m.box(x,2.955,-2.174,1.312,.038,.181,0xffedd3,LIGHT)
  }
  if(!near)return
  const rnd=random(98235)
  for(const x of [-18.391,-14.747,-11.152]){
    m.post(x,2.187,-.371,.241,.188,0x563126,10,.302)
    for(const s of [-1,1])m.tube([x+s*.254,2.394,-.371],[x,2.915,-.314],.009,.009,dark,5)
    for(let i=0;i<65;i++){
      const a=rnd()*2*pi,f=rnd()*.372
      const z=-.371+Math.sin(a)*f,u=x+Math.cos(a)*f,h=2.469-.807*f*f+.124*rnd()
      const c=rnd()<.377?(rnd()<.53?0xce364f:0xff738b):0x557133
      m.tri([u-.082,h-.091,z],[u+.08,h-.092,z+.022],[u,h+.081,z-.052],c)
      m.tri([u+.09,h-.07,z],[u-.072,h-.084,z],[u,h+.071,z+.055],c)
    }
  }
}

export const visitorSkin:Skin=(m,g,l,gfx,near)=>{
  const [x,z]=visitor(0,0)
  m.frame(x,l.b.base,z,visitorYaw,()=>{
    m.box(0,-.082,0,18.731,.184,6.482,0x8e8171,STONE)
    const {u,w,d,eave,rise}=visitorRoof
    m.frame(u,0,0,0,()=>hip(m,w,d,eave,rise,slate,near))
    for(const side of [-1,1]){
      const a=side===1?0:pi
      m.frame(0,0,side*3.21,a,()=>{
        const list=casements.map(([u,w,t])=>[u*side,w,t]).sort((a,b)=>a[0]-b[0])
        wall(m,g,18.688,a,list,near)
        const mid=visitorGable.u*side
        m.frame(mid,0,-.012,-half,()=>stationPitch(m,(visitorGable.front-3.21+.012)*2,visitorGable.w,visitorGable.rise,near))
        m.box(mid,3.522,1.214,1.04,.506,.074,white,WOOD)
        if(near){
          for(const u of [-9.073,-6.01,-3.763,.893,4.038,6.71,8.916])brace(m,u, .116,0)
          m.post(mid,4.692,1.171,.511,.025,iron,6,.006,STEEL)
        }
      })
    }
    m.frame(9.344,0,0,half,()=>wall(m,g,6.42,half,[[-1.766,1.021,1],[1.671,1.062,1]],near))
    m.frame(west,0,0,-half,()=>{
      const d=l.doors[0]
      if(!d){wall(m,g,6.42,-half,[],near);return}
      const cx=visitorOpening.door,a=cx-d.w*.5,b=cx+d.w*.5
      m.frame((north+a)*.5,0,0,0,()=>wall(m,g,a-north,-half,[],near))
      const u=(b+3.21)*.5
      m.frame(u,0,0,0,()=>wall(m,g,3.21-b,-half,[[visitorOpening.westWindow-u,1.021]],near))
      m.box(cx,3.022,0,d.w,.338,.169,green,WOOD)
      glass(m,g,cx,2.538,d.w,.648,-half)
      for(let i=-3;i<=3;i++)m.box(cx+i*d.w/8,2.538,0,.031,.669,.126,green,WOOD)
      m.box(cx,2.538,.016,d.w,.046,.128,green,WOOD)
      gfx.poster.sign(m,'Visitor Information',cx,2.933,.117,d.w-.243,.212,0,green,white)
      gfx.poster.sign(m,'EXIT',cx,2.921,-.112,.584,.174,pi,0x2c6650,white)
      if(near){
        m.box(.489,1.549,.131,.716,.812,.101,brown,WOOD)
        m.box(.489,1.549,.187,.673,.765,.052,0xc9af85,WOOD)
        for(let i=0;i<4;i++)m.face(.289+.22*(i%2),1.433+.248*Math.floor(i/2),.223,.166,.208,i===0?0xb7d1d5:white)
        for(const u of [-2.956,.314,2.641])brace(m,u,.106,0)
      }
    })
    waiting(m,near)
    for(const u of [-5.771,7.002])m.post(u,6.538,.009,.412,.039,green,7,.009)
    if(!near)return
    for(const s of [-1,1])for(const k of [-1,1]){
      const x=s*9.381,z=k*3.313
      m.post(x,-.138,z,2.826,.063,green,7,.063,STEEL)
      m.tube([x,2.637,z],[x,3.126,z+.818*k],.067,.067,green,7,STEEL)
    }
    m.box(-9.636,-.062,2.163,.571,.768,1.042,iron,STEEL)
    for(let i=-5;i<=5;i++)m.box(-9.927,-.043+i*.055,2.163,.031,.017,.99,0x626765,STEEL)
    m.post(-9.465,-.433,2.819,2.61,.045,green,8,.045,STEEL)
    m.box(-9.51,.312,3.011,.138,.371,.264,0xd7d1bd,STEEL)
    m.tube([-9.571,.376,3.011],[-9.655,.376,3.011],.085,.076,0x768781,10,STEEL)
    for(const side of [-1,1])m.box(0,.253,side*3.335,18.709,.044,.061,green,STEEL)
    m.box(-9.452,.253,1.846,.061,.044,2.891,green,STEEL)
  })
}

export function visitorCanopy(site:CampusProps){
  if(!site.plan.data.blocks.some(q=>q.id===visitorId&&q.visit))return
  for(const u of columns)for(const v of [-.314,-4.112]){
    site.physics.outdoor.box(...visitor(u,v),.163,.171,visitorYaw,visitorY-.087,3.197)
  }
  site.physics.outdoor.box(...visitor(-9.636,2.163),.571,1.042,visitorYaw,visitorY-.446,.768)
  for(const [u,v,a] of [[-13.414,1.793,-.146],[-12.587,1.752,.167]]){
    const p=visitor(u,v),yaw=visitorYaw+a
    const h=fixture(site,p,yaw,m=>galleryChair(m,0,0,0,true))
    site.physics.outdoor.box(...p,.577,.526,yaw,h-.092,1.022,false)
    site.seat(p[0],h,p[1],yaw)
  }
  for(const [u,v,width] of [[-8.382,3.985,1.152],[-4.771,4.013,1.688],[.187,3.985,1.486],[5.896,4.003,2.973]]){
    fixture(site,visitor(u,v),visitorYaw,m=>{
      const rnd=random(Math.round((u+100)*417))
      for(let i=0;i<width*74;i++){
        const x=width*(rnd()-.5),z=.713*(rnd()-.5),h=.497+.482*rnd()-.837*Math.abs(z)
        const c=rnd()>.42?0x566933:rnd()>.22?0x3e562c:0x916755
        m.tri([x-.112,-.125,z],[x+.121,-.116,z],[x+rnd()*.174-.087,h,z+.179],c)
        m.tri([x+.101,h-.261,z],[x-.123,h-.237,z],[x-.055,h+.057,z-.171],c)
      }
    })
  }
  for(const u of [-18.391,-14.747]){
    picnicTable(site,visitor(u,-2.156),visitorYaw,true,2.203,visitorY)
    const [x,z]=visitor(u,-2.156)
    site.gfx.air?.add(x,visitorY+2.921,z,6.21,.821)
  }
}
