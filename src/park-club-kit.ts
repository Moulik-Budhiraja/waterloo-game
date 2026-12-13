import {Batch,LIGHT,PAINT,STEEL,STONE,WOOD,tint} from './mesh.ts'
import {strips,type Layout,type Edge} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'

export const iron=0x253138,white=0xeeeade,alum=0xbac1bc,walnut=0x865539
export const pi=Math.PI
export type Skin=(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean)=>void

// The central door renderer supplies the moving panels. Wrap each opening
// with its actual club's cladding, eaves, night light and fascia.
export function clubWall(m:Batch,glass:Batch,l:Layout,e:Edge,gfx:Graphics,near:boolean,
  h:number,c:number,surface:number,trim:number,glazing=false){
  const span=e.length
  m.frame(e.x,l.b.base,e.z,e.yaw,()=>{
    m.box(0,-.91,0,span,1.838,.132,0x99978c,STONE)
    for(const [u,v] of strips(e)){
      const x=(u+v-span)*.5,w=v-u
      if(w<.012)continue
      if(glazing&&w>1.2){
        const sill=.712,head=Math.min(h-.594,2.951)
        m.box(x,sill*.5,0,w,sill,.189,c,surface)
        m.box(x,(h+head)*.5,0,w,h-head,.184,c,surface)
        const [wx,wy,wz]=m.world(x,(sill+head)*.5,0)
        glass.face(wx,wy,wz,w,head-sill,0xb5c4c2,0,e.yaw)
        const n=Math.ceil(w/1.61)
        for(let j=0;j<=n;j++)m.box(u-span*.5+w*j/n,(sill+head)*.5,.031,.092,head-sill,.162,trim,STEEL)
        for(const y of [sill,head])m.box(x,y,.038,w,.115,.171,trim,STEEL)
        if(near){
          m.box(x,sill-.064,.139,w,.087,.227,0xa9a89c)
          m.box(x,head-.416,.013,w,.057,.149,trim)
        }
      }else{
        m.box(x,h*.5,0,w,h,.166,c,surface)
        m.box(x,.194,.036,w,.384,.181,0xa3a095,STONE)
      }
    }
    if(e.door){
      const x=e.door.t-span*.5,w=e.door.w
      m.box(x,(h+2.729)*.5,0,w+.06,h-2.729,.167,c,surface)
      m.box(x,3.165,.197,w+.495,.551,.289,trim)
      gfx.poster.sign(m,l.b.name||'',x,3.173,.348,w+.316,.414,0,trim,white)
      gfx.poster.sign(m,'EXIT',x,3.016,-.093,1.04,.279,pi,0x246747,white)
      m.box(x,3.54,.851,w+.838,.194,1.84,trim,STEEL)
      if(near){
        m.box(x,3.438,.923,w*.544,.018,.174,0xffe3b5,LIGHT)
        for(const s of [-1,1]){
          m.box(x+s*(w*.5+.104),1.57,.167,.139,3.211,.218,trim)
          m.tube([x+s*(w*.5+.135),2.862,.172],[x+s*(w*.5+.135),3.509,1.614],.04,.04,trim)
        }
      }
    }
    m.box(0,h-.108,.073,span+.082,.236,.324,trim,STEEL)
  })
}

export function light(m:Batch,x:number,y:number,z:number,w=2.42,d=.34){
  m.box(x,y+.064,z,w+.076,.143,d+.063,0xaaa8a1)
  m.box(x,y-.031,z,w,.062,d,0xfff4de,LIGHT)
}
export function table(r:Room,x:number,z:number,a:number,chairs=4,tone='red'){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.post(0,.023,0,.051,.379,iron,14)
    m.post(0,.056,0,.612,.075,iron,8)
    m.post(0,.661,0,.083,.631,walnut,20,.631,WOOD)
  })
  r.block(x,z,.908,.908)
  for(let j=0;j<chairs;j++){
    const b=a+j*2*pi/chairs,p=local(x,z,b,0,.927)
    r.prop('chair-'+tone,...p,b+pi)
    r.block(...p,.426,.41,b,.857)
  }
}
export function lockers(r:Room,x:number,z:number,yaw:number,n:number,color:number){
  const m=r.m,w=n*.433
  m.frame(x,0,z,yaw,()=>{
    m.box(0,1.021,0,w,2.042,.533,iron)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*w
      for(const j of [0,1]){
        const y=.559+j*.977
        m.box(u,y,.261,.419,.963,.077,tint(color,.861+(i%3)*.084))
        m.box(u+.13,y,.31,.038,.186,.035,alum)
        for(let k=0;k<3;k++)m.face(u,y+.284+.038*k,.306,.218,.014,iron)
      }
    }
    m.box(0,2.057,0,w+.054,.06,.679,alum,STEEL)
  })
  r.block(x,z,w,.55,yaw,2.099)
}

export function counter(r:Room,x:number,z:number,a:number,w:number,c:number,name:string){
  r.m.frame(x,0,z,a,()=>{
    const m=r.m
    m.box(0,.489,0,w,.997,.853,c,WOOD)
    m.box(0,1.031,0,w+.169,.129,1.027,0xa98d6a,WOOD)
    m.box(0,.095,.433,w,.148,.033,iron)
    for(let i=0;i<w/.22;i++)m.box(i*.22-w*.5+.042,.507,.451,.042,.737,.043,c)
    m.post(-w*.223,1.101,0,.184,.052,iron)
    m.box(-w*.223,1.367,0,.519,.372,.085,iron)
    m.face(-w*.223,1.365,-.047,.46,.328,0x57789b,0,pi)
    m.box(w*.137,1.136,.321,.219,.071,.291,iron)
    m.horizontal(w*.137,1.173,.321,.186,.202,0x779fa4,PAINT)
    r.gfx.poster.sign(m,name,0,.553,.479,w*.602,.294,0,iron,white)
  })
  r.block(x,z,w,.903,a,1.092)
}
