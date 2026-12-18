import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Terrain} from '../src/terrain.ts'
import {couttsTread,onCouttsSteps,flights,landings,head,toe,middle,half,cheek,railings,railEnds,railHeight,riser,high,low,stepsAsset} from '../src/coutts-steps.ts'
import {couttsWorld} from '../src/coutts-plan.ts'
import {data,ground,phys,plan,site} from './world.mjs'

const raw=await readFile(new URL('../public/assets/'+stepsAsset,import.meta.url))
const asset=await new GLTFLoader().parseAsync(new Uint8Array(raw).buffer,'')
const steps=site.couttsSteps
steps.adopt(asset.scene)
steps.group.updateMatrixWorld(true)
const double=new MeshBasicMaterial({side:DoubleSide})
const part=name=>{const m=steps.group.getObjectByName('Coutts '+name);m.visible=true;m.material=double;return m}
const ray=new Raycaster(),down=new Vector3(0,-1,0)
const cast=(mesh,u,v)=>{const [x,z]=couttsWorld(u,v);ray.set(new Vector3(x,9,z),down);return ray.intersectObject(mesh)[0]?.point.y}
const tile=new Mesh(new Terrain(data,ground,{}).shape(0,-256),double)
{
  // Only the facets around the stair, to keep the rays quick
  const p=tile.geometry.attributes.position,all=tile.geometry.index.array,close=[]
  for(let i=0;i<all.length;i+=3)if(p.getX(all[i])>102&&p.getX(all[i])<124&&p.getZ(all[i])>-20&&p.getZ(all[i])<4)close.push(all[i],all[i+1],all[i+2])
  tile.geometry.setIndex(close)
}
tile.updateMatrixWorld(true)

test('feet meet the concrete on every tread and landing, near and far',()=>{
  for(const name of ['stair','stair far']){
    const mesh=part(name)
    for(const v of [23,24.2,25.6,26.77]){
      let n=0
      flights.forEach(([a,b,count],i)=>{
        const p=(b-a)/(count-1)
        for(let k=1;k<count;k++){
          const u=a+p*(k-.5),y=cast(mesh,u,v),walk=phys.height(...couttsWorld(u,v))
          assert.ok(Math.abs(y-(landings[i]-riser*k))<.001,name+' tread '+k);assert.ok(Math.abs(y-walk)<.005);n++
        }
        const end=flights[i+1]?.[0]??toe
        for(const u of [b+.2,(b+end)/2,end-.2])if(u>b+.16&&u<end){
          const y=cast(mesh,u,v)
          assert.ok(Math.abs(y-phys.height(...couttsWorld(u,v)))<.03,'landing '+i+' at '+u)
        }
      })
      assert.equal(n,17)
    }
  }
  assert.equal(+(high-low).toFixed(3),3.35)
})
test('the old slope never shows through the concrete',()=>{
  const mesh=part('stair')
  for(let u=head+.02;u<toe-.01;u+=.067)for(let v=middle-half-cheek+.01;v<middle+half+cheek;v+=.083){
    const y=cast(mesh,u,v),soil=cast(tile,u,v)
    assert.ok(y>soil+.002,`ground ${soil} over ${y} at ${u.toFixed(2)},${v.toFixed(2)}`)
  }
  // Both ends meet the paving and no side stands proud by more than a step.
  for(let v=22;v<27.4;v+=.3){
    assert.ok(Math.abs(cast(tile,head-.04,v)-high)<.02)
    assert.ok(Math.abs(cast(tile,toe+.06,v)-low)<.02)
  }
  for(let u=head+.05;u<toe;u+=.1)for(const s of [-1,1]){
    const v=middle+s*(half+cheek)
    const gap=cast(mesh,u,v-s*.02)-cast(tile,u,v+s*.04)
    assert.ok(gap>0&&gap<.31,`side ${gap} at ${u}`)
  }
})
test('the ground away from the stair keeps its surveyed level',()=>{
  // The lawn side is regraded as far as the bank behind the block tiers, which ends at v 31.22.
  for(const [u,v] of [[-8.1,24],[-5,18.9],[9.1,25],[0,31.3],[0,19.4]]){
    const p=couttsWorld(u,v)
    assert.equal(plan.terrain.at(...p),plan.terrain.raw(...p))
  }
  assert.ok(onCouttsSteps(...couttsWorld(0,27.4))&&!onCouttsSteps(...couttsWorld(0,28)))
})
test('both lanes are clear both ways and a rail stops you crossing',()=>{
  const go=(a,b)=>{
    let [x,z]=couttsWorld(...a);const end=couttsWorld(...b)
    let y=phys.height(x,z),rise=0
    const n=Math.ceil(Math.hypot(end[0]-x,end[1]-z)/.04),dx=(end[0]-x)/n,dz=(end[1]-z)/n
    for(let i=0;i<n;i++){
      phys.walkY=y;[x,z]=phys.move(x,z,y,dx,dz)
      const h=phys.height(x,z);rise=Math.max(rise,Math.abs(h-y));y=h
    }
    return {miss:Math.hypot(x-end[0],z-end[1]),rise}
  }
  for(const v of [22.75,24.2,26.77])for(const [a,b] of [[-8,9],[9,-8]]){
    const r=go([a,v],[b,v])
    assert.ok(r.miss<.001,'stopped at v '+v);assert.ok(r.rise<.07,'jump of '+r.rise)
  }
  for(let u=railEnds[0]+.1;u<railEnds[1];u+=.31){
    assert.ok(go([u,25.5],[u,27]).miss>.5,'crossed at '+u)
    assert.ok(go([u,27],[u,25.5]).miss>.5,'crossed back at '+u)
  }
  // Round either end
  assert.ok(go([-5.6,24.5],[-5.6,27]).miss<.001);assert.ok(go([4.4,27],[4.4,24.5]).miss<.001)
})
test('the rail is level over each landing and its posts stand on concrete',()=>{
  const stair=part('stair')
  for(const name of ['rail','rail far']){
    const rail=part(name)
    for(const v of railings){
      for(const [i,a,b] of [[0,railEnds[0]+.03,-4.65],[1,-2.5,-1.4],[2,.8,1.9]])for(const u of [a,(a+b)/2,b])
        assert.ok(Math.abs(cast(rail,u,v)-landings[i]-railHeight)<.002,name+' landing '+i+' '+cast(rail,u,v))
      for(const u of [-4.92,-2.66,-1.53,.65,1.79,3.71])assert.ok(Math.abs(cast(stair,u,v)-phys.height(...couttsWorld(u,v)))<.03)
    }
  }
})
test('each view draws one stair and one rail',()=>{
  const [x,z]=couttsWorld(0,24)
  for(const [d,expected] of [[0,['Coutts stair','Coutts rail']],[80,['Coutts stair far','Coutts rail far']],[400,[]]]){
    steps.update(x+d,z)
    assert.deepEqual(steps.group.children.filter(c=>c.visible).map(c=>c.name),expected)
  }
})
