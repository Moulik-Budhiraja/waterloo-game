import {Batch,BOARD,ROOF,STEEL,tint,type V} from './mesh.ts'

// Eaves, hip caps and the stamped horizontal courses catch the sun at
// this scale. Build the underside too for views from under a pavilion.
export function hip(m:Batch,w:number,d:number,h:number,rise:number,colour:number,tiles=false,run=Math.min(w,d)*.5){
  if(d>w){
    m.frame(0,0,0,Math.PI*.5,()=>hip(m,d,w,h,rise,colour,tiles,run))
    return
  }
  const a=w*.5,b=d*.5,r=a-run,gap=b-run,peak=h+rise,edge=tint(colour,.81)
  for(const angle of [0,Math.PI])m.frame(0,0,0,angle,()=>{
    const l:V=[-a,h,b],p:V=[a,h,b],q:V=[a,h,-b],s:V=[r,peak,gap],t:V=[-r,peak,gap]
    m.quad(l,p,s,t,colour,ROOF)
    m.quad(l,t,s,p,0xad8c6d,BOARD)
    if(gap>.001){
      const corner:V=[r,peak,-gap]
      m.quad(p,q,corner,s,colour,ROOF)
      m.quad(s,corner,q,p,0xab8863,BOARD)
    }else{
      m.tri(p,q,s,colour,ROOF)
      m.tri(s,q,p,0xab8863,BOARD)
    }
    m.box(0,h-.065,b,w,.171,.124,edge,STEEL)
    m.box(a,h-.066,0,.114,.171,d+.108,edge,STEEL)
    for(const x of [-1,1])m.tube([x*a,h+.009,b],[x*r,peak+.009,gap],.064,.064,colour,6,STEEL)
    if(tiles){
      const courses=Math.ceil(run/.241)
      for(let j=1;j<courses;j++){
        const f=j/courses,dx=a-run*f,dz=b-run*f,level=h+rise*f
        m.tube([-dx,level,dz],[dx,level,dz],.024,.024,edge,5,STEEL,false)
        m.tube([dx,level,dz],[dx,level,-dz],.024,.024,edge,5,STEEL,false)
      }
    }else{
      for(let x=.21;x<a-.06;x+=.414){
        const v=gap+Math.max(0,x-r),y=peak-rise*(v-gap)/run
        for(const side of [-1,1])m.tube([x*side,h,b],[x*side,y,v],.017,.017,edge,4,STEEL,false)
      }
      for(let z=.21;z<b-.06;z+=.414){
        const u=Math.max(0,z-gap)
        for(const side of [-1,1])m.tube([a,h,z*side],[r+u,peak-rise*u/run,z*side],.017,.017,edge,4,STEEL,false)
      }
    }
  })
  if(gap>.001)m.box(0,peak-.032,0,2*r+.068,.083,2*gap+.068,0xd7d5c9)
  else m.box(0,peak+.014,0,2*r+.154,.096,.181,colour,STEEL)
}
