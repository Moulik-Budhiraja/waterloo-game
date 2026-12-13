import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,STEEL,STONE,SLATS,WOOD} from './mesh.ts'
import {edgeFrame,strips,type Layout} from './layout.ts'
import {aperture} from './aperture.ts'
import type {Graphics} from './graphics.ts'
import {local,boxRing,type Ring} from './geo.ts'
import {third,upper} from './union-plan.ts'

const iron=0x282e34,frame=0x344049,white=0xe1e5e1,steel=0xc0c7ca
const silver=0xadacab
const brick=0xac7954,clay=0x936749,coal=0x42474c,top=14.19
const pi=Math.PI,half=pi/2
export function topWing(p:Ring):Ring {
  return [...p.slice(18,36),[-14.58,-12.427],[-18.373,3.146],[-29.933,14.487],[-30.061,35.426]]
}
// The recent addition folds around the old courtyard. Its glazed upper
// level is cantilevered above the concrete colonnade that faces the green.
export function unionSkin(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l,slc=b.ref==='SLC',sign=gfx.poster,base=b.base
  const root=l.origin,yaw=l.yaw
  const outer=b.p.map(p=>local(0,0,-yaw,p[0]-root[0],p[1]-root[1]))
  m.frame(...[root[0],base,root[1],yaw] as const,()=>{
    if(slc){
      const roof=[...outer.slice(35),...outer.slice(0,19),...topWing(outer).slice(18).reverse()]
      // Original hall, clerestory, roof lanterns and stair boxes.
      const cup=boxRing(-55.531,1.627,21.153,20.731,0)
      m.slab(roof,9.568,0x686260,ROOF,[cup])
      m.slab(topWing(outer),top,0x656866,ROOF)
      for(const e of edgeFrame(topWing(outer)).slice(17))m.box(e.x,11.84,e.z,e.length+.045,4.689,.156,coal,53,e.yaw)
      m.box(-55.531,13.367,1.627,21.267,.286,20.892,0x756f66,ROOF)
      for(const e of edgeFrame(cup)){
        m.frame(e.x,0,e.z,e.yaw,()=>{
          m.box(0,11.451,0,e.length,3.825,.138,0xa58d74,BRICK)
          m.box(0,13.617,0,e.length+.153,.203,.312,white,STEEL)
        })
      }
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
        const x=-55.531+(i-1.5)*1.716,z=1.627+(j-1.5)*1.718
        m.box(x,13.634,z,1.417,.273,1.421,0xb9b9b6)
        m.post(x,13.765,z,.299,.702,0xece7da,10,.495,STEEL)
      }
      for(const [x,z,w,d] of [[-71.12,-13.05,9.476,16.623],[-44.67,-18.653,14.23,7.541],[-65.739,25.663,14.86,9.557]]){
        m.box(x,10.293,z,w,1.557,d,0x897c70,SLATS)
        m.box(x,11.105,z,w+.17,.225,d+.166,0x494e4e,ROOF)
      }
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
  for(const [i,e] of l.edges.entries()){
    const wallStart=m.indices.length,glassStart=windows.indices.length
    const w=e.length,ext=slc&&i>=19&&i<=27,rock=slc&&(i===26||i===27)
    const entry=e.door?e.door.t-w/2:NaN
    const north=slc&&i>=28&&i<=34
    const H=slc?i>=18&&i<=34?top:9.573:i===8||i===9||i===10?9.524:13.976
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
      m.face(0,-2.511,0,w+.008,5.033,0x817c73,STONE)
      if(!slc&&i===22){
        const door=-3.24,left=-7.682,right=1.209
        solid(0,w,0,upper-.012,0x885538)
        solid((left-w*.5)*.5,left+w*.5,upper-.03,H,clay)
        solid((right+w*.5)*.5,w*.5-right,upper-.03,9.234,clay)
        solid(door,right-left,upper+3.027,H,clay)
        for(let j=0;j<8;j++){
          const x=left+(j+.5)*(right-left)/8
          solid(x,1.112,upper,upper+3.069,0x344047,GLASS,.025,.113)
          solid(x,1.073,upper+.031,upper+.914,0x96242a,STEEL,.115,.083)
          solid(x-.531,.067,upper,upper+3.052,steel,STEEL,.137,.094)
          if(near){
            m.box(x,upper+2.28,.102,1.145,.077,.086,steel)
            m.box(x,upper+1.108,.173,.823,.048,.048,silver,STEEL)
          }
        }
        solid(door,9.472,upper+2.881,upper+3.053,iron,STEEL,.672,1.426)
        solid(door,9.624,upper+3.042,upper+3.817,clay,BRICK,.822,1.716)
        for(let j=0;j<4;j++)m.box(door+(j-1.5)*2.433,upper+2.855,.954,.682,.047,.326,0xffebc7,LIGHT)
        if(near)sign.sign(m,'PAC   /   RED SOUTH',door,upper+3.435,1.693,3.064,.396,0,0x542526,white)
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
      }else if(ext){
        // Glass down to floor level in all the public-facing bays.
        const column=0xd5d2c9,beam=third-.324
        for(const [u,v] of strips(e)){
          const x=(u+v-w)/2,span=v-u
          solid(x,span,0,.239,0xbec1bb,STONE,.025,.274)
          glass(x,span,.226,rock?H-.487:beam)
        }
        const openings=rock?Math.ceil(w/2.161):Math.max(1,Math.round(w/5.54))
        for(let j=0;j<=openings;j++){
          const x=-w/2+j*w/openings
          if(!e.door||Math.abs(x-entry)>e.door.w/2+.273){
            if(rock||!near)solid(x,rock?.094:.359,.016,rock?H:beam,rock?frame:column,rock?STEEL:STONE,.21,rock?.113:.456)
            else{
              solid(x,.486,.02,beam,0xe1dcd2,STONE,.322,.852)
              solid(x,.089,.007,beam,0xb6b6b1,STONE,.747,.112)
            }
          }
          if(j===openings)continue
          if(!rock&&near)for(const t of [.25,.5,.75]){
            const dx=x+w*t/openings
            const lintel=e.door&&Math.abs(dx-entry)<e.door.w*.5+.08?2.864:.177
            solid(dx,.058,lintel,beam,frame,STEEL,.012,.136)
          }
        }
        for(const y of rock?[3.582,7.237,10.787]:[2.894,5.058,7.169,9.026])m.box(0,y,.051,w,.084,.106,frame,STEEL)
        if(!rock){
          solid(0,w,beam-.096,beam+.278,steel,STEEL,.25,1.21)
          solid(0,w,beam-.177,beam-.101,0xacaeaa,STEEL,.436,1.324)
          glass(0,w,beam+.236,H-.24,.682,0x779aa3)
          for(const y of [beam+.504,H-1.074,H-.246])m.box(0,y,.721,w,.089,.102,frame,STEEL)
          const count=Math.max(1,Math.round(w/.969))
          for(let j=0;j<=count;j++){
            const x=j*w/count-w/2
            solid(x,.064,beam+.26,H-.11,frame,STEEL,.701,.102)
            if(near||j%2===0)m.box(x,(H+beam)/2+.057,1.014,.126,H-beam-.235,.629,white,STEEL,.185)
          }
          m.box(0,H-.105,.533,w+.04,.263,1.286,white,STEEL)
          if(near)for(let j=0;j<openings;j++)m.box((j+.5)*w/openings-w/2,beam-.213,.762,.789,.038,.113,0xfff8df,LIGHT)
        }else{
          m.box(0,H-.255,.161,w+.071,.609,.728,coal,STEEL)
          m.box(0,H-.143,.441,w+.173,.344,1.446,0x414548,STEEL)
          if(i===26){
            const x=-w/2+10.617
            solid(x,4.531,.018,H-.433,0x474951,BRICK,.072,.419)
            if(near)sign.sign(m,'Warrior curtain',x,8.763,.315,3.838,8.634,0,iron,white,'art')
          }
        }
        if(e.door){
          glass(entry,e.door.w,2.772,rock?H-.51:beam)
          m.box(entry,3.291,.736,e.door.w+1.32,.449,1.74,iron,STEEL)
          const sideWidth=rock?.455:.401
          for(const side of [-1,1])solid(entry+side*(e.door.w/2+sideWidth/2+.127),sideWidth,0,3.242,iron,STEEL,.449,1.284)
          if(near){
            m.box(entry,3.029,.816,e.door.w-.28,.042,.136,0xfff4da,LIGHT)
            const title=rock?'WARRIOR RECREATION':'STUDENT LIFE CENTRE'
            sign.sign(m,title,entry,3.288,1.609,e.door.w+.534,.396,0,iron,white)
          }
        }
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
              const lo=glazing?.657:1.332,hi=glazing?3.297:2.81
              for(const sign of [-1,1])solid(at+sign*(pitch-.331)/2,.339,0,H,cladding,BRICK,.028,.255)
              solid(at,span,0,lo,cladding);glass(at,span,lo,hi)
              solid(at,span,hi,6.078,cladding);glass(at,span,6.071,modern?8.576:7.638)
              solid(at,span,modern?8.568:7.638,H,cladding)
              if(!slc&&i===18)solid(at,span,9.621,H,0xefece1,STEEL,.143,.238)
              for(const y of [lo,hi,6.067,modern?8.563:7.641])m.box(at,y,.082,span,.084,.165,frame,STEEL)
              if(near)for(let k=1;k<4;k++){
                solid(at+span*(k/4-.5),.076,lo,hi,frame,STEEL,.044,.111)
                solid(at+span*(k/4-.5),.076,6.076,modern?8.565:7.636,frame,STEEL,.044,.111)
              }
            }
          }
        }
        if(e.door){
          solid(entry,e.door.w,2.794,H,cladding)
          if(i===52&&slc)glass(entry,e.door.w,2.811,4.157,.146)
          m.box(entry,3.354,.882,e.door.w+(slc?1.27:2.7),.536,2.047,slc?0x494641:0xcbcbc5,STEEL)
          for(const s of [-1,1])m.box(entry+s*(e.door.w*.5+.135),1.516,.239,.241,3.037,.62,0xbeb8b0,STONE)
          if(near)sign.sign(m,slc?'STUDENT LIFE CENTRE':'PHYSICAL ACTIVITIES COMPLEX',entry,3.353,1.913,e.door.w+(slc?.89:2.59),.459,0,iron,white)
        }
        m.box(0,H-.046,.038,w+.06,.143,.291,iron,STEEL)
      }
      if(e.common){
        const x=(e.common[1]+e.common[0]-w)*.5,s=e.common[1]-e.common[0]
        solid(x,s,3.834,upper-.051,0x8a8987,PLASTER)
        solid(x,s,upper+3.408,H,0x8a8987,PLASTER)
      }
    })
    if(e.link){aperture(m,wallStart,e.link);aperture(windows,glassStart,e.link)}
  }
}
