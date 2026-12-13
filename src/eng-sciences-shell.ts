import {Batch,BRICK,GLASS,LIGHT,PLASTER,ROOF,SLATS,STEEL,STONE,tint} from './mesh.ts'
import {distSq,random,type Pt} from './geo.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'
import {aperture} from './aperture.ts'
import {openings} from './joints.ts'
import {facadeOpenings} from './eng-windows.ts'
import {earthChem,earthLocal,eastFloors,eastLevel} from './eng-east-plan.ts'
import {escCanopy,escPiers} from './eng-sciences-plan.ts'
import {universityGlass} from './eng-court.ts'
import {pi} from './furniture.ts'

const brick=0xb18670,stone=0xb2a18b,cream=0xdad5c8
const aluminum=0x9d9d98,steel=0x6a706f,white=0xd3d3cd,blue=0x526974

// The link across the Rock Garden lane has five bays. In the museum's
// RG1 panorama, the three centre bays each span six upright sashes.
const gallery:Pt[]=[[.619,4.103],[4.305,9.326],[9.523,14.539],[14.744,19.773],[19.966,23.459]]
function exterior(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean,n:number,e:Edge){
  const w=e.length,base=earthChem.base+eastLevel(earthChem,n)
  const north=e.z<30.913,arm=e.x< -99&&e.length>22
  const middle=Math.abs(e.x+96.945)<.019
  const south=Math.abs(e.z-123.219)<.019
  const high=Math.abs(e.x+73.489)<.019&&n===2
  const gates=openings(l,n).filter(d=>distSq(...earthLocal(d.x,d.z),e.a,e.b)<.002)
  const entry=gates.some(t=>!('peer' in t))||middle
  const bottom=n===1?-1.344:base-.228
  const top=n===3?(north?12.53:13.242):earthChem.base+eastLevel(earthChem,n+1)-.221
  const first=m.indices.length,second=g.indices.length
  const seed=random(312+n*137+Math.round(e.x*141+e.z*242))
  let rows=facadeOpenings(plan.data.assembly?.['ESC-'+n],e,south?.411:.277,.676)
  if(arm)rows=gallery
  else if(!!gates.length||middle)rows=[[.093,w-.093]]
  else if(north&&w>7)rows=[[.216,w-.216]]
  else if(w<3.383||north)rows=[]
  // Discard the opening in the bridge end wall until both wings
  // are surveyed. Its neighbouring facade then closes the space.
  if(!gates.length&&e.x< -121)rows=[]
  const trim=arm?white:aluminum
  const clear=near&&(entry||arm||north||n===3&&e.x< -96.33)
  const from=entry?base+.119:north?base+1.398:arm?base+.919:base+.846
  const to=entry?base+3.292:north?base+2.603:arm?base+2.904:base+2.987
  m.frame(e.x,0,e.z,e.yaw,()=>{
    const face=(u:number,v:number,a:number,b:number,c:number,style:number,depth=.052)=>{
      if(v-u<.011||b-a<.008)return
      const x=(u+v-w)*.5
      m.face(x,(a+b)*.5,depth,v-u+.012,b-a+.004,c,style)
      if(near)m.face(x,(a+b)*.5,-.135,v-u+.013,b-a+.004,style===BRICK?0xdac7ae:0xdbd8cd,PLASTER,pi)
    }
    let at=0
    for(const [u,v] of rows){
      if(v-u<.074)continue
      face(at,u,bottom,top,arm?white:brick,arm?STONE:BRICK)
      const x=(u+v-w)*.5,d=v-u,panel=north?brick:arm?0xb8b6ad:stone
      face(u,v,bottom,from,panel,north?BRICK:STONE,-.015)
      face(u,v,to,top,panel,north?BRICK:STONE,-.015)
      const count=arm?(d>4?6:4):north?6:entry?Math.max(1,Math.round(d/1.331)):Math.max(1,Math.round(d/.807))
      const cell=d/count
      for(let j=0;j<count;j++){
        const t=u+(j+.5)*cell-w*.5
        if(clear)g.face(...m.world(t,(from+to)*.5,-.096),cell+.003,to-from+.01,0xbad0d7,universityGlass,e.yaw+l.yaw)
        else{
          const col=seed()<.258?0x86969d:seed()<.487?0x637784:blue
          m.face(t,(from+to)*.5,-.093,cell+.005,to-from+.009,tint(col,.817+seed()*.339),GLASS)
          if(near)m.face(t,(from+to)*.5,-.111,cell+.005,to-from+.009,0xadbbc0,GLASS,pi)
        }
        if(near&&j)m.box(t-cell*.5,(from+to)*.5,-.036,.048,to-from,.126,trim,STEEL)
      }
      if(near){
        for(const s of [-1,1]){
          m.box(x+s*d*.5,(from+to)*.5,-.038,.064,to-from+.128,.197,trim,STEEL)
          if(!arm&&!north&&!entry)m.box(x+s*(d*.5+.041),(bottom+top)*.5,.036,.096,top-bottom,.203,brick,BRICK)
        }
        for(const y of [from,to])m.box(x,y,-.015,d+.052,.062,.231,trim,STEEL)
        if(!north)m.box(x,to-(entry?.471:.652),-.044,d,.043,.118,trim,STEEL)
      }
      at=v
    }
    face(at,w,bottom,top,arm?white:brick,arm?STONE:BRICK)
    if(n===3)m.box(0,top,.028,w+.118,.128,.257,steel,STEEL)
    if(n===1)m.box(0,base-.185,.027,w+.049,.348,.167,stone,STONE)
    if(arm){
      m.box(0,base-.04,.192,w+.148,.549,.697,white,STONE)
      if(n===3)m.box(0,13.07,.163,w+.148,.397,.673,white,STONE)
      for(const u of [0,4.201,9.426,14.643,19.867,w]){
        m.box(u-w*.5,(top+bottom)*.5,.186,.257,top-bottom+.087,.637,white,STONE)
        if(near)m.box(u-w*.5,(top+bottom)*.5,.525,.064,top-bottom+.087,.084,aluminum,STEEL)
      }
    }
    if(high&&near)m.box(0,base+3.341,.649,w+.197,.093,1.501,aluminum,STEEL)
  })
  for(const d of gates){
    aperture(m,first,d,.519,2.839)
    aperture(g,second,d,.519,2.839)
  }
}

