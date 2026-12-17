import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {stones,stonesAsset} from '../src/edge-stones.ts'
import {lawnAt} from '../src/grass.ts'
import {Terrain} from '../src/terrain.ts'
import {half,line,pathAt,pathPaving,pathPoint} from '../src/two-row-path.ts'
import {site,phys,plan} from './world.mjs'

const T=plan.terrain,items=site.edgeStones.items,m=new MeshBasicMaterial({side:DoubleSide}),down=new Vector3(0,-1,0)
const bytes=await readFile(new URL('../public/assets/'+stonesAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
// The triangles the game draws, in one small mesh for each stone.
const tile=new Terrain({tiles:[]},T,{}).shape(0,0)
const land=stones.map(([x,z])=>{
  const p=tile.attributes.position,index=tile.index.array,keep=[]
  for(let i=0;i<index.length;i+=3)if([0,1,2].some(j=>Math.hypot(p.getX(index[i+j])-x,p.getZ(index[i+j])-z)<1.7))
    for(const j of [0,1,2])keep.push(p.getX(index[i+j]),p.getY(index[i+j]),p.getZ(index[i+j]))
  return new Mesh(new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(keep),3)),m)
})
const ray=new Raycaster(),hit=(mesh,x,z)=>{
  ray.set(new Vector3(x,12,z),down)
  return ray.intersectObject(mesh)[0]?.point.y
}

test('no ground or grass comes up through any of the sixteen stones',()=>{
  for(const [i,s] of items.entries())for(const far of ['','Far']){
    const rock=new Mesh(scene.getObjectByName('Stone'+s.kind+far).geometry,m)
    rock.matrixAutoUpdate=false;rock.matrixWorld.copy(s.matrix)
    let worst=-9,n=0
    for(let a=0;a<37;a++)for(let b=0;b<37;b++){
      const p=new Vector3((a/36-.5)*.72,0,(b/36-.5)*.72).applyMatrix4(s.matrix),top=hit(rock,p.x,p.z)
      if(top===undefined)continue
      n++
      worst=Math.max(worst,hit(land[i],p.x,p.z)-top,T.at(p.x,p.z)-top)
      assert.ok(!lawnAt(phys,p.x,p.z),`blades in stone ${i+1}`)
    }
    assert.ok(n>1300&&worst<-.005,`stone ${i+1}${far} ${n} ${worst}`)
  }
})
test('the lawn behind every stone rises away from it, with no trench, and covers its foot',()=>{
  for(const [i,s] of items.entries()){
    const front=i%2?-1:1,at=v=>new Vector3(0,0,-v*front).applyMatrix4(s.matrix),d=stones[i][3]
    let last=-9
    for(let v=d/2-.1;v<d/2+1;v+=.05){
      const p=at(v/d),y=hit(land[i],p.x,p.z)
      assert.ok(y>last-.004,`stone ${i+1} dips at ${v.toFixed(2)} ${y-last}`)
      assert.ok(Math.abs(y-T.at(p.x,p.z))<.03,`stone ${i+1} drawn ${y} walked ${T.at(p.x,p.z)}`)
      last=y
    }
    const foot=at(.5)
    assert.ok(T.at(foot.x,foot.z)>s.matrix.elements[13]+.15,`stone ${i+1} foot shows`)
  }
})
test('the paving runs unbroken round both bends, 6.4 m wide',()=>{
  const total=line.reduce((s,p)=>s+p.l,0)
  for(let s=-10;s<total-9;s+=.7)for(const t of [-3.1,-1,0,2,3.1]){
    const p=pathPoint(s,t),q=pathAt(...p)
    assert.ok(q&&Math.abs(q.s-s)<1e-6&&Math.abs(q.t-t)<1e-6,`${s} ${t} ${JSON.stringify(q)}`)
    assert.equal(pathAt(...pathPoint(s,Math.sign(t||1)*(half+.05))),undefined)
  }
  // Points read off both edges in the spring 2026 image
  for(const [x,z] of [[65.9,63.1],[113.5,125.2],[117.4,129.5],[125.5,133.45],[129.5,133.5],[136.8,130.85],[143.3,128.5],[148.8,129.15],
    [56.9,61.1],[101.2,119],[110,130.5],[117,137.5],[124.4,139.8],[131,139.8],[138.5,136.9],[144,134.8]]){
    const q=pathAt(x,z,5);assert.ok(q&&Math.abs(Math.abs(q.t)-half)<.32,`${x},${z} ${q?.t}`)
  }
  // A grid cell of lawn or concrete under the middle would sound and read wrong.
  const paving=T.surface(...pathPoint(100,0))
  for(let s=-8;s<total-10;s+=.5)for(const t of [-2.2,0,2.2])assert.equal(T.surface(...pathPoint(s,t)),paving,`${s},${t}`)
  for(const [x,z] of [[129.63,113.82],[123.2,126],[112,115.7],[152,132]])assert.equal(pathAt(x,z),undefined,'other paving is left alone')
})
test('the paving shader holds no joined signs',()=>{
  assert.doesNotMatch(pathPaving,/--|\+\+|undefined|NaN/)
})
test('the Arts Quad approach and both adjoining malls share one layout for colour and joints',async()=>{
  const {commonsSample}=await import('../src/commons-paving.ts')
  const {mallShader}=await import('../src/two-row-path.ts')
  assert.equal(commonsSample.match(/mallCourse\(/g)?.length,2)
  assert.match(pathPaving,/mallCourse\(/)
  assert.doesNotMatch(mallShader,/paverTex|commonsTex|undefined|NaN/)
  const start=pathAt(66,68)
  assert.ok(start)
  for(let d=-32;d<=32;d+=.25)for(const side of [-2.6,0,2.6]){
    const p=pathPoint(start.s+d,side)
    assert.equal(T.surface(...p),4)
    assert.ok(Math.abs(pathAt(...p).s-start.s-d)<.001)
  }
})
