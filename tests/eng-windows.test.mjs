import test from 'node:test'
import assert from 'node:assert/strict'
import {facadeOpenings,backpans} from '../src/eng-windows.ts'

const edge={a:[0,0],b:[10,0],length:10}
function spans(actual,expected){
  assert.equal(actual.length,expected.length)
  for(const [i,row] of actual.entries()){
    assert.equal(row.length,2)
    for(const j of [0,1])assert.ok(Math.abs(row[j]-expected[i][j])<1e-12)
  }
}

test('overlapping wall bands and angled piers leave the same gaps in either direction',()=>{
  const sheet=[[100,-25,200,25,180,-30,250,30,780,-20,880,20],[],[400,-100,600,100,100,120,0,120,0,400]]
  const before=structuredClone(sheet),left=5-Math.SQRT1_2,right=5+Math.SQRT1_2
  const first=facadeOpenings(sheet,edge,0)
  spans(first,[[0,1],[2.5,left],[right,7.8],[8.8,10]])
  spans(facadeOpenings(sheet,{a:edge.b,b:edge.a},0),[[0,1.2],[2.2,left],[right,7.5],[9,10]])
  first[0][1]=9
  first.pop()
  spans(facadeOpenings(sheet,edge,0,1),[[2.5,left],[right,7.8],[8.8,10]])
  spans(facadeOpenings(sheet,edge,0),[[0,1],[2.5,left],[right,7.8],[8.8,10]])
  assert.deepEqual(sheet,before)
})

test('window lines on a wall boundary or without supporting wall bands give no openings',()=>{
  const sheet=[[100,-25,200,25],[]]
  for(const inset of [-.25,.25,.3])assert.deepEqual(facadeOpenings(sheet,edge,inset),[])
  assert.deepEqual(facadeOpenings(sheet,edge,.249),[[0,1],[2,10]])
  assert.deepEqual(facadeOpenings(undefined,edge),[])
  assert.deepEqual(facadeOpenings([[],[]],edge),[])
})

test('backpans retain sheet order and respond to changed depth and edited walls',()=>{
  const sheet=[[100,-64,400,4,120,-8,370,0,700,-55,1000,-45,400,-250,800,-210],[],
    [500,-31,750,-32,36,980,-31,820,-30,40]]
  const before=structuredClone(sheet),first=backpans(sheet,edge,.2)
  spans(first,[[1,4],[7,10],[5,7.5],[8.2,9.8]])
  first[0][0]=42
  spans(backpans(sheet,edge,.2,.2),[[1,4],[5,7.5],[8.2,9.8]])
  assert.deepEqual(sheet,before)
  sheet[0][0]=130
  spans(backpans(sheet,edge,.2),[[1.3,4],[7,10],[5,7.5],[8.2,9.8]])
  assert.deepEqual(backpans(undefined,edge,.2),[])
})
