// Foreground deadline for this private command tree only; wrapper still owns the machine lock.
const {spawn,spawnSync}=require('node:child_process'),path=require('node:path');
const [seconds,...args]=process.argv.slice(2),cmd='call %USERPROFILE%\\.waterloo-tools\\activate.cmd && set WORLD_SLOTS=2&& node %USERPROFILE%\\.waterloo-walk\\work\\runs\\build-sun-shadows-m1\\t3\\precision-heavy.cjs '+args.join(' ')
const temp=path.join(__dirname,'temp');console.log(new Date(),cmd)
const p=spawn('cmd.exe',['/d','/c',cmd],{windowsVerbatimArguments:true,stdio:'inherit',env:{...process.env,TEMP:temp,TMP:temp,npm_config_cache:path.join(temp,'npm'),BLENDER_USER_RESOURCES:path.join(temp,'blender')}})
const guard=setTimeout(()=>{console.error('Deadline for own process tree',p.pid);spawnSync('taskkill',['/F','/T','/PID',String(p.pid)],{stdio:'inherit'})},1000*Number(seconds))
p.on('close',code=>{clearTimeout(guard);console.log(new Date(),'exit',code);process.exitCode=code??1})
