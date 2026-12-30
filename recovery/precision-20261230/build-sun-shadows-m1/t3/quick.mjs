import fs from 'node:fs'
import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
const root=resolve('../staged');fs.mkdirSync(root,{recursive:true})
function stage(s,d){
 fs.mkdirSync(d,{recursive:true})
 for(const f of fs.readdirSync(s,{withFileTypes:true})){
 const a=s+'/'+f.name,b=d+'/'+f.name
 if(fs.existsSync(b))continue
 if(!f.isDirectory())fs.copyFileSync(a,b)
 else if(['assets','things'].includes(f.name))stage(a,b)
 else if(['navigation','building-classification','ambient-light-and-occlusion','world-streaming'].includes(f.name))fs.cpSync(a,b,{recursive:true})
 else fs.symlinkSync(resolve(a),b,'junction')
 }
}
stage('public',root)
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url.endsWith('/tools/build.mjs')){
 const text=r.source.toString()
 return {...r,source:text+`\nexport async function rebundle(out){\n`+text.slice(text.indexOf("  copyFileSync('node_modules/three/examples"),text.indexOf('  function compress(dir)')).replace("logLevel:'info'","logLevel:'silent'").replace(/  if\(existsSync\('src\/things'\)\|\|existsSync\(out\+'\/assets\/sound'\).*\n.*\.pack\(out,view\)/,'')+'\n}'}
 }
 return r
}})
const {rebundle}=await import('./source-ehIk7A/tools/build.mjs')
await rebundle(root)
