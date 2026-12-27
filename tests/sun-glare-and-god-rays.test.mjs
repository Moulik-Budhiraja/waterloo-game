import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,PerspectiveCamera,Vector3} from 'three'
import {optics,kernel,radial} from '../src/things/sun-glare-and-god-rays/optics.ts'
import {lifecycle} from '../src/things/sun-glare-and-god-rays/lifecycle.ts'
import {tileReach,tileSize} from '../src/things/sun-glare-and-god-rays/column.ts'

test('the solar passes share a live aperture without cloning render targets',async t=>{
  const {pipeline}=await import('../src/things/sun-glare-and-god-rays/gpu.ts')
  const warn=t.mock.method(console,'warn'),passes=[]
  let target=null
  const renderer={capabilities:{maxTextures:16,maxVertexTextures:16},
    getContext:()=>({checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,getProgramParameter:()=>true}),
    getRenderTarget:()=>target,setRenderTarget:value=>{target=value},
    compile:mesh=>passes.push([mesh.material.uniforms.samplesMap.value,target.texture]),
    properties:{get:()=>({currentProgram:{program:{}}})}}
  const p=pipeline({renderer,lens:{pass:{},grade:{vertexShader:''}}})
  t.after(p.dispose)
  assert.equal(target,null)
  assert.equal(passes.length,5) // aperture, shafts, lighting replay, occupancy and filtering
  for(const [texture,aperture] of passes)assert.equal(texture,aperture)
  assert.equal(warn.mock.callCount(),0)
})

test('only a complete cloud blanket removes the solar replay and the lens still sees direct light',async t=>{
  const {pipeline}=await import('../src/things/sun-glare-and-god-rays/gpu.ts')
  const calls=[],bindings=surfaces()
  let target=null
  const renderer={capabilities:{maxTextures:16,maxVertexTextures:16},
    getContext:()=>({checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,getProgramParameter:()=>true}),
    getRenderTarget:()=>target,setRenderTarget:value=>{target=value},
    properties:{get:()=>({currentProgram:{program:{}}})},compile(){},readRenderTargetPixels(){},
    render(){calls.push(target?.texture.name)}}
  const camera=new PerspectiveCamera(),lens={camera,pass:{},grade:{vertexShader:''}}
  const uniforms={cloudiness:{value:1},replaceClouds:{value:0},airM:{value:1}}
  const source={uniforms,glass:[],snow:false,sun:[0,.2,1],T:[1,1,1],strength:0}
  const p=pipeline({renderer,lens},()=>source,{},bindings,{})
  t.after(p.dispose)
  const view={view:new Matrix4(),projection:camera.projectionMatrix,depth:{image:{width:40,height:40}},
    scene:{},gpu:{texture:{}},sun:source.sun,add(draw){target={texture:{name:'lens'}};draw()}}
  function draw(){
    calls.length=0
    p.draw(view)
    assert.equal(target,null)
    return calls.slice()
  }
  assert.deepEqual(draw(),[])
  uniforms.cloudiness.value=.999
  assert.deepEqual(draw(),['Solar aperture'])
  uniforms.cloudiness.value=1
  uniforms.replaceClouds.value=1
  assert.deepEqual(draw(),['Solar aperture'])
  uniforms.replaceClouds.value=0
  source.snow=true
  assert.deepEqual(draw(),[])
  p.inspect(true)
  assert.equal(draw()[0],'Solar aperture')
  assert.equal(p.traces.length,1)
  p.inspect(false)
  const owner=new AbortController()
  bindings.bindSurface('test',new MeshLambertMaterial(),()=>({}),owner.signal)
  assert.deepEqual(draw(),['Solar aperture'])
  owner.abort()
  assert.deepEqual(draw(),[])
  source.sun[2]=-1
  assert.deepEqual(draw(),['Solar aperture','lens'])
})

