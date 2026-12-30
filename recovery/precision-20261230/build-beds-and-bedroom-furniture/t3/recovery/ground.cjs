const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const lib=require('node:module').createRequire(path.resolve(__dirname,'qa/package.json'));
const {Box3,Vector3}=lib('three'),{GLTFLoader}=lib('three/addons/loaders/GLTFLoader.js');
(async()=>{
 const root=path.join(__dirname,'qa/public/assets/things/beds-and-bedroom-furniture');
 const models=fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
 for(const key of models){
  const raw=fs.readFileSync(path.join(root,key,'standard-l0.glb')),{scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
  const box=new Box3().setFromObject(scene,true),size=box.getSize(new Vector3()).toArray(),target=JSON.parse(fs.readFileSync(path.join(root,key,'bed.json'))).size;
  console.log(key,'base mm',box.min.y*1000,'size mm',size.map(x=>Math.round(x*1000)));
  assert(size.every((n,i)=>Math.abs(n*1000-target[i])<=1));assert(Math.abs(box.min.y*1000)<=1);
 }
 for(let i=0;i<30;i+=4){
  const raw=fs.readFileSync(path.resolve(__dirname,'../rig/'+i+'.glb')),{scene}=await new GLTFLoader().parseAsync(Uint8Array.from(raw).buffer,'');
  const box=new Box3().setFromObject(scene,true),bounds=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../rig/'+i+'/bounds.json')));
  console.log('historical sheet',i,'GLTFLoader min/max y',box.min.y,box.max.y,'Blender raw height',bounds.dimensions[1]);
  const pathToRig=path.join(__dirname,'lineup',String(i));
  if(!fs.existsSync(pathToRig+'/00.png'))continue;
  const restored=await new GLTFLoader().parseAsync(Uint8Array.from(fs.readFileSync(pathToRig+'.glb')).buffer,'');
  const actual=new Box3().setFromObject(restored.scene,true),dimensions=JSON.parse(fs.readFileSync(pathToRig+'/bounds.json')).dimensions;
  assert(restored.scene.getObjectByName('BackedFrame'));assert(restored.scene.getObjectByName('BackedTimber'));
  assert(!restored.scene.getObjectByName('BackedFrameFar'));assert(!restored.scene.getObjectByName('TableTimber'));
  assert(Math.abs(actual.min.y)<=.001&&Math.abs(actual.max.y-dimensions[1])<=.001);
  assert.equal(fs.readFileSync(pathToRig+'/00.png').readUInt32BE(16),768);
  console.log('corrected sheet',i,'GLTFLoader min/max y',actual.min.y,actual.max.y,'Blender raw height',dimensions[1]);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
