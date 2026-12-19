import test from 'node:test'
import assert from 'node:assert/strict'
import {checkExit} from './support.mjs'

const inside={frame:7,room:'EIT-1',grounded:true,y:2.089,support:2.1235}
const sill={...inside,frame:8,room:'outside',physics:2.049232}
const paving={...sill,frame:9,y:2.040017,support:2.039673,physics:2.040017}

test('A steel threshold can support the previous height above outdoor physics',()=>{
  checkExit([inside,sill,paving])
})
test('Holding the indoor height one frame beyond the steel fails',()=>{
  assert.throws(()=>checkExit([inside,sill,{...paving,y:inside.y}]),/Grounded frame 9 above support/)
})
test('Missing the sill on the first outside frame exposes the stale height',()=>{
  assert.throws(()=>checkExit([inside,{...sill,support:2.049027},paving]),/Grounded frame 8 above support/)
})
test('Airborne frames do not count, missing geometry or a missed exit fails',()=>{
  checkExit([inside,{...sill,grounded:false,support:2.049027},paving])
  assert.throws(()=>checkExit([inside,{...sill,support:undefined}]),/Missing support/)
  assert.throws(()=>checkExit([inside,inside]),/Missing exit/)
})
