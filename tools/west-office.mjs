import {craftsId,craftDoor,craftFront,craftGround,signCap} from '../src/west-crafts-plan.ts'
import {smooth} from '../src/geo.ts'
import {officeId,officePoint,officeLocal,officeOuter,officeWalls,officeRing,officeSill,glassLine,
  officeRoof,brickRoof,houseCap,terraceTop,plantTop,officeHouse,officeLift,
  screenZ,gateZ,accessX,lobbyMin,lobbyMax,lobbyRear,lobbyHead,lobbyFront} from '../src/west-office-plan.ts'

const pt=p=>officePoint(...p).map(n=>+n.toFixed(3))
export function officeMap(blocks){
  const shop=blocks.find(q=>q.id===craftsId)
  if(shop){
    // The old entrance estimate placed the automatic leaves in the
    // right sidelight. The two end bays and header locate their centre.
    shop.p[6]=officePoint(30.91,craftFront)
    shop.p[7]=officePoint(67.297,craftFront)
    shop.entries=[officePoint(craftDoor,craftFront)]
    shop.base=craftGround
    shop.h=signCap-craftGround
    shop.levels=1
  }
  const b=blocks.find(q=>q.id===officeId)
  if(!b)return
  b.p=officeOuter(b.p)
  b.name='50 Westmount Road North'
  b.base=officeSill
  b.h=houseCap-officeSill
  b.levels=4
  b.city.front=officePoint(accessX,glassLine)
  b.city.ground={p:[officePoint(accessX,glassLine),officePoint(accessX,lobbyRear)],half:.857,
    h:lobbyHead-officeSill,rings:[officeWalls(b.p)]}
  b.city.podium=[1,brickRoof-officeSill]
  // These are the occupied plates. The taller plant enclosure, cladding
  // returns and parapets project beyond them.
  const plate=(p,h,levels,from=brickRoof)=>({p:officeRing(p),from:from-officeSill,h:h-officeSill,levels})
  b.city.parts=[
    plate([[-30.414,-.36],[30.87,-.36],[30.87,-46.97],[19.586,-46.97],
      [19.586,-48.994],[-12.582,-48.994],[-12.582,-46.97],[-30.414,-46.97]],officeRoof,3),
    plate(officeLift,terraceTop,2),
    plate([[19.586,-46.97],[30.87,-46.97],[30.87,-58.898],[19.586,-58.898]],plantTop,1),
    {...plate(officeHouse,houseCap,0,officeRoof),style:'plant'}
  ]
}
const court=[
  [-31.456,10.61],[-11.926,10.61],[-11.926,8.621],[-3.175,8.621],[-3.175,-.7],
  [12.406,-.7],[12.406,5.91],[34.757,5.91],[34.757,7.865],[11.931,7.865],
  [11.931,15.279],[-28.59,15.279],[-29.756,15.031],[-30.68,14.415],[-31.246,13.571],[-31.456,12.421]
]
const gardens=[
  [[-30.798,-.042],[-30.798,10.538],[-11.992,10.538],[-11.992,8.576],[-3.212,8.576],[-3.212,-.043]],
  [[11.499,.017],[11.49,5.631],[30.601,5.629],[30.601,.017]]
]
export function officeWalk(streets,areas){
  for(const s of streets){
    if(s.type!=='foot'||s.p.length<4)continue
    const [x,z]=officeLocal(...s.p[0])
    if(Math.hypot(x+31.35,z-12.12)<.42){
      // Leave the space behind the windbreak and turn outside its end.
      s.p.splice(1,2,...[[-12.064,13.265],[accessX,13.265],[11.795,13.265],[11.786,7.007]].map(pt))
    }
  }
  streets.push({type:'foot',surface:'concrete',w:1.732,p:[[accessX,13.265],[accessX,gateZ],[accessX,glassLine]].map(pt)})
  streets.push({type:'foot',surface:'concrete',w:2.142,p:[[craftDoor,-18.217],[craftDoor,craftFront]].map(pt)})
  areas.push({type:'paved',surface:'concrete',p:court.map(pt)})
}
export function officeGrade(field,ix,trees){
  for(let i=173;i<203;i++)for(let j=484;j<518;j++){
    const [u,v]=officeLocal(2*i,2*j)
    const apron=Math.max(-2.353-u,u-10.624,-1-v,v-11.392)
    const lobby=Math.max(lobbyMin-u,u-lobbyMax,lobbyRear-v,v-lobbyFront)
    const d=Math.min(apron,lobby)
    if(d>=4.926)continue
    const k=ix(i,j)
    field[k]+=(officeSill-.029-field[k])*smooth(4.926,2.413,d)
  }
  // The automatic tree pass interpreted the high wind screen as crowns.
  // Move them into the north and south planting strips in the photograph.
  for(const t of trees){
    if(t[0]<335||t[0]>400||t[1]<975||t[1]>1040)continue
    const [x,z]=officeLocal(t[0],t[1])
    if(Math.abs(x)>11.51||Math.abs(z-screenZ)>3.302)continue
    const [a,b]=pt(x<0?[-14.29,6.977]:[23.385,3.489])
    t[0]=a;t[1]=b;t[2]=x<0?8.61:6.678
  }
}
export function officePaving(g,inside,{fill,colors}){
  const p=court.map(pt)
  if(!inside({p}))return
  const drive=[
    [-31.456,-.3],[31.004,-.3],[31.004,-21.815],[68.538,-21.815],
    [68.538,7.11],[32.18,7.11],[32.18,16.053],[-31.456,16.053]
  ]
  const walk=[
    [30.818,-21.71],[67.321,-21.71],[67.321,-16.949],[67.008,-16.551],
    [66.409,-16.353],[34.293,-16.353],[34.293,7.803],[30.818,7.803]
  ]
  fill(g,drive.map(pt),null,colors.parking)
  fill(g,walk.map(pt),null,colors.concrete)
  fill(g,p,null,colors.concrete)
  for(const bed of gardens)fill(g,bed.map(pt),null,colors.garden)
}
