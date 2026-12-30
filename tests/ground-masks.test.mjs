import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Graphics} from '../src/graphics.ts'
import {dropLandUpload,identifyLand,landBitmap,surveyLand} from '../src/things/ground-surfaces/masks.ts'
import {clipSurfaces} from '../src/things/level-of-detail/clip.ts'
import {noGreen} from '../tools/land-masks.mjs'

const read=name=>readFileSync('public/assets/land/'+name+'.png')
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
test('only a plain zero-green land PNG qualifies',()=>{
 const clear=read('2_-3'),painted=read('1_-3')
 assert.equal(noGreen(clear),true)
 assert.equal(noGreen(painted),false)
 assert.equal(noGreen(clear.subarray(0,clear.length-5)),false)
 const changed=Buffer.from(clear)
 changed[28]=1
 assert.equal(noGreen(changed),false)
})

function scene({wrong=false,central=false,packed=false,bitmap=false}={}){
 const image=bitmap?{width:1540,height:1540,close(){this.width=this.height=0}}:{width:1540,height:1540,src:'blob:tile'}
 const texture=bitmap?landBitmap(image):new T.Texture(image)
 texture.needsUpdate=true
 const clear=digest(read('2_-3'))
 identifyLand(texture,wrong?digest(read('1_-3')):clear,new Set([clear]))
 texture.anisotropy=4
 const material=new Graphics().material(texture)
 const camera=new T.PerspectiveCamera(60,1,.1,1500)
 const x=central?0:550
 function look(at=x){
  camera.position.set(at,16,12)
  camera.lookAt(at,0,0);camera.updateMatrixWorld()
 }
 look()
 const world=new T.Scene(),g=new T.BufferGeometry()
 // Point 3 is an unused unresolved rim vertex. In the packed case
 // alternate 64-triangle blocks lie 40 metres to the east.
 g.setAttribute('position',new T.Float32BufferAttribute([
  x,0,0,x+1,0,0,x,0,1,x,0,2,x+40,0,0,x+41,0,0,x+40,0,1],3))
 g.setAttribute('surface',new T.Uint8BufferAttribute([1,11,7,0,1,11,7],1))
 g.setIndex(Array.from({length:192*32},(_,i)=>i%3+(packed&&Math.floor(i/192)%2?4:0)))
 const mesh=new T.Mesh(g,material)
 surveyLand(mesh)
 world.add(mesh)
 const shader={...T.ShaderLib.lambert,uniforms:{}}
 material.onBeforeCompile(shader,{})
 const uniform=shader.uniforms.maskTex
 let count=0,last
 const renderer={renderBufferDirect(camera,scene,geo){
  count++
  renderer.compile?.(geo)
  last=uniform.value
  if(renderer.fail)throw Error('lost draw')
  renderer.first=geo.index.array[geo.drawRange.start]
  geo.index.clearUpdateRanges()
 }}
 clipSurfaces(renderer)
 function upload(){
  for(const a of Object.values(mesh.geometry.attributes))a.onUploadCallback()
 }
 function draw(pass=material){
  const before=count
  mesh.updateMatrixWorld()
  renderer.renderBufferDirect(camera,world,mesh.geometry,pass,mesh,null)
  assert.equal(count,before+1)
  assert.equal(uniform.value,texture)
  return last
 }
 return {draw,look,upload,texture,renderer,uniform,g,mesh}
}

test('resolved outer faces bind the empty texture only during submission',()=>{
 const {draw,upload,texture,renderer,uniform}=scene()
 upload()
 assert.equal(draw(),null)
 assert.equal(draw(new T.MeshDepthMaterial()),texture)
 renderer.fail=true
 assert.throws(()=>draw(),/lost draw/)
 assert.equal(uniform.value,texture)
 renderer.fail=false
 upload()
 assert.equal(draw(),null)
})
test('painted, central and unverified tiles keep their land texture',()=>{
 for(const args of [{central:true},{wrong:true}]){
  const other=scene(args)
  other.upload()
  assert.equal(other.draw(),other.texture)
 }
 const s=scene()
 assert.equal(s.draw(),s.texture)
})
test('a new context must upload both original vertex attributes',()=>{
 for(const refit of ['both','one','none']){
  const s=scene()
  s.upload();assert.equal(s.draw(),null)
  s.renderer.properties={}
  if(refit==='both')s.upload()
  if(refit==='one')s.g.attributes.position.onUploadCallback()
  assert.equal(s.draw(),refit==='both'?null:s.texture)
 }
})
test('a refit or source edit cannot borrow an earlier upload decision',()=>{
 for(const edit of [
  ({mesh})=>{mesh.position.x=1},
  ({mesh,g})=>{mesh.geometry=g.clone()},
  ({g})=>g.setIndex(g.index.clone()),
  ({g})=>{g.index.array=g.index.array.slice()},
  ({g})=>{g.index.setX(0,3);g.index.needsUpdate=true},
  ({g})=>g.setAttribute('position',g.attributes.position.clone()),
  ({g})=>g.setAttribute('surface',g.attributes.surface.clone()),
  ({g})=>{g.attributes.surface.normalized=true},
  ({g})=>{g.attributes.surface.needsUpdate=true},
  ({g})=>{g.attributes.position.needsUpdate=true},
  ({texture})=>{texture.image.src='blob:next'},
  ({texture})=>{texture.source=new T.Source(texture.image)},
  ({texture})=>{texture.colorSpace=T.SRGBColorSpace},
  ({texture})=>{texture.image.currentSrc='blob:replacement'},
  ({texture})=>{texture.needsUpdate=true},
  ({texture})=>{texture.mipmaps.push({})},
 ]){
  const s=scene()
  s.upload()
  assert.equal(s.draw(),null)
  edit(s)
  assert.equal(s.draw(),s.texture,String(edit))
 }
})
test('a verified ImageBitmap stays usable after a GPU eviction but cannot vouch for a replacement',()=>{
 const s=scene({bitmap:true})
 s.upload()
 assert.equal(s.draw(),null)
 dropLandUpload(s.texture)
 s.upload()
 assert.equal(s.draw(),null)
 const old=s.texture.image
 assert.equal(old.width,1540)
 s.texture.image={width:1540,height:1540}
 assert.equal(s.draw(),s.texture)
 s.texture.dispose()
 assert.equal(old.width,0)
 const painted=scene({bitmap:true,wrong:true})
 painted.upload()
 assert.equal(painted.draw(),painted.texture)
 painted.texture.dispose()
})
test('every upload, including restoration, checks the bytes before late substitutions',()=>{
 for(const restore of [false,true])for(const column of ['position','surface','index']){
  const s=scene()
  if(restore){s.upload();assert.equal(s.draw(),null)}
  const a=column==='index'?s.g.index:s.g.attributes[column]
  const saved=a.array[0]
  a.array[0]=column==='index'?3:0
  s.upload()
  // Three transfers position and surface before onBeforeRender, but
  // transfers the index later, inside renderBufferDirect.
  if(column!=='index')a.array[0]=saved
  assert.equal(s.draw(),s.texture,column)
 }
})

