import {AsyncLocalStorage} from 'node:async_hooks'

// Keep harness recordings, replays and instrumented passes on the same staged bytes.
const stagedViews=new AsyncLocalStorage()
export function withStagedViews(root,fn){
  return stagedViews.run(realpathSync(root),fn)
}

import * as esbuild from 'esbuild'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {renameSync,lstatSync,realpathSync,mkdtempSync,rmSync,mkdirSync,cpSync,copyFileSync,writeFileSync, readFileSync, readdirSync, statSync, existsSync} from 'node:fs'
import {copyFile,mkdir,readdir} from 'node:fs/promises'
import {join,sep} from 'node:path'
import {brotliCompressSync,constants,gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'

// A view owns its entire build. Clones retain source mtimes, so never reuse
// sidecars from an earlier capture. Captures run over loopback, where gzip and
// Brotli cost far more to make than they save. Set compressed when the check
// reads encoded sizes or compares transfers with a release. Build before
// taking a browser slot, so checks queue only for the browser itself.
export async function withViewBuild(parent,capture,{compressed=false,slot=true,clone=process.platform==='darwin'?clonePublic:null}={}){
  if(stagedViews.getStore())return capture(stagedViews.getStore())
  const assets=realpathSync('public')
  const destination=realpathSync(parent)
  if(destination===assets||destination.startsWith(assets+sep))throw Error('View output must be outside public')
  const hold=slot?(await import('./browser-slots.mjs')).withBrowserSlot:run=>run()
  const temp=mkdtempSync(join(parent,'.view-'))
  const out=join(temp,'dist')
  let cache
  try{
    cache=await stageCache()
    await copyPublic(out,clone)
    // The copy must hold the same bytes the cache has just hashed.
    await build(out,{view:true,compressed,cache:cache?.unchanged()?cache:undefined})
    cache?.commit()
    cache?.close()
    return await hold(()=>capture(out))
  }finally{
    cache?.close()
    rmSync(temp,{recursive:true,force:true})
  }
}

// Only views reuse stages. The key describes one whole checkout, so skip the
// cache when this file is bundling a different project.
async function stageCache(){
  const own=existsSync('tools/build.mjs')&&realpathSync('tools/build.mjs')===realpathSync(fileURLToPath(import.meta.url))
  if(!own||!existsSync('tools/build-cache.mjs'))return
  const {enabled,openCache}=await import('./build-cache.mjs')
  if(enabled())try{return await openCache()}
  catch(error){console.error('Building without the stage cache: '+error.message)}
}

async function copyPublic(out,clone){
  if(clone){
    try{
      clone(out)
      return
    }catch{
      // Discard any partial clone before falling back to ordinary copies.
      rmSync(out,{recursive:true,force:true})
    }
  }
  await copyTree('public',out)
}

// Node's default thread pool runs four file operations at once.
export async function copyTree(from,to,workers=4){
  const files=[]
  async function folder(path){
    await mkdir(join(to,path),{recursive:true})
    for(const entry of await readdir(join(from,path),{withFileTypes:true})){
      const name=join(path,entry.name)
      if(entry.isDirectory())await folder(name)
      else if(entry.isFile())files.push(name)
      else cpSync(join(from,name),join(to,name),{recursive:true})
    }
  }
  await folder('')
  let next=0,failed=false
  async function work(){
    while(!failed&&next<files.length){
      const name=files[next++]
      try{await copyFile(join(from,name),join(to,name))}
      catch(error){failed=true;throw error}
    }
  }
  // Let every copy settle before a caller removes the folder.
  const results=await Promise.allSettled(Array.from({length:workers},work))
  const failure=results.find(r=>r.status==='rejected')
  if(failure)throw failure.reason
}

function clonePublic(out){
  execFileSync('/bin/cp',['-cRp','public',out],{stdio:'pipe'})
}

// Loading a texture or a buffer must not advance the simulation's random
// stream. Use the platform UUID generator when available. Three keeps its
// own implementation for contexts without the native API.
export function resourceIds(){
  return {name:'resource-ids',setup(build){
    build.onLoad({filter:/three\/build\/three\.core\.js$/},({path})=>{
      const source=readFileSync(path,'utf8')
      const declaration='function generateUUID() {'
      if(!source.includes(declaration))throw Error('Check the Three.js resource identity adapter')
      return {contents:source.replace(declaration,declaration+'\n if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()\n'),loader:'js'}
    })
  }}
}

// The server prefers a sidecar over the file it sits beside, whatever its age.
function dropSidecars(dir){
  const entries=readdirSync(dir,{withFileTypes:true}),names=new Set(entries.map(e=>e.name))
  for(const entry of entries){
    if(entry.isDirectory())dropSidecars(join(dir,entry.name))
    else if(/\.(gz|br)$/.test(entry.name)&&names.has(entry.name.slice(0,-3)))rmSync(join(dir,entry.name))
  }
}

const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const version=bytes=>digest(bytes).slice(0,12)
// Versions by folder for src/asset-versions.ts, one per file so that a deploy only
// replaces what it changed. A name that already holds its digest needs none, the page
// stamps its own bundle, and recordings are always revalidated.
function assetVersions(out){
  const folders={}
  for(const name of readdirSync(out,{recursive:true}).map(f=>'/'+f.replaceAll(sep,'/')).sort()){
    if(!/\.(js|json|bin|glb|svg|png|webp|jpg|woff2)$/.test(name)||name==='/main.js')continue
    const cut=name.lastIndexOf('/')+1,hash=digest(readFileSync(out+name))
    if(!name.includes(hash))(folders[name.slice(0,cut)]??={})[name.slice(cut)]=hash.slice(0,12)
  }
  return folders
}

async function build(out,{view=false,compressed=true,cache}={}){
  if(!view)await copyPublic(out,process.platform==='darwin'?clonePublic:null)
  const {applies,stages}=await import('./build-stages.mjs'),scratch=join(out,'..')
  async function stage(name){
    if(cache)await cache.run(name,{out,scratch})
    else if(applies(stages[name]))await stages[name].run({out,scratch})
  }
  await stage('text')
  await stage('campus')
  mkdirSync(out+'/assets',{recursive:true})
  copyFileSync('node_modules/three/examples/fonts/LICENSE',out+'/assets/helvetiker-license.txt')
  copyFileSync('REFERENCES.md',out+'/assets/sources.txt')
  copyFileSync('node_modules/three/LICENSE',out+'/assets/three-license.txt')
  for (const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
    copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',out+'/assets/'+face+'-'+wt+'.woff2')
    copyFileSync('node_modules/@fontsource/'+face+'/LICENSE',out+'/assets/'+face+'-license.txt')
  }
  // Keep the bare view fixture's sources verbatim. A real game must have the packer.
  if(existsSync('src/things')||existsSync(out+'/assets/sound')||existsSync(out+'/assets/things/sound-asset-pipeline'))
    (await import('./things/sound-asset-pipeline/pack.mjs')).pack(out,view)
  const plugins=existsSync('src/things/feature-modules/catalog.ts')?[(await import('./things/feature-modules/catalog.mjs')).catalogPlugin()]:[]
  if(plugins.length)plugins.push(resourceIds(),(await import('./three-disposals.mjs')).contextDisposals())
  // Synchronized sources link dependencies outside the build root. Keep resolution local.
  const preserveSymlinks=lstatSync("node_modules").isSymbolicLink()
  // Supply only the missing wall metadata for the map sheets already
  // loaded on startup. Keep streaming and placement page versions intact.
  const define={}
  if(existsSync('src/things/ground-surfaces/masks.ts')){
    const {clearLand}=await import('./land-masks.mjs')
    define.__CLEAR_LAND__=JSON.stringify(clearLand(out+'/assets/land'))
  }
  if(existsSync(out+'/assets/astc/manifest.json')){
    const {inventory}=await import('./texture-blocks.mjs')
    define.__TEXTURE_BLOCKS__=JSON.stringify(inventory(out+'/assets'))
  }
  if(existsSync('src/things/wind-field/walls.ts')){
    const {blocks}=JSON.parse(readFileSync(out+'/assets/campus.json','utf8'))
    define.__WIND_HEIGHTS__=JSON.stringify(blocks.map(b=>b.ref||b.shop||b.visit||b.h>=12?null:
      [b.id,b.base,b.h,...b.holes??[]]))
  }
  const entryPoints={main:'src/main.ts'}
  for(const item of ['ambient-light-and-occlusion','tree-framework']){
    const worker='src/things/'+item+'/worker.ts'
    if(existsSync(worker))entryPoints['assets/things/'+item+'/worker']=worker
  }
  const inject=existsSync('tools/browser-assets.mjs')?['./tools/browser-assets.mjs']:[]
  await esbuild.build({plugins,inject,define,preserveSymlinks,absWorkingDir:process.cwd(),entryPoints,bundle:true,external:['/assets/*'],minify:true,target:['es2022','safari16'],format:'esm',outdir:out,logLevel:'info',legalComments:'linked',sourcemap:false})
  await stage('streaming')
  await stage('navigation')
  writeFileSync(out+'/assets/versions.js','globalThis.assetVersions='+JSON.stringify(assetVersions(out)))
  const stamp=createHash('sha256').update(readFileSync(out+'/main.js')).update(readFileSync(out+'/main.css')).digest('hex').slice(0,12)
  // A file's own version, so that the server can tell whether the two belong together.
  writeFileSync(out+'/index.html',readFileSync('index.html','utf8')
    .replace('<script id="game-module"',list=>'<script defer src="assets/versions.js?v=__BUILD__"></script>\n  '+list)
    .replace(/([\w./-]+)\?v=__BUILD__/g,(_,file)=>file+'?v='+version(readFileSync(join(out,file)))).replaceAll('__BUILD__',stamp))
  if(!compressed){dropSidecars(out);return}
  function compress(dir) {
    for(const file of readdirSync(dir)) {
      const name=join(dir,file)
      if(statSync(name).isDirectory()){compress(name);continue}
      if(!/\.(html|js|css|json|bin|glb|svg)$/.test(name))continue
      const data=readFileSync(name)
      if(!view && existsSync(name+'.gz') && existsSync(name+'.br') && statSync(name+'.br').mtimeMs>statSync(name).mtimeMs)continue
      writeFileSync(name+'.gz',gzipSync(data,{level:6}))
      writeFileSync(name+'.br',brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}))
    }
  }
  compress(out)
}

