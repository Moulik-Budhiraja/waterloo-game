import {LIGHT,PLASTER,STEEL,STONE,WOOD,type Batch,type V as Vertex} from './mesh.ts'
import {U,V} from './city-gallery-plan.ts'
import type {Room} from './room.ts'

const ink=0x302d2a,soffit=0xb37a47,stone=0xbcb5a7
const ceiling=(z:number)=>6.292+(z<=695?.00638:.00525)*Math.abs(z-695)

function beam(m:Batch,x:number,start:number,end:number){
  const p=(s:number,z:number,dy=0):Vertex=>[U(x)+s,ceiling(z)+dy,V(z)]
  const piece=(half:number,y:number,h:number)=>{
    m.quad(p(-half,start,y-h),p(half,start,y-h),p(half,end,y-h),p(-half,end,y-h),ink,STEEL)
    m.quad(p(half,start,y),p(-half,start,y),p(-half,end,y),p(half,end,y),ink,STEEL)
    for(const k of [-1,1]){
      const a=k<0?end:start,b=k<0?start:end
      m.quad(p(k*half,a,y),p(k*half,a,y-h),p(k*half,b,y-h),p(k*half,b,y),ink,STEEL)
    }
  }
  piece(.092,.04,.081)
  piece(.047,-.037,.218)
  piece(.092,-.251,.06)
  for(let i=start+16;i<end;i+=31){
    const z=V(i)
    m.box(U(x),ceiling(i)-.021,z,3.497,.075,.078,soffit,WOOD)
  }
}

// Exposed steel valley, sloping rafters and suspended tracks in the
// Shantz and Wright spaces. The valley stops at both light wells.
export function hallFrame(r:Room){
  const {m}=r
  for(const [a,b] of [[1192,1899],[1964,2222],[2399,3126]]){
    for(const [h,w,d] of [[6.277,.095,.37],[6.014,.503,.124],[5.719,.094,.37]])
      m.box(U((a+b)/2),h,V(695),U(b)-U(a),w,d,ink,STEEL)
  }
  for(const [x,target] of [[1219,1549],[3104,2773]]){
    m.box(U(x),2.92,V(695),.368,5.84,.456,ink,STEEL)
    m.tube([U(x),3.701,V(695)],[U(target),5.915,V(695)],.262,.261,ink,4,STEEL)
    r.block(U(x),V(695),.37,.48,0,5.84)
  }
  for(const x of [1220,1349,1478,1607,1736,1865,1994,2123,2252,2381,2510,2639,2768,2897,3026]){
    const central=x===1865||x===1994,round=x===2252||x===2381
    const z=x>=2407||x<=1521?368:402
    if(!central)beam(m,x,z,round?667:695)
    if(!round&&x<3000)beam(m,x,central?722:695,840)
  }
  for(const [a,b,z] of [[1194,1377,486],[1194,1534,624],[1194,1534,795],[1534,1783,556],[1534,1814,697],[1534,2017,806],
    [2088,3122,478],[2088,3122,639],[2435,3018,761]]){
    const h=ceiling(z)-.634
    const w=U(b)-U(a),count=Math.max(1,Math.round(w/3.469))
    m.box(U((a+b)/2),h,V(z),w,.059,.05,ink,STEEL)
    for(let j=0;j<count;j++){
      const u=U(a)+w*(j+.5)/count
      m.post(u,h,V(z),.612,.014,ink,5)
      for(const k of [-1,1]){
        const x=u+.206*k
        m.tube([x,h,V(z)],[x,h-.227,V(z)+k*.059],.062,.077,ink,9,STEEL)
        m.post(x,h-.242,V(z)+k*.059,.031,.06,0xffebbe,9,.059,LIGHT)
      }
    }
  }
  // Cream block backing to the high window heads. Keep the brick
  // reveals visible between the individual floor-level windows.
  const lining=(x:number,z:number,w:number,a:number,base:number,top:number)=>{
    const h=top-base
    m.face(U(x),base+h/2,V(z),w,h,0xcfcabc,37,a,[0,0,w,h*.591])
  }
  lining(2783,372,20.394,0,3.248,8.58)
  lining(1270,372,5.841,0,3.248,8.58)
  lining(2214,406,10.319,0,.04,8.29)
  lining(1200,691,8.076,Math.PI/2,.036,7.7)
  lining(3118,658,6.236,-Math.PI/2,.036,7.379)
  lining(1166,453,4.762,Math.PI/2,.036,8.217)
  lining(3150,456,4.952,-Math.PI/2,.036,8.301)
  for(const z of [368,547])m.box(U(3120),3.991,V(z),.177,7.989,.267,stone,STONE)
  m.box(U(2155),3.091,V(554),.204,6.181,6.278,0xe6e0d5,PLASTER)
  r.block(U(2155),V(554),.204,6.278,0,6.181)
  // Timber transoms above the visitor openings to the galleries.
  for(const [a,b,z] of [[2018,2107,843],[1913,2107,905]]){
    const u=U((a+b)/2),v=V(z),w=U(b)-U(a)
    for(const h of [2.706,4.312,6.377])m.box(u,h,v,w,.093,.172,h===2.706?ink:soffit,WOOD)
    for(const x of [a,(a+b)/2,b])m.box(U(x),4.521,v,.089,3.678,.197,soffit,WOOD)
    r.glass.face(u,4.53,v,w,3.641,0xa88866)
  }
}
