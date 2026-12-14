import {aperture} from './aperture.ts'
import {buildingPlate} from './building-plates.ts'
import {universityGlass} from './eng-court.ts'
import {earthLocal} from './eng-east-plan.ts'
import {backpans,facadeOpenings} from './eng-windows.ts'
import {half,pi} from './furniture.ts'
import {distSq,random,type Pt,type Ring} from './geo.ts'
import type {Signs} from './graphics.ts'
import {openings} from './joints.ts'
import {edgeFrame,type Layout,type Plan,type Edge} from './layout.ts'
import {BRICK,GLASS,PLASTER,ROOF,SLATS,STEEL,STONE,tint,type Batch,type V} from './mesh.ts'
import {stc} from './stc-plan.ts'

const grey=0xb2b5b4,sash=0x6b7478,brick=0xa17a62
const back=0xe6e4df,trim=0xced3d4,fin=0xe0e3e5
const y=(n:number)=>stc.base+stc.stops[n+1]
const near=(s:number,t:number)=>Math.abs(s-t)<.012
function course(m:Batch,g:Batch,l:Layout,plan:Plan,e:Edge,n:number,detail:boolean){
  const {length:w,x,z}=e,doors=openings(l,n).filter(q=>distSq(...earthLocal(q.x,q.z),e.a,e.b)<.003)
  const first=m.indices.length,second=g.indices.length
  const north=near(z,110.753),east=near(x,-147.49)
  // Two walls of the original Biology buildings are preserved inside
  // the atrium, including the projecting brick piers and existing windows.
  if(n<3&&(north&&x< -165.17||east&&z<155.111))return
  const corner=x< -212.51&&z>=116.323||x< -205.2&&z>=116.329&&z<121.941
  const stack=x> -160.23&&x< -153.413&&z>=156.477||near(x,-160.211)&&z>=156.477
  const riser=n===3&&x> -153.435&&z<116.51
  const joint=north||n===1&&near(x,-171.055)||near(x,-141.013)
  const roof=n>2&&x< -153.483&&z>121.998
  const ribbon=n===2&&(z>135.74||near(x,-212.462)&&z>=121.915)
  const main=n===1&&(z>127.24&&x<=-170.938||near(z,150.522)||doors.length>0||near(x,-212.462))
  const solid=stack||!doors.length&&(corner||joint||riser)
  const floor=y(n),top=n===5?stc.roof:y(n+1)-.157
  const bottom=n===1&&!(near(x,-153.43)&&z>163.93||near(z,163.96)&&x> -153.43)?-.355:floor-.16
  const glazing=doors.length>0||!solid&&(main||roof||ribbon||n>=3&&near(z,116.341))
  const spandrel=backpans(plan.data.assembly?.['STC-'+n],e,.463)
  const pane=!!(n===1&&doors.length)
  let bands:Pt[]=solid||w<1.091?[]:glazing?[[0,w]]:facadeOpenings(plan.data.assembly?.['STC-'+n],e,.197,.538)
  if(n===2&&x> -153.431&&x< -141.46&&z>153)bands=[]
  // The lab wings change depth at the fourth floor. A row of opaque
  // backpans masks the bench service chase below each north window.
  const sill=main?floor+.126:ribbon?floor+1.381:floor+1.164
  const head=Math.min(top-.225,main?floor+3.411:ribbon?floor+2.768:floor+2.918)
  const baseColor=stack||corner||n===1&&!main?brick:grey
  const mat=baseColor===brick?BRICK:STEEL
  const rand=random(411+n*167+Math.round(x*64+z*31))
  m.frame(x,0,z,e.yaw,()=>{
    function band(a:number,b:number,low:number,high:number,c=baseColor,kind=mat,d=.027){
      if(b-a<.015||high-low<.006)return
      const mid=(a+b-w)*.5
      m.face(mid,(low+high)*.5,d,b-a+.012,high-low+.012,c,kind)
      if(detail)m.face(mid,(low+high)*.5,-.137,b-a+.011,high-low+.01,back,PLASTER,pi)
    }
    let last=0
    for(const [a,b] of bands){
      band(last,a,bottom,top)
      const count=Math.max(1,Math.round((b-a)/(ribbon?.932:main?1.422:1.453)))
      const step=(b-a)/count
      for(let j=0;j<count;j++){
        const u=a+j*step,v=u+step,at=(u+v-w)*.5
        const col=main?0xc5c8c6:ribbon?[0x969fa4,0xb4c0c3,0xd1d3d3,0xb3b7b5][(rand()*4)|0]:tint(0xbac1c6,.85+.244*rand()).getHex()
        band(u,v,bottom,sill,col,STEEL,.013)
        band(u,v,head,top,col,STEEL,.013)
        const covered=spandrel.some(([p,q])=>u+step*.5>=p-.025&&u+step*.5<=q+.025)
        if(covered)band(u,v,sill,head,tint(col,.784).getHex(),STEEL,-.029)
        if(detail){
          if(!covered)g.face(...m.world(at,(head+sill)*.5,-.043),step+.005,head-sill+.016,0xacc2ce,universityGlass,l.yaw+e.yaw)
          const depth=ribbon&&j%3===1?.281:n>=3&&j%2===1?.379:.126
          m.box(at-step*.5,(top+bottom)*.5,depth*.5-.071,.059,top-bottom+.007,depth,depth>.2?fin:trim,STEEL)
          if(j===count-1)m.box(at+step*.5,(top+bottom)*.5,.012,.051,top-bottom,.129,trim,STEEL)
          if(main&&j%4===0)m.post(at-step*.5,floor,-.306,top-floor,.131,sash,9,.134,STEEL)
        }else if(!covered)m.face(at,(head+sill)*.5,-.03,step+.008,head-sill+.01,tint(0x4f6777,.682+.669*rand()),GLASS)
      }
      for(const h of [sill,head,...(main?[floor+2.558]:[])])m.box((a+b-w)*.5,h,.021,b-a,.056,.133,sash,STEEL)
      last=b
    }
    band(last,w,bottom,top)
    m.box(0,top-.046,.023,w+.073,.143,.206,n>=3?trim:sash,STEEL)
    if(n===2&&!stack&&ribbon)m.box(0,bottom+.153,.063,w+.095,.294,.327,fin,STEEL)
    if(pane)m.box(0,floor-.132,.052,w+.017,.236,.129,grey,STONE)
    if(n===1&&z>160&&x> -153.48&&pane){
      m.box(0,floor+3.351,1.283,w+.211,.171,2.723,sash,STEEL)
      m.box(0,floor+3.239,1.205,w,.081,2.334,trim,STEEL)
    }
  })
  for(const d of doors){
    aperture(m,first,d,.559,2.727)
    aperture(g,second,d,.559,2.727)
  }
}

