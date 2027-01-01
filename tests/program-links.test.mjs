import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {runInNewContext} from 'node:vm'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import {registerHooks} from 'node:module'
import {build} from 'esbuild'
import {contextDisposals,earlyPrograms} from '../tools/three-disposals.mjs'
import {pack,version} from '../tools/early-programs.mjs'
import {seal} from '../tools/build.mjs'
import {prelink} from '../src/program-links.ts'

const entry=import.meta.resolve('three')
const result=await build({entryPoints:['three'],plugins:[contextDisposals()],bundle:true,
  minify:true,target:['es2022','safari16'],format:'esm',write:false})
const hook=registerHooks({load(url,context,next){
  if(url===entry)return {format:'module',shortCircuit:true,source:result.outputFiles[0].text}
  return next(url,context)
}})
const T=await import(entry).finally(()=>hook.deregister())

// A driver that links in the background and finishes when told to.
function device({parallel=true,broken=()=>false}={}){
  const canvas=Object.assign(new EventTarget(),{width:10,height:10,style:{}})
  let epoch=0,lost=false,token=0
  const links=[],queried=[],deleted=[]
  const own=(h,what)=>{
    assert(h,'missing '+what)
    assert.equal(h.epoch,epoch,'stale '+what)
    assert(!h.dead,'deleted '+what)
  }
  const gl=new Proxy({
    canvas,isContextLost:()=>lost,getContextAttributes:()=>({alpha:true}),
    getExtension:name=>name==='EXT_color_buffer_float'?{}:parallel&&name==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:-5}:null,
    getParameter(k){
      if(k===gl.VERSION)return 'WebGL 2.0'
      return k===gl.VIEWPORT||k===gl.SCISSOR_BOX?[0,0,10,10]:k===gl.MAX_TEXTURE_SIZE?4096:16
    },
    getShaderPrecisionFormat:()=>({precision:23}),
    createShader:type=>({epoch,type}),shaderSource(s,text){s.text=text},
    createProgram:()=>({epoch,parts:[]}),attachShader(p,s){own(p,'program');own(s,'shader');p.parts.push(s)},
    bindAttribLocation(p,i,name){p.first=name},
    linkProgram(p){own(p,'program');p.source=p.parts.map(s=>s.text);p.linked=true;links.push(p)},
    getProgramParameter(p,k){
      if(lost)return null
      own(p,'program')
      if(k===-5)return !!p.done
      if(k===gl.LINK_STATUS){p.done=true;return !broken(p)}
      return 0
    },
    getProgramInfoLog(p){own(p,'program');queried.push(p);p.done=true;return broken(p)?'bad':''},
    getShaderInfoLog(s){own(s,'shader');return ''},getShaderSource:s=>s.text,
    deleteProgram(p){if(!lost){own(p,'program');p.dead=true;deleted.push(p)}},
    deleteShader(s){if(!lost){own(s,'shader');s.dead=true}},
    getUniformLocation:()=>null,getAttribLocation:()=>-1,getUniformBlockIndex:()=>0,getError:()=>0
  },{get(o,k){
    if(k in o)return o[k]
    if(typeof k!=='string')return
    if(/^[A-Z0-9_]+$/.test(k))return o[k]=++token
    return o[k]=k.startsWith('create')?()=>({epoch}):()=>{}
  }})
  const previous=globalThis.self
  globalThis.self={cancelAnimationFrame(){}}
  let renderer
  try{renderer=new T.WebGLRenderer({canvas,context:gl})}finally{
    if(previous===undefined)delete globalThis.self
    else globalThis.self=previous
  }
  return {gl,renderer,links,queried,deleted,
    lose(){lost=true;canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}))},
    restore(){epoch++;lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'))}}
}
function world(n=3,name=i=>'p'+i){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),g=new T.BoxGeometry()
  camera.position.z=4
  for(let i=0;i<n;i++)scene.add(new T.Mesh(g,new T.ShaderMaterial({
    vertexShader:'void main(){gl_Position=vec4(position,1.);}',fragmentShader:`void main(){gl_FragColor=vec4(${i}.);} // ${name(i)}`})))
  const bent=g.clone()
  bent.morphAttributes.position=[bent.attributes.position.clone()]
  scene.add(new T.Mesh(bent,new T.MeshBasicMaterial()))
  return {scene,camera,draw:r=>r.render(scene,camera)}
}
// What the build does: watch one visit and keep what it linked.
function recorded(w){
  const d=device()
  w.draw(d.renderer)
  return {build:'a',...pack(d.links.map(p=>[...p.source,3,...p.first?[p.first]:[]]))}
}
const turn=()=>new Promise(r=>setImmediate(r))
const attach=(d,list,phone=false)=>d.renderer.earlyPrograms=prelink(d.renderer,phone,'a',Promise.resolve(list))
async function finish(d,early){
  const done=early.settled()
  for(const p of d.links)p.done=true
  await done
}

