import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
const data=JSON.parse(readFileSync(new URL('../../../../public/assets/campus.json',import.meta.url)))
const projection=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
export const utm=([i,j])=>[536220+i/10,4812100-j/10]
export function pixel([x,z]){
  const [e,n]=projection.forward([x/80920-80.542,43.47-z/111110])
  return [10*(e-536220),10*(4812100-n)]
}
export const lot=data.areas.find(a=>a.lot===446933424).p
export const block=id=>data.blocks.find(b=>b.id===id).p
const school=block(-18386668),west=block(1183834473),east=block(1183834478),house=block(1183834475)
// Manually picked on layer 44. Never fit the target or either holdout.
export const fit=[[lot[1],[311,376]],[school[4],[432,192]],[west[2],[463,811]],[east[4],[890,398]]]
export const check=[[house[2],[721,663]],[school[3],[174,400]]]
export const shift=[0,1].map(k=>fit.reduce((s,[p,q])=>s+q[k]-pixel(p)[k],0)/fit.length)
export const align=p=>pixel(p).map((v,i)=>v+shift[i])
export function world([i,j]){
  const [lon,lat]=projection.inverse(utm([i-shift[0],j-shift[1]]))
  return [(lon+80.542)*80920,(43.47-lat)*111110]
}
const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)/10
export const target=block(1183834474)
export const frame=[[691,630],[643,555],[593,581],[640,659]]
const centre=ring=>[0,1].map(k=>ring.reduce((s,p)=>s+p[k],0)/ring.length)
export const error=p=>dist(centre(p.map(align)),centre(frame))
export const matches=p=>error(p)<1.5 && p.length===4 && p.every(v=>frame.some(q=>dist(align(v),q)<1.5))
export const round=p=>p.map(v=>+v.toFixed(2))
const az=.677
export const a=Math.cos(az),b=Math.sin(az)
export const photo=(s,t)=>[424+10*(s*a+t*b),513+10*(-s*b+t*a)]
export const strip=([x,y])=>[((x-424)*a-(y-513)*b)/10,((x-424)*b+(y-513)*a)/10]
if(import.meta.main){
  console.log('translation px',round(shift))
  for(const [p,q] of [...fit,...check]){
    console.log(p,q,round(align(p)),dist(align(p),q).toFixed(2))
    assert.ok(dist(align(p),q)<1)
  }
  for(const id of [1183834474,1183834473,1183834475,1183834476]){
    const p=block(id)
    console.log(id,round(centre(p.map(align))),error(p).toFixed(2),matches(p))
    assert.equal(matches(p),id===1183834474)
  }
  // Move the same rectangle one house west. Shape and orientation alone
  // would accept it. The independent fit must reject the adjacent yard.
  const offset=centre(west).map((v,k)=>v-centre(house)[k])
  const wrong=target.map(p=>p.map((v,k)=>v+offset[k]))
  console.log('west yard offset',round(offset),'error',error(wrong).toFixed(2))
  assert.equal(matches(wrong),false)
  assert.ok(error(wrong)>10)
  console.log('frame errors',round(target.map((v,i)=>dist(align(v),frame[i]))))
  console.log('lot SW',round(align(lot[2])),dist(align(lot[2]),[424,513]))
  for(const t of data.trees.filter(([x,z])=>Math.hypot(x+770.85,z-1057.52)<18))
    console.log(t.slice(0,3),round(strip(align(t))))
}
