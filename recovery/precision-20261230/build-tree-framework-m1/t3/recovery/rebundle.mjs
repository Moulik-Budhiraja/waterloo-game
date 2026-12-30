// From source-VoeJyu. Reuse the private previously packed pages, not a release build.
import './windows.mjs'
import {readFileSync as read} from 'node:fs'
import {registerHooks} from 'node:module'
const inventory=await import('../source-VoeJyu/tools/things/localized-text-system/inventory.mjs')
inventory.report()
registerHooks({load(url,ctx,next){const r=next(url,ctx);if(!url.endsWith('/t3/bundle.mjs'))return r
 return {...r,source:r.source.toString().replace('plugins,define,preserveSymlinks','plugins,inject:["./tools/browser-assets.mjs"],define,preserveSymlinks')}
}})
await import('../bundle.mjs')
const js=read('../stage/main.js','utf8')
for(const s of ['.packedData','.linkCity','.randomUUID']){console.log(s,js.includes(s));if(!js.includes(s))throw Error('Missing adapter: '+s)}
console.log('Staged only: reused private streaming pack. Not a complete build.')
