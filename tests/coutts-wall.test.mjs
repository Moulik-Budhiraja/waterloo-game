import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Terrain} from '../src/terrain.ts'
import * as stair from '../src/coutts-steps.ts'
import {couttsWorld,couttsLocal} from '../src/coutts-plan.ts'
import {data,ground,phys,plan,site} from './world.mjs'

const {flights,landings,middle,half,cheek,riser,head,toe,stepsAsset}=stair
// The planters, as surveyed in tools/world/findings/sector-1_0-model/README.md
const ends=[-6,-2.85,.67,3.83],face=27.5,back=30,body=.3
const outer=middle+half+cheek
const steps=site.couttsSteps
steps.adopt((await new GLTFLoader().parseAsync(new Uint8Array(await readFile(new URL('../public/assets/'+stepsAsset,import.meta.url))).buffer,'')).scene)
steps.group.updateMatrixWorld(true)
const double=new MeshBasicMaterial({side:DoubleSide})
const part=name=>{const m=steps.group.getObjectByName('Coutts '+name);m.visible=true;m.material=double;return m}
const ray=new Raycaster()
const cast=(mesh,from,to)=>{
  const [x,z]=couttsWorld(from[0],from[2]),[X,Z]=couttsWorld(to[0],to[2])
  const a=new Vector3(x,from[1],z),d=new Vector3(X,to[1],Z).sub(a)
  ray.set(a,d.clone().normalize());ray.far=d.length()
  const hit=ray.intersectObject(mesh)[0]
  return hit&&{y:hit.point.y,uv:couttsLocal(hit.point.x,hit.point.z)}
}
const drop=(mesh,u,v)=>cast(mesh,[u,9,v],[u,-3,v])?.y
// Free-roam steps of 10 mm. Reports the largest change of walking height in
// one update and how far the centre of the body got either way across the stair.
function walk(a,b){
  let [x,z]=couttsWorld(...a);const end=couttsWorld(...b)
  let y=phys.height(x,z),jump=0,most=-Infinity,least=Infinity
  const n=Math.ceil(Math.hypot(end[0]-x,end[1]-z)/.01),dx=(end[0]-x)/n,dz=(end[1]-z)/n
  for(let i=0;i<n;i++){
    phys.walkY=y;[x,z]=phys.move(x,z,y,dx,dz)
    const h=phys.height(x,z),v=couttsLocal(x,z)[1]
    jump=Math.max(jump,Math.abs(h-y));y=h;most=Math.max(most,v);least=Math.min(least,v)
  }
  return {miss:Math.hypot(x-end[0],z-end[1]),jump,most,least}
}
const centres=flights.flatMap(([a,b,n])=>Array.from({length:n-1},(_,j)=>a+(b-a)*(j+.5)/(n-1)))

