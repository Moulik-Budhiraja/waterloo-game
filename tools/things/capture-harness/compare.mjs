import {createReadStream,readFileSync,writeFileSync,lstatSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {dirname,join,relative,resolve} from 'node:path'
import {createInterface} from 'node:readline'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {parse,validate} from './schema.mjs'

export async function entry(root,path){
 const file=join(root,path)
 if(realpathSync(file)!==file||!lstatSync(file).isFile())throw Error('Invalid file '+path)
 let bytes=0
 const digest=createHash('sha256')
 for await(const chunk of createReadStream(file)){bytes+=chunk.length;digest.update(chunk)}
 return {path,bytes,sha256:digest.digest('hex')}
}
export async function original(path){
 const root=dirname(realpathSync(path)),m=parse(readFileSync(path,'utf8')),c=validate(m.case)
 if(!m.complete||m.version!==1||m.control||m.timebase!==60||m.expected.rows!==c.ticks+1||
   m.expected.stills!==c.stills.length*c.cameras.length||m.expected.movies!==(c.video?c.cameras.length:0)||
   m.expected.frames!==m.expected.movies*c.ticks/2)throw Error('Incomplete recording')
 const paths=new Set(['trace.jsonl'])
 for(const v of c.cameras){
  for(const t of c.stills)paths.add(v.id+'/'+t+'.png')
  if(c.video)paths.add(v.id+'.webm')
 }
 if(m.files.some(f=>f.path==='comparison.json')){
  paths.add('comparison.json')
  if(m.files.some(f=>f.path==='difference.png'))paths.add('difference.png')
 }
 for(const f of m.files){
  if(!paths.delete(f.path))throw Error('Unexpected file '+f.path)
  const actual=await entry(root,f.path)
  if(f.bytes!==actual.bytes||f.sha256!==actual.sha256)throw Error('Corrupt file '+f.path)
 }
 if(paths.size)throw Error('Missing '+paths.values().next().value)
 return {root,m,c}
}
export function difference(a,b,field=''){
 if(a===b)return
 if((field.startsWith('start.')||field.startsWith('initial.'))&&
   typeof a==='number'&&typeof b==='number'&&Math.round(a*1e6)===Math.round(b*1e6))return
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)])){
   const diff=difference(a[key],b[key],field?field+'.'+key:key)
   if(diff)return diff
  }
 }else return {field,expected:a??null,actual:b??null}
}
async function diffImage(left,right,out,[w,h]){
 const ctx=createCanvas(w,h).getContext('2d')
 async function read(file){
  ctx.drawImage(await loadImage(readFileSync(file)),0,0)
  return ctx.getImageData(0,0,w,h).data
 }
 const a=await read(left),b=await read(right),image=ctx.createImageData(w,h)
 let maximum=0,changed=0
 for(let i=0;i<a.length;i+=4){
  let delta=0
  for(let k=i;k<i+4;k++)delta=Math.max(delta,Math.abs(a[k]-b[k]))
  if(delta){changed++;maximum=Math.max(maximum,delta);image.data[i]=255}
  image.data[i+3]=255
 }
 ctx.putImageData(image,0,0)
 writeFileSync(out,ctx.canvas.toBuffer('image/png'))
 return {maximum,changed,image:'difference.png'}
}
function rows(root){
 return createInterface({input:createReadStream(join(root,'trace.jsonl')),crlfDelay:Infinity})
}
export async function compare({root,m,c},tmp,fresh,dest){
 const build=difference([m.build,m.assets],[fresh.build,fresh.assets],'content')
 const profile=difference(m.profile,fresh.profile,'profile')
 const report={kind:build?'cross-build':profile?'cross-profile':'same',build,profile,
  original:relative(dest,join(root,'manifest.json')),current:'manifest.json',differentRows:0,differentSamples:0}
 const old=rows(root),iterator=old[Symbol.asyncIterator]()
 let count=0
 try{
  for await(const line of rows(tmp)){
   const a=JSON.parse((await iterator.next()).value),b=JSON.parse(line)
   const diff=difference(a,b)
   if(diff){
    report.differentRows++
    report.first??={tick:count,...diff}
    for(const {id} of c.cameras){
     const x=a.cameras[id]?.sample,y=b.cameras[id]?.sample
     if(x?.rgba===y?.rgba)continue
     report.differentSamples++
     if(!report.pixels&&c.stills.includes(count)){
      const name=id+'/'+count+'.png'
      report.pixels={tick:count,view:id,original:relative(dest,join(root,name)),current:name,
       ...await diffImage(join(root,name),join(tmp,name),join(tmp,'difference.png'),c.viewport)}
     }
    }
   }
   count++
  }
  if(count!==c.ticks+1||!(await iterator.next()).done)throw Error('Invalid trace length')
 }finally{old.close()}
 report.first??=difference(m.start,fresh.start,'start')??difference(m.initial,fresh.initial,'initial')
 report.exact=report.kind==='same'&&!report.first
 writeFileSync(join(tmp,'comparison.json'),JSON.stringify(report,null,2))
 if(report.pixels)fresh.files.push(await entry(tmp,'difference.png'))
 fresh.files.push(await entry(tmp,'comparison.json'))
 return report
}
