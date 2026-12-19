import test from 'node:test'
import fs from 'node:fs'
import {surveyReads,lifetime} from './live.mjs'
import {decisions} from './decisions.mjs'
test('field decisions and thresholds',()=>{decisions()})
test('shared reads and rollback',async()=>{
 const root=fs.mkdtempSync('../lifetime-')
 try{await lifetime(root)}finally{fs.rmSync(root,{recursive:true,force:true})}
})
test('published placements and staged survey',async()=>{await surveyReads()})