test('late shader compiler edits cannot borrow an earlier index decision',()=>{
 for(const packed of [false,true])for(const edit of ['bytes','buffer','source','read']){
  const s=scene({packed})
  s.upload()
  s.renderer.compile=g=>{
   if(edit==='bytes')g.index.array[0]=3
   if(edit==='buffer')g.setIndex(g.index.clone())
   if(edit==='source')g.setAttribute('surface',g.attributes.surface.clone())
   if(edit==='read'){void s.uniform.value;g.index.array[0]=3}
  }
  assert.equal(s.draw(),s.texture,edit)
  s.renderer.compile=undefined
  assert.equal(s.draw(),s.texture,edit)
 }
})
test('newly packed source blocks can expose a formerly unused vertex',()=>{
 for(const shadow of [false,true]){
  const s=scene({packed:true})
  s.upload()
  assert.equal(s.draw(),null)
  assert.equal(s.renderer.first,0)
  s.g.index.array[192]=3
  s.look(590)
  if(shadow)s.draw(new T.MeshDepthMaterial())
  assert.equal(s.draw(),s.texture)
  assert.equal(s.renderer.first,3)
 }
})

test('the weather and material shaders ignore alpha and reset resolved weights after lawn selection',()=>{
 const gfx=new Graphics(),m=gfx.material(new T.Texture())
 for(const detailed of [false,true])for(const weather of [false,true]){
  gfx.finishes.update(detailed?{pack:{arrays:[new T.Texture(),new T.Texture()]}}:undefined)
  gfx.surfaceStage.set(weather?{report:assert.fail}:undefined)
  const shader={...T.ShaderLib.lambert,uniforms:{}}
  m.onBeforeCompile(shader,{})
  const f=shader.fragmentShader
  assert.match(shader.vertexShader,/flat varying float vSurface;/)
  assert.match(f,/if\(vSurface==0\.&&groundMask\.a<\.483\)discard;/)
  assert.equal((f.match(/\bgroundMask\b/g)??[]).length,3)
  const before=f.slice(f.indexOf('vec4 groundMask='),f.indexOf('float substrate=vSurface;'))
  assert.equal(before.includes('if(r*g*b==0.)lawn='),detailed)
  assert.equal(f.includes('swFilm'),weather&&detailed)
  assert.match(f,/if\(substrate>0\.\)\{\s*r=float\([^;]+\);\s*g=float\([^;]+\);\s*b=float\([^;]+\);/)
  // Revisit the area proof if another pavement can introduce green
  // outside the rack, campus walks, courtyard or mall boundaries.
  assert.ok(before.includes('vec2 physics=p-vec2(-18.5020,-259.8399);'))
  assert.ok(before.includes('vec2 languages=p-vec2(-79.6300,121.4383);'))
  assert.ok(before.includes('vec2 bay=vec2(dot(p-vec2(-69.2000,22.7000)'))
  const guards=[]
  let depth=0,guard=''
  for(const raw of before.split('\n')){
   const line=raw.split('//')[0].trim()
   if(!depth)guard=line.split('{')[0]
   if(/(?<![\w.])g\s*(?:[-+\/]=|=(?!=|0\.;|weights\.g))/.test(line)||line.includes('if(g>.001'))guards.push(guard)
   depth+=(line.match(/{/g)??[]).length-(line.match(/}/g)??[]).length
  }
  assert.deepEqual(guards,[
   'if(bay.x>-1.5&&bay.x<12.8000&&bay.y>2.1000&&bay.y<7.)',
   'if(physics.x>-66.0000&&physics.x<-38.5000&&physics.y>202.9000&&physics.y<206.5000)',
   'if(physics.x>-87.5000&&physics.x<-38.5&&physics.y>202.9000&&physics.y<235.)',
   'if(languages.x>-47.&&languages.x<-29.&&languages.y>11.&&languages.y<40.)',
   'if(p.x>72.&&p.x<104.5&&p.y>113.&&p.y<132.)',
   'if(p.x>53.0000&&p.x<151.7807&&p.y>151.2500&&p.y<281.7000)',
   'if(g>.02&&b>.02&&g+b<1.3&&p.x>96.&&p.x<160.&&p.y>96.&&p.y<148.)',
   ...Array(3).fill('if(p.x>13.&&p.x<151.&&p.y>4.&&p.y<141.)')
  ])
 }
})
