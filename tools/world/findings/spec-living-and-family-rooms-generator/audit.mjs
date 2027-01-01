// Node 24 from source. Count physical input records separately from household demand.
import {readFileSync,existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=file=>parse(readFileSync('public/assets/'+file))
const {people,households}=read('population.json')
const members=Object.groupBy(people,p=>p.household)
const demand=households.map(h=>{
  const roster=members[h.id]
  return {home:h.home,places:roster.filter(p=>p.age>=3).length,care:roster.filter(p=>p.age<3).length,
    play:roster.some(p=>p.age<13),senior:roster.some(p=>p.age>=65)}
})
const root='things/building-classification/placements/footprints/',stock=new Map()
for(const {file} of read(root+'manifest.json').cells)for(const r of read(root+file).rows)stock.set(r.id,r)
const positive=[...stock.values()].filter(r=>r.attributes.unitCount>0)
const queried=['room-furnishing-generator','interior-finish-palettes','interior-layout-generator',
 'building-occupancy-registry','enterable-interior-runtime','dining-rooms-generator','bedrooms-generator',
 'inventory-and-ownership','furniture-interactions','furniture-asset-contract','sit-anywhere',
 'sofas-and-armchairs','tables-and-chairs-home','home-electronics','storage-and-shelving-home']
const bytes=readFileSync('public/assets/things/furniture-interactions/sofa.glb')
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
const box=new Box3().setFromObject(scene,true)
const api=furniture(new AbortController().signal)
const {data,asset}=describe(api,'sofa')
console.log(JSON.stringify({
  people:people.length,households:demand.length,places:demand.reduce((s,d)=>s+d.places,0),
  care:demand.reduce((s,d)=>s+d.care,0),play:demand.filter(d=>d.play).length,senior:demand.filter(d=>d.senior).length,
  linked:demand.filter(d=>d.home!=null),footprints:stock.size,
  stock:Object.entries(Object.groupBy(positive,r=>r.city)).map(([city,a])=>[city,a.length,a.reduce((n,r)=>n+r.attributes.unitCount,0)]),
  consumers:load().filter(i=>i.deps.includes('living-and-family-rooms-generator')).map(i=>i.id),
  present:queried.filter(id=>existsSync('src/things/'+id+'/thing.ts')),
  sofa:{bytes:bytes.length,size:box.getSize(new Vector3()).toArray(),declared:data.size,
    uses:data.points.map(p=>[p.id,p.profiles,p.spaces]),sockets:asset.sockets.filter(s=>['left','right','left-in'].includes(s.id)).map(s=>[s.id,s.center])}
},null,2))
api.clear()
