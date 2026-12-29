import test from 'node:test'
import assert from 'node:assert/strict'
import {Grid,CellSurvey,random} from '../src/geo.ts'

test('static cell queries preserve insertion order, duplicates, identity and closed edges',()=>{
  const survey=new CellSurvey(12),grid=new Grid(12)
  const first={},second={},r=random(6471),q=()=>120*r()-60
  function add(value,box,pad=0){
    survey.addBox(value,box,pad)
    grid.addBox(value,box,pad)
  }
  add(first,[-48,-12,12,36])
  add(second,[-12,-12,12,12])
  add(first,[-12,-12,12,12])
  for(let i=0;i<63;i++){
    const x=q(),z=q()
    add(i%3?first:second,[x,z,x+24*r(),z+24*r()],i%4===0?.65:0)
  }
  const cells=survey.finish()
  for(const x of [-Infinity,-72,-48,-36,-12,-1e-9,-Number.MIN_VALUE,0,Number.MIN_VALUE,12,36,72,Infinity,NaN]){
    for(let j=-24;j<=24;j++)for(const dz of [-16384,0,16384]){
      const z=(j*.5+dz)*12
      const a=cells.at(x,z),b=grid.at(x,z)
      assert.equal(a?.length,b?.length)
      for(let i=0;i<(b?.length??0);i++)assert.equal(a[i],b[i])
    }
  }
})

test('read-only rows stay independent across distant edits, sparse surveys and reuse',()=>{
  const survey=new CellSurvey(1)
  assert.equal(survey.finish().at(0,0),undefined)
  const box=[-1,1,3,4]
  survey.addBox(1,box)
  box.fill(0)
  survey.add(-0,-1,1)
  survey.add(0,-1,2)
  const a=survey.finish()
  assert.equal(a.at(0,3),a.at(0,4))
  assert.deepEqual(a.at(-1,1),[1,-0])
  assert.deepEqual(a.at(-1,2),[1,0])
  assert.deepEqual(a.at(3,4),[1])
  assert.equal(a.at(0,0),undefined)
  survey.add('east',4000000,4,.1)
  survey.add('overlap',0,16384)
  survey.add('home',1,0)
  const b=survey.finish()
  assert.deepEqual(b.at(4000000,3.99),['east'])
  assert.deepEqual(b.at(1,0),['overlap','home'])
  assert.equal(b.at(0,4),undefined)
  assert.deepEqual(a.at(0,4),[1])
})
