import {registerHooks} from 'node:module'
import {pathToFileURL} from 'node:url'
const entry=pathToFileURL('tools/server.mjs').href
registerHooks({load(u,c,next){const r=next(u,c);if(u===entry)r.source=r.source.toString().replace("resolve(process.argv[3])+'/'", "resolve(process.argv[3])+'\\\\'");return r}})
await import(entry)
