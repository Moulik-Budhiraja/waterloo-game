import {readdirSync} from 'node:fs'
import {join,posix} from 'node:path'

const host='src/things/feature-modules'

export function discover(root){
  const entries=new Map()
  function children(path){
    try{return readdirSync(join(root,path),{withFileTypes:true})}
    catch(error){if(error.code==='ENOENT')return [];throw error}
  }
  function scan(base){
    for(const dir of children(base)){
      const id=dir.name,path=base+'/'+id
      if(dir.isSymbolicLink())throw Error('Symlinked feature directory: '+path)
      if(!dir.isDirectory())continue
      const files=children(path)
      if(path===host){
        const legacy=files.find(f=>f.name==='legacy')
        if(legacy?.isSymbolicLink())throw Error('Symlinked legacy directory: '+path+'/legacy')
        if(legacy?.isDirectory())scan(path+'/legacy')
      }
      const matches=files.filter(f=>f.name.toLowerCase()==='feature.ts')
      if(!matches.length)continue
      const file=matches[0],entry=path+'/'+file.name
      if(matches.length>1||file.name!=='feature.ts')
        throw Error('Invalid feature casing: '+matches.map(f=>path+'/'+f.name).join(', '))
      if(file.isSymbolicLink())throw Error('Symlinked feature: '+entry)
      if(!file.isFile())continue
      if(id==='feature-modules'||id.length>60||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))
        throw Error('Invalid feature ID: '+entry)
      if(entries.has(id))throw Error('Duplicate feature: '+entries.get(id)+' and '+entry)
      entries.set(id,entry)
    }
  }
  scan('src/things')
  const pairs=[...entries.keys()].sort().map(id=>{
    const path=posix.relative(host,entries.get(id))
    return '  ["'+id+'", () => import("'+(path.startsWith('../')?'':'./')+path+'")]'
  })
  return 'export const catalogue = [\n'+pairs.join(',\n')+'\n] as const\n'
}
