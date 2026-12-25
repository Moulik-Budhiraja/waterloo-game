// Run in the shared source with Node 24. No room, save or interaction fixture.
import {readFileSync,existsSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {load} from '../../wishlist.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'

const read=name=>readFileSync('public/assets/'+name)
const {people,households}=JSON.parse(read('population.json'))
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(read('study-props.glb')).buffer,'')
const typing=new Box3().setFromObject(scene.getObjectByName('Typing'),true).getSize(new Vector3())
const relevant=['inventory-and-ownership','furniture-asset-contract','furniture-interactions',
  'room-furnishing-generator','living-and-family-rooms-generator','building-occupancy-registry',
  'pick-up-and-hold','held-props-and-grips','phone-network-and-numbers','phone-shell',
  'television-channels','laptop-desktop-shell','home-utilities-and-hvac','home-electronics']
console.log({
  households:households.length,linked:households.filter(h=>h.home!=null).length,people:people.length,
  age13:people.filter(p=>p.age>=13).length,studyOrRemote:people.filter(p=>['student','remote support'].includes(p.duty)).length,
  typingXYZmm:typing.toArray().map(n=>Math.round(n*1000)),
  present:relevant.filter(id=>existsSync('src/things/'+id+'/thing.ts')),
  consumers:load().filter(i=>i.deps.includes('home-electronics')).map(i=>i.id)
})
// Compare idempotent replay with first use of a different point in one catalogue.
for(const first of [true,false]){
  const api=furniture(new AbortController().signal)
  try{
    for(const control of [first,first,!first]){
      const role=control?'operate':'sit'
      try{
        const def=describe(api,'chair',control)
        console.log(role,def.key,def.data.points.map(p=>p.id))
      }catch(error){
        if(!error.message.includes('conflicting definition'))throw error
        console.log(role,error.message)
      }
    }
  }finally{api.clear()}
}
