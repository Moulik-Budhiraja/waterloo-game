import {weatherFeed} from './conditions.mjs'
import http from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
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
    const use=br?file+'.br':gzip?file+'.gz':file,s=statSync(use,{throwIfNoEntry:false})
    if(!s?.isFile())return fail(404)
    // These stable URLs can change bytes without changing size or clone timestamps.
    const audio=ext==='.mp3'||ext==='.ogg'||path==='/assets/sources.txt'||path.startsWith('/assets/things/sound-asset-pipeline/')
    const bytes=audio?await readFile(use):undefined
    const etag='"'+(bytes?createHash('sha256').update(bytes).digest('hex'):s.size+'-'+s.mtimeMs)+'"'
    res.setHeader('Cache-Control','no-cache')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Vary','Accept-Encoding')
    res.setHeader('ETag',etag)
    if(req.headers['if-none-match']?.split(',').some(tag=>tag.trim().replace('W/','')===etag))return fail(304)
    if(br||gzip)res.setHeader('Content-Encoding',br?'br':'gzip')
    res.setHeader('Content-Length',bytes?.length??s.size)
    res.setHeader('Content-Type',types[ext])
    if(req.method==='HEAD'){res.end();return}
    if(bytes){res.end(bytes);return}
    const stream=createReadStream(use)
    stream.on('error',()=>res.destroy())
    res.on('close',()=>stream.destroy())
    stream.pipe(res)
  }catch{fail(400)}
})
server.listen(port,host,()=>console.log('Waterloo  http://'+host+':'+server.address().port+'/'))