test('every contributing glare sample lies inside the tile search, including shifted and partial tiles',()=>{
  for(const [width,height,fx,fy,cx,cy] of [[844,390,312,312,422,195],[1280,720,540,520,640,360],
    [967,543,330,400,-35,644],[1179,2556,2160,1880,684,1182],[528,510,124,218,582,170]]){
    for(const [w,h,f,g,u,v] of [[width,height,fx,fy,cx,cy],[height,width,fy,fx,cy,cx]]){
      const limit=tileReach(w,f,u,h,g,v)
      assert.ok(limit>0&&limit<Math.ceil(w/tileSize))
      // Compare actual rays. Along one row the angle grows monotonically
      // in either direction, so check the first pixel of each excluded tail.
      for(let i=0;i<w;i++){
        const first=(Math.floor(i/tileSize)-limit)*tileSize
        const last=(Math.floor(i/tileSize)+limit+1)*tileSize
        for(const j of [first-1,last]){
          if(j<0||j>=w)continue
          const x=(i+.5-u)/f,z=(j+.5-u)/f
          for(const row of [0,h-1,Math.floor(h/2),Math.max(0,Math.min(h-1,Math.floor(v)))]){
            const y=(row+.5-v)/g
            const a=new Vector3(x,y,1),b=new Vector3(z,y,1)
            assert.ok(a.angleTo(b)>=Math.PI/120)
          }
        }
      }
    }
  }
  for(const f of [0,1,-100,NaN,Infinity]){
    assert.equal(tileReach(844,f,422,390,310,195),-1)
    assert.equal(tileReach(844,310,422,390,f,195),-1)
  }
})

function camera(){
  const c=new PerspectiveCamera(55,16/9,.1,1500)
  c.position.set(413.853122,9.933443,-210.832894)
  c.rotation.set(.1,2.220959409,0,'YXZ')
  c.updateMatrixWorld()
  return c
}
const white=[1,1,1]
const close=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<tol,x+' versus '+y)
test('University Avenue chase and radial anchors',()=>{
  const c=camera()
  const o=optics(c.matrixWorldInverse,c.projectionMatrix,[-.791792,.098589,.602782],[.235102,.133232,.031853])
  close(o.a,5.657932,.0001)
  close(o.b,.077636,.0001)
  for(const [i,v] of [1.353487,1.152732,.840314].entries())close(o.scale[i]*o.pixel(.5,.5),v,.0001)
  for(const [d,w] of [[0,1],[2,.43046875],[4,.196875],[8,.0875],[16,0]])close(radial(d),w)
  assert.deepEqual([0,20,40,90].map(b=>kernel(b,40)),[1,.25,0,0])
})
test('rolled off-axis projection, changed clips, half aperture and offscreen rejection',()=>{
  const c=camera()
  c.rotation.z=.42;c.near=.013;c.far=2500;c.fov=68
  c.setViewOffset(1920,1080,300,100,960,540)
  c.updateMatrixWorld()
  const sun=c.getWorldDirection(new Vector3()).toArray()
  const o=optics(c.matrixWorldInverse,c.projectionMatrix,sun,white)
  close(o.b,0,.00001)
  close(o.pixel(660/960,100/540),1,.00001)
  assert.equal(o.rays.filter(({uv})=>uv[0]>660/960).length,16)
  for(const {ray,uv} of o.rays){
    const p=ray.clone().multiplyScalar(2).add(c.position).project(c)
    close(uv[0],p.x*.5+.5);close(uv[1],p.y*.5+.5)
  }
  const reverse=optics(c.matrixWorldInverse,c.projectionMatrix,sun.map(x=>-x),white)
  assert.deepEqual(reverse.scale,[0,0,0])
  assert(reverse.rays.every(({uv})=>uv[0]<0))
})
test('singular inputs, vertical basis and horizon ramp',()=>{
  const c=camera(),v=c.matrixWorldInverse,p=c.projectionMatrix
  assert.equal(optics(v,p,[0,0,0],white),undefined)
  assert.equal(optics(new Matrix4().multiplyScalar(0),p,white,white),undefined)
  assert.equal(optics(v,p,[NaN,0,1],white),undefined)
  const zenith=optics(v,p,[0,1,0],[1,0,0])
  assert.deepEqual(zenith.Q,[1,.4,.4])
  assert(zenith.rays.every(r=>Number.isFinite(r.ray.length())))
  close(optics(v,p,[0,Math.sin(Math.PI/180),Math.cos(Math.PI/180)],white).Q[0],.5)
  assert.deepEqual(optics(v,p,[0,0,-1],white).Q,[0,0,0])
})
test('timeout, stale completion, duplicate subscriptions and stop',async()=>{
  let callback,resolve,count=0,disposed=0
  const life=lifecycle(()=>({attach(){count++;return ()=>count--},dispose(){disposed++}}),
    {after(ms,fn){assert.equal(ms,5000);callback=fn;return ()=>{callback=null}}})
  const states=[]
  const off=life.subscribe('test',s=>{assert(Object.isFrozen(s));states.push(s.status)})
  assert.throws(()=>life.subscribe('test',()=>{}))
  life.start(new Promise(ok=>{resolve=ok}))
  callback()
  assert.equal(life.current().reason,'timeout')
  life.start()
  resolve();await Promise.resolve()
  assert.equal(count,1)
  assert.deepEqual(states,['dormant','building','degraded','building','ready'])
  off();off();life.stop();life.stop();life.start()
  assert.equal(count,0);assert.equal(disposed,2);assert.equal(callback,null)
})

