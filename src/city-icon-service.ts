import {label as words,relabel} from './things/localized-text-system/city.ts'
import {assembly} from './city-counter.ts'
import {Batch,BOARD,GLASS,LIGHT,PANEL,PLASTER,SLATS,STEEL,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import {gridLights,shopShell,white,black} from './shoproom.ts'
import {service} from './foodrow.ts'
import {local,type Pt} from './geo.ts'
import type {Room} from './room.ts'
import type {Tenant} from './shops-plan.ts'

const brass=0xd8ad54,navy=0x1d3149,linen=0xe8e0ce,glass=0x78969e
const smoke=0x3d4653,teal=0x4d8b91,wood=0x8a6443

export function wall(r:Room,a:Pt,b:Pt,finish=ivory,h=r.h){
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
  r.m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,yaw,()=>{
    r.m.box(0,h/2,0,w,h,.118,finish,PLASTER)
    r.m.box(0,.07,0,w,.14,.144,smoke,STEEL)
  })
  r.wall(a,b,.076,h)
}
function terminal(m:Batch,x:number,z:number,y:number=1){
  m.box(x,y+.02,z,.242,.033,.192,smoke)
  m.box(x,y+.145,z,.056,.244,.041,black)
  m.box(x,y+.319,z,.543,.333,.05,black)
  m.face(x,y+.318,z-.029,.491,.288,0x73a8c4,LIGHT,pi)
  m.box(x,y+.018,z-.197,.411,.036,.127,smoke)
}
export function chairs(r:Room,x:number,z:number,yaw:number,n:number){
  for(let j=0;j<n;j++){
    const [u,v]=local(x,z,yaw,(j-(n-1)/2)*.912,0)
    r.prop('seat-blue',u,v,yaw)
    r.block(u,v,.846,.704,yaw,.749,false)
  }
}

