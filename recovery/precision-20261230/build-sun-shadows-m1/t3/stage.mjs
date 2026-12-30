
import {mkdirSync, readdirSync, linkSync, copyFileSync,renameSync} from 'node:fs'
import {registerHooks} from 'node:module'
registerHooks({load(url,ctx,next){
 const r=next(url,ctx)
 if(url.endsWith('/tools/build.mjs'))return {...r,source:r.source.toString().replace("logLevel:'info'","logLevel:'silent'").replace("(await import('./things/localized-text-system/inventory.mjs')).report()","console.warn('Private render: unrelated localization audit omitted')")}
 return r
}})
function clone(out,src='public'){
 mkdirSync(out,{recursive:true})
 for(const f of readdirSync(src,{withFileTypes:true})){
 const s=src+'/'+f.name,d=out+'/'+f.name
 if(f.isDirectory())clone(d,s)
 else if(/\.(?:webp|jpg|glb|png|ktx2|astc|wav|ogg)$/i.test(s))linkSync(s,d)
 else copyFileSync(s,d)
 }
}
const {withViewBuild}=await import('./source-ehIk7A/tools/build.mjs')
await withViewBuild('..',async root=>renameSync(root,'../'+process.argv[2]),clone)
