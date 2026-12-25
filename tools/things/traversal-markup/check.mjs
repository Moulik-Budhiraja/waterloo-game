import {audit} from './audit.mjs'
import {operations as live} from './live.mjs'
import {mkdtempSync} from 'node:fs'
import {build,external} from './marks.mjs'
import {verify} from './cases.mjs'
import {capture} from './capture.mjs'
const [n,flag,dir]=process.argv.slice(2)
if(flag!=='--out')throw Error('NUMBER --out DIR')
const out=external(dir),root=mkdtempSync(out+'/fixtures-')
if(+n===9)audit(root)
const operations=+n>=5?live(+n):verify(+n,build(root),root)
await capture(out,+n,operations)
