import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BufferAttribute,BufferGeometry,DoubleSide,Matrix3,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {deep,deepPlan,stones,stonesAsset} from '../src/edge-stones.ts'
import {lawnAt} from '../src/grass.ts'
import {Terrain} from '../src/terrain.ts'
import {eastInset,half,line,pathAt,pathPaving,pathPoint} from '../src/two-row-path.ts'
import {site,phys,plan} from './world.mjs'

const T=plan.terrain,items=site.edgeStones.items,m=new MeshBasicMaterial({side:DoubleSide}),down=new Vector3(0,-1,0)
const bytes=await readFile(new URL('../public/assets/'+stonesAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
// The triangles the game draws, in one small mesh for each stone.
const tile=new Terrain({tiles:[]},T,{}).shape(0,0)
const land=stones.map(([x,z])=>{
  const p=tile.attributes.position,index=tile.index.array,keep=[]
  for(let i=0;i<index.length;i+=3)if([0,1,2].some(j=>Math.hypot(p.getX(index[i+j])-x,p.getZ(index[i+j])-z)<2.4))
    for(const j of [0,1,2])keep.push(p.getX(index[i+j]),p.getY(index[i+j]),p.getZ(index[i+j]))
  return new Mesh(new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(keep),3)),m)
})
const ray=new Raycaster(),hit=(mesh,x,z)=>{
  ray.set(new Vector3(x,12,z),down)
  return ray.intersectObject(mesh)[0]?.point.y
}

// Every downward ray that lands on an upward face of the turned, scaled model
// (world normal within 14 degrees of vertical), over the model's own plan box,
// and every corner of those faces. Nothing is shrunk toward the centre.
const upward=(s,far,n=101)=>{
  const g=scene.getObjectByName('Stone'+s.kind+far).geometry,rock=new Mesh(g,m),turn=new Matrix3().getNormalMatrix(s.matrix),out=[],corners=[]
  rock.matrixAutoUpdate=false;rock.matrixWorld.copy(s.matrix)
  g.computeBoundingBox()
  const {min,max}=g.boundingBox
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    const u=min.x+(max.x-min.x)*a/(n-1),v=min.z+(max.z-min.z)*b/(n-1),p=new Vector3(u,0,v).applyMatrix4(s.matrix)
    ray.set(new Vector3(p.x,12,p.z),down)
    const h=ray.intersectObject(rock)[0]
    if(h&&h.face.normal.clone().applyMatrix3(turn).normalize().y>=.97)out.push({u,v,x:p.x,z:p.z,top:h.point.y})
  }
  const p=g.attributes.position,index=g.index.array,A=new Vector3(),B=new Vector3(),C=new Vector3()
  for(let i=0;i<index.length;i+=3){
    A.fromBufferAttribute(p,index[i]);B.fromBufferAttribute(p,index[i+1]);C.fromBufferAttribute(p,index[i+2])
    const unit=[A.clone(),B.clone(),C.clone()]
    for(const q of [A,B,C])q.applyMatrix4(s.matrix)
    if(B.clone().sub(A).cross(C.clone().sub(A)).normalize().y<.97)continue
    // Just inside each corner, so the point is over this face and not its neighbour.
    const mid=A.clone().add(B).add(C).divideScalar(3)
    for(const [j,q] of [A,B,C].entries()){const c=q.clone().lerp(mid,.02);corners.push({u:unit[j].x,v:unit[j].z,x:c.x,z:c.z,top:c.y})}
  }
  return {rock,out,corners,box:g.boundingBox}
}
const over=(i,p)=>Math.max(hit(land[i],p.x,p.z)-p.top,T.at(p.x,p.z)-p.top)

