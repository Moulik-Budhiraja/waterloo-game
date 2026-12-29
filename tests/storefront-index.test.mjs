import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,MeshPhongMaterial} from 'three'
import {build} from '../src/things/storefront-kit/bind.ts'

test('indexed shop hardware keeps both windings and four independent hinges',async t=>{
  const glass=new MeshPhongMaterial(),fetch=globalThis.fetch
  t.after(()=>{globalThis.fetch=fetch;glass.dispose()})
  globalThis.fetch=async path=>new Response(readFileSync('public'+path))
  for(const inward of [false,true]){
    const host={family:'box',depth:3,key:'bay',inward,floor:1,at:[0,0,0],yaw:0}
    const bay=await build(host,glass,new AbortController().signal)
    t.after(()=>bay.release())
    const banks=[0,1].map(i=>bay.group.getObjectByName('bank'+i).children)
    for(const meshes of banks){
      const {index,attributes:{position,normal,color}}=meshes.find(o=>o.material!==glass).geometry
      assert.ok(index&&position.count<index.count)
      const half=index.count/2
      for(let i=0;i<half;i++){
        // A mirror changes handedness once, whether or not the doors swing inward.
        const left=index.getX(i),right=index.getX(half+i+[1,-1,0][i%3])
        for(const a of [position,normal]){
          assert.ok(a.getX(left)===-a.getX(right))
          assert.ok(a.getY(left)===a.getY(right)&&a.getZ(left)===a.getZ(right))
        }
        for(let k=0;k<3;k++)assert.equal(color.getComponent(left,k),color.getComponent(right,k))
      }
    }
    const snapshots=new Map(banks.flat().map(o=>[o,o.geometry.attributes.position.array.slice()]))
    for(let bank=0;bank<2;bank++)for(const hand of [1,-1]){
      bay.pose(bank,hand,new Matrix4().makeTranslation(0,0,.5))
      for(const [i,meshes] of banks.entries())for(const o of meshes){
        const was=snapshots.get(o),now=o.geometry.attributes.position.array
        for(let j=2;j<now.length;j+=3){
          const side=j<now.length/2?1:-1
          assert.equal(now[j],bank===i&&hand===side?Math.fround(was[j]+.5):was[j])
        }
      }
      bay.pose(bank,hand,new Matrix4())
    }
  }
})
