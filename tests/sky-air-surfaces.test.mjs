import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {columnUniforms,incident,extendColumn,surfaces} from '../src/things/sky-and-atmosphere/surface.ts'
import {aerosol,dot,unit} from '../src/things/sky-and-atmosphere/optics.ts'
import {diffuseTable} from '../src/things/sky-and-atmosphere/diffuse.ts'
import {reference} from '../tools/things/sky-and-atmosphere/reference.ts'

const sun=unit([.044363631,.658246644,.751493995])
const model=(v=30000)=>({m:aerosol(v),sun,cloud:v===150?1:0,table:diffuseTable(aerosol(v))})

test('factored surface coefficients match the nested finite integral from quay to flight',()=>{
  for(const air of [model(),model(150)]){
    for(const [h,end,range] of [[-2.957,-4.821,183],[0,0,5000],[5.7,32,61],[74,82,1000],[202,22,163],[545,0,0]]){
      const field=new Float32Array(24)
      incident(air,h,field)
      const dir=unit([range*.837,end-h,range*.547])
      const length=Math.abs((end-h)/(dir[1]||1))||Math.hypot(range*.837,range*.547)
      const want=reference(air,{dir,h,spherical:false,length}),mu=dot(dir,sun)
      const read=k=>field[k]+Math.max(0,end)/96*(field[k+12]-field[k])
      for(let c=0;c<3;c++){
        const T=Math.exp(-Math.min(80,length*read(c)))
        const I=(1-T)*(read(c+3)*(1+mu*mu)+read(c+6)/(1.64-1.6*mu)**1.5+read(c+9))
        assert.ok(Math.abs(T-want.T[c])<.001,String([h,end,T,want.T[c]]))
        assert.ok(Math.abs(I-want.I[c])<.003,String([h,end,I,want.I[c]]))
      }
    }
  }
})

test('room holes and outdoor covered space do not become sealed volumes',()=>{
  const ring=d=>[[-d,-d],[-d,d],[d,d],[d,-d]]
  const rooms={active:{outer:ring(10),holes:[ring(2)],world:(x,z)=>[x+5,z],y:3,h:4}}
  const {uniforms,prepare}=columnUniforms(rooms),air=model()
  for(const [x,y,count] of [[0,5,8],[5,5,0],[1,8,0],[24,5,0],[10,4,8]]){
    prepare(air,{x,y,z:0})
    assert.equal(uniforms.columnEdges.value,count)
  }
})

test('late bindings run once after owner coverage and before conversion, preserving depth programs',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),sky=new T.Mesh(),mesh=new T.Mesh()
  const material=new T.MeshLambertMaterial()
  const original=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','if(false)discard;')}
  material.onBeforeCompile=original
  const source=()=>({...T.ShaderLib.lambert,uniforms:{}})
  let compiled
  const direct=(_c,_s,_g,m)=>{
    compiled=source();m.onBeforeCompile(compiled,renderer)
  }
  const renderer={renderBufferDirect:direct,properties:{get:()=>({})}}
  const binding=surfaces(renderer,scene,sky,{})
  const draw=(c=camera,o=mesh,m=material)=>renderer.renderBufferDirect(c,scene,mesh.geometry,m,o,null)
  try{
    binding.bind(model(),camera.position)
    draw()
    const s=compiled.fragmentShader
    assert.ok(s.includes('if(false)discard;'))
    assert.ok(s.indexOf('discard;')<s.indexOf('throughAir(gl_FragColor'))
    assert.ok(s.indexOf('throughAir(gl_FragColor')<s.indexOf('#include <colorspace_fragment>'))
    assert.equal(s.match(/throughAir\(gl_FragColor/g)?.length,1)
    assert.ok(!s.includes('#include <fog_fragment>'))
    assert.equal(material.onBeforeCompile,original)
    for(const args of [[camera,sky],[new T.OrthographicCamera()],[camera,mesh,new T.MeshDepthMaterial()]]){
      draw(...args);assert.ok(!compiled.fragmentShader.includes('throughAir'))
    }
    binding.bind();draw();assert.ok(!compiled.fragmentShader.includes('throughAir'))
  }finally{binding.stop()}
  assert.equal(renderer.renderBufferDirect,direct)
  const additive=source()
  extendColumn(additive,true)
  assert.ok(additive.fragmentShader.includes('#define COLUMN_ADDITIVE'))
})

test('the overview links the outdoor shader without changing later material compilers or fog',()=>{
  const scene=new T.Scene(),sheet=new T.Scene(),camera=new T.PerspectiveCamera()
  const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial())
  const m=mesh.material,owner=m.onBeforeCompile,key=m.customProgramCacheKey
  const fog=sheet.fog=new T.FogExp2()
  sheet.add(mesh)
  let linked,drawn,target,fail=false
  const renderer={
    extensions:{has:name=>name==='KHR_parallel_shader_compile'},properties:{get:()=>({})},
    compile(s,c,into){
      assert.equal(s,sheet);assert.equal(c,camera);assert.equal(s.fog,null);assert.equal(into,target)
      linked=m.customProgramCacheKey()
      if(fail)throw Error('link interrupted')
    },
    renderBufferDirect(){drawn=m.customProgramCacheKey()}
  }
  const binding=surfaces(renderer,scene,new T.Mesh(),{})
  try{
    assert.equal(binding.linkFlight(sheet,camera),false)
    assert.equal(linked,undefined)
    binding.bind(model(),camera.position)
    assert.equal(binding.linkFlight(sheet,camera),true)
    assert.notEqual(linked,key.call(m))
    // Meshes that will join the street take its lights.
    target=scene
    binding.linkFlight(sheet,camera,scene)
    target=undefined
    assert.equal(sheet.fog,fog)
    binding.worlds.add(sheet)
    renderer.renderBufferDirect(camera,sheet,mesh.geometry,m,mesh,null)
    assert.equal(linked,drawn)
    fail=true
    assert.throws(()=>binding.linkFlight(sheet,camera),/link interrupted/)
    assert.equal(m.onBeforeCompile,owner)
    assert.equal(m.customProgramCacheKey,key)
    assert.equal(sheet.fog,fog)
  }finally{binding.stop()}
})
