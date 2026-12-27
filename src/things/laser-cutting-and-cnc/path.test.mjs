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
