import {label as words} from './things/localized-text-system/city.ts'
import {local,type Ring} from './geo.ts'
import {Batch,BOARD,PLASTER,SLATS,STEEL,STONE,TILE,WOOD,tint} from './mesh.ts'
import {light,type Skin} from './park-club-kit.ts'
import {kitchen,servery,serveryHall} from './park-club-plan.ts'
import {fixture,picnicTable} from './park-kit.ts'
import {hip} from './park-roof.ts'
import type {Room} from './room.ts'
import type {CampusProps} from './site.ts'

// West Servery. The three serving windows wrap around the outer corner.
// The lower adjoining roof shelters the public washrooms and apron.
const pi=Math.PI,half=pi*.5,bark=0x705039,block=0xe5e4df,trim=0x333331
const green=0x38765b,cream=0xe3dfce,metal=0xb8bdc0,stainless=0xadb2af
const columns:Ring=[[-8.99,-3.631],[-8.99,1.46],[-8.99,6.39],[-4.169,6.39],[.732,6.39],
  [.732,-6.663],[4.815,-6.663],[9.067,-6.663],[9.067,-1.667],[9.067,3.492],[3.973,3.492]]
const wash=[3.666,-1.798,8.944,7.739]

function servingWindows(m:Batch,glass:Batch,w:number,yaw:number,near:boolean){
  const step=1.964,opening=1.447
  for(const [h,y] of [[1.001,.413],[.482,2.889]])m.box(0,y,0,w,h,.182,block,PLASTER)
  for(let j=-1;j<=1;j++){
    const x=j*step
    m.frame(x,0,0,0,()=>{
      const [a,b,c]=m.world(0,1.794,0)
      glass.face(a,b,c,opening,1.812,0xc4d6d5,0,yaw)
      for(const s of [-1,1])m.box(s*opening*.5,1.791,0,.065,1.823,.163,trim,STEEL)
      m.box(0,1.467,0,opening,.073,.146,trim)
      m.box(0,1.187,0,.051,.542,.117,trim)
      for(const y of [.937,2.641])m.box(0,y,0,opening,.061,.148,trim)
      if(!near)return
      m.box(0,.866,.081,opening+.168,.083,.309,cream)
      m.box(0,2.31,-.034,opening-.065,.616,.019,0xe0dbca)
      for(let i=-1;i<=2;i++){
        const start=(i-1)*.342
        m.tube([start,i%2?2.611:2.034,.061],[start+.342,i%2?2.034:2.611,.061],.017,.017,trim)
      }
      for(const s of [-1,1]){
        m.box(s*.808,2.056,.142,.103,1.898,.122,bark,WOOD)
        m.tube([s*.812,2.51,.176],[s*.812,3.041,.662],.066,.066,bark,4,WOOD)
      }
    })
  }
  for(const s of [-1,1]){
    m.box(s*step*.5,1.798,0,step-opening,1.82,.185,block,PLASTER)
    const right=step+opening*.5
    m.box(s*(right+w*.5)*.5,1.79,0,w*.5-right,1.837,.192,block,PLASTER)
  }
}