test('shaft coverage excludes partial, displaced and lunar shadow maps',async()=>{
  const {OrthographicCamera}=await import('three')
  const {covers}=await import('../src/things/sun-glare-and-god-rays/casters.ts')
  const c=new OrthographicCamera(-42,42,42,-42,.5,245)
  const eye=new Vector3(164.31,8,-369.23)
  const light=new Vector3(.912492,.204102,-.354544).normalize()
  c.position.copy(eye).addScaledVector(light,116)
  c.lookAt(eye)
  c.updateMatrixWorld()
  assert(covers(c,eye,light))
  assert(!covers(c,eye,light.clone().negate()))
  assert(!covers(c,eye.clone().add(new Vector3(0,14,0)),light))
  assert(!covers(c,eye.clone().addScaledVector(light,100),light))
  c.left=-28
  assert(!covers(c,eye,light))
})

test('avenue elevated observer reuses the visible shadow frustum until tilted out of bounds',async()=>{
  const {OrthographicCamera}=await import('three')
  const {covers}=await import('../src/things/sun-glare-and-god-rays/casters.ts')
  const sun=[-.791792,.098589,.602782]
  const c=camera(),light=new Vector3(...sun).normalize()
  c.position.set(410.23,32,-207.55)
  const map=new OrthographicCamera(-42,42,42,-42,.5,245)
  const target=new Vector3(410,8,-208)
  map.position.copy(target).addScaledVector(light,116)
  map.lookAt(target)
  map.updateMatrixWorld()
  function contained(){
    c.updateMatrixWorld()
    const view=optics(c.matrixWorldInverse,c.projectionMatrix,sun,white)
    return covers(map,view.eye,view.light,view)
  }
  assert(contained())
  c.rotation.x+=.2
  assert(!contained())
})

import {MeshLambertMaterial,ShaderLib} from 'three'
import {surfaces,extendSurface} from '../src/things/sun-glare-and-god-rays/surface.ts'

