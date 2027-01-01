// Run from the shared source. Counts describe shipped records, never inferred residents.
import {readFileSync,existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3} from 'three'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=file=>parse(readFileSync('public/assets/'+file))
const {people,households}=read('population.json')
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const age=p=>p.age<3?'cot':p.age<13?'child':p.age<18?'teen':p.age<65?'adult':'senior'
const linked=new Set(households.filter(h=>h.home!=null).map(h=>h.id))
const buildings=new Map(),root='things/building-classification/placements/footprints/'
const {revision,cells}=read(root+'manifest.json')
for(const cell of cells)for(const r of read(root+cell.file).rows)buildings.set(r.id,r)
const units=[...buildings.values()].filter(r=>r.attributes.unitCount>0)
const modules=['room-furnishing-generator','interior-finish-palettes','interior-layout-generator',
  'building-occupancy-registry','enterable-interior-runtime','student-lodging-houses',
  'sitting-leaning-lying-poses','furniture-interactions','furniture-asset-contract',
  'beds-and-bedroom-furniture','desks-and-office-chairs-home','home-offices-and-study-rooms',
  'toys-and-kids-items','wall-decor-and-personal-items','home-state-follows-life']
const bytes=readFileSync('public/assets/things/furniture-interactions/bed.glb')
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
const frame=new Box3().setFromObject(scene.getObjectByName('frame'),true)
const api=furniture(new AbortController().signal)
const {data,asset}=describe(api,'bed')
console.log(JSON.stringify({
  households:households.length,homes:count(households,h=>h.home??'unlinked'),
  people:people.length,ages:count(people,age),range:[Math.min(...people.map(p=>p.age)),Math.max(...people.map(p=>p.age))],
  students:count(people.filter(p=>p.duty==='student'),age),linked:count(people.filter(p=>linked.has(p.household)),age),
  revision,buildings:buildings.size,positive:count(units,r=>r.city),
  units:Object.fromEntries(Object.entries(Object.groupBy(units,r=>r.city)).map(([k,v])=>[k,v.reduce((s,r)=>s+r.attributes.unitCount,0)])),
  consumers:load().filter(i=>i.deps.includes('bedrooms-generator')).map(i=>i.id),
  present:modules.filter(id=>existsSync('src/things/'+id+'/thing.ts')),
  bed:{bytes:bytes.length,frameMin:frame.min.toArray(),frameMax:frame.max.toArray(),size:data.size,
    profiles:data.points.map(p=>[p.id,p.profiles]),targets:asset.sockets.filter(s=>['centre','head','foot'].includes(s.id)).map(s=>[s.id,s.center])}
},null,2))
api.clear()
