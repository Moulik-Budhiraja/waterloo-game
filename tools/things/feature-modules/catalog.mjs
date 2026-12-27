import {lstatSync,readdirSync,readFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import ts from 'typescript'

// esbuild sends native absolute paths; replay handlers also pass URL paths.
const catalogPath=/(^|[\\/])things[\\/]feature-modules[\\/]catalog\.ts$/
export const isCatalog=file=>catalogPath.test(file)
function stat(path){
  const info=lstatSync(path,{throwIfNoEntry:false})
  if(info?.isSymbolicLink())throw Error(path+': symlink on feature discovery path')
  return info
}

// Keep identity statically checkable without executing feature code in the build.
function validate(file,id){
  const src=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true)
  let node=src.statements.find(s=>ts.isExportAssignment(s)&&!s.isExportEquals)?.expression
  while(node){
    if(ts.isParenthesizedExpression(node)||ts.isSatisfiesExpression(node)||ts.isAsExpression(node))node=node.expression
    else if(ts.isIdentifier(node)){
      const name=node.text
      node=src.statements.filter(ts.isVariableStatement).flatMap(s=>s.declarationList.declarations)
        .find(d=>d.name.getText()===name&&d.pos<node.pos)?.initializer
    }else break
  }
  const fields=node&&ts.isObjectLiteralExpression(node)?node.properties:[]
  const ids=fields.filter(p=>p.name?.text==='id')
  const value=ids[0]?.initializer
  if(ids.length!==1||!value||!ts.isStringLiteralLike(value)||value.text!==id||
     fields.slice(fields.indexOf(ids[0])+1).some(p=>ts.isSpreadAssignment(p)||p.name&&ts.isComputedPropertyName(p.name)))
    throw Error(file+': expected a unique literal id matching '+id)
  if(!fields.some(p=>p.name?.text==='setup'))throw Error(file+': missing setup')
}

export function catalogSource(root=process.cwd()){
  const dir=resolve(root,'src/things')
  stat(resolve(root,'src'))
  const ids=[]
  if(stat(dir))for(const id of readdirSync(dir).sort()){
    if(!stat(join(dir,id))?.isDirectory())continue
    const file=join(dir,id,'thing.ts')
    const entry=stat(file)
    if(!entry)continue
    if(!entry.isFile()||id.length>60||!/^([a-z0-9]+-)*[a-z0-9]+$/.test(id))throw Error(file+': invalid feature entry')
    validate(file,id)
    ids.push(id)
  }
  return ids.map((id,i)=>`import item${i} from '../${id}/thing.ts'`).join('\n')+
    '\nexport function catalogue(){return ['+ids.map((_,i)=>'item'+i).join(',')+']}'
}

export function catalogPlugin(root=process.cwd()){
  return {name:'feature-modules',setup(build){
    build.onLoad({filter:catalogPath},()=>({
      contents:catalogSource(root),loader:'ts',resolveDir:resolve(root,'src/things/feature-modules')
    }))
  }}
}