test('changing two-sided glass refreshes the solar uniforms without relinking the same programs',async()=>{
  const {replay}=await import('../src/things/sun-glare-and-god-rays/replay.ts')
  const {Mesh,InstancedMesh,PlaneGeometry,Scene,DoubleSide,Color}=await import('three')
  const m=new MeshLambertMaterial({transparent:true,side:DoubleSide,opacity:.7})
  const scene=new Scene(),g=new PlaneGeometry(),cam=new PerspectiveCamera()
  const rows=[new Mesh(g,m),new InstancedMesh(g,m,1)].map(object=>({object,geometry:g,material:m}))
  const refs=new Map(),owners=new Map(),generations=[]
  let links=0,fail=false,revision=0,disposals=0
  m.onBeforeCompile=s=>{s.uniforms.testRevision={value:revision}}
  let bound=null
  const renderer={
    renderLists:{get:()=>({opaque:[],transmissive:[],transparent:rows})},
    shadowMap:{enabled:true,autoUpdate:true,needsUpdate:false},autoClear:true,
    clear(){},getClearColor:()=>new Color(),setClearColor(){},getClearAlpha:()=>1,
    getRenderTarget:()=>bound,setRenderTarget:v=>{bound=v},
    render:batch=>batch.children[0].onBeforeRender(),
    renderBufferDirect(camera,batch,geometry,copy,object){
      assert.equal(copy.opacity,m.opacity)
      assert.equal(copy.side,DoubleSide)
      assert.equal(copy.fixturesOnly,m.fixturesOnly)
      assert.equal(copy.roomFinishes,m.roomFinishes)
      let owned=owners.get(copy)
      if(!owned){
        owners.set(copy,owned=new Set())
        copy.addEventListener('dispose',()=>{
          assert.ok(owners.delete(copy))
          disposals++
          for(const key of owned)refs.set(key,refs.get(key)-1)
        })
      }
      const key=copy.customProgramCacheKey()+'/'+!!object.isInstancedMesh
      if(!owned.has(key)){
        if(!refs.get(key))links++
        refs.set(key,(refs.get(key)??0)+1)
        owned.add(key)
        const program={...ShaderLib.lambert,uniforms:{}}
        copy.onBeforeCompile(program,renderer)
        generations.push(program.uniforms.testRevision.value)
        assert.equal(program.uniforms.solarOverride.value.w,m.opacity)
      }
      if(fail)throw Error('interrupted replay')
    }
  }
  const solar=replay({renderer,lens:{pass:{geometry:g}}},{role:()=>'pane'},surfaces())
  const draw=()=>solar.draw(scene,cam,{},new Vector3(1,0,0),[m],false,{})
  for(revision=0;revision<3;revision++){
    if(revision===1)m.fixturesOnly=o=>o.isInstancedMesh
    if(revision===2){delete m.fixturesOnly;m.roomFinishes=o=>o.isMesh}
    m.needsUpdate=true;m.needsUpdate=true
    m.opacity-=.1
    draw()
    assert.equal(owners.size,1)
    assert.equal(links,2)
  }
  assert.deepEqual(generations,[0,0,1,1,2,2])
  draw()
  assert.equal(disposals,2)
  m.customProgramCacheKey=()=>'new finish'
  draw()
  assert.equal(links,4)
  m.needsUpdate=true
  fail=true
  assert.throws(draw,/interrupted replay/)
  assert.equal(bound,null)
  assert.equal(renderer.autoClear,true)
  assert.equal(owners.size,1)
  assert.equal(disposals,4)
  fail=false;draw()
  m.dispose()
  assert.equal(owners.size,0)
  assert.equal(disposals,5)
  draw();solar.dispose();solar.dispose()
  assert.equal(disposals,6)
  assert.ok([...refs.values()].every(n=>n===0))
})

