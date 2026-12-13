import {BRICK,GLASS,STONE,STEEL,type Batch,type V} from './mesh.ts'
import type {Edge,Layout} from './layout.ts'
import type {CoveredPassage} from './city-data.ts'
import {GLAZED_BAY,PARKING_BAY} from './city-windows.ts'
import {passageFrame,passageGap,iconColumns,iconPier,iconPierSize} from './city-passages.ts'
import {facade,type Wall} from './city-facades.ts'

const reveal=0x302d33,brick=0x4d4142,trim=0xc6bfb4,steel=0x25292d
const taupe=0x564f51,radius=3.284,archTop=9.657

// The frontage and its backing are interrupted by the passage. A doorway
// can still exist on the uninterrupted part of a facade.
export function passageWall(f:Wall,e:Edge,q:CoveredPassage){
  const gap=passageGap(e,q)
  if(!gap)return false
  const {m,w,style}=f
  const icon=style==='icon',hub=style==='hub'
  const h=icon?archTop:q.h,n=icon?3:1
  for(const [a,b] of [[-w/2,gap.left],[gap.right,w/2]]){
    const width=b-a,x=(a+b)/2
    if(width<.014)continue
    const bays=Math.max(1,Math.round(width/(icon?2.92:hub?2.34:3.48)))
    m.face(x,-1.543,0,width,3.106,0x78716e,STONE)
    if(!icon&&!hub){
      m.face(x,h/2,0,width,h,f.wall,BRICK)
      continue
    }
    const kind=icon&&!gap.street?PARKING_BAY:GLAZED_BAY
    m.face(x,h/2,0,width,h,icon?0x3d424a:0x52606a,kind,0,[f.seed,0,f.seed+bays,n])
    if(!f.detail)continue
    for(let i=0;i<=bays;i++){
      const u=a+(i/bays)*width
      m.box(u,h/2,.067,icon?.286:.153,h,.247,icon?brick:steel,icon?BRICK:STEEL)
      if(icon&&gap.street&&i%2===0)m.box(u,h*.748,.165,.263,h*.49,.133,0xc6c2b7,STONE)
    }
    if(icon&&gap.street)m.box(x,6.21,.316,width,.243,.77,0xd5d2ca,STONE)
  }
  facade({...f,opening:undefined,lo:h,ground:false,levels:f.levels-n})
  return true
}

function iconArch(m:Batch,h:number,half:number,len:number,detail:number){
  const steps=28
  const arc=(i:number,z:number,r=radius):V=>{
    const theta=Math.PI*(1-i/steps)
    return [r*Math.cos(theta),h+r*Math.sin(theta),z]
  }
  const band=(i:number,z0:number,z1:number,r:number,col:number)=>
    m.quad(arc(i,z0,r),arc(i+1,z0,r),arc(i+1,z1,r),arc(i,z1,r),col)
  // A ribbed barrel vault with two strips of warm inset glazing.
  for(let i=0;i<steps;i++){
    band(i,-len,0,radius,reveal)
    if(detail===2&&i>2&&i<steps-3&&Math.abs(i+.5-steps*.5)>2&&i%4!==0){
      const count=12
      for(let j=0;j<count;j++)band(i,-len+j*len/count+.069,-len+(j+1)*len/count-.069,radius-.027,0xe4d7b7)
    }
  }
  for(const end of [false,true]){
    m.frame(0,0,end?-len:0,end?Math.PI:0,()=>{
      const z=.067
      for(let i=0;i<steps;i++){
        const a=arc(i,z),b=arc(i+1,z)
        m.quad(a,b,[b[0],archTop+.038,z],[a[0],archTop+.038,z],taupe,STONE)
        if(detail){
          m.quad(arc(i,.143),arc(i+1,.143),arc(i+1,.143,radius+.174),arc(i,.143,radius+.174),reveal)
          m.quad(arc(i,.171,radius+.187),arc(i+1,.171,radius+.187),
            arc(i+1,.171,radius+.315),arc(i,.171,radius+.315),0x6a6263)
        }
      }
      for(const side of [-1,1]){
        const x=side*(radius+half)*.5,w=half-radius
        m.face(x,(h+archTop)*.5,z,w,archTop-h+.074,taupe,STONE)
        m.box(x,h,.063,w,.213,.296,reveal)
        if(!detail)continue
        for(const y of [h+1.46,h+3.887]){
          m.face(x,y,.096,1.756,1.798,0x464245,GLASS)
          m.box(x,y-.942,.146,1.953,.149,.315,reveal)
          m.box(x,y,.138,.072,1.79,.083,steel)
        }
      }
      m.box(0,archTop+.019,.082,half*2+.194,.231,.312,reveal)
    })
  }
  for(const side of [-1,1]){
    const x=side*iconPier
    m.box(x,h-.122,-len/2,iconPierSize+.16,.251,len,reveal)
    for(const d of iconColumns(len)){
      m.box(x,h*.5-.36,-d,iconPierSize,h+.72,iconPierSize,brick,BRICK)
      if(detail)m.box(x,.959,-d,iconPierSize+.037,.09,iconPierSize+.04,trim,STONE)
    }
  }
}

export function portico(m:Batch,l:Layout,detail:number){
  const {b}=l,q=b.city?.ground
  if(!q)return
  const {from,length,yaw}=passageFrame(q.p),{half,h}=q
  const icon=b.city?.style==='icon'
  m.frame(from[0],b.base,from[1],yaw-Math.PI*.5,()=>{
    for(const side of [-1,1]){
      const angle=-side*Math.PI*.5
      m.face(side*half,(h-1.64)/2,-length/2,length+.108,h+1.65,icon?brick:0x8d7362,BRICK,angle)
      if(detail)m.box(side*(half-.022),.958,-length/2,.084,.096,length,trim,STONE)
      const x=side*half,u=icon?side*radius:0
      const a=Math.min(x,u),b=Math.max(x,u)
      m.quad([a,h,0],[a,h,-length],[b,h,-length],[b,h,0],icon?reveal:0x6c665f)
      if(detail===2)for(let z=-1.97;z>-length;z-=3.31)
        m.box((x+u)*.5,h-.044,z,.396,.043,.551,0xe8dfcc)
    }
    if(icon)iconArch(m,h,half,length,detail)
  })
}