function terrace(m:Batch,near:boolean){
  m.box(2.79,-.216,-3.076,24.516,.395,15.971,0x897356,BOARD)
  m.box(-3.82,-.222,1.445,12.659,.401,12.426,0x90836a,BOARD)
  // Retain the high end of the picnic terrace above the service drive.
  m.box(14.891,-1.947,-3.07,.317,3.596,15.884,0x9b9280,STONE)
  m.box(13.218,-1.874,4.761,3.504,3.461,.251,0x8a8171,STONE)
  m.frame(15.071,-3.169,-1.413,half,()=>{
    m.box(0,1.313,0,3.823,2.628,.073,trim,STEEL)
    m.box(0,1.243,.047,3.584,2.457,.056,0x76847b,SLATS)
    for(let j=1;j<8;j++)m.box(0,.321*j,.077,3.542,.018,.014,0x505850)
    m.box(0,2.794,.09,.867,.141,.207,cream)
  })
  for(const s of [-1,1]){
    const z=-1.413+s*3.358
    for(let j=0;j<11;j++){
      const h=3.247-.193*j
      m.box(15.486+j,-3.877+h*.5,z,1.018,h,.298,0x928e84,STONE)
      m.box(15.486+j,-3.88+h,z,1.025,.089,.384,0xb6afa1,STONE)
    }
  }
  for(let i=0;i<=12;i++)m.box(14.917,.551,-10.947+i*1.311,.089,1.126,.092,bark,WOOD)
  for(const h of [.247,.673,1.118])m.box(14.917,h,-3.091,.103,.094,15.843,bark,WOOD)
  for(const z of [4.737,-10.929])for(const h of [.247,.673,1.118])m.box(13.071,h,z,3.709,.087,.098,bark,WOOD)
  for(const z of [4.737,-10.929])for(let i=0;i<3;i++)m.box(11.257+1.216*i,.551,z,.089,1.126,.092,bark,WOOD)
  if(near){
    for(let i=0;i<86;i++){
      const z=-10.96+.148*i
      m.box(2.773,-.027,z,24.474,.048,.144,tint(0x98805e,.91+.025*(i%7)),WOOD)
    }
  }
  for(const [u,v] of columns){
    m.frame(u,0,v,0,()=>{
      m.box(0,1.386,0,.143,2.921,.144,bark,WOOD)
      m.box(0,.094,0,.171,.213,.177,0x534b42,STEEL)
      if(!near)return
      for(let k=0;k<4;k++){
        const yaw=k*half
        const [x,z]=local(u,v,yaw,0,.529)
        if(x< -9.355||x>9.77||z>6.77||z< -7.117)continue
        m.frame(0,0,0,yaw,()=>{
          const c=u>1?cream:bark
          m.tube([0,2.197,0],[0,2.784,.533],.057,.057,c,4)
        })
      }
    })
  }
  m.frame(-4.112,0,1.392,0,()=>{
    hip(m,12.406,12.396,2.857,.782,green,true,3.118)
    m.box(0,3.816,0,6.161,.443,6.156,green,SLATS)
    hip(m,6.366,6.347,4.018,.792,green,true)
    for(const s of [-1,1]){
      m.box(0,2.754,s*5.027,10.034,.157,.181,bark,WOOD)
      m.box(s*4.89,2.754,0,.181,.157,10.164,bark,WOOD)
    }
  })
  m.frame(4.817,0,-1.486,half,()=>{
    hip(m,12.568,10.816,2.807,.681,green,true,2.214)
    for(let j=-1;j<=1;j++){
      m.post(j*1.644,3.48,.61,.324,.119,metal,10)
      m.post(j*1.644,3.793,.61,.041,.173,metal,10)
    }
  })
  const [u,v,w,d]=wash
  m.box(u,1.246,v,w,3.58,d,0xcfcbbf,PLASTER)
  m.box(u,.214,v,w+.047,.449,d+.053,0xa19c91,STONE)
  if(!near)return
  for(let j=1;j<14;j++)for(const s of [-1,1]){
    m.box(u,.215*j,v+s*d*.5,w,.006,.011,0xb0aea5)
    m.box(u+s*w*.5,.215*j,v,.011,.006,d,0xb0aea5)
  }
  for(const [x,z,yaw] of [[2.726,2.102,0],[5.633,2.102,0],[8.173,-1.138,half],[3.629,-5.688,pi]]){
    m.frame(x,0,z,yaw,()=>{
      m.box(0,1.112,0,1.252,2.31,.134,cream)
      m.box(0,1.071,.074,1.076,2.174,.071,0x66452e,WOOD)
      m.box(0,1.527,.114,.387,.106,.019,cream)
      m.box(.431,1.124,.153,.071,.137,.077,metal,STEEL)
      m.box(.394,1.146,.206,.173,.036,.043,metal,STEEL)
    })
  }
}