test('a packed list reproduces every source exactly',()=>{
  const programs=[['a\nb\n\nc','x\nb\nc'],['a\nb\n\nc','x\nb\n\nc\n','position'],['','x'],['b\nb\nb','c\na']]
  const {blocks,shaders,programs:out}=pack(programs)
  const text=shaders.map(s=>s.map(i=>blocks[i]).join('\n'))
  assert.deepEqual(out.map(([v,f,...first])=>[text[v],text[f],...first]),programs)
})

test('the first draw uses the programs linked early and links nothing itself',async()=>{
  const w=world(),list=recorded(w),d=device(),early=attach(d,list)
  await turn()
  assert.equal(d.links.length,4)
  await finish(d,early)
  const ready=[...d.links]
  w.draw(d.renderer)
  assert.equal(d.links.length,4)
  assert.deepEqual(new Set(d.renderer.info.programs.map(p=>p.program)),new Set(ready))
  assert.deepEqual(early.counts,{listed:4,linked:4,used:4,missed:0,failed:0})
  assert.equal(ready.filter(p=>p.first==='position').length,1)
  early.stop()
  assert.equal(d.deleted.length,0,'a program in use was freed')
  w.draw(d.renderer)
})

test('a phone and a desktop each link only their own programs',async()=>{
  const w=world(),list=recorded(w)
  list.programs.forEach((p,i)=>{p[2]=[1,2,3,3][i]})
  for(const phone of [false,true]){
    const d=device(),early=attach(d,list,phone)
    await turn();await finish(d,early)
    w.draw(d.renderer)
    assert.deepEqual(early.counts,{listed:3,linked:3,used:3,missed:1,failed:0})
    early.stop()
  }
})

test('the list of another build is ignored',async()=>{
  const w=world(),d=device(),early=attach(d,{...recorded(w),build:'b'})
  await turn();await early.settled()
  assert.equal(d.links.length,0)
  w.draw(d.renderer)
  assert.equal(d.links.length,4)
  early.stop()
})

test('the recorder finds the version that the page asks for',()=>{
  const page=readFileSync(new URL('../index.html',import.meta.url),'utf8').replaceAll('__BUILD__','0123456789ab')
  assert.equal(version(page),'0123456789ab')
  assert.throws(()=>version('<script src="main.js"></script>'))
})

test('a list recorded after the build is asked for by its own version',async t=>{
  const root=mkdtempSync(join(tmpdir(),'program-links-')),sha=v=>createHash('sha256').update(v).digest('hex').slice(0,12)
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  mkdirSync(join(root,'assets'))
  const read=name=>readFileSync(join(root,name),'utf8'),pages=[]
  for(const [name,text] of [['main.js','main'],['main.css','css'],['assets/other.json','other']])writeFileSync(join(root,name),text)
  for(const list of ['{"build":""}','{"build":"'+sha('main')+'"}']){
    // The recorder writes its file some time after the build compressed the last one.
    await new Promise(done=>setTimeout(done,20))
    writeFileSync(join(root,'assets/programs.json'),list)
    seal(root)
    const page=read('index.html'),listed=read('assets/versions.js'),box={};runInNewContext(listed,box)
    assert.deepEqual({...box.assetVersions['/assets/']},{'other.json':sha('other'),'programs.json':sha(list)})
    assert(page.includes('assets/versions.js?v='+sha(listed)))
    assert.equal(version(page),sha('main'))
    for(const name of ['index.html','assets/versions.js','assets/programs.json']){
      assert.equal(gunzipSync(readFileSync(join(root,name+'.gz'))).toString(),read(name),name)
      assert.equal(brotliDecompressSync(readFileSync(join(root,name+'.br'))).toString(),read(name),name)
    }
    pages.push(page)
  }
  assert.notEqual(pages[0],pages[1])
})

