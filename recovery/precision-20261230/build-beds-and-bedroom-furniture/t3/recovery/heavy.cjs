const {DatabaseSync}=require('node:sqlite'),{spawn,spawnSync}=require('node:child_process'),path=require('node:path');
const dir=path.resolve(__dirname,'../../../build-sun-shadows-m1/t3');
const lock=new DatabaseSync(path.join(dir,'precision-heavy.sqlite'),{timeout:100});
try{lock.exec('BEGIN IMMEDIATE;ROLLBACK'); console.log('Available',new Date())}catch(e){console.error(e.message);process.exitCode=75}finally{lock.close()}
async function run(){
 const child=spawn(process.execPath,[path.join(dir,'precision-heavy.cjs'),...process.argv.slice(2)],{stdio:'inherit',env:{...process.env,TEMP:__dirname,TMP:__dirname,npm_config_cache:path.join(__dirname,'npm-cache')}})
 let timer;
 try{process.exitCode=await Promise.race([new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',code=>resolve(code??1))}),new Promise(resolve=>{timer=setTimeout(()=>resolve(124),Math.min(Number(process.env.BEDROOM_LIMIT||315),315)*1000)})])}
 finally{clearTimeout(timer);if(child.pid&&child.exitCode===null)spawnSync('taskkill',['/f','/t','/pid',String(child.pid)],{stdio:'inherit'});console.log('Exit',process.exitCode,new Date())}
}
if(!process.exitCode&&process.argv.length>2)run().catch(e=>{console.error(e);process.exitCode=1});
