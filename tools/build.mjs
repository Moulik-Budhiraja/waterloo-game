import * as esbuild from 'esbuild'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {realpathSync,mkdtempSync,rmSync,mkdirSync,cpSync,copyFileSync,writeFileSync, readFileSync, readdirSync, statSync, existsSync} from 'node:fs'
import {dirname,join,resolve,sep} from 'node:path'
import {brotliCompressSync,constants,gzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'

export function featureCatalogue(root){
  root=realpathSync(root)
  const path=resolve(root,'src/things/feature-modules/catalogue.ts')
  return {name:'feature-catalogue',setup(build){
    build.onLoad({filter:/[/\\]catalogue\.ts$/,namespace:'file'},async args=>{
      if(args.path!==path)return
      const {discover}=await import('./things/feature-modules/discover.mjs')
      return {contents:discover(root),loader:'ts',resolveDir:dirname(path)}
    })
  }}
}

// A view owns its entire build, including compressed variants. Clones retain
// source mtimes, so never reuse sidecars from an earlier capture.
export async function withViewBuild(parent,capture,clone=process.platform==='darwin'?clonePublic:null){
  const assets=realpathSync('public')
  const destination=realpathSync(parent)
  if(destination===assets||destination.startsWith(assets+sep))throw Error('View output must be outside public')
  const temp=mkdtempSync(join(parent,'.view-'))
  const out=join(temp,'dist')
  try{
    copyPublic(out,clone)
    await build(out,true)
    return await capture(out)
  }finally{
    rmSync(temp,{recursive:true,force:true})
  }
}

function copyPublic(out,clone){
  if(clone){
    try{
      clone(out)
      return
    }catch{
      // Discard any partial clone before falling back to ordinary copies.
      rmSync(out,{recursive:true,force:true})
    }
  }
  cpSync('public',out,{recursive:true})
}

function clonePublic(out){
  execFileSync('/bin/cp',['-cRp','public',out],{stdio:'pipe'})
}

async function build(out,view=false){
  mkdirSync(out+'/assets',{recursive:true})
  copyFileSync('node_modules/three/examples/fonts/LICENSE',out+'/assets/helvetiker-license.txt')
  if(!view)cpSync('public',out,{recursive:true,force:true})
  copyFileSync('REFERENCES.md',out+'/assets/sources.txt')
  copyFileSync('node_modules/three/LICENSE',out+'/assets/three-license.txt')
  for (const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
    copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',out+'/assets/'+face+'-'+wt+'.woff2')
    copyFileSync('node_modules/@fontsource/'+face+'/LICENSE',out+'/assets/'+face+'-license.txt')
  }
  await esbuild.build({absWorkingDir:process.cwd(),entryPoints:['src/main.ts'],bundle:true,splitting:false,plugins:[featureCatalogue(process.cwd())],external:['/assets/*'],minify:true,target:['es2022','safari16'],format:'esm',outdir:out,logLevel:'info',legalComments:'linked',sourcemap:false})
  const stamp=createHash('sha256').update(readFileSync(out+'/main.js')).update(readFileSync(out+'/main.css')).digest('hex').slice(0,12)
  writeFileSync(out+'/index.html',readFileSync('index.html','utf8').replaceAll('__BUILD__',stamp))
  // Generated files can change even when existing sidecars have newer timestamps.
  const generated=new Set(['main.js','main.css','index.html'].map(file=>join(out,file)))
  function compress(dir) {
    for(const file of readdirSync(dir)) {
      const name=join(dir,file)
      if(statSync(name).isDirectory()){compress(name);continue}
      if(!/\.(html|js|css|json|bin|glb|svg)$/.test(name))continue
      const data=readFileSync(name)
      if(!view && !generated.has(name) && existsSync(name+'.gz') && existsSync(name+'.br') && statSync(name+'.br').mtimeMs>statSync(name).mtimeMs)continue
      writeFileSync(name+'.gz',gzipSync(data,{level:6}))
      writeFileSync(name+'.br',brotliCompressSync(data,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}))
    }
  }
  compress(out)
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await build('dist')
