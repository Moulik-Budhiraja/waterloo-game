import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {matchesGlob} from 'node:path'

// Tests also live beside the code they check. A file that neither script
// reaches can break without anyone noticing.
const {scripts}=JSON.parse(readFileSync('package.json'))
const globs=['test','test:sign-faces'].map(name=>scripts[name].split(' ').map(arg=>arg.replaceAll('"','')).filter(arg=>arg.endsWith('.test.mjs')))
const runs=file=>globs.filter(list=>list.some(glob=>matchesGlob(file,glob))).length
const skip=/^(?:\..*|node_modules|dist|dist\..*)$/
function find(dir=''){
 return readdirSync(dir||'.',{withFileTypes:true}).flatMap(entry=>{
  const path=dir+entry.name
  if(entry.isDirectory())return skip.test(entry.name)?[]:find(path+'/')
  return /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(entry.name)?[path]:[]
 })
}

test('npm test and npm run test:sign-faces run every test file once',()=>{
 const files=find()
 assert(files.includes('tests/test-scripts.test.mjs')&&files.some(file=>file.startsWith('src/things/'))&&files.some(file=>file.startsWith('tools/')))
 assert.deepEqual(files.filter(file=>runs(file)!==1),[])
})
test('a test file outside the folders or under another extension is reported',()=>{
 for(const file of ['design/new.test.mjs','new.test.mjs','tests/deeper/new.test.mjs','src/things/new/new.test.ts'])assert.equal(runs(file),0,file)
 for(const file of ['tests/new.test.mjs','src/new.test.mjs','src/things/new/deeper/new.test.mjs','tools/world/findings/new/new.test.mjs'])assert.equal(runs(file),1,file)
})
