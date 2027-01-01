// Node 24 from source. Count actual traits independently of building supply.
import {readFileSync,existsSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {load} from '../../wishlist.mjs'
import {createResidents} from '../../../../src/things/resident-model/index.ts'
import {personalities} from '../../../../src/things/personality-traits/index.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
const read=path=>parse(readFileSync('public/assets/'+path))
const town=read('population.json')
const {service}=personalities(createResidents(1023,town))
const names=['shinny','fishing','chess','board game nights','garage band','tabletop campaigns']
const fields=town.people.map(p=>({...p,h:service.hobbies(p.id).map(t=>t.hobby)}))
console.log('people',fields.length,'households',town.households.length)
for(const name of names){
  const hits=fields.filter(p=>p.h.includes(name))
  console.log(name,hits.length,'13+',hits.filter(p=>p.age>=13).length)
}
const eligible=fields.filter(p=>p.age>=13&&p.h.some(h=>names.includes(h)))
console.log('eligible people',eligible.length,'households',new Set(eligible.map(p=>p.household)).size)
for(const h of town.households.filter(h=>h.home!=null))
  console.log('linked',h.home,h.members.map(id=>[id,service.hobbies(id).map(t=>t.hobby)]))
const dir='things/building-classification/placements/footprints/'
const {revision,cells}=read(dir+'manifest.json'),buildings=new Map()
for(const c of cells)for(const b of read(dir+c.file).rows)buildings.set(b.id,b)
console.log('buildings',revision,buildings.size)
for(const [city,rows] of Object.entries(Object.groupBy([...buildings.values()].filter(r=>r.attributes.unitCount>0),r=>r.city)))
  console.log(city,rows.length,'units',rows.reduce((s,r)=>s+r.attributes.unitCount,0))
const id='hobby-and-sports-gear-home'
console.log('consumers',load().filter(i=>i.deps.includes(id)).map(i=>i.id))
for(const key of [id,'room-furnishing-generator','storage-and-shelving-home','wall-decor-and-personal-items','books-media-and-paper','home-electronics','inventory-and-ownership','furniture-asset-contract'])
  console.log(key,existsSync('src/things/'+key+'/thing.ts'))
for(const [path,name] of [['cycles.glb','bike'],['assets/things/sports-equipment-physics/implements.glb','hockey']]){
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public/'+path)).buffer,'')
  const node=scene.getObjectByName(name)
  if(!node)throw Error(scene.children.map(c=>c.name).join(','))
  const size=new Box3().setFromObject(node,true).getSize(new Vector3())
  console.log(name,'rest XYZ mm',size.toArray().map(m=>Math.round(m*1000)))
}
