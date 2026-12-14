import {ROOF,STEEL,GLASS,SLATS,type Batch} from './mesh.ts'

// Local heights, fitted to transverse profiles of the pool at 68, 89,
// 100 and 110 m. The narrow, higher vault continues over the slide.
const low=(z:number)=>12.646-.01028*(z-61.081)**2
const high=(z:number)=>14.271-(z<61.05?.00691:.00574)*(z-61.05)**2
const hall=(z:number)=>18.733-.007545*(z-97.437)**2
export const poolArch=(x:number,z:number)=>(x<81.85||x>102.371)&&z<53.56?low(z):high(z)

const ivory=0xd8d8ce,zinc=0xbabfc0,graphite=0x495154
type Height=(z:number)=>number

// Close a transition between two roof profiles, with both visible faces.
function cheek(m:Batch,x:number,a:number,b:number,top:Height,bottom:Height){
  const n=Math.ceil((b-a)*.704)
  for(let i=0;i<n;i++){
    const v=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n
    const s=top(v),t=top(w),l=bottom(v)-.11,r=bottom(w)-.11
    m.quad([x,l,v],[x,s,v],[x,t,w],[x,r,w],ivory,STEEL)
    m.quad([x-.045,r,w],[x-.045,t,w],[x-.045,s,v],[x-.045,l,v],ivory,STEEL)
    m.tube([x,s,v],[x,t,w],.122,.122,graphite,6,STEEL,false)
  }
}
function vault(m:Batch,a:number,b:number,z0:number,z1:number,height:Height,near:boolean){
  const n=Math.ceil((z1-z0)*(near?.697:.332))
  for(let i=0;i<n;i++){
    const z=z0+(z1-z0)*i/n,w=z0+(z1-z0)*(i+1)/n,y=height(z),h=height(w)
    m.quad([a,y,z],[a,h,w],[b,h,w],[b,y,z],0xb7bbba,ROOF)
    m.quad([a,y-.244,z],[b,y-.244,z],[b,h-.244,w],[a,h-.244,w],ivory,STEEL)
    if(i>0&&near)m.box((a+b)/2,y+.014,z,b-a,.054,.042,0xc2c4c2,STEEL)
  }
}
function end(m:Batch,a:number,b:number,z:number,top:number,bottom:number){
  m.box((a+b)/2,(top+bottom)/2,z,b-a+.051,top-bottom,.199,ivory,STEEL)
  m.box((a+b)/2,top,z,b-a+.101,.145,.239,graphite,STEEL)
}
export function swimplexRoofs(m:Batch,near:boolean){
  const split=53.56,start=38.58
  for(const [a,b] of [[54.025,81.85],[102.371,105.017]]){
    vault(m,a,b,start,split,low,near)
    end(m,a,b,start,low(start),7.19)
    end(m,a,b,split,high(split),low(split)-.191)
  }
  for(const x of [81.85,102.371])cheek(m,x,start,split,high,low)
  vault(m,81.85,102.371,38.528,split,high,near)
  vault(m,82.34,101.95,35.513,38.528,high,near)
  vault(m,87.995,96.405,32.57,35.513,high,near)
  for(const [a,b,z] of [[81.85,82.34,38.573],[82.34,87.995,35.513],[87.995,96.405,32.57],[96.405,101.95,35.513],[101.95,102.371,38.573]]){
    end(m,a,b,z,high(z),7.979)
  }
  for(const x of [87.995,96.405])cheek(m,x,32.57,35.513,high,()=>7.965)
  for(const x of [82.34,101.95])cheek(m,x,35.513,38.604,high,()=>7.965)
  cheek(m,54.025,start,split,low,()=>5.042)
  cheek(m,105.017,start,split,low,z=>z<42?6.935:7.82)
  vault(m,54.025,105.017,split,70.894,high,near)
  cheek(m,54.025,split,70.894,high,()=>5.026)
  cheek(m,105.017,split,70.894,high,()=>7.773)
  // Pool roof continues over the west porch. The tall concourse has a
  // shallow north-facing curve interrupted by a central glazed recess.
  vault(m,47.125,105.084,70.894,75.498,high,near)
  vault(m,47.125,56.479,75.498,93.263,high,near)
  vault(m,102.782,105.084,75.498,93.263,high,near)
  end(m,47.125,54.025,70.894,high(70.894),4.964)
  end(m,47.125,56.479,93.258,high(93.258),4.084)
  end(m,102.782,105.084,93.258,high(93.258),7.054)
  cheek(m,47.125,70.894,93.263,high,()=>4.152)
  cheek(m,105.084,70.894,93.263,high,()=>7.223)
  m.box(50.895,4.189,82.067,7.751,.224,22.442,ivory,STEEL)
  const a=56.479,b=102.782,z=75.498
  for(const [l,r] of [[a,75.213],[82.442,b]]){
    vault(m,l,r,z,93.263,hall,near)
    end(m,l,r,z,hall(z),high(z)-.17)
  }
  vault(m,75.213,82.442,82.825,93.263,hall,near)
  end(m,75.213,82.442,82.825,hall(82.825),10.084)
  for(const x of [a,b])cheek(m,x,z,93.263,hall,high)
  for(const x of [75.213,82.442])cheek(m,x,z,82.825,hall,()=>10.18)
  m.box(78.823,10.302,79.18,7.248,.245,7.345,0x758689,GLASS)
  for(let i=0;i<6;i++)m.box(75.247+i*1.429,10.43,79.176,.104,.138,7.383,graphite,STEEL)
  end(m,75.213,82.442,z,high(z),10.097)
  end(m,a,b,93.263,hall(93.263),9.423)
  m.box(107.215,9.042,70.158,4.222,3.032,9.151,zinc,STEEL)
  m.box(107.215,10.528,70.158,4.347,.143,9.308,graphite,STEEL)
  m.face(109.365,9.313,70.166,8.322,1.376,0x444846,SLATS,Math.PI*.5)
}
