import {Batch,BRICK,GLASS,ROOF,SLATS,STEEL,type V} from './mesh.ts'
import {type Ring} from './geo.ts'
import {splitPlate} from './life-plates.ts'
import {edgeFrame} from './layout.ts'
import {hallCover,hallCut,hallX,hallZ,lifeOldRoof,officeBlend,officeStart,officeEnd,westStrip} from './life-centre-plan.ts'

const tile=0x696865,brick=0x9a674e,flashing=0xbfc1ba,trim=0x525050
export const lowDeck=3.747
export const officeRoof=(x:number)=>9.568-3.817*officeBlend(x)

// Split along the short change in height at the edge of the expansion.
// Triangulate first since the roof has re-entrant corners on both sides.
function offices(m:Batch,outline:Ring){
  const b=new Batch()
  b.slab(outline,0,tile,ROOF)
  const p=b.positions
  for(let i=0;i<b.indices.length;i+=3){
    let parts=[b.indices.slice(i,i+3).map(j=>[p[3*j],p[3*j+2]]) as Ring]
    for(const boundary of [officeEnd,officeStart])parts=parts.flatMap(r=>splitPlate(r,0,boundary))
    for(const part of parts){
      const start=m.kinds.length
      for(const [x,z] of part)m.add([x,officeRoof(x),z],[0,1,0],tile,ROOF,x,z)
      for(let j=2;j<part.length;j++)m.indices.push(start,start+j-1,start+j)
    }
  }
}

export function originalRoof(m:Batch,outer:Ring,near:boolean){
  const roof=lifeOldRoof(outer),office=[outer[44],...westStrip,outer[14]]
  m.slab(hallCover(outer),lowDeck,tile,ROOF,[hallCut])
  offices(m,roof)
  for(let j=1;j<office.length;j++){
    const [x,z]=office[j-1],[u,v]=office[j]
    const p:V=[x,officeRoof(x)+.021,z],q:V=[u,officeRoof(u)+.021,v]
    m.quad([u,2.667,v],[x,2.667,z],p,q,brick,BRICK)
    // The interior side also closes off the upper passage.
    m.quad([x,2.667,z],[u,2.667,v],q,p,0xcfc6b9,BRICK)
    m.tube(p,q,.094,.094,trim,4,STEEL)
  }
  m.slab(hallCut,8.033,tile,ROOF)
  // Five narrow clerestory lights to each side of a central panel.
  for(const e of edgeFrame(hallCut)){
    const edge=e.length/2>9.5?7.748:7.014
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,5.88,0,e.length+.124,4.313,.127,brick,BRICK)
      m.box(0,8.019,0,e.length+.262,.177,.294,flashing,STEEL)
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const u=s*(1.54+(j+.5)*(edge-1.54)/5)
        m.box(u,5.372,.067,.521,3.16,.14,trim,STEEL)
        m.face(u,5.372,.138,.444,3.072,0x557383,GLASS)
      }
    })
  }
  m.box(hallX,8.287,hallZ,7.672,.528,7.672,0x77716b,ROOF)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=hallX+(i-1.5)*1.883,z=hallZ+(j-1.5)*1.883
    m.box(x,8.644,z,1.539,.224,1.539,flashing)
    m.post(x,8.75,z,.259,.704,0xece7da,near?16:8,.484,STEEL)
  }
  for(const [x,z,w,d,h] of [[-79.866,2.964,7.496,12.464,5.786],[-58.34,-16.342,11.54,8.491,6.922],
    [-67.041,-14.646,3.104,5.406,7.274],[-50.156,-14.646,2.871,5.406,7.274],[-67.041,19.771,3.104,5.951,7.294],[-50.156,19.771,2.871,5.951,7.294]]){
    m.box(x,(h+lowDeck)/2,z,w,h-lowDeck,d,0x8c7361,BRICK)
    m.box(x,h,z,w+.17,.127,d+.166,trim,ROOF)
    if(near&&w>10)for(const s of [-1,1])m.box(x,h-.843,z+s*d/2,8.542,.984,.097,trim,SLATS)
    if(x< -76)for(const s of [-1,1])m.box(x-w/2,4.645,z+s*3.771,.113,1.141,3.811,0x537284,GLASS)
  }
}
