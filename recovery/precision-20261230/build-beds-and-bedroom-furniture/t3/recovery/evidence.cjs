const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p)),json=p=>JSON.parse(read(p));
const root='qa/public/assets/things/beds-and-bedroom-furniture/',models=fs.readdirSync(path.join(__dirname,root),{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();assert.equal(models.length,30);
const sum=d=>crypto.createHash('sha256').update(d).digest('hex');let files=0
for(const key of models){const b=json(root+key+'/bed.json');for(const [name,f] of Object.entries(b.files)){const glb=read(root+key+'/'+name);assert.equal(sum(glb),f.sha256);assert.equal(f.bytes,glb.length);files++}}
console.log('Current model files matching manifest byte count and SHA256',files);
for(let i=0;i<30;i+=4){const prefix='../rig/'+i,settings=json(prefix+'/settings.json'),bounds=json(prefix+'/bounds.json'),png=read(prefix+'/00.png'),glb=read(prefix+'.glb');
assert.equal(png.readUInt32BE(16),768);assert.equal(png.readUInt32BE(20),768);assert.equal(settings.engine,'Cycles CPU');assert.equal(glb.toString('utf8',0,4),'glTF');const document=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
console.log(i,models.slice(i,i+4).join(', '),'meshes:',document.meshes.length,'height:',bounds.dimensions[1].toFixed(4),'PNG:',sum(png))}
let calls=0,tris=0;for(const view of ['normal','wide'])for(const f of [1,.5,0]){const id=view+f,r=json('../gpu2/'+id+'.json');assert.deepEqual(r.gpu.colour,[1,32856,1024,1024]);assert.deepEqual(r.gpu.depth,[1,36012,1024,1024]);assert(r.gpu.distinct&&r.gpu.complete&&r.gpu.samples===0&&r.error===0&&r.pieces===168);assert.equal(r.rows.length,28);for(const k of ['calls','triangles'])assert.equal(r.rows.reduce((s,row)=>s+row[k]-r.empty[k],0),r[k]);assert(r.calls<=288&&r.triangles<=264000);console.log(id,r.calls,r.triangles);calls=Math.max(calls,r.calls);tris=Math.max(tris,r.triangles)}console.log('Historical detached GPU maxima',calls,tris)
