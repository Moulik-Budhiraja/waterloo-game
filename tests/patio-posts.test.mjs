import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Box3,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PatioPosts,gateColumns,outletHeight,postAsset,postGeometry,postHeight,postRadius} from '../src/patio-posts.ts'
import {corner} from '../src/plaza.ts'
import {patio} from '../src/vietnam.ts'
import {Batch,STONE} from '../src/mesh.ts'
import {phys,site,ground} from './world.mjs'

const raw=readFileSync(new URL('../public/assets/'+postAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const material=new MeshBasicMaterial({side:DoubleSide})
const batch=new Batch();patio(phys,batch)
const drawn=batch.mesh(material);drawn.updateMatrixWorld(true)

test('the post matches its estimated size with a separate hinged lid',()=>{
  for(const far of [false,true]){
    const g=postGeometry(scene,far),b=new Box3().setFromBufferAttribute(g.attributes.position)
    assert.ok(Math.abs(b.max.y-postHeight-outletHeight)<.004,'top '+b.max.y)
    assert.ok(b.min.y<-.02,'base stops above the paving')
    for(const k of ['x','z'])assert.ok(b.max[k]<postRadius+.003&&b.min[k]>-postRadius-.003&&b.max[k]-b.min[k]>.345,k)
    assert.ok(g.index.count/3<(far?80:2800))
    const p=g.attributes.position,n=g.attributes.normal
    let inward=0
    for(let i=0;i<p.count;i++)if(p.getY(i)<1.44&&Math.abs(n.getY(i))<.2&&p.getX(i)*n.getX(i)+p.getZ(i)*n.getZ(i)<0)inward++
    assert.equal(inward,0)
  }
  const lid=scene.getObjectByName('Lid')
  assert.ok(lid.position.y>1.5&&lid.position.z<-.06,'lid turns about its back edge')
})

test('both posts stand on drawn paving, on their whole footprint',()=>{
  for(const q of site.patioPosts.items)for(const r of [.02,.1,.178])for(let i=0;i<12;i++){
    const at=new Vector3(q.x+r*Math.cos(i*Math.PI/6),q.y+.1,q.z+r*Math.sin(i*Math.PI/6))
    const hit=new Raycaster(at,new Vector3(0,-1,0),0,.2).intersectObject(drawn).find(h=>h.point.y<q.y+.03)
    assert.ok(hit&&Math.abs(hit.point.y-q.y)<.012,'gap below '+[q.x,q.z])
  }
})

test('every rail ends on the concrete and no old upright is left in the mouth',()=>{
  for(const [i,q] of site.patioPosts.items.entries()){
    for(const [u,v] of i?[[7.226,3.5],[8.247,5.744]]:[[3.945,3.5],[.861,5.976]]){
      const [a,b]=corner(u,v),l=Math.hypot(a-q.x,b-q.z),dx=(a-q.x)/l,dz=(b-q.z)/l
      for(const h of [.135,.907]){
        const hit=new Raycaster(new Vector3(q.x+dx*(postRadius+.003),q.y+h+.2,q.z+dz*(postRadius+.003)),new Vector3(0,-1,0),0,.3).intersectObject(drawn)[0]
        assert.ok(hit&&Math.abs(hit.point.y-q.y-h)<.07,'rail stops short')
      }
    }
  }
  // Across the walk at rail height, from column to column
  for(const [u,v] of [[3.945,5.8],[7.226,5.744]]){
    const [x,z]=corner(u,v)
    assert.ok(!phys.outdoor.blocked(x,7.25,z,.02,.5),'old fence still blocks')
  }
})

test('the gap is 2.14 m, posts are solid and the walk is clear both ways',()=>{
  const [a,b]=gateColumns
  assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-2*postRadius-2.144)<.002)
  const run=path=>{
    let moved=0
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[X,Z]=path[j],n=Math.ceil(Math.hypot(X-x,Z-z)/.05),dx=(X-x)/n,dz=(Z-z)/n
      for(let i=0;i<n;i++){
        const p=x+i*dx,q=z+i*dz,[u,v]=phys.move(p,q,phys.height(p,q),dx,dz)
        if(Math.hypot(u-p-dx,v-q-dz)>.0001)moved++
      }
    }
    return moved
  }
  const open={door:[corner(5.61,-1.4),corner(5.61,9)],
    junction:[corner(5.61,-1.4),corner(5.61,1),corner(6.31,6.13),[244.63,-231.78],[247.22,-227.55],[255,-221.34]],
    neighbour:[corner(11.05,-1.4),corner(11.05,6.5),[244.63,-231.78],[229.75,-224.43],[220.73,-218.93]]}
  for(const [name,path] of Object.entries(open)){
    assert.equal(run(path),0,name);assert.equal(run(path.toReversed()),0,name+' back')
  }
  for(const [u] of gateColumns)for(const path of [[corner(u,8),corner(u,5.25)],[corner(u,5),corner(u,7)]])
    assert.ok(run(path)>0,'walked through a post')
})

