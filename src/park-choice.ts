import {Batch,STEEL,STONE,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {choice} from './park-plan.ts'
import {Netting} from './park-fence.ts'
import {CENTER,RADIUS,lerp} from './geo.ts'

// The 80-inch stainless works are individually shaped prayer caps and
// a sunbonnet. Roll a perforated hood from the lip to the rear seam,
// then turn a shallower, nearly round panel across the back.
const steel=0xb9b8b0,rim=0xb5b4b0
const forms=[
  {w:.504,h:.792,angle:2.782,peak:.384,tail:.095,rear:-.355,pinch:.172},
  {w:.583,h:.683,angle:2.327,peak:.422,tail:.03,rear:-.471,pinch:.243},
  {w:.537,h:.863,angle:3.067,peak:.507,tail:-.23,rear:-.303,pinch:.129},
  {w:.511,h:.754,angle:2.93,peak:.414,tail:.035,rear:-.482,pinch:.198}
]
export function bonnet(index:number,a:number,t:number):V{
  const {w,h,angle,peak,tail,rear,pinch}=forms[index]
  const theta=angle*a,cos=Math.cos(theta),sin=Math.sin(theta),c=2.032-h
  const lip=lerp(tail,peak,(1+cos)*.5)
  const r=t<=1?1-.104*t:.896*(2-t)
  const width=w*(1+(index===1?.123:0)*cos)
  const rearCurve=rear-.046*cos
  const depth=t<=1?lerp(lip,rearCurve,t):lerp(rearCurve,rear,t-1)-pinch*Math.sin((t-1)*Math.PI*.5)
  const y=c+h*cos*r-(index===2?.102:.063)*t
  return [width*sin*r,y,depth]
}

function skin(m:Batch,index:number){
  const N=36,M=7
  for(let i=0;i<N;i++){
    const a=2*i/N-1,b=2*(i+1)/N-1
    for(let j=0;j<2*M;j++){
      const u=j/M,v=(j+1)/M
      m.quad(bonnet(index,a,u),bonnet(index,b,u),bonnet(index,b,v),bonnet(index,a,v),steel,0,
        [i*3.23,j*2.9,(i+1)*3.23,(j+1)*2.9])
    }
  }
}
function frame(m:Batch,index:number){
  const w=[.708,.727,.704,.734][index]
  const tube=(a:V,b:V,r=.011)=>m.tube(a,b,r,r,rim,6,STEEL,false)
  for(const t of [0,1])for(let j=0;j<36;j++)tube(bonnet(index,j/18-1,t),bonnet(index,(j+1)/18-1,t),t?.013:.009)
  for(const v of [-1,1]){
    for(let j=0;j<8;j++)tube(bonnet(index,v,j/4),bonnet(index,v,(j+1)/4))
    for(const d of [-1,1])m.post(v*(w*.5-.055),.021,d*.181,.414,.021,rim,7,.021,STEEL)
    m.box(v*w*.5,.411,0,.041,.061,.511,rim,STEEL)
    if(index===1||index===0){
      const a=bonnet(index,v*.925,0),b=bonnet(index,v*.93,.892)
      const c:V=[b[0]*.929,.431,b[2]],d:V=[a[0]*.91,.43,a[2]]
      m.quad(a,b,c,d,steel,STEEL);m.quad(b,a,d,c,steel,STEEL)
      tube(c,d)
    }
  }
  for(let i=-4;i<=4;i++)m.box(0,.456,i*.054,w,.037,.052,steel,STEEL)
  m.box(0,.413,0,w-.033,.046,.455,rim)
  const edge=bonnet(index,-.475,.544)
  m.box(edge[0]+.018,edge[1],edge[2],.014,.103,.21,0xb5b4a8,STEEL)
  for(let i=0;i<3;i++)m.box(edge[0]+.026,edge[1]+(i-1)*.018,edge[2],.004,.006,.142,0x62665f)
}

export function choiceSeats(site:CampusProps){
  const net=new Netting()
  for(const [i,c] of choice.entries()){
    const {x,z,yaw}=c
    const y=Math.max(...c.p.map(p=>site.plan.terrain.at(...p)))+.016
    net.batch.frame(x,y,z,yaw,()=>skin(net.batch,i))
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>{
      m.box(0,-.119,0,c.length,.267,c.width,0xc2beb3,STONE)
      frame(m,i)
    }))
    const bounds=site.physics.outdoor
    bounds.box(x,z,.816,.551,yaw,y-.215,.738,false)
    for(const side of [-1,1])bounds.line(c.at(.413*side,-.377),c.at(.413*side,.278),.046,y+.16,y+1.766,false)
    bounds.line(c.at(-.413,-.377),c.at(.413,-.377),.064,y+.14,y+1.849,false)
    if(Math.hypot(x-CENTER[0],z-CENTER[1])<RADIUS)site.seat(x,y,z,yaw)
  }
  net.mount(site.group,true)
}
