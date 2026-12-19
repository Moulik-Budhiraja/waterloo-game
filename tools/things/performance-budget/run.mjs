import {probe} from './probe.mjs'
try{
 const [mode,flag,out,...rest]=process.argv.slice(2)
 if(mode!=='probe'||flag!=='--out'||!out||rest.length)throw Error('Expected probe --out DIR')
 await probe(out)
}catch(e){console.error(e);process.exitCode=2}
