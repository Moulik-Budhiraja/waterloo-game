import {BufferAttribute,BufferGeometry,DynamicDrawUsage,Group,Matrix3,Mesh,MeshStandardMaterial,
  Object3D,ShaderMaterial,Texture,Vector3,Camera} from 'three'

// The GLB remains the source of the exact UVs, normals and moving part frames.
// One city batch, no per-instance material or texture allocations on the GPU.
export function batches(ink:Texture){
  const group=new Group()
  const field=(geometry:BufferGeometry,name:string,count:number,size=3)=>{
    const a=new BufferAttribute(new Float32Array(count*size),size).setUsage(DynamicDrawUsage)
    geometry.setAttribute(name,a)
    return a
  }
  const solids=new BufferGeometry(),billows=new BufferGeometry(),n=18272*3
  const position=field(solids,'position',n),normal=field(solids,'normal',n),uv=field(solids,'uv',n,2)
  const colour=field(solids,'color',n),surface=field(solids,'surface',n),emission=field(solids,'glow',n)
  const material=new MeshStandardMaterial({vertexColors:true,map:ink})
  material.onBeforeCompile=s=>{
    const vary='varying vec3 finishData, glowData;\n'
    s.vertexShader=vary+'attribute vec3 surface, glow;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfinishData=surface;glowData=glow;')
    s.fragmentShader=vary+s.fragmentShader.replace('#include <map_fragment>',
      'if(finishData.z>0.5){diffuseColor *= texture2D(map,vMapUv);}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=finishData.x;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=finishData.y;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=glowData;')
  }
  const centres=field(billows,'position',48*6),corners=field(billows,'corner',48*6)
  const smoke=field(billows,'smoke',48*6)
  const soft=new ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 corner,smoke;
      varying vec2 v;
      varying vec3 data;
      void main(){
        vec4 centre=modelViewMatrix*vec4(position,1.);
        v=corner.xy;data=smoke;
        centre.xy+=v*corner.z;
        gl_Position=projectionMatrix*centre;
      }`,
    fragmentShader:`varying vec2 v;
      varying vec3 data;
      void main(){
        vec2 p=v+0.055*vec2(sin(11.*v.y+data.y),cos(9.*v.x+data.y));
        float w=1.-smoothstep(.14,.93,length(p));
        gl_FragColor=vec4(mix(vec3(.521,.546,.558),vec3(.738,.784,.807),data.z),data.x*w);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
  const opaque=new Mesh(solids,material),clouds=new Mesh(billows,soft)
  opaque.frustumCulled=clouds.frustumCulled=false
  group.add(opaque,clouds)
  const p=new Vector3(),matrix=new Matrix3()
  const quads=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]
  type Cloud={p:Vector3,r:number,alpha:number,phase:number,pod:boolean,id:number,depth:number}
  const lobes:Cloud[]=[]
  let count=0
  function add(root:Object3D){
    root.updateMatrixWorld(true)
    root.traverseVisible(node=>{
      if(!(node instanceof Mesh))return
      if(node.material instanceof ShaderMaterial){
        const u=node.material.uniforms
        lobes.push({p:new Vector3().setFromMatrixPosition(node.matrixWorld),r:node.scale.x,alpha:u.alpha.value,
          phase:u.phase.value,pod:u.pod.value,id:lobes.length,depth:0})
        return
      }
      const m=node.material as MeshStandardMaterial,g=node.geometry as BufferGeometry
      const a=g.attributes,indices=g.index,size=indices?.count??a.position.count
      if(count+size>n)throw Error('Break geometry budget')
      matrix.getNormalMatrix(node.matrixWorld)
      for(let i=0;i<size;i++){
        const j=indices?indices.getX(i):i
        p.fromBufferAttribute(a.position,j).applyMatrix4(node.matrixWorld)
        position.setXYZ(count,p.x,p.y,p.z)
        p.fromBufferAttribute(a.normal,j).applyNormalMatrix(matrix)
        normal.setXYZ(count,p.x,p.y,p.z)
        const tile=node.userData.cell
        if(tile!==undefined)uv.setXY(count,(128*(tile%4)+8+112*a.uv.getX(j))/512,(128*Math.floor(tile/4)+8+112*a.uv.getY(j))/512)
        else uv.setXY(count,(8+240*a.uv.getX(j))/512,(8+240*a.uv.getY(j))/512)
        if(tile!==undefined)colour.setXYZ(count,1,1,1)
        else colour.setXYZ(count,m.color.r,m.color.g,m.color.b)
        surface.setXYZ(count,m.roughness,m.metalness,Number(node.name==='tipping'||tile!==undefined))
        emission.setXYZ(count++,m.emissive.r,m.emissive.g,m.emissive.b)
      }
    })
  }
  function publish(camera:Camera){
    for(const l of lobes)l.depth=p.copy(l.p).applyMatrix4(camera.matrixWorldInverse).z
    lobes.sort((a,b)=>a.depth-b.depth||a.id-b.id)
    let j=0
    for(const l of lobes)for(const [x,y] of quads){
      centres.setXYZ(j,l.p.x,l.p.y,l.p.z)
      corners.setXYZ(j,x,y,l.r)
      smoke.setXYZ(j++,l.alpha,l.phase,Number(l.pod))
    }
    for(const [g,size] of [[solids,count],[billows,j]] as const){
      g.setDrawRange(0,size)
      for(const a of Object.values(g.attributes) as BufferAttribute[]){
        a.clearUpdateRanges()
        if(size){a.addUpdateRange(0,size*a.itemSize);a.needsUpdate=true}
      }
    }
    opaque.visible=count>0;clouds.visible=j>0
    return {calls:Number(opaque.visible)+Number(clouds.visible),triangles:(count+j)/3}
  }
  function reset(){count=0;lobes.length=0}
  function dispose(){reset();group.removeFromParent();solids.dispose();billows.dispose();material.dispose();soft.dispose()}
  return {group,reset,add,publish,dispose}
}

// Exercise the exact same material, geometry and soft-volume submissions as
// ordinary playback. No simulated residents, inventory or effects are added.
export function stress(batch:ReturnType<typeof batches>,root:Group,camera:Camera,centre:Vector3){
  const sample=root.clone(),hand=sample.children[0],fire=sample.children[1]
  hand.position.set(-.024,0,0);fire.position.set(.024,0,0)
  hand.quaternion.identity();fire.quaternion.identity()
  const wrapper=hand.getObjectByName('wrapper')
  if(wrapper){
    wrapper.scale.y=1;wrapper.position.y=0
    hand.getObjectByName('ash')!.position.y=hand.getObjectByName('coal')!.position.y=0
  }
  batch.reset()
  const origins=[]
  for(let i=0;i<40;i++){
    const dx=(i%8-3.5)*.12,dy=(2-Math.floor(i/8))*.12
    sample.position.copy(centre).add(new Vector3(dx*Math.cos(.5),1.3+dy,-dx*Math.sin(.5)))
    origins.push({id:i,position:sample.position.toArray()})
    hand.visible=i<8;fire.visible=true
    for(const part of fire.children)part.visible=i<8||['guard','valve','wheel','tank'].includes(part.name)
    for(const [j,lobe] of sample.children.slice(2).entries()){
      lobe.visible=i<8;lobe.position.set(.01*j,.04,.02);lobe.scale.setScalar(.025)
      ;(lobe as Mesh<BufferGeometry,ShaderMaterial>).material.uniforms.alpha.value=.1
    }
    batch.add(sample)
  }
  // Mesh.clone shares the source materials and geometry.
  return {...batch.publish(camera),origins}
}
