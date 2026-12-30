const {execFileSync}=require('node:child_process')
const {mkdtempSync,mkdirSync,readFileSync,writeFileSync,readdirSync,rmSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {join,resolve}=require('node:path')
const assert=require('node:assert/strict')
const root=__dirname,source=join(root,'source-ehIk7A'),objects=join(process.env.USERPROFILE,'waterloo-game','.git','objects')
const tmp=mkdtempSync(join(root,'patch-verify-')),store=join(tmp,'objects')
mkdirSync(store);mkdirSync(join(tmp,'refs'));writeFileSync(join(tmp,'HEAD'),'ref: refs/heads/unused\n')
const env={...process.env,GIT_DIR:tmp,GIT_WORK_TREE:source,GIT_OPTIONAL_LOCKS:'0',GIT_INDEX_FILE:join(tmp,'index'),GIT_OBJECT_DIRECTORY:store,GIT_ALTERNATE_OBJECT_DIRECTORIES:objects,GIT_CONFIG_GLOBAL:'NUL',GIT_CONFIG_NOSYSTEM:'1',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1'}
function git(args,input){return execFileSync('git',['-c','core.autocrlf=false','-c','core.fileMode=false',...args],{cwd:source,env,input,maxBuffer:64*1024*1024})}
const hash=data=>createHash('sha256').update(data).digest('hex')
const text=(...args)=>git(args).toString().trim()
const base='94a53869df3e86d304f77aef4e9b0e9ccde73795',tip='e2c2e2fdd4830ea22603c284d72d1823a2f121e4'
const patches={
 '01-patio-localization':['src/things/patio-and-outdoor-furniture/input.ts','tools/things/localized-text-system/writers.json'],
 '02-windows-three':['tools/build.mjs','tools/three-disposals.mjs','tests/renderer-identity.test.mjs'],
 '03-sun-shadows-m1':['src/main.ts','src/things/sun-shadows/filter.ts','src/things/sun-shadows/index.test.mjs','src/things/sun-shadows/index.ts','src/things/sun-shadows/probe.ts','src/things/sun-shadows/thing.ts','tools/things/sun-shadows/check.mjs','tools/things/sun-shadows/compare.mjs']
}
const raw=file=>readFileSync(join(source,file))
const blobs=new Map(text('ls-tree','-r',base,'--','src','tools','tests','design').split('\n').map(s=>[s.split('\t')[1],s.split(' ')[2].split('\t')[0]]))
const changed=[]
for(const top of ['src','tools','tests','design'])for(const rel of readdirSync(join(source,top),{recursive:true,withFileTypes:true})){
 if(!rel.isFile())continue
 const path=join(rel.parentPath,rel.name).slice(source.length+1).replaceAll('\\','/'),data=raw(path)
 if(createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex')!==blobs.get(path))changed.push(path)
 blobs.delete(path)
}
console.log('Original object store used only as a read-only alternate. Base',base,'later local snapshot',tip)
console.log('Source differences (src, tools, tests, design):',changed,'missing:',[...blobs.keys()])
assert.deepEqual(changed.sort(),Object.values(patches).flat().sort());assert.equal(blobs.size,0)
for(const [name,files] of Object.entries(patches)){
 git(['read-tree',base]);const filename=join(root,name+'.patch')
 for(const file of files){
  const oid=git(['hash-object','-w','--stdin'],raw(file)).toString().trim()
  git(['update-index','--add','--cacheinfo','100644,'+oid+','+file])
 }
 git(['diff','--cached','--check',base,'--',...files]);const data=git(['diff','--cached','--binary','--full-index','--no-ext-diff','--no-textconv',base,'--',...files]);writeFileSync(filename,data)
 console.log(name+'.patch',data.length,hash(data));console.log(text('diff','--cached','--stat',base,'--',...files))
 for(const rev of [base,tip]){
  git(['read-tree',rev])
  if(name.startsWith('01')&&rev===tip)git(['apply','--cached','--reverse','--check',filename])
  else {git(['apply','--cached','--check',filename]);git(['apply','--cached',filename])}
  for(const file of files)assert.ok(raw(file).equals(git(['cat-file','blob',':'+file])),file)
  console.log('private index bytes match',rev,name.startsWith('01')&&rev===tip?'already present (reverse check OK)':'clean apply')
 }
}
rmSync(tmp,{recursive:true,force:true})
