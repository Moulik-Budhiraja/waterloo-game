import {BRICK,GLASS,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {dcWorld,dcYaw} from './davis-plan.ts'
import type {Layout} from './layout.ts'

// Circular sections of the stack fitted against the campus point cloud.
// The lip is a separate ring, not a continuation of the taper.
const datum=3.94,top=63.61
const [x,z]=dcWorld(-22.42,-180.26)
export const stack={x,z,y:datum+top,r:2.789,base:datum+1.482}
const skin=0xa97c61,soot=0x393438,brick=0xae7456,zinc=0xb5b6b1,band=0x494846
export function districtStack(m:Batch,near:boolean){
  const n=near?42:19
  m.frame(x,datum,z,dcYaw,()=>{
    const radius=(y:number)=>stack.r-y*.016
    m.post(0,.602,0,1.337,2.996,0x8f8981,n,2.918,STONE)
    m.post(0,1.901,0,59.327,radius(1.901),skin,n,radius(61.228),BRICK)
    m.post(0,61.221,0,2.346,radius(61.221),0x755944,n,1.8,BRICK)
    m.post(0,63.503,0,.145,1.932,soot,n,1.9,STEEL)
    if(near){
      for(const y of [59.857,61.329,62.273,63.202])m.post(0,y,0,.073,radius(y)+.042,band,n,radius(y)+.041,STEEL)
      for(let y=2;y<60;y+=2.91)m.post(0,y,0,.026,radius(y)+.021,0x8e674f,n,radius(y)+.022,STONE)
    }
  })
}
export function districtPlant(m:Batch,l:Layout,near:boolean){
  districtStack(m,near)
  const base=l.b.base
  m.frame(...[l.edges[0].a[0],datum,l.edges[0].a[1],dcYaw-.026] as const,()=>{
    // West boiler house and its climbing roof, high flat penthouse,
    // two eastern banks of heat exchangers and the low connecting roof.
    const block=(xmin:number,xmax:number,zmin:number,zmax:number,y:number,h:number,color=brick,kind=BRICK)=>{
      const w=xmax-xmin,d=zmax-zmin,u=xmin+w/2,v=zmin+d/2
      m.box(u,(y+h)/2,v,w,h-y,d,color,kind)
      m.horizontal(u,h+.021,v,w,d,0x89847d,ROOF)
      m.box(u,h-.052,v,w+.15,.139,d+.15,zinc,STEEL)
    }
    block(.017,25.916,-31.96,.012,-.4,9.196)
    block(25.867,29.475,-31.94,-14.449,-.4,9.156)
    block(29.42,47.218,-38.596,-14.349,-.4,10.821)
    block(20.826,25.966,-25.852,.326,9.083,21.352)
    const a:V=[2.955,9.219,.064],b:V=[20.847,18.293,.064]
    const c:V=[20.847,18.293,-25.94],d:V=[2.955,9.219,-25.94]
    m.quad(a,b,c,d,0x98958c,ROOF)
    for(const z of [0,-25.89]){
      const e:V=[2.941,9.046,z],f:V=[20.869,9.046,z],g:V=[20.869,18.349,z]
      if(z)m.tri(e,g,f,0xba805e,BRICK)
      else m.tri(e,f,g,0xba805e,BRICK)
      m.tube([2.93,9.197,z],[20.863,18.302,z],.1,.1,zinc,5,STEEL)
    }
    for(const [v,d] of [[-21.484,8.669],[-35.673,5.301]]){
      const w=14.729
      block(31.947,31.947+w,v-d/2,v+d/2,10.761,13.392)
      block(31.974,31.974+w,v-d/2,v+d/2,13.327,17.824,0x585658,SLATS)
      if(!near)continue
      for(let i=0;i<6;i++){
        const u=33.101+i*2.465
        m.post(u,17.829,v,.341,1.08,0x434349,14,1.08,STEEL)
        m.post(u,18.131,v,.127,.964,soot,14,.976,STEEL)
        for(const s of [-1,1]){
          const z=v+s*d/2
          m.box(u,12.233,z,2.235,1.738,.055,0x303d40,GLASS)
          m.box(u-1.199,15.056,z,.082,5.625,.134,band,STEEL)
          m.box(u-1.199,18.384,z,.059,1.128,.056,zinc,STEEL)
        }
      }
      for(const s of [-1,1])for(const h of [18.369,18.902])m.box(39.332,h,v+s*d/2,w,.035,.028,zinc,STEEL)
    }
    if(!near)return
    for(let j=0;j<6;j++){
      const u=1.84+j*3.016
      m.box(u,5.578,.027,2.282,2.674,.062,0x514a47,STEEL)
      for(let k=0;k<3;k++)m.box(u+(k-1)*.739,5.612,.068,.684,2.436,.048,0x444c55,GLASS)
      m.box(u,4.218,.163,2.425,.11,.273,zinc,STONE)
    }
    for(let j=0;j<3;j++){
      const z=-5.013-7.388*j
      m.box(-.036,4.128,z,.136,4.522,4.239,0x83827f,SLATS)
      m.box(-.205,6.466,z,.464,.178,4.732,band,STEEL)
      m.box(-.119,3.567,z,.08,.426,4.226,0x353c3c,GLASS)
    }
    for(const y of [2.43,2.57])m.box(12.746,y,.031,25.654,.112,.137,0xa57d6d,PLASTER)
    for(const v of [-24.62,-3.91]){
      m.post(22.973,21.36,v,1.742,.402,zinc,14,.409,STEEL)
      m.post(22.973,23.067,v,.201,.46,band,14,.46,STEEL)
    }
    m.box(29.382,base-datum+1.597,-20.836,.28,3.142,1.643,soot,PAINT)
  })
}
