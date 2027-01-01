import {weatherFeed} from './conditions.mjs'
import http from 'node:http'
import {statSync} from 'node:fs'
import {open} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {createHash} from 'node:crypto'
import {createBrotliDecompress,createGunzip} from 'node:zlib'
import {extname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {networkInterfaces} from 'node:os'
const root=process.argv[2]==='--view-root'?join(resolve(process.argv[3]),sep):fileURLToPath(new URL('../dist/',import.meta.url))
const port=Number(process.env.PORT||4173)
const host=process.argv.includes('--tailnet')
  ?Object.values(networkInterfaces()).flat().find(a=>a?.family==='IPv4'&&(!process.env.TAILNET_IP||a.address===process.env.TAILNET_IP)&&/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a.address))?.address
  :process.env.HOST||'127.0.0.1'
if(!host)throw Error('No Tailscale interface')
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain','.glb':'model/gltf-binary','.bin':'application/octet-stream','.ogg':'audio/ogg','.mp3':'audio/mpeg'}
const accepts=(req,name)=>new RegExp('\\b'+name+'\\b(?!\\s*;\\s*q=0(?:\\.0*)?\\s*(?:,|$))').test(req.headers['accept-encoding']||'')
const weather=weatherFeed()
// A read stream closes the file it is given as soon as anything after it fails,
// and the response may still need that file.
async function* read(handle){
  for(let at=0;;){
    const {bytesRead,buffer}=await handle.read(Buffer.allocUnsafe(65536),0,65536,at)
    if(!bytesRead)return
    at+=bytesRead
    yield buffer.subarray(0,bytesRead)
  }
}
// A build rewrites every compressed file and a deploy copies every file, so
// modification times change when the bytes do not, and a clone keeps them when
// the bytes do. Hash the bytes instead, once for each version of a file. Nobody
// can set an inode or a change time, so those say when to hash again. Read in
// pieces, because one large file would otherwise hold up every other player.
const digests=new Map()
function digest(file,handle,s,decoder){
  const key=decoder?file+' decoded':file,version=s.ino+'-'+s.size+'-'+s.ctimeMs,old=digests.get(key)
  if(old?.version===version)return old.hash
  const sha=createHash('sha256')
  const hash=pipeline(read(handle),...decoder?[decoder()]:[],
    async bytes=>{for await(const part of bytes)sha.update(part)}).then(()=>sha.digest('hex'))
  const entry={version,hash}
  digests.set(key,entry)
  hash.catch(()=>{if(digests.get(key)===entry)digests.delete(key)})
  return hash
}
const server=http.createServer(async(req,res)=>{
  const fail=code=>{res.writeHead(code);res.end()}
  if(!['GET','HEAD'].includes(req.method))return fail(405)
  try{
    let url=new URL(req.url,'http://localhost'),path=decodeURIComponent(url.pathname)
    if(path==='/conditions'){
      const snapshot=await weather()
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:JSON.stringify(snapshot))
      return
    }
    if(path==='/')path='/index.html'
    const file=resolve(root,'.'+path),ext=extname(file)
    if(!file.startsWith(root)||path.includes('..')||!types[ext])return fail(404)
    const br=accepts(req,'br')&&statSync(file+'.br',{throwIfNoEntry:false})?.isFile()
    const gzip=accepts(req,'gzip')&&statSync(file+'.gz',{throwIfNoEntry:false})?.isFile()
    const use=br?file+'.br':gzip?file+'.gz':file
    // A deploy can swap the files at any moment. Take the tag, the length and
    // the body from one open file so that they always describe the same bytes.
    const handle=await open(use).catch(error=>{if(error.code!=='ENOENT')throw error})
    if(!handle)return fail(404)
    try{
      const s=await handle.stat()
      if(!s.isFile())return fail(404)
      const sha=await digest(use,handle,s),etag='"'+sha+'"'
      // A URL that names its own bytes can never go stale. Check the name, so
      // that an old ?v= answered with a newer file is not kept for a year.
      const name=url.searchParams.get('v')??/([0-9a-f]{64})\.\w+$/.exec(path)?.[1]
      const decoder=br?createBrotliDecompress:gzip?createGunzip:undefined
      const fixed=/^[0-9a-f]{16,64}$/.test(name)&&
        (decoder?await digest(use,handle,s,decoder).catch(()=>''):sha).startsWith(name)
      res.setHeader('Cache-Control',fixed?'max-age=31536000, immutable':'no-cache')
      res.setHeader('X-Content-Type-Options','nosniff')
      res.setHeader('Referrer-Policy','no-referrer')
      res.setHeader('Vary','Accept-Encoding')
      res.setHeader('ETag',etag)
      if(req.headers['if-none-match']?.split(',').some(tag=>tag.trim().replace('W/','')===etag))return fail(304)
      if(br||gzip)res.setHeader('Content-Encoding',br?'br':'gzip')
      res.setHeader('Content-Length',s.size)
      res.setHeader('Content-Type',types[ext])
      if(req.method==='HEAD'){res.end();return}
      await pipeline(read(handle),res)
    }finally{await handle.close()}
  }catch{
    // A player who leaves partway through a download ends up here too.
    if(res.headersSent)res.destroy()
    else fail(400)
  }
})
server.listen(port,host,()=>console.log('Waterloo  http://'+host+':'+server.address().port+'/'))