export const serverySkin:Skin=(m,glass,l,gfx,near)=>{
  const y=l.b.base
  m.frame(servery.x,y,servery.z,servery.yaw,()=>terrace(m,near))
  m.frame(kitchen.x,y,kitchen.z,kitchen.yaw,()=>{
    m.box(0,-.164,0,6.594,.336,6.245,0xafa99e,STONE)
    m.frame(-3.226,0,0,-half,()=>servingWindows(m,glass,6.126,kitchen.yaw-half,near))
    m.frame(0,0,-3.056,pi,()=>servingWindows(m,glass,6.462,kitchen.yaw+pi,near))
    m.box(3.226,1.507,0,.171,3.149,6.108,block,PLASTER)
    const door=l.doors[0]
    const center=local(0,0,-kitchen.yaw,door.x-kitchen.x,door.z-kitchen.z)[0]
    for(const s of [-1,1]){
      const start=center+s*door.w*.5,end=s*3.226
      m.box((start+end)*.5,1.547,3.056,Math.abs(end-start),3.188,.184,block,PLASTER)
    }
    m.box(center,2.995,3.056,door.w,.566,.194,block,PLASTER)
    m.box(center,3.01,3.195,1.367,.254,.127,bark)
    gfx.poster.sign(m,'Servery',center,3.01,3.263,1.123,.218,0,bark,cream)
    gfx.poster.sign(m,'EXIT',center,2.934,2.939,.543,.174,pi,0x266651,cream)
  })
}

function counters(r:Room){
  const {m}=r
  const shelf=(x:number,z:number,w:number,yaw:number)=>{
    r.block(x,z,w,.614,yaw,.939)
    m.frame(x,0,z,yaw,()=>{
      m.box(0,.076,0,w,.148,.516,0x373635)
      m.box(0,.464,-.227,w,.808,.066,0x8e9294)
      const bays=Math.ceil(w/.863)
      for(let i=0;i<=bays;i++)m.box(w*(i/bays-.5),.497,0,.036,.788,.567,0xe0ded4)
      for(const h of [.146,.513])m.box(0,h,0,w,.04,.573,0xcdcfc9)
      m.box(0,.903,0,w+.051,.061,.661,stainless,STEEL)
      m.box(0,.978,-.31,w,.128,.021,stainless,STEEL)
    })
  }
  shelf(-2.799,0,5.87,half)
  shelf(.324,-2.627,5.525,0)
  shelf(2.803,-1.814,.913,-half)
  shelf(2.803,-.019,.904,-half)
  m.frame(2.791,0,-.928,-half,()=>{
    m.box(0,.433,0,.871,.862,.641,0xe2e2df)
    m.box(0,.381,.319,.705,.39,.03,0x687177)
    m.box(0,.681,.362,.761,.051,.066,metal,STEEL)
    m.box(0,.896,0,.886,.073,.667,0xf2f1e7)
    m.box(0,1.043,-.289,.873,.253,.069,0xe2e2df)
    for(const s of [-1,1])for(const k of [-1,1]){
      m.post(s*.216,.928,k*.14,.014,.112,trim,14)
      m.tube([s*.252+k*.061,1.065,-.258],[s*.252+k*.061,1.065,-.211],.036,.041,cream)
    }
  })
  r.block(2.791,-.928,.641,.871)
  for(const [x,z,yaw] of [[2.699,.937,-half],[-2.646,2.489,pi]]){
    m.frame(x,0,z,yaw,()=>{
      m.box(0,1.031,0,.898,2.053,.797,0xdee1dd)
      m.box(0,.071,0,.852,.126,.833,trim)
      if(x>0){
        m.box(0,1.008,.419,.87,1.706,.105,trim)
        m.face(0,.997,.476,.733,1.534,0x647474)
        for(let i=0;i<4;i++)m.box(0,.433+i*.293,.48,.726,.028,.022,stainless)
      }else{
        for(const [h,d] of [[.768,1.316],[1.729,.544]])m.box(0,h,.459,.868,d,.122,0xebeae2)
        m.box(.358,1.178,.563,.046,.554,.073,cream)
        m.box(.358,1.675,.563,.046,.317,.073,cream)
      }
    })
    r.block(x,z,.887,.992,yaw,2.131)
  }
}

