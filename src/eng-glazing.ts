import {inRing} from './geo.ts'
import {insideDistance} from './layout.ts'
import {STEEL} from './mesh.ts'
import type {Room} from './room.ts'

type Settings={
  key?:string, frame?:number, tint?:number, edge?:number, head?:number,
  skip?:(x:number,z:number,w:number,d:number)=>boolean
}

export function glassPanel(r:Room,x:number,z:number,u:number,v:number,options:Settings={}){
  const w=Math.hypot(u-x,v-z)
  if(w<.034)return
  const {m,h}=r,a=Math.atan2(z-v,u-x),X=(x+u)*.5,Z=(z+v)*.5
  const trim=options.frame??0x434747,y=Math.min(options.head??2.798,h-.115)
  m.frame(X,0,Z,a,()=>{
    for(const s of [-.5,.5])m.box(s*w,h*.5,0,.042,h,.079,trim,STEEL)
    m.box(0,.058,0,w,.116,.087,trim,STEEL)
    m.box(0,h-.042,0,w,.084,.096,trim,STEEL)
    if(h-y>.195)m.box(0,y,0,w,.044,.084,trim,STEEL)
    for(const q of [.959,.998])m.box(0,q,0,w,.013,.009,0xb3bcba)
  })
  r.glass.face(X,h*.5,Z,w,h,options.tint??0x94a6ab,0,a)
  r.wall([x,z],[u,v],.039,h)
}

export function glassPanels(r:Room,options:Settings={}){
  const key=options.key||r.l.b.ref+'-'+r.level,panes=r.plan.data.assembly?.[key]?.[5]
  if(!panes)return
  for(let i=0;i<panes.length;i+=4){
    const x=panes[i]/100,z=panes[i+1]/100,u=panes[i+2]/100,v=panes[i+3]/100
    const X=(x+u)*.5,Z=(z+v)*.5
    if(!inRing(X,Z,r.outer)||insideDistance(X,Z,r.outer)<(options.edge??.301))continue
    if(options.skip?.(X,Z,u-x,v-z))continue
    glassPanel(r,x,z,u,v,options)
  }
}
