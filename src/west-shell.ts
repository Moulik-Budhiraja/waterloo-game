import {Batch,BRICK,STEEL,STONE,LIGHT} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {strips,type Edge,type Layout} from './layout.ts'
import {segments,type Ring} from './geo.ts'

export const brick=0x956046,trim=0xb9bbb1,iron=0x32343a,cream=0xf1ece2,gold=0xf1bc27,wood=0x815639
export const pi=Math.PI,half=pi*.5
type Bay={sill:number,head:number,pitch:number,jamb:number}
export const ribbon:Bay={sill:.731,head:3.086,pitch:3.216,jamb:.354}
export function bay(m:Batch,glass:Batch,x:number,span:number,h:number,a:number,colour:number,near:boolean,window?:Bay){
  if(span<.006)return
  if(!window||span<1.203){
    m.box(x,h*.5,0,span,h,.291,colour,BRICK)
    return
  }
  const n=Math.max(1,Math.round(span/window.pitch)),pitch=span/n
  const {sill,head}=window
  const jamb=Math.min(window.jamb,pitch*.579)
  m.box(x,sill/2,0,span,sill,.282,colour,BRICK)
  m.box(x,(head+h)*.5,0,span,h-head,.282,colour,BRICK)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)*.5)*pitch,y=(sill+head)*.5
    const [wx,wy,wz]=m.world(u,y,.051)
    glass.face(wx,wy,wz,pitch-jamb+.04,head-sill,0xbec4ce,0,a)
    for(const k of [-1,1]){
      m.box(u+k*(pitch/2-jamb*.25),y,.01,jamb*.5,head-sill,.312,colour,BRICK)
      m.box(u+k*((pitch-jamb)*.5-.038),y,.063,.072,head-sill,.116,trim,STEEL)
    }
    m.box(u,sill,.076,pitch-jamb,.116,.229,trim,STONE)
    if(!near)continue
    const count=Math.max(1,Math.round((pitch-jamb)/1.084))
    for(let k=1;k<count;k++)m.box(u+(k/count-.5)*(pitch-jamb),y,.072,.051,head-sill,.091,trim,STEEL)
    for(const H of [head-.026,head-.554])m.box(u,H,.075,pitch-jamb,.056,.109,trim,STEEL)
  }
}

export function entrance(m:Batch,gfx:Graphics,l:Layout,e:Edge,h:number,colour:number,title:string,near:boolean){
  const door=e.door!
  const span=door.w
  m.frame(door.t-e.length/2,0,0,0,()=>{
    m.box(0,(h+2.735)*.5,0,span,h-2.735,.292,colour,BRICK)
    m.box(0,2.983,.154,span+.686,.437,.129,iron)
    gfx.poster.sign(m,title,0,2.974,.224,span+.315,.315,0,iron,cream)
    gfx.poster.sign(m,'EXIT',0,3.042,-.151,1.003,.283,pi,0x28714c,cream)
    if(!near)return
    m.box(0,.016,.044,span+.308,.037,.534,0x897b69,STONE)
    for(const k of [-1,1]){
      m.box(k*(span*.5+.111),1.65,.197,.195,3.3,.282,trim,STONE)
      m.box(k*(span*.5+.453),2.491,.171,.244,.241,.142,iron,STEEL)
      m.box(k*(span*.5+.453),2.491,.246,.18,.164,.037,0xf7edce,LIGHT)
    }
    m.box(0,3.296,1.318,span+1.966,.207,2.791,0xadb1a8,STEEL)
    for(const s of [-1,1]){
      m.post(s*(span*.5+.836),-.436,2.522,3.681,.052,trim,10,.052,STEEL)
      m.box(s*.683,3.184,1.424,1.063,.016,.164,0xffedcb,LIGHT)
    }
  })
}

export function baseFacade(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean,h:number,title:string,windows:(index:number)=>Bay|undefined){
  for(const [i,e] of l.edges.entries())m.frame(e.x,l.b.base,e.z,e.yaw,()=>{
    m.box(0,-.911,0,e.length,1.864,.291,0xa3a192,STONE)
    for(const [u,v] of strips(e))bay(m,glass,(u+v-e.length)*.5,v-u,h,e.yaw,brick,near,windows(i))
    if(e.door&&i!==9)entrance(m,gfx,l,e,h,brick,title,near)
    m.box(0,h-.09,.006,e.length+.153,.215,.388,0x82827b,STEEL)
    if(near)m.box(0,h-.313,.094,e.length,.273,.123,0xa8a698,STONE)
  })
}

export function steelRail(m:Batch,a:Ring,base:number){
  for(const [p,,l,yaw] of segments(a))m.frame(p[0],base,p[1],yaw,()=>{
    const n=Math.ceil(l/.171)
    for(const h of [.161,1.061])m.box(l*.5,h,0,l,.042,.046,iron,STEEL)
    for(let i=0;i<=n;i++){
      const w=i%8===0||i===n?.056:.019
      m.box(i*l/n,.54,0,w,1.077,w,iron,STEEL)
    }
  })
}
