// BC7 single-subset mode 6. The first index has an implicit high zero.
export const weights=[0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64]
export function decode(data:Uint8Array,n:number){
 const pixels=new Uint8Array(n*n*40),ends=new Uint8Array(8)
 let offset=0
 for(let layer=0;layer<10;layer++)for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4){
  if((data[offset]&127)!==64)throw Error('Unexpected BC7 mode')
  for(let c=0;c<8;c++){
   const bit=7+c*7,i=offset+(bit>>3)
   ends[c]=(((data[i]|data[i+1]<<8)>>(bit&7))&127)*2+((c&1)?data[offset+8]&1:data[offset+7]>>7)
  }
  for(let j=0;j<Math.min(n,4);j++)for(let i=0;i<Math.min(n,4);i++){
   const k=j*4+i,w=weights[(data[offset+8+(k>>1)]>>(k===0?1:(k&1)*4))&15]
   for(let c=0;c<4;c++)pixels[((layer*n+y+j)*n+x+i)*4+c]=(ends[c*2]*(64-w)+ends[c*2+1]*w+32)>>6
  }
  offset+=16
 }
 return pixels
}
