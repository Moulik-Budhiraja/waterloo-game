import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Route immutable, prepacked std140 data through Three's own binding point,
// context restoration and disposal paths. r180 normally only checks custom
// shader materials, and copies each individual uniform again when it changes.
export function packedUniforms(source){
  function replace(fragment,replacement){
    if(source.split(fragment).length!==2)throw Error('Check the Three.js uniform block adapter at '+fragment)
    source=source.replace(fragment,replacement)
  }
  replace('if ( material.isShaderMaterial || material.isRawShaderMaterial ) {',
    'if ( material.uniformsGroups !== undefined ) {')
  replace('gl.bufferData( gl.UNIFORM_BUFFER, size, usage );',
    'gl.bufferData( gl.UNIFORM_BUFFER, uniformsGroup.packedData ?? size, usage );')
  replace('state.updateUBOMapping( uniformsGroup, webglProgram );',
    '$&\n\t\tif ( uniformsGroup.packedData !== undefined ) return;')
  return source
}

// One wall material serves both static geometry and many instanced batches.
// Select the smaller program during precompilation as well as drawing. The
// same material can switch between layouts without a material version bump.
export function fixturePrograms(source){
  function replace(fragment,replacement){
    if(source.split(fragment).length!==2)throw Error('Check the Three.js fixture adapter at '+fragment)
    source=source.replace(fragment,replacement)
  }
  // Render lists and lights are ready here. Three replaces programCache
  // after context loss, which also resets this one-time warmup.
  replace('if ( opaqueObjects.length > 0 ) renderObjects( opaqueObjects, scene, camera );',`
    if ( !programCache.cityLinked && scene.linkCity && !_clippingEnabled ) {
      programCache.cityLinked = scene.linkCity( _this, camera, opaqueObjects, getProgram );
    }
    const colourRows = scene.doorRows ? scene.doorRows( _this, camera, opaqueObjects, objects.update ) : opaqueObjects;
    if ( colourRows.length > 0 ) renderObjects( colourRows, scene, camera );`)
  replace('const programCacheKey = programCache.getProgramCacheKey( parameters );',`
    parameters.fixturesOnly = parameters.instancing && material.fixturesOnly?.(object) === true;
    parameters.roomFinishes = material.roomFinishes?.(object) === true;
    if ( material.cycleEmission && ! parameters.emissiveMap && parameters.shaderID === 'physical' ) {
      parameters.cycleEmission = true;
      parameters.customProgramCacheKey = parameters.customProgramCacheKey.replace( '-circuit-cycle', '' );
    }
    $&`)
  // r180 keeps one uniform table per material. A new binding can hit a
  // cached program with the previous binding's uniforms, or none at all.
  // Rebuild the table and let Three wire the lights without relinking.
  replace('let program = programs.get( programCacheKey );',`
    $&
    if ( materialProperties.finishBinding !== material.finishBinding ) {
      if ( program !== undefined ) {
        parameters.uniforms = programCache.getUniforms( material );
        material.onBeforeCompile( parameters, _this );
        materialProperties.uniforms = parameters.uniforms;
        materialProperties.currentProgram = undefined;
      }
      materialProperties.finishBinding = material.finishBinding;
    }`)
  // Copy the lamp into the renderer's uniform after the standard material
  // has refreshed it. Each material keeps a separate set of uniforms.
  replace('materials.refreshMaterialUniforms( m_uniforms, material, _pixelRatio, _height, currentRenderState.state.transmissionRenderTarget[ camera.id ] );',`
    $&
    if ( material.cycleEmission && ! material.emissiveMap && m_uniforms.emissive ) {
      material.cycleEmission( m_uniforms.emissive.value );
    }`)
  // A transparent pane draws its back then its front. Keep both material
  // entries and owner compilers, but share the executable when the sources
  // and all other features match. The only side-dependent shader operation
  // for these stock normals is a sign change before interpolation.
  replace('program = programCache.acquireProgram( parameters, programCacheKey );',`
    if ( material.transparent && ! material.forceSinglePass && ! parameters.doubleSided &&
         ( parameters.shaderID === 'phong' || parameters.shaderID === 'physical' || parameters.shaderID === 'lambert' ) &&
         parameters.flipSided === ( material.side === BackSide ) && ! parameters.normalMapObjectSpace &&
         parameters.index0AttributeName === undefined && ! parameters.glslVersion &&
         ! ( 'cityBackFace' in parameters.uniforms ) &&
         ! ( parameters.defines && ( 'USE_NORMALMAP_OBJECTSPACE' in parameters.defines ||
           'FLIP_SIDED' in parameters.defines || 'cityBackFace' in parameters.defines ) ) &&
         parameters.vertexShader.includes( '#include <defaultnormal_vertex>' ) &&
         ! /FLIP_SIDED|cityBackFace/.test( parameters.vertexShader ) &&
         ! /FLIP_SIDED|cityBackFace|USE_NORMALMAP_OBJECTSPACE/.test( parameters.fragmentShader ) ) {
      const shared = { ...parameters, flipSided: false };
      const normal = ShaderChunk.defaultnormal_vertex.replace( /#ifdef FLIP_SIDED([\\s\\S]*?)#endif/g, 'if ( cityBackFace ) { $1 }' );
      shared.vertexShader = 'uniform bool cityBackFace;\\n' + shared.vertexShader.replace( '#include <defaultnormal_vertex>', normal );
      const key = 'shared-panes,' + programCache.getProgramCacheKey( shared );
      program = programCache.acquireProgram( shared, key );
      program.paneSources ??= { vertex: shared.vertexShader, fragment: shared.fragmentShader };
    } else {
      $&
    }`)
  replace('if ( preexistingProgram.cacheKey === cacheKey ) {',`
    const panes = preexistingProgram.paneSources;
    if ( preexistingProgram.cacheKey === cacheKey && ( ! panes ||
         ( panes.vertex === parameters.vertexShader && panes.fragment === parameters.fragmentShader ) ) ) {`)
  // Switching sides must still refresh lights, material uniforms and
  // textures, even though the program handle now stays the same.
  replace('if ( state.useProgram( program.program ) ) {',`
    if ( state.useProgram( program.program ) || ( program.paneSources && program.paneSide !== material.side ) ) {
      if ( program.paneSources ) {
        program.paneSide = material.side;
        p_uniforms.setValue( _gl, 'cityBackFace', material.side === BackSide );
      }`)
  // The atmosphere pass checks the material suffix to decide when to
  // invalidate a program. Keep the renderer's variant before that suffix.
  replace('array.push( parameters.customProgramCacheKey );',`
    if ( parameters.fixturesOnly ) array.push( 'fixtures' );
    else if ( parameters.roomFinishes ) array.push( 'room-finishes' );
    $&`)
  replace('materialProperties.instancing = parameters.instancing;',
    '$& materialProperties.fixturesOnly = parameters.fixturesOnly; materialProperties.roomFinishes = parameters.roomFinishes;')
  replace('} else if ( object.isInstancedMesh && materialProperties.instancing === false ) {',`
    } else if ( material.roomFinishes && material.roomFinishes(object) !== materialProperties.roomFinishes ) {
      needsProgramChange = true;
    } else if ( object.isInstancedMesh && material.fixturesOnly &&
        material.fixturesOnly(object) !== materialProperties.fixturesOnly ) {
      needsProgramChange = true;
    $&`)
  return source
}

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

