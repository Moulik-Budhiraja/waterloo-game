import test from 'node:test'
import assert from 'node:assert/strict'
import {Acoustics,floorType} from '../src/sound.ts'

test('the closest stretch of road or creek determines level and stereo position',()=>{
  const s=new Acoustics({
    streets:[{type:'road',w:10,p:[[0,-90],[0,100]]},{type:'stream',w:4,p:[[-80,40],[51,40]]}],
    areas:[]})
  const near=s.sample(-9,2,0)
  assert.ok(near.road>.14&&near.roadPan>0)
  assert.equal(near.creek,0)
  assert.ok(s.sample(-9,2,Math.PI).roadPan<0)
  assert.equal(s.sample(-80,0,1).road,0)
  assert.ok(s.sample(-80,40,0).creek>.16)
  const shop={ground:true,l:{b:{shop:'Sweet Dreams Teashop'}},patrons:[1,2,3],at(){}}
  const inside=s.sample(-9,2,0,shop)
  const library=s.sample(-9,2,0,{...shop,ground:false,l:{b:{ref:'LIB'}}})
  assert.ok(inside.hall>library.hall*4)
  assert.ok(near.road>inside.road*8)
  assert.ok(inside.road>library.road)
  assert.equal(floorType({surface(){return 1}},0,0),'grass')
  assert.equal(floorType({surface(){return 5}},0,0),'asphalt')
  assert.equal(floorType({},0,0,shop),'tile')
})
