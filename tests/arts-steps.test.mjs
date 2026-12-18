import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createCanvas} from '@napi-rs/canvas'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {ArtsSteps,across,flights,foot,kerb as kerbSize,kerbs,onArtsSteps,riser,stepTop,stepWalk,stepsAsset} from '../src/arts-steps.ts'
import {alLocal} from '../src/arts-plan.ts'
import {drawCommons} from '../src/commons-paving.ts'
import {lawnAt} from '../src/grass.ts'
import {floorType} from '../src/sound.ts'
import {Batch} from '../src/mesh.ts'
import {Terrain} from '../src/terrain.ts'
import {porterLocal} from '../src/porter-plan.ts'
import {Walker} from '../src/physics.ts'
import {ground,phys,plan} from './world.mjs'
import {walk} from './routes.mjs'

const bytes=await readFile(new URL('../public/assets/'+stepsAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const material=new MeshBasicMaterial({side:DoubleSide}),kerbMesh=new Batch()
const steps=new ArtsSteps({add:(x,z,draw)=>draw(kerbMesh)},material);steps.adopt(scene)
const [near,far]=steps.group.children,kerb=kerbMesh.mesh(material)
const land=new Mesh(Terrain.prototype.shape.call({ground},-256,0),material)
for(const m of [near,far,kerb,land]){m.visible=true;m.updateMatrixWorld()}
const ray=new Raycaster(),down=new Vector3(0,-1,0)
const top=(mesh,x,z)=>{ray.set(new Vector3(x,9,z),down);return ray.intersectObject(mesh)[0]?.point.y??-Infinity}

test('each flight lies within 0.3 m of the spring 2026 aerial',()=>{
  const read={100:[-10.2,-7.6,-4.8],102:[-11.2,-8.5,-5.7],104:[-11.7,-9.1,-6.7],105:[-11.7,-9.3,-6.9],106:[-11.6,-9.2,-6.8],108:[-11.2,-8.8,-6.2],109:[-10.7,-8.3,-5.8],110:[-10.3,-7.9,-5.4]}
  for(const [z,row] of Object.entries(read))for(const [k,x] of row.entries())assert.ok(Math.abs(across(x-flights[k],+z))<.3,`${z} ${k} ${across(x-flights[k],+z)}`)
})
test('nine equal risers are drawn and the stones never sink into the ground',()=>{
  for(const z of [100.5,103,105,107,109.5]){
    const rises=new Set()
    for(let x=-14;x<-2;x+=.02){
      const y=stepTop(x,z)
      if(y===undefined)continue
      rises.add(Math.round((y-foot)/riser))
      // Clear of the joints at each riser, the drawn top is the tread.
      if(Math.round(x*100)%12)continue
      const t=flights.map(o=>across(x-o,z)),edge=t.some(t=>[-.75,-.25,.25,.75].some(e=>Math.abs(t-e)<.035))
      if(edge)continue
      const seen=Math.max(top(near,x,z),top(land,x,z)),remote=Math.max(top(far,x,z),top(land,x,z))
      assert.ok(Math.abs(seen-y)<.022,`near ${x.toFixed(2)} ${z} ${seen-y}`)
      assert.ok(Math.abs(remote-y)<.022,`far ${x.toFixed(2)} ${z} ${remote-y}`)
    }
    assert.deepEqual([...rises].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9])
  }
})
test('the walking height stays within half a riser and a centimetre, and joins the old ground',()=>{
  for(let z=99;z<113;z+=.37)for(let x=-15;x<0;x+=.05){
    const a=stepTop(x,z),b=stepWalk(x,z)
    if(a!==undefined&&b!==undefined&&z-99.2>0&&alLocal(x,z)[0]<-22.65)assert.ok(Math.abs(a-b)<riser/2+.01,`${x} ${z} ${a-b}`)
    if(plan.at(x,z)||plan.at(x+.05,z)||plan.at(x,z+.05))continue
    assert.ok(Math.abs(phys.height(x,z)-phys.height(x+.05,z))<.045,`${x} ${z}`)
    assert.ok(Math.abs(phys.height(x,z)-phys.height(x,z+.05))<.06,`south ${x} ${z}`)
  }
  for(const [x,z] of [[-16.9,105],[1.4,105],[-8,96],[-9,117],[5.36,107.69]])assert.equal(ground.at(x,z),ground.raw(x,z))
})
test('each kerb covers the stone ends without a ledge',()=>{
  for(const {at,a,b,top:level} of kerbs){
    for(let s=a+.1;s<b-.1;s+=.21)for(const o of [-.15,0,.15]){
      const p=at(s,o),y=level(s)
      assert.ok(Math.abs(top(kerb,...p)-y)<.004,`kerb ${p}`)
      assert.ok(top(near,...p)<y&&top(land,...p)<y,`covered ${p} ${top(near,...p)-y} ${top(land,...p)-y}`)
      const h=phys.height(...p);assert.ok(y-h<.14&&y-h>-.02,`underfoot ${p} ${y-h}`)
    }
    // Paving beyond the kerb is flush with it, and no stone shows through.
    const out=kerbs[0].a===a?-1:1
    for(let s=a+.1;s<b-.1;s+=.21)for(const o of [.24,.4,.6]){
      const p=at(s,o*out)
      assert.ok(top(near,...p)<top(land,...p),`buried ${p} ${top(near,...p)-top(land,...p)}`)
      if(o===.24)assert.ok(Math.abs(level(s)-top(land,...p))<.05,`flush ${p} ${level(s)-top(land,...p)}`)
    }
  }
})
// Highest thing drawn at a point: stone, paving or kerb.
const drawn=(x,z)=>Math.max(top(near,x,z),top(land,x,z),top(kerb,x,z))
// Ordinary free-roam input from one point to another, then standing still.
function stride(from,to,run=false){
  const p=new Walker();p.teleport(from[0],phys.height(...from),from[1],0)
  for(let i=0;i<900&&Math.hypot(to[0]-p.x,to[1]-p.z)>.02;i++){
    const last=p.y,far=Math.hypot(to[0]-p.x,to[1]-p.z)
    p.tick(1/90,{right:0,forward:1,run:run&&far>1.05,jump:false},Math.atan2(p.x-to[0],p.z-to[1]),phys)
    assert.ok(Math.abs(p.y-last)<.081,`jolt at ${p.x.toFixed(2)} ${p.z.toFixed(2)} ${p.y-last}`)
  }
  p.vx=p.vz=0
  assert.ok(Math.hypot(to[0]-p.x,to[1]-p.z)<.068&&p.grounded,`reach ${to} from ${from}`)
  return p
}
// The two reported stops, the control in the middle of the same landing, and
// the next landing west at the north kerb.
const stops=[[[-5.68,98.95],[[-5.68,98.1],[-5.68,100.4]]],[[-5.94,111.32],[[-5.5,112.3],[-6.4,109.9]]],
  [[-8.25,105],[[-8.25,103.5],[-8.25,106.5]]],[[-8.3,98.95],[[-8.3,98.1],[-8.3,100.4]]]]
test('feet rest on the landing beside each kerb, approached from either side',()=>{
  for(const [stop,ends] of stops){
    assert.ok(Math.abs(phys.height(...stop)-drawn(...stop))<.003,`standing at ${stop} ${phys.height(...stop)-drawn(...stop)}`)
    for(const from of ends){
      const p=stride(from,stop)
      assert.ok(Math.abs(p.y-drawn(p.x,p.z))<.003,`${from} to ${stop} ${p.y-drawn(p.x,p.z)}`)
      // Each shoe, 0.1 m either side of the body.
      const l=Math.hypot(stop[0]-from[0],stop[1]-from[1]),side=[(stop[1]-from[1])*.1/l,-(stop[0]-from[0])*.1/l]
      for(const k of [-1,1])assert.ok(Math.abs(p.y-drawn(p.x+k*side[0],p.z+k*side[1]))<.012,`shoe ${k} at ${stop} from ${from}`)
    }
  }
})
test('both kerb strips are walked at the drawn height, with one short ramp at each kerb face',()=>{
  const face=kerbSize.w/2
  for(const [i,{at,a,b,top:level}] of kerbs.entries()){
    const inn=i?-1:1
    let seen=0
    for(let s=a+.1;s<b-.1;s+=.1)for(let o=-.2;o<=1.0001;o+=.05){
      const p=at(s,o*inn),h=phys.height(...p),gap=h-drawn(...p),d=o-face
      // The kerb stands 24 to 241 mm over the paving inside it. The ramp may
      // leave the stone by half of that, within 0.13 m of the face. Past it
      // the limits are those of the flights and of the kerb top.
      const limit=d>.13?riser/2+.012:d<-.13?.016:.125
      assert.ok(Math.abs(gap)<limit,`${i?'south':'north'} ${p.map(v=>v.toFixed(2))} ${d.toFixed(2)} from the face: ${gap}`)
      const q=at(s,(o+.02)*inn)
      assert.ok(Math.abs(phys.height(...q)-h)<.026,`slope ${p}`)
      assert.ok(level(s)-h>-.004,`above the kerb ${p}`)
      seen++
    }
    assert.ok(seen>1500)
  }
})
test('each kerb is crossed at a walk and at a run, both ways, at every landing and flight',()=>{
  let crossed=0
  for(const [i,{at,a,b}] of kerbs.entries())for(let s=a+.4;s<b-.4;s+=.9)for(const run of [false,true]){
    const out=at(s,i?.9:-.9),inside=at(s,i?-1.3:1.3)
    if(plan.at(...out)||phys.blocked(out[0],phys.height(...out)+.17,out[1],.253,1.65))continue
    stride(out,inside,run);stride(inside,out,run);crossed++
  }
  assert.ok(crossed>=24,'crossings '+crossed)
})
test('old paint, grass and trees are clear of the steps',()=>{
  for(let x=-13;x<-2;x+=.2)for(let z=99;z<113;z+=.2)if(onArtsSteps(x,z)){
    assert.ok(!lawnAt(phys,x,z));assert.equal(floorType(ground,x,z),onArtsSteps(x,z,0)?'paving':floorType(ground,x,z))
    assert.ok(!phys.blocked(x,phys.height(x,z)+.17,z),`${x} ${z}`)
  }
  const sheet=createCanvas(1872,1296).getContext('2d');drawCommons(sheet)
  const pale=(x,z)=>{const [u,v]=porterLocal(x,z);return sheet.getImageData(Math.floor(18*(u+32)),Math.floor(18*(v-16)),1,1).data[0]>180}
  for(const x of [-8.87,-7.6,-5.1,-4.5,-1.4,-.9])assert.ok(!pale(x,100),'old band at '+x)
  for(const o of flights)assert.ok(pale(-9.5+o,98.2),'band meets flight '+o)
})
test('the three routes reach the north door and return',()=>{
  const inside=[[-19.7,2.28],[-15.3,2.28,'AL',1],[-12,2.28,'AL',1]]
  for(const line of [[[-15.83,98.47],[-12.5,100.82],[-5.91,102.37],[-2.88,101.72],[2.2,100.94],[5.36,107.69]],
    [[12.55,95.8],[2.2,100.94],[5.36,107.69]],[[-14,105],[-4,105],[2.2,100.94],[5.36,107.69]],
    [[-8,94],[-8,101],[-8.4,108],[-7.5,113.5],[0,109]]]){
    const route=[...line.map(p=>alLocal(...p)),...inside]
    walk(route,1);walk([...route].reverse(),1)
  }
})
test('one draw call near and far, within budget',()=>{
  const cost=(x,z)=>{steps.update(x,z);const m=steps.group.children.filter(m=>m.visible);return [m.length,m.reduce((t,m)=>t+m.geometry.attributes.position.count/3,0)]}
  const [a,b]=cost(-8,105),[c,d]=cost(60,105)
  console.log('triangles',b,d,'kerb',kerb.geometry.index.count/3)
  assert.equal(a,1);assert.ok(b<20000);assert.equal(c,1);assert.ok(d<1400);assert.equal(cost(500,105)[0],0)
})