// This is an architectural reconstruction of the published 330 Phillip
// office plan. Keep the waiting area's door axis and the hall clear.
function dental(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.161,-8.84,0xc5b493,WOOD,0xecebe4,0xe9e6e3)
  gridLights(r,-.04,.029,8.896,17.279,5,8,0xfdfcfa)
  const dividers=[5.726,2.747,-.376,-3.387]
  for(const z of dividers)wall(r,[-4.493,z],[-1.214,z])
  for(const [i,z] of [7.402,4.234,1.182,-1.926].entries()){
    const a=-4.113
    service(r,a,z,2.238,half,0xbebdb7,white)
    for(const k of [-1,1]){
      m.box(a,1.955,z+k*.509,.47,.73,.959,white,PANEL)
      m.box(a+.251,1.687,z+k*.509,.052,.17,.033,silver)
    }
    m.box(a+.037,.991,z-.43,.381,.034,.561,silver,STEEL)
    m.box(a+.031,1.033,z-.43,.297,.018,.452,0x757678)
    if(i===0){
      m.box(-2.706,.731,z,1.93,.091,.788,wood,BOARD)
      terminal(m,-2.637,z,.781)
      r.prop('swivel',-2.75,z-.542,0)
      r.block(-2.706,z,1.92,1.67,0,.792)
      r.zone('Consultation',-2.787,z,3.029,2.67)
    }else{
      // Reclining treatment chairs, a pivoting lamp and the wall display.
      m.box(-2.561,.16,z,.556,.32,.922,white)
      m.post(-2.561,.281,z,.331,.138,silver,12)
      m.box(-2.561,.611,z,.758,.167,1.41,teal,UPHOLSTERY)
      m.box(-2.561,.729,z-.723,.704,.169,.568,teal,UPHOLSTERY)
      m.box(-2.56,.852,z-.986,.49,.145,.362,teal,UPHOLSTERY)
      m.post(-1.951,.136,z-.593,1.56,.041,white,8)
      m.tube([-1.951,1.691,z-.593],[-2.462,1.896,z-.167],.043,.043,white,9)
      m.post(-2.462,1.79,z-.167,.148,.176,white,10)
      m.post(-2.462,1.774,z-.167,.024,.153,0xeef6f6,10,.153,LIGHT)
      m.box(-2.637,1.631,z+1.286,1.502,.912,.089,black)
      m.face(-2.637,1.636,z+1.239,1.411,.841,0x4b7681,GLASS,pi)
      r.block(-2.532,z-.061,1.337,2.032,0,1.261)
      wall(r,[-1.102,z+.12],[-1.102,z+1.318],linen,1.21)
    }
  }
  wall(r,[-1.103,8.933],[-1.103,7.293])
  wall(r,[-1.103,7.293],[-1.103,5.747],navy)
  r.label(t.sign,-1.033,1.747,6.465,1.332,.272,half,navy,white,'shop')
  wall(r,[2.083,4.784],[4.479,4.784])
  wall(r,[2.083,2.128],[2.083,4.784])
  wall(r,[.36,2.127],[1.984,2.127])
  wall(r,[.369,2.127],[.369,4.45],white,1.05)
  wall(r,[.374,-2.65],[.374,1.229])
  wall(r,[.374,1.229],[1.92,1.229])
  wall(r,[1.921,-2.65],[1.921,1.229])
  wall(r,[.377,-8.791],[.377,-4.008])
  wall(r,[-4.446,-5.326],[-1.123,-5.326])
  wall(r,[-1.12,-8.791],[-1.12,-5.326])
  wall(r,[-1.118,-3.466],[-1.118,-4.216])
  m.box(-.413,1.136,-5.281,1.291,2.271,.102,wood,WOOD)
  m.box(-.413,2.706,-5.282,1.488,.906,.124,white)
  m.box(-.013,1.066,-5.207,.181,.043,.121,silver,STEEL)
  r.wall([-1.12,-5.281],[.376,-5.281])
  r.label('STAFF',-.41,1.657,-5.225,.451,.159,0,navy,ivory)
  service(r,1.198,4.456,1.71,0,0x806449,white)
  terminal(m,.966,4.478)
  r.patron('counter',1.09,3.568,0)
  m.box(1.19,2.399,2.227,1.532,.418,.069,navy)
  r.label('RECEPTION',1.19,2.403,2.27,1.468,.353,0,navy,white)
  for(const [i,h] of [.613,.441,.271].entries())m.post(2.714,r.h-.035*(i+1),7.216,.034,h,i===2?0xffefce:white,20,h,i===2?LIGHT:0)
  chairs(r,3.939,6.608,-half,3)
  r.plant(3.992,8.497,true,.837)
  r.zone('Reception',1.996,6.611,4.984,4.776)

  deskBell(r,1.783,4.594)
}
export function deskBell(r:Room,x:number,z:number,a=0){
  const {m}=r
  m.post(x,.982,z,.047,.115,navy,14)
  m.post(x,1.026,z,.078,.097,brass,14,.044,STEEL)
  const bell=new Batch()
  bell.post(0,0,0,.067,.021,black,8)
  bell.post(0,.064,0,.019,.039,brass,12)
  const button=assembly(r,bell,x,1.094,z,'Reception bell')
  let elapsed=2
  const [u,v]=r.world(...local(x,z,a,-.01,.319))
  r.activity.interact(u,r.y,v,words('city-icon-service.action.ring-the-desk-bell'),note=>{
    if(elapsed<.293)return
    elapsed=0
    note(1318,.025,.447,.189)
    note(2638,.028,.297,.071)
  },1.842)
  r.activity.animate(dt=>{
    if(elapsed>=.293)return
    elapsed=Math.min(.293,elapsed+dt)
    button.position.y=1.094-.051*Math.sin(pi*elapsed/.293)
  })
}