test('sources that a browser builds differently change nothing but their own cost',async()=>{
  const w=world(),d=device(),early=attach(d,recorded(world(3,i=>'old'+i)))
  await turn();await finish(d,early)
  w.draw(d.renderer)
  assert.equal(early.counts.missed,3)
  assert.equal(d.renderer.info.programs.length,4)
  for(const {program} of d.renderer.info.programs)assert(program.linked&&!program.dead)
  early.stop();early.stop()
  assert.equal(d.deleted.length,3)
  w.draw(d.renderer)
})

test('without background linking the usual path is untouched',async()=>{
  const w=world(),list=recorded(w),d=device({parallel:false}),early=attach(d,list)
  await turn()
  assert.equal(d.links.length,0)
  await early.settled()
  w.draw(d.renderer)
  assert.equal(d.links.length,4)
  assert.equal(early.counts.linked,0)
})

test('few programs link at once, in the order of their first use',async()=>{
  const w=world(40),list=recorded(w),d=device(),early=attach(d,list)
  await turn()
  assert.equal(d.links.length,16)
  let over=false
  const done=early.settled().then(()=>{over=true})
  d.links[3].done=true
  while(d.links.length<17)await new Promise(r=>setTimeout(r,5))
  assert.equal(d.links.length,17)
  assert(!over)
  const poll=setInterval(()=>{for(const p of d.links)p.done=true},1)
  await done;clearInterval(poll)
  assert.equal(d.links.length,41)
  const text=list.shaders.map(s=>s.map(i=>list.blocks[i]).join('\n'))
  assert.deepEqual(d.links.map(p=>p.source[1]),list.programs.map(p=>text[p[1]]))
})

test('a program Three already linked is not linked again',async()=>{
  const w=world(),list=recorded(w),d=device()
  let deliver
  const early=d.renderer.earlyPrograms=prelink(d.renderer,false,'a',new Promise(r=>{deliver=r}))
  await early.settled()
  w.draw(d.renderer)
  deliver(list)
  await turn()
  assert.equal(d.links.length,4)
  assert.equal(early.counts.missed,4)
  early.stop()
})

test('Three reports a broken program itself',async()=>{
  const w=world(),list=recorded(w),broken=p=>p.source[1].includes('p1'),d=device({broken}),early=attach(d,list)
  await turn();await finish(d,early)
  assert.equal(early.counts.failed,1)
  const errors=[]
  d.renderer.debug.onShaderError=(gl,p)=>errors.push(p)
  w.draw(d.renderer)
  assert.equal(errors.length,1)
  assert.equal(d.links.length,5)
  assert.equal(errors[0],d.links[4])
})

test('a lost context drops the early programs and the boot goes on',async()=>{
  const w=world(),list=recorded(w),d=device(),early=attach(d,list)
  await turn()
  const held=early.settled()
  d.lose()
  await held
  d.restore()
  w.draw(d.renderer)
  assert.equal(d.links.length,8)
  for(const {program} of d.renderer.info.programs)assert(d.links.indexOf(program)>=4)
  early.stop()
})

test('a driver that stops making progress does not hold the first draw forever',async t=>{
  const w=world(),list=recorded(w),d=device()
  let now=0
  t.mock.method(performance,'now',()=>now)
  t.mock.timers.enable({apis:['setTimeout']})
  const early=attach(d,list)
  await turn()
  let over=false
  early.settled().then(()=>{over=true})
  for(now=0;now<19000;now+=20)t.mock.timers.tick(20)
  await turn();assert(!over)
  for(;now<21000;now+=20)t.mock.timers.tick(20)
  await turn();assert(over)
  // Three takes the same program and waits for it, as it always did.
  w.draw(d.renderer)
  assert.equal(d.links.length,4)
  early.stop()
})

test('a missing or damaged list is only a warning',async t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  for(const list of [Promise.reject(Error('404')),Promise.resolve({build:'a'}),Promise.resolve(null)]){
    const w=world(),d=device(),early=d.renderer.earlyPrograms=prelink(d.renderer,false,'a',list)
    await turn();await early.settled()
    w.draw(d.renderer)
    assert.equal(d.renderer.info.programs.length,4)
  }
  assert.equal(warn.mock.callCount(),3)
})

test('a changed Three.js stops the build',()=>{
  const source=readFileSync(new URL('./three.module.js',entry),'utf8')
  assert.throws(()=>earlyPrograms(source.replace('gl.linkProgram( program );','')),/program adapter/)
})
