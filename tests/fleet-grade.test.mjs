import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Ground} from '../src/height.ts'
import {stops} from '../src/fleet.ts'
import {suspension} from '../src/fleet-grade.ts'

const bytes=path=>Uint8Array.from(readFileSync(path)).buffer
const model=await new GLTFLoader().parseAsync(bytes('public/assets/fleet.glb'),'')
const g=model.scene.getObjectByName('fleet').geometry
const {position:p,_wheel:wheel}=g.attributes
const ground=new Ground(bytes('public/assets/ground.bin'))
const park=suspension(g,ground)
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.00005,actual+' vs '+expected)
test('LX dimensions, full-radius tread centres and inner arch clearance',()=>{
  g.computeBoundingBox()
  g.boundingBox.getSize(new Vector3()).toArray().forEach((v,i)=>near(v,[2.076,1.416,4.64][i]))
  for(const side of [-1,1])for(const end of [-1,1]){
    const tread=[]
    for(let i=0;i<p.count;i++){
      if(!wheel.getX(i))assert.ok(p.getY(i)>.1)
      if(p.getY(i)<.001&&side*p.getX(i)>0&&end*p.getZ(i)>0)tread.push(i)
    }
    for(const [axis,target] of [['X',side*(end<0?.7735:.7815)],['Z',end*1.35]]){
      const values=tread.map(i=>p['get'+axis](i))
      near((Math.min(...values)+Math.max(...values))/2,target)
    }
  }
})
test('all wheels touch the terrain, including re-parking on a different diagonal',()=>{
  for(const stop of [...Object.values(stops),[261,0,-246,-.8],stops.plaza]){
    const matrix=park(stop)
    const gaps=[Infinity,Infinity,Infinity,Infinity]
    for(let i=0;i<p.count;i++){
      const {x,y,z}=new Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix)
      const gap=y-ground.at(x,z),k=wheel.getX(i)-1
      if(k<0)assert.ok(gap>.08)
      else gaps[k]=Math.min(gaps[k],gap)
    }
    gaps.forEach(v=>near(v,0))
  }
})
test('no-load Civic underbody clearance',()=>{
 const under=[]
 for(let i=0;i<p.count;i++)if(!wheel.getX(i))under.push(p.getY(i))
 near(Math.min(...under),.125)
})
for(const name of ['sedan','utility','hatch'])test(name+' bay 10 and reverse grade',async()=>{
 const model=await new GLTFLoader().parseAsync(bytes('public/assets/visitor-'+name+'.glb'),'')
 const geometry=model.scene.getObjectByName('visitor-'+name).geometry
 const parkVisitor=suspension(geometry,ground)
 const {position:p,_wheel:wheel}=geometry.attributes
 const [x,y,z,a]=stops.return
 for(const stop of [stops.return,[x,y,z,a+Math.PI],stops.plaza]){
   const m=parkVisitor(stop)
   const gaps=[Infinity,Infinity,Infinity,Infinity]
   for(let i=0;i<p.count;i++){
     const {x,y,z}=new Vector3().fromBufferAttribute(p,i).applyMatrix4(m)
     const gap=y-ground.at(x,z),k=wheel.getX(i)-1
     if(k<0)assert.ok(gap>.08)
     else gaps[k]=Math.min(gaps[k],gap)
   }
   gaps.forEach(v=>near(v,0))
 }
})