function glasses(m:Batch,x:number,y:number,z:number,c:number){
  for(const s of [-1,1]){
    const a=x+.046*s
    m.box(a,y,z,.081,.058,.014,c)
    m.face(a,y,z+.008,.066,.041,0x597486,GLASS)
    m.box(x+.082*s,y+.012,z-.049,.011,.009,.099,c)
  }
  m.box(x,y+.014,z,.032,.011,.016,c)
}
function eyewear(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.269,-5.718,0xc5a77c,BOARD,white,0xf6f4ec)
  gridLights(r,0,.319,10.712,11.417,6,6,0xfffae8)
  wall(r,[-1.291,-2.208],[5.479,-2.208],navy)
  wall(r,[-1.291,-5.618],[-1.291,-2.208])
  service(r,2.106,-.914,4.552,0,0x9d8369,0xf9f9f6)
  orderMonitor(r,2.052,-.919)
  r.label(t.sign,2.348,2.521,-2.131,4.158,.729,0,navy,brass,'shop')
  m.box(2.213,2.933,-2.016,5.978,.171,.431,ivory)
  service(r,-.53,2.668,3.352,0,white,0xd4d2bc)
  for(let i=0;i<8;i++)glasses(m,-1.833+i*.372,.993,2.814,i%3===0?brass:navy)
  m.box(-.536,.607,3.099,3.243,.474,.036,glass,GLASS)
  for(let j=0;j<2;j++){
    m.box(-.523,.426+j*.228,3.135,3.174,.023,.137,white)
    for(let i=0;i<10;i++)glasses(m,-1.931+i*.31,.479+j*.228,3.194,[brass,navy,black][i%3])
  }
  // Lit perimeter display, gold fittings and a stepped ceiling rosette.
  for(const [x,z,a,w] of [[-5.354,-.738,half,8.888],[3.92,1.209,-half,3.281],[-3.351,-5.406,0,3.414]]){
    m.frame(x,0,z,a,()=>{
      m.box(0,1.431,0,w,1.993,.116,white)
      m.box(0,.313,.041,w,.639,.39,linen,BOARD)
      const n=Math.floor(w/.39)
      for(let j=0;j<5;j++){
        const y=.747+j*.349
        m.box(0,y,.093,w,.036,.271,0xbfc9cf,STEEL)
        m.box(0,y-.027,.104,w-.082,.019,.064,0xe3f3ff,LIGHT)
        for(let i=0;i<n;i++)glasses(m,((i+.5)/n-.5)*w,y+.068,.179,[brass,black,0x775447,navy][(i*7+j)%4])
      }
    })
    r.block(x,z,w,.424,a,2.367)
  }
  for(let i=0;i<4;i++)m.post(-.509,3.203-i*.069,2.664,.081,1.169-.202*i,white,32)
  m.post(-.509,2.59,2.664,.413,.046,brass,9)
  for(let j=0;j<3;j++)for(let k=0;k<9;k++){
    const x=-.509+(.21-.057*j)*Math.cos(k*.699),z=2.664+(.21-.057*j)*Math.sin(k*.699)
    m.post(x,2.722-j*.123,z,.143,.045,0xffe19e,6,.026,LIGHT)
  }
  for(let i=0;i<3;i++)r.prop('pot',-1.971+i*1.387,2.502,0,.992,.763)
  chairs(r,4.928,4.488,-half,3)
  r.zone(t.name,.353,1.711,10.259,8.449)
  const x=-3.429,z=2.913
  m.post(x,.018,z,.134,.517,navy,19)
  m.post(x,.149,z,.591,.083,brass,12)
  m.post(x,.731,z,.072,.573,navy,24)
  r.block(x,z,1.214,1.214,0,1.763)
  const rack=new Batch()
  for(let i=0;i<4;i++)rack.frame(0,0,0,i*half,()=>{
    rack.box(0,.569,.274,.552,1.122,.072,linen)
    for(let j=0;j<5;j++){
      rack.box(0,.077+j*.206,.339,.537,.028,.16,brass)
      for(const s of [-1,1])glasses(rack,.129*s,.141+j*.206,.397,[0x593d31,black,navy,0x913944][(i+j)%4])
    }
  })
  const display=assembly(r,rack,x,.806,z,'Rotating eyewear stand')
  let elapsed=1,start=0
  const [a,b]=r.world(x,z+.643)
  r.activity.interact(a,r.y,b,words('city-icon-service.action.turn-the-glasses-display'),note=>{
    if(elapsed<1)return
    start=display.rotation.y;elapsed=0
    note(419,.046,.065,0)
    note(571,.042,.055,.612)
  },2.057)
  r.activity.animate(dt=>{
    if(elapsed>=1)return
    elapsed=Math.min(1,elapsed+dt/.664)
    display.rotation.y=start+half*elapsed*elapsed*(3-2*elapsed)
  })
}
function orderMonitor(r:Room,x:number,z:number){
  terminal(r.m,x,z)
  r.patron('counter',x+.088,z-.826,.137)
}

