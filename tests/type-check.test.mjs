import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {cpSync,mkdirSync,mkdtempSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const require=createRequire(import.meta.url)
function native(){
 try{
  createRequire(require.resolve('typescript-native/package.json')).resolve(`@typescript/typescript-${process.platform}-${process.arch}/package.json`)
  return true
 }catch{return false}
}

test('both compilers reject a type error and a stale install falls back to 5.9',t=>{
 const root=realpathSync(mkdtempSync(join(tmpdir(),'type-check-')))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 writeFileSync(join(root,'tsconfig.json'),'{"compilerOptions":{"strict":true,"types":[]},"files":["a.ts"]}')
 const run=(script,...args)=>{
  const {status,stdout,stderr}=spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8'})
  return {status,stdout,stderr}
 }
 const script=join(process.cwd(),'tools/type-check.mjs')
 // A checkout installed before TypeScript 7 was added has only 5.9.
 const stale=join(root,'stale')
 mkdirSync(join(stale,'node_modules'),{recursive:true})
 symlinkSync(realpathSync('node_modules/typescript'),join(stale,'node_modules/typescript'),'junction')
 cpSync(script,join(stale,'type-check.mjs'))
 const checks=[[script],[script,'5.9'],[join(stale,'type-check.mjs')]]
 writeFileSync(join(root,'a.ts'),"export const n:number='text'\n")
 for(const args of checks){
  const {status,stdout}=run(...args)
  assert.notEqual(status,0)
  assert.match(stdout,/TS2322/)
 }
 writeFileSync(join(root,'a.ts'),'export const n:number=1\n')
 for(const args of checks)assert.equal(run(...args).status,0)
 assert.match(run(...checks[2]).stderr,/TypeScript 7 is not installed/)
 // Releases run these tests with borrowed packages, which can lack TypeScript 7 too.
 assert.match(run(script).stderr,native()?/^$/:/TypeScript 7 is not installed/)
})
