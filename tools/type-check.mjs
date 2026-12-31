// Check types with native TypeScript 7. Pass 5.9 to run the older compiler,
// which predeploy still does while the two are compared.
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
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
const tsc=process.argv[2]!=='5.9'&&native()||require.resolve('typescript/bin/tsc')
const {status,error}=spawnSync(process.execPath,[tsc,'--noEmit'],{stdio:'inherit'})
if(error)throw error
process.exitCode=status??1