test('one draw at each distance, none out of range',()=>{
  const own=new PatioPosts(phys,material);own.adopt(scene)
  const [q]=own.items,shown=()=>own.group.children.filter(m=>m.visible).map(m=>[m.name,m.count])
  own.update(q.x+4,q.z);assert.deepEqual(shown(),[['Patio post',2]])
  own.update(q.x+80,q.z);assert.deepEqual(shown(),[['Patio post far',2]])
  own.update(q.x+400,q.z);assert.deepEqual(shown(),[])
  assert.ok(own.group.children.every(m=>m instanceof Mesh))
})

test('the entrance follows the drawn paving through both side gates and stops at the angled curb',()=>{
  const height=(u,v)=>phys.height(...corner(u,v))
  const fits=(u,v)=>{
    const [x,z]=corner(u,v)
    const hit=new Raycaster(new Vector3(x,7.29,z),new Vector3(0,-1,0),0,.15)
      .intersectObject(drawn).find(h=>h.face.normal.y>.99&&batch.kinds[h.face.a]===STONE)
    assert.ok(hit&&Math.abs(hit.point.y-height(u,v))<=.01,'paving at '+[u,v])
  }
  for(const u of [5.61,6.31,6.85]){
    const edge=6.464-.056*(u-4.824)
    for(let i=0;i/20<edge;i++)fits(u,i/20)
    fits(u,edge-.005)
    assert.equal(height(u,edge+.005),ground.at(...corner(u,edge+.005)))
  }
  for(const u of [3.945,7.226])for(const du of [-.35,-.01,0,.01,.35]){
    // The ray can fall between rounded triangles exactly on the shared edge.
    if(du!==0)fits(u+du,-.7)
    assert.ok(Math.abs(height(u+du,-.7)-height(5.61,0))<.001)
  }
  // No second step on the approach after leaving the curb.
  for(let i=-170;i<625;i++)assert.ok(Math.abs(height(5.61,i/100)-height(5.61,(i+1)/100))<.002)
  assert.ok(height(5.61,-1.6)>height(5.61,-1.4))
  for(const [u,v] of [[-4,3],[9,5.5],[10.4,2]])assert.equal(height(u,v),ground.at(...corner(u,v)))
})

test('feet follow the paving and kerb up to the restaurant threshold',()=>{
  const base=site.patioPosts.items[0].y
  const match=(x,z)=>{
    const ray=new Raycaster(new Vector3(x,base+.05,z),new Vector3(0,-1,0),0,.1)
    const hit=ray.intersectObject(drawn,true)[0]
    assert.ok(hit&&Math.abs(phys.height(x,z)-hit.point.y)<.0001,`${x},${z} feet ${phys.height(x,z)} paving ${hit?.point.y}`)
  }
  match(235.474,-235.852)
  for(const u of [5.61,6.04])for(let i=-14;i<=63;i++)match(...corner(u,i/10))
  for(const p of [[5.61,6.39],[6.31,6.36],[1,1],[8,2],[11.05,0]])match(...corner(...p))
  assert.equal(phys.height(...corner(5.61,-1.75)),base+.029)
  for(const p of [[5.61,6.5],[8,6.4],[11.05,1]]){
    const q=corner(...p)
    assert.equal(phys.height(...q),phys.plan.floor(...q))
  }
})
