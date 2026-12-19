// From a disposable game fixture (src, public, dependencies, index and references),
// run node /path/to/tools/world/findings/worker-view-asset-copies/measure.mjs
import {withViewBuild} from '../../../build.mjs'
import {execFileSync} from 'node:child_process'
import {readdirSync,statSync,readFileSync,openSync,writeSync,closeSync,cpSync,rmSync,mkdtempSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const privateSize=fileURLToPath(new URL('../worker-archive-refresh/private.py',import.meta.url))
const files=dir=>readdirSync(dir,{recursive:true}).filter(f=>statSync(dir+'/'+f).isFile())
const assets=files('public')
const sum=a=>a.reduce((x,y)=>x+y,0)
const hashes=d=>assets.map(f=>createHash('sha256').update(readFileSync(d+'/'+f)).digest('hex'))
const source=hashes('public')
function bytes(dir,paths=assets){
  const result=execFileSync('python3',[privateSize,...paths.map(f=>dir+'/'+f)],{encoding:'utf8'})
  return sum(result.trim().split('\n').map(Number))
}

const roots=[],baseline=[],views=[]
async function next(parent){
  await withViewBuild(parent,async dir=>{
    roots.push(dir)
    assert.deepEqual(hashes(dir),source)
    views.push(bytes(dir))
    console.log('view',roots.length,'private assets',views.at(-1),'total private',bytes(dir,files(dir)))
    if(roots.length<8)return next(parent)
    const path=roots[0]+'/cycles.glb',fd=openSync(path,'r+')
    try{writeSync(fd,Buffer.from([readFileSync(path)[0]^255]),0,1,0)}finally{closeSync(fd)}
    assert.notDeepEqual(hashes(roots[0]),source)
    for(const root of ['public',...roots.slice(1)])assert.deepEqual(hashes(root),source)
    console.log('after mutation',roots.map(d=>bytes(d)),'source and seven siblings verified')
  })
}

const parent=mkdtempSync(process.cwd()+'/measure-')
try{
  console.log('files',assets.length,'logical bytes',sum(assets.map(f=>statSync('public/'+f).size)))
  for(let i=0;i<8;i++){
    const dir=parent+'/baseline-'+i
    cpSync('public',dir,{recursive:true,force:true})
    baseline.push(bytes(dir))
    rmSync(dir,{recursive:true})
  }
  console.log('baseline private bytes',baseline)
  await next(parent)
  assert.deepEqual(readdirSync(parent),[])
  console.log('private bytes saved',sum(baseline)-sum(views))
}finally{rmSync(parent,{recursive:true,force:true})}
