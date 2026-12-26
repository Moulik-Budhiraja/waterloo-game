// Regenerate with "node tools/texture-blocks.mjs /path/to/astcenc" after
// updating the source WebPs. Only the asset preparation step needs astcenc.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const blocks={signs:5,posters:6,sky:8}
const hash=data=>createHash('sha256').update(data).digest('hex')

// A freshly drawn sign sheet can land before its device-specific copy.
// Never serve old lettering, even when both sheets have the same dimensions.
export function inventory(root){
 const file=join(root,'astc','manifest.json')
 const result={}
 if(!existsSync(file))return result
 const entries=JSON.parse(readFileSync(file,'utf8'))
 for(const [name,block] of Object.entries(blocks)){
  const entry=entries[name],source=join(root,name+'.webp'),copy=join(root,'astc',name+'.bin')
  if(entry?.block!==block||!existsSync(source)||!existsSync(copy))continue
  if(hash(readFileSync(source))!==entry.source)continue
  if(hash(readFileSync(copy))!==entry.digest)throw Error('Damaged texture: '+name)
  result[name]={block,width:entry.width,height:entry.height,version:entry.digest.slice(0,16)}
 }
 return result
}

const linear=Array.from({length:256},(_,i)=>i/255<=.04045?i/3294.6:((i/255+.055)/1.055)**2.4)
function gamma(x){return Math.round(255*(x<.0031308?12.92*x:1.055*x**(1/2.4)-.055))}

// Match an sRGB mip chain. Average opacity independently of colour.
export function reduce(rgba,w,h){
 const x=Math.max(1,w>>1),y=Math.max(1,h>>1),dst=new Uint8Array(x*y*4)
 for(let i=0;i<y;i++)for(let j=0;j<x;j++){
  const k=4*(i*2*w+j*2),p=4*(i*x+j)
  const u=w>1?4:0,v=h>1?w*4:0
  for(let c=0;c<3;c++){
   const n=k+c
   dst[p+c]=gamma((linear[rgba[n]]+linear[rgba[n+u]]+linear[rgba[n+v]]+linear[rgba[n+u+v]])*.25)
  }
  dst[p+3]=Math.round((rgba[k+3]+rgba[k+3+u]+rgba[k+3+v]+rgba[k+3+u+v])*.25)
 }
 return [dst,x,y]
}

// Uncompressed top-origin BGRA, as accepted by the reference encoder.
function tga(rgba,w,h){
 const raw=Buffer.alloc(18+w*h*4)
 raw[2]=2;raw.writeUInt16LE(w,12);raw.writeUInt16LE(h,14);raw[16]=32;raw[17]=40
 for(let i=0;i<rgba.length;i+=4){
  raw[18+i]=rgba[i+2];raw[19+i]=rgba[i+1];raw[20+i]=rgba[i];raw[21+i]=rgba[i+3]
 }
 return raw
}

async function encode(root,encoder,temp){
 const {createCanvas,loadImage}=await import('@napi-rs/canvas')
 const input=join(temp,'input.tga'),target=join(temp,'level.astc')
 const out=join(root,'astc'),entries={}
 mkdirSync(out,{recursive:true})
 for(const [name,block] of Object.entries(blocks)){
  const source=readFileSync(join(root,name+'.webp')),image=await loadImage(source)
  let {width:w,height:h}=image
  if((w&(w-1))||(h&(h-1)))throw Error('Expected power-of-two texture: '+name)
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(image,0,0)
  let pixels=ctx.getImageData(0,0,w,h).data
  const parts=[]
  while(true){
   writeFileSync(input,tga(pixels,w,h))
   execFileSync(encoder,['-cs',input,target,block+'x'+block,'-thorough','-silent','-yflip','-j','3'])
   const level=readFileSync(target)
   if(level.readUInt32LE()!==0x5ca1ab13||level.length!==16+16*Math.ceil(w/block)*Math.ceil(h/block))
    throw Error('Invalid encoded level: '+name)
   parts.push(level.subarray(16))
   if(w===1&&h===1)break
   ;[pixels,w,h]=reduce(pixels,w,h)
  }
  const data=Buffer.concat(parts)
  entries[name]={block,width:image.width,height:image.height,source:hash(source),digest:hash(data)}
  writeFileSync(join(out,name+'.bin'),data)
 }
 writeFileSync(join(out,'manifest.json'),JSON.stringify(entries,null,2)+'\n')
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const scratch=mkdtempSync(join(tmpdir(),'waterloo-textures-'))
 try{await encode(resolve('public/assets'),process.argv[2]??'astcenc',scratch)}
 finally{rmSync(scratch,{recursive:true,force:true})}
}
