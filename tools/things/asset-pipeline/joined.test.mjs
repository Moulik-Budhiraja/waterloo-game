import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {BoxGeometry} from 'three'
import {measure,unpack} from './measure.mjs'
import {conformance} from './conformance.mjs'
import {bench} from './fixtures.mjs'
import {readAsset,validateRecipe,costFor,loadLevel} from '../../../src/things/asset-pipeline/index.ts'

const dir=mkdtempSync(join(tmpdir(),'joined-'))
test.after(()=>rmSync(dir,{recursive:true}))
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
// Unit cubes side by side share a face, so a joined weld would see four faces on an edge.
function cube(x,part){
  const g=new BoxGeometry().translate(x,0,0),n=g.attributes.position.count
  return {position:[...g.attributes.position.array],normal:[...g.attributes.normal.array],part:Array(n).fill(part),index:[...g.index.array]}
}
function merge(cubes){
  const out={position:[],normal:[],part:[],index:[]}
  for(const c of cubes){
    const base=out.position.length/3
    out.index.push(...c.index.map(i=>i+base))
    for(const k of ['position','normal','part'])out[k].push(...c[k])
  }
  return out
}
function glb(name,{nodes,meshes,materials,skin}){
  const chunks=[],g={asset:{version:'2.0'},scene:0,scenes:[{nodes:[]}],nodes,meshes:[],materials:materials.map(name=>({name})),accessors:[],bufferViews:[]}
  let size=0
  function accessor(array,type,componentType,width){
    const data=Buffer.from(array.buffer),padding=Buffer.alloc(-data.length&3)
    g.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.length})
    chunks.push(data,padding)
    size+=data.length+padding.length
    const a={bufferView:g.bufferViews.length-1,componentType,count:array.length/width,type}
    if(type==='VEC3'){
      const axis=i=>[...array].filter((_,j)=>j%3===i)
      a.min=[0,1,2].map(i=>Math.min(...axis(i)))
      a.max=[0,1,2].map(i=>Math.max(...axis(i)))
    }
    return g.accessors.push(a)-1
  }
  const float=(a,type,width)=>accessor(new Float32Array(a),type,5126,width)
  g.meshes=meshes.map(primitives=>({primitives:primitives.map(({geometry:q,material})=>{
    const count=q.position.length/3
    const attributes={POSITION:float(q.position,'VEC3',3),NORMAL:float(q.normal,'VEC3',3),
      ...q.part&&{_PART:float(q.part,'SCALAR',1)},
      ...skin&&{JOINTS_0:accessor(new Uint8Array(count*4).fill(skin.use??0),'VEC4',5121,4),
        WEIGHTS_0:float(Array.from({length:count*4},(_,i)=>i%4?0:1),'VEC4',4)}}
    return {attributes,indices:accessor(new Uint16Array(q.index),'SCALAR',5123,1),material}
  })}))
  if(skin)g.skins=[{joints:skin.joints,inverseBindMatrices:float(skin.joints.flatMap(()=>identity),'MAT4',16)}]
  const children=new Set(nodes.flatMap(n=>n.children??[]))
  g.scenes[0].nodes=nodes.map((_,i)=>i).filter(i=>!children.has(i))
  g.buffers=[{byteLength:size}]
  const text=Buffer.from(JSON.stringify(g)),json=Buffer.concat([text,Buffer.alloc(-text.length&3,' ')]),bin=Buffer.concat(chunks)
  const head=Buffer.alloc(20),mid=Buffer.alloc(8)
  ;[0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a].forEach((v,i)=>head.writeUInt32LE(v,i*4))
  mid.writeUInt32LE(bin.length);mid.writeUInt32LE(0x004e4942,4)
  writeFileSync(join(dir,name),Buffer.concat([head,json,mid,bin]))
}
const part=(id,slots,parent=null)=>({id,parent,slots,pivot:[0,0,0],mass:0,anchor:'rigid',status:'decorative',reason:'fixture',shapes:[],intact:id,replacement:null})
function recipe(bounds,parts,extra){
  const {seed,sources,inputs}=bench()
  return validateRecipe({version:1,item:'fixture',model:'fixture',reference:'fixture',origin:'support',seed,sources,inputs,budget:'prop',
    variants:[{id:'base',tint:{},outputs:[0,1,2].map(i=>'base-l'+i+'.glb')}],levels:[0,1,2].map(()=>({bounds,maxInstances:1,eligible:false})),
    parts,slots:[{id:'wood'},{id:'steel'}],sockets:[],clips:[],joints:[],...extra})
}
const boards=['left','middle','right']
const boardRecipe=()=>recipe([3,1,1],[part('left',['wood']),part('middle',['wood','steel']),part('right',['wood'])],{batches:[{id:'boards',parts:boards}]})
function joined(name,level,{order=[0,1,2],labels=i=>i,mutate=()=>{}}={}){
  const wood=merge(order.map(i=>cube(i,labels(i))))
  mutate(wood)
  glb(name,{nodes:[{name:'batch__boards__l'+level,mesh:0}],materials:['wood','steel'],
    meshes:[[{geometry:wood,material:0},{geometry:cube(1,1),material:1}]]})
}
async function published(){
  const a=boardRecipe(),files={}
  for(const [level,name] of a.variants[0].outputs.entries()){
    joined(name,level)
    files[name]=await measure(a,dir,name,level)
  }
  return {a,files}
}