function barberChair(m:Batch){
  m.post(0,0,0,.117,.309,smoke,14,.254,STEEL)
  m.post(0,.099,0,.274,.108,silver,10)
  m.box(0,.412,0,.621,.184,.567,0x17181b,UPHOLSTERY)
  m.box(0,.733,-.283,.631,.607,.169,0x27282a,UPHOLSTERY)
  m.box(0,1.091,-.277,.367,.128,.163,black,UPHOLSTERY)
  for(const s of [-1,1]){
    m.box(s*.327,.486,-.067,.054,.309,.436,silver,STEEL)
    m.box(s*.327,.642,-.023,.091,.073,.529,black,UPHOLSTERY)
    m.box(s*.217,.267,.389,.037,.131,.387,silver,STEEL)
  }
  m.box(0,.201,.563,.524,.063,.227,smoke,STEEL)
}
export function stylingStation(r:Room,x:number,z:number,a:number,patron=false){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,1.719,0,2.237,3.302,.157,wood,BOARD)
    m.box(1.042,1.606,.145,.119,3.27,.329,0x292621,SLATS)
    m.box(0,1.759,.104,1.631,1.731,.084,brass,STEEL)
    m.face(0,1.731,.155,1.557,1.574,0x819a9b,GLASS)
    m.box(0,2.743,.324,1.717,.129,.631,wood,BOARD)
    for(let j=-1;j<=1;j++)m.post(j*.545,2.631,.391,.034,.069,0xffe3b4,9,.069,LIGHT)
    m.box(0,.889,.368,1.937,.103,.658,0x42332b,WOOD)
    m.box(-.646,.41,.247,.663,.824,.539,wood,BOARD)
    for(let j=0;j<3;j++)m.box(-.65,.203+.237*j,.529,.271,.041,.037,silver,STEEL)
    for(let j=0;j<7;j++){
      const u=-.829+j*.109,h=.101+.081*(j%3)
      m.post(u,.942,.321,h,.043,[ivory,navy,smoke][j%3],8)
      m.post(u,.942+h,.321,.045,.026,silver,7)
    }
    m.frame(0,0,1.466,pi,()=>barberChair(m))
  })
  r.block(...local(x,z,a,0,.306),2.077,.851,a,1.292)
  const [u,v]=local(x,z,a,0,1.466)
  r.block(u,v,.742,.704,a,1.186,false)
  if(patron)r.patron('seated',u,v,a+pi)
  else r.seat(u,v,a+pi)
}
function salon(r:Room,t:Tenant){
  const {m}=r
  shopShell(r,3.409,-6.324,0x695847,TILE,0xede2cd,0xf2dfbd)
  gridLights(r,0,.31,8.194,12.48,4,6,0xffecd5)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const [x,z,a]=[side*4.095,-4.874+i*2.299,-half*side]
      stylingStation(r,x,z,a,i===1&&side<0)
    }
  }
  service(r,2.01,4.753,2.881,0,0x453326,0xd8bf92)
  orderMonitor(r,2.612,4.719)
  r.label(t.sign,1.933,.547,5.159,2.282,.495,0,black,brass,'shop')
  // Warm hexagonal lights on the rear wall, repeated above both runs
  // of mirrors in the public salon photos.
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const x=.864*i,y=1.386+j*.993+(i%2)*.492
    for(let k=0;k<6;k++){
      const a=k*pi/3,b=(k+1)*pi/3
      m.tube([x+.553*Math.cos(a),y+.553*Math.sin(a),-6.211],
        [x+.553*Math.cos(b),y+.553*Math.sin(b),-6.211],.034,.034,0xffdda2,6,LIGHT)
    }
  }
  chairs(r,-3.794,4.632,half,3)
  r.zone(t.name,-.107,.025,8.193,12.086)
  barberPole(r,.997,4.817)
}
export function barberPole(r:Room,x:number,z:number){
  const {m}=r
  m.post(x,.986,z,.087,.151,brass,14,.151,STEEL)
  m.post(x,1.644,z,.136,.144,brass,14,.063,STEEL)
  const drum=new Batch()
  const faces=20,bands=14,height=.571
  for(let i=0;i<faces;i++)for(let j=0;j<bands;j++){
    const point=(a:number,b:number):[number,number,number]=>[
      .114*Math.cos(a*2*pi/faces),b*height/bands,.114*Math.sin(a*2*pi/faces)]
    drum.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),[0xae1627,white,navy,white][(i+j)%4])
  }
  const spinner=assembly(r,drum,x,1.073,z,'Counter barber pole')
  let moving=false
  const [u,v]=r.world(x,z+.375)
  const action=r.activity.interact(u,r.y,v,words('city-icon-service.action.start-the-barber-pole'),note=>{
    moving=!moving
    relabel(action,moving?words('city-icon-service.action.stop-the-barber-pole'):words('city-icon-service.action.start-the-barber-pole'))
    note(moving?454:291,.055,.126,0)
  },1.912)
  r.activity.animate(dt=>{if(moving)spinner.rotation.y=(spinner.rotation.y+dt*1.469)%(2*pi)})
}

export function iconService(r:Room,t:Tenant,n:number){
  if(n===6)return dental(r,t)
  if(n===1)return eyewear(r,t)
  if(n===8)return salon(r,t)
}
