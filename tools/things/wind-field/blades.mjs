// Isolate the horizontal expression from the *linked game program*. Evaluate
// one real root and tip of each placed clump by transform feedback, in a
// separate 1px context. No instrumentation or extra draw in the game.
export function probe(){
  const {renderer,grass:{mesh}}=walk,live=renderer.getContext()
  const linked=renderer.properties.get(mesh.material).currentProgram.program
  if(live.getAttribLocation(linked,'lawnFlow')<0)throw Error('Unbound lawn program')
  const vs=live.getAttachedShaders(linked).find(s=>live.getShaderParameter(s,live.SHADER_TYPE)===live.VERTEX_SHADER)
  const body=live.getShaderSource(vs).match(/float wind=sin\(dot\(base\.xz[\s\S]*?transformed\.xz\+=[^;]+;/)?.[0]
  if(!body)throw Error('Missing lawn displacement')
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
      in vec2 lawnFlow;
      uniform float breeze;
      out vec2 offsetXZ;
      void main(){
        vec3 base=instanceMatrix[3].xyz, transformed=position;
        ${body}
        offsetXZ=(instanceMatrix*vec4(transformed-position,0.)).xz;
        gl_Position=vec4(0.,0.,0.,1.);
      }`)
    add(gl.FRAGMENT_SHADER,'out vec4 color;void main(){color=vec4(1.);}')
    gl.transformFeedbackVaryings(program,['offsetXZ'],gl.INTERLEAVED_ATTRIBS)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    function buffer(name,data,size,divisor){
      const location=gl.getAttribLocation(program,name)
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
      for(let j=0;j<Math.ceil(size/4);j++){
        gl.enableVertexAttribArray(location+j)
        gl.vertexAttribPointer(location+j,Math.min(4,size),gl.FLOAT,false,size*4,16*j)
        gl.vertexAttribDivisor(location+j,divisor)
      }
    }
    const pos=mesh.geometry.attributes.position,flow=mesh.geometry.attributes.lawnFlow
    let root=0,tip=0
    for(let i=1;i<pos.count;i++){
      if(pos.getY(i)<pos.getY(root))root=i
      if(pos.getY(i)>pos.getY(tip))tip=i
    }
    buffer('position',new Float32Array([root,tip].flatMap(i=>[pos.getX(i),pos.getY(i),pos.getZ(i)])),3,0)
    buffer('instanceMatrix',mesh.instanceMatrix.array,16,1)
    buffer('lawnFlow',flow.array,2,1)
    const phase=live.getUniform(linked,live.getUniformLocation(linked,'breeze'))
    gl.uniform1f(gl.getUniformLocation(program,'breeze'),phase)
    const offsets=new Float32Array(4*mesh.count)
    gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,gl.createBuffer())
    gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,offsets.byteLength,gl.STREAM_READ)
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,gl.getParameter(gl.TRANSFORM_FEEDBACK_BUFFER_BINDING))
    gl.enable(gl.RASTERIZER_DISCARD)
    gl.beginTransformFeedback(gl.POINTS)
    gl.drawArraysInstanced(gl.POINTS,0,2,mesh.count)
    gl.endTransformFeedback()
    gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,offsets)
    if(gl.getError()!==gl.NO_ERROR)throw Error('Lawn feedback failed')
    let maxRoot=0,minTip=Infinity,maxTip=-Infinity,cross=0
    for(let i=0;i<mesh.count;i++){
      maxRoot=Math.max(maxRoot,Math.hypot(offsets[4*i],offsets[4*i+1]))
      minTip=Math.min(minTip,offsets[4*i+2])
      maxTip=Math.max(maxTip,offsets[4*i+2])
      cross=Math.max(cross,Math.abs(offsets[4*i+3]))
    }
    return {phase,maxRoot,minTip,maxTip,cross}
  }finally{gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
