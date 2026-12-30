import {fileURLToPath} from 'node:url'
import {pack as stream} from '../../../things/world-streaming/pack.mjs'
import {pack as navigation} from '../../../things/navigation/pack.mjs'
import {pack as sound} from '../../../things/sound-asset-pipeline/pack.mjs'
import {copyFileSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve,dirname,extname} from 'node:path'
import {build} from 'esbuild'

// Supply the same streamed pages, sound manifest and lighting worker as tools/build.mjs.
export async function prepare(root){
  copyFileSync('REFERENCES.md',join(root,'assets/sources.txt'))
  stream(root)
  navigation(root)
  await lightWorker(root)
  sound(root,true)
}

export async function lightWorker(root){
  const result=await build({absWorkingDir:'/',entryPoints:['./src/things/ambient-light-and-occlusion/worker.ts'],
    bundle:true,minify:true,write:false,target:['es2022','safari16'],format:'esm',plugins:[{
      name:'worker-source',
      setup(b){
        b.onResolve({filter:/^[^.]/},({path})=>({path:fileURLToPath(import.meta.resolve(path)),namespace:"worker"}))
        b.onResolve({filter:/^\./},({path,importer})=>({
          path:resolve(importer?dirname(importer):process.cwd(),path),namespace:'worker'
        }))
        b.onLoad({filter:/.*/,namespace:'worker'},({path})=>({contents:readFileSync(path),loader:extname(path).slice(1)}))
      }
    }]})
  const dest=join(root,'assets/things/ambient-light-and-occlusion')
  mkdirSync(dest,{recursive:true})
  writeFileSync(join(dest,'worker.js'),result.outputFiles[0].contents)
}