// The north strip drains toward Biology 2. The eastern strip slopes the
// other way, toward Biology 1. Elevations sampled at 50 cm intervals.
function lantern(m:Batch,g:Batch,x:number,z:number,a:number,w:number,d:number,detail:boolean){
  m.frame(x,0,z,a,()=>{
    const n=Math.round(w/1.234),low=13.877,high=15.155
    const p=(u:number,t:number):V=>[u,low+(high-low)*t,d*t]
    const world=(u:number,t:number)=>m.world(...p(u,t))
    if(detail){
      for(let i=0;i<=n;i++){
        const u=i*w/n
        m.tube(p(u,0),p(u,1),.064,.064,trim,6,STEEL)
        if(i%5===0){
          m.box(u,13.418,d*.5,.211,.321,d,fin,STEEL)
          m.tube([u,13.56,0],p(u,.567),.056,.056,sash,6,STEEL)
          m.tube([u,13.56,d],p(u,.567),.056,.056,sash,6,STEEL)
        }
      }
      for(let i=0;i<=3;i++)m.tube(p(0,i/3),p(w,i/3),.075,.075,trim,6,STEEL)
      g.quad(world(0,1),world(w,1),world(w,0),world(0,0),0xbedce6,universityGlass)
    }else m.quad(p(0,1),p(w,1),p(w,0),p(0,0),0x83969d,GLASS)
    for(const t of [0,1])m.box(w*.5,13.752+.637*t,d*t,w,.416+1.276*t,.231,fin,STEEL)
    for(const u of [0,w]){
      g.quad(world(u,0),world(u,1),m.world(u,10.756,d),m.world(u,10.756,0),0xbed4d8,universityGlass)
      m.tube(p(u,0),p(u,1),.117,.117,grey,8,STEEL)
    }
  })
}
function roofs(m:Batch,g:Batch,detail:boolean){
  m.slab(stc.outline(5),25.09,0xa3a399,ROOF)
  m.slab([[-212.46,131.944],[-175.55,156.85],[-160.212,156.85],[-160.212,156.53],[-174.622,156.53],
    [-174.622,149.187],[-184.101,149.187],[-184.101,142.775],[-193.507,142.775],[-193.507,136.26],[-202.963,136.26],[-202.963,131.944]],11.197,0xa4a098,ROOF)
  const setback:Ring=[[-212.462,129.653],[-193.507,129.653],[-193.507,135.427],[-183.986,135.427],
    [-183.986,140.63],[-174.622,140.63],[-174.622,149.187],[-184.101,149.187],[-184.101,142.775],
    [-193.507,142.775],[-193.507,136.26],[-202.963,136.26],[-202.963,132.04],[-212.462,132.04]]
  m.slab(setback,20.212,0xa7a597,ROOF)
  m.box(-147.226,11.046,159.62,12.445,.127,9.116,0x9b9996,ROOF)
  m.box(-156.711,6.378,164.88,6.789,.127,3.403,0x9b9996,ROOF)
  m.box(-165.515,6.398,158.218,11.144,.159,2.943,0x9b9996,ROOF)
  // Recessed entrance underneath the folded second-floor ribbon.
  const under:Ring=[[-184.177,150.478],[-175.56,156.807],[-171.058,156.807],[-171.058,150.478]]
  m.slab(under,6.333,trim,STEEL,[],true)
  m.box(-176.172,26.197,120.941,38.426,2.19,2.275,0xb6b4b0,SLATS)
  m.box(-168.687,26.075,129.14,3.204,2.029,15.489,0xa7acaa,SLATS)
  if(detail)for(let i=0;i<13;i++){
    const x=-194.025+i*2.839
    m.box(x,27.419,120.941,2.626,.314,2.395,trim,STEEL)
    m.post(x,27.59,120.941,.506,.648,sash,12,.736,STEEL)
    m.post(x,28.021,120.941,.113,.594,0x272e30,12,.62,STEEL)
  }
  lantern(m,g,-212.457,110.753,0,47.29,5.626,detail)
  lantern(m,g,-147.487,116.41,-half,38.716,5.95,detail)
}
export function stcSkin(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean,signs?:Signs){
  m.frame(...[l.origin[0],0,l.origin[1],l.yaw] as const,()=>{
    for(let n=1;n<=5;n++)for(const edge of edgeFrame(stc.outline(n)))course(m,g,l,plan,edge,n,detail)
    roofs(m,g,detail)
    if(detail&&signs){
      buildingPlate(m,signs,l,stc.grade,-153.028,163.96)
      buildingPlate(m,signs,l,stc.grade,-212.674,111.276)
      buildingPlate(m,signs,l,stc.grade,-174.326,150.51)
    }
  })
}
