/// <reference lib="es2024.arraybuffer" />
import {DataArrayTexture,type Texture} from 'three'

// Keep the full mip chain and independent repeat wrapping of each source.
// The array shares a sampler, so mixing filter settings would change the
// appearance of one of the surfaces at a grazing angle.
export function surfaceLayers(first:Texture,...others:Texture[]){
  const layers=[first,...others]
  const {width,height}=(first.image??{}) as HTMLImageElement
  if(!width||!height||layers.some(t=>{
    const image=t.image as HTMLImageElement
    return !image||image.width!==width||image.height!==height||
      t.colorSpace!==first.colorSpace||t.anisotropy!==first.anisotropy||
      t.wrapS!==first.wrapS||t.wrapT!==first.wrapT||t.flipY!==first.flipY||
      t.minFilter!==first.minFilter||t.magFilter!==first.magFilter||
      t.generateMipmaps!==first.generateMipmaps
  }))throw Error('Mismatched surface layers')
  const canvas=document.createElement('canvas')
  // A single read of the vertical sheet gives DataArrayTexture its final
  // storage. Keep oversized inputs on the original one-image canvas.
  const rows=height*layers.length
  const sheet=rows<=4096&&width*rows<=4*1024*1024
  canvas.width=width;canvas.height=sheet?rows:height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  if(first.flipY){ctx.translate(0,canvas.height);ctx.scale(1,-1)}
  let pixels=sheet?undefined:new Uint8Array(4*width*rows)
  if(pixels)ctx.globalCompositeOperation='copy'
  for(const [i,t] of layers.entries()){
    const y=sheet?(first.flipY?rows-(i+1)*height:i*height):0
    // Match the original canvas clipping if a CSS size differs.
    const image=t.image as HTMLImageElement
    const clip=sheet&&image.naturalHeight>height
    if(clip){
      ctx.save()
      ctx.beginPath();ctx.rect(0,y,width,height);ctx.clip()
    }
    ctx.drawImage(image,0,y)
    if(clip)ctx.restore()
    if(pixels)pixels.set(ctx.getImageData(0,0,width,height).data,i*width*height*4)
  }
  if(!pixels){
    const data=ctx.getImageData(0,0,width,rows).data
    // Packing uses the entire buffer and uploading can detach it.
    pixels=data.byteOffset===0&&data.byteLength===data.buffer.byteLength?
      new Uint8Array(data.buffer):new Uint8Array(data)
  }
  canvas.width=0
  const texture=new DataArrayTexture(pixels,width,height,layers.length)
  texture.wrapS=first.wrapS;texture.wrapT=first.wrapT
  texture.colorSpace=first.colorSpace
  texture.generateMipmaps=first.generateMipmaps
  texture.minFilter=first.minFilter;texture.magFilter=first.magFilter
  texture.anisotropy=first.anisotropy;texture.needsUpdate=true
  retainLayers(texture)
  return texture
}

// Keep exact pixel words for context restoration. Most colours fit the short
// form, while unusual colours use a second byte for their palette index.
type Packed={palette:Uint32Array,indices:Uint8Array}
function pack(words:Uint32Array,slots:Uint16Array,palette:Uint32Array):Packed|undefined{
  slots.fill(0)
  let count=0
  function id(pixel:number){
    let i=Math.imul(pixel^(pixel>>>16),0x9e3779b1)>>>16
    while(slots[i]){
      const index=slots[i]-1
      if(palette[index]===pixel)return index
      i=(i+1)&65535
    }
    if(count===palette.length)return -1
    slots[i]=count+1
    palette[count]=pixel
    return count++
  }
  // Sample across the sheet before spatially clustered rare colours can
  // consume the single-byte indices. No sampling changes an actual pixel.
  for(let i=0;i<2048&&count<128;i++)id(words[i*1543%words.length])
  const bytes=new Uint8Array(2*words.length)
  let p=0
  for(let i=0;i<words.length;i++){
    const n=id(words[i])
    if(n<0)return
    if(n>=128)bytes[p++]=128|(n>>>8)
    bytes[p++]=n
  }
  const indices=bytes.buffer.transfer?new Uint8Array(bytes.buffer.transfer(p)):bytes.slice(0,p)
  return {palette:palette.slice(0,count),indices}
}
function compact(pixels:Uint8Array,depth:number){
  const words=new Uint32Array(pixels.buffer),stride=words.length/depth
  const slots=new Uint16Array(65536),palette=new Uint32Array(32768)
  const packed:Packed[]=[]
  for(let i=0;i<depth;i++){
    const layer=pack(words.subarray(i*stride,(i+1)*stride),slots,palette)
    if(!layer)return
    packed.push(layer)
  }
  return packed
}
function expand(packed:Packed[],size:number){
  const pixels=new Uint8Array(size),words=new Uint32Array(pixels.buffer)
  let i=0
  for(const {palette,indices} of packed){
    for(let j=0;j<indices.length;j++){
      const n=indices[j]
      words[i++]=palette[n<128?n:(n&127)<<8|indices[++j]]
    }
  }
  return pixels
}

// Three reads image.data once just before a full texSubImage3D upload.
// If anyone else reads or replaces the array, keep the mutable view intact.
function retainLayers(texture:DataArrayTexture){
  const image=texture.image
  let pixels:Uint8Array<ArrayBuffer>|undefined=image.data as Uint8Array<ArrayBuffer>
  const size=pixels.length
  if(size<256*1024)return
  let packed=compact(pixels,image.depth)
  if(!packed)return
  let read=false
  function keep(value:Uint8Array){
    if(texture.onUpdate===uploaded)texture.onUpdate=null
    Object.defineProperty(image,'data',{value,writable:true,enumerable:true,configurable:true})
    pixels=undefined
    packed=undefined
    return value
  }
  function uploaded(){
    // onUpdate also fires when Three only allocates storage.
    if(!read||!pixels||!texture.source.dataReady||texture.image!==image||texture.onUpdate!==uploaded)return
    // A synchronous context restore can reconstruct the same RGBA words.
    pixels.buffer.transfer?.(0)
    pixels=undefined
    read=false
  }
  Object.defineProperty(image,'data',{
    get(){
      pixels??=expand(packed!,size)
      if(read||texture.onUpdate!==uploaded||texture.image!==image||texture.layerUpdates.size)return keep(pixels)
      read=true
      return pixels
    },
    set:keep
  })
  texture.onUpdate=uploaded
}
