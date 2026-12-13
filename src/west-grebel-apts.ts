import type {Skin} from './park-club-kit.ts'
import type {Ring} from './geo.ts'
import {Batch,BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {edgeFrame} from './layout.ts'
import {gApt,gAptOrigin,gAptYaw} from './west-grebel-plan.ts'
import {iron,trim,half,cream} from './west-shell.ts'

const brick=0x835344,belt=0x714338,cap=0xe2dfd6,sill=0xbaafa2,dark=0x4a4e55
const west:Ring=[...gApt.slice(0,6),[-8.741,3.187],[-8.741,.176],[1.338,.176],[1.338,-7.529],...gApt.slice(24)]
const east:Ring=[...gApt.slice(6,24),[1.338,-7.529],[1.338,.176],[-8.741,.176]]

function flatWing(m:Batch,p:Ring,high:boolean,near:boolean){
  const base=high?4.527:1.731,top=high?13.327:10.515
  m.slab(p,top,0xcecac2,ROOF)
  for(const [i,e] of edgeFrame(p).entries())m.frame(e.x,0,e.z,e.yaw,()=>{
    const w=e.length
    const bay=high?i===10:i===3||i===15
    const color=bay?cream:brick
    m.box(0,(base-2)*.5,0,w+.021,base+2,.191,0xa5a095,STONE)
    m.box(0,(top+base)*.5,0,w+.022,top-base,.191,color,bay?SLATS:BRICK)
    m.box(0,top-.089,.037,w+.155,.201,.309,cap,STEEL)
    if(high&&(i===6||i===7||i===8)||!high&&(i===18||i===19||i===20)||w<2.279) return
    const n=Math.max(1,Math.round(w/3.015)),step=w/n
    for(let j=0;j<3;j++){
      const y=base+2.803*j
      m.box(0,y+.104,.103,w,.143,.091,bay?trim:belt,STEEL)
      for(let k=0;k<n;k++){
        if(high&&i===4&&j===1||!high&&i===12&&j===0&&k===0)continue
        const x=step*((k+.5)-n*.5),span=step*(bay?.875:.681)
        m.face(x,y+1.557,.122,span,1.674,dark,GLASS)
        if(near){
          m.box(x,y+.711,.154,span+.144,.089,.157,sill,STONE)
          for(const dir of [-1,1])m.box(x+dir*span*.5,y+1.537,.141,.071,1.799,.109,cap,STEEL)
          m.box(x,y+2.397,.141,span,.067,.097,cap,STEEL)
          m.box(x,y+1.571,.146,.053,1.642,.087,cap,STEEL)
          m.box(x,y+1.222,.147,span,.048,.072,cap,STEEL)
        }
      }
    }
    if(!bay)return
    const h=.938
    m.tri([-w*.5,top,.11],[w*.5,top,.11],[0,top+h,.11],dark,GLASS)
    for(const k of [-1,1]){
      const a=w*k*.5
      m.tube([a,top,.227],[0,top+h,.227],.119,.119,cap,5,STEEL)
      m.quad([0,top+h,.217],[a,top,.217],[a,top,-4.794],[0,top+h,-4.794],cap,ROOF)
      m.quad([a,top,.217],[0,top+h,.217],[0,top+h,-4.794],[a,top,-4.794],cap,ROOF)
    }
  })
}
export const grebelApartments:Skin=(m,g,l,gfx,near)=>{
  m.frame(gAptOrigin[0],0,gAptOrigin[1],gAptYaw,()=>{
    flatWing(m,west,true,near)
    flatWing(m,east,false,near)
    for(const [x,z,y,a] of [[-14.258,1.613,7.331,-half],[17.245,-4.667,1.738,half]]){
      m.frame(x,y,z,a,()=>{
        m.box(0,1.199,.146,1.994,2.431,.173,iron,STEEL)
        for(const s of [-1,1]){
          m.face(s*.46,1.187,.236,.839,2.18,0x525b60,GLASS)
          m.box(s*.083,1.017,.279,.051,.538,.074,cap,STEEL)
          m.box(s*1.14,1.258,.199,.142,.251,.149,slate,STEEL)
        }
        m.box(0,2.674,.435,2.591,.214,1.17,cap,STEEL)
        m.box(.664,2.528,.693,.437,.063,.143,0xfff5db,LIGHT)
        gfx.poster.sign(m,'Grebel Apartments',0,2.682,1.028,2.264,.2,0,iron,cream)
        m.box(0,-.136,.414,2.361,.272,.877,sill,STONE)
      })
    }
    m.frame(-17.381,11.359,-4.184,-half,()=>{
      gfx.poster.sign(m,'CONRAD GREBEL',0,.272,0,3.434,.389,0,brick,cream)
      gfx.poster.sign(m,'APARTMENTS',0,-.206,0,3.209,.401,0,brick,cream)
    })
  })
}
const slate=0x565c61