test('no ground or grass comes up through any upward face or corner of the sixteen stones',()=>{
  for(const [i,s] of items.entries())for(const far of ['','Far']){
    const {out,corners}=upward(s,far)
    let worst=-9,where
    for(const p of [...out,...corners]){
      const y=over(i,p)
      if(y>worst)worst=y,where=p
      assert.ok(!lawnAt(phys,p.x,p.z),`blades in stone ${i+1}`)
    }
    // The grid reaches the outermost corner of the top in each quadrant of the block.
    for(const a of [-1,1])for(const b of [-1,1]){
      const tip=corners.reduce((q,p)=>p.u*a+p.v*b>q.u*a+q.v*b?p:q)
      assert.ok(tip.u*a>.3&&tip.v*b>.3&&over(i,tip)<-.005,`stone ${i+1}${far} corner ${a} ${b}: ${tip.u},${tip.v} ${over(i,tip)}`)
      assert.ok(out.some(p=>Math.hypot(p.u-tip.u,p.v-tip.v)<.06),`stone ${i+1}${far} grid misses corner ${a} ${b}`)
    }
    assert.ok(out.length>4500&&corners.length>=6&&worst<-.005,
      `stone ${i+1}${far}: ${out.length} samples, ground ${(worst*1000).toFixed(1)} mm over the top at ${where.x.toFixed(3)},${where.z.toFixed(3)}`)
  }
})
test('the rear west corner of the deep stone stays 5 mm clear at both distances',()=>{
  // Two points from review. The surveyed slope alone was above the block here.
  const s=items[deep],[,,w,d]=stones[deep],seen=[]
  for(const far of ['','Far']){
    const {rock,box}=upward(s,far,2)
    // The ground is held under the plan of both models, wherever they reach.
    for(const k of ['x','z'])assert.ok(box.min[k]>=deepPlan[k][0]-.001&&box.max[k]<=deepPlan[k][1]+.001,`${far} ${k} ${box.min[k]} ${box.max[k]}`)
    for(const [x,z] of [[139.215,128.655],[139.14,128.635]]){
      const top=hit(rock,x,z)
      if(top===undefined)continue
      seen.push(far)
      assert.ok(hit(land[deep],x,z)<top-.005,`drawn ${far} ${x},${z} ${hit(land[deep],x,z)-top}`)
      assert.ok(T.at(x,z)<top-.005,`walked ${far} ${x},${z} ${T.at(x,z)-top}`)
    }
  }
  assert.deepEqual(seen,['','Far','Far'])
  // Behind the block and past both ends the ground is never above the surveyed
  // slope plus the bank, never dug below the foot, and the bank is back 1.2 m behind it.
  const base=s.matrix.elements[13]
  for(let a=0;a<=40;a++)for(let b=0;b<=40;b++){
    const p=new Vector3((a/40-.5)*(w+1)/w,0,b/40*1.6/d).applyMatrix4(s.matrix),y=T.at(p.x,p.z),drawn=hit(land[deep],p.x,p.z)
    assert.ok(y<=T.raw(p.x,p.z)+.1001&&y>base+.15&&drawn>base+.15,`${p.x},${p.z} ${y} ${drawn}`)
  }
  for(const u of [-.5,0,.5]){
    const p=new Vector3(u,0,(d/2+1.2)/d).applyMatrix4(s.matrix)
    assert.ok(T.at(p.x,p.z)>T.raw(p.x,p.z)+.03,`bank at ${u} ${T.at(p.x,p.z)-T.raw(p.x,p.z)}`)
  }
})
test('the lawn behind every stone rises away from it, with no trench, and covers its foot',()=>{
  for(const [i,s] of items.entries()){
    const front=i%2?-1:1,at=(u,v)=>new Vector3(u,0,-v*front).applyMatrix4(s.matrix),d=stones[i][3],base=s.matrix.elements[13]
    // Seven lines across the block, out to both rear corners, through the change of level.
    for(const u of [-.5,-.33,-.16,0,.16,.33,.5]){
      let last=-9
      for(let v=d/2-.1;v<d/2+1.3;v+=.05){
        const p=at(u,v/d),y=hit(land[i],p.x,p.z)
        assert.ok(y>last-.004,`stone ${i+1} dips at ${u} ${v.toFixed(2)} ${y-last}`)
        assert.ok(Math.abs(y-T.at(p.x,p.z))<.03,`stone ${i+1} drawn ${y} walked ${T.at(p.x,p.z)}`)
        last=y
      }
      const foot=at(u,.5)
      assert.ok(T.at(foot.x,foot.z)>base+.15&&hit(land[i],foot.x,foot.z)>base+.15,`stone ${i+1} foot shows at ${u}`)
    }
  }
})
test('the blocks either side of the deep stone keep their bank on the far half and are never dug out',()=>{
  // The lawn held down for stone 6 eases out across the near corner of stones 5
  // and 7. Their far half keeps the old 10 cm bank, nothing is raised, the cut is
  // never deeper than at stone 6 itself and the bank is back 1.4 m behind them.
  const [cx,cz]=stones[deep]
  for(const i of [deep-1,deep+1]){
    const s=items[i],front=i%2?-1:1,d=stones[i][3],base=s.matrix.elements[13]
    const at=(u,v)=>new Vector3(u,0,-v*front/d).applyMatrix4(s.matrix),gap=u=>Math.hypot(at(u,0).x-cx,at(u,0).z-cz)
    const far=gap(.5)>gap(-.5)?.5:-.5
    for(const u of [-.5,0,.5])for(let v=d/2;v<d/2+1.65;v+=.1){
      const p=at(u,v),y=T.at(p.x,p.z),raw=T.raw(p.x,p.z)
      assert.ok(y>=raw-.21&&y<=raw+.1001&&y>base+.15,`stone ${i+1} ${u} ${v.toFixed(1)} moved ${y-raw}`)
      if(u===far)assert.ok(y>=raw+.025,`stone ${i+1} far half ${v.toFixed(1)} ${y-raw}`)
      if(v>d/2+1.4)assert.ok(y>=raw+.025,`stone ${i+1} bank ${u} ${y-raw}`)
    }
    const p=at(far,d/2)
    assert.ok(Math.abs(T.at(p.x,p.z)-T.raw(p.x,p.z)-.1)<.002,`stone ${i+1} rear bank ${T.at(p.x,p.z)-T.raw(p.x,p.z)}`)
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
    // By the letters the east edge is two courses in, so the sample is too.
    const p=pathPoint(start.s+d,side<0?side+eastInset(start.s+d):side)
    assert.equal(T.surface(...p),4)
    assert.ok(Math.abs(pathAt(...p).s-start.s-d)<.001)
  }
})
