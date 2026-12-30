import {WebGLTextures} from 'three/src/renderers/webgl/WebGLTextures.js'
import {WebGLProperties} from 'three/src/renderers/webgl/WebGLProperties.js'
import {WebGLUtils} from 'three/src/renderers/webgl/WebGLUtils.js'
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

// A fresh set of Three's texture properties models a restored WebGL context.
function upload(texture,inspect){
  const gl={TEXTURE_2D_ARRAY:35866,RGBA:6408,UNSIGNED_BYTE:5121,SRGB8_ALPHA8:35907,
    createTexture:()=>({}),deleteTexture(){},pixelStorei(){},texParameteri(){},generateMipmap(){}}
  const ext={has:()=>false}
  const state={bindTexture(){},activeTexture(){},texStorage3D(){},
    texSubImage3D(...args){inspect(args.at(-1))}}
  const info={memory:{textures:0}}
  const textures=new WebGLTextures(gl,ext,state,WebGLProperties(),{maxTextureSize:4096},WebGLUtils(gl,ext),info)
  textures.setTexture2DArray(texture,0)
  assert.equal(info.memory.textures,1)
}

test('full uploads and context restores keep exact RGBA layers without the source canvases',t=>{
  canvas(t)
  const source=createCanvas(256,256),ctx=source.getContext('2d')
  const samples=ctx.createImageData(256,256)
  for(let i=0;i<65536;i++){
    const value=i%2048
    samples.data.set([value&255,value>>8,42,255],i*4)
  }
  ctx.putImageData(samples,0,0)
  const other=createCanvas(256,256)
  const first=map(source),second=map(other)
  first.flipY=second.flipY=false
  const texture=surfaceLayers(first,second)
  source.width=other.width=1
  let calls=0
  for(let i=0;i<3;i++)upload(texture,bytes=>{
    calls++
    assert.equal(bytes.byteLength,samples.data.byteLength*2)
    assert.deepEqual(bytes.subarray(0,samples.data.length),new Uint8Array(samples.data.buffer))
    assert.ok(bytes.subarray(samples.data.length).every(b=>b===0))
  })
  assert.equal(calls,3)
  texture.dispose()
})

test('a pre-upload reader, edit or replacement keeps its original upload identity',t=>{
  canvas(t)
  const texture=surfaceLayers(map(createCanvas(256,256)))
  const view=texture.image.data
  view[1]=55
  upload(texture,bytes=>assert.equal(bytes,view))
  assert.equal(texture.image.data,view)
  assert.equal(view[1],55)
  texture.dispose()
  const changed=surfaceLayers(map(createCanvas(256,256)))
  upload(changed,()=>{})
  const replacement=new Uint8Array(256*256*4).fill(30)
  changed.image.data=replacement
  changed.needsUpdate=true
  upload(changed,bytes=>assert.equal(bytes,replacement))
  assert.equal(changed.image.data,replacement)
  changed.dispose()
})

test('high-colour images and custom upload callbacks keep ordinary writable pixel arrays',t=>{
  canvas(t)
  const image=createCanvas(256,256),ctx=image.getContext('2d')
  const changed=surfaceLayers(map(image))
  let uploaded
  changed.onUpdate=t=>{uploaded=t.image.data}
  upload(changed,()=>{})
  assert.equal(changed.image.data,uploaded)
  changed.dispose()
  const many=ctx.createImageData(256,256)
  for(let i=0;i<65536;i++)many.data.set([i&255,i>>8,0,255],i*4)
  ctx.putImageData(many,0,0)
  const texture=surfaceLayers(map(image))
  assert.equal(texture.onUpdate,null)
  const data=texture.image.data
  upload(texture,bytes=>assert.equal(bytes,data))
  assert.equal(texture.image.data,data)
  texture.dispose()
})

test('allocating storage without uploading pixels preserves any existing reader',t=>{
  canvas(t)
  const texture=surfaceLayers(map(createCanvas(256,256)))
  const view=texture.image.data
  view[1]=41
  texture.source.dataReady=false
  upload(texture,()=>assert.fail('unexpected pixel upload'))
  assert.equal(view[1],41)
  assert.equal(texture.image.data,view)
  texture.source.dataReady=true
  texture.needsUpdate=true
  upload(texture,bytes=>assert.equal(bytes,view))
  texture.dispose()
})

test('one readback supplies the packed layers without a second pixel copy',t=>{
  canvas(t)
  const sheet=createCanvas(1,1),get=sheet.getContext.bind(sheet),readbacks=[]
  document.createElement=()=>sheet
  sheet.getContext=(...args)=>{
    const ctx=get(...args),read=ctx.getImageData.bind(ctx)
    ctx.getImageData=(...args)=>{
      const result=read(...args)
      readbacks.push(result.data)
      return result
    }
    return ctx
  }
  const maps=Array.from({length:3},()=>map(createCanvas(17,23)))
  const texture=surfaceLayers(...maps)
  assert.equal(readbacks.length,1)
  const pixels=texture.image.data
  assert.equal(pixels.buffer,readbacks[0].buffer)
  assert.equal(pixels.byteLength,3*17*23*4)
  texture.dispose()
})

test('tall layer sets still fit a single-image canvas',t=>{
  canvas(t)
  const first=createCanvas(1,2101),last=createCanvas(1,2101)
  const ctx=first.getContext('2d')
  ctx.fillStyle='red';ctx.fillRect(0,0,1,2101)
  const texture=surfaceLayers(map(first),map(last))
  const pixels=texture.image.data
  assert.deepEqual([...pixels.subarray(4*2101-4,4*2101+4)],[255,0,0,255,0,0,0,0])
  texture.dispose()
})

test('a readback sharing other storage is copied before packing and upload',t=>{
  canvas(t)
  const length=4*256*256
  for(const offset of [0,3,4]){
    const storage=new Uint8ClampedArray(length+8).fill(75)
    const data=storage.subarray(offset,offset+length)
    data.fill(0);data[0]=173
    const sheet=createCanvas(1,1),get=sheet.getContext.bind(sheet)
    document.createElement=()=>sheet
    sheet.getContext=(...args)=>{
      const ctx=get(...args)
      ctx.getImageData=()=>({data})
      return ctx
    }
    const texture=surfaceLayers(map(createCanvas(256,256)))
    data[0]=39
    for(let i=0;i<2;i++)upload(texture,bytes=>{
      assert.ok(bytes.buffer!==storage.buffer,'unexpected readback alias')
      assert.equal(bytes.length,length)
      assert.equal(bytes[0],173)
      assert.equal(bytes.at(-1),0)
    })
    assert.equal(storage.byteLength,length+8)
    assert.equal(data[0],39)
    assert.equal(storage.at(-1),75)
    texture.dispose()
  }
})
