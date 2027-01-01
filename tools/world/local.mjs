import {fetchBoard} from './network.mjs'
import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {api,assetResponse,digest,mirror} from './api.mjs'
import {files} from './assets.mjs'
import {isListing,listing} from './listing.mjs'
import seed from './pilot.json' with {type:'json'}

const assets=files()
const upstream=process.env.WORLD_UPSTREAM
const hash=process.env.WORLD_KEY_FILE?await digest(readFileSync(process.env.WORLD_KEY_FILE,'utf8').trim()):null
const list=listing()
const db=upstream?null:new DatabaseSync(process.env.WORLD_DB||':memory:')
if(db){
 db.exec('CREATE TABLE IF NOT EXISTS demos(id TEXT PRIMARY KEY,version TEXT,bytes BLOB,public INTEGER)')
 db.exec('CREATE TABLE IF NOT EXISTS queue(id INTEGER PRIMARY KEY,value TEXT NOT NULL)')
 db.prepare('INSERT OR IGNORE INTO queue VALUES (1,?)').run(JSON.stringify(seed))
}
function transaction(change){
 db.exec('BEGIN IMMEDIATE')
 try{
  const {value}=db.prepare('SELECT value FROM queue WHERE id=1').get()
  const state=JSON.parse(value)
  const result=change(state),next=JSON.stringify(state)
  if(next!==value){
   list.forget()
   db.prepare('UPDATE queue SET value=? WHERE id=1').run(next)
  }
  db.exec('COMMIT')
  return result
 }catch(e){db.exec('ROLLBACK');throw e}
}
async function handle(req){
 const url=new URL(req.url,'http://localhost')
 const file=assets.get(url.pathname)
 if(file&&['GET','HEAD'].includes(req.method))return assetResponse(...file)
 if(upstream){
  if(req.method!=='GET'||(url.pathname!=='/board.json'&&!isListing(url.pathname)&&!/^\/demo\/[\w-]+\/[a-f0-9-]+\.jpg$/.test(url.pathname)))return new Response(null,{status:404})
  const seen=req.headers['if-none-match']
  const response=await fetchBoard(new URL(url.pathname,upstream),{headers:seen?{'if-none-match':seen}:{},signal:AbortSignal.timeout(8000)})
  return mirror(response)
 }
 const request=new Request(url,{method:req.method,headers:req.headers,...(req.method==='POST'?{body:req,duplex:'half'}:{})})
 return api(request,hash,transaction,{
  get:id=>db.prepare('SELECT * FROM demos WHERE id=?').get(id),
  put:(id,version,bytes,visible)=>db.prepare('INSERT OR REPLACE INTO demos VALUES (?,?,?,?)').run(id,version,bytes,+visible),
  packs:()=>db.prepare("SELECT id FROM demos WHERE id GLOB 'pack:*'").all(),
  remove:id=>db.prepare('DELETE FROM demos WHERE id=?').run(id),
  publish:id=>db.prepare('UPDATE demos SET public=1 WHERE id=?').run(id)
 },list)
}
for(const host of new Set(['127.0.0.1',process.env.TAILNET_IP].filter(Boolean))){
 const server=createServer(async(req,res)=>{
  try{
   const reply=await handle(req),data=Buffer.from(await reply.arrayBuffer())
   res.writeHead(reply.status,Object.fromEntries(reply.headers))
   res.end(data)
  }catch{res.writeHead(503);res.end()}
 })
 const listen=()=>server.listen(Number(process.env.PORT||4186),host)
 server.on('error',e=>{if(e.code==='EADDRNOTAVAIL')setTimeout(listen,10000);else throw e})
 listen()
}