test('nobody crosses the lawn edge at the foot of any flight',()=>{
  // The reviewer's walk, then the same line 5 mm above each last nosing
  const lines=[couttsLocal(115.475,-6.485)[0],...flights.map(([,b])=>b-.005)]
  assert.ok(Math.abs(lines[0]-lines[2])<.01)
  for(const u of lines){
    const out=walk([u,26.8],[u,30.8]),home=walk([u,30.8],[u,26.8])
    assert.ok(out.jump<.07,`dropped ${out.jump} leaving at ${u}`);assert.ok(home.jump<.07,`climbed ${home.jump} returning at ${u}`)
    assert.ok(out.miss>3&&out.most<middle+half+.001,`reached v ${out.most} at ${u}`)
    assert.ok(home.miss>3&&home.least>back+body-.001,`came back to v ${home.least} at ${u}`)
  }
})
test('feet stay off the raised cheek at all 17 tread centres',()=>{
  assert.equal(centres.length,17)
  for(const u of centres){
    // The cheek joins the nosings, 90 mm over the walking line of a tread centre.
    const i=flights.findIndex(([a,b])=>u>a&&u<b),k=Math.round((u-flights[i][0])/((flights[i][1]-flights[i][0])/(flights[i][2]-1))+.5)
    const top=drop(part('stair'),u,outer-.14)
    assert.ok(Math.abs(top-(landings[i]+.006-riser*(k-.5)))<.002)
    assert.ok(Math.abs(top-phys.height(...couttsWorld(u,outer-.14))-.09)<.002)
    const r=walk([u,26.8],[u,outer-.14])
    assert.ok(r.most<middle+half+.001&&r.jump<.07,`stood on the cheek at ${u}, v ${r.most}`)
  }
})
test('the block face stands where the walker stops, from court to court',()=>{
  const near=part('stair'),far=part('stair far')
  for(let u=ends[0]+.07;u<ends[3];u+=.163){
    const i=ends.findIndex((e,k)=>k&&u<e)-1,top=landings[i]+(stair.proud??NaN)
    for(const mesh of [near,far]){
      // Looking at the wall from the lane, just under the cap, and down on the cap
      const hit=cast(mesh,[u,top-.1,outer+.006],[u,top-.1,28])
      assert.ok(hit&&Math.abs(hit.uv[1]-face)<.012,`no face at ${u.toFixed(2)}`)
      assert.ok(Math.abs(drop(mesh,u,face+.1)-top)<.002,`cap at ${u.toFixed(2)}`)
    }
    const lane=phys.height(...couttsWorld(u,27.15))
    assert.ok(top>lane+.05,`cap ${top} under feet ${lane} at ${u.toFixed(2)}`)
    const r=walk([u,26.8],[u,28.4])
    assert.ok(Math.abs(r.most+body-face)<.005,`stopped at v ${r.most} for ${u.toFixed(2)}`)
    assert.ok(walk([u,31],[u,28.4]).least>back+body-.005,`entered from the lawn at ${u.toFixed(2)}`)
  }
  // Nothing invisible stands past either end.
  for(const u of [ends[0]-.4,ends[3]+.4]){
    for(const [a,b] of [[26.8,31],[31,26.8]]){const r=walk([u,a],[u,b]);assert.ok(r.miss<.001&&r.jump<.07,`end ${u} ${r.miss} ${r.jump}`)}
    assert.equal(cast(near,[u,landings[u<0?0:3]+.1,26.9],[u,landings[u<0?0:3]+.1,31]),undefined)
  }
  // Each tier ends in a face across the slope, and the drain sits at the foot of the lowest.
  for(const [i,u] of [[0,ends[1]],[1,ends[2]],[2,ends[3]]]){
    const hit=cast(near,[u+1,landings[i+1]+.5,28.7],[u-1,landings[i+1]+.5,28.7])
    assert.ok(hit&&Math.abs(hit.uv[0]-u)<.012,'end of tier '+i)
    const r=walk([u+1,28.7],[u-1,28.7])
    if(i===2)assert.ok(Math.abs(r.least-.3-u)<.005||r.miss>1)
  }
  const drain=cast(near,[ends[3]+1,landings[3]+.14,face+.3],[ends[3]-1,landings[3]+.14,face+.3])
  assert.ok(drain&&Math.abs(drain.uv[0]-ends[3])<.006)
})
test('the narrow lane, both rails and the entrance stay open',()=>{
  for(const v of [26.77,27.15,26.56])for(const [a,b] of [[-8,9],[9,-8]]){
    const r=walk([a,v],[b,v])
    assert.ok(r.miss<.001,`lane ${v} stopped ${r.miss} short`);assert.ok(r.jump<.03,`lane ${v} jumped ${r.jump}`)
  }
  // The rail still stops you 0.33 m short from the lane and from the middle.
  assert.ok(Math.abs(walk([.465,26.8],[.465,25.5]).least-26.53)<.01)
  assert.ok(Math.abs(walk([.465,25.5],[.465,26.8]).most-25.87)<.01)
  // Through the upper vestibule and along the reviewer's route past the foot
  for(const [a,b] of [[[101.554,-7.646],[104.62,-9.161]],[[104.62,-9.161],[101.554,-7.646]],[[121.02,-11.62],[125.7,-12.27]],[[125.7,-12.27],[121.02,-11.62]]]){
    const r=walk(couttsLocal(...a),couttsLocal(...b))
    assert.ok(r.miss<.001&&r.jump<.07,`route from ${a} ${r.miss} ${r.jump}`)
  }
})
test('lawn and paving stay under the caps and untouched beyond the bank',()=>{
  const tile=new Mesh(new Terrain(data,ground,{}).shape(0,-256),double)
  const p=tile.geometry.attributes.position,all=tile.geometry.index.array,close=[]
  for(let i=0;i<all.length;i+=3)if(p.getX(all[i])>102&&p.getX(all[i])<126&&p.getZ(all[i])>-20&&p.getZ(all[i])<6)close.push(all[i],all[i+1],all[i+2])
  tile.geometry.setIndex(close);tile.updateMatrixWorld(true)
  const near=part('stair')
  for(let u=ends[0]+.03;u<ends[3];u+=.11)for(let v=face+.03;v<back;v+=.13){
    const y=drop(near,u,v),soil=drop(tile,u,v)
    assert.ok(y>soil+.03,`ground ${soil} over ${y} at ${u.toFixed(2)},${v.toFixed(2)}`)
  }
  // The lawn meets the far face below the cap and above the foot of the block.
  for(let u=ends[0]+.05;u<ends[3];u+=.1){
    const i=ends.findIndex((e,k)=>k&&u<e)-1,soil=drop(tile,u,back+.06),top=landings[i]+(stair.proud??NaN)
    assert.ok(soil<top-.05&&soil>landings[i+1]-.2,`lawn ${soil} against ${top} at ${u.toFixed(2)}`)
  }
  for(const [u,v] of [[0,31.3],[-8.1,29],[9.1,29],[-4,31.25]]){
    const q=couttsWorld(u,v)
    assert.equal(plan.terrain.at(...q),plan.terrain.raw(...q))
  }
  assert.ok(stair.onCouttsWall?.(...couttsWorld(0,29.5))&&!stair.onCouttsWall(...couttsWorld(0,30.4))&&!stair.onCouttsWall(...couttsWorld(4.3,28)))
})
