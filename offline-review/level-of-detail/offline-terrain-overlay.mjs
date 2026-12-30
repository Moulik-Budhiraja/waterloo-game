// Run from the unmodified e2c2e2fd checkout. Load exactly the three patched
// modules from the existing work folder and resolve everything else at base.
import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
const root=pathToFileURL(process.cwd()+'/').href
const staged=pathToFileURL(process.env.A+'/source-asBf5h/').href
const files=new Set(['src/things/world-streaming/ground.ts','src/things/ground-surfaces/atlas.ts','src/things/ground-surfaces/index.ts'])
const ground='src/things/world-streaming/ground.ts'
const isolated=pathToFileURL(process.env.L+'/offline-terrain-ground.ts').href
registerHooks({resolve(specifier,context,next){
 const parentURL=context.parentURL===isolated?root+ground:context.parentURL?.replace(staged,root)
 const result=next(specifier,{...context,parentURL})
 if(result.url===root+ground)return {...result,url:isolated}
 if(result.url.startsWith(root)&&files.has(result.url.slice(root.length)))return {...result,url:result.url.replace(root,staged)}
 return result
}})
