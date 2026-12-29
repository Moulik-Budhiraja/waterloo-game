import {createHash} from 'node:crypto'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {inflateSync} from 'node:zlib'

// In all five PNG filters a channel with zero neighbours predicts zero.
// Thus a green byte is zero throughout the image iff every green
// residual is zero. Accept only the game's plain, non-interlaced RGBA8.
export function noGreen(png){
 const w=1540,stride=4*w+1
 if(png.length<45||png.toString('hex',0,16)!=='89504e470d0a1a0a0000000d49484452'||
    png.readUInt32BE(16)!==w||png.readUInt32BE(20)!==w||png.toString('hex',24,29)!=='0806000000')return false
 const blocks=[]
 for(let i=33;i+12<=png.length;){
  const n=png.readUInt32BE(i),tag=png.toString('latin1',i+4,i+8)
  if(i+12+n>png.length)return false
  if(tag==='IDAT')blocks.push(png.subarray(i+8,i+8+n))
  else if(tag==='IEND'&&i+12===png.length&&n===0&&blocks.length){
   let pixels
   try{pixels=inflateSync(Buffer.concat(blocks),{maxOutputLength:w*stride,chunkSize:w*stride+1})}
   catch{return false}
   try{
    if(pixels.length!==w*stride)return false
    for(let row=0;row<pixels.length;row+=stride){
     if(pixels[row]>4)return false
     for(let j=row+2;j<row+stride;j+=4)if(pixels[j])return false
    }
    return true
   }finally{if(pixels.buffer.byteLength===w*stride+1)pixels.buffer.transfer?.(0)}
  }else if(!((tag==='sRGB'&&n===1&&png[i+8]<=3)||
             (tag==='sBIT'&&n===4&&png.readUInt32BE(i+8)===0x08080808)))return false
  i+=12+n
 }
 return false
}

export function clearLand(dir){
 const hashes=[]
 if(existsSync(dir))for(const file of readdirSync(dir).sort()){
  if(!/^-?\d+_-?\d+\.png$/.test(file))continue
  const bytes=readFileSync(join(dir,file))
  if(noGreen(bytes))hashes.push(createHash('sha256').update(bytes).digest('hex'))
 }
 return hashes
}
