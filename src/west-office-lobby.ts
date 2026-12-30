import {mount,sites,positions} from './things/office-furniture/site.ts'
import {weatherPanel} from './west-office-screen.ts'
import {local,random} from './geo.ts'
import {CARPET,LIGHT,PAINT,PANEL,PLASTER,STEEL,TILE,UPHOLSTERY,WOOD,tint,Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {officePoint,officeYaw,officeSill as y,lobbyFront,lobbyMin,lobbyMax,lobbyRear,lobbyHead} from './west-office-plan.ts'

const pi=Math.PI,wood=0xbe7d4c,maple=0xdb9c63,ash=0xb6b1a2,slate=0x636866,metal=0x9aa09c
const navy=0x23354c,cushion=0x33475b,black=0x272729,cream=0xe5dfd4,glass=0x9fbaba,blue=0x15469b
const warm=0xffe4ac
export const officeSeats=[
  [10.276,-2.451,-.18],[8.316,-2.438,.241],[6.647,-1.237,1.612],
  [7.605,.137,2.862],[9.619,.172,-2.882]
]
function chair(m:Batch){
  for(const side of [-1,1])for(const t of [-1,1]){
    m.post(.318*side,.006,.32*t,.084,.035,black,7)
    m.post(.318*side,.082,.32*t,.119,.019,metal,6)
  }
  m.box(0,.232,0,.741,.232,.762,navy,UPHOLSTERY)
  m.box(0,.404,.049,.639,.163,.646,cushion,UPHOLSTERY)
  m.box(0,.564,-.299,.753,.539,.171,navy,UPHOLSTERY)
  m.box(0,.653,-.216,.611,.294,.101,cushion,UPHOLSTERY)
  for(const side of [-1,1]){
    m.box(side*.333,.425,.003,.134,.493,.721,navy,UPHOLSTERY)
    m.box(side*.333,.642,.002,.128,.071,.693,cushion,UPHOLSTERY)
  }
  m.post(.342,.695,.112,.029,.172,wood,14,.172,WOOD)
}
function lounge(site:CampusProps,m:Batch){
  const bar=site.physics.outdoor
  for(const [u,v,yaw] of officeSeats){
    m.frame(u,0,v,yaw,()=>chair(m))
    const [x,z]=officePoint(u,v)
    site.seat(x,y,z,officeYaw+yaw)
    bar.box(x,z,.785,.743,officeYaw+yaw,y-.043,.869,false)
  }
  for(const [x,z,r] of [[9.2,-1.066,.476],[8.331,-1.23,.343]]){
    for(const t of [0,pi*2/3,-pi*2/3]){
      const p=local(x,z,t,r*.72,0)
      m.post(p[0],0,p[1],.429,.028,slate,6)
    }
    m.post(x,.417,z,.054,r,maple,18,r,WOOD)
    bar.circle(...officePoint(x,z),r,y-.045,.501,false)
  }
}
function desk(site:CampusProps,m:Batch,g:Batch){
  // Lacquered front, individually capped fixings, glass top, two monitors
  // and suspended light shelf facing the cluster of five lounge chairs.
  const u=12.421,v=2.037,w=5.583
  m.frame(u,0,v,-pi/2,()=>{
    m.box(0,.492,-.473,w,.99,.899,wood,WOOD)
    m.box(0,.523,-.037,w,.982,.158,blue,PAINT)
    m.box(0,1.043,-.131,w+.115,.054,.421,glass,STEEL)
    for(const t of [-1,1]){
      m.box(t*(w/2+.198),.404,-.509,.401,.774,.713,maple,WOOD)
      for(let i=0;i<10;i++)m.box(w*(i/9-.5)*.956,.523+t*.412,.059,.027,.027,.027,metal,STEEL)
    }
    m.box(0,2.627,-.436,w+.514,.149,.876,maple,WOOD)
    for(const a of [-2.687,-.821,.821,2.687]){
      m.post(a,2.706,-.422,1.011,.015,slate,6)
      m.post(a,2.536,-.422,.021,.067,warm,9,.067,LIGHT)
    }
    for(const t of [-1,1]){
      m.post(t*1.174,1.011,-.459,.281,.029,black)
      m.box(t*1.174,1.264,-.446,.606,.344,.073,black)
      m.face(t*1.174,1.264,-.482,.557,.31,0x436674,LIGHT,pi)
    }
    for(const x of [-2.474,-.694,1.041])m.box(x,1.471,-.258,.025,.824,.043,silver,STEEL)
    m.box(-.723,1.899,-.258,3.54,.037,.047,silver,STEEL)
  })
  g.frame(u,y,v,-pi/2,()=>g.face(-.723,1.484,-.258,3.52,.804,glass))
  const bar=site.physics.outdoor
  bar.box(...officePoint(u+.491,v),1.012,w+.795,officeYaw,y-.063,1.182)
  bar.line(officePoint(u+.174,v-1.042),officePoint(u+.174,v+2.486),.04,y+.867,y+1.916,false)
  m.box(16.312,.397,1.764,.846,.783,5.73,wood,WOOD)
  bar.box(...officePoint(16.312,1.764),.846,5.73,officeYaw,y-.132,.956)
  const staff=new Batch()
  for(const z of positions)staff.frame(13.758,0,z,-pi/2,()=>chair(staff))
  sites.set(site.physics,mount(site.physics,staff.mesh(site.gfx.walls)))
}
const silver=0xc2c4c2
function lift(m:Batch,x:number){
  m.box(x,1.115,lobbyRear+.069,1.849,2.252,.083,slate)
  for(const s of [-1,1]){
    m.box(x+s*.883,1.139,lobbyRear+.117,.074,2.285,.112,silver,STEEL)
    m.box(x+s*.401,1.126,lobbyRear+.128,.784,2.186,.046,metal,STEEL)
  }
  m.box(x,2.227,lobbyRear+.119,1.867,.082,.121,silver,STEEL)
  m.box(x+.997,1.001,lobbyRear+.11,.107,.241,.097,black,STEEL)
  m.face(x+.997,1.043,lobbyRear+.163,.044,.044,cream)
}
function hall(site:CampusProps,m:Batch){
  const w=lobbyMax-lobbyMin,d=lobbyFront-lobbyRear,x=lobbyMin+w/2,z=lobbyRear+d/2
  const h=lobbyHead-y
  const rnd=random(50077)
  m.box(x,h+.074,z,w+.092,.165,d+.19,cream,PLASTER)
  m.box(x,-.061,z,w+.138,.142,d+.111,0xd4c7b0,TILE)
  m.box(x,h/2,lobbyRear,w,h,.097,wood,WOOD)
  m.box(x,.092,lobbyRear+.083,w,.172,.053,silver,STEEL)
  for(const u of [lobbyMin,lobbyMax]){
    m.box(u,h/2,z,.123,h,d,0x95a8a4,PANEL)
    for(let i=1;i<24;i++)m.box(u,h/2,lobbyRear+d*i/24,.154,h,.021,slate,STEEL)
  }
  // Broken-bond cream limestone. Continue the same course around the
  // desk and use a darker strip at each end of the waiting area.
  for(let i=0;i<47;i++){
    const x=lobbyMin+.429*(i+.5)
    if(x>=lobbyMax-.16)break
    for(let j=-1;j<11;j++){
      const a=lobbyRear+(j+(i%2)*.476)*.912
      const begin=Math.max(lobbyRear,a),end=Math.min(lobbyFront,a+.906)
      if(end-begin<=.001)continue
      m.horizontal(x,.014,(begin+end)/2,.423,end-begin,tint(i===11||i===31?0xadac9f:0xe0d5be,.894+.181*rnd()))
    }
  }
  for(let j=1;j<8;j++)m.face(x,h*j/8,lobbyRear+.051,w,.014,0x8a5735)
  for(const a of [5.933,1.064])lift(m,a)
  for(const a of [-.438,3.023,5.775,9.095,12.309,14.933]){
    for(const b of [-2.258,-.598,1.937,4.009]){
      m.post(a,h-.04,b,.024,.113,silver)
      m.post(a,h-.048,b,.013,.081,0xfff5e6,8,.081,LIGHT)
    }
    site.gfx.air?.add(...light(a,y+h-.262,1.096),5.086,.903,false)
  }
  m.box(x,h-.073,lobbyRear+.528,w,.123,.198,warm,LIGHT)
  m.box(x,h-.089,lobbyRear+.651,w,.157,.067,cream,PANEL)
  m.box(3.848,.019,4.31,4.382,.018,1.66,0x665f5a,CARPET)
  // White portals and open coat rail next to the door.
  const q=7.825
  m.box(q,2.668,4.751,2.285,.179,1.136,cream,PLASTER)
  for(const s of [-1,1]){
    const u=q+1.009*s
    m.box(u,h/2,4.634,.147,h,1.158,cream,PLASTER)
    site.physics.outdoor.box(...officePoint(u,4.634),.146,1.157,officeYaw,y-.121,h+.146)
  }
  m.box(q,h/2,5.161,2.162,h,.123,cream)
  m.box(q,1.862,4.81,1.948,.056,.079,wood)
  for(let i=0;i<6;i++){
    const u=q+.311+i*.053
    m.tube([u,1.881,4.812],[u,1.734,4.583],.014,.023,black,5,0,false)
    m.tube([u,1.734,4.583],[u,1.739,4.996],.022,.015,black,5,0,false)
  }
  m.post(6.429,0,4.899,.68,.184,slate,14)
  m.post(6.429,.67,4.899,.112,.182,silver,14,.151,STEEL)
  m.post(6.429,.779,4.899,.041,.089,black)
  site.physics.outdoor.circle(...officePoint(6.429,4.899),.19,y-.058,.893)
  m.post(6.655,.032,4.229,1.141,.019,silver)
  m.box(6.655,1.219,4.229,.168,.237,.141,cream)
  m.post(6.655,0,4.229,.038,.151,silver)
  site.physics.outdoor.circle(...officePoint(6.655,4.229),.135,y-.083,1.471,false)
}
const light=(u:number,y:number,v:number):[number,number,number]=>{
  const [x,z]=officePoint(u,v)
  return [x,y,z]
}
export function officeLobby(site:CampusProps,m:Batch,g:Batch){
  m.frame(0,y,0,0,()=>{
    hall(site,m)
    weatherPanel(site,m)
    desk(site,m,g)
    lounge(site,m)
  })
  return sites.get(site.physics)!.legacy
}
