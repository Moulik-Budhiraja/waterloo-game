import {createServer,request} from 'node:http'
import {once} from 'node:events'
import assert from 'node:assert/strict'

// Count encoded response bodies before Chromium decompresses them. The proxy
// never retries or caches and preserves the staged server's content encoding.
export async function meter(origin){
  const rows=[]
  const server=createServer((req,res)=>{
    const row={path:req.url,bytes:0}
    rows.push(row)
    const upstream=request(new URL(req.url,origin),{headers:req.headers,method:req.method},response=>{
      row.status=response.statusCode
      row.length=Number(response.headers['content-length']??0)
      res.writeHead(row.status,response.headers)
      response.on('data',chunk=>row.bytes+=chunk.length)
      response.on('end',()=>row.complete=response.complete)
      response.on('error',()=>res.destroy())
      response.pipe(res)
    })
    upstream.on('error',()=>res.destroy())
    res.on('close',()=>upstream.destroy())
    req.pipe(upstream)
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return {rows,url:'http://127.0.0.1:'+server.address().port+'/',close(){server.close();server.closeAllConnections()}}
}

export function totals(rows){
  let bytes=0,assets=0
  for(const r of rows){
    if(r.complete&&r.status===200&&r.length)assert.equal(r.bytes,r.length,r.path)
    bytes+=r.bytes
    if(/\.(glb|png|webp|bin)(\?|$)/i.test(r.path))assets+=r.bytes
  }
  return {bytes,assets}
}

export async function sample({full,id,count}){
  const {renderer,chase,gfx}=walk,c=chase.camera,g=renderer.getContext()
  courtDetail.full=full
  if(id==='W'){c.position.set(28,20.6905,55);c.lookAt(19,6.1905,73)}
  if(id==='F'){c.position.set(17.65,202,66.70);c.rotation.set(-Math.PI/2,2.45,0,'YXZ')}
  gfx.sky.position.copy(c.position)
  await detailQA.ready('settled')
  const samples=[],pixel=new Uint8Array(4)
  for(let i=0;i<count;i++){
    const t=performance.now()
    walk.render()
    g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,pixel)
    const ms=performance.now()-t
    const {calls,triangles}=renderer.info.render
    if(g.getError())throw Error('GL error in '+id)
    samples.push({ms,calls,triangles})
  }
  const selection=courtDetail.snapshot().map(([k,s])=>[k,s.level])
  const png=renderer.domElement.toDataURL().split(',')[1]
  const ext=g.getExtension('WEBGL_debug_renderer_info')
  const gpu=ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable'
  return {id,samples,selection,png,gpu,median:samples.map(s=>s.ms).sort((a,b)=>a-b)[count>>1],
    matrix:c.matrixWorld.toArray(),projection:c.projectionMatrix.toArray(),memory:{...renderer.info.memory},
    buffer:[g.drawingBufferWidth,g.drawingBufferHeight],samplers:g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)}
}

export function summarize(pairs){
  assert.equal(pairs.length,3)
  const median=values=>values.toSorted((a,b)=>a-b)[1]
  const stats=mode=>({
    ms:median(pairs.map(p=>p[mode].ms)),
    bytes:median(pairs.map(p=>p[mode].bytes)),
    assets:median(pairs.map(p=>p[mode].assets))
  })
  const auto=stats('auto'),full=stats('full')
  const ok=full.ms>0&&auto.ms>0&&auto.ms<=full.ms*.95&&auto.bytes>0&&auto.bytes<=Math.floor(full.bytes*.95)
  return {auto,full,ok}
}