export async function promote(destination,stage,check){
  const temp=mkdtempSync(destination+'.stage-')
  const root=join(temp,'payload'),previous=join(temp,'previous')
  try{
    await stage(root)
    const code=await check(root)
    if(code!==0)return code===1?1:2
    if(existsSync(destination))renameSync(destination,previous)
    try{renameSync(root,destination)}
    catch(error){
      if(existsSync(previous))renameSync(previous,destination)
      throw error
    }
    return 0
  }finally{
    if(!existsSync(previous)||existsSync(destination))rmSync(temp,{recursive:true,force:true})
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  // Both checkers import this module for the staged view binding. Complete
  // module evaluation before awaiting either dynamic import. Fail closed
  // even if a check stalls without keeping an active event-loop handle.
  process.exitCode=1
  promote('dist',build,async root=>{
    // The isolated view test also copies this bundler into a bare non-game
    // project. A game checkout must always load the checker, even if damaged.
    if(!existsSync('package.json')&&!existsSync('src/things'))return 0
    const {checkBuild}=await import('./things/performance-budget/certify.mjs')
    const budget=await checkBuild(root)
    const {checkCandidate}=await import('./things/movement-test-courses/check.mjs')
    const movement=await checkCandidate(root)
    return budget===1||movement===1?1:budget||movement
  }).then(code=>{process.exitCode=code})
}
