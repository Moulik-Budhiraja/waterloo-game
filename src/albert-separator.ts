import type {Ground} from './height.ts'
import type {Pt} from './geo.ts'
import type {CampusProps} from './site.ts'
import type {Paint} from './streets-data.ts'
import {STONE,type V} from './mesh.ts'

// East side, north of the driveway. Distances along Albert increase south.
// Spring 2026 orthophoto, with the profile inferred from the city's street photo.
export function albertPoint(u:number,s:number):Pt{
  return [457.95+.881*u+.473*s,-1135.68-.473*u+.881*s]
}

// Replace the automatic hatching at both tips and ease the
// bike-side line out around its wider end, keeping both original joins.
export function separatorPaint(item:Paint):Paint|undefined{
  const [x,z]=item.p[0]
  if(item.kind==='white'&&item.w===.113&&
    [[458.36,-1137.84],[460.38,-1134.08]].some(([a,b])=>Math.hypot(x-a,z-b)<.03))return
  if(item.kind==='white'&&item.w===.113){
    if(Math.hypot(x-456.33,z+1141.6)<.03)return {...item,p:[albertPoint(1.94,-6.08),albertPoint(0,-5.09)]}
    if(Math.hypot(x-462.4,z+1130.32)<.03)return {...item,p:[albertPoint(1.85,5.78),albertPoint(0,6.76)]}
  }
  if(item.kind!=='cycle')return item
  const i=item.p.findIndex(([a,b])=>Math.hypot(a-457.3,b+1139.82)<.03)
  if(i<0)return item
  return {...item,p:[...item.p.slice(0,i-1),
    albertPoint(1.42,-9.1),albertPoint(1.92,-6.7),albertPoint(2,-5.7),
    albertPoint(2.02,4.6),albertPoint(1.9,5.8),albertPoint(1.47,8.1),
    albertPoint(1.39,9.2),...item.p.slice(i+5)]}
}

// Along, traffic edge, bike edge. Tight rounded tail and flared south nose.
const sections=[
  [-4.51,.69,.81],[-4.44,.58,.91],[-4.31,.53,.96],[-3,.49,.92],
  [-2,.46,.89],[-1,.43,.86],[-.3,.4,.87],[.2,.39,.99],
  [.9,.36,1.53],[1.38,.35,1.76],[2.28,.33,1.81],[3.49,.32,1.81],
  [3.83,.4,1.75],[4.08,.56,1.59],[4.28,.78,1.37],[4.36,1,1.15]
]
const profiles=new WeakMap<Ground,V[][]>()
function separatorRows(ground:Ground){
  const cached=profiles.get(ground)
  if(cached)return cached
  const rows=sections.map(([s,l,r])=>{
    const at=(u:number,h:number):V=>{
      const [a,b]=albertPoint(u,s)
      return [a,ground.at(a,b)+h,b]
    }
    return [at(l,-.035),at(l+.018,.108),at(l+.055,.145),
      at(r-.055,.145),at(r-.018,.108),at(r,-.035)]
  })
  profiles.set(ground,rows)
  return rows
}

// Match the a-c diagonal used by Mesh.quad, including the narrow bevels.
function faceHeight(x:number,z:number,a:V,b:V,c:V){
  const bx=b[0]-a[0],bz=b[2]-a[2],cx=c[0]-a[0],cz=c[2]-a[2]
  const det=bx*cz-bz*cx
  const u=((x-a[0])*cz-(z-a[2])*cx)/det
  const v=(bx*(z-a[2])-bz*(x-a[0]))/det
  if(u>=-1e-9&&v>=-1e-9&&u+v<=1+1e-9)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1])
}

export function separatorFloor(ground:Ground,x:number,z:number){
  if(x<456||x>462||z< -1141||z> -1131)return
  const rows=separatorRows(ground)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    for(let k=0;k<5;k++){
      const y=faceHeight(x,z,a[k],b[k],b[k+1])??faceHeight(x,z,a[k],b[k+1],a[k+1])
      if(y!==undefined)return Math.max(ground.at(x,z),y)
    }
  }
}

export function albertSeparator(site:CampusProps){
  const ground=site.plan.terrain
  const [x,z]=albertPoint(1.11,3.31),y=ground.at(x,z)
  site.physics.outdoor.circle(x,z,.047,y,1.25)
  site.add(x,z,m=>{
    const rows=separatorRows(ground)
    const colors=[0x918e83,0xbebbad,0xc9c5b9,0xbebbad,0x918e83]
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i]
      for(let k=0;k<5;k++)m.quad(a[k],b[k],b[k+1],a[k+1],colors[k],STONE)
    }
    for(const end of [rows[0],rows.at(-1)!.slice().reverse()]){
      m.quad(end[0],end[1],end[4],end[5],colors[0],STONE)
      m.quad(end[1],end[2],end[3],end[4],colors[1],STONE)
    }
    m.post(x,y+.14,z,.06,.105,0x383837)
    m.post(x,y+.19,z,1.03,.047,0x232426)
    for(let i=0;i<4;i++)m.post(x,y+.77+i*.119,z,.059,.049,0xffbb28)
  })
}