function bridges(m:Batch,near:boolean){
  // Undersides of the two overpasses. The column crosses are plotted
  // on the first storey, independent of the mullions on the upper two.
  m.box(-110.24,5.19,107.407,23.697,.252,17.574,0xaba79d,STONE)
  for(const [x,z] of escPiers){
    for(const t of [0,1])m.box(x,3.106,z,t?.649:.307,4.105,t?.307:.649,stone,STONE)
    m.box(x,4.887,z,.721,.346,.722,stone,STONE)
  }
  for(const z of [103.922,111.292])m.box(-110.248,4.969,z,23.696,.196,.668,stone,STONE)
  m.box(-85.111,5.262,25.963,3.169,.323,10.533,stone,STONE)
  m.box(-85.111,3.995,26.03,7.541,.194,10.496,white,STEEL)
  m.box(-85.111,4.097,26.03,7.552,.048,10.495,steel,ROOF)
  for(const [x,z] of escCanopy)m.post(x,.968,z,2.989,.082,aluminum,10,.097,STEEL)
  m.box(-97.881,4.747,56.635,2.172,.139,5.692,aluminum,STEEL)
  m.box(-97.836,4.879,56.635,2.055,.162,5.556,steel,ROOF)
  m.box(-97.691,5.256,107.652,1.452,.209,6.821,stone,STONE)
  if(!near)return
  for(const z of [22.051,25.763,29.442])m.box(-85.111,3.866,z,1.997,.083,.126,0xffedcf,LIGHT)
  for(const x of [-120.344,-115.279,-110.125,-104.963,-99.866])
    for(const z of [101.383,107.39,113.674])m.box(x,5.019,z,1.224,.087,.112,0xfff0d6,LIGHT)
}

// Laser returns put the main parapet at 13.2 and the narrow centre
// plenum at 14.7. The covered plant is not part of the public stack.
function roof(m:Batch,near:boolean){
  m.box(-85.163,13.095,77.17,26.484,.204,92.104,0xafaca4,ROOF)
  m.box(-110.239,13.095,107.416,23.695,.187,17.584,0xa7a69e,ROOF)
  m.box(-85.111,12.426,25.965,3.192,.213,10.484,0xb1ac9e,ROOF)
  for(const [x,z,w,d] of [[-84.427,69.985,6.871,71.002],[-85.491,108.67,19.343,6.893],[-90.818,98.131,7.826,13.468]]){
    m.box(x,13.795,z,w,1.644,d,0xa9a59b,SLATS)
    m.box(x,14.646,z,w+.123,.119,d+.122,0xbdb7af,ROOF)
  }
  if(!near)return
  for(let i=0;i<6;i++){
    const z=67.34+i*1.815
    m.box(-77.53,13.801,z,3.102,1.237,1.756,0x929391,SLATS)
    m.post(-77.526,14.390,z,.267,.782,steel,12,.762,STEEL)
    m.post(-77.526,14.648,z,.069,.63,0x3c4547,12,.621,STEEL)
  }
  for(const x of [-87.243,-81.711])m.box(x,14.868,69.714,.294,.354,68.473,aluminum,STEEL)
  for(const z of [67.401,72.688,77.25])m.box(-79.083,14.286,z,5.799,.673,.716,aluminum,STEEL)
}

export function sciencesSkin(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean){
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(const n of eastFloors(earthChem))
      for(const e of edgeFrame(earthChem.outline(n)))exterior(m,g,l,plan,near,n,e)
    bridges(m,near)
    roof(m,near)
  })
}
