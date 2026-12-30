export type ColdFile={sha256:string,bytes:number,packed:number,digest:string}
async function digest(data:Uint8Array<ArrayBuffer>){
  const bytes=await crypto.subtle.digest('SHA-256',data)
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
}
// A little-endian run table precedes the original file with selected vertex
// streams transposed into byte planes. No float conversion or index reordering.
export async function decodeCold(data:Uint8Array<ArrayBuffer>,file:ColdFile){
  if(data.length!==file.packed||await digest(data)!==file.digest)throw Error('Invalid packed model')
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
  const unpacked=await new Response(stream).arrayBuffer(),view=new DataView(unpacked)
  const runs=view.getUint32(0,true),start=4+9*runs
  if(start+file.bytes!==unpacked.byteLength)throw Error('Invalid model size')
  const src=new Uint8Array(unpacked,start),output=src.slice()
  let end=0
  for(let pos=4;pos<start;pos+=9){
    const offset=view.getUint32(pos,true),count=view.getUint32(pos+4,true),mode=view.getUint8(pos+8)
    const stride=mode&127,delta=mode&128
    if(!stride||!count||offset<end||offset+count*stride>file.bytes)throw Error('Invalid model stream')
    end=offset+count*stride
    let i=offset
    for(let j=0;j<stride;j++){
      let previous=0
      for(let k=offset+j;k<end;k+=stride){
        output[k]=src[i++]+previous
        if(delta)previous=output[k]
      }
    }
  }
  if(await digest(output)!==file.sha256)throw Error('Decoded model differs from source')
  return output.buffer
}
