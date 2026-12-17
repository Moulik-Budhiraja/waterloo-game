import test from 'node:test'
import assert from 'node:assert/strict'
import {views} from '../tools/world/views.mjs'

test('one run can capture multiple poses and rejects incomplete or impossible camera inputs',()=>{
 const pose=['66','68','.652','.15']
 const phone=views(['output','--phone',...pose,'-1','0','-3.1','-.28'])
 assert.deepEqual(phone.list,[{phone:true,pose:[66,68,.652,.15]},{phone:true,pose:[-1,0,-3.1,-.28]}])
 assert.equal(views(['output',...pose]).list[0].phone,false)
 for(const args of [[],['--phone'],['x','0','1','0'],['1','2','3'],['1','2','3','2'],[...pose,'1']]){
  assert.throws(()=>views(['output',...args]),/OUTPUT/)
 }
})
