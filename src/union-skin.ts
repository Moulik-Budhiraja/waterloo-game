import {Batch,BRICK,GLASS,PLASTER,STEEL,STONE} from './mesh.ts'
import {strips,type Layout} from './layout.ts'
import {aperture} from './aperture.ts'
import type {Graphics} from './graphics.ts'
import {local} from './geo.ts'
import {upper,lifeOrigin,lifeYaw,annexSoffit,annexLength} from './union-plan.ts'
import {lowDeck,officeRoof,originalRoof} from './life-original.ts'
import {officeEnd,officeStart,lifeTop,loftDeck} from './life-centre-plan.ts'
import {ringDatum} from './life-gates.ts'
import {pacSkin} from './pac-skin.ts'
import {unionRoofs} from './life-terraces.ts'
import {lifeSkin} from './life-centre-skin.ts'

const iron=0x282e34,frame=0x344049,white=0xe1e5e1
const brick=0xac7954,coal=0x42474c,top=lifeTop
const half=Math.PI/2
// The recent addition folds around the old courtyard. Its glazed upper
// level is cantilevered above the concrete colonnade that faces the green.
export function unionSkin(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  if(l.b.ref==='PAC')return pacSkin(m,l,gfx,near)
  const {b}=l,sign=gfx.poster,base=b.base
  const root=l.origin,yaw=l.yaw
  const outer=b.p.map(p=>local(0,0,-yaw,p[0]-root[0],p[1]-root[1]))
  m.frame(...[root[0],base,root[1],yaw] as const,()=>{
    originalRoof(m,outer,near)
    unionRoofs(m,outer,near)
  })
  lifeSkin(m,windows,l,outer,near)
  if(near)m.frame(lifeOrigin[0],base,lifeOrigin[1],lifeYaw,()=>{
    m.box(-2.636,8.613,-48.919,.123,11.438,4.873,0x242525,STEEL)
    sign.sign(m,'Warrior curtain',-2.568,8.613,-48.919,4.791,11.344,half,0x15171b,0xffcc18,'art')
  })
  for(const [i,e] of l.edges.entries()){
    if(i>=17&&i<=27)continue
    const wallStart=m.indices.length,glassStart=windows.indices.length
    const w=e.length
    const entry=e.door?e.door.t-w/2:NaN
    const north=i>=28&&i<=34
    const start=outer[i][0],end=outer[(i+1)%outer.length][0]
    const center=Math.min(start,end)
    const H=i===34?loftDeck:north?top:i<14||i>=44?lowDeck:officeRoof(center)
    m.frame(e.x,base,e.z,e.yaw,()=>{
      const glass=(x:number,span:number,y0:number,y1:number,v=0,col=0x527484)=>{
        if(span<=.005||y1<=y0)return
        if(near){
          windows.face(...m.world(x,(y0+y1)*.5,v),span,y1-y0,col,0,e.yaw)
        }else m.face(x,(y0+y1)*.5,v,span,y1-y0,col,GLASS)
      }
      const solid=(x:number,span:number,y0:number,y1:number,c:number,kind=BRICK,offset=0,th=.166)=>{
        if(span<=.006||y1<=y0)return
        m.box(x,(y0+y1)*.5,offset,span+.005,y1-y0,th,c,kind)
      }
      if((i===14||i===42)){
        // The outside wall continues right up to the change in roof level.
        const splits=[0,1,...[officeStart,officeEnd].map(x=>(x-start)/(end-start)).filter(t=>t>0&&t<1)].sort((a,b)=>a-b)
        for(let j=1;j<splits.length;j++){
          const a=splits[j-1],b=splits[j],u=(a-.5)*w,v=(b-.5)*w
          const y=officeRoof(start+a*(end-start)),z=officeRoof(start+b*(end-start))
          if(Math.max(y,z)<=H+.001)continue
          m.quad([u,H-.06,.015],[v,H-.06,.015],[v,z,.015],[u,y,.015],brick,BRICK)
          m.quad([u,y,.015],[v,z,.015],[v,H-.06,.015],[u,H-.06,.015],brick,BRICK)
          m.tube([u,y,.048],[v,z,.048],.11,.11,iron,4,STEEL)
        }
      }
      const vestibule=i===61
      if(i===31)m.face(annexLength/2,-2.511,0,w-annexLength,5.033,0x817c73,STONE)
      else if(!e.common)m.face(0,-2.511+(vestibule?ringDatum:0),0,w+.008,5.033,0x817c73,STONE)
      else for(const [u,v] of strips(e))m.face((u+v-w)/2,-2.511,0,v-u,5.033,0x817c73,STONE)
      if(vestibule){
        solid(0,w,1.807,H,brick)
        for(const [u,v] of strips(e)){
          const s=v-u,x=(u+v-w)/2
          solid(x,s,ringDatum,-.868,frame,STEEL)
          glass(x,s,-.869,1.803)
          solid(x,s,1.095,1.157,frame,STEEL)
        }
        glass(entry,e.door!.w,1.207,1.814)
        for(const s of [-1,1])solid(entry+s*2.008,.093,ringDatum,1.816,frame,STEEL)
        m.box(entry,1.831,1.665,4.349,.154,3.36,0x777a78,STEEL)
        m.box(entry,1.966,3.345,4.503,.418,.138,frame,STEEL)
        if(near)sign.sign(m,'STUDENT LIFE CENTRE',entry,1.967,3.421,3.606,.329,0,frame,white)
      }else if(i===52&&e.link){
        const h=e.link.y-base,mid=e.link.t-w/2
        solid(0,w,h-.21,3.607,brick)
        m.box(mid,h+2.993,.516,3.354,.266,1.119,iron,STEEL)
        for(const s of [-1,1])m.box(mid+s*1.297,h+.543,.33,.114,1.422,.114,0xd4aa34,STEEL)
        if(near)sign.sign(m,'BIKE CENTRE',mid,h+2.989,1.09,2.632,.249,0,iron,white)
        for(let k=0;k<3;k++){
          const x=(k-1)*2.925
          m.box(x,1.658,.088,2.299,1.735,.169,frame,STEEL)
          for(const s of [-1,1])m.box(x+s*.535,1.658,.189,1.013,1.578,.028,0x547381,GLASS)
        }
        solid(0,w,3.565,3.754,iron,STEEL)
      }else if(north){
        for(const [u,v] of strips(e)){
          const x=(u+v-w)/2,s=v-u
          if(i===32||i===33||i===34||i===28&&x>6){
            if(i===33){
              glass(x,s,.131,9.829)
              solid(x,s,0,.161,coal,STEEL)
            }else {
              solid(x,s,0,4.078,0x55575d,BRICK)
              glass(x,s,4.074,9.823)
            }
            const n=Math.ceil(s/1.456)
            for(let j=0;j<=n;j++)solid(x-s/2+j*s/n,.079,i===33?.127:4.035,9.83,iron,STEEL,.082,.182)
            for(const y of [4.13,8.309,9.811])m.box(x,y,.097,s,.071,.137,iron)
            solid(x,s,9.808,H,0x797b7e,53)
          }else if(i===31){
            solid((annexLength-w)/2,annexLength,annexSoffit-base,H,0x545860,BRICK)
            solid(annexLength/2,w-annexLength,0,H,0x545860,BRICK)
          }else solid(x,s,0,H,0x545860,BRICK)
          if(near&&s>2.643)for(let j=-s*.5;j<=s*.5;j+=.879)m.box(x+j,H-2.14,.128,.1,3.019,.297,0x44474a,STEEL,.311)
        }
        if(e.door)glass(entry,e.door.w,2.874,H)
      }else{
        const cladding=brick
        const ribbon=i===0||i===6||i===10||i===14||i===42||i===45||i===50||i>=53&&i<=64
        for(const [u,v] of strips(e)){
          const s=v-u,x=(u+v-w)/2
          if(!ribbon||s<1.61)solid(x,s,0,H,cladding)
          else{
            const n=Math.max(1,Math.ceil(s/6.661))
            for(let j=0;j<n;j++){
              const pitch=s/n,span=pitch-.661,at=x+(j+.5-n/2)*pitch
              const glazing=[63,46,10,14,52,60,62].includes(i)
              const lo=glazing?.657:1.332,hi=H<6.4?2.526:glazing?3.297:2.81
              const sill=H<6.4?3.782:6.071,head=H<6.4?5.154:7.638
              for(const sign of [-1,1])solid(at+sign*(pitch-.331)/2,.339,0,H,cladding,BRICK,.028,.255)
              solid(at,span,0,lo,cladding);glass(at,span,lo,hi)
              if(H>head){
                solid(at,span,hi,sill,cladding);glass(at,span,sill,head)
                solid(at,span,head,H,cladding)
              }else solid(at,span,hi,H,cladding)
              for(const y of (H>head?[lo,hi,sill,head]:[lo,hi]))m.box(at,y,.082,span,.084,.165,frame,STEEL)
              if(near)for(let k=1;k<4;k++){
                solid(at+span*(k/4-.5),.076,lo,hi,frame,STEEL,.044,.111)
                if(H>head)solid(at+span*(k/4-.5),.076,sill,head,frame,STEEL,.044,.111)
              }
            }
          }
        }
        if(e.door){
          solid(entry,e.door.w,2.794,H,cladding)
          m.box(entry,3.354,.882,e.door.w+1.27,.536,2.047,0x494641,STEEL)
          for(const s of [-1,1])m.box(entry+s*(e.door.w*.5+.135),1.516,.239,.241,3.037,.62,0xbeb8b0,STONE)
          if(near)sign.sign(m,'STUDENT LIFE CENTRE',entry,3.353,1.913,e.door.w+.89,.459,0,iron,white)
        }
        if(i!==14&&i!==42)m.box(0,H-.046,.038,w+.06,.143,.291,iron,STEEL)
      }
      if(e.common){
        const x=(e.common[1]+e.common[0]-w)*.5,s=e.common[1]-e.common[0]
        const gallery=upper+1.014
        solid(x,s,gallery-.268,gallery-.021,0x8a8987,PLASTER)
        solid(x,s,gallery+3.408,H,0x8a8987,PLASTER)
      }
    })
    if(e.link){aperture(m,wallStart,e.link);aperture(windows,glassStart,e.link)}
  }
}
