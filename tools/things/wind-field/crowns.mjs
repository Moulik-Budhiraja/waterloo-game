// Exercise the exact linked crown code, including the fitted cylinder, on
// every rest vertex. The readback context is separate from the game.
export function crowns(sites){
  const {woods,renderer}=walk
  const material=woods.layers[0][0].crown.material
  const live=renderer.getContext(),linked=renderer.properties.get(material).currentProgram.program
  const shader=live.getAttachedShaders(linked).find(s=>live.getShaderParameter(s,live.SHADER_TYPE)===live.VERTEX_SHADER)
  const body=live.getShaderSource(shader).match(/mat2 placement=mat2\(instanceMatrix[\s\S]*?transformed\.xz\+=moveLeaf;/)?.[0]
  if(!body||live.getAttribLocation(linked,'plantWind')<0)throw Error('Missing bound crown')
  const gl=new OffscreenCanvas(1,1).getContext('webgl2')
  try{
    const program=gl.createProgram()
    function add(kind,source){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    add(gl.VERTEX_SHADER,`
      in vec3 position;
      in mat4 instanceMatrix;
      in vec3 plantWind;
      uniform float plantTime;
      out vec2 finalXZ;
      void main(){
        vec3 transformed=position;
        ${body}
        finalXZ=transformed.xz;
        gl_Position=vec4(0.,0.,0.,1.);
      }`)
    add(gl.FRAGMENT_SHADER,'out vec4 color;void main(){color=vec4(1.);}')
    gl.transformFeedbackVaryings(program,['finalXZ'],gl.INTERLEAVED_ATTRIBS)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.uniform1f(gl.getUniformLocation(program,'plantTime'),16479/60)
    const pos=gl.getAttribLocation(program,'position'),mat=gl.getAttribLocation(program,'instanceMatrix'),
      flow=gl.getAttribLocation(program,'plantWind')
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,gl.createBuffer())
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,gl.getParameter(gl.TRANSFORM_FEEDBACK_BUFFER_BINDING))
    gl.enable(gl.RASTERIZER_DISCARD)
    let groups=0,vertices=0,outside=-Infinity,rest=-Infinity,calm=0,bent=0
    for(const tier of woods.layers)for(const {crown,radius} of tier.slice(0,6)){
      const p=crown.geometry.attributes.position,result=new Float32Array(p.count*2)
      gl.bufferData(gl.ARRAY_BUFFER,p.array,gl.STATIC_DRAW)
      gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,result.byteLength,gl.STREAM_READ)
      groups++
      for(const row of sites){
        const {x,y,z,sx,sz,turn,h}=row,c=Math.cos(turn),s=Math.sin(turn)
        gl.vertexAttrib4f(mat,c*sx,0,-s*sx,0)
        gl.vertexAttrib4f(mat+1,0,h*.1,0,0)
        gl.vertexAttrib4f(mat+2,s*sz,0,c*sz,0)
        gl.vertexAttrib4f(mat+3,x,y-.065,z,1)
        for(const [u,v] of [[0,0],[25,0],[-25,0],[0,25],[0,-25],[70/3.6,0]]){
          gl.vertexAttrib3f(flow,u,v,radius)
          gl.beginTransformFeedback(gl.POINTS)
          gl.drawArrays(gl.POINTS,0,p.count)
          gl.endTransformFeedback()
          gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,result)
          for(let i=0;i<p.count;i++){
            vertices++
            rest=Math.max(rest,Math.hypot(p.getX(i),p.getZ(i))-radius)
            outside=Math.max(outside,Math.hypot(result[2*i],result[2*i+1])-radius)
            const delta=Math.hypot(result[2*i]-p.getX(i),result[2*i+1]-p.getZ(i))
            if(!u&&!v)calm=Math.max(calm,delta)
            else bent=Math.max(bent,delta)
          }
        }
      }
    }
    if(gl.getError()!==gl.NO_ERROR||!Number.isFinite(outside)||groups!==18||outside>.00001||rest>0||calm||!bent)
      throw Error('Crown sweep '+JSON.stringify({groups,vertices,outside,rest,calm,bent}))
    return {groups,vertices,outside,rest,calm,bent,sites}
  }finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
