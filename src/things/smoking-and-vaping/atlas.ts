import {CompressedTexture,LinearMipmapLinearFilter,RGBA_BPTC_Format,SRGBColorSpace,Texture,TextureLoader} from 'three'
import type {Context} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'

const root='/assets/things/smoking-and-vaping/'
export async function atlas(ctx:Context,signal:AbortSignal):Promise<Texture>{
  const renderer=graphics.get(ctx.gfx)?.renderer
  if(!renderer?.extensions.has('EXT_texture_compression_bptc')){
    const ink=await new TextureLoader().loadAsync(root+'atlas.png')
    ink.colorSpace=SRGBColorSpace;ink.flipY=false
    return ink
  }
  const response=await fetch(root+'atlas.bc7.bin',{signal})
  if(!response.ok)throw Error('Missing break atlas')
  const data=await response.arrayBuffer()
  if(data.byteLength!==349552)throw Error('Incomplete break atlas')
  const mips=[]
  let offset=0
  for(let n=512;n;n>>=1){
    const bytes=16*Math.ceil(n/4)**2
    mips.push({width:n,height:n,data:new Uint8Array(data,offset,bytes)})
    offset+=bytes
  }
  const ink=new CompressedTexture(mips,512,512,RGBA_BPTC_Format)
  ink.minFilter=LinearMipmapLinearFilter;ink.colorSpace=SRGBColorSpace;ink.needsUpdate=true
  return ink
}

export function descriptor(ink:Texture){
  const {width,height}=ink.image as {width:number,height:number}
  if(ink instanceof CompressedTexture){
    const mips=ink.mipmaps!
    return {width,height,levels:mips.length,bytes:mips.reduce((n,m)=>n+m.data.byteLength,0),format:'BC7'}
  }
  let bytes=0,levels=0
  if(ink.generateMipmaps)for(let n=width;n;n>>=1){bytes+=n*n*4;levels++}
  return {width,height,levels,bytes,format:'RGBA8'}
}
