import {probe} from './probe.mjs'
import {certify} from './certify.mjs'
try{
 const [mode,flag,path,output,out,...rest]=process.argv.slice(2)
 if(mode==='probe'&&flag==='--out'&&path&&!output)await probe(path)
 else if(((mode==='check'&&flag==='--build')||(mode==='calibrate'&&flag==='--baseline'))&&path&&output==='--out'&&out&&!rest.length)
   process.exitCode=await certify(mode,path,out)
 else throw Error('Expected probe, calibrate --baseline PATH or check --build PATH, followed by --out DIR')
}catch(e){console.error(e);process.exitCode=2}
