// Run from the game root with Node 24. This is an offline survey, not a placement generator.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import survey from './controls.json' with {type:'json'}

const id='resurrection-catholic-secondary'
const base='public/assets/things/landmark-register/'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const {revision,cells:manifestCells}=read(base+'placements/sites/manifest.json')
const places=read(base+revision+'.json').records.filter(p=>p.mentions.some(m=>m.item===id))
const cells=manifestCells.filter(cell=>read(base+'placements/sites/'+cell.file).rows
  .some(row=>row.attributes.places.includes(id))).map(({x,z})=>x+'_'+z).sort()
const blocks=read('public/assets/campus.json').blocks.filter(b=>[143973601,43250564].includes(b.id))
console.log({revision,places:places.length,parts:places.flatMap(p=>p.parts.map(s=>s.id)),cells,
  blocks:blocks.length,consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id)})
const project=([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]
const round=x=>Number(x.toFixed(2))
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const length=p=>p.slice(1).reduce((sum,b,i)=>sum+dist(p[i],b),0)
const ways=new Map()
console.log('ways',survey.osm.length,'city outlines',survey.city.length,
  'court count',survey.osm.filter(o=>o.id>=1486697263&&o.id<=1486697268).length)
for(const row of [...survey.osm,...survey.city]){
  const p=row.points.map(project)
  ways.set(row.id,p)
  const closed=dist(p[0],p.at(-1))===0
  const area=closed?Math.abs(p.slice(1).reduce((sum,[x,z],i)=>sum+p[i][0]*z-p[i][1]*x,0))/2:null
  console.log(row.id,p.length,round(length(p)),closed?round(area):'open',p[0].map(round),p.at(-1).map(round))
  if(process.argv.includes('--points'))console.log(JSON.stringify(p.map(q=>q.map(round))))
}
const lot=ways.get(143973601)
console.log('bounds',...[0,1].map(i=>[Math.min(...lot.map(p=>p[i])),Math.max(...lot.map(p=>p[i]))].map(round)))
console.log('inside',lot.filter(p=>insideWorld(...p)).length)
const inbound=ways.get(35514130),loading=ways.get(35504531),exit=ways.get(1474079289)
if(dist(inbound.at(-1),loading[0])||dist(loading.at(-1),exit[3]))throw Error('Disconnected bus circuit')
console.log('exit tail',round(length(exit.slice(3))))
const a=loading[3],b=loading[4],span=dist(a,b),dx=(b[0]-a[0])/span,dz=(b[1]-a[1])/span
console.log('loading segment',round(span),'boarding points',[10,26].map(d=>
  [round(a[0]+d*dx-4.6*dz),round(a[1]+d*dz+4.6*dx)]))
const route=[...inbound,...loading.slice(1),...exit.slice(4)]
console.log('bus',route.length,round(length(route)),'frontage',round(length(ways.get(35504531).slice(0,7))))
for(const id of [306619945,498036522,498036523,143973605]){
  const p=ways.get(id)
  console.log(id,'edges',round(dist(p[0],p[1])),round(dist(p[0],p.at(-2))),
    'centre',[0,1].map(i=>round((p[0][i]+p.at(-3)[i])/2)))
}
