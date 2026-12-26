import {HalfFloatType,type DataTexture,type WebGLRenderer} from 'three'

// The lighting atlases replace whole, tightly packed RGBA rows. Three's
// general copy and update-range paths ask the driver for unpack state on
// every draw. Those reads can wait for all of the previous frame's work.
// We never change row length, skip offsets or image height.
export function uploadRows(renderer:WebGLRenderer,map:DataTexture,first:number,end:number){
  const handle=(renderer.properties.get(map) as {__webglTexture?:WebGLTexture}).__webglTexture
  // Before first use and after context loss, Three uploads the entire
  // current CPU copy when it creates the texture.
  if(!handle){map.needsUpdate=true;return}
  const gl=renderer.getContext() as WebGL2RenderingContext
  const {width,data}=map.image
  renderer.state.activeTexture(gl.TEXTURE0)
  renderer.state.bindTexture(gl.TEXTURE_2D,handle)
  try{
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,0)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,0)
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,map.unpackAlignment)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,first,width,end-first,gl.RGBA,
      map.type===HalfFloatType?gl.HALF_FLOAT:gl.FLOAT,data,first*width*4)
  }finally{renderer.state.unbindTexture()}
}
