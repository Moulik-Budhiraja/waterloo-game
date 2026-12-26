import {CompressedTexture,LinearFilter,LinearMipmapLinearFilter,RGBA_ASTC_5x5_Format,RGBA_ASTC_6x6_Format,
 RGBA_ASTC_8x8_Format,SRGBColorSpace,type WebGLRenderer} from 'three'

type Sheet={width:number,height:number,block:5|6|8,version:string}
declare const __TEXTURE_BLOCKS__:Record<string,Sheet>
const sheets:Record<string,Sheet>=typeof __TEXTURE_BLOCKS__==='undefined'?{}:__TEXTURE_BLOCKS__
const formats={5:RGBA_ASTC_5x5_Format,6:RGBA_ASTC_6x6_Format,8:RGBA_ASTC_8x8_Format} as const

// Subviews keep the mip chain in one buffer for WebGL context restoration.
// The source is already flipped and encoded in the original sRGB space.
export function blockTexture(bytes:Uint8Array,sheet:Sheet){
 const {block}=sheet
 let {width,height}=sheet
 if(!formats[block]||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||
   width<1||height<1||width>16384||height>16384)throw Error('Invalid texture dimensions')
 const levels=[]
 let offset=0
 while(true){
  const end=offset+16*Math.ceil(width/block)*Math.ceil(height/block)
  levels.push({data:bytes.subarray(offset,end),width,height})
  offset=end
  if(width===1&&height===1)break
  width=Math.max(1,width>>1);height=Math.max(1,height>>1)
 }
 if(offset!==bytes.length)throw Error('Incomplete texture mip chain')
 const t=new CompressedTexture(levels,sheet.width,sheet.height,formats[block])
 t.colorSpace=SRGBColorSpace
 t.magFilter=LinearFilter
 t.minFilter=LinearMipmapLinearFilter
 t.needsUpdate=true
 return t
}

export async function loadSheet(name:string,base:string,renderer?:WebGLRenderer,inventory=sheets){
 const sheet=inventory[name]
 if(!sheet||!renderer?.extensions.has('WEBGL_compressed_texture_astc'))return
 // Three can resize an image before upload. A pre-encoded block chain
 // must fit as supplied, including the largest level.
 const limit=renderer.capabilities.maxTextureSize
 if(!(sheet.width<=limit&&sheet.height<=limit))return
 try{
  const response=await fetch(base+'astc/'+name+'.bin?v='+sheet.version)
  if(response.ok)return blockTexture(new Uint8Array(await response.arrayBuffer()),sheet)
 }catch{
  // A cache miss or a partial download can use the ordinary WebP loader.
 }
}
