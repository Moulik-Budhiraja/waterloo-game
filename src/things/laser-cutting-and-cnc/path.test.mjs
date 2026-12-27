import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Group,Vector3} from 'three'
import {bed,fits,perimeter,sample,top,trace} from './path.ts'
import {profiles,surface} from './surface.ts'

const near=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
test('Clockwise single pass, including the four tangent arcs and dark travel',()=>{
  near(perimeter,.52+.0002*Math.PI)
  const start=sample(1,true),half=sample(15,true),end=sample(29,true)
  near(start.x,-.075);near(start.z,-.0551)
  near(half.x,.075);near(half.z,.0551)
  near(end.x,start.x);near(end.z,start.z)
  near(trace(.15+.0001*Math.PI/4).x,.075+.0001/Math.sqrt(2))
  near(sample(.5,true).x,-.0375);near(sample(29.5,true).x,-.0375)
  for(const t of [0,.99,29,30])assert.equal(sample(t,true).contact,false)
  for(let i=0;i<=2800;i++){
    const p=sample(1+i/100,true)
    near(Math.hypot(Math.max(0,Math.abs(p.x)-.075),Math.max(0,Math.abs(p.z)-.055)),.0001)
  }
  assert.equal(half.wisps.length,2);near(half.wisps[1].diameter,.018)
  near(half.wisps[1].alpha,.03);near(half.wisps[1].y,top+.025)
  near(half.gain,.22);near(end.gain,.11)
  const paused=sample(15,false)
  near(half.x,paused.x);near(half.z,paused.z)
  assert.ok(!paused.contact&&!paused.wisps.length&&!paused.gain)
})
test('Each feed axis is inclusive, with no diagonal fitting',()=>{
  for(const bin of [bed,[950,650,140],[400,300,150]]){
    assert.ok(fits(bin,bin))
    bin.forEach((_,i)=>assert.ok(!fits(bin.map((n,j)=>n+Number(i===j)),bin)))
  }
})
test('Exported profiles, face area, separation, bounded draws and disposal',async()=>{
  const old=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    const scene=new Group(),data=await profiles(new AbortController().signal)
    const model=surface(scene,data)
    function area(t,residue=false){
      model.draw(sample(t,true),!residue,residue,true)
      const [stock,fx]=scene.children
      assert.equal(scene.children.length,2)
      assert.ok((stock.geometry.drawRange.count+fx.geometry.drawRange.count)/3<2000)
      const {attributes:{position:p},drawRange}=stock.geometry
      let total=0
      for(let i=0;i<drawRange.count;i+=3){
        const [u,v,w]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(p,i+j))
        if([u,v,w].every(a=>Math.abs(a.y-top)<1e-6))total+=Math.abs(v.sub(u).cross(w.sub(u)).y)/2
      }
      return total
    }
    near(area(0),.24,1e-7)
    near(area(15),.24-.26*.0002-Math.PI*.0002**2/2,1e-7)
    near(area(29),.24-.52*.0002-Math.PI*.0002**2,1e-7)
    near(area(30,true),.24-.15*.11-.52*.0002-Math.PI*.0002**2,1e-7)
    model.dispose();assert.equal(scene.children.length,0)
  }finally{globalThis.fetch=old}
})

import {snap,offset,normalize,problem,stocks,square,triangle} from './stencil.ts'
test('Snap ties, strict convexity, crossings, wall and minimum edge',()=>{
  assert.deepEqual([0,4,5,10].map(snap),[0,0,10,10])
  assert.deepEqual(normalize(square.toReversed()),square)
  assert.deepEqual(normalize(triangle),triangle)
  assert.equal(problem([[40,20],[120,80],[120,20],[40,80]]).reason,'cross')
  assert.equal(problem([[10,20],[40,20],[40,40],[10,40]]).reason,'border')
  assert.equal(problem([[20,20],[30,20],[30,40],[20,40]]).reason,'short')
  assert.equal(problem([[20,20],[40,20],[60,20],[60,40],[20,40]]).reason,'convex')
  assert.equal(problem([...square,...square,square[0]]).reason,'limit')
  const small=normalize([[20,20],[40,20],[40,40],[20,40]])
  near(offset(small).total,4*19.8)
  assert.throws(()=>offset(small,10))
})
test('Single aperture, dark traverse, material-specific contacts and no emission on pause',()=>{
  const rect=normalize([[40,20],[120,20],[120,80],[40,80]])
  for(const s of stocks){
    const at=t=>sample(t,true,rect,s)
    near(at(1).x,-.0399);near(at(1).z,-.0299)
    near(at(4).y,.9755+s.size[2]/1000)
    assert.equal(at(4).wisps.length,s.rate/2)
    near(at(4).wisps[0].alpha,s.alpha)
    assert.equal(at(8.99).opened,false)
    assert.equal(at(9).opened,true)
    assert.equal(at(9).contact,false)
    assert.equal(at(9.5).wisps.length,0)
    assert.equal(at(10).contact,true)
    near(at(10).x,-.08);near(at(10).z,-.0501)
    near(at(19.5).x,.08);near(at(19.5).z,.0501)
    assert.equal(sample(4,false,rect,s).wisps.length,0)
    near(at(30).x,0);near(at(30).z,0)
  }
})

test('The through aperture removes only the plug at nine seconds and survives separation',async()=>{
  const old=globalThis.fetch
  globalThis.fetch=async url=>new Response(await readFile('public'+url))
  try{
    const scene=new Group(),model=surface(scene,await profiles(new AbortController().signal))
    const opening=normalize([[40,20],[120,20],[120,80],[40,80]])
    for(const s of stocks){
      const sheet=s.size[0]*s.size[1]/1e6
      function area(t,shelf=false){
        const path=sample(t,true,opening,s)
        model.draw(path,!shelf,false,true,shelf)
        const [mesh,fx]=scene.children
        const {attributes:{position:p},drawRange}=mesh.geometry
        assert.ok((drawRange.count+fx.geometry.drawRange.count)/3<=2000)
        near(mesh.material.roughness,s.roughness)
        let total=0
        for(let i=0;i<drawRange.count;i+=3){
          const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(p,i+j))
          if([a,b,c].every(v=>Math.abs(v.y-(shelf?.385:.9755)-s.size[2]/1000)<1e-6))total+=Math.abs(b.sub(a).cross(c.sub(a)).y)/2
        }
        return total
      }
      near(area(0),sheet,1e-7)
      assert.ok(area(8.5)>sheet-.00006&&area(8.5)<sheet)
      near(area(9),sheet-.0048,1e-7)
      near(area(10),sheet-.0048,1e-7)
      near(area(29),sheet-.0048-.52*.0002-Math.PI*.0002**2,1e-7)
      near(area(30,true),.016-.0048,1e-7)
    }
    model.dispose()
  }finally{globalThis.fetch=old}
})
