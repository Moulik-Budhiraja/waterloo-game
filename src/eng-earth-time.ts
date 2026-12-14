import type {Room} from './room.ts'
import {clamp,local,type Pt} from './geo.ts'
import {ink,pi} from './furniture.ts'
import {plaque} from './eng-earth-foyer.ts'
import {LIGHT,STEEL,STONE,WOOD,type V} from './mesh.ts'

// Along the uphill walking line, the survey reads zero at the first
// riser. Marker heights come from the north-facing return view and the
// close approach to the last two markers. The old display's Tertiary
// and Quaternary nomenclature is part of the exhibit.
export const periods:[string,number,number,number][]=[
  ['Precambrian',.146,1.803,3.289],['Cambrian',1.235,2.402,3.409],['Ordovician',1.938,2.756,3.646],
  ['Silurian',2.43,3.042,3.855],['Devonian',3.216,3.273,4.036],['Carboniferous',3.504,3.269,4.041],
  ['Permian',4.002,3.276,4.099],['Triassic',4.204,3.465,4.251],['Jurassic',4.527,3.646,4.394],
  ['Cretaceous',4.815,3.998,4.817],['Tertiary',5.021,4.069,4.951],['Quaternary',5.813,4.297,4.951],
]
const concrete=0xb9b5ac,wood=0x643d28