function island(r:Room){
  const m=r.m
  r.block(-.318,.111,2.214,1.453,0,.987)
  m.frame(-.318,0,.111,0,()=>{
    m.box(0,.061,0,1.976,.129,1.26,trim)
    m.box(0,.482,0,2.106,.761,1.323,0xdadad2)
    for(const s of [-1,1])for(let i=-1;i<=1;i++){
      m.box(i*.651,.497,s*.672,.638,.734,.03,0xe4e3dc)
      m.box(i*.651+.244,.723,s*.713,.019,.147,.035,metal,STEEL)
    }
    m.box(0,.892,0,2.29,.069,1.458,stainless,STEEL)
    for(const x of [-.67,-.186]){
      m.box(x,.933,.348,.451,.021,.467,0xd4d8d5,STEEL)
      m.box(x,.939,.348,.404,.014,.409,0x566165)
      m.post(x,.947,.345,.006,.04,0x2e373c,8)
    }
    m.post(-.418,.929,.068,.224,.019,metal,9)
    m.tube([-.418,1.137,.068],[-.418,1.187,.196],.018,.018,metal,9)
    m.tube([-.418,1.187,.196],[-.418,1.171,.292],.018,.018,metal,9)
    for(const s of [-1,1])m.post(-.418+s*.087,.933,.073,.056,.028,metal)
    m.box(.674,.94,.251,.618,.026,.396,0xdfe0d7,STEEL)
    for(let i=-1;i<=1;i++)for(const j of [-1,1]){
      const x=.674+i*.189,z=.251+j*.089
      m.post(x,.946,z,.035,.069,0xbc7734,13,.06)
      for(let k=0;k<6;k++)m.post(x+.042*Math.sin(k*3.27),.98,z+.044*Math.cos(k*2.639),.006,.009,0x5c3425,6)
    }
  })
  r.counter(words('park-servery.counter.take-a-cookie'),.361,1.211,'snack')
}

export function serveryInterior(r:Room){
  const {m}=r
  r.h=2.947
  r.zone('Servery',.305,1.363,7.13,8.97)
  m.horizontal(0,0,0,6.455,6.117,0xd4b189,TILE,0,[0,0,14.422,13.676])
  m.box(0,2.991,0,6.402,.086,6.092,0xf3f3ef,PLASTER)
  for(let i=-5;i<=5;i++){
    m.box(i*.606,2.939,0,.014,.011,6.012,0xbfc2bd)
    m.box(0,2.939,i*.598,6.27,.011,.014,0xbfc2bd)
  }
  for(const s of [-1,1]){
    for(const v of [-1,1])light(m,1.513*s,2.934,1.497*v,1.163,.574)
  }
  m.post(-.561,.925,-.392,2.036,.019,metal)
  counters(r)
  island(r)
}

export function serveryGround(site:CampusProps){
  if(!site.plan.layouts.some(l=>l.b.id===serveryHall&&l.b.visit))return
  const {at,yaw}=servery
  for(const [u,v] of columns){
    const p=at(u,v)
    site.physics.outdoor.box(...p,.173,.17,yaw,5.42,3.323)
  }
  site.physics.outdoor.box(...at(wash[0],wash[1]),wash[2],wash[3],yaw,5.358,3.604)
  for(const [x,z] of [[-7.635,-9.14],[-4.517,-9.14],[-1.619,-9.14],[2.499,-9.126],[5.58,-9.126],
    [-4.27,-5.956],[-1.294,-5.956],[-11.583,-4.784],[-11.417,3.551],[-11.115,-7.359]]){
    picnicTable(site,at(x,z),yaw)
  }
  for(const v of [-7.79,-4.217])picnicTable(site,at(12.788,v),yaw+half,false,2.14,5.679)
  site.physics.outdoor.box(...at(14.934,-3.093),.341,15.874,yaw,1.786,5.04)
  for(const z of [4.737,-10.929])site.physics.outdoor.box(...at(13.07,z),3.81,.185,yaw,1.786,5.04)
  for(const s of [-1,1])site.physics.outdoor.box(...at(20.461,-1.413+s*3.358),10.979,.345,yaw,1.276,4.314)
  for(const [i,u] of [-9.847,-9.156].entries())fixture(site,at(u,5.273),yaw,m=>{
    const c=i?0x22292b:0x17579f
    m.post(0,0,0,.843,.277,c,9,.344)
    m.post(0,.842,0,.07,.364,c,9)
  })
}
