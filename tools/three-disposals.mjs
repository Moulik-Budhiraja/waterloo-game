import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Three r180 replaces its WebGL managers on context restoration, but the
// resource listeners otherwise keep the retired managers and GL handles.
// Bind the listener once per renderer and route only to the live manager.
export function restoreDisposals(source){
  const error=where=>{throw Error('Check the Three.js disposal adapter at '+where)}
  if(source.match(/\.addEventListener\( 'dispose', /g)?.length!==11)error('r180 listeners')
  function patch(pattern,replacement){
    let n=0
    source=source.replace(pattern,(...args)=>{n++;return replacement(...args)})
    if(n!==1)error(String(pattern))
  }
  patch(/function initGLContext\(\) \{/g,match=>`
    const disposalListeners = {};
    ${match}`)
  patch(/_isContextLost = true;/g,match=>`${match}
    for ( const key in disposalListeners ) disposalListeners[key].current = null;`)
  patch(/deallocateMaterial\( material \);/g,match=>'if ( ! _isContextLost ) '+match)
  // Construction and disposal are the only paths this adapter changes.
  // The active handler has its own identity. A live asset must not keep
  // the original handler's scope through the first listener closure.
  source+=`
function disposalListener() {
  return function listen(event) {
    event.target.removeEventListener('dispose', listen);
    listen.current?.(event);
  };
}
function routeDisposal(listeners, key, handler) {
  const listen = listeners[key] ??= disposalListener();
  listen.current = handler;
  return listen;
}
`
  const managers={
    WebGLGeometries:{onGeometryDispose:'geometries[event.target.id] === true'},
    WebGLObjects:{onInstancedMeshDispose:'updateMap.has(event.target)'},
    WebGLTextures:{
      onTextureDispose:'properties.has(event.target)',
      onRenderTargetDispose:'properties.has(event.target) && properties.get(event.target).__webglFramebuffer !== undefined'
    },
    WebGLCubeMaps:{onTextureDispose:''},
    WebGLCubeUVMaps:{onTextureDispose:''},
    WebGLShadowMap:{onMaterialDispose:''},
    WebGLUniformsGroups:{onUniformsGroupsDispose:'buffers[event.target.id] !== undefined'},
    WebGLMorphtargets:{}
  }
  for(const [owner,handlers] of Object.entries(managers)){
    const names=Object.keys(handlers)
    const init=names.map(key=>`const ${key} = routeDisposal(disposalListeners, '${owner}.${key}', handle${key.slice(2)});`).join('\n')
    patch(new RegExp('new '+owner+'\\( ([^\\n]*) \\);','g'),(_,args)=>`new ${owner}( ${args}, disposalListeners );`)
    patch(new RegExp('function '+owner+'\\( ([^\\n]*) \\) \\{([\\s\\S]*?)\\n\\}','g'),(_,args,body)=>{
      for(const [key,guard] of Object.entries(handlers)){
        const decl=`function ${key}( event ) {`
        const remove=new RegExp("[a-zA-Z]+\\.removeEventListener\\( 'dispose', "+key+" \\);",'g')
        if(body.split(decl).length!==2||body.match(remove)?.length!==1||!body.includes(`addEventListener( 'dispose', ${key} )`))error(key)
        body=body.replace(decl,`function handle${key.slice(2)}( event ) {\n${guard?'if (!('+guard+')) return;':''}`).replace(remove,'')
      }
      return `function ${owner}( ${args}, disposalListeners ) {\n${init}${body}\n}`
    })
  }
  // Morph textures already have an owner map. Get the current entry
  // there instead of capturing the texture in a per-geometry callback.
  patch(/const morphTextures = new WeakMap\(\);/g,match=>`${match}
    const disposeTexture = routeDisposal(disposalListeners, 'morph', event => {
      const entry = morphTextures.get(event.target);
      if (entry) {
        entry.texture.dispose();
        morphTextures.delete(event.target);
      }
    });`)
  patch(/function disposeTexture\(\) \{\s*texture.dispose\(\);\s*morphTextures.delete\( geometry \);\s*geometry.removeEventListener\( 'dispose', disposeTexture \);\s*\}/g,()=>'')
  // A shared depth texture can keep several framebuffers alive. Store
  // the binding on the existing texture properties instead of capturing
  // a previous framebuffer in each attachment's disposal closure.
  patch(/deallocateTexture\( texture \);/g,match=>`
    if (texture.isDepthTexture) {
      const bound = properties.get(texture).__depthTargets;
      if (Array.isArray(bound)) for (const target of bound) delete target.__boundDepthTexture;
      else if (bound) delete bound.__boundDepthTexture;
      delete properties.get(texture).__depthTargets;
    }
    ${match}`)
  patch(/if \( renderTargetProperties.__depthDisposeCallback \) \{[\s\S]*?renderTargetProperties.__depthDisposeCallback = disposeEvent;\s*\}/g,()=>`
    const old = renderTargetProperties.__boundDepthTexture;
    if (old) {
      const props = properties.get(old), bound = props.__depthTargets;
      if (Array.isArray(bound)) {
        const i = bound.indexOf(renderTargetProperties);
        if (i >= 0) bound.splice(i, 1);
        if (bound.length === 1) props.__depthTargets = bound[0];
      } else if (bound === renderTargetProperties) delete props.__depthTargets;
    }
    if (depthTexture) {
      const props = properties.get(depthTexture), bound = props.__depthTargets;
      if (Array.isArray(bound)) bound.push(renderTargetProperties);
      else props.__depthTargets = bound ? [bound,renderTargetProperties] : renderTargetProperties;
      depthTexture.addEventListener('dispose', onTextureDispose);
    }`)
  return source
}

// The first uniform query waits for a link. Queue the visible city
// programs first so supporting drivers can compile them concurrently.
// Three replaces programCache on restoration. Do this once per context,
// after culling and light setup, without changing the draw list.
export function linkVisible(source){
  const draw='if ( opaqueObjects.length > 0 ) renderObjects( opaqueObjects, scene, camera );'
  if(source.split(draw).length!==2)throw Error('Check the Three.js visible program adapter')
  return source.replace(draw,`
    if (!programCache.cityLinked && camera.isPerspectiveCamera && !scene.overrideMaterial && !_clippingEnabled) {
      if (!extensions.has('KHR_parallel_shader_compile')) {
        programCache.cityLinked = true;
      } else {
        const linked = new Set();
        for (const {material, object} of opaqueObjects) {
          if (!material.cityFinish || !object.layers.test(camera.layers)) continue;
          const key = material.cityFinish + (object.isInstancedMesh ? '#' : '');
          if (linked.has(key)) continue;
          linked.add(key);
          getProgram(material, scene, object);
        }
        programCache.cityLinked = linked.size > 0;
      }
    }
    $&`)
}

export function contextDisposals(){
  return {name:'context-disposals',setup(build){
    build.onLoad({filter:/three\/build\/three\.module\.js$/},({path})=>{
      const {version}=JSON.parse(readFileSync(resolve(path,'../../package.json'),'utf8'))
      if(version!=='0.180.0')throw Error('Check the Three.js disposal adapter for '+version)
      return {contents:linkVisible(restoreDisposals(readFileSync(path,'utf8'))),loader:'js'}
    })
  }}
}
