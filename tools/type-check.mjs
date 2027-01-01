// Check types with native TypeScript 7. Pass 5.9 to run the older compiler,
// which predeploy still does while the two are compared.
import {spawnSync} from 'node:child_process'
import {existsSync,rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {release} from 'node:os'
import {dirname,join} from 'node:path'

// Both packages install a command called tsc, so never rely on the PATH.
const require=createRequire(import.meta.url)
function native(){
 try{
  const file=require.resolve('typescript-native/package.json')
  createRequire(file).resolve(`@typescript/typescript-${process.platform}-${process.arch}/package.json`)
  return join(dirname(file),'bin/tsc')
 }catch(e){
  // The release job and claimed tasks borrow another checkout's node_modules,
  // which can predate this package. Some platforms have no native build.
  if(e.code!=='MODULE_NOT_FOUND')throw e
  console.error('TypeScript 7 is not installed here. Checking with 5.9; run npm ci for the faster check.')
 }
}
// The native compiler needs Windows 10. Older versions block on an error
// window, so they use 5.9 and remember the last check to speed up the next.
const old=process.platform==='win32'&&parseInt(release())<10
const tsc=process.argv[2]!=='5.9'&&!old&&native()||require.resolve('typescript/bin/tsc')
const info='.tsbuildinfo'
const incremental=old?['--incremental','--tsBuildInfoFile',info]:[]
function check(stdio){
 const {status,error}=spawnSync(process.execPath,[tsc,'--noEmit',...incremental],{stdio})
 if(error)throw error
 return status??1
}
// Some inferred types depend on the order files are checked, so a partial
// check can report errors that a full one does not. Never trust its failures.
const passed=old&&existsSync(info)&&!check('ignore')
if(!passed){
 if(old)rmSync(info,{force:true})
 process.exitCode=check('inherit')
}
