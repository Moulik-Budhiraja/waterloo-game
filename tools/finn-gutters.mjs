// The four masks around (-256, 0) overlap by four samples. Copy only
// padding from its owning tile. Run X before Z to propagate diagonal corners.
export function joinGutters(tiles,n){
  for(const vertical of [false,true]){
    for(const i of [-2,-1])for(const j of [-1,0]){
      const a=tiles.get(i+'_'+j),b=tiles.get((vertical?i:i+1)+'_'+(vertical?j+1:j))
      if(!a||!b)continue
      const strip=(ctx,k)=>vertical?ctx.getImageData(0,k,n+4,2):ctx.getImageData(k,0,2,n+4)
      const put=(ctx,k,data)=>ctx.putImageData(data,vertical?0:k,vertical?k:0)
      put(a,n+2,strip(b,2))
      put(b,0,strip(a,n))
    }
  }
}
