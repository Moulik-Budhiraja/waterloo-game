import type {Graphics} from './graphics.ts'
import type {Edge,Layout} from './layout.ts'
import {Batch,BRICK,GLASS,LIGHT,STEEL,STONE} from './mesh.ts'
import {cream,iron,pi,trim} from './west-shell.ts'

// Elevations in this module use the terrain datum, so an opening at
// the uphill end of a stepped block can sit above the public hall.
type Opening={x:number,w:number,y:number}
type Section={m:Batch,glass:Batch,d?:Opening,edge:Edge,near:boolean}
type Strip=(section:Section,x:number,w:number,lo:number,hi:number)=>void
export function elevation(m:Batch,glass:Batch,l:Layout,edge:Edge,near:boolean,build:(s:Section)=>void){
  const q=edge.door||edge.link
  const d=q?{x:q.t-edge.length/2,w:q.w,y:edge.link?.y??(l.b.base+(q.rise||0))}:undefined
  m.frame(edge.x,0,edge.z,edge.yaw,()=>build({m,glass,edge,d,near}))
}
export function flat(m:Batch,x:number,w:number,lo:number,hi:number,c:number,kind=BRICK){
  if(hi>lo+.003&&w>.006)m.box(x,(lo+hi)/2,.002,w+.009,hi-lo,.223,c,kind)
}
export function band(s:Section,lo:number,hi:number,c:number,kind=BRICK,draw?:Strip){
  const {m,d,edge}=s,L=edge.length/2
  const panel=(a:number,b:number)=>{
    if(b-a<.006)return
    if(draw&&b-a>.811)draw(s,(a+b)/2,b-a,lo,hi)
    else flat(m,(a+b)/2,b-a,lo,hi,c,kind)
  }
  if(!d||d.y>=hi-.002||d.y+2.742<=lo+.002)panel(-L,L)
  else{
    panel(-L,d.x-d.w/2)
    panel(d.x+d.w/2,L)
    flat(m,d.x,d.w,lo,d.y,c,kind)
    flat(m,d.x,d.w,d.y+2.742,hi,c,kind)
  }
}
export function doors(s:Section,gfx:Graphics,title:string,bg=iron,poster=true){
  const {m,d,near}=s
  if(!d)return
  m.frame(d.x,d.y,0,0,()=>{
    if(poster){
      m.box(0,3.062,.127,d.w+.578,.513,.172,bg)
      gfx.poster.sign(m,title,0,3.057,.22,d.w+.383,.327,0,bg,cream)
    }
    gfx.poster.sign(m,'EXIT',0,2.993,-.123,.957,.236,pi,0x226648,cream)
    if(!near)return
    for(const side of [-1,1]){
      const x=side*(d.w*.5+.217)
      m.box(x,1.124,.176,.134,.24,.089,trim,STEEL)
      m.face(x,1.131,.222,.105,.124,0x1662a3)
      m.face(x,1.131,.223,.043,.061,cream)
      m.box(x,2.493,.178,.144,.2,.112,iron,STEEL)
      m.face(x,2.496,.237,.096,.156,0xffe5b2,LIGHT)
    }
  })
}
export function cap(s:Section,y:number,c=trim,h=.187){
  const {m,edge}=s
  m.box(0,y-h*.5,0,edge.length+.107,h,.331,c,STEEL)
}
type Window={colour:number,kind?:number,sill:number,head:number,pitch:number,jamb:number,
  frame?:number,bar?:number,offset?:number,glass?:number,panes?:number,solid?:boolean}
export function ribbon(w:Window):Strip{
  return (s,x,width,lo,hi)=>{
    const {m,near,edge,glass}=s
    const n=Math.max(1,Math.round(width/w.pitch)),pitch=width/n
    const sill=w.sill+lo,head=Math.min(hi,w.head+lo),h=head-sill,Y=(sill+head)/2
    const frame=w.frame??trim,col=w.colour,kind=w.kind??BRICK
    const pier=Math.min(w.jamb,pitch*.65)
    const span=pitch-pier
    if(w.solid)flat(m,x,width,lo,hi,col,kind)
    else{
      flat(m,x,width,lo,sill,col,kind)
      flat(m,x,width,head,hi,col,kind)
    }
    for(let i=0;i<n;i++){
      const u=x+((i+.5)/n-.5)*width
      if(w.solid){
        m.face(u,Y,.119,span,h,w.glass??0x46505a,GLASS)
        if(!near)continue
        for(const k of [-1,1]){
          m.face(u+k*span*.5,Y,.127,.057,h,frame,STEEL)
          m.face(u,Y+k*h*.5,.127,span+.057,.054,frame,STEEL)
        }
        const line=w.bar??.057,bottom=(w.offset??.462)+sill
        for(let j=1;j<(w.panes??2);j++)m.face(u+span*(j/(w.panes??2)-.5),Y,.127,line,h,frame,STEEL)
        if(bottom<head-.15&&bottom>sill+.11)m.face(u,bottom,.127,span,line,frame,STEEL)
        if(pier>.519)m.box(u,sill-.055,.134,span+.145,.094,.158,trim,STONE)
        continue
      }
      glass.face(...m.world(u,Y,.036),span+.042,h,w.glass??0xb7c7cd,0,edge.yaw)
      for(const k of [-1,1]){
        const v=u+k*(span*.5+.25*pier)
        flat(m,v,pier*.5,sill,head,col,kind)
        if(near)m.box(u+k*(span*.5-.033),Y,.042,.065,h,.117,frame,STEEL)
      }
      const line=w.bar??.057
      const bottom=(w.offset??.462)+sill
      if(near){
        for(let j=1;j<(w.panes??2);j++)m.box(u+span*(j/(w.panes??2)-.5),Y,.047,line,h,.13,frame,STEEL)
        if(bottom<head-.15&&bottom>sill+.11)m.box(u,bottom,.048,span,line,.14,frame,STEEL)
        for(const y of [sill,head])m.box(u,y,.057,span,.054,.16,frame,STEEL)
      }
      if(pier>.519)m.box(u,sill-.073,.085,span+.246,.116,.231,trim,STONE)
    }
  }
}
