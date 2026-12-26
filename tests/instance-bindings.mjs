import assert from 'node:assert/strict'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {WebGLBindingStates} from 'three/src/renderers/webgl/WebGLBindingStates.js'
import {WebGLGeometries} from 'three/src/renderers/webgl/WebGLGeometries.js'
import {WebGLObjects} from 'three/src/renderers/webgl/WebGLObjects.js'

// Run Three's own upload and vertex binding paths. Record the actual bytes
// each active instance location reads, including all four matrix columns.
export function context(meshes){
  const writes=[],bound={}
  let vao
  const gl={
    FLOAT:5126,INT:5124,UNSIGNED_INT:5125,ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,
    getParameter:()=>16,createVertexArray:()=>({pointers:[],divisors:[]}),deleteVertexArray(){},
    bindVertexArray(v){vao=v},enableVertexAttribArray(){},disableVertexAttribArray(){},
    vertexAttribDivisor(i,n){vao.divisors[i]=n},
    vertexAttribPointer(i,size,type,normalized,stride,offset){
      assert.ok(i<16&&size<=4&&stride<=255)
      vao.pointers[i]={buffer:bound[gl.ARRAY_BUFFER],stride,offset,size}
    },
    createBuffer:()=>({}),deleteBuffer(){},bindBuffer(type,b){bound[type]=b},
    bufferData(type,a){bound[type].bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength).slice()},
    bufferSubData(type,offset,a,start=0,count=a.length){
      const bytes=new Uint8Array(a.buffer,a.byteOffset+start*a.BYTES_PER_ELEMENT,count*a.BYTES_PER_ELEMENT)
      bound[type].bytes.set(bytes,offset);writes.push(bytes.length)
    }
  }
  const info={memory:{geometries:0},render:{frame:0}}
  const buffers=WebGLAttributes(gl),binding=WebGLBindingStates(gl,buffers)
  const objects=WebGLObjects(gl,WebGLGeometries(gl,buffers,info,binding),buffers,info)
  const original=new Map(meshes.map(o=>[o,o.geometry.attributes]))
  const upload=()=>{info.render.frame++;for(const o of meshes)objects.update(o)}
  const check=rows=>(camera,scene,g,m,o)=>{
    assert.equal(o.count,rows.length)
    const a=original.get(o),fields={instanceMatrix:o.instanceMatrix}
    if(o.instanceColor)fields.instanceColor=o.instanceColor
    for(const [name,attr] of Object.entries(a))if(attr.isInstancedBufferAttribute)fields[name]=attr
    const active={position:{location:0,locationSize:1}}
    let location=1
    for(const [name,attr] of Object.entries(fields)){
      const locationSize=attr.itemSize===16?4:1
      active[name]={location,locationSize};location+=locationSize
    }
    binding.setup(o,m,{id:1,getAttributes:()=>active},g,g.index)
    assert.equal(vao.pointers[0].buffer,buffers.get(a.position).buffer)
    for(const [name,attr] of Object.entries(fields)){
      const source=new Uint32Array(attr.array.buffer,attr.array.byteOffset,attr.array.length)
      for(let k=0;k<attr.itemSize;k++){
        const slot=active[name].location+(k>>2),p=vao.pointers[slot]
        assert.equal(vao.divisors[slot],1)
        const words=new Uint32Array(p.buffer.bytes.buffer)
        for(const [j,row] of rows.entries()){
          assert.equal(words[(p.offset+j*p.stride)/4+(k%4)],source[row*attr.itemSize+k],name)
        }
      }
    }
  }
  return {check,upload,writes}
}
