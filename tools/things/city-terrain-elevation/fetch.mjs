// Copy the survey tiles named in sources.json into a folder outside the
// repository: node fetch.mjs DIR [--record]
// The provincial package is one 3.3 GB archive. Read its directory, then only
// the members over the current map. The national mosaics are cloud-optimised,
// so raster.py reads their windows directly and nothing here copies them.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,realpathSync,renameSync,writeFileSync} from 'node:fs'
import {join,sep} from 'node:path'
import {crc32,inflateRawSync} from 'node:zlib'

const table=new URL('sources.json',import.meta.url)
const headers={'User-Agent':'survey-import/1.0'}
const sha=b=>createHash('sha256').update(b).digest('hex')
async function range(url,from,to,etag){
  const r=await fetch(url,{headers:{...headers,Range:`bytes=${from}-${to}`},signal:AbortSignal.timeout(180000)})
  if(r.status!==206)throw Error(url+' ignored a range request: HTTP '+r.status)
  const [,a,b,size]=/bytes (\d+)-(\d+)\/(\d+)/.exec(r.headers.get('content-range'))
  if(+a!==from||+b!==to)throw Error(url+' returned another range')
  if(etag&&r.headers.get('etag')!==etag)throw Error(url+' changed while it was read')
  return {bytes:Buffer.from(await r.arrayBuffer()),size:+size,etag:r.headers.get('etag')}
}
// The central directory of an ordinary (not zip64) archive.
export async function directory(url){
  const head=await fetch(url,{method:'HEAD',headers,signal:AbortSignal.timeout(60000)})
  const size=Number(head.headers.get('content-length')),etag=head.headers.get('etag')
  if(!head.ok||!size)throw Error(url+' HTTP '+head.status)
  const tail=(await range(url,size-65558,size-1,etag)).bytes,end=tail.lastIndexOf('PK\x05\x06',undefined,'latin1')
  if(end<0)throw Error('No archive directory in '+url)
  const count=tail.readUInt16LE(end+10),length=tail.readUInt32LE(end+12),start=tail.readUInt32LE(end+16)
  if(start===0xffffffff||start+length>size)throw Error('Unsupported archive '+url)
  const b=(await range(url,start,start+length-1,etag)).bytes,members=new Map()
  for(let i=0;i<b.length&&b.readUInt32LE(i)===0x02014b50;){
    const n=b.readUInt16LE(i+28),skip=b.readUInt16LE(i+30)+b.readUInt16LE(i+32)
    members.set(b.toString('utf8',i+46,i+46+n),{method:b.readUInt16LE(i+10),crc:b.readUInt32LE(i+16),
      packed:b.readUInt32LE(i+20),bytes:b.readUInt32LE(i+24),offset:b.readUInt32LE(i+42)})
    i+=46+n+skip
  }
  if(members.size!==count)throw Error('Truncated archive directory '+url)
  return {members,etag,modified:new Date(head.headers.get('last-modified')).toISOString().slice(0,10),size}
}
export async function member(url,{method,crc,packed,bytes,offset},etag){
  // The local header repeats the name with its own extra field length.
  const local=(await range(url,offset,offset+29,etag)).bytes
  if(local.readUInt32LE(0)!==0x04034b50)throw Error('Archive member header')
  const from=offset+30+local.readUInt16LE(26)+local.readUInt16LE(28)
  const data=(await range(url,from,from+packed-1,etag)).bytes
  const out=method===8?inflateRawSync(data,{maxOutputLength:bytes}):data
  if(out.length!==bytes||crc32(out)!==crc)throw Error('Damaged archive member')
  return out
}

if(import.meta.main){
  const record=process.argv.includes('--record')
  const out=process.argv[2]
  mkdirSync(out,{recursive:true})
  if((realpathSync(out)+sep).startsWith(realpathSync('.')+sep))throw Error('Keep survey files outside the repository')
  const sources=JSON.parse(readFileSync(table))
  for(const [id,source] of Object.entries(sources)){
    if(!source.package)continue
    const wanted=source.tiles.filter(t=>t.file)
    const missing=wanted.filter(t=>{
      const path=join(out,t.file)
      return !existsSync(path)||t.sha256&&sha(readFileSync(path))!==t.sha256
    })
    if(!missing.length&&!record)continue
    const {members,etag,modified,size}=await directory(source.package.url)
    if(record)Object.assign(source.package,{bytes:size,modified})
    let done=0
    for(const tile of wanted){
      const entry=members.get(tile.file),path=join(out,tile.file)
      if(!entry)throw Error('Missing from the package: '+tile.file)
      if(!existsSync(path)){
        const bytes=await member(source.package.url,entry,etag)
        writeFileSync(path+'.part',bytes)
        renameSync(path+'.part',path)
      }
      const bytes=readFileSync(path),digest=sha(bytes)
      if(record)Object.assign(tile,{bytes:bytes.length,sha256:digest})
      else if(digest!==tile.sha256)throw Error('Checksum '+tile.file)
      console.log(`progress: ${Math.round(100*++done/wanted.length)}% ${id} ${tile.file}`)
    }
  }
  if(record)writeFileSync(table,JSON.stringify(sources,null,2)+'\n')
}
