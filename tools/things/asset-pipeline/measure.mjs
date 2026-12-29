import {Box3,BufferGeometry,Vector3,Quaternion} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {limits} from '../../../src/things/asset-pipeline/index.ts'
export const sha=b=>createHash('sha256').update(b).digest('hex')
export function check(ok,field,observed,expected){
  if(!ok)throw Error(field+' observed '+JSON.stringify(observed)+' expected '+JSON.stringify(expected))
}
export function mipBytes(w,h,compressed=false){
  let bytes=0
  for(;;){
    bytes+=compressed?16*Math.ceil(w/4)*Math.ceil(h/4):4*w*h
    if(w===1&&h===1)return bytes
    w=Math.max(1,w>>1);h=Math.max(1,h>>1)
  }
}
export function texture(w,h,limit){
  for(const x of [w,h])check(Number.isInteger(x)&&x>0&&x<=limit&&!(x&(x-1)),'texture side',x,limit)
  return mipBytes(w,h)
}
export function budget(indices,draws,kind,level){
  const [tri,max]=limits[kind]
  check(indices%3===0&&indices/3<=tri[level],'triangles',indices/3,tri[level])
  check(draws<=max[level],'draws',draws,max[level])
}
export function socket(actual,target){
  target.forEach((v,i)=>check(Math.abs(actual[i]-v)<=.001+1e-12,'socket axis '+i,Math.abs(actual[i]-v),.001))
}
function sorted(x){
  if(Array.isArray(x))return x.map(sorted)
  return x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x
}
export function unpack(b,legacy=false,recipe){
  const u=i=>b.readUInt32LE(i),n=u(12),start=28+n
  check(u(0)===0x46546c67&&u(4)===2&&u(8)===b.length&&u(16)===0x4e4f534a&&u(start-4)===0x004e4942&&start+u(start-8)===b.length,'GLB',b.length,u(8))
  const g=JSON.parse(b.subarray(20,20+n))
  delete g.asset.generator
  check(g.buffers.length===1&&!g.buffers[0].uri&&!g.extensionsUsed?.length,'embedded GLB',g.extensionsUsed,[])
  const bin=b.subarray(start,start+g.buffers[0].byteLength)
  check(bin.length===g.buffers[0].byteLength&&b.length-start-bin.length<4,'buffer length',bin.length,g.buffers[0].byteLength)
  for(const v of g.bufferViews){
    const off=v.byteOffset??0
    check(v.buffer===0&&off>=0&&v.byteLength>0&&off+v.byteLength<=bin.length,'bufferView',v,bin.length)
  }
  for(const [index,a] of g.accessors.entries()){
    const v=g.bufferViews[a.bufferView],off=a.byteOffset??0
    const size=({5120:1,5121:1,5122:2,5123:2,5125:4,5126:4})[a.componentType]
    const width=size*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16})[a.type],stride=v?.byteStride??width
    // Blender uses sparse, zero-based deltas on cloth morph targets. Never
    // accept sparse base geometry: the catalogue measures its dense streams.
    if(a.sparse){
      const {indices,values,count}=a.sparse
      const morph=g.meshes?.some(m=>m.primitives.some(p=>p.targets?.some(t=>Object.values(t).includes(index))))
      const bytes=({5121:1,5123:2,5125:4})[indices.componentType]
      check(legacy&&morph&&a.bufferView===undefined&&off===0&&a.type==='VEC3'&&size===4&&a.componentType===5126&&
        Number.isSafeInteger(a.count)&&Number.isSafeInteger(count)&&count>0&&count<=a.count&&bytes,'sparse morph',index,'float deltas')
      const start=(part,size,width)=>{
        const view=g.bufferViews[part.bufferView],offset=part.byteOffset??0
        check(view&&!view.byteStride&&Number.isInteger(offset)&&offset>=0&&offset+width*count<=view.byteLength&&
          ((view.byteOffset??0)+offset)%size===0,'sparse view',part,'packed')
        return (view.byteOffset??0)+offset
      }
      const ids=start(indices,bytes,bytes),data=start(values,size,width)
      let previous=-1
      for(let i=0;i<count;i++){
        const id=bin.readUIntLE(ids+i*bytes,bytes)
        check(id>previous&&id<a.count,'sparse index',id,a.count)
        previous=id
        for(let j=0;j<width;j+=4)check(Number.isFinite(bin.readFloatLE(data+i*width+j)),'sparse delta',id,'finite')
      }
      continue
    }
    check(v&&Number.isInteger(a.count)&&a.count>0&&off>=0&&off%size===0&&stride>=width&&stride%size===0&&off+(a.count-1)*stride+width<=v.byteLength,'accessor',a,v?.byteLength)
    if(a.componentType===5126)for(let i=0;i<a.count;i++)for(let j=0;j<width;j+=4){
      const f=bin.readFloatLE((v.byteOffset??0)+off+i*stride+j)
      check(Number.isFinite(f),'float',f,'finite')
    }
  }
  const declared=new Set(recipe?.joints.map(j=>j.id))
  // The companion uses the same unprefixed joint IDs as the original animal rig.
  const animalRig=recipe?.item==='animal-rigs-and-locomotion'||recipe?.item==='dog-breeds'&&recipe.model==='companion'
  for(const skin of g.skins??[]){
    check(skin.joints.length&&new Set(skin.joints).size===skin.joints.length,'skin joints',skin.joints,'unique')
    for(const j of skin.joints){
      const name=g.nodes[j]?.name
      const id=name?.startsWith('joint__')?name.slice(7):animalRig?name:null
      check(g.nodes[j]&&(legacy||id&&(!recipe||declared.has(id))),'unbound bone',name??j,'declared joint')
    }
    if(skin.inverseBindMatrices!==undefined){
      const bind=g.accessors[skin.inverseBindMatrices]
      check(bind?.type==='MAT4'&&bind.componentType===5126&&bind.count===skin.joints.length,'bind matrices',bind?.count,skin.joints.length)
    }
  }
  for(const n of g.nodes)if(n.skin!==undefined)check(g.skins?.[n.skin]&&g.meshes?.[n.mesh],'skin binding',n.name,'skin and mesh')
  return {g,bin,canonical:sha(JSON.stringify(sorted(g))+sha(bin))}
}
// Weld attribute seams by exact position and check signed volume per connected shell.
export function shells(geometry,sheet){
  const {position:p,normal:n}=geometry.attributes,index=geometry.index,count=index?.count??p.count
  check(n?.count===p.count&&count%3===0,'normal or triangle list',count,'complete')
  const points=[],edges=new Map(),faces=[],parent=[]
  function root(i){while(parent[i]!==i)i=parent[i];return i}
  for(let i=0;i<p.count;i++){
    points.push(new Vector3().fromBufferAttribute(p,i))
    check(Math.abs(new Vector3().fromBufferAttribute(n,i).length()-1)<.001,'normal',i,'unit')
  }
  for(let i=0;i<count;i+=3){
    const face=i/3
    parent.push(face)
    const vs=[i,i+1,i+2].map(j=>points[index?index.getX(j):j])
    check(vs.every(Boolean),'index',i,p.count)
    const [a,b,c]=vs,cross=b.clone().sub(a).cross(c.clone().sub(a))
    check(cross.lengthSq()>0,'area',i,'positive')
    faces.push(a.dot(cross))
    const keys=vs.map(v=>v.toArray().join(','))
    for(let k=0;k<3;k++){
      const x=keys[k],y=keys[(k+1)%3],key=x<y?x+'|'+y:y+'|'+x
      const edge=edges.get(key)
      if(edge){
        check(edge.start===y&&!edge.closed,'winding',key,'opposite pair')
        edge.closed=true
        parent[root(face)]=root(edge.face)
      }else edges.set(key,{start:x,face})
    }
  }
  const volumes=new Map()
  const openings=[...edges.values()].filter(e=>!e.closed)
  check(openings.length===(sheet?.boundaryEdges??0),'open boundary',openings.length,sheet?.boundaryEdges??0)
  const sheets=new Set(openings.map(e=>root(e.face)))
  faces.forEach((v,i)=>volumes.set(root(i),(volumes.get(root(i))??0)+v))
  for(const [k,v] of volumes)if(!sheets.has(k))check(v>0,'inward shell',v,'positive')
  return count
}
// Split a joined primitive so each part's shells are checked on their own.
export function pieces(geometry,ranges){
  const {index}=geometry
  return ranges.map(({first,count})=>{
    const piece=new BufferGeometry()
    for(const [name,a] of Object.entries(geometry.attributes))piece.setAttribute(name,a)
    return piece.setIndex(Array.from({length:count},(_,i)=>index?index.getX(first+i):first+i))
  })
}
// _PART holds each vertex's position in the batch's part list.
export function divide(geometry,parts){
  const {position,_part:owner}=geometry.attributes,index=geometry.index,count=index?.count??position.count,ranges=[]
  check(owner?.itemSize===1&&count%3===0,'_PART',owner?.itemSize,'one number per vertex')
  for(let i=0;i<count;i+=3){
    const [a,b,c]=[i,i+1,i+2].map(j=>owner.getX(index?index.getX(j):j)),part=parts[a]
    check(part&&a===b&&b===c,'_PART triangle '+i/3,[a,b,c],parts)
    const last=ranges.at(-1)
    if(last?.part===part)last.count+=3
    else{
      check(!ranges.some(r=>r.part===part),'part range',part,'contiguous')
      ranges.push({part,first:i,count:3})
    }
  }
  return ranges
}
const parse=b=>new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
export async function measure(recipe,dir,name,level){
  const b=readFileSync(dir+'/'+name),{g,bin,canonical}=unpack(b,false,recipe)
  const limit=limits[recipe.budget][2],textures=new Map()
  for(const image of g.images??[]){
    const view=g.bufferViews[image.bufferView],offset=view?.byteOffset??0
    check(view&&image.mimeType==='image/png'&&bin.toString('hex',offset,offset+8)==='89504e470d0a1a0a','image',image,'embedded PNG')
    const bytes=texture(bin.readUInt32BE(offset+16),bin.readUInt32BE(offset+20),limit)
    for(const t of g.textures.filter(t=>g.images[t.source]===image))textures.set(sha(bin.subarray(offset,offset+view.byteLength))+JSON.stringify(g.samplers?.[t.sampler]),bytes)
  }
  const textureBytes=[...textures.values()].reduce((x,y)=>x+y,0)
  check(textureBytes<=3*mipBytes(limit,limit),'texture bytes',textureBytes,3*mipBytes(limit,limit))
  for(const mesh of g.meshes)for(const p of mesh.primitives){
    check((p.mode??4)===4&&g.materials[p.material],'triangle primitive or material',p.material,'bound')
    const positions=g.accessors[p.attributes.POSITION]
    check(positions?.type==='VEC3'&&positions.componentType===5126,'position',p.attributes.POSITION,'float vec3')
    for(const a of Object.values(p.attributes))check(g.accessors[a]?.count===positions.count,'attribute length',a,positions.count)
    if(p.indices!==undefined){
      const index=g.accessors[p.indices]
      check(index?.type==='SCALAR'&&[5121,5123,5125].includes(index.componentType),'indices',p.indices,'unsigned')
    }
  }
  const names=new Set()
  const bound=new Set(g.skins?.flatMap(s=>s.joints.map(i=>g.nodes[i].name)))
  for(const n of g.nodes){
    // Blender 5.3 decomposes angled bone rest matrices to float TRS. The
    // shoulder can land at 0.99999595. Keep rigid nodes strictly unit scale.
    const tolerance=bound.has(n.name)?5e-6:0
    const unit=!n.scale||(Array.isArray(n.scale)&&n.scale.length===3&&n.scale.every(x=>Number.isFinite(x)&&Math.abs(x-1)<=tolerance))
    check(!names.has(n.name)&&!n.matrix&&unit,'node',n.name,'unique unit transform')
    if(/^(part|batch)__/.test(n.name))check(!n.rotation&&!n.translation,'rigid origin',n.name,'identity')
    names.add(n.name)
  }
  for(const {id} of recipe.joints)check(bound.has('joint__'+id),'joint','joint__'+id,'bound to a skin')
  for(const skin of g.skins??[]){
    check(g.accessors[skin.inverseBindMatrices]?.count===skin.joints.length,'inverse binds',skin.inverseBindMatrices,skin.joints.length)
    // An exported armature adds one plain node above its root joints.
    for(const [i,n] of g.nodes.entries())if(!skin.joints.includes(i)&&n.children?.some(j=>skin.joints.includes(j))){
      check(n.mesh===undefined&&!n.rotation&&!n.translation,'skeleton',n.name,'identity without a mesh')
      names.delete(n.name)
    }
  }
  const {scene}=await parse(b)
  const reference=recipe.item==='asset-pipeline'&&recipe.model==='court-bench'?await import('./court-bench/reference.mjs'):null
  const original=reference?(await parse(readFileSync(dir+'/original.glb'))).scene:null
  scene.updateMatrixWorld(true)
  scene.traverse(({name,geometry,skeleton})=>{
    if(!skeleton)return
    const {skinIndex,skinWeight}=geometry.attributes
    check(skinIndex&&skinWeight,'skin attributes',name,'joints and weights')
    for(const j of skinIndex.array)check(j<skeleton.bones.length,'skin joint',j,skeleton.bones.length)
  })
  const bounds=new Box3(),parts={},points={},batches={}
  let indices=0,draws=0
  function surface({material:m,geometry:geom},slots){
    check(slots.includes(m.name),'slot',m.name,slots)
    for(const t of Object.values(m))if(t?.isTexture)check(geom.attributes[t.channel?'uv'+t.channel:'uv'],'UV',t.channel,'bound')
    return {sheet:recipe.slots.find(s=>s.id===m.name).sheet,colourDraws:m.transparent&&m.side===2?2:1}
  }
  const joined=new Set(recipe.batches?.flatMap(b=>b.parts))
  for(const p of recipe.parts){
    if(joined.has(p.id))continue
    const key='part__'+p.id+'__'+p.slots[0]+'__l'+level,obj=scene.getObjectByName(key)
    check(obj&&names.delete(key),'binding',key,'visible node')
    reference?.compare(original,p,obj,key,level)
    bounds.expandByObject(obj,true)
    const cost=parts[p.id]={triangles:0,colourDraws:0,shadowDraws:0,ranges:[]}
    const vertices=points[p.id]=[]
    obj.traverse(o=>{
      if(!o.isMesh)return
      const m=o.material,geom=o.geometry
      const {sheet,colourDraws}=surface(o,p.slots),count=shells(geom,sheet)
      cost.ranges.push({slot:m.name,first:0,count})
      cost.triangles+=count/3
      cost.colourDraws+=colourDraws
      cost.shadowDraws++
      indices+=count
      const pos=geom.attributes.position
      for(let i=0;i<pos.count;i++)vertices.push(new Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld))
    })
    draws+=cost.colourDraws
  }
  for(const b of recipe.batches??[]){
    const key='batch__'+b.id+'__l'+level,obj=scene.getObjectByName(key),cost=batches[b.id]={}
    check(obj&&names.delete(key),'binding',key,'visible node')
    bounds.expandByObject(obj,true)
    const members=new Map(b.parts.map(id=>[id,recipe.parts.find(p=>p.id===id)]))
    for(const id of b.parts)parts[id]={triangles:0,colourDraws:0,shadowDraws:0,ranges:[]}
    obj.traverse(o=>{
      if(!o.isMesh)return
      const slot=o.material.name,ranges=divide(o.geometry,b.parts),split=pieces(o.geometry,ranges)
      check(!cost[slot],'batch slot',slot,'one primitive')
      for(const [i,{part,first,count}] of ranges.entries()){
        const {sheet,colourDraws}=surface(o,members.get(part).slots)
        shells(split[i],sheet)
        parts[part].ranges.push({slot,first,count})
        parts[part].triangles+=count/3
        indices+=count
        cost[slot]={colourDraws,shadowDraws:1}
      }
      draws+=cost[slot].colourDraws
    })
    for(const id of b.parts)check(parts[id].triangles,'batched part',id,'triangles')
  }
  for(const s of recipe.sockets){
    const key='socket__'+s.id
    check(names.delete(key),'socket',key,'exported')
    socket(scene.getObjectByName(key).getWorldPosition(new Vector3()).toArray(),s.center)
  }
  for(const skin of g.skins??[]){
    for(const j of skin.joints){
      check(g.nodes[j].mesh===undefined&&scene.getObjectByName(g.nodes[j].name)?.isBone,'joint',g.nodes[j].name,'bound bone')
      names.delete(g.nodes[j].name)
    }
  }
  check(!names.size,'extra nodes',[...names],[])
  budget(indices,draws,recipe.budget,level)
  const dimensions=bounds.getSize(new Vector3()).toArray()
  dimensions.forEach((d,i)=>check(Math.abs(d-recipe.levels[level].bounds[i])<=.001,'bounds',d,recipe.levels[level].bounds[i]))
  const contacts=reference?reference.contacts(points,level):[]
  for(const probe of recipe.probes??[]){
    const hit=recipe.parts.some(p=>p.shapes.some(s=>{
      const local=new Vector3(...probe.point).sub(new Vector3(...s.center)).applyQuaternion(new Quaternion(...s.rotation).invert())
      return local.toArray().every((x,i)=>Math.abs(x)<=s.size[i]/2)
    }))
    check(hit===probe.solid,'probe',probe.point,probe.solid)
  }
  return {sha256:sha(b),canonical,bytes:b.length,textureBytes,dimensions,contacts,parts,...recipe.batches&&{batches},triangles:indices/3,colourDraws:draws}
}
