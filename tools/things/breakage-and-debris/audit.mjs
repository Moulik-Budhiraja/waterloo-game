// Exercise the existing material catalogue in full detail, including generated
// levels that are not resident on a normal walk. Never infer salvage from CP.
import {readFileSync} from 'node:fs'
import {MeshLambertMaterial} from 'three'
import {data,interior as build,phys,site,venues,plan,labels} from '../../../tests/world.mjs'
import {Architecture} from '../../../src/buildings.ts'
import {bindMaterials} from '../../../src/things/damage-model/world.ts'
import {exterior,windows} from '../../../src/things/audio-system/panes.ts'
import {storeys} from '../../../src/room.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
import {interior,pane,roomKey,seats,placedFurniture,vehicle,shell,lines,furniture} from '../../../src/things/damage-model/catalogue.ts'
import {lesterParts,fleetPanel} from '../../../src/things/damage-model/transactions.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {BreakageService} from '../../../src/things/breakage-and-debris/service.ts'
import {audit} from '../../../src/things/breakage-and-debris/grid.ts'
const physics=new PhysicsService(),damage=new DamageModel(),service=new BreakageService(physics,damage)
const expected=[],bindings=[],families={},town=JSON.parse(readFileSync('public/assets/population.json'))
let floors=0
function visit(d,level=0){
 const family=d.owner+'/'+d.kind,group=family+'/'+level
 families[group]=(families[group]??0)+1
 expected.push({key:d.key,level,family})
}
// Observe the actual adapter, including transient rooms before their cleanup.
// The fixture presents all households so deferred vehicles also get declared.
const register=damage.registerPart.bind(damage)
damage.registerPart=(d,binding)=>{
 const off=register(d,binding)
 const state=service.read(d.key),view=damage.readPart(d.key)
 if(state&&state.stage===view.state&&state.openings.length===Number(!view.blocking))
  bindings.push({key:view.key,level:Number(/^(room|shell|lester):[^/]+\/(-?\d+)\//.exec(view.key)?.[2]??0),family:view.owner+'/'+view.kind})
 return off
}
const rendered=new Set(),live=new Map(),cleanup=[]
const sync=bindMaterials({
 physics:phys,rooms:{live:new Map(),rendered},sound:{architecture:{live}},
 city:{life:{},drive:{map:{cells:new Map([[0,site.cars]])}},workers:[{household:'all'}]},
 get:id=>id==='resident-model'?{household:()=>({vehicles:town.fleet.map(c=>c.id)})}:undefined,
 onCleanup:fn=>cleanup.push(fn)
},damage,physics)
for(const name of ['walls','headers'])for(const {def} of shell(phys[name],name))visit(def)
for(const key of new Set([...lines(phys.outdoor)].map(b=>b.placement).filter(Boolean)))visit(furniture(key,'props'))
for(const {top,frame} of placedFurniture(site)){visit(top);visit(frame)}
const arch=new Architecture(plan,{...labels,walls:new MeshLambertMaterial()})
for(const l of plan.layouts){
 const {group}=arch.make(l,true)
 live.clear();live.set(l,{group});sync()
 for(const i of windows(exterior.get(group)??[]).keys())visit(pane('shell:'+l.b.id+'/0',i,'shell'))
 group.traverse(node=>node.geometry?.dispose())
}
for(const l of venues)for(const floor of storeys(l)){
 const room=build(l,floor)
 try{
  for(const bind of rendered)bind(room)
  for(const {def} of interior(room))visit(def,room.level)
  for(const {def} of seats(room))visit(def,room.level)
  for(const i of windows(room.panes).keys())visit(pane(roomKey(room),i,'room'),room.level)
  floors++
 }finally{for(const off of room.cleanup)off()}
}
for(const car of site.cars)if(car.parking&&!car.parking.key.startsWith('driver/'))for(const d of vehicle(car.parking.key))visit(d)
for(const car of town.fleet)for(const d of vehicle('town/'+car.id))visit(d)
for(const d of lesterParts)visit(d,1)
visit(fleetPanel('SIM-CIVIC-01'))
for(const d of [...lesterParts,fleetPanel('SIM-CIVIC-01')])damage.registerPart(d)
const result=audit(expected,bindings)
console.log(JSON.stringify({date:data.date,blocks:data.blocks.length,rooms:data.rooms.length,props:data.props.length,
 fleet:town.fleet.length,venues:venues.length,floors,families,declared:expected.length,retained:bindings.length,...result},null,2))
if(Object.values(result).some(ids=>ids.length))process.exitCode=1
for(const off of cleanup.reverse())off()
service.dispose();damage.stop();physics.dispose()
