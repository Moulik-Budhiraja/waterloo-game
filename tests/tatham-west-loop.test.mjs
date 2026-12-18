import test from 'node:test'
import assert from 'node:assert/strict'
import {canopy,trunkRadius} from '../src/canopy.ts'
import {driveGround} from '../src/tatham-drive.ts'
import {lotGround} from '../src/tatham-lot.ts'
import {Walker} from '../src/physics.ts'
import {data,ground,phys,site} from './world.mjs'

const surface=(x,z)=>driveGround(x,z)??lotGround(x,z,ground)??({1:'lawn',2:'bed',3:'concrete'}[ground.surface(x,z)])
test('both west plantings have soil under the root fans and solid stems',()=>{
  for(const [x,z] of [[112.8,163.3],[109.35,156.23]]){
    const tree=data.trees.find(t=>t[0]===x&&t[1]===z)
    const {sx,sz}=canopy(tree)
    // trees.ts root tube ends .54 m from the stem with .059 m radius.
    const reach=.6*Math.max(sx,sz)
    const tipY=ground.at(x,z)-.065-.028*tree[2]/10
    assert.ok(phys.blocked(x,phys.height(x,z)+.2,z,.05,1.6))
    assert.ok(trunkRadius(tree)<reach)
    for(const r of [0,.3,reach])for(let i=0;i<64;i++){
      const a=i*Math.PI/32,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
      assert.equal(surface(u,v),'bed',String([u,v]))
      assert.ok(tipY<ground.at(u,v),'root tip above ground')
      if(x===112.8)assert.equal(ground.surface(u,v),2,String([u,v]))
    }
  }
})

test('cross sections clear both edges, from the beds into the south arc',()=>{
  // Slant cuts approximately normal to the path. Check both the shader
  // boundary and the 50 cm footstep map beyond its rounding tolerance.
  for(const [x,z,u,v,outer] of [
    [113.94,152,116.36,152.78,'bed'],[112.77,156,115.27,156.51,'bed'],
    [112.56,159,115.11,158.85,'bed'],[113.62,163.4,116.04,162.58,'bed'],
    [114.82,166.4,117.08,165.16,'lawn'],[115.65,167.6,117.81,165.95,'lawn']
  ]){
    const d=Math.hypot(u-x,v-z),at=t=>[x+t*(u-x)/d,z+t*(v-z)/d]
    assert.ok(d>2.5&&d<2.75)
    assert.equal(surface(...at(-.08)),outer)
    assert.equal(surface(...at(d+.08)),'lawn')
    for(let t=.06;t<d-.04;t+=.04)assert.equal(surface(...at(t)),'concrete',String(at(t)))
    for(const t of [-.46,.46,d-.46,d+.46])
      assert.equal(ground.surface(...at(t))===3,t>0&&t<d,String(at(t)))
  }
})

const loop=[[118,141],[116,147],[115.5,151],[114.5,154],[113.85,158],[114,160],[114.85,163],[116,165.7],[118.5,168.2],[122.5,169.1],[126.5,168.5],[130,166.4]]
const crossing=[[105,152],[110,149.5],[113,148],[115.7,147.5]]
test('walk the garden loop and the lot spur both ways past the lamp',()=>{
  const lamp=site.lamps.find(l=>l.x===107.97&&l.z===152.42)
  assert.equal(surface(lamp.x,lamp.z),'bed')
  assert.ok(phys.blocked(lamp.x,phys.height(lamp.x,lamp.z)+.2,lamp.z,.05,1.6))
  for(const route of [loop,crossing])for(const line of [route,[...route].reverse()]){
    const w=new Walker(),[x,z]=line[0]
    w.teleport(x,phys.height(x,z),z,0)
    for(const [u,v] of line.slice(1)){
      let ticks=0
      while(Math.hypot(w.x-u,w.z-v)>.12){
        assert.ok(++ticks<300,`stuck at ${w.x},${w.z}`)
        w.tick(1/60,{forward:1,right:0,jump:false,run:false},Math.atan2(w.x-u,w.z-v),phys)
        if(route===loop&&w.z>151.3&&w.x<127)assert.equal(surface(w.x,w.z),'concrete',String([w.x,w.z]))
      }
    }
  }
})
