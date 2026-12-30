import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url.endsWith('/tools/build.mjs')){
 const text=r.source.toString()
 return {...r,source:text+`\nexport async function rebundle(out){\n`+text.slice(text.indexOf('  const plugins='),text.indexOf('  if(existsSync(\"tools/things/world-streaming/pack.mjs\"')).replaceAll("out+'/assets","'public/assets").replace("logLevel:'info'","logLevel:'silent'")+'\n}'}
 }
 return r
}})
const {rebundle}=await import('./source-ehIk7A/tools/build.mjs')
await rebundle(resolve('../staged'))
