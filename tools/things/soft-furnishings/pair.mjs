// Masks are binary coverage in the same projection as the colour buffers.
export function compare(a,b,maskA,maskB){
 if(a.length!==b.length||a.length!==maskA.length*4||maskA.length!==maskB.length)throw Error('Mismatched camera buffers')
 let peak=0,changed=0
 const delta=new Uint8ClampedArray(a.length)
 for(let i=0;i<maskA.length;i++){
  if(maskA[i]!==maskB[i])changed++
  for(let c=i*4;c<i*4+3;c++){
   delta[c]=Math.abs(a[c]-b[c]);peak=Math.max(peak,delta[c])
  }
  delta[i*4+3]=255
 }
 return {ok:peak<=2&&!changed,peak,changed,delta}
}
