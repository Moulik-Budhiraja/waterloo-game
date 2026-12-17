import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Triangle,Vector3} from 'three'

test('each exported STOP capital meets Ontario Reg. 615 s.6 and matches the narrow figure',async()=>{
  const bytes=readFileSync(new URL('../public/assets/stop.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  scene.updateMatrixWorld()
  const sign=scene.getObjectByName('Stop')
  const {index,attributes:{position,color}}=sign.geometry
  // Project the white triangles in the legend band onto the horizontal axis.
  // Merge overlapping intervals so curved overshoots cannot mask short capitals.
  const triangles=[]
  for(let i=0;i<index.count;i+=3){
    const ids=[0,1,2].map(j=>index.getX(i+j))
    const points=ids.map(j=>new Vector3().fromBufferAttribute(position,j).applyMatrix4(sign.matrixWorld))
    if(!points.every(p=>p.z>.0468&&Math.abs(p.y-2.405)<.16))continue
    assert.ok(ids.every(j=>color.getY(j)>.85))
    const face=new Triangle(...points)
    assert.ok(face.getArea()>1e-10&&face.getNormal(new Vector3()).z>.99,'flat front-facing lettering')
    triangles.push(points)
  }
  const left=points=>Math.min(...points.map(p=>p.x))
  const right=points=>Math.max(...points.map(p=>p.x))
  const letters=[]
  for(const tri of triangles.sort((a,b)=>left(a)-left(b))){
    if(!letters.length||left(tri)>right(letters.at(-1))+.00001)letters.push([])
    letters.at(-1).push(...tri)
  }
  assert.equal(letters.length,4)
  const heights=letters.map(points=>{
    const y=points.map(p=>p.y)
    return Math.max(...y)-Math.min(...y)
  })
  assert.ok(heights.every(h=>h>=.2),'STOP heights in mm '+heights.map(h=>(1000*h).toFixed(1)))
  // Width / height measured on Ontario's section 6 illustration.
  for(const [i,ratio] of [.53,.50,.56,.55].entries()){
    assert.ok(Math.abs((right(letters[i])-left(letters[i]))/heights[i]-ratio)<.04,'STOP'[i])
  }
})