export function timeline(r:Room,from:Pt,to:Pt,rise:number,landing:number,count:number,width:number){
  const n=r.level,y=n===1?0:-rise
  const a=Math.atan2(from[1]-to[1],to[0]-from[0]),length=Math.hypot(to[0]-from[0],to[1]-from[1])
  const end=length+.869
  const run=(length-landing)*.5,step=run/count,riser=rise/(2*count)
  const west=(s:number)=>.781-.01654*s
  const east=(s:number)=>-.654-.626*clamp((s-.693)/(end-.693),0,1)-.403*clamp(1-s/.693,0,1)
  const line=(p:Pt,q:Pt)=>{
    const u=r.world(...local(...from,a,...p)),v=r.world(...local(...from,a,...q))
    r.barriers.line(u,v,.061,r.y+y-.21,r.y+y+rise+1.19,true,r.l)
    r.marks.push([...u,...v,1.121])
  }
  r.stairs.push({bottom:r.world(...from),top:r.world(...to),width,lower:1,y:r.y+y,rise,landing})
  line([-.191,west(0)],[end,west(end)])
  line([0,east(0)],[.693,east(.693)])
  line([.693,east(.693)],[end-.366,east(end-.366)])
  if(n!==1)return
  const {m}=r
  m.frame(from[0],0,from[1],a,()=>{
    // The east stringer fans out from the lower winder. The west one
    // forms the face of the concrete wall at the study counter above.
    const wall=(x:number,u:number,s0:number,s1:number,y0:number,y1:number,b0:number,b1:number,c:number)=>{
      const front:V=[x,y0,s0],back:V=[u,y1,s1],far:V=[u,b1,s1],near:V=[x,b0,s0]
      m.quad(front,back,far,near,c,STONE)
    }
    const strip=(x:number,u:number,y0:number,y1:number,s0:number,s1:number,t0:number,t1:number,c:number)=>{
      m.quad([x,y0,s0],[u,y1,s1],[u,y1,t1],[x,y0,t0],c,STONE)
    }
    for(const [x,u,y0,y1]of [[0,run,0,rise*.5],[run,length-run,rise*.5,rise*.5],[length-run,length,rise*.5,rise],[length,end-.366,rise,rise]]){
      const flat=y0===y1
      for(let i=0;i<(flat?1:count);i++){
        const s=x+step*i,t=flat?u:s+step,h=flat?y0:y0+riser*(i+1)
        strip(s,t,h,h,east(s),east(t),west(s),west(t),0xbcb7aa)
        if(!flat){
          m.quad([s,h-riser,east(s)],[s,h-riser,west(s)],[s,h,west(s)],[s,h,east(s)],0x9e9b92,STONE)
          m.box(s+.031,h+.002,(west(s)+east(s))*.5,.052,.012,west(s)-east(s)-.017,0x615e59,STEEL)
        }
      }
      strip(x,u,y0-.284,y1-.284,west(x),west(u),east(x),east(u),concrete)
      // The landing continues past the last riser to the skewed edge of the gallery.
      if(x===length){
        const v=east(u),w=west(u)
        m.quad([u,rise,v],[u+.083,rise,v],[end+.079,rise,west(end)],[u,rise,w],0xbcb7aa,STONE)
      }
      // Walnut handrail anchored on the west wall.
      const z0=west(x)-.104,z1=west(u)-.104
      m.tube([x,y0+1.047,z0],[u,y1+1.047,z1],.045,.045,wood,10,WOOD)
      const brackets=flat?1:3
      for(let k=0;k<brackets;k++){
        const t=(k+.5)/brackets,s=x+(u-x)*t,h=y0+(y1-y0)*t
        m.box(s,h+.984,west(s)-.057,.033,.052,.131,ink,STEEL)
        if(!flat&&k===2)continue
        m.tube([s,h+.427,west(s)],[s,h+.427,west(s)-.022],.095,.095,0x93918c,14,STEEL)
        m.tube([s,h+.427,west(s)-.021],[s,h+.427,west(s)-.026],.076,.076,0xfaffea,14,LIGHT)
      }
      for(const [s,t] of x===0?[[0,.693],[.693,u]]:[[x,u]]){
        const h=y0+(y1-y0)*(s-x)/(u-x),v=y0+(y1-y0)*(t-x)/(u-x)
        wall(s,t,east(s),east(t),h-.285,v-.285,h+.075,v+.075,concrete)
        wall(t,s,east(t)-.105,east(s)-.105,v-.285,h-.285,v+.075,h+.075,concrete)
        strip(s,t,h+.075,v+.075,east(s)-.105,east(t)-.105,east(s),east(t),concrete)
        strip(s,t,h-.285,v-.285,east(s),east(t),east(s)-.105,east(t)-.105,concrete)
        const post=(b:number,k:number)=>[b,k,east(b)-.051] as V
        r.glass.quad(m.world(...post(s,h+.08)),m.world(...post(t,v+.08)),m.world(...post(t,v+1.121)),m.world(...post(s,h+1.121)),0xbcd3d1,0)
        m.tube(post(s,h+1.132),post(t,v+1.132),.042,.042,wood,9,WOOD)
        const panels=Math.ceil((t-s)/1.53)
        for(let j=0;j<=panels;j++){
          const b=s+(t-s)*j/panels
          m.tube(post(b,h+.061+(v-h)*j/panels),post(b,h+1.12+(v-h)*j/panels),.018,.018,0x776f69,6,STEEL)
        }
      }
    }
    const start=-.183,high=rise+1.016
    // Board joints and form-tie marks run right through the landing.
    m.box((end+start)*.5,high*.5,west((end+start)*.5)+.199,end-start,high,.398,0xd1cabd,67,.01654)
    for(const h of [1.221,2.455,3.684]){
      wall(start,end,west(start)-.008,west(end)-.008,h,h,h+.009,h+.009,0x98958f)
    }
    for(let j=0;j<6;j++)for(const h of [1.54,2.764,3.986]){
      const s=.51+j*1.29
      m.tube([s,h,west(s)+.038],[s,h,west(s)-.008],.014,.014,0x88847f,7,STONE)
    }
    for(const [title,s,lo,hi] of periods){
      const h=hi-lo
      m.box(s,(hi+lo)/2,west(s)-.017,.149,h,.042,0xba9e67,STEEL,.01654)
      plaque(r,title,s,(hi+lo)/2,west(s)-.042,.138,h-.013,pi+.01654)
    }
  })
}