// A row of shops can share a single display geometry and shader. Each
// InstancedMesh has its own placement and colour buffers. Give those
// buffers their own VAO so alternating shops do not rebind every attribute.
export function instanceBindings(source){
  function replace(fragment,replacement,count=1){
    if(source.split(fragment).length!==count+1)throw Error('Check the Three.js instance bindings at '+fragment)
    source=source.replaceAll(fragment,replacement)
  }
  replace('const bindingStates = {};',`$&
    const byInstance = new WeakMap();
    function releaseInstance( mesh ) {
      const states = byInstance.get(mesh);
      if ( !states ) return;
      byInstance.delete(mesh);
      for ( const state of states ) {
        delete state.map[state.key];
        deleteVertexArrayObject( state.object );
      }
      states.clear();
    }`)
  replace('getBindingState( geometry, program, material )','getBindingState( geometry, program, material, object )',2)
  // Ordinary draws retain Three's boolean keys. Object IDs are unique
  // nonnegative integers, with negative keys for the wireframe variants.
  replace('const wireframe = ( material.wireframe === true );',`
    const lines = material.wireframe === true;
    const wireframe = object.isInstancedMesh ? (lines ? -1-object.id : object.id) : lines;`)
  replace('stateMap[ wireframe ] = state;',`$&
    if ( object.isInstancedMesh ) {
      let states = byInstance.get(object);
      if ( !states ) byInstance.set(object, states = new Set());
      states.add(state);
      state.bindings = states;
      state.map = stateMap;
      state.key = wireframe;
    }`)
  // A program, a geometry or the mesh itself can retire first.
  replace('deleteVertexArrayObject( stateMap[ wireframe ].object );',`
    const state = stateMap[ wireframe ];
    state.bindings?.delete(state);
    deleteVertexArrayObject( state.object );`,3)
  replace('releaseStatesOfGeometry: releaseStatesOfGeometry,','releaseInstance, $&')
  replace('function WebGLObjects( gl, geometries, attributes, info )','function WebGLObjects( gl, geometries, attributes, info, bindingStates )')
  replace('new WebGLObjects( _gl, geometries, attributes, info );','new WebGLObjects( _gl, geometries, attributes, info, bindingStates );')
  replace('attributes.remove( instancedMesh.instanceMatrix );','bindingStates.releaseInstance( instancedMesh ); $&')
  return source
}

