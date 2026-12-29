import assert from 'node:assert/strict'
import test from 'node:test'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {RepeatWrapping,SRGBColorSpace,Texture,ShaderLib} from 'three'
import {Graphics} from '../src/graphics.ts'
import {surfaceLayers} from '../src/surface-layers.ts'
import {bindMaterial,uniforms} from '../src/things/ambient-light-and-occlusion/shader.ts'

function canvas(t){
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  globalThis.document={createElement:()=>createCanvas(1,1)}
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else delete globalThis.document
  })
}

function map(image,anisotropy=4){
  const source=new Texture(image)
  source.wrapS=source.wrapT=RepeatWrapping
  source.colorSpace=SRGBColorSpace
  source.anisotropy=anisotropy
  return source
}

test('a layer retains the source orientation and never inherits a previous layer through clear pixels',t=>{
  canvas(t)
  const image=createCanvas(1,2),ctx=image.getContext('2d')
  ctx.fillStyle='red';ctx.fillRect(0,0,1,1)
  ctx.fillStyle='blue';ctx.fillRect(0,1,1,1)
  const a=map(image),b=map(createCanvas(1,2))
  const red=[255,0,0,255],blue=[0,0,255,255],clear=Array(8).fill(0)
  for(const flip of [true,false]){
    a.flipY=b.flipY=flip
    const packed=surfaceLayers(a,b)
    assert.equal(packed.flipY,false)
    assert.deepEqual([...packed.image.data],flip?[...blue,...red,...clear]:[...red,...blue,...clear])
  }
})

test('incompatible images and sampling settings cannot silently share a sampler',()=>{
  const a=map(createCanvas(4,4))
  for(const b of [new Texture(),map(createCanvas(4,2)),map(a.image,8),new Texture(a.image),
    Object.assign(map(a.image),{flipY:false}),Object.assign(map(a.image),{generateMipmaps:false})]){
    assert.throws(()=>surfaceLayers(a,b),/Mismatched surface layers/)
  }
})

test('the shipped maps retain resolution, color, filtering and independent wrapping',async t=>{
  canvas(t)
  for(const [edge,aniso,...names] of [[1024,8,'asphalt','pavers','walk'],[512,4,'weave','counter','terrazzo','bark'],[512,4,'gravel','earth','cement']]){
    const maps=await Promise.all(names.map(async name=>map(await loadImage('public/assets/'+name+'.webp'),aniso)))
    const packed=surfaceLayers(...maps)
    assert.deepEqual([packed.image.width,packed.image.height,packed.image.depth],[edge,edge,names.length])
    for(const k of ['wrapS','wrapT','colorSpace','minFilter','magFilter','generateMipmaps','anisotropy'])assert.equal(packed[k],maps[0][k])
    const ctx=createCanvas(edge,edge).getContext('2d')
    for(const [i,source] of maps.entries()){
      ctx.drawImage(source.image,0,0)
      for(const y of [0,edge/2,edge-1]){
        const offset=4*edge*(i*edge+edge-1-y)
        assert.deepEqual(packed.image.data.subarray(offset,offset+4*edge),new Uint8Array(ctx.getImageData(0,y,edge,1).data))
      }
    }
    packed.dispose()
  }
})

test('terrain and wall variants use one sampler per set of compatible surfaces',()=>{
  const gfx=new Graphics()
  gfx.textures.finishMaps=new Texture()
  gfx.textures.pavingMaps=new Texture()
  for(const ground of [true,false]){
    const material=gfx.material(ground?new Texture():undefined)
    const shader={...ShaderLib.lambert,uniforms:{}}
    material.onBeforeCompile(shader)
    assert.equal(shader.uniforms.finishMaps.value,gfx.textures.finishMaps)
    assert.equal(shader.uniforms.pavingMaps?.value,ground?gfx.textures.pavingMaps:undefined)
    assert.doesNotMatch(shader.fragmentShader,/\b(road|paver|walk|cloth|table|terrazzo|bark)Tex\b/)
    assert.equal(shader.fragmentShader.match(/sampler2DArray finishMaps/g)?.length,1)
    assert.equal(shader.fragmentShader.match(/sampler2DArray pavingMaps/g)?.length??0,ground?1:0)
    // The exterior variant also needs slots for both frost and the fog
    // coating on trees, even when the ground plane isn't being drawn.
    const release=bindMaterial(material,uniforms(),false)
    const lit={...ShaderLib.lambert,uniforms:{}}
    material.onBeforeCompile(lit)
    assert.match(lit.fragmentShader,/sampler2DArray ambientSoil/)
    assert.doesNotMatch(lit.fragmentShader,/texture2D\((street|earth|stone|bark)Tex,/)
    assert.match(lit.fragmentShader,/barkAt\(vec2 p\).*finishMaps,vec3\(p,3\./)
    release()
    material.dispose()
  }
})

test('terrain polygon coordinates use constant storage for dynamic indexing',()=>{
  const gfx=new Graphics()
  const material=gfx.material(new Texture())
  const shader={...ShaderLib.lambert,uniforms:{}}
  material.onBeforeCompile(shader)
  const rings=shader.fragmentShader.split('\n').filter(line=>/\bvec2 ring\[/.test(line))
  assert.ok(rings.length>1,'Expected court and lot polygons')
  for(const line of rings)assert.match(line,/^\s*const vec2 ring\[/)
  material.dispose()
})