test('solar replay follows both shader sources and surface flags even with a fixed material key',async()=>{
  const {replay}=await import('../src/things/sun-glare-and-god-rays/replay.ts')
  const {Mesh,PlaneGeometry,Scene,DoubleSide,Color}=await import('three')
  const m=new MeshLambertMaterial({transparent:true,side:DoubleSide})
  const g=new PlaneGeometry(),object=new Mesh(g,m),scene=new Scene(),cam=new PerspectiveCamera()
  let vertex='',fragment='',pane=true,snow=false,authored=false,role='built',calls=0
  m.customProgramCacheKey=()=>'glass'
  m.onBeforeCompile=s=>{
    s.vertexShader=vertex+s.vertexShader
    s.fragmentShader=fragment+s.fragmentShader
    s.uniforms.revision={value:++calls}
  }
  const renderer={
    renderLists:{get:()=>({opaque:[],transmissive:[],transparent:[{object,geometry:g,material:m}]})},
    shadowMap:{},clear(){},getClearColor:()=>new Color(),setClearColor(){},getClearAlpha:()=>1,
    getRenderTarget:()=>null,setRenderTarget(){},render:batch=>batch.children[0].onBeforeRender(),
    renderBufferDirect(camera,batch,geometry,copy){
      const program={...ShaderLib.lambert,uniforms:{}},revision=calls+1
      copy.onBeforeCompile(program,renderer)
      const expected={vertexShader:vertex+ShaderLib.lambert.vertexShader,fragmentShader:fragment+ShaderLib.lambert.fragmentShader}
      extendSurface(expected,pane,snow||authored,role==='skyline')
      assert.equal(program.fragmentShader.includes('#define SOLAR_GLASS_ONLY'),!snow&&!authored)
      assert.equal(program.fragmentShader.includes('float solarY=0.'),!snow&&!authored)
      assert.ok(program.fragmentShader.includes('#include <alphatest_fragment>'))
      assert.equal(program.uniforms.revision.value,revision)
      assert.equal(program.vertexShader,expected.vertexShader)
      assert.equal(program.fragmentShader,expected.fragmentShader)
    }
  }
  const bindings=surfaces(),solar=replay({renderer,lens:{pass:{geometry:g}}},{role:()=>role},bindings)
  function draw(){
    m.needsUpdate=true;m.needsUpdate=true
    solar.draw(scene,cam,{},new Vector3(1,0,0),pane?[m]:[],snow,{})
  }
  draw();draw()
  vertex='// updated projection\n';draw()
  fragment='// updated finish\n';draw()
  snow=true;draw()
  pane=false;draw()
  role='skyline';draw()
  snow=false;draw()
  const remove=bindings.bindSurface('window',m,()=>({snow:.5,glass:.2,roughness:.4,transmission:0}),new AbortController().signal)
  authored=true;draw()
  remove();authored=false;draw()
  assert.equal(calls,10)
  solar.dispose()
})

test('material ownership follows abort, disposal and replacement without stale removal',()=>{
  const s=surfaces(),m=new MeshLambertMaterial(),a=new AbortController(),b=new AbortController()
  const reader=()=>({snow:.5,glass:1,roughness:.5,transmission:.25})
  const remove=s.bindSurface('roof',m,reader,a.signal)
  assert.throws(()=>s.bindSurface('other',m,reader,b.signal))
  assert.deepEqual(s.read(m,{}),reader())
  a.abort()
  assert.equal(s.size,0)
  assert.throws(()=>s.bindSurface('expired',m,reader,a.signal))
  s.bindSurface('new',m,reader,b.signal)
  remove();remove()
  assert.equal(s.size,1)
  m.dispose()
  assert.equal(s.size,0)
  s.bindSurface('reload',m,reader,b.signal)
  s.stop();b.abort()
  assert.equal(s.size,0)
})

test('source variant keeps alpha test and deformation and reads coating after deposition',()=>{
  const s={...ShaderLib.lambert}
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','vec4 swWater=swWeights(w,i,f,d,g);')
  extendSurface(s,false)
  assert.ok(s.vertexShader.indexOf('solarView=-mvPosition')>s.vertexShader.indexOf('#include <project_vertex>'))
  assert.ok(s.fragmentShader.indexOf('solarSnow=swWater.w')>s.fragmentShader.indexOf('#include <alphatest_fragment>'))
  assert.match(s.fragmentShader,/outgoingLight-totalEmissiveRadiance/)
  assert.match(s.fragmentShader,/solarGlass=0\./)
  assert.ok(!ShaderLib.lambert.fragmentShader.includes('solarGlass'))
})

