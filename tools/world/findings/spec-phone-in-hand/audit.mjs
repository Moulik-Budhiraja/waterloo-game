// Run in the printed source with Node 24. These are file and isolated graph checks only.
import assert from 'node:assert/strict'
import {readFileSync,globSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {createInventory,itemId,profiles} from '../../../../src/things/inventory-and-ownership/index.ts'
import {models} from '../../../../src/device-market.ts'

const direct=load().filter(row=>row.deps.includes('phone-in-hand')).map(row=>row.id).sort()
const devices=['original',...models.filter(k=>k!=='fold')]
const bytes=readFileSync('public/assets/device-models.glb')
const gltf=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
const parts=gltf.nodes.find(n=>n.name==='Mobile').children.map(i=>{
  const n=gltf.nodes[i]
  assert(!n.rotation&&!n.scale)
  const [primitive]=gltf.meshes[n.mesh].primitives
  assert.equal(gltf.meshes[n.mesh].primitives.length,1)
  const {min,max}=gltf.accessors[primitive.attributes.POSITION]
  const mm=v=>Math.round(v*1e6)/1e3
  return {name:n.name,centreMM:n.translation.map(mm),sizeMM:max.map((v,j)=>mm(v-min[j])),
    triangles:gltf.accessors[primitive.indices].count/3,material:gltf.materials[primitive.material].name}
})
const actor='player',producer='sample',id=itemId(producer,'original'),place={actor,slot:'pocket2'}
const inv=createInventory()
inv.register(producer,1,{units:[{key:'original',owner:actor,place,def:profiles.phone}]})
const history=[]
function snapshot(){
  const copy=createInventory(inv.save()),{place,grip,revision}=inv.get(id)
  assert.deepEqual(copy.get(id),inv.get(id))
  assert.equal(copy.selection(actor),inv.selection(actor))
  history.push({place,grip,revision,selection:copy.selection(actor)})
}
snapshot()
for(const change of [{kind:'hold',id},{kind:'stow',id,place}]){
  const q={actor,producer,serial:inv.serial(producer),minute:780,changes:[change],expected:{}}
  const p=inv.preview(q)
  assert.equal(p.status,'valid')
  q.expected=p.expected
  assert.equal(inv.commit(q).status,'committed')
  assert.equal(inv.commit(q).status,'duplicate')
  snapshot()
}
assert.deepEqual(history.map(x=>x.grip),[0,1,0])
// Find integration sites and old tests, including incidental references for manual review.
const scans={
  views:/#phone\b|phonePanel|\.phone\(|\.mobile\??\.screen\(|KeyP\b|data-handset-app/,
  items:/\binventoryPrimary\b|\bbindUse\(|\bdeviceDef\b|\bMobile\b|device-models|\bGrips\b|\bHeldUse\b/,
  motion:/\bWalker\b|\bseparateContacts\b|\.encounters\.separate\(|\.pace\b|KeyG\b|KeyQ\b/
}
const files=Object.fromEntries(Object.keys(scans).map(k=>[k,[]]))
for(const f of globSync(['src/**/*.{ts,mjs,css}','tests/**/*.mjs','tools/**/*.{mjs,js,py}','index.html']).sort()){
  if(f.includes('/spec-phone-in-hand/'))continue
  const s=readFileSync(f,'utf8')
  for(const [name,re] of Object.entries(scans))if(re.test(s))files[name].push(f)
}
console.log(JSON.stringify({direct,devices,phone:profiles.phone,parts,history,files},null,2))
