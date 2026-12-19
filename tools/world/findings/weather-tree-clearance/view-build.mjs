import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
// Read modules explicitly. In the host's synchronized copy the default
// bundler stalls walking parent directories above the project.
import {build} from 'esbuild'
import {dirname,extname,resolve,join} from 'node:path'
import {readFileSync,writeFileSync,cpSync,copyFileSync,mkdtempSync,rmSync} from 'node:fs'

export async function withViewBuild(out,capture){
  const root=mkdtempSync(join(out,'view-'))
  try{
    cpSync('public',root,{recursive:true})
    for(const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
      const font='node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2'
      copyFileSync(font,join(root,'assets',face+'-'+wt+'.woff2'))
    }
    writeFileSync(join(root,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','local'))
    const modules={name:'local',setup(builder){
      builder.onResolve({filter:/.*/},({path,importer})=>{
        if(path.startsWith('/assets/'))return {path,external:true}
        if(path==='three')path=resolve('node_modules/three/build/three.module.js')
        else if(path.startsWith('three/'))path=resolve('node_modules',path.replace('three/addons/','three/examples/jsm/'))
        else path=resolve(importer?dirname(importer):process.cwd(),path)
        return {path,namespace:'local'}
      })
      builder.onLoad({filter:/.*/,namespace:'local'},({path})=>({contents:readFileSync(path),loader:extname(path).slice(1)}))
    }}
    const result=await build({entryPoints:['./src/main.ts'],bundle:true,write:false,tsconfigRaw:{},
      target:['es2022','safari16'],minify:true,format:'esm',outdir:root,plugins:[catalogPlugin(),modules]})
    for(const file of result.outputFiles)writeFileSync(file.path,file.contents)
    await capture(root)
  }finally{rmSync(root,{recursive:true,force:true})}
}
