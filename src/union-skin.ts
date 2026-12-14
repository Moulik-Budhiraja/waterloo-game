import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,STEEL,STONE,SLATS,WOOD} from './mesh.ts'
import {edgeFrame,strips,type Layout} from './layout.ts'
import {aperture} from './aperture.ts'
import type {Graphics} from './graphics.ts'
import {local,type Ring} from './geo.ts'
import {third,upper,athleticHeights,lifeOrigin,lifeYaw} from './union-plan.ts'
import {lowDeck,officeRoof,originalRoof} from './life-original.ts'
import {officeEnd,officeStart,lifeTop,lifeThird} from './life-centre-plan.ts'
import {ringDatum} from './life-gates.ts'
import {lifeSkin} from './life-centre-skin.ts'

const iron=0x282e34,frame=0x344049,white=0xe1e5e1,steel=0xc0c7ca
const silver=0xadacab
const brick=0xac7954,clay=0x936749,coal=0x42474c,top=lifeTop
const pi=Math.PI,half=pi/2
// The recent addition folds around the old courtyard. Its glazed upper
// level is cantilevered above the concrete colonnade that faces the green.
export function unionSkin(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l,slc=b.ref==='SLC',sign=gfx.poster,base=b.base
  const root=l.origin,yaw=l.yaw
  const outer=b.p.map(p=>local(0,0,-yaw,p[0]-root[0],p[1]-root[1]))
  m.frame(...[root[0],base,root[1],yaw] as const,()=>{
    if(slc){
      originalRoof(m,outer,near)
      m.slab(lifeThird(outer),top,0x656866,ROOF)
      for(const [x,z,w,d,a] of [[14.272,-10.011,23.479,10.24,.748],[22.255,-33.514,6.471,23.493,0]]){
        m.box(x,15.876,z,w,3.463,d,0x353b40,53,a)
        m.box(x,17.663,z,w+.14,.26,d+.163,iron,ROOF,a)
      }
    }else{
      const inner=[...outer.slice(0,9),[20.773,10.934],[20.773,-20.036],...outer.slice(11)] as Ring
      m.slab(inner,13.966,0x5c5d5a,ROOF)
      // The lower aquatic wing terminates along the blue side of the PAC.
      m.slab([inner[9],outer[9],outer[10],inner[10]],9.488,0x666661,ROOF)
      m.box(20.719,11.739,-4.55,.179,4.543,31.145,clay,BRICK)
      for(let j=0;j<6;j++){
        const x=23.289+5.214*j
        m.box(x,9.785,-15.444,3.485,.575,1.558,0xa8a9a5,SLATS)
        m.box(x,10.094,-15.444,3.573,.149,1.669,0x737473,STEEL)
      }
      for(const s of [-1,1]){
        const u=-17.916+22.136*s,v=u+12.955*s
        const a:[number,number,number]=[u,15.582,-23.211],b:[number,number,number]=[u,15.582,13.817]
        const c:[number,number,number]=[v,14.1,13.817],d:[number,number,number]=[v,14.1,-23.211]
        m.quad(a,b,c,d,0x585b5b,ROOF);m.quad(d,c,b,a,0x585b5b,ROOF)
        for(let j=0;j<36;j++){
          const z=-23.117+1.051*j
          m.tube([u,15.606,z],[v,14.127,z],.055,.055,0x646767,5,STEEL)
        }
        for(const z of [-23.194,13.801]){
          const A:[number,number,number]=[u,14.001,z],B:[number,number,number]=[u,15.588,z],C:[number,number,number]=[v,14.013,z]
          m.tri(A,B,C,white,STEEL);m.tri(C,B,A,white,STEEL)
        }
      }
      m.box(-17.916,14.706,-3.124,44.443,1.527,53.277,0xdee0da,STEEL)
      m.box(-17.916,15.476,-3.124,44.623,.179,53.455,0xbdbdb8,ROOF)
      for(let j=0;j<4;j++){
        m.box(-31.664+j*5.835,14.737,33.614,4.311,1.83,3.443,0x919694,SLATS)
        m.box(-31.664+j*5.835,15.671,33.614,4.454,.195,3.665,0xd4d6d5,ROOF)
      }
      for(const s of [-1,1]){
        const x=-17.937+s*26.046
        m.box(x,14.231,-6.711,7.231,.492,45.349,0x3e4241,ROOF)
        m.box(x,14.742,-6.711,.358,.841,45.349,0x595a55,STEEL)
      }
    }
  })
  if(slc){
    lifeSkin(m,windows,l,outer,near)
    if(near)m.frame(lifeOrigin[0],base,lifeOrigin[1],lifeYaw,()=>{
      m.box(-2.636,8.613,-48.919,.123,11.438,4.873,0x242525,STEEL)
      sign.sign(m,'Warrior curtain',-2.568,8.613,-48.919,4.791,11.344,half,0x15171b,0xffcc18,'art')
    })
  }
  for(const [i,e] of l.edges.entries()){
    if(slc&&i>=17&&i<=27)continue
    const wallStart=m.indices.length,glassStart=windows.indices.length
    const w=e.length
    const entry=e.door?e.door.t-w/2:NaN
    const north=slc&&i>=28&&i<=34
    const start=outer[i][0],end=outer[(i+1)%outer.length][0]
    const center=Math.min(start,end)
    const H=slc?north?top:i<14||i>=44?lowDeck:officeRoof(center):i===8||i===9||i===10?9.524:13.976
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
      if(slc&&(i===14||i===42)){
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
      const vestibule=slc&&i===61
      m.face(0,-2.511+(vestibule?ringDatum:0),0,w+.008,5.033,0x817c73,STONE)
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
      }else if(slc&&i===52&&e.link){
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
      }else if(!slc&&(i===22||i===27)){
        const upper=(i===27?4.984:4.973)-base
        const door=i===27?-2.128:-1.507,left=door-3.391,right=door+3.391
        solid(0,w,0,upper-.012,0x885538)
        solid((left-w*.5)*.5,left+w*.5,upper-.03,H,clay)
        solid((right+w*.5)*.5,w*.5-right,upper-.03,9.234,clay)
        solid(door,right-left,upper+3.027,H,clay)
        for(let j=0;j<8;j++){
          const x=left+(j+.5)*(right-left)/8
          solid(x,(right-left)/8+.011,upper,upper+3.069,0x344047,GLASS,.025,.113)
          solid(x,(right-left)/8-.047,upper+.031,upper+.914,0x96242a,STEEL,.115,.083)
          solid(x-(right-left)/16,.067,upper,upper+3.052,steel,STEEL,.137,.094)
          if(near){
            m.box(x,upper+2.28,.102,1.145,.077,.086,steel)
            m.box(x,upper+1.108,.173,.823,.048,.048,silver,STEEL)
          }
        }
        solid(door,9.472,upper+2.881,upper+3.053,iron,STEEL,.672,1.426)
        solid(door,9.624,upper+3.042,upper+3.817,clay,BRICK,.822,1.716)
        for(let j=0;j<4;j++)m.box(door+(j-1.5)*2.433,upper+2.855,.954,.682,.047,.326,0xffebc7,LIGHT)
        if(near)sign.sign(m,i===27?'PAC   /   RED SOUTH':'PAC   /   WEST',door,upper+3.435,1.693,3.064,.396,0,0x542526,white)
        m.box(4.743,upper+1.947,-.384,6.817,4.063,1.146,0x8e5b40,BRICK)
        // Clipped pyramidal corner and tall vertical vent over Red South.
        const hip=(x:number,y:number,z:number,side:number)=>[[x-side,y,z+side],[x+side,y,z+side],[x+side,y,z-side],[x-side,y,z-side]] as [number,number,number][]
        const lower=hip(4.612,upper+4.03,-3.187,3.559),higher=hip(4.612,H-.764,-3.187,1.862)
        for(let j=0;j<4;j++){
          const k=(j+1)%4
          m.quad(lower[j],lower[k],higher[k],higher[j],0x5b6166,ROOF)
          m.tube(lower[j],higher[j],.069,.069,frame,5)
          if(j===0)for(let i=1;i<6;i++)m.tube([4.612-3.56+i*1.188,upper+4.067,.414],[4.612-1.862+i*.621,H-.733,-1.274],.029,.029,coal,5)
        }
        m.box(4.612,H+.618,-3.259,3.771,4.84,3.769,0xa19577,53)
        m.box(4.612,H+3.06,-3.259,3.941,.157,3.949,iron,STEEL)
        m.box(4.574,9.253,.161,6.958,.183,.246,0xb6b8b6)
        solid(4.621,6.873,9.287,H+.01,0x52595d,ROOF,-3.712,.059)
        solid(-3.32,9.711,H-.566,H-.05,white,STEEL,.113,.713)
        m.tri([-8.141,H-.1,.473],[-8.141,H-2.941,.473],[1.469,H-.211,.473],white,STEEL)
        m.tube([-8.141,H-2.941,.479],[1.469,H-.211,.479],.116,.116,steel,6,STEEL)
        solid(1.039,.409,9.125,H+.172,0x815237,BRICK,.321,.563)
        solid(8.117,.576,9.231,H+.011,clay,BRICK,-5.342,4.856)
      }else if(!slc&&(i===0||i===23)){
        const centre=i===0?-1.918:2.624,grade=(i===0?4.984:4.973)-base
        const span=i===0?2.836:5.679
        solid(0,w,0,H,clay)
        m.box(centre,grade+1.41,.084,span,2.827,.093,iron,STEEL)
        const n=i===0?3:6
        for(let j=0;j<n;j++){
          const u=centre+span*((j+.5)/n-.5)
          solid(u,span/n-.046,grade+.032,grade+.931,i===0?0x902731:0x355b79,STEEL,.147,.057)
          solid(u,span/n-.046,grade+.966,grade+2.697,0x49707b,GLASS,.147,.061)
          m.box(u,grade+1.09,.209,span/n-.147,.047,.047,silver,STEEL)
        }
        m.box(centre,grade+2.833,.751,span+.171,.186,1.51,iron,STEEL)
      }else if(!slc&&i===18){
        solid(0,w,0,H,clay)
        solid(0,w+.092,H-2.346,H+.233,white,STEEL,.17,.527)
        const A:[number,number,number]=[-w/2,H-.175,.476],B:[number,number,number]=[-w/2,H-3.728,.476],C:[number,number,number]=[w/2,H-.519,.476]
        m.tri(A,B,C,white,STEEL)
        for(const s of [-1,1]){
          solid(s*(w*.5-1.6),3.175,0,H+.461,clay,BRICK,.436,1.167)
          if(near)m.box(s*(w*.5-1.649),H+.368,.476,3.423,.168,1.263,iron,STEEL)
        }
      }else if(!slc&&[8,9,10].includes(i)){
        for(const [u,v] of strips(e)){
          const span=v-u,x=(v+u-w)/2
          solid(x,span,0,H,0x8e5b41,BRICK)
          if(i===8&&x>0)solid(x,span,4.412,5.337,0x545860,STEEL,.447,.922)
          if(i===9)solid(x,span,3.282,4.048,0x68574a,STEEL,.331,.699)
        }
        if(e.door){
          solid(entry,e.door.w,2.821,H,clay)
          solid(entry,5.451,3.116,3.607,iron,STEEL,1.233,2.601)
          solid(entry,5.537,3.593,3.686,0xcbcbc8,STEEL,1.247,2.618)
          for(let j=0;j<4;j++)m.box(entry,3.04,1.035+j*.342,3.891,.051,.082,0xffeed0,LIGHT)
          if(near)sign.sign(m,'PAC EAST',entry,3.356,2.548,2.45,.415,0,iron,white)
        }
        m.box(0,H-.046,.038,w+.06,.143,.291,iron,STEEL)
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
          }else solid(x,s,0,H,0x545860,BRICK)
          if(near&&s>2.643)for(let j=-s*.5;j<=s*.5;j+=.879)m.box(x+j,12.632,.128,.1,3.019,.297,0x44474a,STEEL,.311)
        }
        if(e.door)glass(entry,e.door.w,2.874,H)
      }else{
        const modern=!slc&&[0,1,2,3,4,5].includes(i)
        const cladding=modern?0x626369:slc?brick:clay
        const ribbon=slc?i===0||i===6||i===10||i===14||i===42||i===45||i===50||i>=53&&i<=64:modern||[8,10,18,22,26].includes(i)
        for(const [u,v] of strips(e)){
          const s=v-u,x=(u+v-w)/2
          if(!ribbon||s<1.61)solid(x,s,0,H,cladding)
          else{
            const n=Math.max(1,Math.ceil(s/6.661))
            for(let j=0;j<n;j++){
              const pitch=s/n,span=pitch-.661,at=x+(j+.5-n/2)*pitch
              const glazing=modern||slc&&[63,46,10,14,52,60,62].includes(i)
              const lo=glazing?.657:1.332,hi=H<6.4?2.526:glazing?3.297:2.81
              const sill=H<6.4?3.782:6.071,head=H<6.4?5.154:modern?8.576:7.638
              for(const sign of [-1,1])solid(at+sign*(pitch-.331)/2,.339,0,H,cladding,BRICK,.028,.255)
              solid(at,span,0,lo,cladding);glass(at,span,lo,hi)
              if(H>head){
                solid(at,span,hi,sill,cladding);glass(at,span,sill,head)
                solid(at,span,head,H,cladding)
              }else solid(at,span,hi,H,cladding)
              if(!slc&&i===18)solid(at,span,9.621,H,0xefece1,STEEL,.143,.238)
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
          m.box(entry,3.354,.882,e.door.w+(slc?1.27:2.7),.536,2.047,slc?0x494641:0xcbcbc5,STEEL)
          for(const s of [-1,1])m.box(entry+s*(e.door.w*.5+.135),1.516,.239,.241,3.037,.62,0xbeb8b0,STONE)
          if(near)sign.sign(m,slc?'STUDENT LIFE CENTRE':'PHYSICAL ACTIVITIES COMPLEX',entry,3.353,1.913,e.door.w+(slc?.89:2.59),.459,0,iron,white)
        }
        if(!slc||i!==14&&i!==42)m.box(0,H-.046,.038,w+.06,.143,.291,iron,STEEL)
      }
      if(e.common){
        const x=(e.common[1]+e.common[0]-w)*.5,s=e.common[1]-e.common[0]
        const gallery=slc?upper+1.014:athleticHeights[2]
        solid(x,s,gallery-.268,gallery-.021,0x8a8987,PLASTER)
        solid(x,s,gallery+3.408,H,0x8a8987,PLASTER)
      }
    })
    if(e.link){aperture(m,wallStart,e.link);aperture(windows,glassStart,e.link)}
  }
}