// Programs the game already started to link in the background. Three still
// builds the full source, so a program is used only if every character and the
// attribute bound to slot 0 match. See src/program-links.ts.
export function earlyPrograms(source){
  function replace(fragment,replacement){
    if(source.split(fragment).length!==2)throw Error('Check the Three.js program adapter at '+fragment)
    source=source.replace(fragment,()=>replacement)
  }
  replace('const program = gl.createProgram();','let program;')
  replace('const glVertexShader = WebGLShader( gl, gl.VERTEX_SHADER, vertexGlsl );',`
  const first = parameters.index0AttributeName !== undefined ? parameters.index0AttributeName : parameters.morphTargets === true ? 'position' : undefined;
  const early = renderer.earlyPrograms?.take( gl, vertexGlsl, fragmentGlsl, first );
  program = early ? early.program : gl.createProgram();
  const glVertexShader = early ? early.vertex : WebGLShader( gl, gl.VERTEX_SHADER, vertexGlsl );`)
  replace('const glFragmentShader = WebGLShader( gl, gl.FRAGMENT_SHADER, fragmentGlsl );',
    'const glFragmentShader = early ? early.fragment : WebGLShader( gl, gl.FRAGMENT_SHADER, fragmentGlsl );\n\tif ( ! early ) {')
  replace('gl.linkProgram( program );\n','gl.linkProgram( program );\n\t}\n')
  return source
}

export function contextDisposals(){
  return {name:'context-disposals',setup(build){
    build.onLoad({filter:/three\/build\/three\.module\.js$/},({path})=>{
      const {version}=JSON.parse(readFileSync(resolve(path,'../../package.json'),'utf8'))
      if(version!=='0.180.0')throw Error('Check the Three.js disposal adapter for '+version)
      return {contents:earlyPrograms(fixturePrograms(packedUniforms(restoreDisposals(instanceBindings(readFileSync(path,'utf8')))))),loader:'js'}
    })
  }}
}
