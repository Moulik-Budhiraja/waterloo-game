import {DurableObject} from 'cloudflare:workers'
import {api,assetResponse} from './api.mjs'
import {isListing,listing} from './listing.mjs'
import {changeQueue} from './storage.mjs'
import seed from './pilot.json'
import assets from './assets.js'

export class WorldQueue extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.sql=ctx.storage.sql
  this.list=listing()
  this.sql.exec('CREATE TABLE IF NOT EXISTS demos(id TEXT PRIMARY KEY,version TEXT,bytes BLOB,public INTEGER)')
  this.sql.exec('CREATE TABLE IF NOT EXISTS queue(id INTEGER PRIMARY KEY, value TEXT NOT NULL)')
  this.sql.exec('INSERT OR IGNORE INTO queue VALUES (1,?)',JSON.stringify(seed))
 }
 fetch(request){
  return api(request,this.env.MAINTAINER_HASH,change=>this.ctx.storage.transactionSync(()=>changeQueue(this.sql,change,()=>this.list.forget())),{
   get:id=>this.sql.exec('SELECT * FROM demos WHERE id=?',id).toArray()[0],
   put:(id,version,bytes,visible)=>this.sql.exec('INSERT OR REPLACE INTO demos VALUES (?,?,?,?)',id,version,bytes.buffer,+visible),
   packs:()=>this.sql.exec("SELECT id FROM demos WHERE id GLOB 'pack:*'").toArray(),
   remove:id=>this.sql.exec('DELETE FROM demos WHERE id=?',id),
   publish:id=>this.sql.exec('UPDATE demos SET public=1 WHERE id=?',id)
  },this.list)
 }
}
export default {
 async fetch(request,env){
  const {pathname}=new URL(request.url)
  const asset=assets.get(pathname)
  if(asset&&['GET','HEAD'].includes(request.method))return assetResponse(...asset)
  if(pathname!=='/board.json'&&!isListing(pathname)&&!pathname.startsWith('/v1/')&&!pathname.startsWith('/demo/'))return new Response('Not found',{status:404})
  return env.QUEUE.getByName('platform-3').fetch(request)
 }
}
