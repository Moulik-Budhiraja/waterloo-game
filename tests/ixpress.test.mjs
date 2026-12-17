import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Batch} from '../src/mesh.ts'
import {bus} from '../src/buses.ts'
import {parked} from '../src/terminal-plan.ts'

const trip=parked.find(t=>t.express)
const bytes=await readFile(new URL('../public/assets/grt.glb',import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const panels=scene.getObjectByName('Express').children

// Measure in reading order on each side. The two X layers and the letters
// sit on separate planes, so check the white keyline as well as the blue.
function extent(side,depth){
  const xs=[]
  for(const mesh of panels){
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)if(Math.abs(side*p.getZ(i)-depth)<.001)xs.push(side*p.getX(i))
  }
  assert.ok(xs.length)
  return {left:Math.min(...xs),right:Math.max(...xs)}
}

for(const side of [-1,1]){
  test('iXpress letters clear both X layers on the '+(side===1?'curb':'driver')+' side',()=>{
    const letters=extent(side,1.328)
    assert.ok(letters.right-letters.left>1.5)
    for(const depth of [1.319,1.324])assert.ok(extent(side,depth).left-letters.right>.06)
  })
}

test('the X and its outline end ahead of the rear wheel surround',()=>{
  const arch=trip.w-3.341-.539-.027
  for(const depth of [1.319,1.324])assert.ok(arch-extent(-1,depth).right>.06)
})

test('the open rear door leaves the full wordmark visible',()=>{
  const batch=new Batch()
  bus(batch,{poster:{sign(){}}},trip)
  const door=[]
  for(let i=0;i<batch.positions.length;i+=3){
    const [x,y,z]=batch.positions.slice(i,i+3)
    if(x>trip.doors[1]&&x<0&&z>1.328&&y<2.5)door.push(x)
  }
  assert.ok(door.length)
  assert.ok(extent(1,1.328).left-Math.max(...door)>.08)
})
