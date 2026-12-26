// Read-only control measurements. Run from the game root with Node 24.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import osm from './osm.json' with {type:'json'}
import city from './city.json' with {type:'json'}

const item='waterloo-region-museum-doon-village'
const read=file=>JSON.parse(readFileSync('public/assets/'+file,'utf8'))
const dir='things/landmark-register/'
const {revision,cells}=read(dir+'placements/sites/manifest.json')
const places=read(dir+revision+'.json').records.filter(p=>p.mentions.some(m=>m.item===item))
const ids=new Set(places.map(p=>p.id))
const keys=cells.filter(c=>read(dir+'placements/sites/'+c.file).rows.some(r=>r.attributes.places.some(id=>ids.has(id))))
const blocks=read('campus.json').blocks.filter(b=>osm.ways.some(w=>w.id===b.id))
console.log(revision,[...ids],keys.map(c=>c.x+'_'+c.z).sort(),blocks.length,'blocks')
console.log(load().filter(i=>i.deps.includes(item)).map(i=>i.id))
const round=n=>Number(n.toFixed(2))
const project=([lon,lat])=>[round((lon+80.542)*80920),round((43.47-lat)*111110)]
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const length=p=>p.slice(1).reduce((sum,b,i)=>sum+distance(p[i],b),0)
const area=p=>Math.abs(p.slice(1).reduce((sum,[x,z],i)=>sum+p[i][0]*z-p[i][1]*x,0))/2
const ways=new Map(osm.ways.map(w=>[w.id,w.points.map(project)]))
const centre=p=>[0,1].map(i=>{
 const values=p.map(q=>q[i])
 return (Math.min(...values)+Math.max(...values))/2
})
const buildings=osm.ways.filter(w=>w.kind==='building')
console.log('ways, buildings, city, art',ways.size,buildings.length,city.buildings.length,city.art.length)
for(const [id,p] of ways){
 const closed=distance(p[0],p.at(-1))===0
 console.log(id,p.length,centre(p).map(round),round(length(p)),closed?round(area(p)):'open')
}
for(const b of city.buildings){
 const p=b.points.map(project)
 console.log(b.id,b.label,centre(p).map(round),round(area(p)),b.storeys,b.date)
}
for(const a of city.art)console.log(a.id,project(a.point),a.date)
const lot=ways.get(144763562),door=project(osm.entrance)
console.log('in bounds',lot.filter(p=>insideWorld(...p)).length,'door',door,'walk gap',round(distance(door,ways.get(528253207)[0])))
console.log('label difference',round(60*4046.8564224-area(lot)))
const route=[...ways.get(154082831)].reverse()
for(const id of [153126793,154082830,154082832,528253204]){
 const next=ways.get(id)
 if(distance(route.at(-1),next[0]))throw Error('Gap at '+id)
 route.push(...next.slice(1))
}
console.log('connected route',route.length,round(length(route)),route[0],route.at(-1))

// Pixel centres read from the 1280 px wide March 2026 visitor plan.
// The residuals limit the use of this fit to identity and neighbourhood.
const controls=[
 [494,566,528253223],[529,461,857231230],[467,386,857231231],[463,340,857231232],
 [697,332,814775783],[671,380,814775787],[760,402,814775784],[817,388,814775790],
 [838,308,814775782],[851,161,515933724],[960,180,515933725],[1046,185,280710126],
 [1025,312,513674172],[1091,334,513674169],[1179,531,857231233],[982,398,1090636718]
].map(([u,v,id])=>[u,v,...centre(ways.get(id))])
const [U,V,X,Z]=[0,1,2,3].map(i=>controls.reduce((s,r)=>s+r[i],0)/controls.length)
let dot=0,cross=0,norm=0
for(const [u,v,x,z] of controls){
 dot+=(u-U)*(x-X)+(v-V)*(z-Z)
 cross+=(u-U)*(z-Z)-(v-V)*(x-X)
 norm+=(u-U)**2+(v-V)**2
}
const a=dot/norm,b=cross/norm
const fit=(u,v)=>[X+a*(u-U)-b*(v-V),Z+b*(u-U)+a*(v-V)]
console.log('fit',controls.length,Math.hypot(a,b),'max error',round(Math.max(...controls.map(([u,v,x,z])=>distance([x,z],fit(u,v))))))
for(const [label,u,v,id] of [[10,743,338,814775788],[11,760,343,814775789],[12,785,337,814775792],[26,616,535],[27,386,251,1090636722]]){
 console.log(label,fit(u,v).map(round),id?round(distance(fit(u,v),centre(ways.get(id)))):'no ring')
}

// One entry per numbered map key. The pavilion has no measured ring.
const legend=[
 [144763561],[528253223],[857231230],[857231231],[857231232],[153126793],
 [814775787],[814775783],[814775785],[814775788],[814775789],[814775792],
 [814775784],[814775790],[814775782],[515933724],[515933725],[280710126],
 [513674172],[513674169],[1090636718],[857231233],[857231234],[154082832],
 [153126790],[],[1090636722,1090636721],[153126789]
]
const extra=[814775791,857231228,857231229,1090636719,1090636720,1090636702,1090636703,1090636704]
const roofIds=new Set(buildings.map(w=>w.id))
const indexed=legend.flat().filter(id=>roofIds.has(id))
const inventory=[...indexed,...extra]
if(legend.flat().some(id=>!ways.has(id))||inventory.length!==roofIds.size||
   new Set(inventory).size!==inventory.length||inventory.some(id=>!roofIds.has(id)))throw Error('Roof crosswalk mismatch')
const excluded=new Set([...([1,9,21,23,27,28].flatMap(k=>legend[k-1])),...extra.slice(-3)])
console.log('legend, indexed roofs, other roofs, village buildings',legend.length,indexed.length,extra.length,inventory.filter(id=>!excluded.has(id)).length)
for(const id of [528253223,814775783,814775787,814775792,513674169]){
 const p=ways.get(id)
 console.log('edges',id,p.slice(1).map((q,i)=>round(distance(q,p[i]))).join(' '))
}

// Locate water by the recorded centreline instead of assuming midspan.
const creek=ways.get(153126790)
const offset=([x,z],[u,v])=>[x-u,z-v]
const det=([x,z],[u,v])=>x*v-u*z
for(const id of [153126793,154082832]){
 const [first,last]=ways.get(id),axis=offset(last,first),hits=[]
 for(let i=1;i<creek.length;i++){
  const bank=offset(creek[i],creek[i-1]),rel=offset(creek[i-1],first),d=det(axis,bank)
  if(d===0)continue
  const t=det(rel,bank)/d,s=det(rel,axis)/d
  if(t>=0&&t<=1&&s>=0&&s<=1)hits.push(first.map((q,j)=>round(q+t*axis[j])))
 }
 if(hits.length!==1)throw Error('Check crossing '+id)
 console.log('creek crossing',id,hits[0])
}
const edge=offset(ways.get(528253207)[0],door)
console.log('approach E cross-track metres',round(Math.abs(det(offset([8411.92,7718.22],door),edge))/Math.hypot(...edge)))
