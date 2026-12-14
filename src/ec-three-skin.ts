import {Batch,GLASS,STEEL,ROOF,STONE,LIGHT,PAINT,SLATS} from './mesh.ts'
import type {Layout} from './layout.ts'
import {edgeFrame,strips} from './layout.ts'
import type {Graphics} from './graphics.ts'
import {ecThreeBase,ecThreeOrigin,ecThreeOutline,ecThreeUpper,ecThreeRoof,ecThreeYaw,ecThreeRise as rise} from './ec-three-plan.ts'
import {eastOfficeRoof} from './eng-enterprise-shell.ts'

const pi=Math.PI,ink=0x22242b,bronze=0x474242,precast=0xc7bfb0,frame=0x393537
const crown=rise*2+.877,vestibule=2.702,lintel=6.891
// The drawing gives a long band of windows in the re-entrant office
// corner, interrupted at every column line. The end stair shafts have
// solid side walls. The diagonal corner has a separate two-storey bay.
function facing(m:Batch,g:Batch,l:Layout,near:boolean){
  for(const [i,e] of edgeFrame(ecThreeOutline).entries()){
    const w=e.length,door=l.edges[i]?.door,front=i>=8&&i<=16,bay=front&&(i<11||i>14)
    const tall=[21,22,23].includes(i)
    const solid=!bay&&!tall&&(w<5.66||i===26||i===3||i===2||i===11||i===12||i===13||i===14)
    const glazed=front||i===29
    const top=front?i<11?vestibule:i===12?5.984:i===11||i===13?6.112:lintel:crown-.023
    m.frame(e.x,0,e.z,e.yaw,()=>g.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,-1.18,0,w+.062,2.37,.191,0x8d887f,STONE)
      const pane=(x:number,y:number,width:number,h:number)=>{
        if(glazed)g.box(x,y,-.037,width,h,.037,0x849491,GLASS)
        else {
          m.face(x,y,-.018,width,h,0x454749,GLASS)
          if(near)m.face(x,y,-.054,width,h,0x657474,GLASS,pi)
        }
        const n=Math.max(1,Math.round(width/(bay?.974:1.486)))
        if(near)for(let j=0;j<=n;j++)m.box(x+(j/n-.5)*width,y,.018,.055,h+.05,.119,frame,STEEL)
        for(const s of [-1,1])m.box(x,y+s*h*.5,.014,width+.05,.075,.174,frame,STEEL)
      }
      const panel=(x:number,y:number,width:number,h:number,c=precast)=>{
        if(width<.004||h<.004)return
        if(near)m.box(x,y,-.004,width+.043,h,.231,c,STONE)
        else m.face(x,y,.112,width+.064,h+.027,c,STONE)
      }
      if(solid){
        for(const [a,b]of strips(l.edges[i]))panel((a+b-w)*.5,top*.5,b-a,top)
        if(door){
          const h=door.height??2.11
          panel(door.t-w*.5,(top+h)*.5,door.w,top-h)
        }
        if(near)for(let x=2.122;x<w-.21;x+=2.536)m.box(x-w*.5,top*.5,.116,.016,top,.018,0x827e72,PAINT)
        return
      }
      if(door){
        for(const [a,b]of strips(l.edges[i]))panel((a+b-w)*.5,top*.5,b-a,top,bronze)
        const h=door.height??2.11
        pane(door.t-w*.5,(top+h)*.5,door.w,top-h)
        return
      }
      for(let n=0;n<(top<rise?1:2);n++){
        const y=n*rise,base=bay?.067:tall?.238:1.014
        const upper=n?top-y:Math.min(top,rise)
        const head=front?upper-(n?.147:.172):tall?rise-.438:rise-1.128
        panel(0,y+base/2,w,base,front?bronze:precast)
        const N=Math.max(1,Math.round(w/7.61))
        for(let j=0;j<N;j++){
          const x=((j+.5)/N-.5)*w,W=w/N
          const post=front?.008:tall?.084:.303
          pane(x,y+(base+head)*.5,W-post,head-base)
          if(!front)for(const s of [-1,1])panel(x+s*(W-post*.5)*.5,y+(base+head)*.5,post*.5,head-base)
          if(near&&front&&upper>2.416)m.box(x,y+2.273,.018,W,.069,.123,frame,STEEL)
        }
        panel(0,y+(upper+head)*.5,w,upper-head,front?bronze:precast)
      }
      if(near&&!front){
        m.box(0,rise,.114,w,.064,.047,0x776e65,PAINT)
        for(let j=2.54;j<w-.21;j+=2.54){
          for(const n of [0,1])m.box(j-w*.5,n*rise+rise-.477,.116,.023,.918,.021,0x887f75,PAINT)
        }
      }
    }))
  }
}
function corner(m:Batch,g:Batch,near:boolean){
  // Two small flat caps, an inset curtain and a diagonal sloping roof.
  // Ground and upper plans register separately on the corner mullions.
  m.slab(ecThreeOutline.slice(8,12),vestibule,bronze,ROOF)
  m.slab(ecThreeOutline.slice(8,12),vestibule-.103,0xe4e0d2,PAINT,[],true)
  const curtain=edgeFrame(ecThreeUpper)[8]
  const {x,z,yaw,length:w}=curtain,h=lintel-vestibule
  m.frame(x,vestibule,z,yaw,()=>{
    m.box(0,.019,0,w+.065,.245,.167,bronze,STEEL)
    m.box(0,h-.037,0,w+.047,.133,.196,bronze,STEEL)
    for(const y of [1.523,3.717])m.box(0,y,.019,w,.068,.149,frame,STEEL)
    for(let k=0;k<=5;k++)m.box((k/5-.5)*w,h*.5,.018,.076,h,.15,frame,STEEL)
  })
  g.frame(x,vestibule,z,yaw,()=>g.box(0,h*.5,-.037,w,h,.036,0x8a9b99,GLASS))
  const bay=[ecThreeOutline[8],[22.822,18.434],[25.465,15.83],ecThreeOutline[15],
    ecThreeOutline[16],ecThreeOutline[17]] as typeof ecThreeOutline
  m.slab(bay,lintel,0x78766c,ROOF)
  m.slab(bay,lintel-.084,0xe2ded4,PAINT,[],true)
  // Along the diagonal the cap falls 3.5 m in 5.6 m. A lower central
  // strip separates the two standing seams which continue past the wall.
  m.frame(22.316,0,15.439,pi/4,()=>{
    const Y=(z:number)=>9.214-.639*z,end=5.672
    for(const s of [-1,1]){
      const a=s*1.392,l=Math.min(a,s*.42),r=Math.max(a,s*.42)
      m.quad([l,Y(end),end],[r,Y(end),end],[r,Y(0),0],[l,Y(0),0],0x805853,ROOF)
      const back=3.775
      m.quad([a,lintel,0],[a,lintel,back],[a,Y(back),back],[a,Y(0),0],0x694a43,STEEL)
      m.quad([a,Y(end),end],[a,Y(0),0],[a,Y(0)-.273,0],[a,Y(end)-.273,end],0x694a43,STEEL)
    }
    m.quad([-.436,Y(end)-.058,end],[.436,Y(end)-.058,end],[.436,Y(0)-.058,0],[-.436,Y(0)-.058,0],0x4b5256,GLASS)
    m.quad([-1.397,Y(end)-.262,end],[1.397,Y(end)-.262,end],[1.397,Y(end),end],[-1.397,Y(end),end],bronze,STEEL)
    m.quad([-1.396,Y(0)-.266,0],[1.396,Y(0)-.266,0],[1.396,Y(end)-.266,end],[-1.396,Y(end)-.266,end],bronze,STEEL)
    if(near)for(const q of [-1.4,-.422,.422,1.4])m.tube([q,Y(0),0],[q,Y(end),end],.067,.067,0x96716a,6,STEEL)
  })
}
function upper(m:Batch,g:Batch,near:boolean){
  m.slab(ecThreeRoof,2*rise,0x706e68,ROOF)
  corner(m,g,near)
  for(const [i,e]of edgeFrame(ecThreeRoof).entries()){
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,crown-.448,0,e.length+.073,.91,.382,precast,STONE)
      m.box(0,crown,.006,e.length+.108,.082,.535,0xbebeb9,STEEL)
      // Close the diagonal above the glazing to the main roof.
      if(i===7)m.box(0,(2*rise+lintel)*.5,-.071,e.length-2.858,2*rise-lintel+.124,.142,bronze,STEEL)
    })
  }
  m.box(22.48,2*rise+.363,5.307,3.419,.742,3.276,0x949892,SLATS)
  m.box(22.48,2*rise+.755,5.307,3.511,.083,3.36,0xa6a7a2,STEEL)
  // The smaller raised housings and single discharge stack are visible
  // beside the taller banks in both the laser survey and orthophoto.
  for(const [x,z,w,d,h]of [[.354,-17.011,2.088,1.164,1.798],[2.606,-4.401,1.487,1.431,1.399],
    [7.747,-11.84,2.105,.802,1.307]]){
    m.box(x,2*rise+h*.5,z,w,h,d,0x838781,SLATS)
    m.box(x,2*rise+h,z,w+.076,.071,d+.075,0xbdb9b6,STEEL)
  }
  m.post(-9.866,2*rise,2.889,2.206,.314,frame,10,.216,STEEL)
  m.post(-9.866,2*rise+2.204,2.889,.084,.359,0xb8b4ad,10,.372,STEEL)
  if(!near)return
  for(const [x,z,r]of [[-12.208,.991,.192],[7.663,-9.249,.43],[7.662,-10.921,.426],[3.721,-16.926,.511],
    [.751,-3.132,.216],[11.524,13.345,.411],[13.183,10.228,.179],[15.721,9.358,.291]]){
    m.post(x,2*rise,z,.449,r,frame,10,r*.867,STEEL)
    m.post(x,2*rise+.449,z,.131,r*1.032,0xd8d7cd,10,r*.79,STEEL)
  }
}
function labels(m:Batch,gfx:Graphics){
  m.frame(21.7,0,20,0,()=>{
    m.box(0,2.431,.114,2.333,.331,.097,ink,STEEL)
    gfx.poster.sign(m,'EAST CAMPUS 3',0,2.434,.17,2.113,.257,0,ink,0xfbd052)
    m.box(0,2.644,.19,2.641,.119,.537,bronze,STEEL)
    m.box(0,2.575,.316,1.822,.037,.112,0xfff3d8,LIGHT)
    for(const s of [-1,1])m.box(s*1.091,1.143,.15,.151,2.292,.145,bronze,STEEL)
  })
  m.frame(-25.978,0,18.476,-pi/2,()=>{
    gfx.poster.sign(m,'EC3',0,2.488,.121,1.183,.386,0,ink,0xffd15f)
    m.box(0,2.792,.169,.733,.131,.284,0x393835,STEEL)
    m.box(0,2.717,.229,.646,.031,.152,0xfff7df,LIGHT)
  })
  m.frame(25.61,0,7.45,pi/2,()=>{
    gfx.poster.sign(m,'195',0,3.591,.129,1.569,.594,0,ink,0xf8f4e6)
  })
}
export function ecThreeSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const [x,z]=ecThreeOrigin
  m.frame(x,ecThreeBase,z,ecThreeYaw,()=>g.frame(x,ecThreeBase,z,ecThreeYaw,()=>{
    facing(m,g,l,near)
    upper(m,g,near)
    if(near)labels(m,gfx)
  }))
  eastOfficeRoof(m,l,near,false)
}
