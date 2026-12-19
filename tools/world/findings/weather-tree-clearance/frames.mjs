// From the game root, pass a directory outside the source tree.
import {withViewBuild} from './view-build.mjs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {resolve,join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const cases=[
  ['approach',-876,456,1,210,16479,[85.9,86.1,105]],
  ['normal',-876,456,1,210,16479,[85.9,86.1,105]],
  ['reverse',-876,456,1,210,16479,[86.1]],
  ['otherCorner',-876,456,1,315,18407,[105]],
  ['secondSpecies',1140.42,2.36,2,21,35418,[105]],
  ['high',-876,456,1,210,16479,[86.1]],
  ['garage',-770.85,1057.52,0,210,16479,[86.1]],
  ['house',1074,-643.57,3,210,16479,[86.1]]
]
const capture=async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'}})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:.+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1280,height:800}})
    const errors=[],results=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    await page.route('**/*',route=>route.request().url()===url+'conditions'?
      route.fulfill({json:{clock:Date.UTC(2026,5,21,17),report:{source:'CYKF',time:Date.UTC(2026,5,21,17),wind:0,direction:210,code:0,rate:0,celsius:20,cloud:0}}}):
      route.request().url().startsWith(url)?route.continue():route.abort())
    await page.goto(url+'?qa',{timeout:90000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:90000})
    await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:780})})
    // Re-link the exact WebGL vertex source from the probe pass for
    // transform feedback. Read the uploaded uniforms, not the input report.
    await page.evaluate(()=>{
      const gl=document.createElement('canvas').getContext('webgl2')
      window.readCrown=(renderer,mesh,matrix)=>{
        const source=renderer.getContext(),used=renderer.properties.get(mesh.material).currentProgram
        const uniform=name=>source.getUniform(used.program,source.getUniformLocation(used.program,name))
        const program=gl.createProgram()
        function attach(type,text){
          const shader=gl.createShader(type)
          gl.shaderSource(shader,text)
          gl.compileShader(shader)
          if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
          gl.attachShader(program,shader)
          gl.deleteShader(shader)
        }
        attach(gl.VERTEX_SHADER,source.getShaderSource(used.vertexShader))
        attach(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 col;void main(){col=vec4(1.);}')
        gl.transformFeedbackVaryings(program,['localXZ'],gl.INTERLEAVED_ATTRIBS)
        gl.linkProgram(program)
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
        gl.useProgram(program)
        gl.uniform1f(gl.getUniformLocation(program,'age'),uniform('age'))
        gl.uniform2fv(gl.getUniformLocation(program,'breeze'),uniform('breeze'))
        const m=gl.getAttribLocation(program,'instanceMatrix')
        for(let i=0;i<4;i++)gl.vertexAttrib4fv(m+i,matrix.elements.slice(i*4,i*4+4))
        const input=gl.createBuffer(),output=gl.createBuffer()
        const p=mesh.geometry.attributes.position,slot=gl.getAttribLocation(program,'position')
        gl.bindBuffer(gl.ARRAY_BUFFER,input)
        gl.bufferData(gl.ARRAY_BUFFER,p.array,gl.STATIC_DRAW)
        gl.enableVertexAttribArray(slot)
        gl.vertexAttribPointer(slot,3,gl.FLOAT,false,0,0)
        const values=new Float32Array(p.count*2)
        gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,output)
        gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,values.byteLength,gl.STREAM_READ)
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,output)
        gl.enable(gl.RASTERIZER_DISCARD)
        gl.beginTransformFeedback(gl.POINTS)
        gl.drawArrays(gl.POINTS,0,p.count)
        gl.endTransformFeedback()
        gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,values)
        gl.disableVertexAttribArray(slot)
        gl.deleteBuffer(input)
        gl.deleteBuffer(output)
        gl.deleteProgram(program)
        if(gl.getError()!==gl.NO_ERROR)throw Error('Vertex readback failed')
        const radii=Array.from({length:p.count},(_,i)=>Math.hypot(values[i*2],values[i*2+1]))
        return {max:Math.max(...radii),breaches:radii.flatMap((r,i)=>r>8.15?[[i,r]]:[])}
      }
    })
    for(const [name,x,z,index,direction,peak,distances] of cases){
      await page.evaluate(async ([x,z])=>{
        if(!await walk.go(x+3,z,0))throw Error('Load failed')
        walk.update(0,true)
      },[x,z])
      for(const distance of distances)for(const wind of (name==='otherCorner'||name==='approach'?[0,60,90]:[0,90])){
        const frame=name==='otherCorner'&&wind===60?18408:peak
        const id=[name,distance,wind].join('-')
        const result=await page.evaluate(({name,x,z,index,direction,frame,distance,wind})=>{
          const {scene,gfx,woods,renderer,atmosphere,waterloo,plan}=walk
          Object.assign(waterloo.report,{wind,direction})
          waterloo.tick(true)
          gfx.time.value=frame/60
          atmosphere.set(waterloo.value,gfx.time.value)
          const camera=walk.chase.camera.clone(),y=plan.terrain.at(x,z)
          const angle=name==='reverse'?Math.PI-.362:-.362
          const cx=x+Math.cos(angle)*distance,cz=z+Math.sin(angle)*distance
          camera.position.set(cx,y+(name==='high'?105:32),cz)
          camera.lookAt(x,y+7,z)
          camera.zoom=name==='normal'?1:name==='reverse'?1.7:4
          camera.updateProjectionMatrix()
          gfx.sky.position.copy(camera.position)
          woods.update(cx,cz,camera)
          const lod=distance<86?1:2
          const mesh=woods.layers[lod][index].crown
          const matrix=mesh.matrix.clone(),color=scene.background.clone()
          let slot=-1
          for(let i=0;i<mesh.count;i++){
            mesh.getMatrixAt(i,matrix)
            if(Math.hypot(matrix.elements[12]-x,matrix.elements[14]-z)<.001){slot=i;break}
          }
          if(slot<0)throw Error('Missing target at '+[name,distance])
          const render=()=>renderer.render(scene,camera)
          render()
          const canvas=renderer.domElement
          const full=canvas.toDataURL('image/jpeg',.96)
          // Re-render just the selected instance. Keep the actual canopy map,
          // shader, coverage and alpha test. Reject fragments inside the
          // claimed cylinder in the final two passes, including hidden cards.
          const visible=scene.children.filter(o=>o.visible&&!o.isLight)
          for(const child of visible)child.visible=false
          const single=mesh.clone()
          single.count=1
          single.setMatrixAt(0,matrix)
          mesh.getColorAt(slot,color)
          single.setColorAt(0,color)
          const background=scene.background
          scene.background=background.clone().setHex(0)
          scene.add(single)
          render()
          const leaf=canvas.toDataURL('image/png')
          function count(){
            const gl=renderer.getContext(),pixels=new Uint8Array(canvas.width*canvas.height*4)
            gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
            let n=0
            for(let i=0;i<pixels.length;i+=4)if(pixels[i]||pixels[i+1]||pixels[i+2])n++
            return n
          }
          const covered=count()
          const mat=single.material=mesh.material.clone()
          mat.customProgramCacheKey=()=>'radius-probe'
          // A centroid varying avoids extrapolating beyond a thin card at a multisampled edge.
          mat.onBeforeCompile=s=>{
            mesh.material.onBeforeCompile(s,renderer)
            s.vertexShader='centroid varying vec2 localXZ;\n'+s.vertexShader.replace('#include <project_vertex>','localXZ=transformed.xz;\n#include <project_vertex>')
            s.fragmentShader='centroid varying vec2 localXZ;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',
              'if(length(localXZ)<=8.15)discard;\n#include <alphatest_fragment>')
          }
          render()
          const outside=count(),gpu=window.readCrown(renderer,single,matrix)
          mat.alphaTest=0
          mat.alphaToCoverage=false
          mat.needsUpdate=true
          render()
          const solid=count()
          single.removeFromParent()
          single.dispose()
          mat.dispose()
          scene.background=background
          for(const child of visible)child.visible=true
          return {full,leaf,gpu,covered,outside,solid,lod,windVector:gfx.air.wind.value.toArray(),alpha:mesh.material.alphaTest}
        },{name,x,z,index,direction,frame,distance,wind})
        for(const [key,ext] of [['full','.jpg'],['leaf','-leaf.png']]){
          writeFileSync(join(out,id+ext),Buffer.from(result[key].split(',')[1],'base64'))
          delete result[key]
        }
        console.log(id,JSON.stringify(result))
        assert.deepEqual(errors,[])
        assert.ok(result.covered>100&&result.alpha===.43)
        assert.ok(Math.abs(Math.hypot(...result.windVector)-wind/3.6)<1e-6)
        assert.ok(result.gpu.max>1&&result.outside===0,id)
        if(!result.gpu.breaches.length)assert.equal(result.solid,0)
        results.push({id,x,z,direction,frame,...result})
        writeFileSync(join(out,'pixels.json'),JSON.stringify(results,null,2)+'\n')
      }
    }
    assert.ok(results.some(r=>r.solid>0))
    for(const [name,wind,i,radius] of [['approach',90,251,8.266083],['otherCorner',60,10,8.191146],
      ['otherCorner',90,10,8.289728],['secondSpecies',90,155,8.166950]]){
      const sample=results.find(r=>r.id===[name,105,wind].join('-'))
      assert.ok(sample.gpu.breaches.some(([j,r])=>j===i&&Math.abs(r-radius)<.0001))
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
}
await withViewBuild(out,capture)
