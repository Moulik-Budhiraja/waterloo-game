import {catalogPlugin} from '../../../things/feature-modules/catalog.mjs'
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
// From repo root, node .../replay.mjs /absolute/output. No local build or asset writes.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {basename,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {audit} from './audit.mjs'

const out=process.argv[2]
assert.ok(out?.startsWith('/')&&!resolve(out).startsWith(process.cwd()+'/')&&resolve(out)!==process.cwd())
mkdirSync(out,{recursive:true})
const save=(file,obj)=>writeFileSync(out+'/'+file,JSON.stringify(obj)+'\n')
save('audit.json',audit)
const {outputFiles}=await build({plugins:[catalogPlugin()],entryPoints:['src/main.ts'],bundle:true,external:['/assets/*'],minify:true,
  target:['es2022','safari16'],format:'esm',outdir:'dist',write:false})
const server=createServer((req,res)=>{
  const {pathname}=new URL(req.url,'http://127.0.0.1')
  const code=outputFiles.find(f=>'/'+basename(f.path)===pathname)
  const send=(mime,body)=>{res.setHeader('Content-Type',mime);res.end(body)}
  if(code)return send(pathname.endsWith('.js')?'text/javascript':'text/css',code.contents)
  if(pathname==='/conditions')return send('application/json',JSON.stringify({clock:Date.parse('2026-06-04T16:40:00Z'),report:null,stale:true}))
  const font=pathname.match(/^\/assets\/(inter|barlow-condensed)-(\d+)\.woff2$/)
  const path=font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':
    pathname==='/'?'index.html':'public'+pathname
  if(!existsSync(path)||!statSync(path).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({html:'text/html',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2',png:'image/png',webp:'image/webp'})[path.split('.').pop()]||'application/octet-stream')
  createReadStream(path).pipe(res)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:'reduce'})
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
  await page.clock.setFixedTime(new Date('2026-06-04T16:40:00Z'))
  await page.goto('http://127.0.0.1:'+server.address().port+'/?qa',{waitUntil:'commit',timeout:120000})
  await page.waitForFunction(()=>!!window.walk,{},{timeout:180000})
  const setup=await page.evaluate(async audit=>{
    const w=window.walk,{terrain,renderer,waterloo,chase}=w
    w.freeze()
    waterloo.set({minute:760,sky:'Overcast'})
    await terrain.loadStart(0,-230,310)
    const gl=renderer.getContext(),ext=gl.getExtension('EXT_texture_filter_anisotropic')
    const raw=gl.getExtension('WEBGL_debug_renderer_info')
    const size=1540,tex=gl.TEXTURE_2D
    const masks=new Map()
    const filters={}
    for(const id of new Set(audit.edits.map(e=>e[0]))){
      const t=terrain.tiles.get(id).texture
      renderer.initTexture(t)
      const gpu=renderer.properties.get(t).__webglTexture
      const fb=gl.createFramebuffer(),prev=gl.getParameter(gl.FRAMEBUFFER_BINDING)
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,gpu,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('unreadable tile')
      const bytes=new Uint8Array(size*size*4)
      gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      gl.bindFramebuffer(gl.FRAMEBUFFER,prev)
      gl.deleteFramebuffer(fb)
      const old=gl.getParameter(gl.TEXTURE_BINDING_2D)
      gl.bindTexture(tex,gpu)
      filters[id]={min:gl.getTexParameter(tex,gl.TEXTURE_MIN_FILTER),mag:gl.getTexParameter(tex,gl.TEXTURE_MAG_FILTER),
        anisotropy:ext?gl.getTexParameter(tex,ext.TEXTURE_MAX_ANISOTROPY_EXT):1,flip:t.flipY,mips:t.generateMipmaps}
      gl.bindTexture(tex,old)
      masks.set(id,{gpu,bytes})
    }
    const offset=(x,y)=>4*((size-1-y)*size+x)
    let changed=0,ownerDecodeDifferences=0
    for(const edit of audit.edits){
      const [id,x,y,...rgba]=edit
      const [i,j]=id.split('_').map(Number)
      const gx=i*1536+x-2,gz=j*1536+y-2,a=Math.floor(gx/1536),b=Math.floor(gz/1536)
      const src=masks.get(a+'_'+b).bytes,k=offset(gx-1536*a+2,gz-1536*b+2)
      if(rgba.some((v,c)=>v!==src[k+c]))ownerDecodeDifferences++
      rgba.forEach((_,c)=>edit[c+3]=rgba[c]=src[k+c])
      if(rgba.some((b,c)=>b!==masks.get(id).bytes[offset(x,y)+c]))changed++
    }
    window.swap=(mode,site)=>{
      const old=gl.getParameter(gl.TEXTURE_BINDING_2D),flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
      for(const [id,{gpu,bytes}] of masks){
        const data=bytes.slice(),[i,j]=id.split('_').map(Number)
        if(mode==='alpha'){
          for(const [key,x,y,r,g,b,a] of audit.edits)if(id===key)data[offset(x,y)+3]=a
        }else if(mode==='owner'){
          for(const [key,x,y,...rgba] of audit.edits)if(id===key)data.set(rgba,offset(x,y))
        }else if(mode==='positive'){
          for(let s=-9;s<=9;s++)for(let d=-2;d<2;d++){
            const u=Math.floor(6*site.x)+(site.axis==='x'?d:s)-1536*i+2
            const v=Math.floor(6*site.z)+(site.axis==='x'?s:d)-1536*j+2
            if(u<0||u>=1540||v<0||v>=1540||u>=2&&u<1538&&v>=2&&v<1538)continue
            const k=offset(u,v)
            data.set(data[k+2]>128?[0,0,0]:[0,0,255],k)
          }
        }
        gl.bindTexture(tex,gpu)
        gl.texSubImage2D(tex,0,0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,data)
        gl.generateMipmap(tex)
      }
      gl.bindTexture(tex,old)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip)
      if(gl.getError())throw Error('texture upload')
    }
    return {changed,ownerDecodeDifferences,filters,renderer:raw&&gl.getParameter(raw.UNMASKED_RENDERER_WEBGL),samples:w.lens.screen.samples,
      viewport:[gl.drawingBufferWidth,gl.drawingBufferHeight],weather:waterloo.value.sky}
  },audit)
  console.log('Ready',setup)
  save('setup.json',setup)
  assert.equal(setup.changed,audit.edits.length)
  const cases=[
    {id:'edge',x:0,z:-218-11/12,axis:'x'},
    {id:'verge',x:-37.75,z:-256,axis:'z'},
    {id:'road',x:0,z:-215.5,axis:'x'},
    {id:'walk',x:90,z:-256,axis:'z'}
  ]
  const views=[]
  for(const site of [...cases,{id:'cutaway',x:0,z:-230-5/12,axis:'x'}])for(const kind of ['near','oblique','far','hidden'])for(const sign of [1,-1]){
    if((kind==='far'||kind==='hidden')&&(site.id!=='edge'||sign<0))continue
    if(site.id==='cutaway'&&(kind!=='near'||sign<0))continue
    const name=site.id+'-'+kind+'-'+(sign===1?'plus':'minus')

    const meta=await page.evaluate(async({site,kind,sign})=>{
      const {terrain,chase,go,renderer,render,p,phys}=walk,cam=chase.camera
      const [distance,pitch,back]=site.id==='cutaway'?[2.7,.62,3]:kind==='hidden'||kind==='near'?[2.7,.92,.7]:kind==='far'?[7.2,.06,24]:[4.85,.21,5]
      const yaw=site.id==='cutaway'?0:site.axis==='x'?-sign*Math.PI/2:sign===1?Math.PI:0
      const sx=Math.sin(yaw),sz=Math.cos(yaw),side=kind==='hidden'?0:1.75
      chase.distance=distance
      await go(site.x+back*sx+side*sz,site.z+back*sz-side*sx,yaw,pitch)
      await Promise.all(terrain.pending.values())
      render()
      const [width,height]=[renderer.domElement.width,renderer.domElement.height]
      const point=(across,along)=>{
        const x=site.x+(site.axis==='x'?across:along),z=site.z+(site.axis==='z'?across:along)
        return cam.position.clone().set(x,terrain.ground.at(x,z),z)
      }
      const project=(a,b)=>{
        const v=point(a,b).project(cam)
        return [(1+v.x)*width/2,(1-v.y)*height/2]
      }
      const band=(a,b,h=1)=>[project(a,-h),project(b,-h),project(b,h),project(a,h)]
      return {camera:cam.position.toArray(),player:[p.x,p.y,p.z],blocked:phys.blocked(p.x,p.y+.2,p.z),
        yaw,pitch,arm:chase.arm,fov:cam.fov,range:point(0,0).distanceTo(cam.position),
        size:[width,height],target:project(0,0),line:[project(0,-1.5),project(0,1.5)],
        boxes:{seam:band(-.2,.2),minus:band(-1,-.6),plus:band(.6,1),centre:band(-.035,.035,.035)},
        footprint:[project(1/6,0),project(0,1/6)]}
    },{site,kind,sign})
    const view={name,site,...meta}
    console.log(name,meta.target,meta.range,meta.blocked)
    for(const mode of ['base','repeat','owner','positive','alpha']){
      const image=await page.evaluate(({site,mode})=>{
        if(mode!=='base'&&mode!=='repeat')window.swap(mode,site)
        walk.render()
        return walk.renderer.domElement.toDataURL()
      },{site,mode})
      writeFileSync(out+'/'+name+'-'+mode+'.png',Buffer.from(image.split(',')[1],'base64'))
    }
    await page.evaluate(()=>window.swap('base'))
    views.push(view)
    save('views.json',views)
  }
  const walks=[]
  for(const site of cases)for(const sign of [1,-1])for(const mode of ['base','owner']){
    const record=await page.evaluate(async({site,sign,mode})=>{
      const {terrain,go,chase,p,phys,controls,update}=walk
      const yaw=site.axis==='x'?-sign*Math.PI/2:sign===1?Math.PI:0
      controls.clear()
      chase.distance=4.85
      await go(site.x+1.5*Math.sin(yaw),site.z+1.5*Math.cos(yaw),yaw,.31)
      window.swap(mode,site)
      const trace=[]
      window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
      for(let i=0;i<=72;i++){
        if(i)update(1/36)
        trace.push([p.x,p.y,p.z,terrain.ground.surface(p.x,p.z),+phys.blocked(p.x,p.y+.2,p.z)])
      }
      window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
      window.swap('base')
      return trace
    },{site,sign,mode})
    const key=site.axis==='x'?0:2
    const distance=sign*(record.at(-1)[key]-site[site.axis])
    console.log('walk',site.id,sign,mode,distance)
    walks.push({site:site.id,sign,mode,distance,record})
    save('walks.json',walks)
  }
}finally{server.close();await browser.close()}
