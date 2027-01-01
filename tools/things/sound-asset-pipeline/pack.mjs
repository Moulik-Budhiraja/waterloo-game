import {existsSync,lstatSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {ScopeIndex} from '../../../src/things/sound-asset-pipeline/scopes.ts'
import {json} from './rights.mjs'
import {compile} from './catalogue.mjs'
import {production} from './production.mjs'

export const folder='assets/things/sound-asset-pipeline'
const audio=/\.(mp3|wav|wave|m4a|oga|ogg|flac|aac|opus|webm|mp4|aif|aiff|caf|wma|weba)$/i
export function inventory(root,reverse=false){
  const files=new Map(),names=readdirSync(root,{recursive:true}).sort()
  if(reverse)names.reverse()
  for(const name of names){
    if(!audio.test(name))continue
    const path=join(root,name)
    if(!lstatSync(path).isFile())throw Error(name+': expected regular audio file')
    // Delivery keys are release URLs, not native filesystem paths.
    files.set(name.split(sep).join('/'),readFileSync(path))
  }
  return files
}

// Reviewed replacements supply their complete graph and restricted proof map
// here. Only the five inherited inputs have an evidence-gap fallback.
export function audit(root='public',{view=true,reverse=false,now,catalogue,proof}={}){
  if(!catalogue)({catalogue,proof}=production())
  const bank=reverse?{...catalogue,sources:catalogue.sources.toReversed(),deliveries:catalogue.deliveries.toReversed()}:catalogue
  const release=compile(bank,inventory(root,reverse),{view,now,proof})
  // The streamed runtime intentionally empties plan.data.tiles. Pin the
  // complete survey directory beside the matching release instead.
  const survey=join(root,'assets/campus.json')
  const {tiles}=JSON.parse(readFileSync(existsSync(survey)?survey:'public/assets/campus.json','utf8'))
  const covered=[...new Set(tiles)].sort()
  const index=new ScopeIndex(covered,release.manifest.deliveries)
  const cells=Object.fromEntries(covered.map(key=>[key,[...index.assets(key)]]))
  release.products['areas.json']=json({revision:release.manifest.revision,cells})
  return release
}

export function sources(original,credits){
  const matches=[...original.matchAll(/^## Audio\r?\n/gm)]
  if(matches.length!==1)throw Error('Expected one Audio section')
  const start=matches[0].index+matches[0][0].length
  const next=original.slice(start).search(/^## /m)
  return original.slice(0,start)+'\n'+credits+(next<0?'':'\n'+original.slice(start+next))
}

export function verify(root,release,original){
  for(const [name,data] of Object.entries(release.products)){
    const path=join(root,folder,name)
    if(!readFileSync(path).equals(Buffer.from(data)))throw Error(path+': stale or missing credits/release')
  }
  if(original!==undefined){
    const actual=readFileSync(join(root,'assets/sources.txt'),'utf8')
    if(actual!==sources(original,release.credits)||actual.split(release.credits).length!==2)throw Error('Audio section does not match credits')
  }
}

// Called inside build's private staging tree before compression and atomic rename.
// Never write into an active release. Even previews must match the reviewed ledger.
export function pack(root,view=false,{catalogue,proof}={}){
  const original=readFileSync(join(root,'assets/sources.txt'),'utf8')
  const release=audit(root,{view,catalogue,proof})
  verify(root,release)
  const rendered=sources(original,release.credits)
  const old=original.split(/^## Audio\r?$/m)[1].split(/^## /m)[0]
  for(const link of old.match(/https:\/\/[^)\s]+/g)??[])if(!release.credits.includes(link))throw Error('Lost audio source '+link)
  for(const file of ['assets/sources.txt',...Object.keys(release.products).map(f=>join(folder,f)),...release.manifest.deliveries.map(d=>d.path)]){
    for(const ext of ['.br','.gz'])rmSync(join(root,file+ext),{force:true})
  }
  writeFileSync(join(root,'assets/sources.txt'),rendered)
  verify(root,audit(root,{view,reverse:true,catalogue,proof}),original)
  return release
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const release=audit()
  if(process.argv[2]==='--generate'){
    for(const [name,data] of Object.entries(release.products))writeFileSync(join('public',folder,name),data)
  }
  verify('public',release)
  console.log(release.manifest.revision,release.blocked)
  if(process.argv[2]==='--release')audit('public',{view:false})
}
