// Direct check of exported rest geometry, independent of Three's loader and runtime posing.
const fs=require('node:fs'),assert=require('node:assert/strict');
process.chdir(__dirname+'/stage/public/assets/things/tree-framework');
let total=0,count=0;
for(const key of fs.readdirSync('.')){
 const m=JSON.parse(fs.readFileSync(key+'/manifest.json'));
 for(const [level,name] of m.variants[0].outputs.entries()){
  const b=fs.readFileSync(key+'/'+name),n=b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,20+n));
  assert.equal(b.length,m.files[name].bytes);assert.equal(b.length,b.readUInt32LE(8));assert.equal(doc.meshes.length,2);
  function read(i){
   const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],w={SCALAR:1,VEC3:3}[a.type],T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
   assert(!a.sparse&&!v.byteStride&&w&&T);const data=new T(b.buffer,b.byteOffset+28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*w);assert(data.every(Number.isFinite));return data;
  }
  let tris=0,diameter=null;
  for(const node of doc.nodes.filter(o=>o.mesh!=null)){
   const part=node.name.split('__')[1],mesh=doc.meshes[node.mesh];assert.equal(mesh.primitives.length,1);
   const p=mesh.primitives[0],idx=read(p.indices),[pos,axis,arc,ring]=['POSITION','_AXIS','_ARC','_RING'].map(k=>read(p.attributes[k]));
   assert.equal(p.mode??4,4);assert.equal(idx.length,m.files[name].parts[part].triangles*3);tris+=idx.length/3;
   for(const x of [axis,arc,ring])assert.equal(x.length*3,pos.length);
   assert(idx.every(i=>i<axis.length));
   for(let i=0;i<idx.length;i+=3){
    const [a,c,d]=[idx[i]*3,idx[i+1]*3,idx[i+2]*3],x=pos[c]-pos[a],y=pos[c+1]-pos[a+1],z=pos[c+2]-pos[a+2],u=pos[d]-pos[a],v=pos[d+1]-pos[a+1],w=pos[d+2]-pos[a+2];
    assert(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>0,`${name} ${part} degenerate at ${i}`);
   }
   if(part==='stem'&&level<2){
    const r=[];for(let i=0;i<axis.length;i++)if(!axis[i]&&Math.abs(arc[i]-1.3)<1e-5&&[0,.5].includes(ring[i]))r.push(pos.slice(i*3,i*3+3));
    assert.equal(r.length,2);diameter=Math.hypot(...r[0].map((x,j)=>x-r[1][j]));assert(Math.abs(diameter-.222289)<.001);
   }
  }
  assert.equal(m.levels[level].eligible,level===0);if(level===0)assert(tris<=8192);assert(tris>0);count++;total+=tris;console.log(name,tris,'triangles; rest diameter m:',diameter??'n/a');
 }
}
assert.equal(count,18);console.log(count,'files;',total,'triangles');
