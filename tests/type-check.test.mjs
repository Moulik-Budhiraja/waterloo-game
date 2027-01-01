import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {release,tmpdir} from 'node:os'
import {dirname,join} from 'node:path'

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
 // A repeat check with saved build info must report the error again.
 for(const args of checks){
  const {status,stdout}=run(...args)
  assert.notEqual(status,0)
  assert.match(stdout,/TS2322/)
 }
 writeFileSync(join(root,'a.ts'),'export const n:number=1\n')
 for(const args of checks)assert.equal(run(...args).status,0)
 const old=process.platform==='win32'&&parseInt(release())<10
 assert.match(run(...checks[2]).stderr,old?/^$/:/TypeScript 7 is not installed/)
 assert.equal(run(script).stderr,'')
})

test('only Windows before 10 avoids the native compiler and keeps build info',t=>{
 const root=realpathSync(mkdtempSync(join(tmpdir(),'type-check-')))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 // Stand-ins print their arguments, so no real compiler starts.
 const add=(name,path,text)=>{
  const file=join(root,'node_modules',name,path)
  mkdirSync(dirname(file),{recursive:true})
  writeFileSync(file,text)
 }
 for(const name of ['typescript','typescript-native']){
  add(name,'package.json','{}')
  add(name,'bin/tsc',`if(require('node:fs').existsSync('.tsbuildinfo'))process.exit(1)
console.log('${name}',...process.argv.slice(2))`)
 }
 for(const platform of ['win32','linux','darwin'])add(`@typescript/typescript-${platform}-${process.arch}`,'package.json','{}')
 cpSync('tools/type-check.mjs',join(root,'type-check.mjs'))
 const run=(platform,version,...args)=>{
  writeFileSync(join(root,'system.cjs'),`Object.defineProperty(process,'platform',{value:'${platform}'})
require('node:os').release=()=>'${version}'
require('node:module').syncBuiltinESMExports()`)
  const {status,stdout,stderr}=spawnSync(process.execPath,['--require',join(root,'system.cjs'),join(root,'type-check.mjs'),...args],{cwd:root,encoding:'utf8'})
  assert.equal(status,0,stderr)
  return stdout.trim()
 }
 for(const version of ['6.1.7601','6.3.9600'])for(const args of [[],['5.9']]){
  // A failure with saved build info is checked again without it.
  writeFileSync(join(root,'.tsbuildinfo'),'{}')
  assert.equal(run('win32',version,...args),'typescript --noEmit --incremental --tsBuildInfoFile .tsbuildinfo')
 }
 for(const [platform,version] of [['win32','10.0.19045'],['linux','6.8.0'],['darwin','9.0.0']]){
  assert.equal(run(platform,version),'typescript-native --noEmit')
  assert.equal(run(platform,version,'5.9'),'typescript --noEmit')
 }
})
