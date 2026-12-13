import {BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import {strips,type Layout,type Edge} from './layout.ts'
import {segments,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {bay,cream,iron,pi,trim} from './west-shell.ts'
import {revBase,revOrigin,revOutline,revRise,revRoof,revUpper,revYaw} from './city-rev-plan.ts'

const brick=0x98523a,metal=0xc6c6c3,roof=0x716d66
const baseWindow={sill:.449,head:2.863,pitch:3.102,jamb:.478}
const hallWindow={sill:.848,head:3.792,pitch:3.088,jamb:.597}
const officeWindow={sill:.746,head:2.877,pitch:3.114,jamb:.498}
const frontWindow={sill:.067,head:2.877,pitch:3.972,jamb:.107}

function entrance(m:Batch,gfx:Graphics,e:Edge,i:number,h:number,near:boolean){
  const d=e.door!,main=i===6,north=i===14
  m.frame(d.t-e.length/2,0,0,0,()=>{
    const y=2.331
    m.box(0,(h+y)*.5,0,d.w,h-y,.244,main||!north?metal:brick,main||!north?STEEL:BRICK)
    if(main){
      m.box(0,2.731,.149,d.w+.333,.597,.127,metal,STEEL)
      gfx.poster.sign(m,'RON EYDT VILLAGE',0,2.733,.219,d.w+.123,.368,0,metal,iron)
      m.face(0,3.228,.128,d.w,.414,0x515253,GLASS)
      m.box(0,3.228,.167,.054,.432,.078,metal,STEEL)
      m.box(0,3.46,1.057,4.596,.229,2.458,0xccc7bb,STEEL)
      m.box(0,3.621,1.057,4.615,.089,2.471,iron,STEEL)
      for(const u of [-1.58,0,1.58])m.post(u,3.315,1.609,.041,.138,0xffe0ab,14,.138,LIGHT)
    }else if(north){
      m.box(0,2.847,.169,d.w+.697,.549,.145,iron)
      gfx.poster.sign(m,'RON EYDT VILLAGE',0,2.847,.244,d.w+.51,.421,0,iron,cream)
    }
    gfx.poster.sign(m,i===0?'SOUTH HALL':'EXIT',0,2.557,-.129,i===0?1.298:.651,.245,pi,0x267858,cream)
    if(near)for(const k of [-1,1]){
      m.box(k*(d.w*.5+.077),h*.5,.17,.108,h,.158,metal,STEEL)
      m.box(k*(d.w*.5+.071),1.098,.265,.091,.152,.036,0x385777)
    }
  })
}

function upper(m:Batch,glass:Batch,near:boolean){
  const h=revRoof.hall.y-revBase-revRise,y=revRoof.office.y-revBase-revRise
  for(const [i,[a,b,w,yaw]] of [...segments(revUpper,true)].entries()){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    const tall=x<8.829&&z<34.001,top=tall?h:y
    const windows=tall&&(x< -3.92||z>33.95)?hallWindow:i===1||i===3||i>=7&&i<=9||i===20?officeWindow:undefined
    m.frame(x,revRise,z,yaw,()=>{
      bay(m,glass,0,w,top,yaw+revYaw,brick,near,windows)
      m.box(0,top+.074,.068,w+.163,.146,.251,0x675955,STEEL)
    })
  }
  const {hall,office,lantern}=revRoof
  m.slab(hall.p,hall.y-revBase,0x898377,ROOF)
  m.slab(office.p,office.y-revBase,0x82786d,ROOF)
  // Taller west hall has its own party wall. The tall roof lantern
  // follows the outline of the double-height reception area.
  m.box(8.822,revRise+(h+y)*.5,22.461,.219,h-y,23.118,brick,BRICK)
  m.box(8.822,revRise+h+.079,22.461,.312,.171,23.214,0x6c6361,STEEL)
  for(const [a,b,w,yaw] of segments(lantern.p,true)){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,low=x>8.95?office.y:hall.y,high=lantern.y-low
    m.frame(x,low-revBase,z,yaw,()=>{
      m.box(0,high*.5,0,w,high,.339,0x776f66,SLATS)
      m.box(0,high+.067,0,w+.136,.136,.389,metal,STEEL)
    })
  }
  // The high enclosure has an open centre. Only the cooling unit
  // in the middle of the well rises above the lower roof.
  const chiller=revRoof.chiller,hvac=chiller.y-office.y
  m.box(12.559,office.y-revBase+hvac/2,22.379,6.114,hvac,2.16,0x999387,SLATS)
  if(near)for(let j=0;j<5;j++)m.post(10.079+j*1.235,chiller.y-revBase,22.379,.073,.518,0x4a4d49,14,.518)
}

function lowRoof(m:Batch,p:Ring,y:number){
  m.slab(p,y-revBase,roof,ROOF)
  for(const [a,b,d,yaw] of segments(p,true)){
    m.box((a[0]+b[0])/2,y-revBase+.056,(a[1]+b[1])/2,d+.102,.131,.213,trim,STEEL,yaw)
  }
}

export function revSkin(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {service,kitchen,porch}=revRoof
  for(const [i,e] of l.edges.entries())m.frame(e.x,revBase,e.z,e.yaw,()=>{
    const vestibule=i<=3
    const h=vestibule?porch.y-revBase:i>=14&&i<=19?service.y-revBase:i>=20&&i<=23?kitchen.y-revBase:revRise
    const windows=i<8?{...frontWindow,head:Math.min(h-.189,frontWindow.head)}:
      i>=11&&i<=14||i===16||i>=24&&i%2===0||i===31?baseWindow:undefined
    m.box(0,-.721,0,e.length,1.462,.286,0xafa196,STONE)
    for(const [a,b] of strips(e))bay(m,glass,(a+b-e.length)*.5,b-a,h,e.yaw,brick,near,windows)
    if(e.door)entrance(m,gfx,e,i,h,near)
    if(i===7){
      m.box(.645,1.542,.226,1.121,2.549,.132,brick,BRICK)
      m.box(.644,1.578,.304,.692,1.493,.06,iron)
      gfx.poster.sign(m,'REV',.644,1.874,.339,.619,.391,0,iron,0xffdf28)
      gfx.poster.sign(m,'RON EYDT VILLAGE',.644,1.496,.339,.618,.205,0,iron,cream)
      for(let j=0;j<4;j++)m.box(.644,2.187+j*.031,.339,.674,.019,.012,0xeec33d)
    }
  })
  m.frame(revOrigin[0],revBase,revOrigin[1],revYaw,()=>{
    upper(m,glass,near)
    lowRoof(m,[...revOutline.slice(0,5),[14.712,34]],porch.y)
    lowRoof(m,kitchen.p,kitchen.y)
    lowRoof(m,[[8.828,10.926],...revOutline.slice(14,21),[8.828,-11.957]],service.y)
    m.box(-5.005,kitchen.y-revBase-.394,-12.073,27.563,.79,.179,brick,BRICK)
    m.box(8.828,kitchen.y-revBase-.394,-4.468,.182,.79,15.388,brick,BRICK)
    if(near){
      for(const [x,z,w,d,h] of [[2.512,-5.643,5.631,2.712,1.336],[-12.71,-13.53,2.257,1.766,.526],[-22.844,-16.385,3.284,1.288,.552]]){
        const y=(z< -12?service.y:kitchen.y)-revBase
        m.box(x,y+h*.5,z,w,h,d,0x898a81,SLATS)
        m.box(x,y+h+.046,z,w+.122,.092,d+.129,metal,STEEL)
      }
    }
  })
}
