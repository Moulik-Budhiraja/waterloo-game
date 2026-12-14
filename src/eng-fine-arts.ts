import {engOrigin,engYaw} from './eng-plan.ts'
import {strips,type Layout} from './layout.ts'
import {GLASS,STEEL,STONE,SLATS,ROOF,type Batch} from './mesh.ts'
import {letters} from './letters.ts'

const chalk=0xd3d5cd,sill=0xbdbbb2,dark=0x373c3e,rib=0x99a09d
export const artsRed=0xa52229

export function artsLeaf(m:Batch,w:number,side:number){
  m.box(0,1.361,0,w-.019,2.691,.073,artsRed,STEEL)
  for(const s of [-1,1]){
    m.box(0,1.669,.044*s,w-.343,1.057,.019,dark)
    m.box(0,1.669,.052*s,w-.407,.996,.016,0x4b6774,GLASS)
  }
  m.box(0,1.057,-.117,w-.141,.067,.051,sill,STEEL)
  m.post((w*.5-.123)*side,.86,.086,.519,.021,sill,8,.021,STEEL)
}

function windowBay(m:Batch,x:number,w:number,low:number,h:number,near:boolean){
  m.box(x,low+h*.5,.075,w+.136,h+.121,.098,0x50575b,STEEL)
  m.face(x,low+h*.5,.128,w,h,0x304751,159,0,[0,0,1,h])
  m.box(x,low-.026,.102,w+.255,.104,.247,sill,STONE)
  if(near)for(const dy of [.29,.732]){
    m.box(x,low+h*dy,.155,w+.04,.066,.055,0x898f8e,STEEL)
  }
}

export function artsWarehouse(m:Batch,l:Layout,near:boolean){
  // 2018 laser returns show the art studios rising through the centre of
  // the lower warehouse, and a second, smaller upper level above stores.
  const y=l.b.base,lower=4.864
  m.slab(l.b.p,y+lower,0x77736d,ROOF)
  for(const [i,e]of l.edges.entries()){
    const w=e.length
    m.frame(e.x,y,e.z,e.yaw,()=>{
      for(const [a,b]of strips(e)){
        const width=b-a,c=(a+b-w)/2
        if(width<.025)continue
        m.face(c,-1.193,.008,width,4.297,0xbdb8a8,STONE)
        m.face(c,2.847,.018,width,lower-.821,chalk,STEEL)
        m.box(c,.869,.061,width,.109,.138,sill,STONE)
        if(near){
          const n=Math.max(1,Math.round(width/.412))
          for(let j=0;j<n;j++)m.box(a-w/2+(j+.5)*width/n,2.846,.042,.05,lower-.869,.067,0xb2bab6,STEEL)
          for(const h of [.233,.447,.659])m.box(c,h,.028,width,.015,.038,rib)
        }
      }
      m.box(0,lower,.022,w+.092,.108,.195,rib,STEEL)
      if(e.door){
        const x=e.door.t-w/2,gallery=i===0
        m.face(x,(lower+2.74)/2,.02,e.door.w,lower-2.74,chalk,STEEL)
        m.box(x,2.841,.269,e.door.w+.384,.175,.613,artsRed,STEEL)
        if(gallery){
          m.box(x,3.604,.094,3.03,1.292,.121,artsRed,STEEL)
          letters(m,'UWAG',x,3.579,.164,2.581,.591,.028,0xf7f6ef)
        }else if(i===11){
          m.box(x+2.037,1.623,.202,.874,.314,.112,0x252c2e,STEEL)
          letters(m,'FINE ARTS',x+2.037,1.623,.277,.777,.125,.024,0xf0f1ec)
        }
      }
      if(i===11){
        for(const u of [7.901,13.355,18.306,24.46,27.925,30.628,35.534]){
          windowBay(m,u-w/2,1.171,1.079,1.818,near)
        }
      }
      if(i===12)for(let j=0;j<11;j++){
        const u=4.18+6.565*j
        if(j===1||j===5||j===9)continue
        windowBay(m,u-w/2,1.516,1.353,1.463,near)
      }
      if(i===0||i===3||i===4){
        const n=Math.floor(w/4.418)
        for(let j=0;j<n;j++){
          const u=(j+.5)*w/n
          if(e.door&&Math.abs(u-e.door.t)<3.239)continue
          windowBay(m,u-w/2,1.654,1.343,1.462,near)
        }
      }
    })
  }
  m.frame(engOrigin[0],y,engOrigin[1],engYaw,()=>{
    const raised=(x0:number,x1:number,z0:number,z1:number,top:number)=>{
      const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0
      m.box(x,(lower+top)/2-.074,z,w,top-lower+.151,d,chalk,STEEL)
      m.box(x,top,z,w+.163,.123,d+.157,rib,STEEL)
      m.box(x,top+.074,z,w-.158,.055,d-.162,0x686863,ROOF)
      if(near)for(const s of [-1,1]){
        for(let j=.173;j<w;j+=.408)
          m.box(x0+j,(lower+top)/2,z+s*d/2,.048,top-lower,.079,0xaeb6b5,STEEL)
        for(let j=.178;j<d;j+=.411)
          m.box(x+s*w/2,(lower+top)/2,z0+j,.088,top-lower,.037,0xb3baba,STEEL)
      }
    }
    raised(-42.109,-21.036,-109.991,-30.681,7.371)
    raised(-45.421,-42.113,-109.991,-103.841,7.372)
    raised(-81.452,-42.417,-147.067,-128.394,6.13)
    raised(-81.471,-73.022,-128.398,-115.86,6.13)
    m.box(-36.985,7.687,-30.719,10.343,.497,.148,0xb6bbb7,STEEL)
    for(const x of [-42.098,-31.923])m.box(x,7.693,-32.045,.128,.555,2.714,chalk,STEEL)
    // The projecting vent and parapet at the Fine Arts entrance are
    // also visible in the foreground of the approach to Engineering 7.
    m.box(-41.255,4.521,-30.201,2.145,9.107,2.669,chalk,STEEL)
    m.box(-41.255,9.031,-30.201,2.28,.143,2.84,rib,STEEL)
    m.box(-41.255,9.109,-30.201,1.873,.059,2.48,0x444548,ROOF)
    if(near)for(let j=0;j<8;j++)m.box(-42.2+j*.271,4.494,-28.854,.037,8.948,.042,rib,STEEL)
    for(const z of [-82.112,-76.09]){
      m.box(-23.648,8.107,z,2.337,1.369,2.102,0xbec3c3,SLATS)
      m.box(-23.648,8.816,z,2.379,.091,2.178,0xaaaead,STEEL)
      m.post(-23.648,8.864,z,.062,.738,dark,12,.738,STEEL)
    }
  })
}
