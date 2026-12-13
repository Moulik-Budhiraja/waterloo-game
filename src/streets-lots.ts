import {local} from './geo.ts'
import {STEEL,STONE,type Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'
import type {Post} from './streets-data.ts'

const charcoal=0x302f32,gold=0xf5b819,green=0x00994e,white=0xf4f2e9
const steel=0x626a6d,dark=0x232629,stone=0xb7b5aa,red=0xb83224

// The four compact heads on the parking poles have short horizontal arms.
// Their concrete plinths sit at the shared line between two facing rows.
function mast(m:Batch){
  m.post(0,-.178,0,.981,.304,stone,12,.286,STONE)
  m.post(0,.79,0,.158,.219,steel,8,.163,STEEL)
  m.post(0,.898,0,10.326,.142,0x4d504e,9,.082,STEEL)
  m.post(0,11.21,0,.169,.118,dark,8)
  for(let i=0;i<4;i++)m.frame(0,11.26,0,i*Math.PI/2,()=>{
    m.box(.233,0,0,.443,.101,.094,dark,STEEL)
    m.box(.601,.012,0,.543,.176,.377,charcoal,STEEL)
    m.box(.646,-.087,0,.402,.031,.31,0xe3e7db,145)
    m.box(.577,.113,0,.478,.029,.318,steel)
  })
}

// University of Waterloo exterior wayfinding family. A visiting driver sees
// a tall marker. The wider permit marker has two exposed supports.
function lotSign(m:Batch,site:CampusProps,visitor:boolean,id:string){
  const signs=site.gfx.poster
  if(visitor){
    m.box(0,1.593,0,1.028,3.652,.214,charcoal,STEEL)
    m.box(0,.114,0,1.014,.203,.252,dark)
  }else{
    for(const s of [-1,1])m.box(s*1.226,.882,0,.079,2.257,.104,charcoal,STEEL)
    m.box(0,1.488,0,2.548,1.015,.139,charcoal,STEEL)
  }
  for(const side of [0,Math.PI])m.frame(0,0,0,side,()=>{
    const bg=visitor?green:0x595b5c,z=visitor?.111:.073
    const x=visitor?0:-.882,y=visitor?3.062:1.652,r=visitor?.262:.208
    m.tube([x,y,z-.011],[x,y,z+.002],r,r,bg,24)
    if(!visitor){
      m.tube([x,y,z+.001],[x,y,z+.005],r*.94,r*.94,white,24)
      m.tube([x,y,z+.004],[x,y,z+.008],r*.854,r*.854,bg,24)
    }
    signs.sign(m,'P',x,y,z+.013,r*1.19,r*1.39,0,bg,white)
    signs.sign(m,id+'-Lot',visitor?0:-.246,visitor?2.614:1.76,z+.003,.786,.219,0,charcoal,gold)
    if(visitor){
      m.face(0,2.47,z,.84,.012,0xb7b7ab)
      signs.sign(m,'Visitor',0,2.314,z,.731,.179,0,charcoal,white)
      signs.sign(m,'Parking',0,2.135,z,.734,.18,0,charcoal,white)
      m.quad([-.5,.234,z],[.5,.234,z],[.5,1.034,z],[-.5,.731,z],0xc99931)
      for(let i=0;i<24;i++){
        const u=-.492+i*.041
        m.tube([u,.244,z+.002],[u,.724+.302*(u+.5),z+.002],.006,.006,0xa68130,4)
      }
    }else signs.sign(m,'Permit Parking',.118,1.486,z,.998,.177,0,charcoal,white)
  })
}

function meter(m:Batch,site:CampusProps){
  m.box(0,.068,0,.849,.23,.707,stone,STONE)
  m.box(0,.944,0,.482,1.612,.334,dark,STEEL)
  m.box(0,1.743,0,.518,.106,.404,steel)
  m.box(0,1.638,.158,.56,.1,.24,dark)
  m.face(0,1.431,.171,.366,.278,0x414b52)
  m.face(0,1.433,.172,.299,.164,0x93b0a7)
  m.face(0,.878,.17,.273,.061,0x101516)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.box(-.074+i*.049,1.232-j*.046,.174,.036,.03,.016,0x979f9c)
  m.box(.158,1.178,.19,.093,.141,.051,steel)
  site.gfx.poster.sign(m,'P',0,.562,.173,.216,.238,0,green,white)
}

function gate(m:Batch,open:boolean){
  m.box(0,.044,0,.688,.294,1.24,stone,STONE)
  m.box(0,.713,0,.398,1.129,.377,0xe5e2d4,STEEL)
  m.box(0,1.229,0,.446,.113,.424,red)
  m.box(-.026,.684,.398,.291,1.094,.261,steel,STEEL)
  m.box(-.026,1.199,.4,.314,.251,.317,dark)
  m.face(-.026,1.217,.562,.183,.093,0x88a599)
  m.face(-.026,1.103,.561,.171,.028,0x152028)
  m.tube([0,1.068,-.24],[0,1.068,-.138],.091,.091,steel,10)
  const angle=open?1.409:0
  const bar=(a:number,b:number,c:number,r:number)=>m.tube(
    [a*Math.cos(angle),1.068+a*Math.sin(angle),-.244],
    [b*Math.cos(angle),1.068+b*Math.sin(angle),-.244],r,r,c,6)
  bar(-.226,2.811,white,.067)
  for(let i=0;i<5;i++)bar(.195+i*.533,.439+i*.533,red,.069)
  for(const k of [-1,1]){
    m.post(.004,.129,.566*k,.794,.069,gold,8)
    m.post(.004,.785,.566*k,.103,.072,dark,8)
  }
}

export function lotFixture(site:CampusProps,[x,z,a,kind,label]:Post,y:number){
  const solids=site.physics.outdoor
  let draw:(m:Batch)=>void
  if(kind==='mast'){
    // Four lights within 1.3 m share one broad pool and halo.
    site.gfx.air?.add(x,y+11.173,z,24.8,.924,true)
    solids.circle(x,z,.301,y-.179,.985)
    solids.circle(x,z,.145,y+.687,10.73)
    draw=mast
  }else if(kind==='permit'||kind==='visitor'){
    const visitor=kind==='visitor'
    solids.box(x,z,visitor?1.039:2.55,visitor?.219:.145,a,y-.243,visitor?3.668:2.24)
    draw=m=>lotSign(m,site,visitor,label||'')
  }else if(kind==='meter'){
    solids.box(x,z,.495,.349,a,y-.15,1.983)
    draw=m=>meter(m,site)
  }else if(kind==='gate'){
    const open=label==='open'
    solids.box(x,z,.465,1.239,a,y-.2,1.518)
    solids.line(local(x,z,a,0,-.244),local(x,z,a,open?.433:2.811,-.244),.075,y+.991,y+(open?3.942:1.146))
    draw=m=>gate(m,open)
  }else return false
  site.add(x,z,m=>m.frame(x,y,z,a,()=>draw(m)))
  return true
}
