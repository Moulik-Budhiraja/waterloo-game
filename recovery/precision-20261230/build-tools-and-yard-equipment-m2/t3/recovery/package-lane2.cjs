const {execFileSync}=require('node:child_process'),{mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync}=require('node:fs'),{createHash}=require('node:crypto'),{join,resolve}=require('node:path'),assert=require('node:assert/strict')
const root=__dirname,source=resolve(root,'../source-4Zlc06'),objects=join(process.env.USERPROFILE,'waterloo-game','.git','objects')
const tmp=mkdtempSync(join(root,'temp','verify-')),store=join(tmp,'objects')
mkdirSync(store);mkdirSync(join(tmp,'refs'));writeFileSync(join(tmp,'HEAD'),'ref: refs/heads/unused\n')
const env={...process.env,GIT_DIR:tmp,GIT_WORK_TREE:source,GIT_OPTIONAL_LOCKS:'0',GIT_INDEX_FILE:join(tmp,'index'),GIT_OBJECT_DIRECTORY:store,GIT_ALTERNATE_OBJECT_DIRECTORIES:objects,GIT_CONFIG_GLOBAL:'NUL',GIT_CONFIG_NOSYSTEM:'1',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1'}
function git(args,input){return execFileSync('git',['-c','core.autocrlf=false','-c','core.fileMode=false',...args],{cwd:source,env,input,maxBuffer:64*1024*1024})}
const base='2d508b46ab4987d062e5d5049b6336f553dd69ae',tip='e2c2e2fdd4830ea22603c284d72d1823a2f121e4'
const files=[...['custody','index','preview','runtime','stage','thing','work'].map(f=>'src/things/tools-and-yard-equipment/'+f+'.ts'),...['cases.mjs','check.mjs','work-fixture.py','work.test.mjs'].map(f=>'tools/things/tools-and-yard-equipment/'+f),'public/assets/things/tools-and-yard-equipment/work-fixture.glb']
const raw=file=>readFileSync(join(source,file)),patch=join(root,'tools-and-yard-equipment-m2-lane2.patch')
try{
 git(['read-tree',base]);for(const file of files){const oid=git(['hash-object','-w','--stdin'],raw(file)).toString().trim();git(['update-index','--add','--cacheinfo','100644,'+oid+','+file])}
 git(['diff','--cached','--check',base,'--',...files]);const data=git(['diff','--cached','--binary','--full-index','--no-ext-diff','--no-textconv',base,'--',...files]);assert(data.includes('GIT binary patch'));writeFileSync(patch,data,{flag:'wx'})
 console.log('sha256',createHash('sha256').update(data).digest('hex'),data.length,'bytes');console.log(git(['diff','--cached','--stat',base,'--',...files]).toString())
 for(const rev of [base,tip]){git(['read-tree',rev]);git(['apply','--cached','--check',patch]);git(['apply','--cached',patch]);for(const file of files)assert(raw(file).equals(git(['cat-file','blob',':'+file])),file);console.log('private index apply + byte match',rev)}
}finally{rmSync(tmp,{recursive:true,force:true})}