import {flightBay} from '../src/things/sun-glare-and-god-rays/facade.ts'
test('replacement quads retain bay counts, not whole-wall glass',()=>{
  const block={levels:10,h:30,city:{style:'office'}}
  assert.deepEqual(flightBay(block,19.7),[96,[0,-1/3,10,10]])
  assert.deepEqual(flightBay(block,4),[0])
  assert.deepEqual(flightBay({...block,city:{style:'plant'}},25),[0])
  assert.deepEqual(flightBay({...block,city:undefined},25),[0])
  const shader={...ShaderLib.lambert}
  extendSurface(shader,false,false,true)
  assert.match(shader.fragmentShader,/glassMask\*\(1\.-dividers\)/)
  assert.match(shader.vertexShader,/solarBay=surface/)
  assert.doesNotMatch(shader.fragmentShader,/solarSnow=swWater/)
})

test('only plain opaque city faces can leave the dry reflection pass',async()=>{
  const {replay}=await import('../src/things/sun-glare-and-god-rays/replay.ts')
  const {fixturesOnly,roomFinishes}=await import('../src/fixture-surfaces.ts')
  const {Mesh,InstancedMesh,PlaneGeometry,Scene,Color,Float32BufferAttribute,Uint16BufferAttribute}=await import('three')
  const cam=new PerspectiveCamera(),scene=new Scene(),g=new PlaneGeometry(),m=new MeshLambertMaterial()
  const a=new Uint16BufferAttribute([0,1,2,256+17],1)
  g.setAttribute('surface',a)
  g.setDrawRange(0,3)
  const rows=[new Mesh(g,m),new InstancedMesh(g,m,2)].map(object=>({object,geometry:g,material:m}))
  const submitted=[]
  const renderer={
    renderLists:{get:()=>({opaque:rows,transmissive:[],transparent:[]})},
    shadowMap:{enabled:true,autoUpdate:true,needsUpdate:false},autoClear:true,
    clear(){},getClearColor:()=>new Color(),setClearColor(){},getClearAlpha:()=>1,
    getRenderTarget:()=>null,setRenderTarget(){},
    render:batch=>batch.children[0].onBeforeRender(),
    renderBufferDirect(camera,batch,geometry,copy,object){submitted.push(object)}
  }
  let role='built'
  const bindings=surfaces(),pass=replay({renderer,lens:{pass:{geometry:g}}},{role:()=>role},bindings)
  const draw=(expected,snow=false,glass=[])=>{
    submitted.length=0
    pass.draw(scene,cam,{},new Vector3(1,0,0),glass,snow,{})
    assert.equal(submitted.length,expected)
  }
  try{
    draw(2)
    m.fixturesOnly=fixturesOnly
    draw(0)
    draw(2,true)
    draw(2,false,[m])
    m.transparent=true;draw(2);m.transparent=false
    m.depthWrite=false;draw(2);m.depthWrite=true
    m.depthTest=false;draw(2);m.depthTest=true
    delete m.fixturesOnly
    m.roomFinishes=roomFinishes
    role='rooms'
    draw(0)
    const remove=bindings.bindSurface('frost',m,()=>({snow:1,glass:0,roughness:1,transmission:0}),new AbortController().signal)
    draw(2);remove();draw(0)
    for(const code of [3,12,29,30,31,32,47,69,70,90,95,98,158,159,160,161,201,515]){
      a.setX(3,256+code)
      a.needsUpdate=true
      draw(2)
    }
    a.array=new Uint16Array([0,2,20,22]);draw(0)
    a.array=new Uint16Array([0,2,20,3]);draw(2)
    g.setAttribute('surface',new Float32BufferAttribute([0,0,0,1.5],1));draw(2)
    g.deleteAttribute('surface');draw(2)
  }finally{pass.dispose();g.dispose();m.dispose()}
})
