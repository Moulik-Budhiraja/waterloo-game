// Replay the exact recorded rays without holding a browser or a GL context.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {reference} from './reference.ts'
import {march} from '../../../src/things/clouds/transport.ts'
import {aerosol,unit} from '../../../src/things/sky-and-atmosphere/optics.ts'
import {diffuseTable} from '../../../src/things/sky-and-atmosphere/diffuse.ts'

const dir=process.argv[2],tables=new Map()
const delta=(a,b)=>Math.max(...['I','T'].flatMap(k=>a[k].map((x,i)=>Math.abs(x-b[k][i]))))
for(const file of readdirSync(dir).filter(n=>n.endsWith('-optics.json'))){
  const results=[]
  for(const {field,from,d,end,gpu,sun,visibilityM} of JSON.parse(readFileSync(join(dir,file)))){
    const m=aerosol(visibilityM)
    if(!tables.has(m))tables.set(m,diffuseTable(m))
    const model={m,table:tables.get(m),cloud:field.C,sun}
    const cpu=march(field,model,from,unit(d),end,false)
    try{
      const ref=reference(field,model,from,unit(d),end)
      results.push({cpu,ref,errors:[delta(cpu,ref),delta(gpu,ref)]})
    }catch(e){results.push({cpu,error:String(e)})}
    writeFileSync(join(dir,file.replace('optics','comparison')),JSON.stringify(results))
  }
  console.log(file,results.length,results.filter(r=>r.errors?.every(x=>x<=.003)).length)
}