test('joined parts keep their own ranges and share the draws',async()=>{
  const {a,files}=await published(),f=files['base-l0.glb']
  assert.equal(f.triangles,48)
  assert.equal(f.colourDraws,2)
  assert.deepEqual(f.batches,{boards:{wood:{colourDraws:1,shadowDraws:1},steel:{colourDraws:1,shadowDraws:1}}})
  assert.deepEqual(boards.map(id=>f.parts[id].ranges),[
    [{slot:'wood',first:0,count:36}],
    [{slot:'wood',first:36,count:36},{slot:'steel',first:0,count:36}],
    [{slot:'wood',first:72,count:36}]])
  const asset=readAsset({...a,files}),cost=removed=>costFor(asset,'base',0,{instance:'first',removed},2)
  assert.deepEqual([cost([]).triangles,cost([]).colourDraws,cost([]).shadowDraws],[96,4,4])
  assert.deepEqual([cost(['middle']).triangles,cost(['middle']).colourDraws],[48,2])
  assert.equal(cost(boards).colourDraws,0)
  for(const damage of [
    f=>{f.parts.left.ranges[0].count=33},
    f=>{f.parts.right.ranges[0].first=69},
    f=>{f.parts.left.colourDraws=1},
    f=>{delete f.batches}]){
    const copy=structuredClone({...a,files})
    damage(copy.files['base-l1.glb'])
    assert.throws(()=>readAsset(copy),/ranges|batch/)
  }
  const b=readFileSync(join(dir,'base-l0.glb')),{g,bin}=unpack(b)
  const nodes=g.nodes.map(n=>({...n,world:identity})),model={asset,level:0,file:asset.files['base-l0.glb']}
  const records=[{id:'base-l0',near:{roots:[0],triangles:48,draws:2},far:{roots:[]}}]
  assert.deepEqual(conformance('assets/things/fixture/fixture/base-l0.glb',g,bin,nodes,records,model).defects,[])
})
test('the reader returns a joined node separately from single parts',async t=>{
  const {a,files}=await published(),asset=readAsset({...a,files})
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(join(dir,url.split('/').pop()))))
  const level=await loadLevel(asset,'base',0,new AbortController().signal)
  assert.deepEqual([[...level.parts.keys()],[...level.batches.keys()]],[[],['boards']])
  level.release()
  assert.equal(level.batches.size,0)
})
test('joined parts reject missing, mixed, split and open geometry',async()=>{
  const a=boardRecipe()
  const reject=async(options,pattern)=>{
    joined('bad.glb',0,options)
    await assert.rejects(measure(a,dir,'bad.glb',0),pattern)
  }
  await reject({mutate:q=>{delete q.part}},/_PART/)
  await reject({labels:i=>i+1},/_PART triangle/)
  await reject({mutate:q=>{q.part[0]=2}},/_PART triangle/)
  await reject({labels:i=>i%2},/part range/)
  await reject({order:[0,1]},/batched part/)
  await reject({mutate:q=>q.index.splice(0,3)},/open boundary/)
  joined('bad.glb',0)
  await assert.rejects(measure({...a,parts:a.parts.map(p=>({...p,slots:['wood']}))},dir,'bad.glb',0),/slot/)
  await assert.rejects(measure({...a,batches:undefined},dir,'bad.glb',0),/binding/)
  for(const batches of [[{id:'one',parts:['left']}],[{id:'one',parts:['left','gone']}],
    [{id:'one',parts:['left','right']},{id:'two',parts:['right','middle']}]])
    assert.throws(()=>validateRecipe({...a,batches}),/batch parts/)
})
test('declared joints and one armature node belong to a skin',async()=>{
  const a=recipe([1,1,1],[part('body',['wood'])],{joints:[{id:'hips'},{id:'knee'}]})
  const run=(change=()=>{},use=0,asset=a)=>{
    const nodes=[{name:'part__body__wood__l0',mesh:0,skin:0},{name:'skeleton',children:[2]},{name:'joint__hips',children:[3]},{name:'joint__knee',translation:[0,.5,0]}]
    change(nodes)
    glb('skin.glb',{nodes,materials:['wood'],meshes:[[{geometry:{...cube(0,0),part:undefined},material:0}]],skin:{joints:[2,3],use}})
    return measure(asset,dir,'skin.glb',0)
  }
  assert.deepEqual((await run()).dimensions,[1,1,1])
  await assert.rejects(run(()=>{},0,{...a,joints:[{id:'hips'}]}),/unbound bone.*joint__knee/)
  await assert.rejects(run(()=>{},0,{...a,joints:[...a.joints,{id:'ankle'}]}),/joint__ankle/)
  await run(n=>{n[3].scale=[.9999959468841553,.9999998807907104,1]})
  await assert.rejects(run(n=>{n[3].scale=[.9999,1,1]}),/unit transform/)
  await assert.rejects(run(n=>{n[0].scale=[.9999999,1,1]}),/unit transform/)
  await assert.rejects(run(n=>{n[1].translation=[0,1,0]}),/skeleton/)
  await assert.rejects(run(n=>n.push({name:'stray'})),/extra nodes.*stray/)
  await assert.rejects(run(()=>{},2),/skin joint/)
})
