// Offline only. Never use the original repository as the Git directory or work tree.
const {execFileSync}=require('node:child_process')
const {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,renameSync,copyFileSync,constants}=require('node:fs')
const {createHash}=require('node:crypto')
const {join,resolve}=require('node:path')
const assert=require('node:assert/strict')
const root=__dirname,play=join(root,'play'),source=resolve(root,'../source-76Y8oj')
const tmp=mkdtempSync(join(root,'index-')),store=join(tmp,'objects')
const env={...Object.fromEntries(Object.entries(process.env).filter(([k])=>!/^GIT_/i.test(k))),TMP:tmp,TEMP:tmp,TMPDIR:tmp,GIT_DIR:tmp,GIT_WORK_TREE:play,GIT_OPTIONAL_LOCKS:'0',GIT_INDEX_FILE:join(tmp,'index'),GIT_OBJECT_DIRECTORY:store,GIT_ALTERNATE_OBJECT_DIRECTORIES:join(process.env.USERPROFILE,'waterloo-game','.git','objects'),GIT_CONFIG_GLOBAL:'NUL',GIT_CONFIG_NOSYSTEM:'1',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1'}
const git=(args,input)=>execFileSync('git',['-c','core.autocrlf=false','-c','core.fileMode=false',...args],{cwd:tmp,env,input,maxBuffer:16*1024*1024,timeout:30000})
const text=(...args)=>git(args).toString().trim()
const bases=['94a53869df3e86d304f77aef4e9b0e9ccde73795','e2c2e2fdd4830ea22603c284d72d1823a2f121e4']
const family='tables-and-chairs-home',check=`tools/things/${family}/check.mjs`
const files=[...['coverage','layout','probe','render','thing'].map(k=>`src/things/${family}/${k}.ts`),`tests/${family}.test.mjs`,...['census','check','coverage'].map(k=>`tools/things/${family}/${k}.mjs`)].sort()
const patio=['src/things/patio-and-outdoor-furniture/input.ts','tools/things/localized-text-system/writers.json'],three=['tests/renderer-identity.test.mjs','tools/build.mjs','tools/three-disposals.mjs']
const patch=join(root,'03-'+family+'-m3.patch'),p1=join(root,'01-patio-localization.patch'),p2=join(root,'02-windows-three.patch')
const digest=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
function apply(p,...flags){git(['apply','--cached','--whitespace=error',...flags,'--check',p]);if(!flags.length)git(['apply','--cached','--whitespace=error',p])}
function compare(rev,paths){
 assert.deepEqual(text('diff','--cached','--no-renames','--name-only',rev).split('\n').sort(),paths.slice().sort())
 git(['diff','--cached','--check',rev]);for(const f of paths){const actual=git(['cat-file','blob',':'+f]);assert(actual.equals(readFileSync(join(play,f))),f);if(files.includes(f)&&f!==check)assert(actual.equals(readFileSync(join(source,f))),f)}
 console.log(rev,paths.length,'exact paths and byte-identical staged files; whitespace clean')
}
try{
 mkdirSync(store);mkdirSync(join(tmp,'refs'));writeFileSync(join(tmp,'HEAD'),'ref: refs/heads/unused\n')
 const regen=process.argv.includes('--regenerate'),candidate=regen?join(tmp,'candidate.patch'):patch
 if(regen){
  git(['read-tree',bases[0]])
  for(const f of files){const oid=git(['hash-object','-w','--stdin'],readFileSync(join(play,f))).toString().trim();git(['update-index','--add','--cacheinfo','100644,'+oid+','+f])}
  writeFileSync(candidate,git(['diff','--cached','--binary','--full-index','--no-ext-diff','--no-textconv',bases[0],'--',...files]))
 }
 for(const p of [p1,p2,candidate])console.log(p,digest(p))
 for(const rev of bases){
  git(['read-tree',rev]);apply(candidate);compare(rev,files)
  if(rev===bases[0])apply(p1);else {apply(p1,'--reverse');for(const f of patio)assert(git(['cat-file','blob',':'+f]).equals(readFileSync(join(play,f))))}
  apply(p2);compare(rev,[...files,...three,...(rev===bases[0]?patio:[])])
 }
 if(regen){if(digest(candidate)!==digest(patch)){copyFileSync(patch,join(root,'saved-'+digest(patch)+'.patch'),constants.COPYFILE_EXCL);renameSync(candidate,patch)}}
 console.log('Verified',patch,digest(patch),'01 already present on second base; 02 separate on both.')
}finally{rmSync(tmp,{recursive:true,force:true})}
