import {weatherFeed} from './conditions.mjs'
import http from 'node:http'
import {statSync} from 'node:fs'
import {open} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {pipeline} from 'node:stream'
import {promisify} from 'node:util'
import {brotliDecompress,gunzip} from 'node:zlib'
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
const decode={br:promisify(brotliDecompress),gzip:promisify(gunzip)}
// The digest of what a browser ends up with once it has decoded a file. Taken
// from the very bytes being sent, so a stale .gz beside a new original cannot
// pass for it. Remembered by inode and change time rather than by name alone:
// a deploy switches the folder under a running server, and copies keep mtimes.
const digests=new Map()
async function inspect(file,handle,s,encoding){
  const id=[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join()
  const known=digests.get(file)
  if(known?.id===id)return {digest:known.digest}
  const bytes=await handle.readFile()
  // A copy that does not decode is sent as it is, under a digest no URL will name.
  const plain=encoding?await decode[encoding](bytes).catch(()=>bytes):bytes
  const digest=createHash('sha256').update(plain).digest('hex')
  // Two writes within one clock tick look alike. Only trust a file that has settled.
  if(Date.now()-Number(s.ctimeNs/1000000n)>2000)digests.set(file,{id,digest})
  return {digest,bytes}
}
const weather=weatherFeed()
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
    const encoding=br?'br':gzip?'gzip':'',use=br?file+'.br':gzip?file+'.gz':file
    // One handle for the whole reply: what is measured is what is sent, even if a deploy lands halfway.
    const handle=await open(use).catch(()=>null)
    if(!handle)return fail(404)
    let stream
    try{
      const s=await handle.stat({bigint:true})
      if(!s.isFile())return fail(404)
      const {digest,bytes}=await inspect(use,handle,s,encoding)
      const etag='"'+digest+(encoding&&'-'+encoding)+'"'
      // Keep a file for good only when its URL names these exact bytes. Otherwise, as when a page from one build
      // asks for a file from another, send what there is and have the browser ask again next time.
      const v=url.searchParams.get('v')
      const bound=ext!=='.html'&&(path.includes(digest)||v?.length>=12&&digest.startsWith(v))
      res.setHeader('Cache-Control',bound?'public, max-age=31536000, immutable':'no-cache')
      res.setHeader('X-Content-Type-Options','nosniff')
      res.setHeader('Referrer-Policy','no-referrer')
      res.setHeader('Vary','Accept-Encoding')
      res.setHeader('ETag',etag)
      if(req.headers['if-none-match']?.split(',').some(tag=>tag.trim().replace('W/','')===etag))return fail(304)
      if(encoding)res.setHeader('Content-Encoding',encoding)
      res.setHeader('Content-Length',bytes?.length??Number(s.size))
      res.setHeader('Content-Type',types[ext])
      if(req.method==='HEAD'){res.end();return}
      if(bytes){res.end(bytes);return}
      // A player who left while the file was being looked up. pipeline() refuses a closed reply
      // by throwing, and by then the stream would own a file that nobody closes.
      if(res.destroyed)return
      stream=handle.createReadStream({start:0})
      pipeline(stream,res,()=>{})
    }finally{if(!stream)handle.close().catch(()=>{})}
  }catch{fail(400)}
})
server.listen(port,host,()=>console.log('Waterloo  http://'+host+':'+server.address().port+'/'))
