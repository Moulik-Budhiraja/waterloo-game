import {existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import * as esbuild from 'esbuild'

// The terrain compiler shares small helpers with modules which also build
// rooms, signs and lights. Their own set-up code has no part in a tile, so
// bundle only what the worker uses, and Three without its renderer. The
// worker tests compare the result of this exact bundle with the game's.
const lean={name:'lean-worker',setup(build){
  const core=resolve('node_modules/three/build/three.core.js')
  build.onResolve({filter:/^three$/},()=>({path:core,sideEffects:false}))
  build.onResolve({filter:/^\.\.?\//},({path,resolveDir})=>{
    const file=resolve(resolveDir,path)
    if(file.startsWith(resolve('src'))&&existsSync(file))return {path:file,sideEffects:false}
  })
}}

export async function groundWorker(){
  const {outputFiles:[{contents}]}=await esbuild.build({entryPoints:['src/things/ground-surfaces/worker.ts'],plugins:[lean],
    bundle:true,minify:true,write:false,target:['es2022','safari16'],format:'esm',legalComments:'none',logLevel:'warning'})
  // The whole digest: the server lets a browser keep a file for good when its name holds it.
  const stamp=createHash('sha256').update(contents).digest('hex')
  return {contents,name:`/assets/things/ground-surfaces/worker-${stamp}.js`}
}
