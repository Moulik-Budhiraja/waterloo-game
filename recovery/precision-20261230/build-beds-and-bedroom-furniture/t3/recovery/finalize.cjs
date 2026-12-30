// Called only through heavy.cjs + precision-heavy.cjs, with a 315s tree limit.
const fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const dir=__dirname;
function run(label,program,args){
 const log=fs.openSync(path.join(dir,label+'.log'),'w');
 try{
  console.log(label,new Date());
  const result=cp.spawnSync(program,args,{stdio:['ignore',log,log],env:{...process.env,BLENDER_USER_CONFIG:path.join(dir,'blender-user')}});
  if(result.error)throw result.error;
  console.log(label,'status',result.status,new Date());
  if(result.status!==0)process.exitCode=1;
 }finally{fs.closeSync(log)}
}
run('check-complete','cmd.exe',['/d','/c','npm','run','check']);
const missing=[12,16,20,24,28].filter(i=>!fs.existsSync(path.join(dir,'lineup',String(i),'00.png')));
if(missing.length)run('lineup-complete','blender',['-b','-t','2','--factory-startup','--python-exit-code','1','-P','tools/things/beds-and-bedroom-furniture/lineup.py','--','../lineup',...missing.map(String)]);
