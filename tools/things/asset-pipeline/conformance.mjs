import {solids} from './compatibility/solids.mjs'
import {BufferGeometry,BufferAttribute,Box3,Matrix4,Vector3} from 'three'
import {limits} from '../../../src/things/asset-pipeline/index.ts'
import {shells,pieces,texture,mipBytes,sha} from './measure.mjs'

// Report failures without changing the legacy material, triangle order or collision.
// A published model declares its own budget, sheets and collision.
export function conformance(path,g,bin,nodes,records,model){
  const defects=[],textures=new Map()
  // Animation-only manifests have no geometry to weld. The motion checker
  // validates decoded tracks and bind frames on every level before publication.
  if(model?.asset.motion?.version===1&&!g.meshes){
    const {asset,file}=model
    if(g.skins||g.images||g.textures||g.materials||!g.animations?.length||
       g.animations.length!==asset.clips.length||asset.clips.some(c=>!g.animations.some(a=>a.name===c.id))||
       asset.parts.some(p=>p.status!=='decorative'||p.shapes.length||p.reason!=='animation data only')||
       file.textureBytes||Object.values(file.parts).some(cost=>Object.values(cost).some(Boolean)))
      defects.push({reason:'Invalid motion-only export'})
    return {defects,textures:[]}
  }
  if(!g.meshes&&g.animations?.length&&/^assets\/things\/sitting-leaning-lying-poses\/(seats|transfers)-v1\.glb$/.test(path)){
    for(const animation of g.animations)for(const channel of animation.channels){
      const sampler=animation.samplers[channel.sampler]
      if(!g.nodes[channel.target.node]||!g.accessors[sampler?.input]||!g.accessors[sampler?.output])
        defects.push({reason:'Invalid pose track',clip:animation.name})
    }
    return {defects,textures:[]}
  }
  const slots=model?.asset.slots??[]
  function attribute(index){
    const a=g.accessors[index],v=g.bufferViews[a.bufferView]
    const width={VEC3:3,SCALAR:1}[a.type]
    const Type=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
    if(!Type||!width)throw Error('Invalid geometry attribute '+index)
    const array=new Type(a.count*width),size=Type.BYTES_PER_ELEMENT
    for(let i=0;i<a.count;i++){
      const offset=(v.byteOffset??0)+(a.byteOffset??0)+i*(v.byteStride??width*size)
      for(let j=0;j<width;j++)array[i*width+j]=Type===Float32Array?bin.readFloatLE(offset+j*size):bin.readUIntLE(offset+j*size,size)
    }
    return new BufferAttribute(array,width)
  }
  for(const [i,image] of (g.images??[]).entries()){
    const v=g.bufferViews[image.bufferView],start=v.byteOffset??0
    const data=bin.subarray(start,start+v.byteLength)
    if(image.mimeType!=='image/png'||data.toString('hex',0,8)!=='89504e470d0a1a0a'){
      defects.push({image:i,reason:'Expected embedded PNG',actual:image.mimeType})
      continue
    }
    for(const t of g.textures.filter(t=>t.source===i)){
      const w=data.readUInt32BE(16),h=data.readUInt32BE(20)
      textures.set(sha(data)+JSON.stringify(g.samplers?.[t.sampler]),{w,h,bytes:mipBytes(w,h)})
    }
  }
  const points=new Map()
  for(const [mi,mesh] of g.meshes.entries()){
    const batch=model?.asset.batches?.find(b=>nodes.some(n=>n.mesh===mi&&n.name==='batch__'+b.id+'__l'+model.level))
    const positions=[],collision=[]
    points.set(mi,positions)
    for(const [pi,p] of mesh.primitives.entries()){
      const geo=new BufferGeometry(),position=attribute(p.attributes.POSITION)
      positions.push(position)
      if(p.mode===0){
        for(const index of [p.attributes._INDEX,...p.targets.flatMap(t=>Object.values(t))])
          if(g.accessors[index]?.count!==position.count)defects.push({reason:'Invalid morph lookup',index})
        continue
      }
      geo.setAttribute('position',position)
      if(p.attributes.NORMAL!==undefined)geo.setAttribute('normal',attribute(p.attributes.NORMAL))
      if(p.indices!==undefined)geo.setIndex(attribute(p.indices))
      try{
        const slot=g.materials?.[p.material]?.name,sheet=slots.find(s=>s.id===slot)?.sheet
        const ranges=batch?.parts.flatMap(id=>model.file.parts[id].ranges.filter(r=>r.slot===slot))
        for(const piece of ranges?pieces(geo,ranges):[geo])shells(piece,sheet)
        if(!model&&!(g.skins?.length||p.targets))collision.push(solids(geo))
      }catch(e){defects.push({mesh:mi,primitive:pi,reason:e.message})}
      const mat=g.materials?.[p.material],pbr=mat?.pbrMetallicRoughness
      for(const binding of [pbr?.baseColorTexture,pbr?.metallicRoughnessTexture,mat?.normalTexture,mat?.occlusionTexture,mat?.emissiveTexture]){
        if(binding&&(!g.textures?.[binding.index]||p.attributes['TEXCOORD_'+(binding.texCoord??0)]===undefined))
          defects.push({mesh:mi,primitive:pi,reason:'Missing texture or UV binding'})
      }
    }
    if(!model&&collision.length===mesh.primitives.length&&collision.every(c=>c.shapes.length===c.islands)){
      for(const node of nodes)if(node.mesh===mi)
        node.collision=collision.flatMap(c=>c.shapes).map((s,i)=>({...s,id:'solid-'+i}))
    }
  }
  for(const r of records){
    for(const [i,detail] of [r.near,r.far].entries()){
      const level=model?.level??i
      if(!detail.roots.length)continue
      const bounds=new Box3(),point=new Vector3()
      let body=false
      function expand(i){
        const n=nodes[i],matrix=new Matrix4().fromArray(n.world)
        if(n.skin!==undefined)body=true
        for(const a of points.get(n.mesh)??[])for(let j=0;j<a.count;j++)
          bounds.expandByPoint(point.fromBufferAttribute(a,j).applyMatrix4(matrix))
        for(const child of n.children??[])expand(child)
      }
      for(const i of detail.roots)expand(i)
      if(bounds.isEmpty()){defects.push({id:r.id,level,reason:'No visible geometry'});continue}
      detail.bounds=[bounds.min.toArray(),bounds.max.toArray()]
      const longest=Math.max(...bounds.getSize(new Vector3()).toArray())
      const powered=/^(fleet|sport|visitor-(hatch|sedan|utility)|hatch|sedan|utility|moto|mower)$/.test(r.id)||path==='assets/grt.glb'
      const section=/^(arts-steps|coutts-steps|door-surround|bike-cage)$/.test(r.id)
      detail.budget=model?model.asset.budget:body||powered?'body':section?'section':longest<=.5?'small':'prop'
      const [triangles,draws,side]=limits[detail.budget]
      for(const [field,limit] of [['triangles',triangles[level]],['draws',draws[level]]])
        if(detail[field]>limit)defects.push({id:r.id,level,field,actual:detail[field],limit})
      for(const {w,h} of textures.values())try{texture(w,h,side)}catch(e){defects.push({id:r.id,reason:e.message})}
    }
  }
  return {defects,textures:[...textures.values()]}
}
