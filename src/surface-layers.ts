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
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})!
  if(first.flipY){ctx.translate(0,height);ctx.scale(1,-1)}
  ctx.globalCompositeOperation='copy'
  const pixels=new Uint8Array(4*width*height*layers.length)
  for(const [i,t] of layers.entries()){
    ctx.drawImage(t.image as HTMLImageElement,0,0)
    pixels.set(ctx.getImageData(0,0,width,height).data,i*width*height*4)
  }
  const texture=new DataArrayTexture(pixels,width,height,layers.length)
  texture.wrapS=first.wrapS;texture.wrapT=first.wrapT
  texture.colorSpace=first.colorSpace
  texture.generateMipmaps=first.generateMipmaps
  texture.minFilter=first.minFilter;texture.magFilter=first.magFilter
  texture.anisotropy=first.anisotropy;texture.needsUpdate=true
  return texture
}
