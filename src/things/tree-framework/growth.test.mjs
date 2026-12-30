import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bounds} from '../../physics.ts'
import {trunkRadius} from '../../canopy.ts'
import {Vector3,Box3} from 'three'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import {catalogue,dimensions,pose,validateGraph,habits} from './growth.ts'

const near=(x,y)=>assert.ok(Math.abs(x-y)<.001,`${x} != ${y}`)
test('growth, caliper, measured height and invalid revisions',()=>{
 const c=catalogue(),s=c.resolve('Upright')
 assert.throws(()=>c.registerSpecies(s));assert.throws(()=>validateGraph([{parent:0}]))
 assert.throws(()=>dimensions(s,0));assert.throws(()=>dimensions(s,NaN))
 near(dimensions(s,3,1.3).ring,.65);near(dimensions(s,100).lookup,90);near(dimensions(s,100).r,.5)
 near(dimensions(s,undefined,9.74).dbh,22.228916)
 const dispose=c.registerSpecies({key:'trial',kind:1,aliases:['Species a'],knots:[{dbh:3,height:3,x:1,z:2,base:1},{dbh:90,height:25,x:6,z:7,base:4}]})
 const p=c.resolve(' species  A ');near(dimensions(p,46.5).h,14);near(dimensions(p,46.5,28).base,5)
 dispose();assert.equal(c.resolve('trial'),undefined)
})
test('Street: isolated legacy Bounds contact at grade + 1 m',()=>{
 const tree=[1074,-643.57,7.58,1,.573,.679,.47022],radius=trunkRadius(tree),probe=new Bounds()
 const [x,z,h]=tree,ground=1.65
 probe.circle(x,z,radius,ground-1,h,true)
 assert.ok(Math.abs(radius-.234934)<1e-8)
 assert.equal(probe.grid.at(x,z).length,1)
 assert.deepEqual([.283934,.285934].map(dx=>probe.blocked(x+dx,ground+1,z,.05,.01)),[true,false])
})
for(const [kind,habit] of habits.entries())for(const variant of ['a','b'])test(`${habit}-${variant} exports, rest and growth`,async()=>{
 const key=habit+'-'+variant,root=`public/assets/things/tree-framework/${key}/`
 const asset=readAsset(JSON.parse(readFileSync(root+'manifest.json')))
 assert.equal(createHash('sha256').update(readFileSync('tools/things/tree-framework/grow.py')).digest('hex'),asset.inputs[0].sha256)
 for(const [level,file] of asset.variants[0].outputs.entries()){
  const raw=readFileSync(root+file);assert.equal(createHash('sha256').update(raw).digest('hex'),asset.files[file].sha256)
  const original=globalThis.fetch
  let decoded
  try{
   globalThis.fetch=async url=>{assert.equal(url,'/'+root.slice(7)+file);return new Response(raw)}
   decoded=await loadLevel(asset,key,level,new AbortController().signal)
  }finally{globalThis.fetch=original}
  const {scene,parts}=decoded
  assert.deepEqual([...parts.keys()],['stem','sprays'])
  const bounds=new Box3().setFromObject(scene,true).getSize(new Vector3()).toArray()
  bounds.forEach((v,i)=>near(v,asset.levels[level].bounds[i]))
  const wood=scene.getObjectByName(`part__stem__bark__l${level}`),leaf=scene.getObjectByName(`part__sprays__blade__l${level}`)
  assert.ok(wood&&leaf&&scene.getObjectByName('socket__leader')&&scene.getObjectByName('joint__root')&&scene.getObjectByName('shape__stem__bole'))
  const {frames}=JSON.parse(wood.userData.growth);validateGraph(frames)
  assert.equal(frames.length,kind===2?321:121)
  if(level){decoded.release();continue}
  const g=wood.geometry,l=leaf.geometry
  assert.ok((g.index.count+l.index.count)/3<=8192)
  function ring(){
   const p=g.getAttribute('position'),points=[]
   for(let i=0;i<p.count;i++)if(!g.getAttribute('_axis').getX(i)&&Math.abs(g.getAttribute('_arc').getX(i)-1.3)<.00001&&[0,.5].includes(g.getAttribute('_ring').getX(i)))points.push(new Vector3().fromBufferAttribute(p,i))
   assert.equal(points.length,2);return points[0].distanceTo(points[1])
  }
  near(ring(),.222289)
  for(const [dbh,h] of [[undefined,9.74],[3,3.65],[14,7.008],[41,15.972],[61,22],[90,22],[undefined,7.58]]){
   const d=dimensions({key,kind},dbh,dbh?undefined:h),fit=h===7.58?[4.66995,5.53385,.234934]:[]
   const result=pose(frames,d,g,l,...fit);near(ring(),d.dbh/100);near(d.h,h)
   assert.equal(result.clusters,kind===2?768:288)
   for(const mesh of [g,l]){
    const p=mesh.getAttribute('position')
    for(let i=0;i<p.count;i++){
     assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)))
     if(fit.length)assert.ok(Math.hypot(p.getX(i)/fit[0],p.getZ(i)/fit[1])<=1.00001)
    }
   }
   near(g.boundingBox.min.y,-.065);near(g.boundingBox.max.y,h)
  }
  decoded.release();assert.equal(parts.size,0)
 }
})
