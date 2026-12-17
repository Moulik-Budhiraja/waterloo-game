import {local} from './geo.ts'
import {BRICK,GLASS,LIGHT,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {fuelPoint,fuelYaw,gasBars,wash,PHILLIP_WASH,PHILLIP_SHELL} from './city-retail-plan.ts'
import {gasPump} from './shops-station.ts'
import type {Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {CampusProps} from './site.ts'

const red=0xcd252a,yellow=0xffd624,white=0xfaf8ec,steel=0x969b9d,black=0x22252b
const pi=Math.PI,half=pi*.5
type Bar=typeof gasBars[number]
function downlights(bar:Bar,draw:(u:number,v:number)=>void){
  for(const x of [-.398,-.135,.135,.398])for(const z of [-.337,0,.337])draw(x*bar.w,z*bar.d)
}

function fascia(m:Batch,bar:Bar,gfx:Graphics|undefined,detail:number){
  const {w,d,lifted,h}=bar,shell=bar.shop===PHILLIP_SHELL
  m.box(0,(lifted+h)*.5,0,w,h-lifted,d,shell?white:red,PLASTER)
  m.box(0,h-.011,0,w-.216,.034,d-.236,0x716f64,ROOF)
  m.box(0,lifted+.009,0,w-.074,.042,d-.062,0xe4dfd4,SLATS)
  if(!detail)return
  if(!shell){
    // Exposed square bays in the upper frame of the Petro-Canada canopy.
    for(let i=0;i<8;i++)m.box((i/7-.5)*(w-.215),h+.113,0,.174,.279,d-.067,0x7e4142,STEEL)
    for(let j=0;j<6;j++)m.box(0,h+.112,(j/5-.5)*(d-.144),w-.062,.284,.167,0x824c4b,STEEL)
  }
  for(let i=0;i<4;i++){
    const length=i%2?d:w,offset=i%2?w*.5:d*.5
    m.frame(0,0,0,half*i,()=>{
      if(shell){
        m.box(0,h-.293,offset,length,.233,.094,yellow,PAINT)
        m.box(0,h-.588,offset,length,.154,.148,red)
        m.tube([-length*.5,h-.633,offset+.072],[length*.5,h-.633,offset+.072],.076,.076,red,9,0,false)
      }else m.tube([-length*.5,h-.267,offset-.054],[length*.5,h-.267,offset-.054],.267,.267,0xc7222a,10,0,false)
      if(!gfx||length<10&&i===1)return
      const width=shell?1.132:1.242,x=length<9?0:-length*.5+1.891
      const y=h-(shell?.322:.236),t=width*.871,z=shell?.116:.214
      m.box(x,y,offset+z,width,t,.191,white,PLASTER)
      gfx.poster.sign(m,shell?'Shell crest':'PETRO-CANADA',x,y,offset+z+.104,width*.98,t*.978,0,white,red,'shop')
    })
  }
  downlights(bar,(x,z)=>{
    m.box(x,lifted-.024,z,.439,.038,.322,steel,STEEL)
    m.box(x,lifted-.046,z,.368,.024,.255,white,LIGHT)
  })
}

// The photographed automatic wash contains an overhead gantry, a narrow
// centre track and a pair of green-lit guides, with daylight at both ends.
function carWash(m:Batch,detail:number,gfx?:Graphics){
  const {u,v,w,half:gap,back,front,h,clear,base}=wash
  const [x,z]=fuelPoint(u,v),depth=front+back,centre=(front-back)*.5
  m.frame(x,base,z,fuelYaw,()=>{
    m.box(0,(h+clear)*.5,centre,w,h-clear,depth,white,PLASTER)
    m.box(0,h,centre,w-.199,.047,depth-.224,0x6c695e,ROOF)
    for(const s of [-1,1]){
      const edge=s>0?front:back,thick=edge-gap
      m.box(0,(clear-.527)*.5,s*(gap+thick*.5),w,clear+.527,thick,0xe3e0d5,PLASTER)
      m.box(0,1.473,s*(gap-.022),w-.146,3.352,.062,0xd6dacf,STEEL)
      m.box(0,.391,s*edge,w,.789,.058,0xb6aa96,BRICK)
      m.box(0,h-.318,s*edge,w,.192,.082,yellow)
      m.box(0,h-.476,s*edge,w,.119,.135,red)
      if(!detail)continue
      m.box(0,clear-.158,s*.584,w-.742,.118,.127,steel,STEEL)
      m.box(0,.024,s*.931,w-.529,.069,.083,steel,STEEL)
      m.box(0,.113,s*(gap-.127),w,.224,.291,0x8c9391,STONE)
      for(let j=-3;j<=3;j++){
        m.box(j*3.093,clear-.057,s*1.681,.421,.058,.233,white,LIGHT)
        m.box(j*3.093,1.56,s*(gap-.095),.048,3.11,.095,0xb4b9b6,STEEL)
      }
      m.frame(w*.5*s,0,0,half*s,()=>{
        m.box(0,clear-.048,.069,2*gap+.169,.136,.197,steel,STEEL)
        for(const a of [-1,1]){
          m.box(a*(gap-.008),1.518,.068,.182,3.205,.169,steel,STEEL)
          m.post(a*(gap-.312),-.096,.51,.994,.094,yellow,8,.094,STEEL)
          if(gfx&&a===1)gfx.poster.sign(m,s>0?'ENTER':'EXIT',gap+.828,2.165,.063,1.122,.374,0,s>0?0x285638:red,white)
        }
        if(gfx)gfx.poster.sign(m,'Car Wash',0,clear+.227,.043,2.334,.407,0,white,red)
      })
    }
    if(!detail)return
    for(const end of [-1,1])for(const v of [-1,1])
      m.box(end*4.279,h+.083,v*.931,.192,.153,2.196,white,STEEL)
    m.box(0,clear-.014,centre,w-.213,.029,depth-.222,0xbfc3bd,SLATS)
    for(const a of [-6.491,5.83]){
      m.box(a,2.862,0,.347,.327,4.229,white,STEEL)
      m.box(a,2.733,0,.369,.113,3.853,steel)
      for(const s of [-1,1]){
        m.box(a,1.176,s*2.031,.411,2.306,.179,white,STEEL)
        m.box(a,1.204,s*1.923,.279,2.239,.075,0x22e6a3,LIGHT)
        m.tube([a,2.271,s*2.039],[a,2.728,s*1.681],.124,.088,white,7,0,false)
        m.tube([a,2.271,s*1.923],[a,2.693,s*1.575],.082,.073,0x28d099,6,LIGHT,false)
      }
    }
    // Window bays along the south face, looking back into the wet bay.
    for(let i=0;i<5;i++){
      const a=1.291+i*1.465
      m.box(a,1.647,front+.059,1.498,1.412,.063,white)
      m.face(a,1.647,front+.104,1.379,1.286,0x5b7c89,GLASS)
    }
    if(gfx){
      gfx.poster.sign(m,'Shell',-7.376,2.096,front+.062,2.442,.87,0,white,red,'shop')
      gfx.poster.sign(m,'Car Wash',-4.087,2.096,front+.061,3.649,.83,0,white,red)
    }
  })
}

export function fuelSkin(m:Batch,l:Layout,detail:number,gfx?:Graphics){
  if(l.b.id===PHILLIP_WASH)return carWash(m,detail,gfx)
  const bar=gasBars.find(q=>q.id===l.b.id)
  if(!bar)return
  const [x,z]=fuelPoint(bar.u,bar.v)
  m.frame(x,l.b.base,z,bar.yaw,()=>fascia(m,bar,gfx,detail))
}

function nozzle(m:Batch,x:number,z:number,interactive:boolean){
  const tube=(p:V,q:V)=>m.tube(p,q,.023,.022,black,6)
  for(const s of [-1,1]){
    m.frame(x,0,z,s*half,()=>{
      if(!interactive||s<0){
      const grip=.417
      let a:V=[grip,1.931,.329]
      for(const b of [[.622,1.685,.425],[.663,.768,.476],[.551,.474,.45],[.354,.493,.422],[.298,.916,.37],[grip,1.153,.357]] as V[]){
        tube(a,b);a=b
      }
      m.box(grip,1.232,.345,.068,.281,.088,0x31794f)
      }
      m.box(-.132,1.113,.319,.312,.047,.035,0xefefdb)
      for(const [i,color] of [0xe0a33b,0xd74c37,0x288fa6].entries())
        m.box(-.235+.109*i,1.216,.327,.092,.062,.026,color)
    })
  }
}

function pumps(site:CampusProps,bar:Bar){
  const {rows,u,v,yaw,d,base,lifted,pump}=bar,shell=bar.shop===PHILLIP_SHELL
  const [x,z]=fuelPoint(u,v)
  for(const [i,row] of rows.entries()){
    const [a,b]=local(x,z,yaw,row,0),y=site.plan.terrain.at(a,b),h=lifted+base-y
    const depth=d-.517
    const solid=(z:number,w:number,d:number,h:number)=>{
      site.physics.outdoor.box(...local(a,b,yaw,0,z),w,d,yaw,y-.209,h+.209)
    }
    solid(0,1.104,depth,.148)
    solid(0,.661,.734,h)
    for(const s of [-1,1]){
      solid(pump*s,.885,1.279,2.273)
      solid((depth/2-.197)*s,.245,.257,.939)
    }
    site.add(a,b,m=>m.frame(a,y,b,yaw,()=>{
      m.box(0,-.054,0,1.108,.383,depth,0xb4b4ae,STONE)
      m.box(0,h*.5,0,.594,h,.676,white,PLASTER)
      m.box(0,.668,0,.648,1.079,.718,steel,STEEL)
      for(const s of [-1,1]){
        const p=pump*s
        gasPump(m,0,p,shell?yellow:red,shell?red:black)
        nozzle(m,0,p,!shell&&i===0&&s===1)
        m.post(0,.115,(depth/2-.197)*s,.843,.103,shell?yellow:steel,9,.093,STEEL)
        const n=2*i+(s===1?2:1)
        for(const t of [-1,1])site.gfx.poster.sign(m,String(n),t*.351,1.947,p,.355,.283,t*half,shell?red:black,white)
      }
    }))
  }
}

function pylon(site:CampusProps,shell:boolean){
  const [x,z]=shell?fuelPoint(-14.462,-12.577):fuelPoint(-15.27,24.55)
  const a=fuelYaw-(shell?.77:2.316),y=site.plan.terrain.at(x,z),h=shell?5.74:5.51
  site.physics.outdoor.box(x,z,1.927,.629,a,y-.124,h+.17)
  site.add(x,z,m=>m.frame(x,y,z,a,()=>{
    m.box(0,.121,0,2.039,.421,.856,0xbbbaa9,STONE)
    m.box(0,(h-3.68)/2,0,.843,h-3.68,.391,0x747677,STEEL)
    m.box(0,h-1.864,0,1.867,3.741,.446,white,PLASTER)
    m.box(0,h-1.604,0,1.891,.103,.482,shell?yellow:red)
    for(const side of [-1,1])m.frame(0,0,0,side<0?pi:0,()=>{
      const {poster}=site.gfx
      poster.sign(m,shell?'Shell crest':'PETRO-CANADA',0,h-.79,.231,1.68,1.499,0,white,red,'shop')
      poster.sign(m,shell?'V-Power':'Tim Hortons',0,h-2.012,.23,1.743,.612,0,red,white,'shop')
      poster.sign(m,shell?'Select':'Convenience Store',0,h-2.657,.231,1.741,.607,0,shell?white:0x265382,shell?red:white,'shop')
      poster.sign(m,shell?'Car Wash':'Drive Thru',0,h-3.324,.231,1.74,.442,0,shell?yellow:red,shell?black:white)
    })
  }))
}
export function forecourts(site:CampusProps){
  for(const bar of gasBars)if(site.plan.layouts.some(l=>l.b.id===bar.id&&l.b.city?.style==='fuel')){
    const [x,z]=fuelPoint(bar.u,bar.v)
    downlights(bar,(u,v)=>{
      const [a,b]=local(x,z,bar.yaw,u,v)
      site.gfx.air?.add(a,bar.base+bar.lifted-.046,b,7.1,.793)
    })
    pumps(site,bar)
    pylon(site,bar.shop===PHILLIP_SHELL)
  }
}
