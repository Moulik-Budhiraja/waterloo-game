import {pack} from '../world-streaming/pack.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
// On Ralph the native bundler can stall while walking ancestor directories.
// Resolve the same game and asset imports through Node in this isolated view.
import {build} from 'esbuild'
import {copyFileSync,cpSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {basename,dirname,extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export async function withGame(out,run,fixture='../../../tools/things/subtitles-and-captions/fixture.mjs',mix=false){
  const dir=mkdtempSync(resolve(out,'view-'))
  try{
    cpSync('public',dir,{recursive:true})
    pack(dir)
    for(const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
      copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',
        resolve(dir,'assets',face+'-'+wt+'.woff2'))
    }
    const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
      outdir:'/dist',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'probe-ui',setup(b){
        b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
          contents:"import {inject} from "+JSON.stringify(fixture)+"\n"+
            catalogSource().replace('export function catalogue','function game')+
            '\nexport function catalogue(){return inject(game()'+(mix?'':'.filter(item=>item.id!=="audio-mix-and-priorities")')+')}',
          loader:'ts',resolveDir:resolve('src/things/feature-modules')
        }))
      }},{
        name:'game-files',
        setup(builder){
          builder.onResolve({filter:/.*/},({path,importer})=>{
            if(path.startsWith('/assets/'))return {path,external:true}
            const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path)
              :fileURLToPath(import.meta.resolve(path))
            return {path:file,namespace:'game'}
          })
          builder.onLoad({filter:/.*/,namespace:'game'},({path})=>({
            contents:readFileSync(path),loader:path.endsWith('.mjs')?'js':extname(path).slice(1)
          }))
        }
      }]})
    for(const file of result.outputFiles)writeFileSync(resolve(dir,basename(file.path)),file.contents)
    writeFileSync(resolve(dir,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','replay'))
    return await run(dir)
  }finally{rmSync(dir,{recursive:true,force:true})}
}
