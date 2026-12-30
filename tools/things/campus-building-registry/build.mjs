// Build the offline controls in a private registry root. The published
// version directory contains both placement families and their audits.
import {mkdirSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {census} from './census.mjs'
import {inventory} from './inventory.mjs'
import {publish} from './release.mjs'
const target=process.argv[2]
assert(target,'Pass a registry output directory outside source')
const safe=path=>assert(!(path+sep).startsWith(realpathSync('.')+sep))
safe(resolve(target))
mkdirSync(target,{recursive:true})
const root=realpathSync(target)
safe(root)
const {revision,places,entries,data}=await publish(root,process.argv.includes('--original')?census():inventory())
console.log({revision,directory:data.directory.length,footprints:places.rows().length,candidates:entries.rows().length})
